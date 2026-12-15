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
  // Local progress owner binding (v8.0): local data belongs to the
  // last signed-in uid (or to the guest). A different account signing
  // in on this device must never merge the previous player's coins,
  // unlocks, claims or leaderboard opt-in. Guest -> first sign-in
  // still merges (intended); owner -> different owner resets local
  // progress to a fresh profile before that account's cloud merge.
  function cloudLocalOwner() { return storeGet("hagora-local-owner") || ""; }
  function cloudResetLocalProgress() {
    ["suika-stats", "suika-best", "suika-run", "suika-history",
     "suika-daily-best", "suika-toolbank", "hagora-toolbank-spent-at",
     "hagora-lb-optin", "hagora-lb-submitted", "hagora-coupon-guard",
     "hagora-precloud-backup", "hagora-cloud-dirty",
     "hagora-cloud-last-sync"].forEach(function (k) { storeRemove(k); });
    Object.keys(stats).forEach(function (k) { delete stats[k]; });
    Object.assign(stats, sanitizeStatsData(null));
    best = 0;
    cloudKnownRev = -1; cloudLastHash = ""; cloudLastHashNoRun = "";
    lbCache = {}; lbOwn = null; lbOwnRank = null;
    try {
      refreshStartScreen(); renderThemes(); renderAlbum();
      renderMissions(); refreshDailyScreen(); renderShop();
      renderStatsPage(); refreshLeaderboardUI();
      if (typeof renderReferralSetting === "function") renderReferralSetting();
    } catch (e) {}
  }
  function cloudBindOwner(uid) {
    var owner = cloudLocalOwner();
    if (owner && uid && owner !== uid) {
      // Archive nothing into the new account: fresh local profile.
      cloudResetLocalProgress();
    }
    if (uid) storeSet("hagora-local-owner", uid);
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
      toolbankSpentAt: clampTs(+(storeGet("hagora-toolbank-spent-at") || 0)),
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
            referralEnsuredForUid = ""; referralConfirmedCode = "";
            referralRewardCheckedForUid = "";
            refreshCloudUI();
            if (typeof renderReferralSetting === "function") {
              renderReferralSetting();
            }
            lbCache = {}; lbOwn = null;
            lbOwnRank = null; refreshLeaderboardUI();
            return;
          }
          cloudBindOwner(user.uid);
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
              if (typeof referralOnSignedIn === "function") {
                referralOnSignedIn();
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
    // Leaderboard delete must succeed first: proceeding after a
    // failure would orphan the public name/photo entry forever
    // (rules allow delete only by the deleted owner's uid).
    cloudDb.collection("leaderboard").doc(user.uid).delete()
      .then(function () {
        // Best effort: own referral code mapping (rules v8.0 allow
        // owner delete; older rules deny and the doc remains — the
        // privacy policy discloses this honestly).
        var code = referralConfirmedCode || referralDerivedCode();
        if (!code) return null;
        return cloudDb.collection("referralCodes").doc(code).delete()
          .catch(function () { return null; })
          .then(function () {
            // Own referee claim record too (rules v8.0 allow the
            // referee to delete it). Claims other players addressed
            // to this account remain: they are those players' records
            // and the privacy policy discloses this.
            return cloudDb.collection("referrals").doc(user.uid)
              .delete().catch(function () { return null; });
          });
      })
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
        storeRemove("hagora-local-owner");
        cloudResetLocalProgress();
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
    if ((stats.lbOptIn === true || stats.lbOptIn === false) &&
        (!cloudUser || !cloudLocalOwner() ||
         cloudLocalOwner() === cloudUser.uid)) {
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
        if (!cloudUser || cloudUser.uid !== uid || lbOptIn() !== true) {
          return false; // left the board mid-submit: never recreate it
        }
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
