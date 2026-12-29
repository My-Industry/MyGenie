# MyGenie

MyGenie is a social wishlist platform where users can share their wishes, discover what others dream of, and connect with people who might help make those wishes come true.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · MongoDB + Mongoose · Tailwind CSS 4

## Run it

Requires Node 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # set MONGODB_URI (local, Docker or Atlas); skip if .env already has it
docker compose up -d         # optional: MongoDB on localhost:27017
npm run dev
```

Open http://localhost:4000. The website and the [mobile app](Mobile/README.md) both use this one server, so they share the same data.

With no database configured, `npm run dev:memory` starts a local one instead (data is kept in `./.mongo-data`; the first run may download a MongoDB binary). If `MONGODB_URI` is set, it uses that database.

## Commands

| Command | Purpose |
|---|---|
| `npm test` | API tests against a temporary MongoDB (auth, privacy, follows, feed, images) |
| `npm run typecheck` | Type checking |
| `npm run build` / `npm start` | Production build and server |

On Windows, run `npm test` from a terminal whose path begins with an upper-case drive letter (`C:\`), otherwise Vitest fails with "failed to find the runner".

## Layout

```text
src/
  app/          pages and API routes
  components/   UI
  services/     business rules and privacy checks (used by pages and API alike)
  models/       Mongoose schemas
  lib/          database, sessions, rate limiting, file storage
  utils/        validation, pagination, errors
  proxy.ts      redirects signed-out visitors (Next 16's replacement for middleware)
```

## Privacy and security

- Who can see a wish is decided on the server. A wish you may not see returns 404, the same as a missing one.
- Explore lists public wishes only. The feed lists public and followers-only wishes from people you follow.
- An uploaded image is visible only to those who can see a wish (or profile) that shows it. An image given as an external URL is not protected: anyone with that URL can open it.
- Following is open, with no approval step, so "Followers" visibility means "anyone who chooses to follow you".
- Passwords are hashed with Argon2id. Sessions are random tokens in HTTP-only cookies, stored hashed and revoked on logout.
- Login is limited to 10 attempts per account per 15 minutes.

## API

Beyond the endpoints in the MVP spec: `GET /api/users/:username/wishes`, `GET /api/search/users?q=`, `POST /api/uploads`, `GET /api/images/:name`. Lists are paginated with `?cursor=`.

## Before deploying

- Serve over HTTPS; the session cookie is `Secure` in production.
- Put the app behind a reverse proxy that overwrites `X-Forwarded-For`, then set `TRUST_PROXY=true` to enable per-IP rate limits.
- Uploaded images are stored in MongoDB (4 MB each). Move `src/lib/storage.ts` to cloud storage if they outgrow it.
- Not built yet: email verification, password reset, account deletion, cleanup of uploaded images that were never attached to anything.
