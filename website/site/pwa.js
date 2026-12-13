// عالم هجورة PWA: service worker + install button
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
