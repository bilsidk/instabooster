# InstaBooster

An engagement exchange for Instagram creators. Earn coins by completing follow,
like, and comment tasks, then spend them on campaigns for your own account.

- Android app: https://play.google.com/store/apps/details?id=com.instabooster.app
- Web app: https://insta.subsbooster.com
- All Booster apps: https://subsbooster.com
- Support: support@subsbooster.com

The released app is newer than the code in this repository.

## Layout

```
backend/     Express API and PostgreSQL (server.js, src/, package.json)
mobile/      React Native app
web/         Web app in plain JavaScript, with no build step
brand/       Icons and store pictures
```

Each part stands alone: `backend/` and `mobile/` have their own `package.json`,
and `web/` is a folder of plain files.

## Running each part

```bash
# backend (copy .env.example to backend/.env and fill it in first)
cd backend && npm install && npm start

# mobile
cd mobile && npm install && npx react-native run-android

# web: serve the web/ folder with any static file server
```

## Secrets

Real settings live only in `backend/.env`, which git ignores. Never commit
passwords, keys, or tokens. `.env.example` shows the names with sample values.
