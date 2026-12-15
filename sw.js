const CACHE_NAME = "vision-pwa-v6";
const APP_SHELL = [
  "/",
  "/index.html",
  "/config.js",
  "/life-visions.js",
  "/vision-board.js",
  "/images/vision-templates/life-goals.svg",
  "/images/vision-templates/dream-lifestyle.svg",
  "/images/vision-templates/career-business.svg",
  "/images/vision-templates/health-wellness.svg",
  "/images/vision-templates/travel-dreams.svg",
  "/images/vision-templates/year-ahead.svg",
  "/notebook-editor.js",
  "/adsense-config.js",
  "/manifest.webmanifest",
  "/vision-dashboard.png",
  "/VISION-Personal-Growth-Notebook.pdf",
  "/icons/vision-icon.svg",
  "/icons/apple-touch-icon.png",
  "/icons/vision-icon-192.png",
  "/icons/vision-icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        // Cache each app-shell file independently so one optional asset
        // cannot prevent the core app from being available offline.
        await Promise.allSettled(APP_SHELL.map((url) => cache.add(url)));
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("vision-pwa-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Keep authentication and cloud API requests online-only.
  if (request.method !== "GET") return;

  // Cache the PDF viewer/export libraries from jsDelivr after their first online load.
  // This allows the notebook editor to reopen and export while offline later.
  if (url.origin !== self.location.origin) {
    if (url.hostname === "cdn.jsdelivr.net") {
      event.respondWith(
        caches.match(request).then((cached) => cached || fetch(request).then((response) => {
          if (response && (response.ok || response.type === "opaque")) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        }))
      );
    }
    return;
  }

  // Navigation: use the newest page when online, cached app when offline.
  if (request.mode === "navigate" || url.pathname === "/" || url.pathname.endsWith(".html")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("/index.html", copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match("/index.html")) ||
          new Response("VISION is not available offline yet. Open it once while connected to the internet.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          }))
    );
    return;
  }

  // App scripts, icons and documents are cache-first after the app-shell install.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});