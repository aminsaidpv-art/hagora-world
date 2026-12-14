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
    document.querySelector("#score-box .label").textContent =
      friendMode
        ? (friendCreator ? t("friendHudCreator")
                         : t("friendHudTarget")(friendTarget))
        : dailyMode ? t("dropsLeft")(Math.max(dailyDropsLeft, 0)) : t("score");
  }
  function refreshDailyScreen() {
    var todayStr = localDateStr();
    var dailyBest = sanitizeDailyBestData(safeStoredJSON("suika-daily-best", null));
    document.getElementById("daily-goal-text").textContent =
      t("dailyGoalToday")(challengeGoalText(todaysChallenge()));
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
    setText("feedback-title", t("feedbackTitle"));
    setText("feedback-intro", t("feedbackIntro"));
    setText("feedback-type-idea", t("feedbackIdea"));
    setText("feedback-type-bug", t("feedbackBug"));
    setText("feedback-type-other", t("feedbackOther"));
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
        language: LANG, stage: currentTheme, version: "6.9", platform: navigator.userAgent })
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
        setText("account-chip-sub", "☁️ " + t("cloudAccount"));
        chip.setAttribute("aria-label", chipName + " — " + t("cloudAccount"));
        chip.title = t("cloudAccount");
        var chipPhoto = document.getElementById("account-chip-photo");
        var chipInitial = document.getElementById("account-chip-initial");
        if (chipPhoto && chipInitial) {
          if (cloudUser.photoURL) { chipPhoto.src = cloudUser.photoURL; chipPhoto.hidden = false; chipInitial.hidden = true; }
          else { chipPhoto.removeAttribute("src"); chipPhoto.hidden = true;
                 chipInitial.hidden = false; chipInitial.textContent = chipName.charAt(0) || "👤"; }
        }
      }
    }
    ["cloud-title-start", "cloud-benefit-start", "cloud-status-start"]
      .forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.hidden = !!cloudUser;
      });
    ["start", "settings"].forEach(function (where) {
      setText("cloud-title-" + where, t("cloudTitle"));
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
            cloudInitialSync();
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
    var medal = entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈"
      : entry.rank === 3 ? "🥉"
      : (typeof entry.rank === "number" ? fmtNum(entry.rank) : "—");
    var initial = escHtml((entry.name || "?").charAt(0));
    var avatar = '<span class="lb-avatar">' + initial +
      (entry.photo ? '<img src="' + escHtml(entry.photo) +
        '" alt="" referrerpolicy="no-referrer" ' +
        'onerror="this.style.display=\'none\'">' : "") + "</span>";
    var meta = stageKey === "overall"
      ? (FRUIT_EMOJI[entry.maxLevel] || "") + " " +
        t("lbBiggestLevel")(entry.maxLevel)
      : STAGE_ICONS[stageKey === "garden" ? "" : stageKey] + " " +
        stageName(stageKey === "garden" ? "" : stageKey);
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
    setText("lb-title", t("lbTitle"));
    setText("lb-sub", t("lbSub"));
    setText("close-leaderboard", t("done"));
    var tabs = [{ key: "overall", label: t("lbOverall") }]
      .concat(STAGE_IDS.map(function (id) {
        return { key: stageStatsKey(id),
                 label: STAGE_ICONS[id] + " " + stageName(id) };
      }));
    document.getElementById("lb-tabs").innerHTML = tabs.map(function (tab) {
      return '<button type="button" role="tab" class="lb-tab' +
        (lbTab === tab.key ? " active" : "") + '" data-lb-tab="' +
        tab.key + '">' + escHtml(tab.label) + "</button>";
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
      list.innerHTML = '<div class="lb-state">' +
        escHtml(t("lbLoading")) + "</div>";
    } else if (lbState === "offline") {
      list.innerHTML = '<div class="lb-state">' +
        escHtml(t("lbOffline")) + "</div>";
    } else if (lbState === "unavailable") {
      list.innerHTML = '<div class="lb-state">' +
        escHtml(t("lbUnavailable")) + "</div>";
    } else if (lbState === "empty") {
      list.innerHTML = '<div class="lb-state">' +
        escHtml(t("lbEmpty")) + "</div>";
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
    setText("lb-optin-title", t("lbTitle"));
    setText("lb-optin-card-title", t("lbJoinTitle"));
    setText("lb-optin-text", t("lbJoinText"));
    setText("lb-optin-yes", t("lbJoin"));
    setText("lb-optin-no", t("lbNotNow"));
    setText("run-conflict-title", t("runConflictTitle"));
    setText("run-conflict-text", t("runConflictText"));
    setText("run-conflict-use-cloud", t("runConflictUseCloud"));
    setText("run-conflict-keep-local", t("runConflictKeepLocal"));
    refreshLeaderboardSetting();
  }
  function refreshLeaderboardSetting() {
    var row = document.getElementById("lb-setting-row");
    if (!row) return;
    row.hidden = !cloudEnabled() || !cloudUser;
    setText("lb-setting-label", t("lbSetting"));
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
      t("runConflictCloud")(cloudRun.score, stageName(cloudRun.theme));
    document.getElementById("run-conflict-local").innerHTML =
      t("runConflictLocal")(localRun.score, stageName(localRun.theme));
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
      cloudWrite(false);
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
    shareTextOnly("🍉 " + t("title") + "\n" + friendShareText(ch), btn);
  }
  function renderFriendScreen() {
    var screen = document.getElementById("friend-screen");
    if (!screen) return;
    if (friendSelectedStage === null ||
        STAGE_IDS.indexOf(friendSelectedStage) < 0) {
      friendSelectedStage = currentTheme;
    }
    setText("friend-title", t("friendTitle"));
    setText("friend-sub", t("friendSub"));
    setText("friend-create-title", t("friendCreateTitle"));
    setText("friend-play-set", t("friendPlaySet"));
    setText("friend-preset-label", t("friendPresetLabel"));
    setText("friend-share-ready", t("friendShareReady"));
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
        (unlocked ? STAGE_ICONS[id] : "🔒") + " " +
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
      setText("friend-continue", t("friendContinue")(saved.score));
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
      setText("friend-accept", t("friendStart"));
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
      ? "🤝 " + t("friendHudCreator")
      : "🎯 " + t("friendIntroText")(stageName(ch.stageId), ch.target) });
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
    document.querySelector("#overlay .big").textContent =
      result === "win" ? t("friendWin")
      : result === "tie" ? t("friendTie")
      : result === "creator" ? t("friendTitle") : t("friendLose");
    document.getElementById("new-record").classList.add("hidden");
    document.getElementById("overlay-text").textContent =
      result === "creator"
        ? t("friendCreatorDone")(lastEndState.score)
        : t("friendResultText")(lastEndState.score, lastEndState.target);
    document.getElementById("again").textContent = t("friendRetry");
    setText("friend-share-btn", result === "creator"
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

  // ---- daily reminder settings (opt-in, default off, never nags) -----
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
        return Android.setDailyReminder(!!settings.notifyDaily,
          settings.notifyHour, LANG, dailyDoneDate());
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
    setText("set-notify-label", t("notifyTitle"));
    setText("set-notify-hour-label", t("notifyHourLabel"));
    var native = !!(window.Android && Android.setDailyReminder);
    var note = native ? t("notifyNoteNative") : t("notifyNoteWeb");
    if (settings.notifyDaily) {
      if (notifyStatusKey === "denied") note = t("notifyDenied");
      else if (notifyStatusKey === "unsupported") {
        note = t("notifyUnsupported");
      } else {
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
  }
  initFriendChallenge();
  initDailyReminder();

  function applyLanguage() {
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === "ar" ? "rtl" : "ltr";
    document.title = { ar: "العب عالم هجورة — لعبة دمج مجانية للأطفال",
      en: "Play Hagora World — Free Merge Game for Kids",
      fr: "Joue à Hagora World — Jeu de fusion gratuit pour enfants",
      de: "Hagora World spielen — Kostenloses Verbindungsspiel für Kinder" }[LANG];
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
    setText("new-record", t("newRecord"));
    setText("share-btn", t("share"));
    setText("friend-share-btn", friendMode && over
      ? (lastEndState && lastEndState.result === "creator"
          ? t("friendShareBtn") : t("friendShareBackBtn"))
      : t("friendChallengeBtn"));
    if (over && lastEndState && lastEndState.type === "friend") {
      renderFriendEndOverlay();
    } else if (over && lastEndState && lastEndState.type === "daily") {
      renderDailyEndOverlay();
    } else if (over && lastEndState && lastEndState.type === "gameover") {
      setText("overlay-big", t("gameOver"));
      setText("again", t("playAgain"));
      document.getElementById("overlay-text").textContent = t("overText")(
        lastEndState.score, lastEndState.best,
        setItem(lastEndState.maxLevel).emoji, shapeName(setItem(lastEndState.maxLevel).name)) +
        (lastEndState.coins > 0 ? "\n" + t("coinsEarned")(lastEndState.coins) : "");
    } else {
      setText("overlay-big", t("gameOver"));
      setText("again", t("playAgain"));
    }
    setText("overlay-exit", "🏠 " + t("exitHome"));
    setText("pause-title", "⏸️ " + t("pause")); setText("resume", t("resume"));
    setText("pause-restart", t("restart"));
    setText("pause-settings", "⚙️ " + t("settings"));
    setText("pause-exit", "🏠 " + t("exitHome"));
    setText("play", t("play"));
    var _ph = document.getElementById("play-home-link");
    if (_ph) _ph.textContent = { ar: "🏠 الموقع الرئيسي", en: "🏠 Home", fr: "🏠 Accueil", de: "🏠 Startseite" }[LANG];
    var _pf = document.getElementById("play-feedback-link");
    if (_pf) _pf.textContent = { ar: "💬 الملاحظات", en: "💬 Feedback", fr: "💬 Avis", de: "💬 Rückmeldung" }[LANG]; setText("daily-btn", t("daily"));
    setText("missions-btn", t("missions")); setText("album-btn", t("album"));
    refreshShopTile();
    setText("start-settings", "⚙️ " + t("settings"));
    setText("album-title", t("albumTitle")); setText("close-album", t("done"));
    setText("themes-title", t("stages")); setText("start-stage", t("startPlay"));
    setText("close-themes", t("back"));
    setText("daily-title", t("dailyTitle"));
    document.getElementById("daily-intro").innerHTML = t("dailyIntro");
    setText("daily-start", t("startChallenge")); setText("daily-cancel", t("back"));
    setText("missions-title", t("missionsTitle")); setText("close-missions", t("done"));
    setText("confirm-title", t("confirmTitle")); setText("confirm-text", t("confirmText"));
    setText("cancel-exit", t("keepPlaying")); setText("confirm-exit", t("yesExit"));
    setText("settings-title", "⚙️ " + t("settings"));
    setText("set-sfx-label", t("sfx")); setText("set-music-label", t("music"));
    setText("set-tilt-label", t("tilt")); setText("tilt-enable", t("tiltEnable"));
    setText("set-vibrate-label", t("vibrate")); setText("lang-label", t("language"));
    setText("close-settings", t("done"));
    document.querySelectorAll(".credit").forEach(function (el) { el.innerHTML = t("credit"); });
    document.getElementById("evolution").title = t("evolution");
    ["ar", "en", "fr", "de"].forEach(function (l) {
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
  ["ar", "en", "fr", "de"].forEach(function (l) {
    document.getElementById("lang-" + l).addEventListener("click", function () {
      if (LANG === l) return;
      LANG = l; settings.lang = l; saveSettings(); applyLanguage();
    });
  });

  fitCanvas();
  start();
  applyLanguage();
  requestAnimationFrame(frame);

