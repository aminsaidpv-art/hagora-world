    setStartLabel("missions-btn", t("missions")); setStartLabel("album-btn", t("album"));
    refreshShopTile();
    setStartLabel("start-settings", t("settings"));
    setIconText("album-title", "album", t("albumTitle")); setText("close-album", t("done"));
    setIconText("themes-title", "map", t("stages"));
    setText("close-themes", t("back"));
    setIconText("daily-title", "daily", t("dailyTitle"));
    document.getElementById("daily-intro").innerHTML =
      uiIcon("gift") + t("dailyIntro").trim();
    setIconText("daily-start", "play", t("startChallenge")); setText("daily-cancel", t("back"));
    setIconText("missions-title", "missions", t("missionsTitle")); setText("close-missions", t("done"));
    setIconText("confirm-title", "home", t("confirmTitle")); setText("confirm-text", t("confirmText"));
    setText("cancel-exit", t("keepPlaying")); setText("confirm-exit", t("yesExit"));
    setIconText("settings-title", "settings", t("settings"));
    setIconText("set-sfx-label", "speaker", t("sfx"));
    setIconText("set-music-label", "music", t("music"));
    setIconText("set-tilt-label", "tilt", t("tilt"));
    setText("tilt-enable", t("tiltEnable"));
    setIconText("set-vibrate-label", "vibration", t("vibrate"));
    setIconText("lang-label", "globe", t("language"));
    setText("close-settings", t("done"));
    if (typeof refreshV78Text === "function") refreshV78Text();
    document.querySelectorAll(".credit").forEach(function (el) { el.innerHTML = t("credit"); });
    document.getElementById("evolution").title = t("evolution");
    ["ar", "en", "fr", "de", "tr"].forEach(function (l) {
      document.getElementById("lang-" + l).classList.toggle("active", LANG === l);
    });
    if (tiltStatusKey) tiltStatus.textContent = t(tiltStatusKey);
    updateScoreLabel();
    refreshStartScreen();
    refreshCloudUI();
    refreshFeedbackText();
    renderThemes();
    renderAlbum();
    renderMissions();
    shopMessage = ""; shopMessageGood = false; pendingPurchase = null;
    renderShop();
    renderStatsPage();
    renderLeaderboard();
    maybeShowRunConflict();
    renderFriendScreen();
    refreshNotifyUI();
    syncDailyReminder(); // notification language follows the game
    refreshDailyScreen();
    renderEvolution();
    lastBarKey = ""; updateBar();
    fitCanvas();
  }
  ["ar", "en", "fr", "de", "tr"].forEach(function (l) {
    document.getElementById("lang-" + l).addEventListener("click", function () {
      if (LANG === l) return;
      LANG = l; settings.lang = l; saveSettings(); applyLanguage();
    });
  });

  fitCanvas();
  start();
  applyLanguage();
  requestAnimationFrame(frame);

