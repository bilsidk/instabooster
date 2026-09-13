const axios = require('axios');
const pool = require('../db/pool');
const logger = require('../utils/logger');

// Instagram API with Instagram Login — tokens are only valid on graph.instagram.com
const API_BASE = 'https://graph.instagram.com/v22.0';

// Every outbound Instagram call MUST carry a timeout. Without one, axios waits on the
// OS default (~2 min on some hosts) and a slow response hangs the whole verify request
// until the client gives up — which surfaced as an intermittent 502 on /verify while the
// very same call succeeded from curl in under 2s.
const IG_TIMEOUT_MS = 12000;

// Force IPv4 for every outbound call.
//
// This host resolves graph.instagram.com to BOTH an A and an AAAA record, but has no
// working IPv6 route. Node 20 defaults to `verbatim` DNS ordering, so it attempts the
// IPv6 address and fails with ETIMEDOUT in ~0.3s — while curl, which falls back to IPv4,
// succeeds in under 2s from the same machine. That mismatch made /verify return an
// intermittent Cloudflare 502 while every manual test of the same URL passed.
//
// setDefaultResultOrder puts IPv4 first for DNS lookups; the axios `family: 4` below is
// a belt-and-braces guard for any lookup path that ignores it.
try { require('dns').setDefaultResultOrder('ipv4first'); } catch (_) { /* older node */ }

function isTransportError(err) {
  if (!err.response) return true; // network / timeout
  return err.response.status >= 500;
}

async function refreshToken(accountId) {
  const acc = await pool.query('SELECT access_token FROM instagram_accounts WHERE id = $1', [accountId]);
  const token = acc.rows[0]?.access_token;
  if (!token) return null;

  try {
    // IG-login long-lived tokens refresh via ig_refresh_token (token must be valid and >24h old)
    const { data } = await axios.get('https://graph.instagram.com/refresh_access_token', {
      params: {
        grant_type: 'ig_refresh_token',
        access_token: token,
      },
      timeout: IG_TIMEOUT_MS,
      family: 4,
    });
    const newExpiry = new Date(Date.now() + (data.expires_in || 60 * 24 * 3600) * 1000);
    await pool.query(
      `UPDATE instagram_accounts SET access_token = $1, refresh_token = $1, token_expiry = $2 WHERE id = $3`,
      [data.access_token, newExpiry, accountId]
    );
    return data.access_token;
  } catch (err) {
    logger.error('Token refresh failed', { accountId, error: err.message });
    return null;
  }
}

async function getValidToken(accountId) {
  const acc = await pool.query(
    'SELECT id, access_token, token_expiry FROM instagram_accounts WHERE id = $1 AND is_active = TRUE',
    [accountId]
  );
  if (!acc.rows.length) return null;
  const row = acc.rows[0];

  if (row.token_expiry && new Date() >= new Date(row.token_expiry)) {
    const newToken = await refreshToken(accountId);
    if (newToken) return newToken;
    return null;
  }
  return row.access_token;
}

async function getValidTokenForUser(userId) {
  return getValidToken(userId);
}

// Current follower count of the campaign owner (their own token, /me)
async function getFollowersCount(ownerUserId) {
  const token = await getValidTokenForUser(ownerUserId);
  if (!token) return null;
  try {
    const { data } = await axios.get(`${API_BASE}/me`, {
      params: { access_token: token, fields: 'followers_count' },
      timeout: IG_TIMEOUT_MS,
      family: 4,
    });
    return typeof data.followers_count === 'number' ? data.followers_count : null;
  } catch (err) {
    if (isTransportError(err)) throw err;
    logger.warn('followers_count fetch error', { ownerUserId, status: err.response?.status });
    throw err;
  }
}

// Current like count of a media object (owner token)
async function getLikeCount(ownerUserId, mediaId) {
  const token = await getValidTokenForUser(ownerUserId);
  if (!token) return null;
  try {
    const { data } = await axios.get(`${API_BASE}/${mediaId}`, {
      params: { access_token: token, fields: 'like_count' },
      timeout: IG_TIMEOUT_MS,
      family: 4,
    });
    return typeof data.like_count === 'number' ? data.like_count : null;
  } catch (err) {
    if (isTransportError(err)) throw err;
    logger.warn('like_count fetch error', { ownerUserId, mediaId, status: err.response?.status });
    throw err;
  }
}

