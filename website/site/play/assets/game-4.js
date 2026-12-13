  document.getElementById("lang-en").addEventListener("click", function () {
    if (LANG === "en") return;
    LANG = "en"; settings.lang = "en"; saveSettings(); applyLanguage();
  });

  fitCanvas();
  start();
  applyLanguage();
  requestAnimationFrame(frame);

