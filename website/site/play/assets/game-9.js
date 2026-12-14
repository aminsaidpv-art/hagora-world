  window.__hagoraMakeShareImage = function () {
    return makeShareImage().then(function (c) { return c.toDataURL("image/png"); });
  };
  function shareTextOnly(text, btn) {
    if (window.Android && Android.shareText) {
      Android.shareText(text);
    } else if (navigator.share) {
      navigator.share({ text: text }).catch(function () { copyShareText(text, btn); });
    } else {
      copyShareText(text, btn);
    }
  }
  function copyShareText(text, btn) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        flashShareBtn(btn, t("copied"));
      }).catch(function () {});
    }
  }
  function flashShareBtn(btn, label) {
    var old = btn.innerHTML;
    btn.textContent = label.trim();
    setTimeout(function () { btn.innerHTML = old; }, 1800);
  }
  document.getElementById("share-btn").addEventListener("click", function () {
    var btn = document.getElementById("share-btn");
    var text = t("title") + "\n" +
      (friendMode ? t("shareFriend")
        : dailyMode ? t("shareDaily") : t("shareNormal")) +
      "\n" + t("shareScore")(score) +
      "\n" + t("shareBiggest")("", shapeName(setItem(maxLevelReached).name)) +
      "\n" + t("shareChallenge") +
      "\nhttps://hagora-world.pages.dev/";
    if (friendMode && typeof friendShareText === "function") {
      var fch = friendChallengeForShare();
      if (fch) text += "\n" + friendShareText(fch);
    }
    if (btn.disabled) return;
    btn.disabled = true;
    makeShareImage().then(function (canvas) {
      btn.disabled = false;
      var dataUrl = canvas.toDataURL("image/png");
      // APK: native share sheet with the PNG file via FileProvider.
      if (window.Android && Android.shareImage) {
        try {
          Android.shareImage(dataUrl.split(",")[1], text);
          return;
        } catch (e) { /* fall through to text share */ }
      }
      if (window.Android && Android.shareText) { shareTextOnly(text, btn); return; }
      // Web/PWA: share the image file where supported.
      if (navigator.share && canvas.toBlob) {
        canvas.toBlob(function (blob) {
          var file = null;
          try { file = new File([blob], "hagora-result.png", { type: "image/png" }); } catch (e) {}
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], text: text }).catch(function (err) {
              if (err && err.name === "AbortError") return; // user cancelled
              downloadShareImage(dataUrl, btn);
            });
          } else {
            downloadShareImage(dataUrl, btn);
          }
        }, "image/png");
        return;
      }
      downloadShareImage(dataUrl, btn);
    }).catch(function () {
      btn.disabled = false;
      shareTextOnly(text, btn); // never break the existing share button
    });
  });
  function downloadShareImage(dataUrl, btn) {
    try {
      var a = document.createElement("a");
      a.href = dataUrl;
      a.download = "hagora-result.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      flashShareBtn(btn, t("shareSaved"));
    } catch (e) {
      shareTextOnly(t("title") + "\nhttps://hagora-world.pages.dev/", btn);
    }
  }
  document.getElementById("continue-btn").addEventListener("click", function () {
    var run = loadRun();
    if (!run) return;
    ensureAudio();
    friendMode = false; friendPrevTheme = null;
    playing = true;
    paused = false;
    startScreen.classList.add("hidden");
    showGameUI(true);
    start(true); // keep saved run + banked tools; state restored below
    applyTheme(run.theme, { keepTs: true });
    score = run.score;
    current = run.current; next = run.next;
    bestAtRunStart = run.bestAtRunStart;
    nextMilestone = run.nextMilestone;
    dangerTimer = run.dangerTimer;
    aimX = run.aimX;
    maxLevelReached = run.maxLevel;
    runBestCombo = run.runBestCombo || 0;
    runCoins = run.runCoins || 0;
    comboCoinMask = run.comboCoinMask || 0;
    runEarnedTools = sanitizeToolsData(run.earnedTools, 10);
    tools = sanitizeToolsData(run.tools, toolRunCap());
    topUpRunTools();
    balls = run.balls.map(function (sb) {
      var b = makeBall(sb.level, sb.x, Math.min(sb.y, H - sb.r));
      b.r = sb.r;
      b.vx = sb.vx;
      b.vy = sb.vy;
      b.age = sb.age;
      b.lastTouched = nowSec;
      if (b.level > maxLevelReached) maxLevelReached = b.level;
      return b;
    });
    // A daily run from a previous day continues as a normal run: its
    // result must never be credited to today's challenge. Legacy saves
    // without a date fall back to the save timestamp's day.
    var runDailyDate = run.dailyDate ||
      (run.savedAt ? (function () {
        var d = new Date(run.savedAt);
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
          "-" + String(d.getDate()).padStart(2, "0");
      })() : "");
    dailyMode = !!run.dailyMode && runDailyDate === localDateStr();
    if (dailyMode) {
      dailySeed = run.dailySeed;
      dailyIndex = run.dailyIndex;
      dailyDateStr = runDailyDate;
      dailyGoalLevel = run.dailyGoalLevel;
      dailyDropsLeft = run.dailyDropsLeft;
      dailyStageId = run.dailyStageId;
    }
    updateScoreLabel();
    refreshTools();
    renderEvolution();
    updateBar();
    applyMusic();
    if (dailyMode && maxLevelReached >= dailyGoalLevel) scheduleDailyEnd(true, 600);
    else if (dailyMode && dailyDropsLeft <= 0) scheduleDailyEnd(false, 900);
  });
  document.getElementById("exit-btn").addEventListener("click", askExit);
  document.getElementById("overlay-exit").addEventListener("click", exitToStart);
  document.getElementById("pause-exit").addEventListener("click", askExit);
  document.getElementById("pause-btn").addEventListener("click", function () {
    if (!playing || over) return;
    paused = true;
    saveRun();
    renderEvolution();
    pauseScreen.classList.remove("hidden");
    applyMusic();
    if (window.__hagoraCloudSyncNow) window.__hagoraCloudSyncNow();
  });
  document.getElementById("resume").addEventListener("click", function () {
    pauseScreen.classList.add("hidden");
    paused = false;
    applyMusic();
  });
  document.getElementById("pause-restart").addEventListener("click", function () {
    pauseScreen.classList.add("hidden");
    paused = false;
    if (friendMode) friendIndex = 0;
    else if (dailyMode) resetDailyChallenge();
    start();
    updateScoreLabel();
    applyMusic();
  });
  var settingsReturnToPause = false;
  document.getElementById("pause-settings").addEventListener("click", function () {
    settingsReturnToPause = true;
    pauseScreen.classList.add("hidden");
    openSettings();
  });
  var settingsWasPaused = false;
  function openSettings() {
    settingsWasPaused = paused;
    if (playing && !over) paused = true; // start screen keeps animating
    settingsScreen.classList.remove("hidden");
    applyMusic();
  }
  function closeSettings() {
    settingsScreen.classList.add("hidden");
    if (settingsReturnToPause && playing && !over) {
      pauseScreen.classList.remove("hidden");
      paused = true;
    } else {
      paused = playing && !over ? settingsWasPaused : false;
    }
    settingsReturnToPause = false;
    applyMusic();
  }
  document.getElementById("open-settings").addEventListener("click", function () {
    settingsReturnToPause = false; openSettings();
  });
  document.getElementById("start-settings").addEventListener("click", function () {
    settingsReturnToPause = false; openSettings();
  });
  // Tapping the signed-in account chip opens Settings at the account /
  // cloud-sync section, scrolled into view and briefly highlighted.
  var accountChipBtn = document.getElementById("account-chip");
  if (accountChipBtn) accountChipBtn.addEventListener("click", function () {
    settingsReturnToPause = false; openSettings();
    var section = document.getElementById("cloud-settings");
    if (!section) return;
    requestAnimationFrame(function () {
      var reduceMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try { section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" }); }
      catch (e) { section.scrollIntoView(); }
      section.classList.remove("account-highlight");
      void section.offsetWidth; // restart the highlight animation
      section.classList.add("account-highlight");
      try { section.focus({ preventScroll: true }); } catch (e) {}
      setTimeout(function () { section.classList.remove("account-highlight"); }, 2600);
    });
  });
  document.getElementById("close-settings").addEventListener("click", closeSettings);

  var setSfx = document.getElementById("set-sfx");
  var setSfxVol = document.getElementById("set-sfx-vol");
  var setMusic = document.getElementById("set-music");
  var setMusicVol = document.getElementById("set-music-vol");
  var setTilt = document.getElementById("set-tilt");
  var setTiltSens = document.getElementById("set-tilt-sens");
  var setVibrate = document.getElementById("set-vibrate");
  function refreshSettingsUI() {
    setSfx.checked = settings.sfx;
    setSfxVol.value = Math.round(settings.sfxVol * 100);
    setMusic.checked = settings.music;
    setMusicVol.value = Math.round(settings.musicVol * 100);
    setTilt.checked = settings.tilt;
    setTiltSens.value = Math.round(settings.tiltSens * 100);
    setVibrate.checked = settings.vibrate;
  }
  function onSettingsChange() {
    settings.sfx = setSfx.checked;
    settings.sfxVol = setSfxVol.value / 100;
    settings.music = setMusic.checked;
    settings.musicVol = setMusicVol.value / 100;
    settings.tilt = setTilt.checked;
    settings.tiltSens = setTiltSens.value / 100;
    settings.vibrate = setVibrate.checked;
    soundOn = settings.sfx;
    saveSettings();
    if (settings.tilt && !tiltOn) enableTilt();
    if (!settings.tilt) tiltTarget = 0;
    ensureAudio();
    applyMusic();
  }
  [setSfx, setSfxVol, setMusic, setMusicVol, setTilt, setTiltSens, setVibrate].forEach(function (el) {
    el.addEventListener("input", onSettingsChange);
    el.addEventListener("change", onSettingsChange);
  });
  refreshSettingsUI();

  // ---- apply language to every static + dynamic string -----------------
  var tiltStatusKey = null;
  function setText(id, text) { var el = document.getElementById(id); if (el) el.textContent = text; }
  function updateScoreLabel() {
    var el = document.querySelector("#score-box .label");
    if (friendMode && friendCreator) {
      el.innerHTML = uiIcon("friend") +
        "<span>" + escText(t("friendHudCreator").trim()) + "</span>";
    } else if (friendMode) {
      el.innerHTML = uiIcon("target") + "<span>" +
        escText(t("friendHudTarget")(friendTarget).trim()) + "</span>";
    } else if (dailyMode) {
      el.innerHTML = uiIcon("target") + "<span>" +
        escText(t("dropsLeft")(Math.max(dailyDropsLeft, 0)).trim()) + "</span>";
    } else {
      el.textContent = t("score");
    }
  }
  function refreshDailyScreen() {
    var todayStr = localDateStr();
    var dailyBest = sanitizeDailyBestData(safeStoredJSON("suika-daily-best", null));
    document.getElementById("daily-goal-text").innerHTML =
      uiIcon("target") + "<span>" +
      escText(t("dailyGoalToday")(challengeGoalText(todaysChallenge())).trim()) +
      "</span>";
    document.getElementById("daily-best-line").textContent =
      dailyBest && dailyBest.date === todayStr
        ? t("dailyBestToday")(dailyBest.score) : t("dailyNotPlayed");
  }

  /* Feedback: set Amin's Web3Forms access key here when provided.
     Empty = form is ready but sending is unavailable; text is preserved. */
  var WEB3FORMS_ACCESS_KEY = "98a4140c-0643-43f5-a0f2-18c75d2639f5";
  var feedbackType = "idea";
  var feedbackSending = false;
  function refreshFeedbackText() {
    setIconText("feedback-title", "feedback", t("feedbackTitle"));
    setText("feedback-intro", t("feedbackIntro"));
    setIconText("feedback-type-idea", "lightbulb", t("feedbackIdea"));
    setIconText("feedback-type-bug", "bug", t("feedbackBug"));
    setIconText("feedback-type-other", "feedback", t("feedbackOther"));
    document.getElementById("feedback-message").placeholder = t("feedbackPlaceholder");
    document.getElementById("feedback-email").placeholder = t("feedbackEmailPlaceholder");
    setText("feedback-privacy", t("feedbackPrivacy"));
    setText("feedback-send", t("feedbackSend"));
    setText("close-feedback", t("back"));
  }
  function saveFeedbackDraft() {
    storeSet("hagora-feedback-draft", JSON.stringify({
      type: feedbackType,
      message: document.getElementById("feedback-message").value.slice(0, 2000),
      email: document.getElementById("feedback-email").value.slice(0, 160)
    }));
  }
  function setFeedbackType(type) {
    feedbackType = ["idea", "bug", "other"].indexOf(type) >= 0 ? type : "idea";
    document.querySelectorAll(".feedback-type").forEach(function (b) {
      b.classList.toggle("active", b.dataset.feedbackType === feedbackType);
    });
  }
  // Honeypot: a field humans never see or fill; bots that fill it are
  // silently dropped. Created in JS so no layout changes are needed.
  var feedbackHoneypot = document.createElement("input");
  feedbackHoneypot.type = "text";
  feedbackHoneypot.name = "website";
  feedbackHoneypot.tabIndex = -1;
  feedbackHoneypot.autocomplete = "off";
  feedbackHoneypot.setAttribute("aria-hidden", "true");
  feedbackHoneypot.style.display = "none";
  document.getElementById("feedback-screen").appendChild(feedbackHoneypot);
  document.getElementById("feedback-open").addEventListener("click", function () {
    refreshFeedbackText();
    document.getElementById("feedback-screen").classList.remove("hidden");
  });
  document.getElementById("close-feedback").addEventListener("click", function () {
    saveFeedbackDraft();
    document.getElementById("feedback-screen").classList.add("hidden");
  });
  document.querySelectorAll(".feedback-type").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setFeedbackType(btn.dataset.feedbackType);
      saveFeedbackDraft();
    });
  });
  ["feedback-message", "feedback-email"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", saveFeedbackDraft);
  });
  document.getElementById("feedback-send").addEventListener("click", function () {
    if (feedbackSending) return;
    var msgEl = document.getElementById("feedback-message");
    var emailEl = document.getElementById("feedback-email");
    var statusEl = document.getElementById("feedback-status");
    var sendBtn = document.getElementById("feedback-send");
    var message = msgEl.value.trim().slice(0, 2000);
    var email = emailEl.value.trim().slice(0, 160);
    if (!message) { statusEl.textContent = t("feedbackEmpty"); return; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      statusEl.textContent = t("feedbackEmailInvalid");
      return;
    }
    saveFeedbackDraft();
    if (feedbackHoneypot.value) { statusEl.textContent = t("feedbackSent"); return; }
    if (!WEB3FORMS_ACCESS_KEY) { statusEl.textContent = t("feedbackUnavailable"); return; }
    feedbackSending = true;
    sendBtn.disabled = true;
    statusEl.textContent = t("feedbackSending");
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timeout = setTimeout(function () { if (controller) controller.abort(); }, 15000);
    fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
      signal: controller ? controller.signal : undefined,
      body: JSON.stringify({ access_key: WEB3FORMS_ACCESS_KEY, subject: "Hagora World feedback (" + feedbackType + ")",
        message: message, email: email || undefined, feedback_type: feedbackType,
        botcheck: false, website: feedbackHoneypot.value,
        language: LANG, stage: currentTheme, version: GAME_VERSION, platform: navigator.userAgent })
    }).then(function (r) { return r.json(); }).then(function (data) {
      if (data && data.success) {
        statusEl.textContent = t("feedbackSent"); msgEl.value = ""; emailEl.value = "";
        storeRemove("hagora-feedback-draft");
      } else statusEl.textContent = t("feedbackError");
    }).catch(function () { statusEl.textContent = t("feedbackError"); })
    .then(function () {
      clearTimeout(timeout);
      feedbackSending = false;
      sendBtn.disabled = false;
    });
  });
  (function restoreFeedbackDraft() {
    var draft = safeStoredJSON("hagora-feedback-draft", null);
    if (!isPlainObj(draft)) return;
    document.getElementById("feedback-message").value =
      typeof draft.message === "string" ? draft.message.slice(0, 2000) : "";
    document.getElementById("feedback-email").value =
      typeof draft.email === "string" ? draft.email.slice(0, 160) : "";
    setFeedbackType(draft.type);
  })();
  // ---- cloud save (Firebase Auth + Firestore) --------------------------
  // REPLACE null below with the Firebase web config object from the
  // Firebase console (Project settings > Your apps > Web app), e.g.
  // { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." }.
  // While it is null the game is guest-only: no SDK is loaded, no network
  // calls are made, and the sign-in button shows a friendly message.
  window.HAGORA_FIREBASE_CONFIG = { apiKey: "AIzaSyDLgzusX399qszaylSq15-zoTI6yruoy-0", authDomain: "hagora-world.firebaseapp.com", projectId: "hagora-world", storageBucket: "hagora-world.firebasestorage.app", messagingSenderId: "945204905543", appId: "1:945204905543:web:8b708de0953987e6c51362" };
  // REPLACE with the OAuth 2.0 Web client ID if the native Android bridge
  // needs it to request a Google ID token (see Android.googleSignIn()).
  window.HAGORA_FIREBASE_WEB_CLIENT_ID = "945204905543-sfatvpcjts7spf4l114p4sdm5tiu5f2e.apps.googleusercontent.com";
  var cloudUser = null, cloudAuth = null, cloudDb = null;
  var cloudStatusKey = null, cloudStatusArg = null;
  var cloudLastHash = "", cloudSyncTimer = null;
  var cloudLastSyncAt = clampTs(+(storeGet("hagora-cloud-last-sync") || 0));
  var cloudMergedForUid = "", cloudBusy = false, cloudSyncPromise = null;
  var cloudKnownRev = -1, cloudUnsubscribe = null;
  var cloudExplicitSignIn = false, cloudDeleting = false;
  var cloudPendingTheme = null;
  var cloudLastHashNoRun = "";
  function cloudEnabled() { return !TRIAL_ALL_UNLOCKED; }
  function cloudConfigured() {
    return cloudEnabled() && !!window.HAGORA_FIREBASE_CONFIG &&
      typeof window.HAGORA_FIREBASE_CONFIG === "object" &&
      !!window.HAGORA_FIREBASE_CONFIG.apiKey && !!window.HAGORA_FIREBASE_CONFIG.projectId;
  }
  window.__hagoraMergeProgress = hagoraMergeProgress;
  window.__hagoraCloudSanitize = cloudSanitize;
  window.__hagoraCloudRestore = cloudRestore;
  function cloudDeviceLabel() {
    try {
      if (window.Android) return "android-app";
      return (navigator.platform || "web") + " web";
    } catch (e) { return "web"; }
  }
  function cloudDeviceId() {
    var id = storeGet("hagora-device-id");
    if (!id || typeof id !== "string" || id.length > 64) {
      id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      storeSet("hagora-device-id", id);
    }
    return id;
  }
  function cloudSyncSuppressed() {
    return cloudDeleting || !!(cloudUser && storeGet("hagora-cloud-deleted-uid") === cloudUser.uid);
  }
  function cloudCollect() {
    if (playing && !over) { try { saveRun(); } catch (e) {} }
    var deviceId = cloudDeviceId();
    var statsCopy = sanitizeStatsData(stats);
    // This device's additive contribution = lifetime totals minus every
    // other device's known contribution (see cloudMergeStats).
    var contrib = statsCopy._contrib || {};
    var others = {};
    Object.keys(contrib).forEach(function (dev) {
      if (dev !== deviceId) others[dev] = contrib[dev];
    });
    contrib[deviceId] = contribDelta(contribBucketFromTotals(statsCopy), contribTotals(others));
    statsCopy._contrib = contrib;
    return {
      schemaVersion: CLOUD_SCHEMA_VERSION,
      rev: cloudKnownRev > 0 ? cloudKnownRev : 0,
      settings: sanitizeSettingsData(settings),
      settingsUpdatedAt: settingsUpdatedAt,
      stats: statsCopy,
      best: Math.max(clampInt(best, 0, 10000000, 0),
                     clampInt(+(storeGet("suika-best") || 0), 0, 10000000, 0)),
      dailyBest: sanitizeDailyBestData(safeStoredJSON("suika-daily-best", null)),
      history: loadHistory(),
      theme: (friendMode && friendPrevTheme !== null
        ? friendPrevTheme : currentTheme) || "",
      themeUpdatedAt: themeUpdatedAt,
      toolbank: getToolBank(),
      run: sanitizeRunData(safeStoredJSON("suika-run", null), { toolCap: 10 }),
      updatedAt: Date.now(),
      lastDevice: cloudDeviceLabel(),
      deviceId: deviceId
    };
  }
  function cloudHash(data, ignoreRun) {
    var copy = cloudSanitize(data);
    delete copy.updatedAt; delete copy.lastDevice;
    delete copy.rev; delete copy.deviceId;
    if (isPlainObj(copy.stats) && isPlainObj(copy.stats._sync)) {
      delete copy.stats._sync.rev; delete copy.stats._sync.deviceId;
    }
    if (copy.run) delete copy.run.savedAt; // saveRun refreshes it on collect
    if (ignoreRun) delete copy.run; // pending run conflict: run excluded
    var str = "";
    try { str = JSON.stringify(copy); } catch (e) { return ""; }
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36) + ":" + str.length;
  }
  // While a run conflict awaits the player's choice, the run
  // difference alone must not mark us dirty (that would rewrite the
  // cloud doc every sync tick); everything else still syncs.
  function cloudLocalDirty(data) {
    if (typeof runConflictPending !== "undefined" && runConflictPending) {
      return cloudHash(data, true) !== cloudLastHashNoRun;
    }
    return cloudHash(data) !== cloudLastHash;
  }
  function cloudApply(data) {
    if (!isPlainObj(data)) return null;
    // Always merge with the current local state first: progress made
    // while a sync was in flight can never be rolled back by applying.
    var before = cloudCollect();
    var restored = cloudRestore(data);
    var decision = hagoraRunConflict(before.run, restored.run,
                                     cloudDeviceId());
    var mergeOpts = {};
    if (decision === "prompt" && restored.run &&
        runConflictDismissedAt() ===
          sanitizeRunData(restored.run, { toolCap: 10 }).savedAt) {
      decision = "keep"; // already chose local for this cloud run
      mergeOpts.runOverride = before.run;
    } else if (decision === "prompt") {
      // Never silently overwrite the local run: keep it locally,
      // keep the cloud run in the cloud, and ask the player.
      runConflictPending = {
        cloudRun: sanitizeRunData(restored.run, { toolCap: 10 }) };
      mergeOpts.runOverride = before.run;
    } else {
      runConflictPending = null;
    }
    var merged = hagoraMergeProgress(before, restored,
                                     undefined, mergeOpts);
    if (cloudHash(merged) !== cloudHash(before)) {
      try { storeSet("hagora-precloud-backup", JSON.stringify({ at: Date.now(), data: before })); } catch (e) {}
    }
    Object.keys(stats).forEach(function (k) { delete stats[k]; });
    Object.assign(stats, sanitizeStatsData(merged.stats));
    saveStats();
    best = Math.max(clampInt(best, 0, 10000000, 0), merged.best);
    storeSet("suika-best", String(best));
    if (merged.dailyBest) storeSet("suika-daily-best", JSON.stringify(merged.dailyBest));
    else storeRemove("suika-daily-best");
    storeSet("suika-history", JSON.stringify(merged.history));
    setToolBank(merged.toolbank);
    if (merged.run) storeSet("suika-run", JSON.stringify(merged.run));
    else storeRemove("suika-run");
    // Settings sync too (newer timestamp wins in the merge), including
    // language; the daily/end overlay is re-rendered, not reset.
    var langChanged = merged.settings.lang !== LANG;
    settings = sanitizeSettingsData(merged.settings);
    settingsUpdatedAt = merged.settingsUpdatedAt;
    storeSet("suika-settings", JSON.stringify(settings));
    storeSet("hagora-settings-updated-at", String(settingsUpdatedAt));
    soundOn = settings.sfx;
    if (!playing || over) {
      applyTheme(merged.theme, { ts: merged.themeUpdatedAt });
      cloudPendingTheme = null;
    } else if (merged.theme !== currentTheme) {
      cloudPendingTheme = { id: merged.theme, ts: merged.themeUpdatedAt };
    }
    try {
      refreshSettingsUI();
      if (typeof refreshNotifyUI === "function") refreshNotifyUI();
      refreshStartScreen(); renderThemes();
      renderAlbum(); renderMissions(); refreshDailyScreen();
      renderShop(); renderStatsPage();
      lastBarKey = ""; updateBar();
    } catch (e) {}
    if (langChanged) { LANG = settings.lang; applyLanguage(); }
    // A mission completed by the other device is rewarded here too
    // (claimed missions are unioned, so this cannot double-pay).
    checkMissions();
    maybeShowRunConflict();
    lbRetryPendingDelete();
    if (lbOptIn() === true) maybeSubmitLeaderboard();
    return merged;
  }
  function cloudSetStatus(key, arg) {
    cloudStatusKey = key; cloudStatusArg = arg || null;
    refreshCloudUI();
  }
  function cloudStatusText() {
    if (cloudStatusKey) {
      var v = t(cloudStatusKey);
      return typeof v === "function" ? v(cloudStatusArg) : v;
    }
    if (cloudUser && cloudLastSyncAt) {
      return t("cloudLastSync")(new Date(cloudLastSyncAt).toLocaleString(LOCALES[LANG] || "ar-EG-u-nu-latn"));
    }
    return "";
  }
  function refreshCloudUI() {
    var card = document.getElementById("cloud-card");
    var section = document.getElementById("cloud-settings");
    var chip = document.getElementById("account-chip");
    if (!card || !section) return;
    if (!cloudEnabled()) { card.hidden = true; section.hidden = true; if (chip) chip.hidden = true; return; }
    section.hidden = false;
    // Start screen: guests get the sign-in card; signed-in players get
    // only a small account chip button (full card + status stay in Settings).
    card.hidden = !!cloudUser;
    card.classList.toggle("cloud-chip", !!cloudUser);
    if (chip) {
      chip.hidden = !cloudUser;
      if (cloudUser) {
        var chipName = cloudUser.displayName || cloudUser.email || t("cloudSignedIn");
        setText("account-chip-name", chipName);
        setText("account-chip-sub-text", t("cloudAccount"));
        chip.setAttribute("aria-label", chipName + " — " + t("cloudAccount"));
        chip.title = t("cloudAccount");
        var chipPhoto = document.getElementById("account-chip-photo");
        var chipInitial = document.getElementById("account-chip-initial");
        var chipFallback = chip.querySelector(".account-fallback");
        if (chipPhoto && chipInitial) {
          if (cloudUser.photoURL) { chipPhoto.src = cloudUser.photoURL; chipPhoto.hidden = false; chipInitial.hidden = true; if (chipFallback) chipFallback.hidden = true; }
          else { chipPhoto.removeAttribute("src"); chipPhoto.hidden = true;
                 var initial = chipName.charAt(0);
                 chipInitial.hidden = !initial; chipInitial.textContent = initial;
                 if (chipFallback) chipFallback.hidden = !!initial; }
        }
      }
    }
    ["cloud-title-start", "cloud-benefit-start", "cloud-status-start"]
      .forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.hidden = !!cloudUser;
      });
    ["start", "settings"].forEach(function (where) {
      if (where === "settings") {
        setIconText("cloud-title-settings", "cloud", t("cloudTitle"));
      } else {
        setText("cloud-title-" + where, t("cloudTitle"));
      }
      setText("cloud-benefit-" + where, t("cloudBenefit"));
      setText("cloud-signin-label-" + where, t("cloudSignIn"));
      setText("cloud-status-" + where, cloudStatusText());
      var signin = document.getElementById("cloud-signin-" + where);
      var userRow = document.getElementById("cloud-user-" + where);
      if (signin) signin.hidden = !!cloudUser;
      if (userRow) userRow.hidden = !cloudUser;
      if (cloudUser) {
        setText("cloud-name-" + where, cloudUser.displayName || cloudUser.email || t("cloudSignedIn"));
        var photo = document.getElementById("cloud-photo-" + where);
        if (photo) {
          if (cloudUser.photoURL) { photo.src = cloudUser.photoURL; photo.hidden = false; }
          else { photo.removeAttribute("src"); photo.hidden = true; }
        }
      }
    });
    setText("cloud-signout", t("cloudSignOut"));
    setText("cloud-delete", t("cloudDelete"));
    var signout = document.getElementById("cloud-signout");
    var del = document.getElementById("cloud-delete");
    if (signout) signout.hidden = !cloudUser;
    if (del) del.hidden = !cloudUser;
    refreshLeaderboardSetting();
  }
  var cloudSdkPromise = null;
  function cloudLoadSdk() {
    if (!cloudConfigured()) return Promise.reject(new Error("cloud-not-configured"));
    if (window.firebase && window.firebase.auth && window.firebase.firestore) return Promise.resolve(window.firebase);
    if (cloudSdkPromise) return cloudSdkPromise;
    var base = "https://www.gstatic.com/firebasejs/10.12.2/";
    var files = ["firebase-app-compat.js", "firebase-auth-compat.js", "firebase-firestore-compat.js"];
    cloudSdkPromise = files.reduce(function (chain, file) {
      return chain.then(function () {
        return new Promise(function (resolve, reject) {
          var s = document.createElement("script");
          s.src = base + file; s.async = true;
          s.onload = resolve; s.onerror = function () { reject(new Error("cloud-sdk-load")); };
          document.head.appendChild(s);
        });
      });
    }, Promise.resolve()).then(function () {
      if (!window.firebase.apps.length) window.firebase.initializeApp(window.HAGORA_FIREBASE_CONFIG);
      return window.firebase;
    }).catch(function (err) { cloudSdkPromise = null; throw err; });
    return cloudSdkPromise;
  }
  function cloudEnsureFirebase() {
    return cloudLoadSdk().then(function (firebase) {
      if (!cloudAuth) {
        cloudAuth = firebase.auth();
        cloudDb = firebase.firestore();
        cloudAuth.onAuthStateChanged(function (user) {
          cloudUser = user || null;
          if (!user) {
            cloudStopListener();
            cloudMergedForUid = "";
            cloudKnownRev = -1;
            cloudLastHash = "";
            storeRemove("hagora-cloud-signed-in");
            refreshCloudUI();
            lbCache = {}; lbOwn = null;
            lbOwnRank = null; refreshLeaderboardUI();
            return;
          }
          storeSet("hagora-cloud-signed-in", "1");
          storeRemove("hagora-cloud-pending-signin");
          if (cloudExplicitSignIn && storeGet("hagora-cloud-deleted-uid") === user.uid) {
            storeRemove("hagora-cloud-deleted-uid");
          }
          cloudExplicitSignIn = false;
          refreshCloudUI();
          lbCache = {}; refreshLeaderboardUI();
          lbRetryPendingDelete();
          if (cloudSyncSuppressed()) {
            cloudSetStatus("cloudReauth");
            return;
          }
          if (cloudMergedForUid !== user.uid) {
            cloudMergedForUid = user.uid;
            cloudInitialSync().then(function () {
              if (typeof maybeShowDodoGift === "function") {
                maybeShowDodoGift();
              }
            });
          }
        });
        if (cloudAuth.getRedirectResult && storeGet("hagora-cloud-pending-signin") === "1") {
          cloudAuth.getRedirectResult().then(function () {
            storeRemove("hagora-cloud-pending-signin");
          }).catch(function (err) {
            storeRemove("hagora-cloud-pending-signin");
            cloudWarn("redirect-result", err);
            cloudSetStatus("cloudSignInError");
          });
        }
      }
      return firebase;
    });
  }
  function cloudDocRef() {
    return cloudDb.collection("players").doc(cloudUser.uid);
  }
  function cloudMarkDirty(dirty) {
    if (dirty) storeSet("hagora-cloud-dirty", "1");
    else storeRemove("hagora-cloud-dirty");
  }
  function cloudStopListener() {
    if (cloudUnsubscribe) {
      try { cloudUnsubscribe(); } catch (e) {}
      cloudUnsubscribe = null;
    }
  }
  function cloudStartListener() {
    if (!cloudUser || !cloudDb || cloudUnsubscribe || cloudSyncSuppressed()) return;
    var uid = cloudUser.uid;
    cloudUnsubscribe = cloudDocRef().onSnapshot(function (snap) {
      if (!cloudUser || cloudUser.uid !== uid || cloudSyncSuppressed()) return;
      if (!snap || !snap.exists) return;
      var data = snap.data();
      var rev = clampInt(cloudRestore(data).rev, 0, 1000000000, 0);
      if (rev <= cloudKnownRev) return; // our own write / already applied
      cloudKnownRev = rev;
      var merged = cloudApply(data);
      if (!merged) return;
      cloudLastHash = cloudHash(merged);
      cloudLastHashNoRun = cloudHash(merged, true);
      cloudLastSyncAt = Date.now();
      storeSet("hagora-cloud-last-sync", String(cloudLastSyncAt));
      cloudSetStatus("cloudSynced",
        new Date(cloudLastSyncAt).toLocaleTimeString(LOCALES[LANG] || "ar-EG-u-nu-latn"));
      // Local-only progress merged in above still needs pushing.
      if (cloudHash(merged, !!runConflictPending) !==
          cloudHash(cloudRestore(data), !!runConflictPending)) {
        cloudScheduleSync();
      }
    }, function (err) {
      cloudWarn("listener", err);
      if (cloudUser) {
        cloudSetStatus(typeof navigator !== "undefined" && navigator.onLine === false
          ? "cloudOffline" : "cloudError");
      }
    });
  }
  // Every write is a transaction: read the current cloud doc, merge,
  // write back with rev+1. A stale device can never overwrite newer
  // progress from another device, however long it was offline.
  function cloudWrite(force) {
    if (!cloudConfigured() || !cloudUser || !cloudDb || cloudSyncSuppressed()) {
      return Promise.resolve(false);
    }
    if (cloudBusy && cloudSyncPromise) {
      return cloudSyncPromise.then(function () { return cloudWrite(force); });
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      cloudMarkDirty(true);
      cloudSetStatus("cloudOffline");
      return Promise.resolve(false);
    }
    var localData = cloudCollect();
    if (!force && cloudKnownRev >= 0 && !cloudLocalDirty(localData)) {
      return Promise.resolve(true);
    }
    var uid = cloudUser.uid;
    var ref = cloudDocRef();
    cloudBusy = true;
    cloudMarkDirty(true);
    cloudSyncPromise = cloudDb.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        var cloudData = snap && snap.exists ? snap.data() : null;
        var cloudRun = cloudRestore(cloudData || {}).run;
        var decision = hagoraRunConflict(localData.run, cloudRun,
                                         cloudDeviceId());
        var mergeOpts = {};
        if (decision === "prompt" && cloudRun &&
            runConflictDismissedAt() ===
              sanitizeRunData(cloudRun, { toolCap: 10 }).savedAt) {
          // Player already kept the local run: push it newer so it
          // wins on every device.
          var kept = sanitizeRunData(localData.run, { toolCap: 10 });
          if (kept && !kept.deleted) {
            kept.savedAt = Math.max(Date.now(),
              sanitizeRunData(cloudRun, { toolCap: 10 }).savedAt + 1);
            kept.deviceId = cloudDeviceId(); kept.v = 2;
            mergeOpts.runOverride = kept;
          }
        } else if (decision === "prompt") {
          // Undecided conflict: preserve the cloud run in the cloud
          // (local run stays on this device) until the player picks.
          mergeOpts.runOverride = cloudRun;
        }
        var merged = hagoraMergeProgress(localData, cloudData || {},
                                         undefined, mergeOpts);
        merged.rev = clampInt(cloudRestore(cloudData || {}).rev,
          0, 1000000000, 0) + 1;
        merged.updatedAt = Date.now();
        tx.set(ref, cloudSanitize(merged));
        return merged;
      });
    }).then(function (merged) {
      cloudApply(merged);
      if (cloudUser && cloudUser.uid === uid) {
        cloudKnownRev = merged.rev;
        cloudLastHash = cloudHash(merged);
        cloudLastHashNoRun = cloudHash(merged, true);
        cloudLastSyncAt = Date.now();
        storeSet("hagora-cloud-last-sync", String(cloudLastSyncAt));
        var stillDirty = cloudLocalDirty(cloudCollect());
        cloudMarkDirty(stillDirty);
        cloudSetStatus("cloudSynced",
          new Date(cloudLastSyncAt).toLocaleTimeString(LOCALES[LANG] || "ar-EG-u-nu-latn"));
        if (stillDirty) cloudScheduleSync();
      }
      return true;
    }).catch(function (err) {
      cloudWarn("write", err);
      cloudMarkDirty(true);
      if (cloudUser && cloudUser.uid === uid) {
        cloudSetStatus(typeof navigator !== "undefined" && navigator.onLine === false
          ? "cloudOffline" : "cloudError");
      }
      return false;
    }).then(function (result) {
      cloudBusy = false;
      cloudSyncPromise = null;
      return result;
    });
    return cloudSyncPromise;
  }
  function cloudScheduleSync() {
    if (!cloudConfigured() || !cloudUser || cloudSyncSuppressed()) return;
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(function () { cloudSyncTimer = null; cloudWrite(false); }, 1500);
  }
  function cloudInitialSync() {
    if (!cloudUser || !cloudDb || cloudSyncSuppressed()) return Promise.resolve(false);
    cloudSetStatus("cloudSyncing");
    return cloudWrite(true).then(function (ok) {
      cloudStartListener();
      return ok;
    });
  }
  function cloudSignIn() {
    if (!cloudEnabled()) return;
    if (!cloudConfigured()) { cloudSetStatus("cloudComingSoon"); return; }
    cloudExplicitSignIn = true;
    cloudSetStatus("cloudSyncing");
    cloudEnsureFirebase().then(function (firebase) {
      if (window.Android && typeof Android.googleSignIn === "function") {
        Android.googleSignIn();
        return null;
      }
      var provider = new firebase.auth.GoogleAuthProvider();
      return cloudAuth.signInWithPopup(provider).catch(function (err) {
        var code = err && err.code ? err.code : "";
        if (code === "auth/popup-blocked" ||
            code === "auth/operation-not-supported-in-this-environment" ||
            code === "auth/web-storage-unsupported") {
          storeSet("hagora-cloud-pending-signin", "1");
          return cloudAuth.signInWithRedirect(provider);
        }
        throw err;
      });
    }).catch(function (err) {
      cloudExplicitSignIn = false;
      storeRemove("hagora-cloud-pending-signin");
      cloudWarn("sign-in", err);
      var code = err && err.code ? err.code : "";
      cloudSetStatus(code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request"
        ? "cloudCancelled" : "cloudSignInError");
    });
  }
  // Native Android bridge callbacks (Credential Manager / One Tap in the app).
  window.__onGoogleIdToken = function (token) {
    if (!cloudEnabled()) return;
    if (!cloudConfigured() || !token) { cloudSetStatus("cloudComingSoon"); return; }
    cloudExplicitSignIn = true;
    cloudSetStatus("cloudSyncing");
    cloudEnsureFirebase().then(function (firebase) {
      var credential = firebase.auth.GoogleAuthProvider.credential(token);
      return cloudAuth.signInWithCredential(credential);
    }).catch(function (err) {
      cloudExplicitSignIn = false;
      cloudWarn("credential-sign-in", err);
      cloudSetStatus("cloudSignInError");
    });
  };
  window.__onGoogleSignInError = function (code) {
    if (!cloudEnabled()) return;
    cloudExplicitSignIn = false;
    cloudSetStatus(code === "cancelled" || code === "canceled" ? "cloudCancelled" : "cloudSignInError");
  };
  function cloudSignOut() {
    if (!cloudAuth) { cloudUser = null; refreshCloudUI(); return; }
    cloudWrite(false).then(function () {
      cloudStopListener();
      return cloudAuth.signOut();
    }).then(function () {
      cloudUser = null;
      cloudMergedForUid = "";
      cloudKnownRev = -1;
      cloudLastHash = "";
      storeRemove("hagora-cloud-signed-in");
      storeRemove("hagora-cloud-pending-signin");
      cloudSetStatus(null);
      refreshCloudUI();
    }).catch(function (err) { cloudWarn("sign-out", err); cloudSetStatus("cloudError"); });
  }
  function cloudDeleteAccount() {
    if (!cloudUser || !cloudDb || cloudDeleting) return;
    if (!window.confirm(t("cloudDeleteConfirm"))) return;
    var user = cloudUser;
    cloudDeleting = true;
    cloudStopListener();
    if (cloudSyncTimer) { clearTimeout(cloudSyncTimer); cloudSyncTimer = null; }
    // Suppress sync for this uid BEFORE deleting: if deleting the auth
    // user then fails (recent-login required), no later sync, listener
    // or reconnect can re-upload the just-deleted document. An explicit
    // sign-in clears the suppression.
    storeSet("hagora-cloud-deleted-uid", user.uid);
    cloudMarkDirty(false);
    cloudSetStatus("cloudSyncing");
    cloudDb.collection("leaderboard").doc(user.uid).delete()
      .catch(function () { return null; })
      .then(function () {
        return cloudDb.collection("players").doc(user.uid).delete();
      })
      .then(function () { return user.delete(); })
      .then(function () {
        cloudDeleting = false;
        cloudUser = null;
        cloudMergedForUid = "";
        cloudKnownRev = -1;
        cloudLastHash = "";
        storeRemove("hagora-cloud-deleted-uid");
        storeRemove("hagora-cloud-signed-in");
        cloudMarkDirty(false);
        cloudSetStatus("cloudDeleted");
        refreshCloudUI();
      })
      .catch(function (err) {
        cloudDeleting = false;
        cloudWarn("delete-account", err);
        var code = err && err.code ? err.code : "";
        cloudSetStatus(code === "auth/requires-recent-login" ? "cloudReauth" : "cloudError");
        refreshCloudUI();
      });
  }

  // ---- v7.0 leaderboard UI + cloud-run conflict ------------------------
  // Trial: no leaderboard submission and no cloud run (cloudEnabled()
  // is false); the leaderboard entry is hidden. Guests may view the
  // board (public read) but never submit. Name/photo are published
  // only after explicit opt-in; the email is never published.
  // Quota (Spark free tier): opening/switching a board tab costs at
  // most 50 row reads + 1 own-doc read + 1 count aggregation (cached
  // 60s per tab); submits happen only on improvement, >=60s apart,
  // 1 read + 1 write each. Cloud-run sync below is throttled to one
  // transactional write per 60s of play (plus pause/hide/finish), so
  // a full hour of play is at most ~60 writes + ~60 reads per device,
  // far inside Spark's 20k writes / 50k reads per day.
  var lbTab = "overall";
  var lbState = "idle"; // idle|loading|ready|empty|offline|unavailable
  var lbRows = [], lbOwn = null, lbOwnRank = null, lbCache = {};
  var lbSubmitTimer = null;
  var runConflictPending = null; // {cloudRun} awaiting the player's choice
  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;",
               '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function lbOptIn() {
    if (stats.lbOptIn === true || stats.lbOptIn === false) {
      return stats.lbOptIn;
    }
    if (cloudUser) {
      var stored = safeStoredJSON("hagora-lb-optin", null);
      if (stored && stored.uid === cloudUser.uid &&
          (stored.v === true || stored.v === false)) return stored.v;
    }
    return null;
  }
  function lbLastSubmitted() {
    var stored = safeStoredJSON("hagora-lb-submitted", null);
    if (!stored || !cloudUser || stored.uid !== cloudUser.uid) return null;
    var payload = sanitizeLeaderboardEntry(stored.payload);
    return payload ? { payload: payload,
      at: clampInt(stored.at, 0, 4102444800000, 0) } : null;
  }
  function lbBuildPayload() {
    var stageBest = {};
    LB_STAGE_KEYS.forEach(function (key) {
      var entry = stats.stageStats[key];
      if (entry && entry.best > 0) stageBest[key] = entry.best;
    });
    var maxLevel = 0;
    STAGE_IDS.forEach(function (id) {
      maxLevel = Math.max(maxLevel, stats.stageMax[id] || 0);
    });
    return hagoraLeaderboardPayload({
      name: (cloudUser && cloudUser.displayName) || t("lbPlayer"),
      photo: (cloudUser && cloudUser.photoURL) || "",
      best: Math.max(clampInt(best, 0, LB_SCORE_CAP, 0),
                     stats.bestScoreRun || 0),
      stageBest: stageBest, maxLevel: maxLevel, updatedAt: Date.now()
    });
  }
  function lbDocRef() {
    return cloudDb.collection("leaderboard").doc(cloudUser.uid);
  }
  // Submit only on improvement, throttled; failure (offline, rules not
  // yet published, ...) never blocks play and is retried on the next
  // run finish / board open / reconnect.
  function maybeSubmitLeaderboard() {
    if (!cloudEnabled() || !cloudUser || lbOptIn() !== true) {
      return Promise.resolve(false);
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return Promise.resolve(false);
    }
    var last = lbLastSubmitted();
    var next = lbBuildPayload();
    var decision = hagoraLeaderboardShouldSubmit({
      trial: TRIAL_ALL_UNLOCKED, signedIn: !!cloudUser,
      optedIn: lbOptIn(), prev: last ? last.payload : null, next: next,
      lastSubmitAt: last ? last.at : 0, now: Date.now()
    });
    if (decision === "throttled") {
      if (!lbSubmitTimer) {
        lbSubmitTimer = setTimeout(function () {
          lbSubmitTimer = null; maybeSubmitLeaderboard();
        }, LB_SUBMIT_THROTTLE_MS);
      }
      return Promise.resolve(false);
    }
    if (decision !== "submit") return Promise.resolve(false);
    var uid = cloudUser.uid;
    return cloudEnsureFirebase().then(function () {
      if (!cloudUser || cloudUser.uid !== uid || lbOptIn() !== true) {
        return false;
      }
      return lbDocRef().get().then(function (snap) {
        var existing = snap && snap.exists
          ? sanitizeLeaderboardEntry(snap.data()) : null;
        if (existing && !hagoraLeaderboardImproved(existing, next)) {
          storeSet("hagora-lb-submitted", JSON.stringify(
            { uid: uid, payload: existing, at: Date.now() }));
          return false;
        }
        var merged = hagoraLeaderboardMerge(existing, next);
        merged.updatedAt = Date.now();
        return lbDocRef().set(merged).then(function () {
          storeSet("hagora-lb-submitted", JSON.stringify(
            { uid: uid, payload: merged, at: Date.now() }));
          lbCache = {};
          if (!document.getElementById("leaderboard-screen")
                .classList.contains("hidden")) fetchLeaderboard();
          return true;
        });
      });
    }).catch(function (err) {
      cloudWarn("leaderboard-submit", err);
      return false;
    });
  }
  function lbDeleteEntry() {
    if (!cloudUser) return Promise.resolve(false);
    var uid = cloudUser.uid;
    storeRemove("hagora-lb-submitted");
    lbCache = {};
    return cloudEnsureFirebase().then(function () {
      return cloudDb.collection("leaderboard").doc(uid).delete();
    }).then(function () {
      if (storeGet("hagora-lb-pending-delete") === uid) {
        storeRemove("hagora-lb-pending-delete");
      }
      if (!document.getElementById("leaderboard-screen")
            .classList.contains("hidden")) fetchLeaderboard();
      return true;
    }).catch(function (err) {
      cloudWarn("leaderboard-delete", err);
      storeSet("hagora-lb-pending-delete", uid); // retried later
      return false;
    });
  }
  function lbRetryPendingDelete() {
    if (cloudUser && lbOptIn() === false &&
        storeGet("hagora-lb-pending-delete") === cloudUser.uid) {
      lbDeleteEntry();
    }
  }
  function setLeaderboardOptIn(value) {
    stats.lbOptIn = value;
    stats.lbOptInAt = Date.now();
    saveStats();
    if (cloudUser) {
      storeSet("hagora-lb-optin",
               JSON.stringify({ uid: cloudUser.uid, v: value }));
    }
    cloudScheduleSync(); // opt-in choice syncs inside stats
    refreshLeaderboardUI();
    if (value) maybeSubmitLeaderboard();
    else lbDeleteEntry();
  }
  function lbFieldForTab(tab) {
    return tab === "overall" ? "best" : "stageBest." + tab;
  }
  function fetchLeaderboard() {
    if (!cloudEnabled()) { lbState = "unavailable"; renderLeaderboard(); return; }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      lbState = "offline"; renderLeaderboard(); return;
    }
    var cached = lbCache[lbTab];
    if (cached && Date.now() - cached.at < 60000) {
      lbRows = cached.rows; lbOwn = cached.own;
      lbOwnRank = cached.ownRank; lbState = cached.state;
      renderLeaderboard(); return;
    }
    lbState = "loading"; renderLeaderboard();
    var tab = lbTab, field = lbFieldForTab(tab);
    var timeout = new Promise(function (_, reject) {
      setTimeout(function () { reject(new Error("lb-timeout")); }, 12000);
    });
    var work = cloudEnsureFirebase().then(function () {
      var col = cloudDb.collection("leaderboard");
      var topP = col.orderBy(field, "desc").limit(50).get();
      var ownP = cloudUser ? lbDocRef().get()
        : Promise.resolve(null);
      return Promise.all([topP, ownP]).then(function (res) {
        var rows = [];
        res[0].forEach(function (doc) {
          var e = sanitizeLeaderboardEntry(doc.data());
          if (e) { e.uid = doc.id; rows.push(e); }
        });
        var own = null;
        if (res[1] && res[1].exists) {
          own = sanitizeLeaderboardEntry(res[1].data());
          if (own) own.uid = cloudUser.uid;
        }
        var view = hagoraLeaderboardView(rows,
          cloudUser ? cloudUser.uid : "", tab);
        var ownScore = own ? leaderboardScoreOf(own, tab) : 0;
        if (!own || ownScore <= 0) {
          return { rows: rows, own: own, ownRank: null };
        }
        if (view.ownInTop) {
          return { rows: rows, own: own, ownRank: view.own.rank };
        }
        // Own rank outside the top 50: one count aggregation over the
        // score field (fallback: a bounded >score query) instead of
        // reading the whole board.
        var countP;
        try {
          countP = col.where(field, ">", ownScore).count().get()
            .then(function (snap) { return snap.data().count; });
        } catch (e) { countP = Promise.reject(e); }
        return countP.catch(function () {
          return col.where(field, ">", ownScore).limit(501).get()
            .then(function (snap) {
              return snap.size > 500 ? null : snap.size;
            });
        }).then(function (above) {
          return { rows: rows, own: own,
                   ownRank: above === null ? null : above + 1 };
        });
      });
    });
    Promise.race([work, timeout]).then(function (res) {
      if (tab !== lbTab) return;
      lbRows = res.rows; lbOwn = res.own; lbOwnRank = res.ownRank;
      lbState = res.rows.length ? "ready" : "empty";
      lbCache[tab] = { at: Date.now(), rows: lbRows, own: lbOwn,
                       ownRank: lbOwnRank, state: lbState };
      renderLeaderboard();
    }).catch(function (err) {
      cloudWarn("leaderboard-fetch", err);
      if (tab !== lbTab) return;
      lbState = (typeof navigator !== "undefined" &&
                 navigator.onLine === false) ? "offline" : "unavailable";
      renderLeaderboard();
    });
  }
  function lbRowHtml(entry, stageKey) {
    var own = cloudUser && entry.uid === cloudUser.uid;
    var medal = entry.rank === 1 ? uiIcon("medal_gold")
      : entry.rank === 2 ? uiIcon("medal_silver")
      : entry.rank === 3 ? uiIcon("medal_bronze")
      : (typeof entry.rank === "number" ? fmtNum(entry.rank) : "—");
    var initial = escHtml((entry.name || "?").charAt(0));
    var avatar = '<span class="lb-avatar">' + initial +
      (entry.photo ? '<img src="' + escHtml(entry.photo) +
        '" alt="" referrerpolicy="no-referrer" ' +
        'onerror="this.style.display=\'none\'">' : "") + "</span>";
    var meta = stageKey === "overall"
      ? t("lbBiggestLevel")(entry.maxLevel)
      : stageName(stageKey === "garden" ? "" : stageKey);
    return '<div class="lb-row' + (own ? " own" : "") + '">' +
      '<span class="lb-rank">' + medal + "</span>" + avatar +
      '<span class="lb-info"><span class="lb-name">' +
      escHtml(entry.name) + (own ? " (" + t("lbYou") + ")" : "") +
      '</span><br><span class="lb-meta">' + escHtml(meta) +
      '</span></span><span class="lb-score">' +
      fmtNum(entry.score) + "</span></div>";
  }
  function renderLeaderboard() {
    var screen = document.getElementById("leaderboard-screen");
    if (!screen) return;
    setIconText("lb-title", "leaderboard", t("lbTitle"));
    setText("lb-sub", t("lbSub"));
    setText("close-leaderboard", t("done"));
    var tabs = [{ key: "overall", label: t("lbOverall") }]
      .concat(STAGE_IDS.map(function (id) {
        return { key: stageStatsKey(id), label: stageName(id) };
      }));
    document.getElementById("lb-tabs").innerHTML = tabs.map(function (tab) {
      return '<button type="button" role="tab" class="lb-tab' +
        (lbTab === tab.key ? " active" : "") + '" data-lb-tab="' +
        tab.key + '">' +
        (tab.key === "overall" ? uiIcon("trophy") : "") +
        escHtml(tab.label.trim()) + "</button>";
    }).join("");
    document.querySelectorAll("[data-lb-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        lbTab = btn.getAttribute("data-lb-tab");
        fetchLeaderboard();
      });
    });
    // Join/leave card: explicit opt-in before any name/photo is sent.
    var actions = document.getElementById("lb-actions");
    var optIn = lbOptIn();
    if (!cloudEnabled()) {
      actions.innerHTML = "";
    } else if (!cloudUser) {
      actions.innerHTML = '<div class="lb-state">' +
        escHtml(t("lbGuestNote")) + "</div>";
    } else if (optIn === null) {
      actions.innerHTML = '<div class="lb-card">' +
        '<div class="lb-card-title">' + escHtml(t("lbJoinTitle")) +
        '</div><div class="lb-card-text">' + escHtml(t("lbJoinText")) +
        '</div><div class="lb-card-actions">' +
        '<button type="button" class="lb-join-btn" id="lb-join-yes">' +
        escHtml(t("lbJoin")) + '</button>' +
        '<button type="button" class="lb-plain-btn" id="lb-join-no">' +
        escHtml(t("lbNotNow")) + "</button></div></div>";
    } else if (optIn === true) {
      actions.innerHTML = '<div class="lb-card-actions" style="margin-top:0">' +
        '<span class="lb-own-note" style="flex:1;align-self:center">' +
        escHtml(t("lbJoinedNote")) + "</span>" +
        '<button type="button" class="lb-leave-btn" id="lb-leave" ' +
        'style="flex:none;padding:0 18px">' + escHtml(t("lbLeave")) +
        "</button></div>";
    } else {
      actions.innerHTML = '<div class="lb-card-actions" style="margin-top:0">' +
        '<button type="button" class="lb-join-btn" id="lb-join-yes">' +
        escHtml(t("lbJoinTitle")) + " — " + escHtml(t("lbJoin")) +
        "</button></div>";
    }
    var joinYes = document.getElementById("lb-join-yes");
    if (joinYes) joinYes.addEventListener("click", function () {
      setLeaderboardOptIn(true);
      setTimeout(fetchLeaderboard, 800);
    });
    var joinNo = document.getElementById("lb-join-no");
    if (joinNo) joinNo.addEventListener("click", function () {
      setLeaderboardOptIn(false);
    });
    var leave = document.getElementById("lb-leave");
    if (leave) leave.addEventListener("click", function () {
      setLeaderboardOptIn(false);
      setTimeout(fetchLeaderboard, 800);
    });
    var list = document.getElementById("lb-list");
    if (lbState === "loading") {
      list.innerHTML = '<div class="lb-state">' + uiIcon("hourglass") +
        escHtml(t("lbLoading").trim()) + "</div>";
    } else if (lbState === "offline") {
      list.innerHTML = '<div class="lb-state">' +
        escHtml(t("lbOffline")) + "</div>";
    } else if (lbState === "unavailable") {
      list.innerHTML = '<div class="lb-state">' +
        escHtml(t("lbUnavailable")) + "</div>";
    } else if (lbState === "empty") {
      list.innerHTML = '<div class="lb-state">' + uiIcon("star") +
        escHtml(t("lbEmpty").trim()) + "</div>";
    } else if (lbState === "ready") {
      var view = hagoraLeaderboardView(lbRows,
        cloudUser ? cloudUser.uid : "", lbTab);
      var html = view.top.map(function (e) {
        return lbRowHtml(e, lbTab);
      }).join("");
      if (cloudUser && lbOwn && !view.ownInTop &&
          leaderboardScoreOf(lbOwn, lbTab) > 0) {
        var ownRow = sanitizeLeaderboardEntry(lbOwn);
        ownRow.uid = lbOwn.uid;
        ownRow.score = leaderboardScoreOf(lbOwn, lbTab);
        ownRow.rank = lbOwnRank || "—";
        html += lbRowHtml(ownRow, lbTab);
      }
      list.innerHTML = html;
    } else {
      list.innerHTML = "";
    }
    setText("lb-own-note", cloudUser && lbOwnRank
      ? t("lbYourRank")(lbOwnRank) : "");
    // Opt-in modal + conflict screen text follow the language too.
    setIconText("lb-optin-title", "leaderboard", t("lbTitle"));
    setText("lb-optin-card-title", t("lbJoinTitle"));
    setText("lb-optin-text", t("lbJoinText"));
    setText("lb-optin-yes", t("lbJoin"));
    setText("lb-optin-no", t("lbNotNow"));
    setIconText("run-conflict-title", "cloud", t("runConflictTitle"));
    setText("run-conflict-text", t("runConflictText"));
    setText("run-conflict-use-cloud", t("runConflictUseCloud"));
    setText("run-conflict-keep-local", t("runConflictKeepLocal"));
    refreshLeaderboardSetting();
  }
  function refreshLeaderboardSetting() {
    var row = document.getElementById("lb-setting-row");
    if (!row) return;
    row.hidden = !cloudEnabled() || !cloudUser;
    setIconText("lb-setting-label", "leaderboard", t("lbSetting"));
    setText("lb-setting-btn",
            lbOptIn() === true ? t("lbLeave") : t("lbJoin"));
  }
  function refreshLeaderboardUI() { renderLeaderboard(); }
  function openLeaderboard() {
    if (!cloudEnabled()) return; // trial: hidden/disabled cleanly
    document.getElementById("leaderboard-screen")
      .classList.remove("hidden");
    renderLeaderboard();
    lbRetryPendingDelete();
    maybeSubmitLeaderboard();
    fetchLeaderboard();
  }
  // ---- cloud-run conflict prompt ---------------------------------------
  function runConflictDismissedAt() {
    return clampInt(+(storeGet("hagora-run-conflict-dismissed") || 0),
                    0, 4102444800000, 0);
  }
  function maybeShowRunConflict() {
    if (!runConflictPending) return;
    if (playing && !over) return; // never interrupt a live run
    if (overlay.classList.contains("show")) return; // after game over
    var cloudRun = runConflictPending.cloudRun;
    var localRun = sanitizeRunData(safeStoredJSON("suika-run", null),
                                   { toolCap: 10 });
    if (!localRun || localRun.deleted) { runConflictPending = null; return; }
    renderLeaderboard(); // refreshes conflict strings for the language
    document.getElementById("run-conflict-cloud").innerHTML =
      uiIcon("cloud") + escText(
        t("runConflictCloud")(cloudRun.score, stageName(cloudRun.theme)).trim());
    document.getElementById("run-conflict-local").innerHTML =
      uiIcon("tilt") + escText(
        t("runConflictLocal")(localRun.score, stageName(localRun.theme)).trim());
    document.getElementById("run-conflict-screen")
      .classList.remove("hidden");
  }
  function resolveRunConflict(useCloud) {
    if (!runConflictPending) return;
    var cloudRun = runConflictPending.cloudRun;
    runConflictPending = null;
    document.getElementById("run-conflict-screen")
      .classList.add("hidden");
    if (useCloud) {
      storeSet("suika-run", JSON.stringify(cloudRun));
    } else {
      // Keep local: remember this cloud savedAt (never re-prompt for
      // it) and push the local run with a newer savedAt so it wins.
      storeSet("hagora-run-conflict-dismissed", String(cloudRun.savedAt));
      var localRun = sanitizeRunData(safeStoredJSON("suika-run", null),
                                     { toolCap: 10 });
      if (localRun && !localRun.deleted) {
        localRun.savedAt = Math.max(Date.now(), cloudRun.savedAt + 1);
        localRun.deviceId = cloudDeviceId();
        localRun.v = 2;
        storeSet("suika-run", JSON.stringify(localRun));
      }
      // Force: cloudHash ignores run.savedAt, so a non-forced write
      // could dirty-check no-op and never push the kept local run.
      cloudWrite(true);
    }
    refreshStartScreen();
  }
  function initLeaderboard() {
    var btn = document.getElementById("leaderboard-btn");
    if (btn) {
      btn.hidden = !cloudEnabled(); // trial: no leaderboard entry
      btn.addEventListener("click", openLeaderboard);
    }
    var close = document.getElementById("close-leaderboard");
    if (close) close.addEventListener("click", function () {
      document.getElementById("leaderboard-screen")
        .classList.add("hidden");
    });
    var yes = document.getElementById("lb-optin-yes");
    if (yes) yes.addEventListener("click", function () {
      document.getElementById("lb-optin-screen").classList.add("hidden");
      setLeaderboardOptIn(true);
    });
    var no = document.getElementById("lb-optin-no");
    if (no) no.addEventListener("click", function () {
      document.getElementById("lb-optin-screen").classList.add("hidden");
      setLeaderboardOptIn(false);
    });
    var useCloud = document.getElementById("run-conflict-use-cloud");
    if (useCloud) useCloud.addEventListener("click", function () {
      resolveRunConflict(true);
    });
    var keepLocal = document.getElementById("run-conflict-keep-local");
    if (keepLocal) keepLocal.addEventListener("click", function () {
      resolveRunConflict(false);
    });
    var settingBtn = document.getElementById("lb-setting-btn");
    if (settingBtn) settingBtn.addEventListener("click", function () {
      setLeaderboardOptIn(lbOptIn() !== true);
    });
    renderLeaderboard();
  }
  window.__hagoraOpenLeaderboard = openLeaderboard;
  window.__hagoraMaybeShowRunConflict = maybeShowRunConflict;
  window.__hagoraCloudSyncNow = function () { cloudWrite(false); };
  window.__hagoraOnRunFinished = function () {
    if (friendMode) return; // isolated: no cloud run, no leaderboard
    cloudWrite(false); // push the finished run's tombstone + progress
    if (!cloudEnabled() || !cloudUser) return;
    if (lbOptIn() === null) {
      // First finished run while signed in: ask before publishing.
      renderLeaderboard();
      document.getElementById("lb-optin-screen")
        .classList.remove("hidden");
    } else {
      maybeSubmitLeaderboard();
    }
  };

  function initCloudSave() {
    initLeaderboard();
    refreshCloudUI();
    if (!cloudEnabled()) return; // trial build: no account UI, no sync
    ["start", "settings"].forEach(function (where) {
      var btn = document.getElementById("cloud-signin-" + where);
      if (btn) btn.addEventListener("click", cloudSignIn);
    });
    var signout = document.getElementById("cloud-signout");
    var del = document.getElementById("cloud-delete");
    if (signout) signout.addEventListener("click", cloudSignOut);
    if (del) del.addEventListener("click", cloudDeleteAccount);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cloudWrite(false);
    });
    window.addEventListener("beforeunload", function () {
      // An async transaction cannot finish during unload; just mark
      // dirty so the next launch/reconnect syncs (transactionally).
      if (cloudUser && cloudLocalDirty(cloudCollect())) cloudMarkDirty(true);
    });
    window.addEventListener("online", function () {
      if (cloudUser) { cloudWrite(false); lbRetryPendingDelete();
        maybeSubmitLeaderboard(); } // transactional merge, never a force-overwrite
      else if (storeGet("hagora-cloud-signed-in") === "1" && cloudConfigured()) {
        cloudEnsureFirebase().catch(function (err) { cloudWarn("online-init", err); });
      }
    });
    // Periodic cloud save: at most one transactional write per
    // 60s while playing (only when something changed), plus
    // pause/hide/finish/exit syncs. ~60 writes/hour of play max,
    // far inside the Spark free quota (see leaderboard note).
    setInterval(function () {
      if (!cloudUser || cloudSyncSuppressed()) return;
      if (cloudLocalDirty(cloudCollect())) cloudScheduleSync();
    }, 60000);
    if (cloudConfigured() &&
        (storeGet("hagora-cloud-signed-in") === "1" ||
         storeGet("hagora-cloud-pending-signin") === "1")) {
      cloudEnsureFirebase().catch(function (err) {
        cloudWarn("init", err);
        cloudSetStatus(typeof navigator !== "undefined" && navigator.onLine === false
          ? "cloudOffline" : "cloudError");
      });
    }
  }
  initCloudSave();


  // ---- v7.1 friends challenge UI + daily reminder ---------------------
  // Trial: the challenge works fully (all stages already unlocked;
  // no sign-in, so no name is ever included) and the reminder works
  // the same as main with its own storage/app. Leaderboard and cloud
  // stay hidden in trial exactly as before.
  var friendSelectedStage = null, friendSelectedTarget = 1000;
  var friendPendingChallenge = null, friendMsg = "", friendMsgGood = false;
  var openDailyPending = false;
  function friendRandomSeed() {
    var seed = 0;
    try {
      var buf = new Uint32Array(1);
      (window.crypto || crypto).getRandomValues(buf);
      seed = buf[0] >>> 0;
    } catch (e) {
      seed = Math.floor(Math.random() * 4294967296) >>> 0;
    }
    return seed || 2654435769;
  }
  function friendConsentName() {
    var box = document.getElementById("friend-consent");
    if (!box || !box.checked) return "";
    if (!cloudUser || !cloudUser.displayName) return "";
    return hagoraFriendSanitizeName(cloudUser.displayName);
  }
  function friendShareText(ch) {
    var name = friendConsentName();
    var lines = [t("friendShareLine")(stageName(ch.stageId), ch.target)];
    if (name) lines.push(t("friendFromLine")(name));
    lines.push(hagoraFriendLink(ch, name));
    lines.push(t("friendCodeLine")(hagoraFriendEncode(ch)));
    return lines.join("\n");
  }
  function friendChallengeForShare() {
    var target = friendCreator ? score
      : (score >= 1 ? score : friendTarget);
    if (!target || target < 1) return null;
    return { stageId: friendStageId, seed: friendSeed,
             target: Math.min(target, FRIEND_TARGET_MAX) };
  }
  function shareFriendChallenge(ch, btn) {
    if (!ch) return;
    shareTextOnly(t("title") + "\n" + friendShareText(ch), btn);
  }
  function renderFriendScreen() {
    var screen = document.getElementById("friend-screen");
    if (!screen) return;
    if (friendSelectedStage === null ||
        STAGE_IDS.indexOf(friendSelectedStage) < 0) {
      friendSelectedStage = currentTheme;
    }
    setIconText("friend-title", "friend", t("friendTitle"));
    setText("friend-sub", t("friendSub"));
    setText("friend-create-title", t("friendCreateTitle"));
    setIconText("friend-play-set", "play", t("friendPlaySet"));
    setText("friend-preset-label", t("friendPresetLabel"));
    setIconText("friend-share-ready", "share", t("friendShareReady"));
    setText("friend-paste-title", t("friendPasteTitle"));
    setText("friend-paste-btn", t("friendPasteBtn"));
    setText("close-friend", t("back"));
    document.getElementById("friend-paste").placeholder =
      t("friendPastePlaceholder");
    var stages = document.getElementById("friend-stages");
    stages.innerHTML = STAGE_IDS.map(function (id, idx) {
      var unlocked = TRIAL_ALL_UNLOCKED || stageUnlocked(idx);
      return '<button type="button" class="friend-chip' +
        (friendSelectedStage === id ? " active" : "") +
        (unlocked ? "" : " locked") + '" data-friend-stage="' + id + '"' +
        (unlocked ? "" : " disabled") + ">" +
        (unlocked ? "" : uiIcon("lock")) +
        escHtml(stageName(id)) + "</button>";
    }).join("");
    stages.querySelectorAll("[data-friend-stage]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        friendSelectedStage = btn.getAttribute("data-friend-stage");
        renderFriendScreen();
      });
    });
    var targets = document.getElementById("friend-targets");
    targets.innerHTML = [500, 1000, 1500, 2000, 3000].map(function (n) {
      return '<button type="button" class="friend-chip' +
        (friendSelectedTarget === n ? " active" : "") +
        '" data-friend-target="' + n + '">' + fmtNum(n) + "</button>";
    }).join("");
    targets.querySelectorAll("[data-friend-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        friendSelectedTarget =
          parseInt(btn.getAttribute("data-friend-target"), 10) || 1000;
        renderFriendScreen();
      });
    });
    var signedName = cloudUser && cloudUser.displayName
      ? hagoraFriendSanitizeName(cloudUser.displayName) : "";
    var consentRow = document.getElementById("friend-consent-row");
    consentRow.hidden = !signedName;
    if (signedName) {
      setText("friend-consent-text", t("friendConsent")(signedName));
    }
    setText("friend-name-note", signedName
      ? t("friendNameNoteSigned") : t("friendNameNoteGuest"));
    var saved = loadFriendRun();
    var contCard = document.getElementById("friend-continue-card");
    contCard.hidden = !saved;
    if (saved) {
      setText("friend-continue-title", t("friendContinueTitle"));
      setIconText("friend-continue", "continue", t("friendContinue")(saved.score));
    }
    var intro = document.getElementById("friend-intro");
    if (friendPendingChallenge) {
      var p = friendPendingChallenge;
      intro.hidden = false;
      setText("friend-intro-title", p.name
        ? t("friendFrom")(p.name) : t("friendIntroTitle"));
      var idx = STAGE_IDS.indexOf(p.stageId);
      var locked = !TRIAL_ALL_UNLOCKED && !stageUnlocked(idx);
      setText("friend-intro-text",
        t("friendIntroText")(stageName(p.stageId), p.target) +
        (locked ? " " + t("friendLockedNote") : ""));
      setIconText("friend-accept", "play", t("friendStart"));
    } else {
      intro.hidden = true;
    }
    var msg = document.getElementById("friend-msg");
    msg.textContent = friendMsg;
    msg.classList.toggle("good", friendMsgGood);
  }
  function openFriendScreen() {
    renderFriendScreen();
    document.getElementById("friend-screen").classList.remove("hidden");
  }
  function startFriendChallenge(ch, creator) {
    if (!friendMode) friendPrevTheme = currentTheme;
    friendMode = true;
    dailyMode = false;
    cancelDailyEnd();
    friendSeed = ch.seed >>> 0;
    friendIndex = 0;
    friendTarget = creator ? 0 : ch.target;
    friendStageId = ch.stageId;
    friendName = hagoraFriendSanitizeName(ch.name || "");
    friendCreator = !!creator;
    friendPendingChallenge = null;
    friendMsg = ""; friendMsgGood = false;
    applyTheme(ch.stageId, { transient: true });
    ensureAudio();
    document.getElementById("friend-screen").classList.add("hidden");
    startScreen.classList.add("hidden");
    overlay.classList.remove("show");
    playing = true;
    paused = false;
    showGameUI(true);
    start();
    updateScoreLabel();
    saveRun(); // survives pause/hide from the first moment
    popups.push({ x: W / 2, y: 200, life: 2.4, text: creator
      ? t("friendHudCreator").trim()
      : t("friendIntroText")(stageName(ch.stageId), ch.target) });
    applyMusic();
    refreshStartScreen();
  }
  function restoreFriendRun() {
    var run = loadFriendRun();
    if (!run) return;
    if (!friendMode) friendPrevTheme = currentTheme;
    friendMode = true;
    dailyMode = false;
    cancelDailyEnd();
    friendSeed = run.friendSeed;
    friendIndex = run.friendIndex;
    friendTarget = run.friendTarget;
    friendStageId = run.friendStageId || run.theme;
    friendName = run.friendName || "";
    friendCreator = !!run.friendCreator;
    applyTheme(run.theme, { transient: true });
    ensureAudio();
    document.getElementById("friend-screen").classList.add("hidden");
    startScreen.classList.add("hidden");
    playing = true;
    paused = false;
    showGameUI(true);
    start(true);
    score = run.score;
    current = run.current; next = run.next;
    bestAtRunStart = run.bestAtRunStart;
    nextMilestone = run.nextMilestone;
    dangerTimer = run.dangerTimer;
    aimX = run.aimX;
    maxLevelReached = run.maxLevel;
    runBestCombo = run.runBestCombo || 0;
    runCoins = 0; comboCoinMask = 0;
    runEarnedTools = { hammer: 0, bomb: 0, swap: 1, shake: 0, shrink: 0 };
    tools = sanitizeToolsData(run.tools, toolRunCap());
    balls = run.balls.map(function (sb) {
      var b = makeBall(sb.level, sb.x, Math.min(sb.y, H - sb.r));
      b.r = sb.r; b.vx = sb.vx; b.vy = sb.vy; b.age = sb.age;
      b.lastTouched = nowSec;
      if (b.level > maxLevelReached) maxLevelReached = b.level;
      return b;
    });
    updateScoreLabel();
    refreshTools();
    renderEvolution();
    updateBar();
    applyMusic();
  }
  function renderFriendEndOverlay() {
    if (!lastEndState || lastEndState.type !== "friend") return;
    var result = lastEndState.result;
    document.querySelector("#overlay .big").innerHTML =
      (result === "win" ? uiIcon("trophy") : "") + "<span>" + escText(
      (result === "win" ? t("friendWin")
      : result === "tie" ? t("friendTie")
      : result === "creator" ? t("friendTitle") : t("friendLose")).trim()) +
      "</span>";
    document.getElementById("new-record").classList.add("hidden");
    document.getElementById("overlay-text").textContent =
      result === "creator"
        ? t("friendCreatorDone")(lastEndState.score)
        : t("friendResultText")(lastEndState.score, lastEndState.target);
    setIconText("again", "refresh", t("friendRetry"));
    setIconText("friend-share-btn", "share", result === "creator"
      ? t("friendShareBtn") : t("friendShareBackBtn"));
  }
  function endFriendChallenge() {
    if (over || !playing || !friendMode) return;
    over = true;
    var result = hagoraFriendResult(score, friendCreator ? 0 : friendTarget);
    clearFriendRun();
    balls.forEach(function (b) { if ((b.y - b.r) < LINE_Y) b.dead = true; });
    if (result === "win" || result === "creator") {
      yaaySound(); vibrate([80, 50, 80, 50, 140]);
      for (var cp = 0; cp < 70; cp++) {
        var ang = Math.random() * Math.PI * 2, sp = 110 + Math.random() * 300;
        particles.push({ x: W / 2, y: 260, vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 170, life: 1.4,
          color: ["#ffd43b", "#ff5d8f", "#4dabf7", "#51cf66"][cp % 4] });
      }
    } else {
      gameOverSound(); vibrate([120, 60, 120]);
    }
    lastEndState = { type: "friend", result: result, score: score,
      target: friendTarget, best: best, maxLevel: maxLevelReached,
      combo: runBestCombo, coins: 0, stage: currentTheme };
    renderFriendEndOverlay();
    overlay.classList.add("show");
    applyMusic();
    refreshStartScreen();
  }
  function acceptFriendInput(input, fromLink) {
    var ch = hagoraFriendParse(input);
    if (!ch) {
      if (hagoraFriendLinkAttempted(input)) {
        friendMsg = t("friendInvalid");
        friendMsgGood = false;
        if (!playing || over) openFriendScreen();
        else renderFriendScreen();
      }
      return false;
    }
    friendPendingChallenge = ch;
    friendMsg = ""; friendMsgGood = false;
    if (playing && !over) {
      // Never interrupt a live run: queued until the start screen.
      popups.push({ x: W / 2, y: 200, text: t("friendQueued"), life: 2.4 });
      return true;
    }
    openFriendScreen();
    return true;
  }
  // Native deep link (Android intent) + web/PWA link on load.
  window.__onChallengeLink = function (url) {
    acceptFriendInput(String(url || ""), true);
  };
  window.__onOpenDaily = function () {
    if (playing && !over) { openDailyPending = true; return; }
    refreshDailyScreen();
    document.getElementById("daily-screen").classList.remove("hidden");
  };
  function initFriendChallenge() {
    var btn = document.getElementById("friend-btn");
    if (btn) btn.addEventListener("click", openFriendScreen);
    document.getElementById("close-friend").addEventListener("click",
      function () {
        document.getElementById("friend-screen").classList.add("hidden");
        friendMsg = ""; friendMsgGood = false;
        refreshStartScreen();
      });
    document.getElementById("friend-play-set").addEventListener("click",
      function () {
        startFriendChallenge({ stageId: friendSelectedStage,
          seed: friendRandomSeed(), target: 0, name: "" }, true);
      });
    document.getElementById("friend-share-ready").addEventListener("click",
      function () {
        shareFriendChallenge({ stageId: friendSelectedStage,
          seed: friendRandomSeed(), target: friendSelectedTarget },
          document.getElementById("friend-share-ready"));
      });
    document.getElementById("friend-accept").addEventListener("click",
      function () {
        if (friendPendingChallenge) {
          startFriendChallenge(friendPendingChallenge, false);
        }
      });
    document.getElementById("friend-continue").addEventListener("click",
      restoreFriendRun);
    function pasteOpen() {
      var input = document.getElementById("friend-paste").value;
      if (!acceptFriendInput(input, false)) {
        friendMsg = t("friendInvalid");
        friendMsgGood = false;
        renderFriendScreen();
      }
    }
    document.getElementById("friend-paste-btn").addEventListener("click",
      pasteOpen);
    document.getElementById("friend-share-btn").addEventListener("click",
      function () {
        var shareBtn = document.getElementById("friend-share-btn");
        if (friendMode && over) {
          shareFriendChallenge(friendChallengeForShare(), shareBtn);
        } else {
          // Create after a normal/daily run: open the create screen.
          friendSelectedStage = currentTheme;
          exitToStart();
          openFriendScreen();
        }
      });
    renderFriendScreen();
    try {
      if (window.location && hagoraFriendLinkAttempted(window.location.href)) {
        acceptFriendInput(window.location.href, true);
      } else if (window.location &&
                 /[?&#]daily=1(?:&|$)/.test(window.location.href)) {
        // daily-reminder tap target for web/PWA (prepared push payload)
        pendingDailyOpen = true;
      }
    } catch (e) {}
  }

  // ---- daily reminder settings (ON by default v7.5, never nags) ----
  var notifyStatusKey = null, notifyWebTimer = null;
  function dailyDoneDate() {
    var db = sanitizeDailyBestData(safeStoredJSON("suika-daily-best", null));
    return db && db.won ? db.date : "";
  }
  function notifyHourText(hour) {
    return String(hour).padStart(2, "0") + ":00";
  }
  function syncDailyReminder() {
    if (window.Android && Android.setDailyReminder) {
      try {
        var state = Android.setDailyReminder(!!settings.notifyDaily,
          settings.notifyHour, LANG, dailyDoneDate());
        // Native asks POST_NOTIFICATIONS only once (first entry after
        // the update); a denial is shown honestly in Settings and
        // never re-prompted.
        if (state === "permission_needed") notifyStatusKey = "denied";
        else if (state === "scheduled") notifyStatusKey = null;
        return state;
      } catch (e) { return ""; }
    }
    scheduleWebReminder();
    return "";
  }
  function scheduleWebReminder() {
    if (notifyWebTimer) { clearTimeout(notifyWebTimer); notifyWebTimer = null; }
    if (!settings.notifyDaily || typeof Notification === "undefined" ||
        Notification.permission !== "granted") return;
    var at = hagoraNotifyNextFire(Date.now(), true, settings.notifyHour,
                                  dailyDoneDate());
    if (!at) return;
    var delay = Math.min(at - Date.now(), 2147483647);
    notifyWebTimer = setTimeout(function () {
      notifyWebTimer = null;
      // Fire-time check: skip when today's daily is already done.
      if (dailyDoneDate() !== localDateStr()) {
        var title = t("title");
        var body = t("notifyBody");
        try {
          if (navigator.serviceWorker &&
              navigator.serviceWorker.getRegistration) {
            navigator.serviceWorker.getRegistration().then(function (reg) {
              if (reg && reg.showNotification) {
                reg.showNotification(title, { body: body });
              } else { new Notification(title, { body: body }); }
            }).catch(function () {});
          } else {
            new Notification(title, { body: body });
          }
        } catch (e) {}
      }
      scheduleWebReminder();
    }, delay);
  }
  function refreshNotifyUI() {
    var box = document.getElementById("set-notify");
    var hourSel = document.getElementById("set-notify-hour");
    if (!box || !hourSel) return;
    if (!hourSel.options.length) {
      for (var h = 0; h < 24; h++) {
        var opt = document.createElement("option");
        opt.value = String(h);
        opt.textContent = notifyHourText(h);
        hourSel.appendChild(opt);
      }
    }
    box.checked = !!settings.notifyDaily;
    hourSel.value = String(settings.notifyHour);
    setIconText("set-notify-label", "bell", t("notifyTitle"));
    setText("set-notify-hour-label", t("notifyHourLabel"));
    var native = !!(window.Android && Android.setDailyReminder);
    var note = native ? t("notifyNoteNative") : t("notifyNoteWeb");
    if (settings.notifyDaily) {
      // Honest state: never claim "on" when permission is missing.
      var denied = notifyStatusKey === "denied" ||
        (!native && typeof Notification !== "undefined" &&
         Notification.permission === "denied");
      var unsupported = notifyStatusKey === "unsupported" ||
        (!native && typeof Notification === "undefined");
      var webWaiting = !native && !denied && !unsupported &&
        Notification.permission !== "granted";
      if (denied) note = t("notifyDenied");
      else if (unsupported) note = t("notifyUnsupported");
      else if (webWaiting) note = t("notifyNoteWeb");
      else {
        note = t("notifyOn")(notifyHourText(settings.notifyHour)) +
          " " + note;
      }
    }
    setText("notify-note", note);
  }
  window.__onNotifyPermission = function (granted) {
    notifyStatusKey = granted ? null : "denied";
    if (granted) syncDailyReminder();
    refreshNotifyUI();
  };
  function initDailyReminder() {
    var box = document.getElementById("set-notify");
    var hourSel = document.getElementById("set-notify-hour");
    if (!box || !hourSel) return;
    refreshNotifyUI();
    function onChange() {
      // Any explicit touch of the reminder controls is a choice that
      // sticks (explicit OFF stays off across updates/cloud merges).
      settings.notifyChoiceMade = true;
      settings.notifyDaily = box.checked;
      settings.notifyHour = clampInt(parseInt(hourSel.value, 10), 0, 23, 17);
      saveSettings();
      notifyStatusKey = null;
      var state = syncDailyReminder();
      if (settings.notifyDaily && state === "permission_needed") {
        notifyStatusKey = "denied";
      }
      if (settings.notifyDaily &&
          !(window.Android && Android.setDailyReminder)) {
        if (typeof Notification === "undefined") {
          notifyStatusKey = "unsupported";
        } else if (Notification.permission === "denied") {
          notifyStatusKey = "denied";
        } else if (Notification.permission === "default" &&
                   Notification.requestPermission) {
          Notification.requestPermission().then(function (perm) {
            notifyStatusKey = perm === "granted" ? null : "denied";
            scheduleWebReminder();
            refreshNotifyUI();
          }).catch(function () {});
        }
      }
      refreshNotifyUI();
    }
    box.addEventListener("change", onChange);
    hourSel.addEventListener("change", onChange);
    syncDailyReminder(); // re-assert native schedule on every entry
    refreshNotifyUI();
  }
  initFriendChallenge();
  initDailyReminder();

  function applyLanguage() {
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === "ar" ? "rtl" : "ltr";
    document.title = { ar: "العب عالم هجورة — لعبة دمج مجانية للأطفال",
      en: "Play Hagora World — Free Merge Game for Kids",
      fr: "Joue à Hagora World — Jeu de fusion gratuit pour enfants",
      de: "Hagora World spielen — Kostenloses Verbindungsspiel für Kinder",
      tr: "Hagora World oyna — Çocuklar için ücretsiz birleştirme oyunu" }[LANG];
    document.getElementById("rotate-prompt").innerHTML =
      uiIcon("tilt", "rotate-icon") + "<span>" +
      { ar: "أدر هاتفك للعب بشكل أفضل",
        en: "Rotate your phone to play",
        fr: "Tourne ton téléphone pour jouer",
        de: "Drehe dein Handy zum Spielen",
        tr: "Oynamak için telefonunu çevir" }[LANG] + "</span>";
    setText("score-label", t("score")); setText("best-label", t("best"));
    setText("next-label", t("next"));
    [["pause-btn", "pause"], ["open-settings", "settings"], ["exit-btn", "exitHome"]]
      .forEach(function (p) {
        var b = document.getElementById(p[0]);
        b.title = t(p[1]); b.setAttribute("aria-label", t(p[1]));
      });
    ["hammer", "bomb", "swap", "shake", "shrink"].forEach(function (n) {
      var tb = document.getElementById("tool-" + n);
      tb.title = t(n); tb.setAttribute("aria-label", t(n));
    });
    setIconText("new-record", "trophy", t("newRecord"));
    setIconText("share-btn", "share", t("share"));
    setIconText("friend-share-btn",
      friendMode && over ? "share" : "friend", friendMode && over
      ? (lastEndState && lastEndState.result === "creator"
          ? t("friendShareBtn") : t("friendShareBackBtn"))
      : t("friendChallengeBtn"));
    if (over && lastEndState && lastEndState.type === "friend") {
      renderFriendEndOverlay();
    } else if (over && lastEndState && lastEndState.type === "daily") {
      renderDailyEndOverlay();
    } else if (over && lastEndState && lastEndState.type === "gameover") {
      setText("overlay-big", t("gameOver"));
      setIconText("again", "play", t("playAgain"));
      document.getElementById("overlay-text").textContent = t("overText")(
        lastEndState.score, lastEndState.best,
        "", shapeName(setItem(lastEndState.maxLevel).name)) +
        (lastEndState.coins > 0 ? "\n" + t("coinsEarned")(lastEndState.coins) : "");
    } else {
      setText("overlay-big", t("gameOver"));
      setIconText("again", "play", t("playAgain"));
    }
    setIconText("overlay-exit", "home", t("exitHome"));
    setIconText("pause-title", "pause", t("pause"));
    setIconText("resume", "play", t("resume"));
    setIconText("pause-restart", "refresh", t("restart"));
    setIconText("pause-settings", "settings", t("settings"));
    setIconText("pause-exit", "home", t("exitHome"));
    setStartLabel("play", t("play"));
    var _ph = document.getElementById("play-home-link");
    if (_ph) _ph.innerHTML = '<img src="data:image/webp;base64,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" alt="" style="width:24px;height:24px;object-fit:contain"> <span>' + { ar: "الموقع الرئيسي", en: "Home", fr: "Accueil", de: "Startseite", tr: "Ana sayfa" }[LANG] + "</span>";
    var _pf = document.getElementById("play-feedback-link");
    if (_pf) _pf.innerHTML = '<img src="data:image/webp;base64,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" alt="" style="width:24px;height:24px;object-fit:contain"> <span>' + { ar: "الملاحظات", en: "Feedback", fr: "Avis", de: "Rückmeldung", tr: "Geri bildirim" }[LANG] + "</span>"; setStartLabel("daily-btn", t("daily"));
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

