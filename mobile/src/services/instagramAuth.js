import InAppBrowser from 'react-native-inappbrowser-reborn';
import { Linking } from 'react-native';
import Config from 'react-native-config';
import { getDeviceId } from './api';

// The backend's /auth/done page bounces the Custom Tab back into the app on
// this scheme (registered in AndroidManifest) — an https redirectUrl can never
// re-enter the app without verified App Links.
const APP_RETURN_URL = 'com.instabooster://auth';

function generateState() {
  // 3 segments of base-36 ≈ 33 chars, well above the 16-char minimum the server enforces
  return (
    Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2) +
    Math.random().toString(36).slice(2)
  );
}

function buildAuthUrl(state) {
  return (
    `https://www.instagram.com/oauth/authorize` +
    `?client_id=${Config.INSTAGRAM_APP_ID}` +
    `&redirect_uri=${encodeURIComponent(Config.API_URL + '/auth/instagram/callback')}` +
    `&response_type=code` +
    `&scope=${encodeURIComponent('instagram_business_basic,instagram_business_manage_comments')}` +
    `&force_authentication=1` +
    `&state=${state}`
  );
}

// Exchange a session id from the /auth/done bounce for the JWT. Exported because the
// Custom Tab is NOT the only way that bounce can come back: if Android shows an
// "open with" chooser for com.instabooster://auth, the OS routes the deep link straight
// to MainActivity, InAppBrowser.openAuth never resolves, and AuthContext's Linking
// handler is the only thing that sees it.
export async function exchangeSessionForToken(sessionId) {
  return _pollForToken(sessionId);
}

/**
 * Poll until the server has the token, or we give up.
 *
 * Despite the name this used to fire exactly ONCE. The server answers
 * `200 {ready:false}` while the OAuth callback is still in flight, and a single
 * fetch turned that into `null` — which the app reads as "not signed in", so it
 * asks the user to connect their account again immediately after a successful
 * login. Observed on device: `[Auth] token: 'missing'` right after a good
 * deep-link return.
 *
 * The race is real and ordinary: the browser redirects the user back BEFORE the
 * server has finished exchanging the code. `ready:false` means "not yet", never
 * "no" — only an explicit error is a no.
 */
const POLL_ATTEMPTS = 20;
const POLL_INTERVAL_MS = 750;

async function _pollForToken(sessionId) {
  const deviceId = await getDeviceId();
  // `sid`, NOT `session_id`: Namecheap's mod_security 403s any request carrying a
  // `session_id` query parameter before it reaches Node, so the old name made every
  // login fail with a non-JSON 403 that surfaced here as "Sign-in failed".
  const url = `${Config.API_URL}/auth/instagram/status` +
    `?sid=${encodeURIComponent(sessionId)}` +
    (deviceId ? `&device_id=${encodeURIComponent(deviceId)}` : '');

  for (let attempt = 0; attempt < POLL_ATTEMPTS; attempt++) {
    let resp, data;
    try {
      resp = await fetch(url);
      data = await resp.json().catch(() => ({}));
    } catch (e) {
      // A transport blip mid-login should not end the login. Keep trying until
      // the attempts run out, then report it.
      if (attempt === POLL_ATTEMPTS - 1) throw e;
      await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
      continue;
    }

    // Include the status code — a bare "Sign-in failed" hid a 403 from the web
    // server (not the app) for an entire debugging session.
    if (!resp.ok) throw new Error(data.error || `Sign-in failed (HTTP ${resp.status})`);

    if (data.token) return data.token;

    // `ready:true` with no token is the server having consumed the session
    // without issuing one — a real failure, not a "not yet". Do not keep polling.
    if (data.ready) throw new Error(data.error || 'Sign-in failed');

    await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
  }
  throw new Error('Sign-in timed out. Please try again.');
}

export async function initiateInstagramAuth() {
  const state = generateState();
  const authUrl = buildAuthUrl(state);

  console.log('[Auth] authUrl:', authUrl);

  try {
    const available = await InAppBrowser.isAvailable();
    console.log('[Auth] InAppBrowser available:', available);

    if (available) {
      const result = await InAppBrowser.openAuth(authUrl, APP_RETURN_URL, {
        // Android
        showTitle: false,
        enableUrlBarHiding: true,
        enableDefaultShare: false,
        forceCloseOnRedirection: true,
        // iOS — private session, no shared Safari cookies
        ephemeralWebSession: true,
      });

      if (result.type === 'success' && result.url) {
        const qs = result.url.split('?')[1]?.split('#')[0] || '';
        const params = new URLSearchParams(qs);

        const error = params.get('error');
        if (error) throw new Error(decodeURIComponent(error));

        // Token is stored server-side keyed by state/sid; fetch it now
        const sid = params.get('sid') || state;
        return await _pollForToken(sid);
      }
      return null;
    } else {
      return await _fallbackDeepLink(authUrl, state);
    }
  } catch (err) {
    if (err.message === 'cancelled') return null;
    throw err;
  }
}

async function _fallbackDeepLink(authUrl, state) {
  return new Promise((resolve, reject) => {
    const sub = Linking.addEventListener('url', async ({ url }) => {
      if (!url?.startsWith(APP_RETURN_URL)) return;
      sub.remove();
      const qs = url.split('?')[1]?.split('#')[0] || '';
      const params = new URLSearchParams(qs);
      const sid = params.get('sid') || state;
      try {
        resolve(await _pollForToken(sid));
      } catch (e) { reject(e); }
    });
    Linking.openURL(authUrl);
    setTimeout(() => { sub.remove(); resolve(null); }, 5 * 60 * 1000);
  });
}

export default { initiateInstagramAuth };
