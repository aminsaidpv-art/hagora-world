// عالم هجورة service worker — version cec4aaea5da9
"use strict";
var VERSION = "cec4aaea5da9";
var SHELL = "hagora-shell-" + VERSION;
var RUNTIME = "hagora-runtime-v1";
var PRECACHE = [
 "/",
 "/play/",
 "/privacy",
 "/offline",
 "/manifest.webmanifest",
 "/pwa.js",
 "/assets/site.css",
 "/assets/site.js",
 "/favicon.png",
 "/img/icon-192.png",
 "/img/icon-512.png",
 "/img/maskable-512.png",
 "/img/apple-touch-icon.png",
 "/img/icon-512.jpg",
 "/play/assets/game.css?v=993e21b0",
 "/play/assets/planet.webp",
 "/play/assets/game-0.js?v=7c0a77dd",
 "/play/assets/game-1.js?v=3d2a3156",
 "/play/assets/game-2.js?v=bce98306",
 "/play/assets/game-3.js?v=3e321122",
 "/play/assets/game-4.js?v=9b8c6106",
 "/play/assets/sprites/00-base.webp",
 "/play/assets/sprites/01-base.webp",
 "/play/assets/sprites/02-base.webp",
 "/play/assets/sprites/03-base.webp",
 "/play/assets/sprites/04-base.webp",
 "/play/assets/sprites/05-base.webp",
 "/play/assets/sprites/06-base.webp",
 "/play/assets/sprites/07-base.webp",
 "/play/assets/sprites/08-base.webp",
 "/play/assets/sprites/09-base.webp",
 "/play/assets/sprites/10-base.webp",
 "/play/assets/sprites/11-base.webp",
 "/play/assets/sprites/12-base.webp",
 "/play/assets/sprites/13-base.webp",
 "/play/assets/sprites/14-base.webp",
 "/play/assets/sprites/15-base.webp",
 "/play/assets/sprites/16-base.webp",
 "/play/assets/sprites/17-base.webp",
 "/play/assets/sprites/18-base.webp",
 "/play/assets/sprites/19-base.webp",
 "/play/assets/sprites/20-base.webp",
 "/play/assets/sprites/21-base.webp",
 "/play/assets/sprites/22-base.webp",
 "/play/assets/sprites/23-base.webp",
 "/play/assets/sprites/24-base.webp",
 "/play/assets/sprites/25-base.webp",
 "/play/assets/sprites/26-base.webp",
 "/play/assets/sprites/27-base.webp",
 "/play/assets/sprites/28-base.webp",
 "/play/assets/sprites/29-base.webp",
 "/play/assets/sprites/30-base.webp",
 "/play/assets/sprites/31-base.webp",
 "/play/assets/sprites/32-base.webp",
 "/play/assets/sprites/33-base.webp",
 "/play/assets/sprites/34-base.webp",
 "/play/assets/sprites/35-base.webp",
 "/play/assets/sprites/36-base.webp",
 "/play/assets/sprites/37-base.webp",
 "/play/assets/sprites/38-base.webp",
 "/play/assets/sprites/39-base.webp",
 "/play/assets/sprites/40-base.webp",
 "/play/assets/sprites/41-base.webp",
 "/play/assets/sprites/42-base.webp",
 "/play/assets/sprites/43-base.webp",
 "/play/assets/sprites/44-base.webp",
 "/play/assets/sprites/45-base.webp",
 "/play/assets/sprites/46-base.webp",
 "/play/assets/sprites/47-base.webp",
 "/play/assets/sprites/48-base.webp",
 "/play/assets/sprites/49-base.webp",
 "/play/assets/sprites/50-base.webp",
 "/play/assets/sprites/51-base.webp",
 "/play/assets/sprites/52-base.webp",
 "/play/assets/sprites/53-base.webp",
 "/play/assets/sprites/54-base.webp",
 "/play/assets/sprites/55-base.webp",
 "/play/assets/sprites/56-base.webp",
 "/play/assets/sprites/57-base.webp",
 "/play/assets/sprites/58-base.webp",
 "/play/assets/sprites/59-base.webp",
 "/play/assets/sprites/60-base.webp",
 "/play/assets/sprites/61-base.webp",
 "/play/assets/sprites/62-base.webp",
 "/play/assets/sprites/63-base.webp",
 "/play/assets/sprites/64-base.webp",
 "/play/assets/sprites/65-base.webp",
 "/play/assets/sprites/66-base.webp",
 "/play/assets/sprites/67-base.webp",
 "/play/assets/sprites/68-base.webp",
 "/play/assets/sprites/69-base.webp",
 "/play/assets/sprites/70-base.webp",
 "/play/assets/sprites/71-base.webp",
 "/play/assets/sprites/72-base.webp",
 "/play/assets/sprites/73-base.webp",
 "/play/assets/sprites/74-base.webp",
 "/play/assets/sprites/75-base.webp",
 "/play/assets/sprites/76-base.webp",
 "/play/assets/sprites/77-base.webp",
 "/play/assets/sprites/78-base.webp",
 "/play/assets/sprites/79-base.webp",
 "/play/assets/sprites/80-base.webp",
 "/play/assets/sprites/81-base.webp",
 "/play/assets/sprites/82-base.webp",
 "/play/assets/sprites/83-base.webp",
 "/play/assets/sprites/84-base.webp",
 "/play/assets/sprites/85-base.webp",
 "/play/assets/sprites/86-base.webp",
 "/play/assets/sprites/87-base.webp",
 "/img/shapes/01.webp",
 "/img/shapes/02.webp",
 "/img/shapes/03.webp",
 "/img/shapes/04.webp",
 "/img/shapes/05.webp",
 "/img/shapes/06.webp",
 "/img/shapes/07.webp",
 "/img/shapes/08.webp",
 "/img/shapes/09.webp",
 "/img/shapes/10.webp",
 "/img/shapes/11.webp",
 "/img/shapes/12.webp",
 "/img/shapes/13.webp",
 "/img/shapes/14.webp",
 "/img/shapes/15.webp",
 "/img/shapes/16.webp",
 "/img/shapes/17.webp",
 "/img/shapes/18.webp",
 "/img/shapes/19.webp",
 "/img/shapes/20.webp",
 "/img/shapes/21.webp",
 "/img/shapes/22.webp",
 "/img/shapes/23.webp",
 "/img/shapes/24.webp",
 "/img/shapes/25.webp",
 "/img/shapes/26.webp",
 "/img/shapes/27.webp",
 "/img/shapes/28.webp",
 "/img/shapes/29.webp",
 "/img/shapes/30.webp",
 "/img/shapes/31.webp",
 "/img/shapes/32.webp",
 "/img/shapes/33.webp",
 "/img/shapes/34.webp",
 "/img/shapes/35.webp",
 "/img/shapes/36.webp",
 "/img/shapes/37.webp",
 "/img/shapes/38.webp",
 "/img/shapes/39.webp",
 "/img/shapes/40.webp",
 "/img/shapes/41.webp",
 "/img/shapes/42.webp",
 "/img/shapes/43.webp",
 "/img/shapes/44.webp",
 "/img/shapes/45.webp",
 "/img/shapes/46.webp",
 "/img/shapes/47.webp",
 "/img/shapes/48.webp",
 "/img/shapes/49.webp",
 "/img/shapes/50.webp",
 "/img/shapes/51.webp",
 "/img/shapes/52.webp",
 "/img/shapes/53.webp",
 "/img/shapes/54.webp",
 "/img/shapes/55.webp",
 "/img/shapes/56.webp",
 "/img/shapes/57.webp",
 "/img/shapes/58.webp",
 "/img/shapes/59.webp",
 "/img/shapes/60.webp",
 "/img/shapes/61.webp",
 "/img/shapes/62.webp",
 "/img/shapes/63.webp",
 "/img/shapes/64.webp",
 "/img/shapes/65.webp",
 "/img/shapes/66.webp",
 "/img/shapes/67.webp",
 "/img/shapes/68.webp",
 "/img/shapes/69.webp",
 "/img/shapes/70.webp",
 "/img/shapes/71.webp",
 "/img/shapes/72.webp",
 "/img/shapes/73.webp",
 "/img/shapes/74.webp",
 "/img/shapes/75.webp",
 "/img/shapes/76.webp",
 "/img/shapes/77.webp",
 "/img/shapes/78.webp",
 "/img/shapes/79.webp",
 "/img/shapes/80.webp",
 "/img/shapes/81.webp",
 "/img/shapes/82.webp",
 "/img/shapes/83.webp",
 "/img/shapes/84.webp",
 "/img/shapes/85.webp",
 "/img/shapes/86.webp",
 "/img/shapes/87.webp",
 "/img/shapes/88.webp"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(SHELL)
      .then(function (c) { return c.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return (k !== SHELL && k !== RUNTIME) ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function cachePut(cacheName, req, res) {
  if (res && res.ok) {
    var copy = res.clone();
    caches.open(cacheName).then(function (c) { c.put(req, copy); });
  }
  return res;
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // pages: stale-while-revalidate, offline fallback
  if (req.mode === "navigate") {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then(function (cached) {
        var network = fetch(req).then(function (res) {
          return cachePut(SHELL, req, res);
        }).catch(function () {
          return cached || caches.match("/offline");
        });
        return cached || network;
      })
    );
    return;
  }

  // sprites / sfx / music / images: cache-first (runtime-cached forever)
  if (/\.(webp|png|jpg|mp3|bin)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(function (cached) {
        return cached || fetch(req).then(function (res) {
          return cachePut(RUNTIME, req, res);
        }).catch(function (err) {
          // offline + expression not cached yet: serve the shape's base art
          var m = url.pathname.match(/^(\/play\/assets\/sprites\/\d+)-\w+\.webp$/);
          if (m) return caches.match(m[1] + "-base.webp");
          throw err;
        });
      })
    );
    return;
  }

  // js/css/manifest: cache-first (versioned URLs), refresh in background
  e.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        return cachePut(SHELL, req, res);
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
