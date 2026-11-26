# TapDZ implementation plan

## Product
TapDZ is a bilingual Arabic/French/English digital identity platform for Algerian professionals and teams. The first milestone delivers a polished public landing page, a sample profile page, share actions, and a dashboard preview. The next milestone connects profiles, leads, teams, and analytics to the managed database and Manus OAuth.

## Design
Three directions considered: Sahara Signal (0.04), Mediterranean Circuit (0.06), and Obsidian Bazaar (0.90). Chosen direction: **Obsidian Bazaar**.

- **Design movement:** dark editorial luxury with restrained Algerian hospitality cues.
- **Core principles:** premium not flashy; fast to understand; high-contrast actions; local by default.
- **Color philosophy:** near-black surfaces create focus; brass-gold signals trust and premium craft; warm ivory preserves readability; a small mint accent indicates connected/live states.
- **Layout paradigm:** editorial split-screen hero, offset cards, and a dashboard-like product preview rather than a centered marketing grid.
- **Signature elements:** gold signal rings, pill-shaped activity markers, and profile cards with a subtle NFC wave motif.
- **Interaction philosophy:** every primary action should lead to a real business outcome: call, WhatsApp, review, booking, or lead capture.
- **Animation:** short ease-out fades and signal-pulse rings; no decorative continuous motion that distracts from CTAs.
- **Typography:** Manrope for headings and UI, Noto Sans fallback for Arabic.
- **Brand essence:** a premium digital business identity for Algerian professionals who want every introduction to become a relationship. Personality: confident, useful, locally rooted.
- **Brand voice:** direct, warm, outcome-led. Example: “One tap. Your whole business.” and “Turn introductions into conversations.”
- **Wordmark:** TAPDZ in compact uppercase with a small gold signal mark replacing the crossbar of the A.
- **Signature brand color:** brass gold #D4A72C.

## Project structure
- `client/src/pages/Home.tsx`: landing page and demo product preview.
- `client/src/pages/Profile.tsx`: sample public profile route for `/p/:slug`.
- `client/src/App.tsx`: route registration.
- `client/src/index.css`: palette, layout, typography, and responsive styling.
- `drizzle/schema.ts`: users plus future profiles, leads, teams, and analytics tables.
- `server/routers.ts` and `server/db.ts`: future protected CRUD and public profile queries.
- `public/manus-routes.json`: route manifest for public crawler visibility.

## Delivery boundaries
No payment gateway, physical card fulfillment, SMS provider, or customer email provider is enabled in this first milestone. The UI uses realistic demo data and makes no claim that those external integrations are live. The managed database and server are enabled for the next persistence milestone.
