# TapDZ milestone checklist

## Public product surface

- [x] Landing page explains NFC + QR sharing, profile outcomes, pricing, and the Algerian market use case.
- [x] Demo profile route `/p/karim` shows contact actions, social links, location, services, lead capture, native share, and vCard export.
- [x] Mobile layout keeps WhatsApp, call, and save-contact actions obvious.
- [x] Route manifest includes `/`, `/p/:slug`, `/dashboard`, and `/404`.

## Persistence milestone

- [x] Add profile, team, lead, link, and scan-event tables to the managed Drizzle schema.
- [x] Add public profile lookup, lead capture, scan tracking, and authenticated profile-list procedures.
- [x] Add Manus OAuth-protected dashboard shell with an empty-state workflow.
- [x] Add phone-first `/shop` campaign kit with dynamic offer preview, QR PNG generation, and NFC tag instructions.
- [x] Add public mobile offer route `/offer/:slug` with coupon code, expiry, location, share, and WhatsApp action.
- [x] Add installable PWA manifest, icons, and offline shell service worker for phone users.
- [x] Persist QR/NFC destination records and editable offers in the managed database.
- [x] Record offer views, claims, redemptions, and link clicks for later aggregation.
- [x] Add persistent English, French, and Arabic switching with Arabic right-to-left layout support across the landing page, shop kit, offer page, and dashboard.

## Commercial milestone

- [x] Prepare the first-customer Bogota demo at `/p/wiam-mini-manage` with Algerian contact details, location, services, business actions, profile QR, Facebook QR, and physical NFC write instructions.
- [x] Separate the Bogota owner presentation from the consumer profile; remove the three pilot package offers from customer-facing and presentation surfaces.
- [x] Add the supplied Bogota menu to the customer profile and owner presentation, with customer-selected preferred name and phone number in the contact form.
- [x] Persist the Bogota profile picture through TapDZ storage so it is shared across devices, with owner remove control.
- [ ] Before selling or publishing the first customer version, confirm the customer’s preferred business name, public offer copy, canonical domain/publication timing, and physical NFC card/tag material.
- [ ] Add card/order records and admin workflow.
- [ ] Extend storage-backed profile photos and logos to authenticated multi-shop owner controls.
- [ ] Add owner notifications for new leads while keeping customer notifications as a future provider integration.
- [ ] Add real pricing/checkout only after the business owner chooses a payment flow.
