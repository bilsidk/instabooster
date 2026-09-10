# InstaGrowth

Instagram engagement exchange. Earn coins by completing follow / like / comment
tasks, spend them to run your own growth campaigns.

## Layout

```
backend/     Express API + Postgres  (server.js, src/, package.json)
mobile/      React Native app        (RN 0.85.3, 15 locales)
web/         Buildless web SPA       (vanilla JS, no bundler)
brand/       Icons and store assets
```

Each of the three is independent: `backend/` and `mobile/` have their own
`package.json`, and `web/` has no build step at all — it is plain files served
statically.

## Running each part

```bash
# backend
cd backend && npm install && npm start        # reads backend/.env

# mobile
cd mobile && npm install && npx react-native run-android

# web — no build. Serve the folder, or open index.html against a running API.
```

## Deployment

The backend runs on Namecheap cPanel at `insta.viralboostnow.com`, from a git
clone at `~/insta-backend`. **That clone does not auto-pull** — at the time of
writing it sits on an old commit with local edits that match what is committed
here. Treat a deploy as a deliberate step, not something that happens on push.

The web SPA is served from `~/public_html/insta.subsbooster.com`.

> **Note on the restructure.** `server.js`, `src/` and `package.json` used to sit
> at the repository root, which is still the shape the server expects. Moving the
> app root on the server, or adjusting the Node app's startup path in cPanel, is
> required before the next deploy from a fresh clone.

## Secrets

`.env` is ignored and must never be committed. A populated `backend/.env` was
committed here while this repository was **public** — deleting it later did
nothing, because git history is permanent. Those values need rotating:
`INSTAGRAM_APP_SECRET`, `JWT_SECRET` (it forges tokens for any user, including
owner) and the database password.