// Follow/like verification is count-delta based: the IG API exposes no follower or
// liker lists. Caller supplies the baseline recorded at task start plus how many
// other completions were verified since then.
async function verifyFollow(ownerUserId, baseline, verifiedSince = 0) {
  if (baseline === null || baseline === undefined) return null; // cannot API-verify
  const current = await getFollowersCount(ownerUserId);
  if (current === null) return null;
  return current >= baseline + verifiedSince + 1;
}

async function verifyLike(ownerUserId, mediaId, baseline, verifiedSince = 0) {
  if (baseline === null || baseline === undefined) return null;
  const current = await getLikeCount(ownerUserId, mediaId);
  if (current === null) return null;
  return current >= baseline + verifiedSince + 1;
}

// Comments are the only listable edge — exact per-user verification.
// Returns true = comment found, false = confirmed absent, null = can't determine
// (owner token missing). null must NOT blame the doer — callers fall back to honor.
async function verifyComment(ownerUserId, mediaId, userInstagramId, username) {
  const token = await getValidTokenForUser(ownerUserId);
  if (!token) return null;

  let after = null;
  for (let page = 0; page < 10; page++) {
    const params = { access_token: token, fields: 'from,text', limit: 50 };
    if (after) params.after = after;

    let data;
    try {
      ({ data } = await axios.get(`${API_BASE}/${mediaId}/comments`, { params, timeout: IG_TIMEOUT_MS, family: 4 }));
    } catch (err) {
      if (isTransportError(err)) throw err;
      logger.warn('Comment verification API error', { ownerUserId, mediaId, status: err.response?.status });
      throw err;
    }

    const found = data.data?.some(c =>
      String(c.from?.id) === String(userInstagramId) ||
      (username && c.from?.username && c.from.username.toLowerCase() === username.toLowerCase())
    );
    if (found) return true;

    after = data.paging?.cursors?.after;
    if (!after) break;
  }
  return false;
}

async function fetchUserPosts(instagramUserId, accessToken) {
  try {
    const { data } = await axios.get(`${API_BASE}/${instagramUserId}/media`, {
      params: {
        access_token: accessToken,
        // media_url is needed as a thumbnail fallback: thumbnail_url is only present
        // on VIDEO/REEL items, so IMAGE and CAROUSEL_ALBUM posts render blank without it.
        // timestamp lets the picker show a date — captions are often meaningless.
        fields: 'id,media_type,thumbnail_url,media_url,permalink,caption,timestamp',
        limit: 50,
      },
      timeout: IG_TIMEOUT_MS,
      family: 4,
    });
    return data.data || [];
  } catch (err) {
    logger.error('Fetch posts failed', { instagramUserId, error: err.message });
    return [];
  }
}

/**
 * Is a post publicly embeddable? This is our ONLY reliable private-account check.
 *
 * Nothing in the Instagram Graph API exposes account privacy: `is_private` and
 * friends are not fields, and a cross-account media read fails with subcode 33 for
 * PUBLIC posts too, so it cannot discriminate. oEmbed can: Instagram refuses to
 * embed media the caller has no permission to see. Its own error says so —
 * "could not be embedded either because it does not exist or you don't have
 * permission to embed it" (code 24 / subcode 2207045).
 *
 * Works unauthenticated on graph.facebook.com/instagram_oembed — no app token and
 * no App Review needed for this read.
 *
 * Returns true (public), false (private / deleted / unavailable), or null when the
 * check itself failed (network, rate limit). NULL MUST NOT BLOCK A CAMPAIGN — an
 * oEmbed outage would otherwise stop every user creating one.
 */
async function isPostPubliclyVisible(permalink) {
  if (!permalink) return null;
  try {
    const { data } = await axios.get('https://graph.facebook.com/v22.0/instagram_oembed', {
      params: { url: permalink, omitscript: true },
      timeout: 8000,
      // family:4 like every other outbound call — this host has no IPv6 route, and
      // graph.facebook.com also publishes an AAAA record. Missing it here made the
      // private-account check silently unreachable (caught by the OEMBED self-test).
      family: 4,
      validateStatus: () => true,
    });
    if (data && data.html) return true;
    if (data && data.error) {
      // 24 / 2207045 = does not exist OR no permission to embed -> not usable as a task.
      if (data.error.code === 24) return false;
      logger.warn('oEmbed unexpected error', { code: data.error.code, msg: data.error.message });
      return null;
    }
    return null;
  } catch (err) {
    logger.warn('oEmbed check failed', { error: err.message });
    return null;   // fail OPEN
  }
}

