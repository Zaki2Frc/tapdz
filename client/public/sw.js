// TapDZ service worker: network-first so visitors always get the latest published version.
// The cache is only an offline fallback. Bump CACHE when this strategy changes.
const CACHE = "tapdz-shell-v2";
const SHELL = ["/manifest.webmanifest", "/tapdz-icon-192.png", "/tapdz-icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

const neverCache = url => url.pathname.startsWith("/api/") || url.pathname.startsWith("/manus-oauth") || url.pathname.startsWith("/manus-storage/") || url.pathname === "/sw.js";

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || neverCache(url)) return;
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok && response.type === "basic" && !response.redirected) {
          const copy = response.clone();
          void caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then(cached => cached || caches.match("/")))
  );
});
