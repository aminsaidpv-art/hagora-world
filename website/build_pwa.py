#!/usr/bin/env python3
"""Phase 3 PWA: manifest, icons, screenshots, offline page, pwa.js, sw.js.
Run after build_site.py and build_play.py. Reproducible."""
import hashlib, json, os, re, shutil
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, 'site')
IMG = os.path.join(SITE, 'img')

# --- icons from the real game icon artwork ---
src = Image.open(os.path.join(IMG, 'icon-512.jpg')).convert('RGB')
def save_icon(im, name):  # quantized PNG: same artwork, fits upload limit
    im.quantize(colors=160, method=Image.MEDIANCUT).save(
        os.path.join(IMG, name), optimize=True)
save_icon(src.resize((512, 512)), 'icon-512.png')
save_icon(src.resize((192, 192)), 'icon-192.png')
save_icon(src.resize((180, 180)), 'apple-touch-icon.png')
# maskable: artwork inside the 80% safe zone on the game's cream background
mask = Image.new('RGB', (512, 512), (255, 246, 224))
mask.paste(src.resize((410, 410)), (51, 51))
save_icon(mask, 'maskable-512.png')

# --- manifest screenshots (real gameplay shots) ---
for shot, out in [('audit-game-ar-mobile-game.png', 'shot-mobile.jpg'),
                  ('audit-game-en-desktop-game.png', 'shot-wide.jpg')]:
    Image.open(os.path.join(ROOT, 'shots', shot)).convert('RGB').save(
        os.path.join(IMG, out), 'JPEG', quality=82, optimize=True)

