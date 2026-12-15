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
    runId = run.runId || "";
    runLegendary = run.runLegendary || 0;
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
      dailyCard = run.dailyCard || "medium";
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
    // v8.1: opening Settings retries invite-code registration when
    // signed in and unconfirmed (was: masked forever after one
    // silent failure at sign-in).
    if (typeof referralRetryIfNeeded === "function") {
      referralRetryIfNeeded();
    }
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
  // Tapping the top avatar/name chip opens the profile (v8.2).
  var accountChipBtn = document.getElementById("account-chip");
  if (accountChipBtn) accountChipBtn.addEventListener("click", function () {
    if (typeof openProfile === "function") openProfile();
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
function chalShapeSrc(stageId, level) {
    var set = THEME_SETS[stageId];
    var name = set ? set[level].name : FRUITS[level].name;
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[name]) {
      return ANIMAL_SPRITES[name].base;
    }
    return START_ICONS.watermelon;
  }
  function chalCardState(dateStr) {
    var c = sanitizeChallenges(stats.challenges);
    var cards = {};
    CHAL_CARDS.forEach(function (x) {
      cards[x] = c.daily.date === dateStr ? c.daily.cards[x]
        : { best: 0, won: false };
    });
    // Legacy single daily = medium card: carry today's win/best over.
    var db = sanitizeDailyBestData(safeStoredJSON("suika-daily-best", null));
    if (db && db.date === dateStr) {
      cards.medium.best = Math.max(cards.medium.best, db.score);
      if (db.won) cards.medium.won = true;
    }
    return cards;
  }
  function challengesPending() {
    var today = localDateStr();
    var cards = chalCardState(today);
    var anyOpen = CHAL_CARDS.some(function (x) { return !cards[x].won; });
    var prog = hagoraWeeklyProgress(stats.challenges, today);
    return anyOpen || prog.ready;
  }
  function refreshDailyScreen() {
    var ct = chalText();
    var today = localDateStr();
    var cards = todaysCards();
    var state = chalCardState(today);
    setIconText("daily-title", "daily", ct.title);
    document.getElementById("daily-intro").textContent = ct.intro;
    setText("daily-cancel", t("back"));
    var html = cards.map(function (ch) {
      var set = THEME_SETS[ch.stageId];
      var item = set ? set[ch.level] : FRUITS[ch.level];
      var prize = hagoraCardPrizeFor(today, ch.card);
      var st = state[ch.card];
      return '<div class="chal-card ' + ch.card + (st.won ? " done" : "") + '">' +
        (st.won ? '<span class="chal-done-chip">' + escText(ct.done) + "</span>" : "") +
        '<div class="chal-top"><div class="chal-shape"><img src="' +
        chalShapeSrc(ch.stageId, ch.level) + '" alt=""></div>' +
        '<div class="chal-main"><span class="chal-diff">' +
        escText(ct[ch.card]) + "</span>" +
        '<div class="chal-goal">' + escText(ct.goal(
          shapeName(item.name), stageName(ch.stageId), ch.drops)) + "</div>" +
        '<div class="chal-prize">' + uiIcon("coin") + "<span>" +
        escText(st.won && !TRIAL_ALL_UNLOCKED ? ct.claimed
          : ct.prize(prize.coins,
              prize.tool ? t(prize.tool).trim() : "")) + "</span></div>" +
        '<div class="chal-best">' + escText(st.best > 0
          ? ct.best(st.best) : ct.notPlayed) + "</div>" +
        "</div></div>" +
        '<button class="big-btn chal-start" type="button" data-chal-card="' +
        ch.card + '">' + uiIcon("play") + "<span>" + escText(ct.start) +
        "</span></button></div>";
    }).join("");
    var prog = hagoraWeeklyProgress(stats.challenges, today);
    var med = cards[1];
    html += '<div class="chal-card weekly' + (prog.claimed ? " done" : "") + '">' +
      (prog.claimed ? '<span class="chal-done-chip">' + escText(ct.done) + "</span>" : "") +
      '<div class="chal-top"><div class="chal-shape"><img src="' +
      chalShapeSrc(med.stageId, 10) + '" alt=""></div>' +
      '<div class="chal-main"><span class="chal-diff">' + escText(ct.weekly) +
      "</span>" +
      '<div class="chal-goal">' + escText(ct.weeklyGoal(WEEKLY_GOAL)) + "</div>" +
      '<div class="chal-prize">' + uiIcon("coin") + "<span>" +
      escText(ct.weeklyPrize(WEEKLY_COINS,
        t("hammer").trim() + " + " + t("bomb").trim())) + "</span></div>" +
      '<div class="chal-best">' + escText(ct.progress(prog.done, prog.goal)) +
      "</div></div></div>" +
      '<div class="chal-progress"><div class="chal-progress-fill" style="width:' +
      Math.round(prog.done * 100 / prog.goal) + '%"></div></div>' +
      '<div class="chal-week-note">' + escText(prog.claimed
        ? ct.weeklyClaimed : ct.weeklyReset) + "</div>" +
      (prog.ready && !TRIAL_ALL_UNLOCKED
        ? '<button class="big-btn chal-start" type="button" id="weekly-claim">' +
          uiIcon("gift") + "<span>" + escText(ct.claim) + "</span></button>"
        : "") +
      "</div>";
    document.getElementById("daily-cards").innerHTML = html;
    document.querySelectorAll("[data-chal-card]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        startDailyCard(btn.getAttribute("data-chal-card"));
      });
    });
    var claimBtn = document.getElementById("weekly-claim");
    if (claimBtn) claimBtn.addEventListener("click", claimWeeklyPrize);
  }
  function claimWeeklyPrize() {
    var res = hagoraWeeklyClaim(stats, localDateStr(), walletDeviceId(),
      { trial: TRIAL_ALL_UNLOCKED, now: Date.now() });
    if (!res.ok) { refreshDailyScreen(); return; }
    stats = res.stats;
    saveStats();
    if (typeof refreshShopTile === "function") refreshShopTile();
    if (typeof refreshStartScreen === "function") refreshStartScreen();
    if (window.__hagoraCloudSyncNow) window.__hagoraCloudSyncNow();
    yaaySound(); vibrate([80, 50, 80, 50, 140]);
    refreshDailyScreen();
  }
  function startDailyCard(card) {
    ensureAudio();
    friendMode = false; friendPrevTheme = null;
    document.getElementById("daily-screen").classList.add("hidden");
    clearRun();
    playing = true;
    paused = false;
    startScreen.classList.add("hidden");
    showGameUI(true);
    var ch = resetDailyChallenge(card);
    start();
    updateScoreLabel();
    popups.push({ x: W / 2, y: 200, text: challengeGoalText(ch), life: 2.4 });
    var prize = hagoraCardPrizeFor(ch.date, ch.card);
    if (!chalCardState(ch.date)[ch.card].won && !TRIAL_ALL_UNLOCKED) {
      popups.push({ x: W / 2, y: 248, text: chalText().prize(prize.coins,
        prize.tool ? t(prize.tool).trim() : ""), life: 2.4 });
    }
    applyMusic();
  }

  /* Feedback: set Amin's Web3Forms access key here when provided.
     Empty = form is ready but sending is unavailable; text is preserved. */
  var WEB3FORMS_ACCESS_KEY = "1f6449f3-273a-4522-bbdc-b71bcd280617";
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
  var cloudAuthReadyResolve = null;
  var cloudAuthReady = new Promise(function (res) {
    cloudAuthReadyResolve = res;
  });
  window.__hagoraAuthReady = cloudAuthReady;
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
    refreshProfileChip();
    maybeShowRunConflict();
    lbAutoJoinMigrate(); maybeSubmitLeaderboard();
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
    if (!cloudEnabled()) { card.hidden = true; section.hidden = true; refreshProfileChip(); return; }
    section.hidden = false;
    // Start screen: guests get the sign-in card; signed-in players get
    // only a small account chip button (full card + status stay in Settings).
    card.hidden = !!cloudUser;
    card.classList.toggle("cloud-chip", !!cloudUser);
    refreshProfileChip();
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
    refreshProfileChip();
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
          if (cloudAuthReadyResolve) {
            var resolveAuth = cloudAuthReadyResolve;
            cloudAuthReadyResolve = null;
            resolveAuth(!!user);
          }
          try {
            if (user) {
              storeSet("hagora-account-hint", JSON.stringify({
                name: user.displayName || "",
                photo: user.photoURL || "" }));
            } else storeRemove("hagora-account-hint");
          } catch (e) {}
          if (!user) {
            cloudStopListener();
            cloudMergedForUid = "";
            cloudKnownRev = -1;
            cloudLastHash = "";
            storeRemove("hagora-cloud-signed-in");
            referralEnsuredForUid = ""; referralConfirmedCode = "";
            referralRewardCheckedForUid = "";
            if (typeof referralEnsurer !== "undefined" && referralEnsurer) {
              referralEnsurer.reset();
            }
            refreshCloudUI();
            if (typeof renderReferralSetting === "function") {
              renderReferralSetting();
            }
            lbCache = {}; lbOwn = null;
            lbOwnRank = null; refreshLeaderboardUI();
            refreshProfileChip();
            return;
          }
          if (typeof referralEnsurer !== "undefined" && referralEnsurer &&
              referralEnsurer.uid() && referralEnsurer.uid() !== user.uid) {
            referralEnsurer.reset(); // never carry a code across accounts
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
          lbAutoJoinMigrate();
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
              if (typeof profileOnSignedIn === "function") {
                profileOnSignedIn();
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
        var ownNumber = stats.profile && stats.profile.number;
        if (!ownNumber) return null;
        return cloudDb.collection("playerNumbers").doc(ownNumber)
          .delete().catch(function () { return null; });
      })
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
        // Friend requests both directions (v8.5): either party may
        // delete, so account deletion leaves no orphan requests.
        var col = cloudDb.collection("friendRequests");
        return Promise.all([
          col.where("toUid", "==", user.uid).get()
            .catch(function () { return null; }),
          col.where("fromUid", "==", user.uid).get()
            .catch(function () { return null; })
        ]).then(function (snaps) {
          var dels = [];
          snaps.forEach(function (snap) {
            (snap && snap.docs ? snap.docs : []).forEach(function (doc) {
              dels.push(doc.ref.delete().catch(function () { return null; }));
            });
          });
          return Promise.all(dels);
        }).catch(function () { return null; });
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
  // board (public read) but never submit. v8.2 (Amin): every signed-in
  // player appears automatically, no opt-in/leave choice; name/photo/
  // best are public, the email is never published. Account deletion
  // still removes the entry.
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
  // v8.2 migration: a previous opt-out/leave (incl. a pending delete
  // from the old leave button) no longer applies. Clear its traces once
  // so the stale submitted-cache cannot block recreating the entry.
  function lbAutoJoinMigrate() {
    if (!cloudUser) return;
    var pending = storeGet("hagora-lb-pending-delete");
    var stored = safeStoredJSON("hagora-lb-optin", null);
    var wasOut = pending === cloudUser.uid ||
      (stored && stored.uid === cloudUser.uid && stored.v === false) ||
      (stats.lbOptIn === false &&
       (!cloudLocalOwner() || cloudLocalOwner() === cloudUser.uid));
    if (!wasOut) return;
    if (pending === cloudUser.uid) {
      storeRemove("hagora-lb-pending-delete");
      storeRemove("hagora-lb-submitted");
    }
    storeRemove("hagora-lb-optin");
    if (!cloudLocalOwner() || cloudLocalOwner() === cloudUser.uid) {
      stats.lbOptIn = true; stats.lbOptInAt = Date.now(); saveStats();
    }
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
      name: profileDisplayName() || t("lbPlayer"),
      photo: stats.profile.avatarKind === "google" && cloudUser
        ? (cloudUser.photoURL || "") : "",
      playerNumber: stats.profile.number || "",
      avatar: stats.profile.avatar,
      avatarKind: stats.profile.avatarKind,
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
  function maybeSubmitLeaderboard(force) {
    if (!cloudEnabled() || !cloudUser || cloudDeleting) {
      return Promise.resolve(false);
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return Promise.resolve(false);
    }
    var last = lbLastSubmitted();
    var next = lbBuildPayload();
    var decision = hagoraLeaderboardShouldSubmit({
      trial: TRIAL_ALL_UNLOCKED, signedIn: !!cloudUser,
      prev: last ? last.payload : null, next: next,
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
    if (decision !== "submit" && !force) return Promise.resolve(false);
    // v8.4 force: after number claim / profile save, always reconcile
    // with the server doc (it may lack playerNumber/avatar fields even
    // when the local submitted-cache already matches the next payload).
    var uid = cloudUser.uid;
    return cloudEnsureFirebase().then(function () {
      if (!cloudUser || cloudUser.uid !== uid || cloudDeleting) {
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
        if (!cloudUser || cloudUser.uid !== uid || cloudDeleting) {
          return false; // account deletion started mid-submit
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
      (entry.avatarKind === "google" && entry.photo
        ? '<img src="' + escHtml(entry.photo) +
          '" alt="" referrerpolicy="no-referrer" ' +
          'onerror="this.style.display=\'none\'">'
        : entry.avatar
          ? '<img class="lb-shape" src="' +
            profileAvatarSrc(entry.avatar) + '" alt="">'
          : entry.photo
            ? '<img src="' + escHtml(entry.photo) +
              '" alt="" referrerpolicy="no-referrer" ' +
              'onerror="this.style.display=\'none\'">'
            : "") + "</span>";
