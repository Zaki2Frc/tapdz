// TapDZ offline service worker, built with Workbox (https://github.com/GoogleChrome/workbox, MIT).
//
// Goals
//  1. Pages, the Bogota menu and the demo packs open with no connection after the first visit.
//  2. Visitors still get the newest published version whenever they are online (network first).
//  3. Nothing private is stored: only public, read-only data is cached. Owner data, sign-in
//     requests and every write (POST) always go straight to the network.
//
// scripts/build-sw.mjs bundles this file with esbuild and replaces self.__WB_MANIFEST with the
// list of built files (hashed JS/CSS, fonts, icons, index.html).
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { NetworkFirst, StaleWhileRevalidate } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";
import { CacheableResponsePlugin } from "workbox-cacheable-response";

const DAY = 24 * 60 * 60;

// Public read-only API calls that are safe to keep for offline use.
// Keep in sync with OFFLINE_PUBLIC_QUERIES in client/src/lib/offline.ts.
const PUBLIC_QUERIES = new Set(["offers.publicBySlug", "profileImages.bySlug"]);

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

// 1) Page navigations: network first (always the latest version), cached copy when offline.
//    Registered before the precache route so a stale precached index.html never wins online.
const pages = new NetworkFirst({
  cacheName: "tapdz-pages-v1",
  networkTimeoutSeconds: 4,
  plugins: [new CacheableResponsePlugin({ statuses: [200] }), new ExpirationPlugin({ maxEntries: 20 })],
});
registerRoute(
  new NavigationRoute(
    async params => {
      try {
        return await pages.handle(params);
      } catch {
        // Offline and this exact page was never visited: every route is the same single-page
        // app, so the precached app shell opens it.
        return (await matchPrecache("/index.html")) || Response.error();
      }
    },
    { denylist: [/^\/api\//, /^\/manus-oauth/, /^\/manus-storage\//, /^\/__manus/, /^\/__system__/] }
  )
);

// 2) The built app: hashed JS/CSS, fonts, icons. Added once, refreshed when a new version ships.
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST || [], { directoryIndex: null, cleanUrlsEnabled: false });

// 3) Public read-only API data (offer page, profile picture). Network first, saved copy offline.
registerRoute(
  ({ url, request }) => {
    if (request.method !== "GET" || !url.pathname.startsWith("/api/trpc/")) return false;
    const procedures = decodeURIComponent(url.pathname.slice("/api/trpc/".length)).split(",");
    return procedures.length > 0 && procedures.every(name => PUBLIC_QUERIES.has(name));
  },
  new NetworkFirst({
    cacheName: "tapdz-public-data-v1",
    networkTimeoutSeconds: 3,
    plugins: [new CacheableResponsePlugin({ statuses: [200] }), new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 14 * DAY })],
  })
);

// 4) Uploaded pictures (the profile photo): show the saved one instantly, refresh in the background.
registerRoute(
  ({ url, request }) => url.pathname.startsWith("/manus-storage/") && request.destination === "image",
  new StaleWhileRevalidate({
    cacheName: "tapdz-images-v1",
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] }), new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 30 * DAY })],
  })
);

// 5) Platform config script loaded by index.html. A failed load offline must not break the page.
registerRoute(
  ({ url }) => url.pathname === "/api/platform/config.js",
  new NetworkFirst({
    cacheName: "tapdz-platform-v1",
    networkTimeoutSeconds: 2,
    plugins: [new CacheableResponsePlugin({ statuses: [200] }), new ExpirationPlugin({ maxEntries: 2 })],
  })
);