manifest = {
    "name": "عالم هجورة — Hagora World",
    "short_name": "عالم هجورة",
    "description": "لعبة دمج مبهجة للأطفال في ثماني مراحل و88 شكلًا لطيفًا. "
                   "A cheerful merge game for kids with 8 stages and 88 cute shapes.",
    "lang": "ar",
    "dir": "rtl",
    "id": "/play/",
    "start_url": "/play/",
    "scope": "/",
    "display": "standalone",
    "orientation": "portrait",
    "background_color": "#fff6e0",
    "theme_color": "#fff3d6",
    "categories": ["games", "kids", "entertainment"],
    "icons": [
        {"src": "/img/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "/img/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "/img/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
    "screenshots": [
        {"src": "/img/shot-mobile.jpg", "sizes": "390x844", "type": "image/jpeg",
         "form_factor": "narrow", "label": "عالم هجورة على الهاتف"},
        {"src": "/img/shot-wide.jpg", "sizes": "1280x800", "type": "image/jpeg",
         "form_factor": "wide", "label": "Hagora World on desktop"},
    ],
}
open(os.path.join(SITE, 'manifest.webmanifest'), 'w', encoding='utf-8').write(
    json.dumps(manifest, ensure_ascii=False, indent=2))

# --- offline fallback page (bilingual, self-contained) ---
open(os.path.join(SITE, 'offline.html'), 'w', encoding='utf-8').write('''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>دون اتصال — عالم هجورة | Offline — Hagora World</title>
<meta name="theme-color" content="#fff3d6">
<link rel="icon" href="/favicon.png">
<link rel="manifest" href="/manifest.webmanifest">
</head>
<body style="font-family:Tahoma,Arial,sans-serif;background:#fff6e0;color:#4a3208;text-align:center;padding:60px 20px;line-height:1.9">
<img src="/img/icon-192.png" alt="" width="120" height="120" style="border-radius:28px">
<h1>🍉 أنت دون اتصال الآن</h1>
<p>لا بأس! إذا لعبت من قبل، فاللعبة محفوظة على جهازك وتعمل دون اتصال.</p>
<p dir="ltr" lang="en">You are offline. If you have played before, the game is saved on your device and works offline.</p>
<p><a href="/play/" style="font-weight:900;color:#2b9e4b;font-size:1.2rem">العب الآن — Play now</a></p>
<p><a href="/" style="font-weight:900;color:#1864ab">الصفحة الرئيسية — Home</a></p>
</body></html>''')

# --- pwa.js: SW registration + install button logic (shared by all pages) ---
open(os.path.join(SITE, 'pwa.js'), 'w', encoding='utf-8').write('''// عالم هجورة PWA: service worker + install button
(function () {
  "use strict";
  var TXT = {
    ar: { install: "📲 ثبّت اللعبة",
          ios: "للتثبيت على آيفون أو آيباد: اضغط زر المشاركة ⬆ ثم «إضافة إلى الشاشة الرئيسية»." },
    en: { install: "📲 Install the game",
          ios: "To install on iPhone or iPad: tap the Share button ⬆, then “Add to Home Screen”." }
  };
  function lang() {
    try {
      var s = JSON.parse(localStorage.getItem("suika-settings") || "{}");
      if (s.lang === "en" || s.lang === "ar") return s.lang;
    } catch (e) {}
    return localStorage.getItem("hagora-lang") === "en" ? "en"
      : (document.documentElement.lang === "en" ? "en" : "ar");
  }
  var standalone = window.matchMedia("(display-mode: standalone)").matches
    || window.navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var deferred = null;

  function refresh() {
    var L = lang();
    document.querySelectorAll("[data-install-btn]").forEach(function (btn) {
      btn.textContent = TXT[L].install;
      btn.hidden = standalone || !(deferred || isIOS);
    });
    document.querySelectorAll("[data-ios-help]").forEach(function (el) {
      el.textContent = TXT[L].ios;
    });
  }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    refresh();
  });
  window.addEventListener("appinstalled", function () {
    deferred = null;
    standalone = true;
    refresh();
  });
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-install-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (deferred) {
          deferred.prompt();
          deferred.userChoice.then(function () { deferred = null; refresh(); });
        } else if (isIOS) {
          document.querySelectorAll("[data-ios-help]").forEach(function (el) {
            el.hidden = !el.hidden;
            if (!el.hidden) el.scrollIntoView({ behavior: "smooth", block: "center" });
          });
        }
      });
    });
    refresh();
    // game/home language toggles flip <html lang>; keep button text in sync
    new MutationObserver(refresh).observe(document.documentElement,
      { attributes: true, attributeFilter: ["lang"] });
  });

  if ("serviceWorker" in navigator) {
    var hadController = !!navigator.serviceWorker.controller;
    var reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      // auto-reload once when an updated SW takes over (not on first install)
      if (hadController && !reloading) { reloading = true; location.reload(); }
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }
})();
''')

# --- service worker with versioned precache ---
play_index = open(os.path.join(SITE, 'play', 'index.html'), encoding='utf-8').read()
game_assets = ['/play/' + a for a in re.findall(r'(?:src|href)="(assets/[^"]+)"', play_index)]
base_sprites = sorted('/play/assets/sprites/' + f
                      for f in os.listdir(os.path.join(SITE, 'play', 'assets', 'sprites'))
                      if f.endswith('-base.webp'))
home_shapes = sorted('/img/shapes/' + f
                     for f in os.listdir(os.path.join(IMG, 'shapes'))
                     if f.endswith('.webp'))
precache = (['/', '/play/', '/privacy', '/offline', '/manifest.webmanifest',
             '/pwa.js', '/favicon.png', '/img/icon-192.png', '/img/icon-512.png',
             '/img/maskable-512.png', '/img/apple-touch-icon.png',
             '/img/icon-512.jpg']
            + game_assets + base_sprites + home_shapes)
# version = hash of precached file contents (query strings stripped)
h = hashlib.sha256()
for url in precache:
    p = os.path.join(SITE, url.lstrip('/').split('?')[0])
    if url in ('/', '/play/', '/privacy', '/offline'):
        p = os.path.join(SITE, {'/': 'index.html', '/play/': 'play/index.html',
                                '/privacy': 'privacy.html', '/offline': 'offline.html'}[url])
    h.update(url.encode())
    h.update(open(p, 'rb').read())
version = h.hexdigest()[:12]
precache_bytes = 0
for url in precache:
    p = os.path.join(SITE, url.lstrip('/').split('?')[0])
    if url in ('/', '/play/', '/privacy', '/offline'):
        p = os.path.join(SITE, {'/': 'index.html', '/play/': 'play/index.html',
                                '/privacy': 'privacy.html', '/offline': 'offline.html'}[url])
    precache_bytes += os.path.getsize(p)

sw = '''// عالم هجورة service worker — version __VERSION__
"use strict";
var VERSION = "__VERSION__";
var SHELL = "hagora-shell-" + VERSION;
var RUNTIME = "hagora-runtime-v1";
var PRECACHE = __PRECACHE__;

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
  if (/\\.(webp|png|jpg|mp3|bin)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then(function (cached) {
        return cached || fetch(req).then(function (res) {
          return cachePut(RUNTIME, req, res);
        }).catch(function (err) {
          // offline + expression not cached yet: serve the shape's base art
          var m = url.pathname.match(/^(\\/play\\/assets\\/sprites\\/\\d+)-\\w+\\.webp$/);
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
'''
sw = sw.replace('__VERSION__', version).replace(
    '__PRECACHE__', json.dumps(precache, ensure_ascii=False, indent=1))
open(os.path.join(SITE, 'sw.js'), 'w', encoding='utf-8').write(sw)
print('pwa built: version', version, 'precache', len(precache), 'urls',
      round(precache_bytes / 1e6, 2), 'MB; base sprites', len(base_sprites))
