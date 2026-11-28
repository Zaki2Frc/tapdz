# TapDZ — Smart Business Cards

TapDZ is a React, Express, tRPC, and MySQL application for public business cards, contact capture, offers, analytics, and workspace administration.

## Editions

- **Demo**: a server-owned 120-hour trial that remains inactive until an owner or administrator explicitly activates it.
- **Complete**: no demo countdown, activation endpoint, or automatic lockout.

Both editions use the same audited source tree. Edition selection is enforced by `TAPDZ_EDITION` on the server and `VITE_TAPDZ_EDITION` at build time.

## Installation

Requirements: Node.js 22, pnpm 10.18.0, and MySQL.

```bash
corepack pnpm install --frozen-lockfile
cp .env.example .env
# Configure DATABASE_URL and OAuth values before production use.
corepack pnpm db:migrate
```

## Local development

```bash
corepack pnpm dev
```

The full-stack server uses `PORT` (default `3000`). A database-backed demo workspace remains inactive until the global demo trial is activated.

## Verification

```bash
corepack pnpm check
corepack pnpm test
corepack pnpm build:demo
corepack pnpm build:complete
```

Packaged build artifacts are written to `dist-demo/` and `dist-complete/`. Each artifact contains an `EDITION` marker.

## Database migrations

Set `DATABASE_URL` for migration commands. `pnpm db:migrate` applies checked-in migrations without generating schema changes. Test migrations on disposable MySQL first. Back up production and verify the migration journal before release.

The migration `drizzle/0008_demo_edition_trial.sql` creates a singleton demo-trial record and does not delete existing user data.
The customer contact form uses `drizzle/0009_customer_inquiries.sql`; apply it before enabling `/p/wiam-mini-manage` submissions. Inquiry notification requires `MANUS_API_URL` and `MANUS_API_KEY`. If notification delivery fails, the form reports the failure and offers a WhatsApp fallback rather than indicating success.

Only administrators can create the first offer or change Bogota's profile image. Offer owners can edit their own saved offer, but its original slug is immutable. Public profile image uploads are limited to 5 MB and validated against PNG, JPEG, or WebP file signatures. Expired offers return no coupon code. Public API requests are rate limited, and API responses are never cached by the service worker.

## Production environment

- `TAPDZ_EDITION=demo` or `complete`
- `VITE_TAPDZ_EDITION=demo` or `complete`
- `DATABASE_URL`
- `MANUS_PROJECT_ID`, `MANUS_JWT_SECRET`, `MANUS_OAUTH_API_URL`, `MANUS_OAUTH_PORTAL_URL`
- `OWNER_OPEN_ID` for the designated platform administrator
- `VITE_PUBLIC_BASE_URL` for canonical public links

Never commit `.env` files or secrets.

## Deployment

Demo:

```bash
corepack pnpm build:demo
TAPDZ_EDITION=demo NODE_ENV=production PORT=3000 node dist-demo/index.js
```

Complete:

```bash
corepack pnpm build:complete
TAPDZ_EDITION=complete NODE_ENV=production PORT=3000 node dist-complete/index.js
```

Deploy to separate domains or targets. Configure HTTPS, DNS, database credentials, OAuth callback URLs, and persistent MySQL storage. The server exposes `/api/health` for health checks.

## Docker

```bash
docker build --build-arg TAPDZ_EDITION=demo -t tapdz-demo .
docker build --build-arg TAPDZ_EDITION=complete -t tapdz-complete .
```

Run each image with a secure environment and a production database. Do not bake credentials into Docker layers.
