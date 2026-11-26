# TapDZ — Smart Business Cards

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: full-stack development server bound to `0.0.0.0:$PORT` (default `3000`); open `http://localhost:3000` locally or forward port `3000` in Codespaces.
- `pnpm dev:static`: frontend-only Vite preview on `0.0.0.0:$PORT` (default `3000`).
- `pnpm build` then `pnpm start`: build and serve `dist/index.js` and `dist/public/` on `0.0.0.0:$PORT` (default `3000`).
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.
- Set `VITE_PUBLIC_BASE_URL` at build time when QR codes and shared links should use a canonical domain; otherwise the current browser origin is used.
- Set `TAPDZ_PUBLIC_BASE_URL` (or `VITE_PUBLIC_BASE_URL`) before generating print QR assets; both QR generators now require an HTTPS canonical URL instead of silently baking in the staging host.
- Existing files in `print-assets/` still encode the previous Manus staging hostname. Regenerate them after confirming the production domain and before printing or distribution.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.
