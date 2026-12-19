const CACHE_NAME = "adviento-amor-v2";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./data/calendar.js",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        CORE_ASSETS.map((asset) =>
          fetch(asset, { cache: "no-cache", credentials: "same-origin" })
            .then((response) => {
              if (response && response.status === 200) {
                return cache.put(asset, response);
              }
            })
            .catch(() => {})
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const canonicalUrl = `${url.origin}${url.pathname}`;

  // Rama 1: Peticiones de sincronización silenciosa desde app.js (?_=<timestamp>)
  if (url.searchParams.has("_")) {
    event.respondWith(
      fetch(request.url, { cache: "no-store", credentials: "same-origin" })
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(canonicalUrl, copy));
          }
          return response;
        })
        .catch(() => caches.match(canonicalUrl))
    );
    return;
  }

  // Rama 2: Navegación y recursos normales (network-first con caché offline)
  const isCodeOrNav =
    request.mode === "navigate" ||
    /\.(html|js|css|webmanifest)$/i.test(url.pathname) ||
    url.pathname.endsWith("/");

  event.respondWith(
    fetch(request.url, {
      cache: isCodeOrNav ? "no-cache" : "default",
      credentials: "same-origin"
    })
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(canonicalUrl, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(canonicalUrl).then(
          (cached) =>
            cached ||
            caches.match(request, { ignoreSearch: true }) ||
            caches.match("./index.html")
        )
      )
  );
});
