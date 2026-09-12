const { Router } = require('express');
const { signIn, instagramCallback, instagramStatus, deviceSignIn } = require('../controllers/authController');

const router = Router();
// Passwordless. Creates the account on first call, returns a token on every call,
// so the app needs no login screen at all. Instagram OAuth below is kept for the
// tester accounts that still have working scopes.
router.post('/device', deviceSignIn);

router.post('/instagram', signIn);
router.get('/instagram/callback', instagramCallback);
router.get('/instagram/status', instagramStatus);
// Hands the OAuth result back to the app. Custom Tabs can block 302s to custom
// schemes without a user gesture, so serve an auto-redirect page with a manual
// fallback link instead of a bare redirect.
router.get('/done', (req, res) => {
  // Web sign-ins mark their state with a `web_` prefix (see web/app.js generateState).
  // Those must return to the browser app: com.instabooster:// dead-ends on desktop and
  // strands the user on this page. Mobile states never carry the prefix, so the
  // (hard-won) mobile bounce below is untouched. When WEB_APP_URL is unset this falls
  // through to the app bounce, which is also fine for the popup flow — there the SPA
  // polls /auth/instagram/status itself and never needs this page to do anything.
  const sid = req.query.sid || req.query.session_id;
  if (sid && String(sid).startsWith('web_') && process.env.WEB_APP_URL) {
    try {
      const back = new URL(process.env.WEB_APP_URL);
      for (const [k, v] of Object.entries(req.query)) back.searchParams.set(k, v);
      return res.redirect(back.toString());
    } catch { /* malformed WEB_APP_URL — fall through to the app bounce */ }
  }

  const qs = new URLSearchParams(req.query).toString();
  const appUrl = `com.instabooster://auth${qs ? '?' + qs : ''}`;
  const attrUrl = appUrl.replace(/&/g, '&amp;'); // safe for HTML attributes (values already URL-encoded)
  // The global helmet CSP blocks inline scripts. Relax it for THIS response only so
  // the auto-redirect runs; meta-refresh is a no-JS fallback, anchor a manual one.
  res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'");
  res.set('Content-Type', 'text/html').send(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>InstaBooster</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="0;url=${attrUrl}">
<style>body{font-family:sans-serif;background:#0A0A0F;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0}
a{background:#E1306C;color:#fff;text-decoration:none;padding:14px 28px;border-radius:12px;font-weight:600;margin-top:16px}</style>
</head><body>
<p>Returning to InstaBooster…</p>
<a href="${attrUrl}">Open the app</a>
<script>window.location.replace(${JSON.stringify(appUrl)});</script>
</body></html>`);
});

module.exports = router;