/**
 * OAuth token exchange. DEAD PATH as of 2026-09-13.
 *
 * Nothing calls the routes that reach this any more: mobile and web both use
 * passwordless device accounts. It only ever worked for Meta TESTERS — both
 * scopes sit at Standard access — so it could never have served real users.
 *
 * Kept rather than deleted because the OAuth routes still exist and a tester
 * token is still strictly better verification than a receipt. It now fails
 * cleanly when INSTAGRAM_APP_SECRET is absent instead of sending an empty
 * client_secret and logging a confusing rejection from Instagram.
 */
async function exchangeCodeForToken(code) {
  if (!process.env.INSTAGRAM_APP_SECRET) {
    logger.warn('OAuth token exchange attempted with no INSTAGRAM_APP_SECRET set', {
      hint: 'Expected: the secret was removed once both surfaces went passwordless.',
    });
    return null;
  }
  try {
    const params = new URLSearchParams();
    params.append('client_id', process.env.INSTAGRAM_APP_ID);
    params.append('client_secret', process.env.INSTAGRAM_APP_SECRET);
    params.append('grant_type', 'authorization_code');
    params.append('redirect_uri', process.env.INSTAGRAM_REDIRECT_URI);
    params.append('code', code);

    const { data } = await axios.post(
      'https://api.instagram.com/oauth/access_token',
      params.toString(),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        // family:4 and a timeout, like every other Instagram call in this file.
        // This function was the ONE that never got them, and it is the only one
        // hitting api.instagram.com rather than graph.instagram.com -- so the
        // earlier IPv4 fix silently skipped it.
        //
        // This host has an AAAA record, the server has no IPv6 route, and Node
        // prefers IPv6. The connection hangs and axios reports an error with NO
        // response body, which logs as error:"" -- indistinguishable from a bad
        // secret unless you test the transport. Verified on the server:
        // curl -6 -> 000, curl -4 -> 405.
        timeout: IG_TIMEOUT_MS,
        family: 4,
      }
    );
    return { accessToken: data.access_token, expiresIn: data.expires_in };
  } catch (err) {
    // Log the app id (NOT the secret) alongside Instagram's own error. A mismatch
    // between the client_id that ISSUED the code (mobile/web) and the one redeeming
    // it here fails exactly like a bad secret or an unregistered redirect_uri, and
    // without this line all three look identical: a bare "Sign-in failed".
    const igError = err.response?.data || err.message;
    logger.error('Token exchange failed', {
      error: igError,
      client_id_used: process.env.INSTAGRAM_APP_ID,
      redirect_uri_used: process.env.INSTAGRAM_REDIRECT_URI,
      hint: 'If the client_id here differs from the one the CLIENT used to get the code, that is the cause.',
    });
    return null;
  }
}

async function getLongLivedToken(shortLivedToken) {
  if (!process.env.INSTAGRAM_APP_SECRET) return null;
  try {
    const { data } = await axios.get('https://graph.instagram.com/access_token', {
      params: {
        grant_type: 'ig_exchange_token',
        client_secret: process.env.INSTAGRAM_APP_SECRET,
        access_token: shortLivedToken,
      },
      // Every outbound Instagram call needs these; see exchangeCodeForToken.
      timeout: IG_TIMEOUT_MS,
      family: 4,
    });
    return { accessToken: data.access_token, expiresIn: data.expires_in };
  } catch (err) {
    logger.error('Long-lived token exchange failed', { error: err.response?.data || err.message });
    return null;
  }
}

async function getInstagramUserInfo(accessToken) {
  try {
    const { data } = await axios.get('https://graph.instagram.com/v22.0/me', {
      params: {
        access_token: accessToken,
        // account_type is a real field (BUSINESS | MEDIA_CREATOR | PERSONAL) — it used
        // to be hardcoded to 'business' below, so every profile displayed "business"
        // regardless of what the account actually was.
        fields: 'id,username,name,account_type,profile_picture_url',
      },
      timeout: IG_TIMEOUT_MS,
      family: 4,
    });
    return {
      instagramUserId: data.id,
      username: data.username || data.name || `user_${data.id}`,
      // Lower-cased for display; null rather than a guess when absent.
      accountType: data.account_type ? String(data.account_type).toLowerCase() : null,
      profilePicUrl: data.profile_picture_url || null,
    };
  } catch (err) {
    logger.error('Fetch user info failed', { error: err.response?.data || err.message });
    return null;
  }
}

module.exports = {
  isPostPubliclyVisible,
  verifyFollow, verifyLike, verifyComment,
  getFollowersCount, getLikeCount,
  fetchUserPosts, exchangeCodeForToken, getLongLivedToken,
  getInstagramUserInfo, getValidToken, getValidTokenForUser,
};
