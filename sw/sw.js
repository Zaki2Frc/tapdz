// TapDZ offline service worker, built with Workbox (https://github.com/GoogleChrome/workbox, MIT).
//
// Goals
//  1. The app shell and previously visited pages open immediately without a connection.
//  2. Public card data and images remain available offline after they have been viewed.
//  3. Nothing private is stored: only public, read-only data is cached. Owner data, sign-in
//     requests and every write (POST) always go straight to the network.
//
// scripts/build-sw.mjs bundles this file with esbuild and replaces self.__WB_MANIFEST with the
// list of built files (hashed JS/CSS, fonts, icons, index.html).
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { NetworkFirst, StaleWhileRevalidate } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";
import { CacheableResponsePlugin } from "workbox-cacheable-response";

// Public read-only API calls that are safe to keep for offline use.
// Keep in sync with OFFLINE_PUBLIC_QUERIES in client/src/lib/offline.ts.
const PUBLIC_QUERIES = new Set(["offers.publicBySlug", "profiles.publicBySlug", "profileImages.bySlug"]);

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(Promise.all([
  self.clients.claim(),
  caches.delete("tapdz-pages-v1"),
])));

// 1) Explicit navigation fallback: every URL is an SPA route, so the current precached shell is
// always sufficient. Do not rely on a runtime page cache being populated before the first reload.
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST || [], { directoryIndex: null, cleanUrlsEnabled: false });

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || request.mode !== "navigate") return;

  const url = new URL(request.url);
  if (
    url.origin !== self.location.origin ||
    url.pathname === "/index.html" ||
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/manus-oauth") ||
    url.pathname.startsWith("/manus-storage/") ||
    url.pathname.startsWith("/__manus") ||
    url.pathname.startsWith("/__system__")
  ) return;

  event.respondWith((async () => {
    try {
      return await fetch(request);
    } catch (networkError) {
      const shell = await matchPrecache("/index.html");
      if (shell) return shell;
      throw networkError;
    }
  })());
});

// 2) Public read-only API data (profiles, offers, and profile pictures). Never cache writes.
registerRoute(
  ({ url, request }) => {
    if (request.method !== "GET" || !url.pathname.startsWith("/api/trpc/")) return false;
    const procedures = decodeURIComponent(url.pathname.slice("/api/trpc/".length)).split(",");
    return procedures.length > 0 && procedures.every(name => PUBLIC_QUERIES.has(name));
  },
  new StaleWhileRevalidate({
    cacheName: "tapdz-public-data-v1",
    plugins: [new CacheableResponsePlugin({ statuses: [200] })],
  })
);

// 3) Uploaded pictures (the profile photo): show the saved one instantly, refresh in the background.
registerRoute(
  ({ url, request }) => url.pathname.startsWith("/manus-storage/") && request.destination === "image",
  new StaleWhileRevalidate({
    cacheName: "tapdz-images-v1",
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  })
);

// 4) Platform config script loaded by index.html. A failed load offline must not break the page.
registerRoute(
  ({ url }) => url.pathname === "/api/platform/config.js",
  new NetworkFirst({
    cacheName: "tapdz-platform-v1",
    networkTimeoutSeconds: 2,
    plugins: [new CacheableResponsePlugin({ statuses: [200] }), new ExpirationPlugin({ maxEntries: 2 })],
  })
);
