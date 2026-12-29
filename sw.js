const CACHE_NAME = "cardiaq-v2";
const FILES_TO_SAVE = [
  "/Cardiaq/",
  "/Cardiaq/index.html",
  "/Cardiaq/script.js",
  "/Cardiaq/ai-triage.js",
  "/Cardiaq/manifest.json",
  "/Cardiaq/style.css"
];

// 1. Save your files on the first visit
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_SAVE))
  );
  self.skipWaiting();
});

// 2. Clean up older cache versions when you change CACHE_NAME
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    )
  );
  self.clients.claim();
});

// 3. Load from cache when offline; otherwise fetch and save a copy
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((saved) => {
      if (saved) return saved;
      return fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match("/Cardiaq/index.html"));
    })
  );
});
