# InstaGrowth — web app

Buildless vanilla-JS SPA. No npm, no bundler, no build step: upload the folder and
it runs. Architecture follows the SubsBooster web app (`D:\react\subsbooster`) —
one global `S` state object, mutate-then-`render()`, full re-render, a single
delegated click listener.

The important difference from that reference: SubsBooster talks to Google and
Supabase directly and has no backend of its own. This app is a **client for the
InstaGrowth Express API** and speaks the same protocol as
`mobile/src/services/api.js`. **If you change a payload in one, change it in both.**

## One deployable

The whole folder goes to the root of **`insta.subsbooster.com`**. The app is the
site — there is no separate marketing page.

| URL | File |
|---|---|
| `https://insta.subsbooster.com/` | `index.html` + `app.js` — the SPA |
| `https://insta.subsbooster.com/privacy.html` | `privacy.html` |
| `https://insta.subsbooster.com/terms.html` | `terms.html` |
| `https://insta.subsbooster.com/delete-account.html` | `delete-account.html` |

The three legal pages are static HTML with no JS. They are **not optional**: Play
and Meta both require a publicly reachable privacy policy and account-deletion page,
and Play additionally wants the privacy policy linked from inside the app — that
link lives at the bottom of the Profile tab. Their URLs get submitted to both
consoles, so avoid moving them afterwards.

`_parked/landing.html` is **not deployed**. It is the InstaGrowth marketing page,
kept for the planned `subsbooster.com` hub that will link all the owner's apps.
Its own header explains what to fix before reusing it.

### Still placeholders

The app URL is now wired in everywhere. Two things are not:

- **`support@example.com`** in the three legal pages. A legal page with a
  non-working contact address is worse than none, so this must be a real inbox.
  ```bash
  cd web && sed -i 's|support@example.com|YOUR-REAL-EMAIL|g' privacy.html terms.html delete-account.html
  ```
- **`terms.html` §11** names no governing-law jurisdiction.

## Files

| File | Purpose |
|---|---|
| `site/index.html` | Marketing landing. Instagram-gradient wordmark, how-it-works, features. |
| `site/privacy.html` | Privacy policy, written against the **actual** schema — including the `account_history` record retained after deletion. |
| `site/terms.html` | Terms. Coins have no monetary value and cannot be bought; reclaims, bans, Instagram disclaimer. |
| `site/delete-account.html` | Account-deletion instructions. Play and Meta both require a publicly reachable page for this. |
| `index.html` | Shell + the whole design system. Palette mirrors `mobile/src/theme.js`. |
| `app.js` | Everything: state, API client, OAuth, screens, render, events. |
| `sw.js` | Caches the shell only. **Never caches API responses** — a stale coin balance or task feed would contradict the database. |
| `manifest.json` | PWA metadata. |
| `favicon*`, `apple-touch-icon.png`, `icon-512-maskable.png` | From `brand/web/`. |

## Screens

Login · Task feed (filterable) · Task detail with start/countdown/verify ·
Create campaign · My campaigns (pause/resume/cancel) · Profile ·
Transaction history · Admin (mode switch, find/grant/promote/ban).

That is parity with the eight mobile screens, minus Onboarding.

## Configuration

Three constants at the top of `app.js`:

- `API_URL` — backend origin. **Hardcoded deliberately in one place.** The mobile
  app once had this pinned in `api.js` while `instagramAuth.js` read it from config;
  login succeeded and every authenticated call then went to a dead host. One source.
- `INSTAGRAM_APP_ID` — public, safe in client code.
- `ALLOW_EARN_ON_WEB` — see the security note below.

Server side, in `.env`:

- `WEB_APP_URL` — where `/auth/done` returns a browser sign-in to.
- `ALLOWED_ORIGINS` — **must include this app's origin** or every call is CORS-blocked.

## How web sign-in works (and why it needed almost no backend change)

The backend keys its in-memory OAuth session map by the `state` **the client
generates**. So the web reuses the existing, already-registered redirect URI —
**no new entry in the Meta dashboard**:

