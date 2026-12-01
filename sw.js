const CACHE_NAME = "kas-rt-qr-v1.2.6";
const urlsToCache = [
  "./",
  "./index.html",
  "./manifest.json",
  "./logokasrtqr4.jpg"
];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  // Jangan cache panggilan API Google Apps Script agar data kas & laporan publik selalu segar
  if (url.hostname === "script.google.com") {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request).catch(() => caches.match("./index.html"));
    })
  );
});
