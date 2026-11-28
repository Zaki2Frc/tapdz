// TapDZ offline service worker, built with Workbox (https://github.com/GoogleChrome/workbox, MIT).
//
// Goals
//  1. Pages are fetched from the network first, with the precached shell as an offline fallback.
//  2. Public profile images may be cached; API responses are never cached.
//
// scripts/build-sw.mjs bundles this file with esbuild and replaces self.__WB_MANIFEST with the
// list of built files (hashed JS/CSS, fonts, icons, index.html).
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from "workbox-precaching";
import { registerRoute } from "workbox-routing";
import { StaleWhileRevalidate } from "workbox-strategies";
import { CacheableResponsePlugin } from "workbox-cacheable-response";

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(Promise.all([
  self.clients.claim(),
  ...["tapdz-pages-v1", "tapdz-public-data-v1", "tapdz-platform-v1", "tapdz-images-v1"].map(name => caches.delete(name)),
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

// Uploaded pictures may be cached, but only successful HTTP responses.
registerRoute(
  ({ url, request }) => url.pathname.startsWith("/manus-storage/") && request.destination === "image",
  new StaleWhileRevalidate({
    cacheName: "tapdz-images-v2",
    plugins: [new CacheableResponsePlugin({ statuses: [200] })],
  })
);