1. `app.js` generates `state` prefixed `web_` and sends the user to Instagram.
2. Instagram → `GET /auth/instagram/callback` → backend stores the JWT under `state`
   and redirects to `/auth/done?ok=1&sid=<state>`.
3. `/auth/done` sees the `web_` prefix and redirects to `WEB_APP_URL` instead of
   bouncing to `com.instagrowth://auth`, which dead-ends in a desktop browser.
4. The SPA reads `?sid=`, calls `/auth/instagram/status?sid=…&device_id=…`, gets
   the JWT, and the server deletes the single-use session.

Two paths exist because popups are unreliable on mobile browsers: a **popup** flow
(the SPA polls and never needs `/auth/done` to do anything) and a **top-level
redirect** fallback (needs the `WEB_APP_URL` redirect above). Both end at the same
`/auth/instagram/status` pickup.

Use `sid`, never `session_id` — Namecheap's mod_security 403s the latter before it
reaches Node.

## ⚠️ Security: the web weakens device binding

`MAX_ACCOUNTS_PER_DEVICE` (3) is enforced against `device_id` at token pickup. On
mobile that id lives in AsyncStorage — spoofable, but it takes a reinstall. **On the
web it lives in localStorage, and any incognito window is a fresh device.** The cap
is therefore close to unenforceable here.

What still holds, because it is account-bound rather than device-bound:

- `account_history` — bans and signup-bonus claims survive account deletion.
- `409 MUST_START` — the server-side start baseline, which closed the critical
  honor-mode farming bypass. The web client honours it: Verify stays disabled until
  the post is opened.
- `completions UNIQUE(task_id,user_id)` — one payout per task per user.
- Velocity limits, trust score, auto-ban.

The real gate on mass farming is still needing a genuine Instagram Business account
per identity. But if farming pressure shows up on the web specifically, set
`ALLOW_EARN_ON_WEB = false` in `app.js`: campaigns, profile and admin stay, and
earning moves back to the harder mobile surface. That switch only hides UI — **the
server enforces nothing extra for web**, so treat it as a product lever, not a
security control.

## ⚠️ Where the SubsBooster reference deliberately diverges

Copy SubsBooster's **structure and design**, never its **claims**. That app's whole
positioning is "no coins, no tasks, nothing rewards a user for subscribing" — its
own `app.js` header says incentivized engagement is what got OAuth verification
rejected. InstaGrowth is the opposite: incentivized engagement *is* the product.

So the marketing and legal copy here is written from scratch against what
InstaGrowth actually does. Do not paste SubsBooster's compliance language in — it
would be false here, and false compliance copy is worse than none.

The flip side is a real, unresolved business risk: reciprocal-engagement platforms
sit badly with Instagram's platform terms, and this app depends on Instagram API
access that Meta can withdraw. `terms.html` §3 puts that risk on the user in
writing, which is the honest minimum, not a fix. Worth a decision before any
public launch or app-review submission.

## Deploy

Static files — no Node process needed. On the Namecheap cPanel setup, create the
`insta.subsbooster.com` subdomain, then:

1. Upload the contents of `web/` to that subdomain's document root, **excluding
   `README.md` and `_parked/`**.
2. In `~/insta-backend/.env` set:
   - `WEB_APP_URL=https://insta.subsbooster.com`
   - `ALLOWED_ORIGINS=…,https://insta.subsbooster.com`
   Restart the Node app.
3. `API_URL` in `app.js` stays `https://insta.viralboostnow.com` — the backend did
   not move. The web app and the API are on different registrable domains, so every
   call is cross-origin and the CORS entry above is load-bearing, not optional.
4. Smoke test: load `/`, click through to `/app/`, sign in with Instagram, and
   confirm the header coin balance matches the mobile app for the same account.

### Note on the domain choice

`subsbooster.com` is the domain SubsBooster was OAuth-verified on, and that
verification rested on it having no incentivized engagement. Hosting an engagement
exchange on a subdomain associates the two at the registrable-domain level, which
is what a reviewer inspects on re-verification. Chosen deliberately by the owner;
recorded here so the trade-off is not rediscovered later.

Serving it from Express instead would need `express.static`, which the backend does
not currently use — it is a JSON API with a single HTML route (`/auth/done`).
