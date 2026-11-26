# TapDZ Business Manager Plan

## Decision

TapDZ is **ready as a technical MVP demo**, but it is **not ready to publish as a commercial product that shops should pay for yet**.

The current project passes its type-check and production build. The preview health endpoint returns `200`, the route manifest is valid, `/p/karim` loads, the demo profile works, and the database-backed foundations exist. However, the project is not publicly deployed yet, and the product still lacks the features that would justify charging multiple shops.

The right decision is not to publish a large promise immediately. First, use the current demo to validate demand with a small pilot, then add the minimum commercial features, publish a controlled version, and sell it shop by shop.

## What is already ready

- Premium TapDZ landing page and brand identity
- Public profile route with WhatsApp, phone, email, website, location, booking, social links, vCard download, native share, and lead form
- Mobile-responsive profile layout
- Managed database schema for profiles, links, teams, leads, and scan events
- Public profile lookup, lead creation, event tracking, and authenticated profile-list procedures
- Manus OAuth dashboard shell
- Production Dockerfile, health endpoint, route manifest, and successful `pnpm check` plus `pnpm build`

This is enough for a **private demo, sales presentation, and early customer interviews**.

## What must be added before selling it to shops

### 1. Shop onboarding and ownership

A shop must be able to sign up, create its business profile, add its logo, phone, address, WhatsApp number, opening hours, social links, and staff members. Each shop must only see its own data. The existing profile schema is a foundation, but the dashboard is currently an empty-state shell rather than a complete self-service workspace.

### 2. Dynamic QR and NFC destinations

Add a QR/NFC destination record that points to an editable TapDZ URL, for example `/s/cafe-el-bahia` or `/o/cafe-el-bahia-weekend`. The printed code should remain the same while the offer changes. Add QR PNG/SVG export, a printable download, scan attribution, and simple NFC instructions for writing the URL to a tag.

### 3. Offer and coupon campaigns

A shop should be able to create an offer with title, image, discount, start date, expiry date, terms, redemption limit, and active/inactive status. Customers should see the offer page after scanning or tapping and receive a simple claim code. Do not build automatic walk-by messaging first; QR and NFC activation are more reliable for the pilot.

### 4. Analytics that a shop understands

Show profile views, QR scans, NFC taps, WhatsApp clicks, calls, leads, claimed coupons, and redemptions. Start with daily and campaign totals. A shop owner does not need a complex analytics suite; it needs to answer: “How many people did this offer bring in?”

### 5. Notifications and consent

Add owner notifications for new leads. Customer notifications should be opt-in only. Web Push requires user permission and a service worker; it should not be presented as silent messaging to people who merely walk past. The first release can use email or dashboard notifications for shop owners and postpone customer push until the campaign flow is proven.

### 6. Commercial basics

Before public launch, add a privacy notice, terms, data deletion contact, clear pricing, support contact, and a basic admin view for managing shops and campaigns. Add payments only after you have selected the payment method and confirmed that it is practical for your Algerian customers.

## What to do now: the next 30 days

### Days 1–3: choose the first market

Do not target every type of shop. Choose one segment where promotions are easy to understand and repeat purchases are common. The best starting choices are cafés, restaurants, barbers, beauty salons, clothing stores, gyms, and car washes. My first choice would be cafés or barbers because the owner can see the value quickly and the buying decision is local.

Prepare one offer: “A QR and NFC promotion page that brings customers to WhatsApp, shows today’s offer, and measures scans and redemptions.”

### Days 4–10: sell before overbuilding

Speak with at least 10 shop owners. Show them `/p/karim` and a clickable offer mockup. Ask how they currently promote offers, how many repeat customers they have, and what result would make a monthly fee worthwhile. Try to secure three pilot shops before adding advanced features.

### Days 11–20: build the pilot features

Build shop onboarding, dynamic QR/NFC destinations, one active offer per shop, coupon claim tracking, and a basic analytics screen. Keep the existing profile experience because it increases trust and gives the offer page useful contact actions.

### Days 21–30: run a controlled pilot

Install one QR poster and one NFC tag per shop. Give each shop one campaign and a unique redemption code. Review scans and redemptions weekly. Measure whether customers scan, whether they claim offers, and whether the shop owner would continue paying without you personally explaining the system every day.

## Suggested pricing test

Use introductory pricing for the first three pilot shops, then raise prices after evidence:

- **Pilot:** 3,000 DZD setup plus 3,000 DZD/month for one location and one offer.
- **Starter:** 5,000–10,000 DZD setup plus 5,000 DZD/month for one location, QR/NFC, offers, and basic analytics.
- **Growth:** 10,000–20,000 DZD setup plus 7,000–12,000 DZD/month for campaigns, coupons, leads, and richer analytics.
- **Multi-location:** custom pricing, starting around 15,000 DZD/month and increasing per branch.

These are pricing hypotheses, not guaranteed market prices. Raise the price only when the shop can connect the product to additional visits, coupon redemptions, leads, or sales.

Illustrative recurring revenue:

- 3 pilot shops at 3,000 DZD/month: 9,000 DZD/month
- 10 shops at 5,000 DZD/month: 50,000 DZD/month
- 25 shops at 7,000 DZD/month: 175,000 DZD/month
- 50 shops at 10,000 DZD/month: 500,000 DZD/month

The setup fee helps cover installation, design, printing, and NFC materials. The subscription is the real business because it creates recurring revenue.

## Publish decision

Do **not** publicly publish the current version as if it were already a complete multi-shop marketing platform. It is safe to publish a **demo/early-access landing page** once you add a clear “coming soon” or “pilot program” message and a contact form for interested shops. Do not advertise live QR campaigns, automated walk-by messages, customer push notifications, billing, or multi-shop self-service until those features are implemented and tested.

The commercial target should be: **three paying pilot shops, one measurable campaign per shop, and evidence that the product produces scans or redemptions.** Once that happens, finish the multi-tenant offer dashboard, add the QR/NFC generator, update the terms and privacy pages, create a checkpoint, and then publish the first paid version.

## Bottom line

TapDZ is not yet a finished product to sell at scale, but it is ready to become one. The next move is not more decoration. It is customer validation plus the QR/NFC offer workflow. Build that narrow feature set, test it with three local shops, and use the results to decide whether TapDZ deserves broader investment.
