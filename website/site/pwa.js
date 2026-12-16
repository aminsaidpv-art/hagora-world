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
    // Loading screen = game not started yet; prompting here is the
    // escape hatch if an old cached version wedges the loader.
    var loading = document.getElementById("loading-screen");
    if (loading && loading.offsetParent !== null) return true;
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
    // Drawn close icon (same soft-clay asset as in the game), top corner.
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label",
      { ar: "إغلاق", en: "Close", fr: "Fermer",
        de: "Schließen", tr: "Kapat" }[lang()] || "Close");
    closeBtn.style.cssText = "position:absolute;top:6px;" +
      (lang() === "ar" ? "left:6px;" : "right:6px;") +
      "width:48px;height:48px;min-width:44px;min-height:44px;" +
      "border:0;padding:2px;background:transparent;cursor:pointer";
    closeBtn.innerHTML = '<img src="data:image/webp;base64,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" alt="" ' +
      'aria-hidden="true" style="width:44px;height:44px;' +
      'object-fit:contain;display:block;pointer-events:none">';
    closeBtn.addEventListener("click", function () {
      updateDismissed = true;
      banner.style.display = "none";
    });
    banner.appendChild(closeBtn);
    banner.style.display = "block";
  }
  // The player may finish a run while an update waits; re-check where
  // we are once a second so the banner appears at game-over/start.
  setInterval(renderUpdateBanner, 1000);
  // v8.11 audit: also re-check the moment the player returns to
  // the start screen / tab, so a waiting update is not missed.
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) renderUpdateBanner();
  });
  window.addEventListener("focus", renderUpdateBanner);
  var startEl = document.getElementById("start-screen");
  if (startEl && window.MutationObserver) {
    new MutationObserver(renderUpdateBanner).observe(startEl,
      { attributes: true, attributeFilter: ["class"] });
  }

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
