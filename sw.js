/* =========================================================================
   La Sirena PWA Service Worker (v5 — Full Studio CGI Ship Sprite Pack)
   ========================================================================= */

const CACHE_NAME = "la-sirena-v5";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./audio.js",
  "./sprites.js",
  "./game.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon.svg",
  "./sprites/la-sirena.png",
  "./sprites/titan-a.png",
  "./sprites/romulan-scout.png",
  "./sprites/romulan-cloaker.png",
  "./sprites/syndicate-raider.png",
  "./sprites/borg-interceptor.png",
  "./sprites/shrike.png",
  "./sprites/borg-sphere.png",
  "./sprites/borg-cube.png",
  "./sprites/escape-pod.png",
  "./sprites/asteroid.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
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
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
  );
});
