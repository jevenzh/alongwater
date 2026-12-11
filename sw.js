// Alongwater Offline-First Service Worker
// Caches the core shell on install and runtime-caches every loaded textbook asset for zero-signal riverbank access.
const CACHE_NAME = "alongwater-live-v3";
const COACH_VERSION = "?v=2";
const PRECACHE = [
  "./",
  "./index.html",
  "./backup.html",
  "./manifest.webmanifest"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      // Do not activate the new worker until the fixed coach is available offline.
      await cache.add("./ai-coach.js" + COACH_VERSION);
      await cache.addAll(PRECACHE).catch(() => {});
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    self.clients.claim()
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.endsWith("/ai-coach.js")) {
    // Old shells must not run the known-unsafe coach, even if it is cached.
    if (url.search !== COACH_VERSION) {
      event.respondWith(Promise.resolve(Response.error()));
      return;
    }
    event.respondWith(
      fetch(req).then(async res => {
        if (res.ok) await (await caches.open(CACHE_NAME)).put(req, res.clone());
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  // Fonts and images: cache-first
  if (/\.(woff2|jpg|jpeg|png|webp|svg)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then(cached => cached || fetch(req).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, clone));
        }
        return res;
      }))
    );
    return;
  }

  // HTML/JS/CSS: network-first with instant offline cache fallback
  event.respondWith(
    fetch(req).then(res => {
      if (res.ok) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, clone));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
