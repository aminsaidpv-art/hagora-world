// عالم هجورة PWA: service worker, install button, update banner.
// Source file: build_pwa.py copies this to site/pwa.js verbatim.
(function () {
  "use strict";
  var TXT = {
    ar: { install: "ثبّت اللعبة",
          ios: "للتثبيت على آيفون أو آيباد: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».",
          update: "يوجد تحديث جديد للعبة!",
          updateNow: "حدّث الآن", later: "لاحقًا" },
    en: { install: "Install the game",
          ios: "To install on iPhone or iPad: tap the Share button, then “Add to Home Screen”.",
          update: "A new game update is ready!",
          updateNow: "Update now", later: "Later" },
    fr: { install: "Installer le jeu",
          ios: "Pour installer sur iPhone ou iPad : touche le bouton Partager, puis « Ajouter à l'écran d'accueil ».",
          update: "Une nouvelle mise à jour du jeu est prête !",
          updateNow: "Mettre à jour", later: "Plus tard" },
    tr: { install: "Oyunu kur",
          ios: "iPhone veya iPad’e kurmak için Paylaş düğmesine, ardından «Ana Ekrana Ekle»ye dokunun.",
          update: "Yeni bir oyun güncellemesi hazır!",
          updateNow: "Şimdi güncelle", later: "Sonra" },
    de: { install: "Spiel installieren",
          ios: "Zum Installieren auf iPhone oder iPad: Tippe auf die Teilen-Schaltfläche und dann auf „Zum Home-Bildschirm“.",
          update: "Ein neues Spiel-Update ist bereit!",
          updateNow: "Jetzt aktualisieren", later: "Später" }
  };
  var LANGS = ["ar", "en", "fr", "de", "tr"];
  var onPlayPage = location.pathname.indexOf("/play") === 0;
  function lang() {
    // The game page follows the in-game language; the website and
    // privacy pages follow the site language. (Previously the game
    // language leaked into the website install button.)
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) >= 0) return q;
    if (onPlayPage) {
      try {
        var s = JSON.parse(localStorage.getItem("suika-settings") || "{}");
        if (LANGS.indexOf(s.lang) >= 0) return s.lang;
      } catch (e) {}
    }
    var saved = localStorage.getItem("hagora-lang");
    if (LANGS.indexOf(saved) >= 0) return saved;
    var dl = document.documentElement.lang;
    return LANGS.indexOf(dl) >= 0 ? dl : "ar";
  }
  // Keep canonical/og:url honest per language: en/fr/de live at
  // ?lang=xx, Arabic at the bare URL.
  function syncCanonical() {
    var link = document.querySelector('link[rel="canonical"]');
    if (!link) return;
    var base = location.origin + location.pathname;
    var url = lang() === "ar" ? base : base + "?lang=" + lang();
    if (link.href !== url) link.href = url;
    var og = document.querySelector('meta[property="og:url"]');
    if (og) og.setAttribute("content", url);
  }
  var standalone = window.matchMedia("(display-mode: standalone)").matches
    || window.navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var deferred = null;

  function refresh() {
    var L = lang();
    document.querySelectorAll("[data-install-btn]").forEach(function (btn) {
      var lbl = btn.querySelector("[data-i18n]") || btn.querySelector("span:last-child");
      if (lbl && btn.querySelector(".ic")) lbl.textContent = TXT[L].install;
      else btn.textContent = TXT[L].install;
      btn.hidden = standalone || !(deferred || isIOS);
    });
    document.querySelectorAll("[data-ios-help]").forEach(function (el) {
      el.textContent = TXT[L].ios;
    });
    syncCanonical();
    renderUpdateBanner();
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
    // game/home language toggles flip <html lang>; keep text in sync
    new MutationObserver(refresh).observe(document.documentElement,
      { attributes: true, attributeFilter: ["lang"] });
  });

  // ---- service worker update: banner, never a mid-game reload ----
  var waitingWorker = null;
  var updateDismissed = false;
  var updateAccepted = false;
  var banner = null;

  function safeToPrompt() {
    if (!onPlayPage) return true;
    // On the game page only prompt from the start screen or the
    // game-over overlay — never during play.
    var start = document.getElementById("start-screen");
    if (start && !start.classList.contains("hidden")) return true;
    var overlay = document.getElementById("overlay");
    if (overlay && overlay.style.display &&
        overlay.style.display !== "none" &&
        overlay.offsetParent !== null) return true;
    return false;
  }

  function renderUpdateBanner() {
    if (!waitingWorker || updateDismissed || !safeToPrompt()) {
      if (banner) banner.style.display = "none";
      return;
    }
    var L = TXT[lang()];
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "pwa-update-banner";
      banner.setAttribute("role", "dialog");
      banner.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);" +
        "bottom:14px;z-index:9999;width:min(92vw,400px);background:#fffdf4;" +
        "color:#4a3208;border:3px solid #ffd43b;border-radius:20px;" +
        "box-shadow:0 10px 30px rgba(91,58,30,.35);padding:14px 16px;" +
        "text-align:center;font-family:inherit";
      document.body.appendChild(banner);
    }
    banner.dir = lang() === "ar" ? "rtl" : "ltr";
    banner.innerHTML = "";
    var p = document.createElement("p");
    p.textContent = L.update;
    p.style.cssText = "margin:4px 0;font-weight:900";
    banner.appendChild(p);
    var now = document.createElement("button");
    now.type = "button";
    now.textContent = L.updateNow;
    now.style.cssText = "font:inherit;font-weight:900;min-height:48px;padding:10px 20px;" +
      "border-radius:999px;cursor:pointer;margin:4px;border:0;" +
      "background:linear-gradient(180deg,#51cf66,#2b9e4b);color:#fff";
    now.addEventListener("click", function () {
      updateAccepted = true;
      // Save the current run before the new version takes over.
      try { window.__hagoraSaveRun && window.__hagoraSaveRun(); } catch (e) {}
      if (waitingWorker) {
        waitingWorker.postMessage({ type: "SKIP_WAITING" });
      }
      banner.style.display = "none";
    });
    banner.appendChild(now);
    var later = document.createElement("button");
    later.type = "button";
    later.textContent = L.later;
    later.style.cssText = "font:inherit;font-weight:900;min-height:48px;padding:10px 20px;" +
      "border-radius:999px;cursor:pointer;margin:4px;" +
      "border:3px solid #ffd43b;background:#fff;color:#4a3208";
    later.addEventListener("click", function () {
      updateDismissed = true; // this session only; next visit re-prompts
      banner.style.display = "none";
    });
    banner.appendChild(later);
    banner.style.display = "block";
  }
  // The player may finish a run while an update waits; re-check where
  // we are once a second so the banner appears at game-over/start.
  setInterval(renderUpdateBanner, 1000);

  if ("serviceWorker" in navigator) {
    var reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      // Reload ONLY when the user accepted the update banner. An
      // updated SW must never yank the page away mid-game.
      if (updateAccepted && !reloading) {
        reloading = true;
        location.reload();
      }
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").then(function (reg) {
        function track(worker) {
          if (!worker) return;
          worker.addEventListener("statechange", function () {
            if (worker.state === "installed" &&
                navigator.serviceWorker.controller) {
              waitingWorker = worker;
              renderUpdateBanner();
            }
          });
        }
        if (reg.waiting && navigator.serviceWorker.controller) {
          waitingWorker = reg.waiting;
          renderUpdateBanner();
        }
        reg.addEventListener("updatefound", function () {
          track(reg.installing);
        });
        // Check for a new version on load, when returning to the tab,
        // and hourly while open.
        function check() { reg.update().catch(function () {}); }
        check();
        document.addEventListener("visibilitychange", function () {
          if (!document.hidden) check();
        });
        setInterval(check, 60 * 60 * 1000);
      }).catch(function () {});
    });
  }
})();
