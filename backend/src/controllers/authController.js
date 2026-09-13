const jwt = require('jsonwebtoken');
const pool = require('../db/pool');
const referral = require('../services/referralService');
const instagram = require('../services/instagramService');
const deviceAuth = require('../services/deviceAuthService');
const cfg = require('../config');

const BASE_URL = () => process.env.PUBLIC_BASE_URL || 'https://insta-production-91be.up.railway.app';

// In-memory session store for OAuth polling (TTL: 10 minutes)
const _sessions = new Map();
setInterval(() => {
  const cutoff = Date.now() - 10 * 60 * 1000;
  for (const [k, v] of _sessions) { if (v.at < cutoff) _sessions.delete(k); }
}, 60 * 1000);

async function _upsertAccount(userInfo, accessToken, expiresIn, deviceId, referralCode, opts = {}) {
  // grantBonus defaults TRUE so the OAuth path is completely unchanged. The device
  // path passes false until Play Integrity exists, because a device id costs
  // nothing to regenerate and an unconditional bonus there is an infinite faucet.
  const grantBonus = opts.grantBonus !== false;
  const expiry = new Date(Date.now() + (expiresIn || 5184000) * 1000);

  // Check history: block banned re-signups, skip bonus for returning users
  const hist = await pool.query(
    'SELECT bonus_granted, was_banned, ban_reason FROM account_history WHERE instagram_user_id = $1',
    [userInfo.instagramUserId]
  );
  const history = hist.rows[0];

  if (history?.was_banned) {
    const err = new Error(history.ban_reason || 'Account permanently banned');
    err.status = 403;
    err.code = 'ACCOUNT_BANNED';
    throw err;
  }

  const alreadyGotBonus = history?.bonus_granted || false;
  const startingCoins = (alreadyGotBonus || !grantBonus) ? 0 : 50;

  const r = await pool.query(
    `INSERT INTO instagram_accounts
       (instagram_user_id, username, account_type, profile_pic_url, access_token, refresh_token, token_expiry, coins)
     VALUES ($1, $2, $3, $4, $5, $5, $6, $7)
     ON CONFLICT (instagram_user_id) DO UPDATE SET ${opts.preserveProfile
       // Device accounts: a no-op update, purely to get RETURNING. The username
       // here is a placeholder, and once the WebView binds the real Instagram
       // handle, overwriting it on the next launch would silently unbind it.
       ? 'instagram_user_id = EXCLUDED.instagram_user_id'
       : `username        = EXCLUDED.username,
       account_type    = EXCLUDED.account_type,
       profile_pic_url = EXCLUDED.profile_pic_url,
       access_token    = EXCLUDED.access_token,
       refresh_token   = EXCLUDED.refresh_token,
       token_expiry    = EXCLUDED.token_expiry`}
     RETURNING id, (xmax = 0) AS is_new`,
    [userInfo.instagramUserId, userInfo.username, userInfo.accountType,
     userInfo.profilePicUrl, accessToken, expiry, startingCoins]
  );

  const { id, is_new } = r.rows[0];

  if (is_new && !alreadyGotBonus && grantBonus) {
    await pool.query(
      `INSERT INTO transactions (user_id, amount, type, description) VALUES ($1, 50, 'bonus', 'tx:welcome_bonus')`,
      [id]
    );
    await pool.query(
      `INSERT INTO account_history (instagram_user_id, bonus_granted, updated_at)
       VALUES ($1, TRUE, NOW())
       ON CONFLICT (instagram_user_id) DO UPDATE SET bonus_granted = TRUE, updated_at = NOW()`,
      [userInfo.instagramUserId]
    );
  }

  // Referrals are recorded for genuinely NEW accounts only — `alreadyGotBonus`
  // means account_history has seen this Instagram id before, so a deleted-and-
  // recreated account cannot claim a referral a second time. Nothing is paid here
  // (see referralService header); this only records the pending relationship.
  if (is_new && !alreadyGotBonus && referralCode) {
    await referral.applyReferralAtSignup(id, referralCode);
  }

  if (deviceId) {
    await pool.query('UPDATE instagram_accounts SET device_id = $1 WHERE id = $2', [deviceId, id]);
    await pool.query(
      `INSERT INTO device_accounts (device_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [deviceId, id]
    );
  }

  return id;
}

async function signIn(req, res, next) {
  try {
    const { code, device_id } = req.body;
    if (!code) return res.status(400).json({ error: 'Authorization code required' });

    const tokenResult = await instagram.exchangeCodeForToken(code);
    if (!tokenResult) return res.status(400).json({ error: 'Token exchange failed' });

    const longLived = await instagram.getLongLivedToken(tokenResult.accessToken);
    const accessToken = longLived?.accessToken || tokenResult.accessToken;
    const expiresIn   = longLived?.expiresIn   || tokenResult.expiresIn;

    const userInfo = await instagram.getInstagramUserInfo(accessToken);
    if (!userInfo) return res.status(400).json({ error: 'Could not fetch Instagram profile' });

    if (device_id) {
      const deviceCount = await pool.query(
        'SELECT COUNT(DISTINCT user_id) AS n FROM device_accounts WHERE device_id = $1',
        [device_id]
      );
      if (parseInt(deviceCount.rows[0].n, 10) >= cfg.MAX_ACCOUNTS_PER_DEVICE)
        return res.status(403).json({ error: 'Too many accounts on this device.', code: 'DEVICE_LIMIT' });
    }

    const userId = await _upsertAccount(userInfo, accessToken, expiresIn, device_id);
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
    const { rows } = await pool.query('SELECT * FROM instagram_accounts WHERE id = $1', [userId]);
    res.json({ token, user: rows[0], instagram_connected: true });
  } catch (err) {
    if (err.code === 'ACCOUNT_BANNED') return res.status(403).json({ error: err.message, code: err.code });
    next(err);
  }
}

async function instagramCallback(req, res, next) {
  const BASE = BASE_URL();
  try {
    const { code: rawCode, error, state } = req.query;
    const code = rawCode?.split('#')[0];

    if (error || !code)
      return res.redirect(`${BASE}/auth/done?error=${encodeURIComponent(error || 'cancelled')}`);

    // Reject short/missing states — mitigates CSRF and session fixation
    if (!state || state.length < 16)
      return res.redirect(`${BASE}/auth/done?error=invalid_state`);

    const tokenResult = await instagram.exchangeCodeForToken(code);
    if (!tokenResult) return res.redirect(`${BASE}/auth/done?error=token_exchange_failed`);

    const longLived = await instagram.getLongLivedToken(tokenResult.accessToken);
    const accessToken = longLived?.accessToken || tokenResult.accessToken;
    const expiresIn   = longLived?.expiresIn   || tokenResult.expiresIn;

    const userInfo = await instagram.getInstagramUserInfo(accessToken);
    if (!userInfo) return res.redirect(`${BASE}/auth/done?error=profile_fetch_failed`);

    // The referral code rides inside the client-generated `state` as a `~REF`
    // suffix (see web/app.js generateState). State is the only value that survives
    // the round trip through Instagram, so this needs no extra server-side storage
    // and cannot be tampered with any more than the state itself already could be.
    // A bad or unknown code is ignored by applyReferralAtSignup.
    const tilde = state.indexOf('~');
    const referralCode = tilde > -1 ? state.slice(tilde + 1) : null;

    const userId = await _upsertAccount(userInfo, accessToken, expiresIn, null, referralCode);
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '30d' });

    // Token goes into session store only — not in the redirect URL
    _sessions.set(state, { token, userId, at: Date.now() });
    res.redirect(`${BASE}/auth/done?ok=1&sid=${encodeURIComponent(state)}`);
  } catch (err) {
    const BASE2 = BASE_URL();
    if (err.code === 'ACCOUNT_BANNED')
      return res.redirect(`${BASE2}/auth/done?error=${encodeURIComponent(err.message)}`);
    next(err);
  }
}

async function instagramStatus(req, res, next) {
  try {
    // Read `sid` FIRST. Namecheap's mod_security returns a 403 HTML page for any request
    // carrying a `session_id` query parameter — it matches a session-fixation signature —
    // so the request never reaches Express at all. Verified 2026-09-03: `?sid=x` and
    // `?sessionid=x` both reach Node (400), `?session_id=x` is 403 regardless of value.
    // That silently blocked EVERY login: the client saw a non-JSON non-200 and reported
    // "Sign-in failed". `session_id` is still accepted for older builds, but any client
    // sending it is blocked upstream anyway — it can only ever arrive on a host without
    // that rule. Do not rename this back.
    const { sid, session_id, device_id } = req.query;
    const sessionKey = sid || session_id;
    if (!sessionKey) return res.status(400).json({ error: 'sid required' });
    const entry = _sessions.get(sessionKey);
    if (!entry) return res.json({ ready: false });

    // The OAuth callback has no device context, so the device cap is enforced
    // here — at token pickup — before the app ever gets a usable session.
    if (device_id && entry.userId) {
      const deviceCount = await pool.query(
        'SELECT COUNT(DISTINCT user_id) AS n FROM device_accounts WHERE device_id = $1 AND user_id != $2',
        [device_id, entry.userId]
      );
      if (parseInt(deviceCount.rows[0].n, 10) >= cfg.MAX_ACCOUNTS_PER_DEVICE) {
        _sessions.delete(sessionKey);
        return res.status(403).json({ ready: true, error: 'Too many accounts on this device.', code: 'DEVICE_LIMIT' });
      }
      await pool.query('UPDATE instagram_accounts SET device_id = $1 WHERE id = $2', [device_id, entry.userId]);
      await pool.query(
        'INSERT INTO device_accounts (device_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [device_id, entry.userId]
      );
    }

    // Single-use: delete by the SAME key we looked up with. Deleting by `session_id` here
    // would no-op whenever the client sent `sid`, leaving the session replayable.
    _sessions.delete(sessionKey);
    return res.json({ ready: true, token: entry.token });
  } catch (err) { next(err); }
}

/**
 * Passwordless sign-in. POST /auth/device { device_id, referral_code? }
 *
 * Creates the account on first call and returns a token on every call, so the
 * client needs no separate register step — there is no screen for the user at all.
 *
 * Reuses _upsertAccount deliberately rather than writing a parallel insert: the
 * ban-evasion check, the account_history write and the referral recording all
 * live there, and a second code path would drift from them. The derived key goes
 * in instagram_user_id, which is exactly the column account_history remembers, so
 * clearing app data and returning is caught by the SAME mechanism that catches a
 * deleted-and-recreated Instagram account.
 */
async function deviceSignIn(req, res, next) {
  try {
    const { device_id, hw_id, referral_code } = req.body || {};
    const deviceId = deviceAuth.validateDeviceId(device_id);
    const legacyKey = deviceAuth.deriveAccountKey(deviceId);

    // Prefer the HARDWARE id. The random device id lives in app storage, so
    // clearing data or reinstalling minted a new account every time. The web has
    // no hardware id and keeps working on the random one.
    const hwId = deviceAuth.validateHardwareId(hw_id);
    const accountKey = hwId ? deviceAuth.deriveHardwareKey(hwId) : legacyKey;

    if (hwId) {
      // Move an account created before the hardware id existed onto it, so the
      // upgrade costs nobody their coins. Only when no hardware-keyed account
      // exists yet — otherwise the hardware account is the real one and wins.
      const moved = await pool.query(
        `UPDATE instagram_accounts SET instagram_user_id = $1
          WHERE instagram_user_id = $2
            AND NOT EXISTS (SELECT 1 FROM instagram_accounts WHERE instagram_user_id = $1)
          RETURNING id`, [accountKey, legacyKey]);
      if (moved.rows.length) {
        // Carry the ban/bonus memory across. Copied, not moved: the old key stays
        // banned too, so the legacy path is not a way back in.
        await pool.query(
          `INSERT INTO account_history (instagram_user_id, bonus_granted, was_banned, ban_reason, updated_at)
           SELECT $1, bonus_granted, was_banned, ban_reason, NOW()
             FROM account_history WHERE instagram_user_id = $2
           ON CONFLICT (instagram_user_id) DO UPDATE SET
             bonus_granted = account_history.bonus_granted OR EXCLUDED.bonus_granted,
             was_banned    = account_history.was_banned    OR EXCLUDED.was_banned,
             ban_reason    = COALESCE(account_history.ban_reason, EXCLUDED.ban_reason),
             updated_at    = NOW()`, [accountKey, legacyKey]);
      }
    }

    // A placeholder handle. The user has not told us their Instagram yet, and
    // pretending otherwise would put an unverified name in front of other users.
    const userInfo = {
      instagramUserId: accountKey,
      username: `user_${accountKey.slice(4, 12)}`,
      accountType: null,
      profilePicUrl: null,
    };

    // No token exists on this path — there is no Instagram session. Passing nulls
    // keeps the column semantics honest: a NULL access_token means "cannot call
    // the API", which is precisely true here, and getValidToken already handles it.
    // _upsertAccount returns the id only, so read the row back rather than
    // assuming a shape — coins in particular depends on bonus logic inside it.
    const accountId = await _upsertAccount(
      userInfo, null, null, deviceId, referral_code,
      { grantBonus: deviceAuth.shouldGrantWelcomeBonus(), preserveProfile: true }
    );

    // Sticky: once an account has signed in from a phone it stays a phone
    // account. Clearing it on a later hw-less request would let a modified client
    // drop the receipt requirement just by omitting hw_id.
    if (hwId) {
      await pool.query('UPDATE instagram_accounts SET hw_bound = TRUE WHERE id = $1 AND hw_bound IS NOT TRUE', [accountId]);
    }

    const r = await pool.query(
      'SELECT id, username, coins, handle_verified FROM instagram_accounts WHERE id = $1',
      [accountId]
    );
    const account = r.rows[0];

    const token = deviceAuth.signToken(accountId);
    return res.json({
      token,
      user: {
        id: account.id,
        username: account.username,
        coins: account.coins,
        handle_verified: account.handle_verified === true,
        auth_provider: 'device',
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { signIn, instagramCallback, instagramStatus, deviceSignIn };
