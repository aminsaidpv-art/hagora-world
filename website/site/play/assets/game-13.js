    var meta = (entry.playerNumber
        ? '<span class="lb-number">' + escHtml(entry.playerNumber) +
          "</span> · " : "") +
      (stageKey === "overall"
        ? t("lbBiggestLevel")(entry.maxLevel)
        : stageName(stageKey === "garden" ? "" : stageKey));
    return '<div class="lb-row' + (own ? " own" : "") + '">' +
      '<span class="lb-rank">' + medal + "</span>" + avatar +
      '<span class="lb-info"><span class="lb-name">' +
      escHtml(entry.name) + (own ? " (" + t("lbYou") + ")" : "") +
      '</span><br><span class="lb-meta">' + meta +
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
    // v8.2: no join/leave choice. Guests get a sign-in note;
    // signed-in players are on the board automatically.
    var actions = document.getElementById("lb-actions");
    if (!cloudEnabled()) {
      actions.innerHTML = "";
    } else if (!cloudUser) {
      actions.innerHTML = '<div class="lb-state">' +
        escHtml(t("lbGuestNote")) + "</div>";
    } else {
      actions.innerHTML = '<div class="lb-card-actions" style="margin-top:0">' +
        '<span class="lb-own-note" style="flex:1;align-self:center">' +
        escHtml(t("lbJoinedNote")) + "</span></div>";
    }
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
    setIconText("run-conflict-title", "cloud", t("runConflictTitle"));
    setText("run-conflict-text", t("runConflictText"));
    setText("run-conflict-use-cloud", t("runConflictUseCloud"));
    setText("run-conflict-keep-local", t("runConflictKeepLocal"));
  }
  function refreshLeaderboardUI() { renderLeaderboard(); }
  function openLeaderboard() {
    if (!cloudEnabled()) return; // trial: hidden/disabled cleanly
    document.getElementById("leaderboard-screen")
      .classList.remove("hidden");
    renderLeaderboard();
    lbAutoJoinMigrate();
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
    var useCloud = document.getElementById("run-conflict-use-cloud");
    if (useCloud) useCloud.addEventListener("click", function () {
      resolveRunConflict(true);
    });
    var keepLocal = document.getElementById("run-conflict-keep-local");
    if (keepLocal) keepLocal.addEventListener("click", function () {
      resolveRunConflict(false);
    });
    renderLeaderboard();
  }
  window.__hagoraOpenLeaderboard = openLeaderboard;
  window.__hagoraMaybeShowRunConflict = maybeShowRunConflict;
  window.__hagoraCloudSyncNow = function () { cloudWrite(false); };
  window.__hagoraOnRunFinished = function () {
    if (friendMode) return; // isolated: no cloud run, no leaderboard
    cloudWrite(false); // push the finished run's tombstone + progress
    refreshProfileChip(); // red dot if a new avatar shape unlocked
    if (!cloudEnabled() || !cloudUser) return;
    lbAutoJoinMigrate(); maybeSubmitLeaderboard();
    publishPublicProfile();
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
      if (cloudUser) { cloudWrite(false); lbAutoJoinMigrate();
        maybeSubmitLeaderboard(); ensurePlayerNumber(); } // transactional merge, never a force-overwrite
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
    if (typeof setFriendTab === "function") setFriendTab("challenge");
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
    runId = run.runId || ""; runLegendary = run.runLegendary || 0;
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
    if (btn) btn.addEventListener("click", function () {
      if (typeof openFriends === "function") openFriends();
      else openFriendScreen();
    });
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
                 /[?&#]daily=1(?:&|#|$)/.test(window.location.href)) {
        // daily-reminder tap target for web/PWA: open on cold load
        // too, not only after exiting a run.
        if (playing && !over) openDailyPending = true;
        else {
          refreshDailyScreen();
          document.getElementById("daily-screen")
            .classList.remove("hidden");
        }
      }
    } catch (e) {}
  }

  // ---- daily reminder settings (ON by default v7.5, never nags) ----
  var notifyStatusKey = null, notifyWebTimer = null;
  function dailyDoneDate() {
    // Reminder skips only when all three daily cards are done.
    var today = localDateStr();
    var cards = chalCardState(today);
    var all = CHAL_CARDS.every(function (x) { return cards[x].won; });
    return all ? today : "";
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
    // v8.0: denied on Android -> direct route to the app's
    // notification settings instead of only describing the problem.
    var openBtn = document.getElementById("notify-open-settings");
    if (openBtn) {
      var showOpen = !!(settings.notifyDaily && native &&
        notifyStatusKey === "denied" &&
        window.Android && Android.openNotificationSettings);
      openBtn.classList.toggle("hidden", !showOpen);
      var OPEN_TXT = { ar: "فتح إعدادات إشعارات التطبيق",
        en: "Open app notification settings",
        fr: "Ouvrir les réglages de notifications",
        de: "Benachrichtigungseinstellungen öffnen",
        tr: "Bildirim ayarlarını aç" };
      openBtn.textContent = OPEN_TXT[LANG] || OPEN_TXT.ar;
      if (!openBtn.__wired) {
        openBtn.__wired = true;
        openBtn.addEventListener("click", function () {
          try { Android.openNotificationSettings(); } catch (e) {}
        });
      }
    }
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
    if (_ph) _ph.innerHTML = '<img src="data:image/webp;base64,UklGRppGAABXRUJQVlA4WAoAAAAQAAAAvwAAvwAAQUxQSEkTAAABHAVpGzCrf9t7EiJiAuQBPtYb/v+mbde29S+l1B5rZDKantG0jWjatm3GybRt27bnHJm2MWZsTI9MZGa0Wsr/931RS0WrvY28jogJkCRJcthG/3/zTlcdMBgAlPceERNgKzGkFK27zyH3et6nfnDiGVvct5z6vafvYcmSXe1Fv7xY7n7OnzZ+9Jl3udnlrBuaFOwSYkzRzOzStzz87T8+j15JwLl3ssYeej4gSVTb0zd9/Lg7X8XMLKW49YuNmdluB7382xfQ9ZJz8XpZsDjY7gi5qOtecilU809efvcNZmZNDFuxkIJZvO5TPvdXAG9zcbrqurtafrfbL9W65O7qLSW3BeC8zzxrfzOzFLdSKZrZDY76WQY8FzFWXfcPuMvlQ1X13Bbg4t+/4qDtzWIKW52QgtnVjvpJAUpxMaULyZFruHul6zkDnHjM/maWwlYlJrN4py9eBMouAE2hjoSWiUrrsOXrD9zerIlbjZjMLv30XwG5UBXTSkIgFXefqFpa4I/HXtYsxq1CSGb7veE8KEUAYumSu5YKyhkueMN+ZimuvJDMrvjG/0B2qkITSQIEINfSUWnhv++6plkKKy0ks72f93dohZYHqMIMBPIWLn7zjcyasLqi2e6H/xVa0RVIEtNKdOgDiUncXZJLgGfwN+1pllZUaGy7x54BWVRVBU1T75GYXCrF1QvK4syn72AprKJkdtNfQytAHSRBj6bRAGkqQEMBtfCHe5illROSbfuCTOt0a8vXEEDSRDBAAryF91zKUlgtyezOv8QLs5QESKJfVKhqAkASqAuUwpn3MkurJNkub4aWmVYk0IilS4C6oBY+sI81YVWEaAf9glKYbYcR3WGaAiSQ5AK8cPbdzeJqSGZHiszy1QdIoEHMUwLUBbXwijVLq6Cxy36KUhirMQINkYoDQxguSZNIAKIjoBR+ekVr1l9jB25iIZYtxorhI7y4pJrQAECgXkAtJ9/WmrC+QrIHbKZleRO79wyXigBVpq1JQCY/yUJYTyHYU1Fmfcpdk4BYigQIJAFFvCxaXD8xxFeRnfXCcqdDAgSSAGU+uaOl9RJt7XMsxCoWy5UAJAm04Fs7W1wf0Xb6Ii3rW5MIIV8OkgSSBLT8YW9r1kO0Dd9kwdSaC5oCgS9BHUACJAEtf97b0vyi7fZdMhOLyYUXDVvXEkgCMqfd0NLcYtiwkZbRLkBM78Xd5UVL0WSuUV1JAjKbb2JpXiE036Zl9nIEZRliiT2SBiFJQOacAyzOKcT4GTJdTaZJ3CWQqKqjETN0Bw0CSUDmpH0szaix15JZrtylccVd8lLUce9MKrkmESAxVgJJ0PKbnS3MJtoxtEzLuihJOBGqktg4ZQBJBbhwFwAkQcu3t49hJskeTtY0BNwCSTjQBDBxDuxuA9xRATpkPmppHslug4spqcIWIPQnh9DlDUklCesCIwQhAQuOtmYOMVzxRHempIJogtIK8GIP3ieVsA14V5JAbbmnpeWFuN0vKExJRaOmKrQqwD0G3k/C8YQdSALX5mtbXFqyt9AyaQpTQqoqgC3CteGDhFCVGexkQIfCph1jWFK0B5KZNEEqAFVVICwqvEDlXgCqiq0dO2GHBGTeaWk5wfa90DUJFaiqVE3ofLLeC/d3844yt7e0jJDiCRQmTSlUUkmqgjqQR97ivpcQ4H7O7iEsIdnTyUwU1QoJVKHS8YaFGyy5BtypZj5kabpo1/iPa6K+ABTX0esrKpBrygI3yNzP0hK+QWFqljjetNzjzXUVGm64/2X3ECeKdm8y/RoF9mzWII/WE/gM5ExA5u2Wpglxw9n4gPF4G/gUSRre0AEnCMi6kcVJor2AQr/GvYQGviJd0Ds26BUEma9bmiKGAy5yDZgehQk0a74hqBJCuKOiiwvSCEHhHpYmSPYBCrPEKast3h/QgASSsDpzZSfDPiRcZ26IYVS061/smhuqu5cbWFRE2Q8irqB6Q31knm5pgi9RmClsvnvUAkmYumWDAjZ0BRKScJ28cwgjot2iODPlHtfoVhpUIVQl2dAA2CLgKtRBICGJzKMtjQlfoMzli3AgbIBFGkhSVUnHtlsXMdw7cv15uxAGxXDtIuaJ8qyqjqQTQBWaNUkKlZDFPXjRvUPhUZYGJXs/ZZCENNH7xIQdGwFcAdJCljYgyeJrd5dw/a4JQ6IdeLFL6vPiKmV+NKqEIwWwBzWFJN3QOVfkkqDoMEsDUngNmX7JXSqaX8tipesbBbotCpmpqNDgHQmJzBcs9gXb9XzUp1LkQvIBfCmo4G1mK0BWkgAItrBwhhw5lHwdiz3J7oszUALwMuQ2XCmUuneOnNsAqgAag4SLlhdZ6gnph5RBLpCc0ZxwaQU/5JF03lWPhHPKthYq0Q68WPSLUtxLERrBDrpzlDTfxRaBVKKCTwc4cm4VUiXZS8iDJLlLTEgzZ0IpLKC8ohEWWT2HC1UBjjLvtkqwZhM+CBBiHQfJKwM+x5dCzj92t2Bm0W66xZk9T74K8OitJBXub8nMGnsteX5PYWHCpQ8LpAlcWR/thLD9H/G58UglMAhHcI0LIECMwyXO2cWCJbspYsVG4zQ5If6FEoU7WLLGnkleNXhI8T0+oZZXWWPBvkNZb+FkymKK2Sc/gTI/bKLZ7hegZaHyBF+Rygm8eq0Kzn/3sGC3xZkFL7YACR1NDwT4DO8kEKDC3SzZEWqXIsUVnlGVVG2KhZ2y7n5bA1qebY19hLIUBr5PWMOCM1sA4SO8AEQn80VL22zCp5MQfhZIFJq+c6MAfpL4VjXn9B3tin9Hq4EKsvgnck8VKlJ7dbtNcZZAL18wQSUq/N5tCUD0yrmTPZKyhKHsOCMbTUHCB1BB4AU7DWekWo63D8wDXzCKoOJr/Cwr06vlHfZNimawwnKdRdzySuUTgG+VOSGchEvzUC5AR5o/lgTHmqLwJ7tIms8P8kOQ4Et1KJy9u1baDwMo9ySqzgV7lKXxf3ovqVM4//JI4pKWOqrt+Td8ST/K3wES0ihRUeH07b+vsopW/gT2I0AdKeuH9gwKl1RZHa9OVWo50jac41n11cOGXxGPVe2oW8o/9wj2GEqWGCpNwG/gHlTgc4cSkpBQb8480lKyZ4HXJAmBxqkAB7z7i4WGOrzUklm0G31RwxmLCsqxsg4AZfg3De1867YWzSykA06QVxCANEjXFVwO/Z/Kv3qjTgg7/Z0iAah/gLo2OjtUROXwb4DpEBxh0aLte1EWaCCaVFHFnQrY3P81wLe58BBL8fKnqzBQdWoIQVCuqqiA4GFDh7J+7rq6HUr5617BXktmoPp6JRCV+15vaKSqUPoNP4NQF9TyInuECv3qB6G6oNxX5RVaFfxrJUHRz8JGBmgsAoTO1EXweYMqhX+xwDlr11NRR6CRgLqq7F2PYMMBI/yrnfP3uKBGzb0CSKLOwMmQtTkdvSe/dPnzRiBJIEn0g028C6qcMYJXv6rOuZc9s08VJJC71zSIDQctO/4ndE5a+wk+qo56AF18cXP2hxf+aF+k9FEXkqghooATQXjA+j9Q5TvhjeQh6qAqgMQe9/iS8z+sm3mrPZxSAwRIiGWiyi0u+odoErW8xO4kl3oASWJqANs73P1DvGiEACnzVNt/Mz5A9Y5qCjvBNl7k9reoSsItOcNFxbml7XAGRVJHAzvqiGTQAwM6rssFeEBVVcKdsepRe1Wz75Fr6megxEXcooDy8AaEa2KW5DuF36+ZvYpMBXo0AABOtigqb++QeyIJEF5JACLzRUt2ZId+iZEiF1BAldc3JL5E2vAIr7Uca43d0CWml/Buw3u9IE/cAG9cgEThHpbs0mfjmp/KF++8hWzyRlTEf/e0EO1bZElCkyDggJ1f4AemL9SRVPhRCJbsOWo7QpJGCAFKRpnoxMYDPycZ8KDUaHmNNRbthsg7/UMAIamQnQPx8AY/MPSFAEkU7mrJQthpE2VYtQ9JlcVgTAOw9L8Al7gmgbqct4sFs2SvpB1CrVtTSZyzQ+kH/sD4G11JZD5n0Tp3Iw9imIQqKgPcKaszR7zgTr6kwiNCMrNgu5xKGaAOjFGZKJvpNT/Gt9Re3aKZWbI3qB0iOtAR/WCPwg1u8eAqpHJLIyRR+F4MVgmH4kNAEl0B0CAMpjuBhvOPJalqPHKNa3maNZVgu54rH0RPFRAcqKwHrYoe8SUoTDo80Dhx4d4WK9bYS2n7AEkaYt8AyL6xsVtv8JkUKfa+lMj6rEWrR7vOQt5BjNuiyAcvfRRSSSWACjyQIHMvSz2WwjfIFUDVcUrrmUec+llIVaroxZeCok3bBxtg969JaBw7V24LaLj5EUhVVcJQ3rQ8x5oBIWz3B5VBjAaQLzrzC9CQVFWxFfClQL7lqiEOsMYOp5UEFTQEpT3SG6qT/lEqJNWnU8VHynzAkg0Ntue/5ALUO4jLciyAoDs/AIGkKslGFeQFuC+uZXGQJXsxrQT0SaoNRQG7YylQAN20z2QfVlUQ32Y+ZdGGh3C5f8gH1UGtooDSCg4UlGwEN4KvETeAPeJb9y3XGmXJXkcrAcOqotiADYIDAHta7fiA4E1eZb5t0cbGsNc/3SVgCB1BQFEcuROcqOjiJwROAHyrzCEhjbJkL6StUAHREVBx7VQWNwxolem7FdhB8HXmQ5ZsfIg7bVKR+oSqCwLiiopbwHWiuPM7Ih2Ar+UXXT3ECSzZfciSgEqdndLL2rCK042Li58FZXUOTNDyWks2abLPkCsMk3YACMh2gRHSIPjzNwrn7hLDNCHsu7m4BDBAoNK7gkuruA5EpVPg5y4qc39LNnGyI2kljQLtQAF0sy5bXMEO8O/NfMySTR3Sdj8jSxoH2DIUXJSFCSqgf5DA/V97xTiZRbvpluIzARRPu/0fgQZI0PJIS7bEZEfRqgtjAFtEcQ4dJ+0deMHRVILM5yzZUpNtJEsCGCM0e/oOsAcFfQLhFwQUnXqpEJcTwlXOU9FQHwgLrewVcGEn7LwZINy7L8Azh1qyJUe7jbIPGSwo54oq9gAjbhDAzwvQguOssaUnexXtJC5TWwBBQVFAAXnhA3jQzXx/LdnyQ9rm2+Rxyt7FPa1Apxxw42FySaoUP+MKFmdgwS5zJmWQIugGcNqhIiDH/p1euLklm2Wy611YiiQqrszdAo2IqAKugDb8GWp5rDU202T3I7skQIqA6g46NyxDTv8KtbzMks22sSPIri4gqAACjlZUnP8hDLTgg9bYjBs7gtY7VZW97/kUt+iGWvDZmMKcrLGXsKipjM/ghG8Vl4SZWj63FoLNO9nrab2D+oB+wqH4m8GxWr7ahGAzD8GeR/YO6DV2wMKpvxKcSgu+s1uINv9kh9O6QADtHDNW5Vx+5FALPredRVuPjT2P4oBMZeLA9oosJPwMLZ9vLNq6DGv2bNc/htJ3NA64KTQJHXwuxVvWQrT1muxe/yX3obEgEAjUzzBAjJQ0L5XC4RaCrd/GbnIKbU8XqACiKwmgbywaBdKc1MKTLAVbz43t8XOyD5ia7kTMWxomtZxzB2tsnSfb8H7Iy+rCepPEYKk4J1zJGlv30ewxC9rlgcS6kjNcyvDqZI2twJDs2r/Cy7LqSIJBms9Yecvf7mUh2mpMtuMroZ3F6KVIWoay2Hhla4Ktymh257MoZaUs1zNbXrhmja3QkOzSb4HWZ4ZYF8ri+ze2EG21JrN7/BZanw0SSOshO1tet701tnJDYzsffj7k2XTXQynwmZtcdec1W8XJbI/X/IeS5yGtC2/hEzc1C7aiQ2N2wKfBcw8rRgX+8GCzGFeWWWjMDvsOlNbFyCmE5uUZfveYbS1FW+0xmR38DSD7iIEC0QExK/jvY7az2NjqT8HsDm+9EKRpBs9K+snxO1s3ppRSWGlmKZhd9dW/Y/lzkvxH33zsix72iJtsa/XYhJUVYkxrZmav/ONCq0KSUz/1S3c/6KCbXtbMrAmrKVj3qjd+0Tf+9sdz5MthJqqX0raLhVP920mfPnpnm2WYQxgRLB1wlc9/L1NVdwlCaFnygep6aducC8Cmp+5hYXnzD2HXd7T/A3yRvXhXkoZJUkUgliv5aFXdS84L+N1aDKsm2OVOQeTskuTukoSYXN2pNHCYV+TdchGPsrRqkr2L0rZFVVeVgZp4Gg2eJC8WDnx/RcQwwNKGY/8P5Lb17hj1QodJVR/hgyV3z20L8K/vvHv/EFbC6Cs98etn0FXbZle3p9uRRFUz9P7SVkX1rBc//1Z72EoNfSGa2fa3f+enN2+mK8kX3bYt7u4MVSlTeHGVUkqut4vFYlFconfz5s1fft89djEzSymukMGxiWZmG3a96cOP2PgvRuehgpxzW8+5zW1us0PLpJs3bvzOxsMfftNdN+xqZtY0KdgKD6lJVt1j3333vdXzjn/e8573/Od9/6QTTzqPoTrpVKY86R+ccVLviSd9/3nPP/75t9p33333sIGxScFWd4pWDyE1TbLRux5024Pqtz3oupZuddDY2x50Pbv8QdvapCml1DQphGCThrAyRocYY2qaZm2tWQu2HsNa06ylGGOwrXYwsxCsHkIaGi2kCaOFFIZcwgzWDcFCCMHmG8I6AwBWUDggKjMAAPCTAJ0BKsAAwAA+MRKHQqIhDNWzkhABgloANG5jf8BziGO/Rfl97IHIPVx6g+5/rL8vPmP0+dm+WZ0d/4PWZ/rvVD+sPYJ/W39hPXW9Y37t+o79p/2L95b/ferr+5eoP/U/8r///XS9jD0IP2p9Of92vhF/r3/K/dn4Df2F/9fsAegB6AHYZfz38QP0r+N/hL9q/Hf9pvVnxOei/3j/F/7L/Ce37/p9+DprzO/lf3v/Wf3v91vzL+Sf+v4H/E//L9QX8g/mX+X/t37fe6b8z/yO4S2b/Rf9T1C/bn6t/tv8J+8f+r+Ej5P/x+kH2g/5HuA/0D+p/8L+7fkL8+/7b/qeNP+L/3PsBf0X+3/9D/Nfl59Nf93/5v9d+bnuA/S/89/5f9J/pPkG/mP9T/3v+C/0P/n/zX////X3t+yH90vZH/Xn76Ho93Bgp/O3cGgCGcn/8AHe0sMwjvO8Ws4+HKBhgj/kXQ1aazKOLtsFTERfQizcVQrhDZ+26G6xXZGkcLY2Ch6/MuzjVbf2XQ2bzb7Pd2g8uPBZs9dFu6Ds/18Oc0y17WELjx7LSvGsqXK/6Ux21J8TrV6TabddRzdkI9Hgl5RYsRsAgkJg6gO3X21a0Yvenq0N4OfMktGWhvIqpRRZjC1B++EMUNeekV0XS1R2/UeCF57aMTKD8Ua1DboiKv3xv/kddpj0BPKJPA1Akr6SLxroQt/fR6aXpTnDEZCxv28QWlsmpo133kHURrIxAn+qeJs8VShiyXSEzXrI0AYdS0Aq9MIrF5cEIQQ7mZacrJ2B5AJdkkw/j2IIB7G0VFxLcoGkRx+TPrCP6ql85oBxhZlpkbl+kRl22//jqN1mo6hrv1R+sPUH124ayq26sAcxrOm+IapxV9QIiOduagipfoPE0e0kEZef3HFZly7RsacaSLMYws0I5slI+G2nkleDK+xraY9Ul8HmsUyqgXwPhnxzkPOhUpSCWORVdHlzv5pVMzR8gBrO8oFtQT6ZPOFf3WZzmhp1v6dw0dmxUY7Kcg9zVP9XduKq/rq5Fh3SSejBb1+4A28JXLbY5Xnrgh/dw5HewH/+7iLIHgCVqUZiR2BmeK1YBzzgB9tvaQvvO8YipLhX6D7m5NRxadBvIzMoYL9S6bYxVtagFbdWtd8YGNaHbvh79VuHxoc8eR8U3NKU8Rxdx16GaDVetnux/6rfI4UlZouawLxzZzN1p3rWShvQSGcQoo6JnfEkuzUMp4CM2f14efQ6TV0qrvI/KWdixWUf/9UQULbEwDURZwRKlu4Sd+tq7JGWZR+nXSoulzQHnOUlGC1nKLIh1zYWlarZT7PXPJKRt/boStFnz9oY6sHg9ImktIGThOwy0AD52de/obWGWcL6A6Rig+06bqtzrLcRiYGUdjCK7qK8mVEFFXKd1P69ASzpwu/oZXK3qPhVPrBTkDWqhcssrVgtqHoxZtANiHLmUTGHK+aPlTUJUHZgLSzFA4CjVyU8NRJo5I10rcKt8wwMbhyuVNTdUFMRjw/w+97xe8MWzmZD3rGD6zvJEKmbSxrDZuoxqzPmc3T5SyhGvkNmJPGq/ZiAU9w3X6dfTgAA/v+PvDh+V8pqCiIWkcNfj/uhbQ/p5N7s9QPNafpQ6XWMwjyStEWdiyc3ItG2m7jKlft8wTOFtImTLr6rKp0MNGhNFwkiI74+H75I628FA/xVR+4uMQixR8rLQ1s/ngE4raNi7lrdQUmeZAIbHz3Iy/H+ydflVLpPlM2V3tYGd4Z+71rsI/TOJFGqQDX/R2s6vG+SvWrPxtnT0yJnWBjGFGYJkceRejrI6UDpJhP+W4Whe2HgiQXOjNUPBQAEriPONZgnfeq6R1vddj11wLQMYCFvDQO/vKwFBPaqGKQc6z9OiLOx5L/QE/8cAEzKI7aMCZeJ9bv6YHSrqlke21nFMk/ew7mCBZMYef3o7yRLBEotYOVx/AhTC5jfAdmxm9QFlsMlrOgFu1Hpw6aQxHUX6j5U3GtAi1p1g34y5eDWILrPTKf/KnhCUw8UgMOFWaR+drf2rSNUh323G1gQOsg9JaprZqBmzTnbb0FB9//YvE89LQrdipGlyDyF7WIepFUAeKAagX0uro61UtePOZf6Jj6jNoa38u9T565p8cyRU2KU2rIUIYn6Dxf8+Ro3wt/KDf7ytVClpdIPEoDeVtEeEYdslqS4gHRPvdgrBeE5LO2ACILasINqeSPQz434fyG+VxrMpQOJMXcRKkG+0z+x4xMgF9lPI4OIl52OS6wRw++ZCqp+l8SCx56yUDR6wZ1BaLh8ffII8dVMNdq6tuff2LQSyGr/cbB1KwUWDRh1GEO3y6RP1abPBMj8InfU0rtVvcGM2B0AvkCFU3RctmtzmsS4SCF7qMK8qtLEtbgkJ3pxn2xyb01xLRmtOnJHF09mHwyZHHL3oD5VvDcyLXEW7h4yAiKGN9BErhHwtL9DyjM5ET0pwt5s1hkk0+j4K9Je5g5FNxCBZFgNaw8AqqPaKMyOPtgm83EyN051fX6nXSoIYqLe/X629T9oHLNa39mCLMRroVF9nhESlVaGSTkra8ryHnu78k8gGrhU4TW2RRUL6vuDWs227giUow/a+hWDktkyVnxCWJoPeaCuZdLf11bKJaKReDmw/aeGzq0J48JwDHIQqNJxeMkIV/8MirHaABTfCpLtoS3djPByO6KgdNoN3kx4/8k8NwnveavYUmFk1LfEhLmMt7Ezcm0VNUqOgwkOj8ii9hn8hL7IbQzQLJTKJ5lcq4bU2ufmYG2/dBzhKCIcvHgbjDsoHaQ5Q9YqV+3A6a7nBC5vGu10SlWF7sAlCHY5YCN1kr07MN/4D9pU/CYalnR6ilfUlzGFTd72NTaty9V3C4DpmGofsam1krB82y3Qw140dG5x7TA0q7+VsZq8R8RiBkE2CwxInRyCLU9PkXBQrwB+Mo7Wxf5QSiMHGr3rlAjzhb3DmlNE32SgvWix9yCYZ4KNyt7tjk05S8NA/Gmq/NLqcS2gpDeSnJcH+P0yOSFcBzjYJetSTaV+KH4YPIxX0jgnJwSpcthJGzoTej5q/yX/QuSpKZMFbKh6z7dPwfnsaL08uw7m4Azplj29zdpJf0Ec472RK1knJZyLjcbS92GsuV4a8qUnp0TJ+H5k7JfvGUqZYzjvbesjoZDR0hXipH7pjdHGzyGUg8iKr/58PynQ8zTCchxdNNveWOViMJsbu4LGaCsJD4InTsmSJxJaTgyQcTbh0OUL++NNtPBHtS/NxQx+W4RctRTpBlugKhVyT9hLpsG9T7xzuROsJaYOivy/wVgmD7qbMogsvg1jgygJKQxNgnfyJ9x0pHeMIlE6YGEXrP8aVnB8tFGz4ZAGq2INzXOtPuEL9eHR74sGf9j60vv5Hz6RjOQp/XWy9Spkcg7GrSaiZLXKSwLIN6CQLT0oBhNLJmc2+Yt/Aeji1/W43kXQGsagcLQNYFsax9ksqIXh+BcR3HfNaM8gdhK+CmJJ7INMHsqLdDfEsrvjcUuZvFkjA8eROlZxBiov3yTyti9QutBWauhGyp3QfeEz2HJA2/pzxqiFlV6FXq57gC/11rWzf9kBZFaUlAcxbeQ4xredT/fnlsapA+US06vFqxEmCHNGLcxprTu7QXeKW64Uo4MN1pjzCCrbMRnsIYNgoYJjgYqlUq0aWq5pZj+cAnfLDHCMn9i6R0CPHm9fTiAuzZ3kehDMex8/TS9vetAxzn0OFI1urXyHRwYFm3VNe6080p1LieOBI3pDEUi2FVGtXwVynWNlcwYTLDbrJ0IhyEi5CzR8o20cuA7t8xBquWp4tRqmBLhlqxge67ODYIywnOgOkxCG8IjAZB3+IqIpHcyGXp9EE9ZLWX+GN5Otynr/CYR6+qvH3DQRTFZG7m0j6VtaLFM4Kh7ofv0Q7rdBIiEdprxLcGDHK4oqAWixoWSN/Uhgaoj+je9nkYP36ckVGjJVnhTx2TelwYeILNP4Cb8oXzTX28jmcHlVycSbrW2VICmz1Yf5+flCljl9soMfO0ZLY0Lf28csvI1yNDprhzVgiwxluhPNPtwfOFbtHkPNoBZxQRamxlGvYbccKBKP4cFTSmDlf/hrfWJtqPpzFEDZfjDCjSLtfpGQk+G47C9vxiolR7ITRc3CHX3lorb6qtWMByzn3J4idyKs5XTxdn9dQiqHGkoOL4p7mvzHNKMB/OI0hEZwFPVQWq6u0WtNTB2SOGkH6hoEIVcNRQUwCwGOg2aIczvLqvXVcqNfNqxMTrJMbBpq4TiXSVQtkswjcGlzhTBGhkW72hxWTR65BtxWrQrUqXCDOywQcQTDusPB1OFjfXxznhvOOX6uMZAf6PLbuoMneoOEe/7E6lIwN5wmFy6WVRlav5cKmJN/nwLoPUkmH82FYADwZ5xHhrNgswRGJNLk9f71Tx6EXDRHpfIY1rnHvhL3fYp50Bpf3FLAJZct4tMLwcr9dMoTS6tjiEZ3NKUw8DFLnMtYI2VSEtffTu1+CzRezlZzRWexpSm/3QgBTGLDHl6vp4LUMpx75Bn/YjPMvC0QTCWs1okAaXUZ2obXkmXIXoRT8DDUizdYADdqdPIkD9Bqu/bEkQeWdpnIHyLipgY1HYipLUUaY3ERAKlNVFdnZUIpySe+DfHjtWhr8hElrptY55G0+XSc7bBmjUwqOZiJ+pUaTV1oV8Q1eDBOOGmyddAv45W7/8Ftn6xGUpBONOwnycHhM9LtAOfeVLo72JttPWIlOCkZj4lSgsmTRO0llsKm7xZS+moP5trNkAXDhGXE06wFvLcaClyemXZf//4LL/Orza6N3S+66mOZzswV9vPNXqm4xwVVIJUewXHjy85N87F1Bh6pJYo1AFlowb7G7lkQIX8KSUbtnVGh2MfhSRwRDFmlSZi6DLwAicxJlBHCAYyZ+tuF7wXricBvmFDNx0H0ypJmInHYKSoQpJN5LtmQOLz1YiyXed1skYrfEfXXRZ5LJsE97Ey+vQ9zM923pdig0bl3zEtDKi5P144WuyQ2c6+JwIQPgDc+du/2CdOmtNyZ7qiajWjjBNy2eqgP2VD33bDuvz1HYTkoVjjzQtYuAlb1eJ7+8eFyL6KLTbz+bRxU+BhAKoJjHiPQR3M6j2hUeLK0BDxeVRIDK9/KO1MLlw0jWcO2SyRHoqkRUHG1lNAjlTY3DFBcKFFdyn0uz6DWZ8j7NtJhYeWWnbnjnqGLHFhXVq4PPth3T59I9fWpxryVukBLwYPKBG4K1mIzjye2NaheEHuG63BBmeBSWowK1ulzuikrRJqbrv41vQoN7V8955ArLctYA90WnVLZ94VGGQwNyORkF0Az/Jf8POdHpB6CopA4A43D+QIjfIIlLHy0+4U7Aj3FkR+Ia3G+YBaK3G48UDnoZY1aFlc+KzFvPgevxuif234xFjlFpvI7kkt9zcST4yM0CcYlTRNpWvoys6ueJJJBOyeQFA9SBy3lBRwNVADWegA2CEJ6PYcxs/YfoR8nMeBhJfhLTLQmlDqEO9OOq9DVhTHajJZKUpx6ljLPCPo9mrxrGi2hr7xq7xowYutQZiS2ZCoQ2eI1XekKmPQkWRF9YL7kGhmi9yTUNNI/4Zyr52eOiAzvF2c0NNxZKq9ezcB9+lEp75UiYjqIVZ+Ln9WmOH2PfZXa/sXAdAC4WTqtJESK6JCir8eCU76Nzyd07JYER/uWz4OXDbGZe/8QzIVuRqFu6KKS+3V89xqPgpZxiqjLjr5bgZcpfK43fjIZLk677HajVBCYhUnxF57OZ/xsuxofBp+ZEBkkWeTUQ/AH6KXwN7MF3+Yb/au6TcV9SikDgXHNYlxs+M4d3+EbSvjLNLI+WmGeUPqvFpa3o2QRkYh2USoj/8k4fgtZAwH9nmF6YbvF1rD5kwVLQtn6MEDKXKlVtNjPCwTuFBDKqu9/GAh/yZdMhDD2WShZe1VdAUrQYMIMInVLOLmnfoOIJ4lTYohFFQIBKy7RAZAhAQ3dRXk9mmR6M3EFOGgNEN13b8r1IF4AKNgvW3u/89vYqknIrbzZ02c7SBNbG1IGdqplKHVS4FjBuPThJ+1KeYRxr2mvQK85Gk2G6VJtVW2SGAVidT/HWOgR3bLfBLOAbsy9oA1ISf5Xpm5nC06Vfzkki1YWH50EV1sBoF90q1BYy56jlRqIO5qXf1fWNeXkRis1bYpIO8TEaumNlCXpt50/acUwAg6wuOzsxWSr+FuARzkLS3FPCz8EAOv+ezfKF6uJ0tc/oFBCKGs+8jBIDmwzn4KuwDzwND5e5ytLbENUjxsxZOxx73lrPVxpzk8Z9aoPIxAWpNFAYnVHTbd2UaZZDD/f5qenxQyb66wtqc5su9o+e991B0J+WtguDbtuiV9pYeiNh/vT4Bp6AvApI/gcyDFQ1EavSnpGq/zlSN7qKicuXj4JQspNmDtpDCgIj1QeErPpzPypirYcBB4gX2cIVyXFsyfJ/3QI7dpyyUMLyWK62Lf5Gf6YWpGj2cIkD4nWaqKaE7D9akA9hIT0TY+pEPK0V2XKHlhVrgATooOYqFlh+SLzJUrmjO1M3hw6rxY+tPHSM5Fyng/J5+rs7VHqyvjJP4FMTT/swvo2xwz5jFm/Xplsyv87fMDjwWEn8pDh5kBWa/tJhFcv+br77oZrwAxZdmIfAtEmMEnXmTfwmqLIR+kZMIpYA/TAZ3PMrVh2XRMqPfU0NaQCCu6VnvVO3C+olNqp0ElPHaKw5g7Rq9nRf9wcZt0TE5V3BW/TwZZwlzN2zCmJ/2NBLftH5H4EBkjWd4YzqDzHrQB7qTHmTsutD6OupU8Kd+bfwq9/ttOLtbZmUn52oVWGol1jwym4DPpK4/hAbsLTwjdAdc7mYl0hDMhXbxu+XPGph9ALIralA9z8eOx5miZz0wsnxQcIkYg/8MdF/0PtF2lXWem350AC42krprslxVHAaS20NHQmp3SC3q7MMKGTYq3Z0eTqiTnDON6aqsXqJxauQ2+MJ7og2Jh0OLpQKboU2u7f0mCtn+VR0tCmkftHWUGtVXDKiiCMs5OSu3PFRN9WcWJb2Y87bMGuLDJVKZP3oIIVfgnoJrezbZ+9Eo3e6jUVzAD9Ch4g6EW6Wp3brO42WwyLfayBibvzjATaNKkWxOWS0IEgXEXIf4pCCpH3lvWJLb/8L/CU6kUmhSpG/mMqDZExADsy+hdCH3+uOxWShNl3bIJVb8DnnvhuFzrZrQBM0dIssxkvZw4ckssNKsYZpi3JqTDY0JVqYK8Y/xMZ89PI707jtQVAXMCogxvoaL0TGilaMIwwJ4sHAelxXhzI8a42L74+XLWJvNqr9lU0m78b1b6qSrxHS1U9m8v+LHGS1WHKXeG2YPwc+GV27TGj+6LOLI7Xo59fwsIQ7S7SQVOnc8VMk0yprBnnkVShgpVe7DNYIsAN6EFeAu9w1Q2UdkZ0TJHVZxGQ8NAKU/jqPlF7uA2t6NhcaZIVG+DPYQFEFKrtL63nu7jKhyXMM5tIGQ9T29x3agp219nHPKEs7BISQ6u6+w+/5H1JNgMJ+voeBI5T9Jsk1zEezvLdj7gWbL/VlKf67/p7SNpUrLvtX2RGpof3dvyxHK6FOB+V+qZ41BO9jx3rkx8rYyn6c3b0+JREKh/m1te5H+SuEGbA0XDtnL2dT5f6H7l3InwP0E6dmvgaxyTNd0ghQ4HFwPo+CSZjxZ7nTWmMIxCTv4zHm/nsb47nXlUiAFNGXLzuVSXqKe9NwWhCjDsjFJ1LaeR755OD+GmVgMFRmK+CUiMoKQv+CcRACL9xn0TS216LQmWmRP4/oI5qKt/vxVikbswsF8PXcg+zyM1V0i+6R0TcliTb9ozVBAqG5S0TA7A7SPoAyMCucw3DlKs6SM4dfhf/FNxToJQA+S4CjvhqaT9/R3yWMBYDX9iUhiNbxjRrwq7KiH60cqga5G81n8btrcOPEnk2o03L8p8/+k0ByKmrADIxcPon+krNOS5f46X9Xd+6iGs29fdFoNM37Y1O7k4I3X4v+m+knvzvjhUymgIuGMXjA24D2X8JYN3VLcT3uDLUZKueWoMagW7MwdP6r/HkEbDxKDRoChZfXUt3aeFW7GB/q7qdN2Qnuej9h9MAUpjAc9z7oJHXl1CNjcL/WPi3xikpvPsfFeAY3k1JxEf+wz2BKoApWKzNeBWoUZFoYSNbTG+/oVL6VCnH9P9WaNIJ99AmM17fTh73y/SJvCWfMebeBwqoVW6d3PczP17OYflk32JoZjUOBdEXpvsYMzfZXHnmq+gEQAo5DWns//3sS2cWEsgluTwx0ZjlPg0hvoOvM9+88pdwjlLsAwuRecv6sioejlcMix1wddWT0FytzKykM4i2PnDnPFG2FUaFrcdQeYzJU5tsuEJP3HIBxkordA2OmgTsVZhCZ/JkRDiGNWvaVD0a73ouk6MZY+imsga9wnzfWWBfGaO09iMDC9MkA4tS0T1aGULrRfe55WXV+iwki+GfYiEC8VutwLEIyXEF3RzV0F6lMj3rtZ7aySbLZYMoilsj4CllPFZ4gB0xBCM7aE7VFkuSjHo56yodpjbayCxztD3OXg3pZAzXjYnt24xncI8E+x2VKmZfGCtaf7xToX3/gyIKZYAyZJfXfxZZqtSDSEUHIrjKE5NUVkRoZ+lQ654MOm7aEKhHulVGDZg+KkYQBa+/TvTz9zWdPBKEnTOVGG+P/DWapqK+gzjq3xaoAC5oIqSEFHxkVq1Cs+mADFqUD2bakQXd691D+6ZHqGZy0cvYbEJZ21fWg+tJHW135otmoEdlYXll0vbLSu0XbSNYa6rSwhWNhrvDXZSaJ/Jklbr4/ffYHBFa5uQNSmfy2bEoViz1A9MNx22nL1qGg/nvvKoWtT48hdKHOGEhMExpTup6zeqj5UxBFwBA0nWC9Isd0idm5ESzu0qoZfD5o/3ObGeN+9Dl54rtDTnoewCJ41Wb+k/mZrw3CqHwp6U1xQItKseNhRwCgvtrpwCfiijJVx9FA0RTtjvGbLL1sTYf5NedUAvBjEbLI7omJgPCLQWE+GKOZFjNIy3eU/gWXir4weDbbtheuxlvDFN2btQhIyOTENN/quUcQ8QCWjCpDVT552ptiT3UD1RhlU/rw6y9VnQAzeGFNxTuSz6p0N5CKv528sV3oq17QqkD59nCZNyEZg/t1e5wsMgBBvkB2HqZrMxou3mG4UhF3RlXCBTLGJR6f1KgTjR0qN6CqAD74EpATwPIf2o6ifC2TXtCNG/yDPKO4jjVe+dtGnHQbM03v5JiPHAuw0udtsEmKttFUe5PVJVBf1BNnQperZrmPzJJYiKjn9E6Xr9XQZtTVpsKTEsYtK1TlfanSzpHb/4wvwIJjU7in+F/mZ0dX2piDEkrudzv8kHDb1fMV1rd7gSI3PkiY4s5KskZkVfiAlihyjZQiROAisxjrVntQ+qv1l7kA6KyxUK1UzaWea9I5TEkmzqt7E3aMHAmfpznMJEkUvXnzbznyYn3TuTsqoOUpNKt6E2Zx5FRJbH3VxY3LRg8bWvmlxBJAAENeYBDdqNnEJtAQ+K+w0DBiq5v4FocfsuZBV6JXVb3OGXOIbX9BF2du4pRXAlSRnHTy3xdonCHTV+xrwatFot2TZlROXbA96Xi4x+Jq9QVJkFZdHxGFLUaHzPk5+mWRZudAqVR7w1oR0lY0FGrmAWz+xfEN4cNY/OxZ9U+CzGkDTVCPwgkm+Hkayq8CGaU0zVsO8/uvm4kfNrsCNAGwBjyE8SXCHe2ZGdUAYWwb2Q6rjE5SLAsaQpDOvjzhesgYgQJLkCFIcyd7MCpdxkuvY/HDtb/5Gtmj1oySDKHlps2JWjmiX8geM3VCAL4QNwAriI8VmXrAsVmiUQvRQQuyzph/n+TNzLp9WGeBltRT1QJ0JVqwy3Sc2L+xnpyR+V98GUFV3fvXgAgR62M/oV2xSt2bDtp37+hHiCy37myw269kT/tKnx745/pDlSytwyGGk8i8Wi3Ryq2hHm3hdOp6o5Ds3pYLqh6aEoxtk3zlaMQ6vT//ey0hiia7r+a/vv65fIo/tnagmqgfQdXebNzIq67olN2y1vp/pb0ycGV2JCzoXRfq3W/0bAeebaW/TcqcGHnTKRHvLvlMBHnmjYqk7waim9Mo4LAr5lpqG0aZgoo05+LnYRhyvaky9/M6TxSGoz7Xab8OeUaYaUIBGQw+egR/nJnbodoamHr4uiQShHfnFVNN5k/iRwKDpmLmSvRP9ZX1XlNol2Q8y8f0fjVVDpyJvcC8JN+eAVHvEblvswhAjVO5U8H8q/bQtbwQ9gXQFhCno/r/MEIrE9QMhUbILDH2jUcI3Zo0G2oKe33UWGT8gKR3HTP4PO1gDi4iWsGW4s2aNbD9OXrAgiXAPUopi4w0s5fE2T8Quo48KS1/8NQGrDy3oNZu+sl01t5NBIWg5/aSKmTluRSDnMNnTYDcZPGfBxWYC43FXSJ2c39a98AtwBdqK0R8TU9Krwf0KZV0voRBkkVblijTGChkVqAHo226XP7Fg5RWuNbFkyJwPj3x32AD0ekFs11UfL3qDngO5arpUrmiAg+KQRQKQeI2mT3pSHaANGqYBYIlxqp70jx4s8rXBPcvSMbSLwStw+0NZTGhZKc+TydVTbhaakgr2OEiODQItFA2T6DzL+BFIeBH0j8+thi9WCFiB+cDhW2rXPMzy+O8m+YEuVzXtDhvZ/kshNsFXwJ51xLcEihm6hBdZu5OYBV14DpFZiydJ205b/XGZHirLTW8nh85GrtKLubhH0FCMXv+LWj8G7z+KgB2o5s0zMytJE7WiyDx0VmBU2Qy0VPsVDMglGfkg0mJ8yjhJgQYsZd2jmAvCMg3VEDWttxSsLV4DgMgSF3QRhTBP/rSptSMdTL4fSzGjIw5kZGA0m+XTB/xCy7YC8ERk09Tc6cT9ADSzCXDUy83++sB9VGPg2MCobOWjebV9RPCerRl7GUJ0GIDBD/58V49TGvQj1BSD/WSf4RRngQLB6zuOyBoFYpIGs3woxP/jKGB9pfb/Frv+Xv3mwIwRJnk+f2tqhrWsEwvgU1QF/oQ6AhXeTEOYzt+bz7Ai+JVj6y8DgLrI7PRi9ejJDFG7RiAdJG0cjS0shTrOC+v69G3vLVrEHUred03zO2Fc4DDqUIq/gc2aW78b8v+LgL7mHAcavkkZ26I8SM64n25LsJ2Ar5GN7LjxaNuljNH0W43ZJP6mYgdBi6wOBRsySzIZKoVbXik9c+afJtOcgLSaxXgiYg+C5WH4092vEhu3aDb0nM+r2aEl+L6uPaSLWFlczM4yYSArApQuu+Hoz/rZBu57sNT/U47hlYEzJPjqLOnPpnyEAPtlOwjO54oJkBC+dbiBUZJM98IInickXHt8+VfrRHi7Br8C6hUIl9IgrmudbgRMeDojW2mhk/x13jx7cdVOM9yO/5BOEMyldvVr4atIv1BBALnluxKvkEqMG/LxwVfksGZcZB/35EUNpsXA/ZnYp9Y+806IquvaT757ibKr3eQpXED8SEooK527W/xZwoKL39G4jT47zHxca/KiMP3Bk3cUP+Q5ODk+JOjKiUw2crzuDtF27gASP7P48FjJdnkdsqJOeoRsGyolGlM+6YbjAMf++oz4PDDdOLIFP8fQcTBVZUT2ZLH6gmt0DH8S6EmaztGDxva58IVptRj32PK0lY33KQ68i8v2a1TVZ+yMyJFw7Z5fXQL+2WzBIv8jktrFw+Qzv6hxrdW9iIWS/aMkGfGIu4rewYy4E6Ce1cpcPrVgm6vzIxCRYUqSJmm1I4+I9LLhP2XDK6EQY7xvHurD188+6G18oLF1VFd4jv/B55/eW55xYDIQjistl4r/flDESDZjBXZrlUu7h7IuqPadIE1fcbNLVPbCG1gV6Z6tm/v5evrY0qZYrG+U5tPfbSRMw6M0vrMmxUE2x/I+djgT+H9hFjttvhpgNsSfDOiqQw8kHM8mntD6Koi58RtrFCuWN+//yabk7HRIf46Pw4lqZIFP1diucXyaMjYdvMcMlPX/aWWHFI8yRKGWOg7QtJ0xMaKEYGYblhFhciduB7d5bcZp1L6zSan68hfBtS1HPnB/xjeKFF+IF7ZCSpprTsJtdb4JD8RaNdjIICnKePuuYZqbT0zVvMfMqdbkGt3ZpJdeSy1tnJ/yOxx5rPkLG8631pAlNKIGGsMlX96TITh3piGGP8IIDh5yubA2jOccmjMmeOKQ14gvmYABzDbiiFlUQg8MBX5XGqzriArkXOzp3KYBlpa/IFxtzFkSOR5K0kGl3AT3+KB4Tc/lnG0uhxhdQe2+5IOvoP+UihWSIZJhS97CG0o2K2QsAu+My2SDWebaq8phpatIP5DLOLLNu+K9rxVit85IEas2LNkGUzvn/t9qcHMIDZRj12FFj6FjNI6lgqhof64xX6diIU6JNkbrJ/hWfzTAYO5EUxGmRZX8oKC3VPKwK78USs3z7nFTGXbs71lAkEZJDd5AY27FS3OpFRIGKVaPippLy+yCoL4Ar8u+AUdDu3y/8NIkmkt93kNzd4q+PXyq3qhZ/HtXjtTk2rUin6PGrDmRWTNyu6jTkmOHr9H7/DtwFo8NNzHRQD98db821V3ZrLwUAEz1vAYU4XhpdgubAqxARlt4xHRO5Zk1a0yWLrW0K2M8iq07ofVwab9jlsYakdGup9d+7xLysT2wd6mrIJpZRsXuXG6AsMelRVCOfCUaynkw5QWGc/IoZxFpA+ku9+Sw2x4v5tBYuDTOOJV7vKAyL1OF23LfVt5nYcyM+omfGfHV21uiXxt+B6rsSVR1NdMXNuG2ZMMfw47xBcvDAnHpBzhOZQik9ovm7Nw3XGhCLoV9Kl/y6A2yWe4+jhXWLsE3JtN1q9BApv8MZDnZohVlT0N8V4nlt3Fyk3zAcvOvNLhxw2ud5MIYVM1/WYIw1kRxa7/X0EnltU8Ao1KjYoPKtl2ebKQhRT4IfhoHqM9YW58S/ZS/qiyWX6/JMHkGSQ7kyrvAVhAczY9ZTVEs/Q+OqvDqRk45GifxRXLD06ylM3kuQjsNDNG/92dIxQMDxkZ1VwacsMPTPWEK79MlT/5ZZZZ9pQAtS76dS6Q6cvW/794ZV9qAQC1TjZMmurTcL+ktq5G73sDO9szDr7j20QO+XdsBo3eFWgQ9n0o5cSCMDk+izdvdYNrrg1wmDmwKj8FJenBPAf1zTiB9gu0xw/Gpm2LXcdTaoy9QGyLeSPCZ9CyXBkqSvB0kVaP/ONByNmRfvivH+zTeDrYrnn0hvyaN59SQR/RNL+Rd2HGSHI/JVqfy96pVAGU1Zh3sIgAMD0qvF2HUYCmu4dwqVrnj4J5QIBSAtb9NmlKfuTzuzZQWzRBhxt+F660FCpZJTyUtUzLn+6+TgU+K6f5crJO12M+m/GT6CuWjm0iQ5OAeOkIQbxastL0Ti5RYorccoef2Q5T8xLWc345TvrqWvbvhO6ianrQYnMm2Jdu9qSPFyV8v26Yq200yJO3ZePEt2uQj7bXxFbsmTRLx2VU7NbW7e++kJe+9twUfJiEWaGcsj8sK4iHIc0WFefTI6B6f++7tGTQH1cKQLSwNbm0TUIuCSEVhL/WZtRf4vDngmFcekNJgj1uX7uFpI4WobBqd9Tuewy4S1NmmySPYTNNbVQ9KDp3JLWUcjVzmHzwEHUEn1+xTJw5ppgBXpVO/KiVV2rhNVS2gBOckM6Vxrj/BYJJze7Qj92ryXyriML2d24VuZaUwOu8cvibHvPkiDQI+vs3+ZdxS3+Uzbjz/zLsjMjoJsh8272ju3ZtQEz+/dsJaF0jcfAQOdmf/2S58/sFyMyl+Gcw/NwCYhmIKdU8QclyUJhF7thGIVU93kUs2MGXpfTggZXwITAVP+aMBJwwjBdUFrCRNTCm6hoD5QDr2gNNpefSe99a691IkceyQaofYyUNv6CQf0F3nrYKXlTnSyWvrT7XBTvJNKUSjWV1iFiruhju5EMPmg71+IYfT5ojyJad98R0Y6CAX1bb1S2viw7zvB03MkcsJspevW2plmyG9FUyog1+WB7IeBD1AE1Q7fIBKG3TxIPn0vxCMP3CB2rUhCuIraZjS1LsgptRqqnQ/mYTCxQ2eMmBR9+LgJHHKnYmsfCrBB06bRktuzTqtxh4A+HewLvNOOonWZQcrcWeMCHmpUdGAplepq5YtH5frQQc1KxSNZ0ZaEmL2/L6FTCILPUaGkspUsCRHm7FkB7o20wnKfnc1Uj6eueSVVEKNe73bqHAtMGuDJE1F7ozd+O1+yQy/Onh1v/XeXffOlyWgpJSyKClfRQAaDTbijvMetIwTHVyi5gJcIKyjIR7l+HEnXO56GHmvLLMUnOLZ6hzZ5qy/v/IRT56R0M7aKf8FlZOh70QrjsGQSgkEXV0A5nIogYZMAHP6yIDUER6ibfexzSgt+8ljqkzEkLsrNsT8pqN6G1KlRskOem4u7O0DJp8785cSd5N0sDdFECVoLaxhUiwFYpnnBDgb2p+MVgUtj5V55LZgEj+Nx1tGGWkAG+c0/w5JDRofOhBsANBR9a1qDSoGwt5nqQyV/AOTZG4zDOiEhbxVfFJjKZQLkXtv5+Ztn4+85EpFK3nnWUEm5tVsKIVaIHgVCXbE8LzO9i5gf9bTO7l8K7GmHlgb+3vHns+vbo3i92aePqY2hN9+zwxt91gCJhOdy6/TYhpmETCywfwokN5nikSN1S9KVBwd3jDhmK4ObuRooLILdcBPUWf8Oms9pXdyJwsg7jCxRPTEBuoVUp9tPHSa2Jj+Nzj2DzYDxVCODPfkdrFCmLZzNwKkPVeT9wvr9qIp40vNkBdHxPl4fH7VRHBcB5XyYLAjTImeE93a0C2ojlgHkFTtubyWxte0ERonYI3TpBEtCp0FzNWUVTVnlCC70x8V50CGnn7bsKw9+G8Vz2Z92bNR9e6D4VSqFK3kBywXBH6+XBuXXD0N+3nS+NjRNjtbaJuASZCxJNG1EN8Bdqv2TM7YqoRSjl/CNRuGuiQhvCxUM77MmakIDCXPBhwA2+S26fxDn5Tq9Zn4uvQQH7SfsqH4kY3V4gk9FnsdVWOsdRit50MypUof3uksj29OYY43k42MIvU/IqNeYGaaIxVJhg5OeNTyj+9HoabDZ+7dOzEzE2BJtS7ApcqWd3c9rIrHoLiFG80bBP26zRVTW8ZKhgX/OuJKAZlvk/lTp+x74DSL3UO5tnblLaMs3Egr1gztvHjOIHlBTHL/bZEbrGWgrixnbfc9afAZFphWwacIyWnKHjKMeI+TK5oHnXQo2o+FSEGHMTS2KF+dwDaY1WpAgz8WT0pU9qOkS1RZSBGCgHsXrz8I2uAy4qnfssSmM8rAJ/kOdgx78JMj+GV+J2MJ/phCrBh8l/Q9GeFtoOr++xFLN6qG8aIJOieON1j9mKThdLvY9ubQsrbS8iGzKVS2B45wr9U7hPTKXU8AHamOMmkMenL+1tjqiMHVyXdUV9arQAO/j+lIyEkcn+4h0IDdV8DJMnH2C0UdQ8AJkKC/3G5+/zGWEIo31Khq/QM98NlnMQ+iCdVi1hu/WgboMtNQleWl+jTtnxfqCYF4LvtRJal1L/OrHovNd0eQrptY889UdaaYOlEd43rnk9ldzIIO6X74mkLNgMMEpybs2xffxWYMpixWDcRf5g/f1+UhZhnaVQ7GK/+4CByl56OgUq17x7UqWtRYPF52xvpYEx8EiKyk+QuLbC7KCHwcsAJocJskY1O+8ffNAEgOxHPZDoltHAQLjWCIbEKjn645jqblzEFw3VoF7spYW6nV23miPrWKea1mEoufYy9BzteK6KZZ/lVkAKbDRP3dLQtanYY8Esl4VmsulvM5ey11HaSoAjx2dOaJNNji1Ka5xZKne59xLy3vzG7yH3PIEzMyFih+7on0QvSwAXaszE5VWMPfYCsB7bGoxy+qZA9sYQ64xmLHGbgsr4uGrzPJa3K0/cIGsh6TD1neFy5RTuFbSw5V1C/99pjv8tJbcbL6BjdZLgGEbAIKCXcJSXTGaBNgPAghIXvn6Xblp5cYeemdPW+aG1W/fQZdC7W0QZWT3b5MMY7x9/61xGAboG86Bg7a3qGicy+2KWh7mN1qIl0q/ELyQ7KOT7DnDBJiA9Zzt59LHoL5TzUSTFL/RbQgOV95XiAMILKadUgWFDEwbg5eRlxH8a7j219baUYzxv6HW7T0wCw2SGFe8VqpbCuA++NC4FIwrAm3+CKqmX5LneKXg7Xs6iDvvdmQnmATshi3BoLTu8LUqK77HEiEDk+4Mpfr0JsiGbNV+uWqmW9RQENk/5YC++H3488Dubycoe2ZsweFhiZyAAAOLSOpLKRQWF6GrUamOxSwuCH29iOmzvRCXmXpgjAT7/Jh7fJRLOKZm5++Ajeuth3XGnIBgz8HBwn3GNfzTOcQJdIGBM2xitfnb2OR94eVRuDWb4hS0o5n6P8IzMszeIi85nwWX69s3guyJGq5XTDXi5ijS7vdfeYKv0j/GD2EfoHF8xY7avFtoTgA9thKgihbF+5775OQddEqs+PKaiDCGgUzgbm/JRFj1R2Cvva1kJ6qOiGn7zMvLAUuEx3vy2kPudF63ZcCiSPXHLzt0yZ+udQdOhtpkS8fuFdoJ6gZInbsY6Y9NnHx12Qqr/wHDjIRgl2hGgn2Rj/4d9R9TEAT8nM/2CkwI+QRUqO4tKFUugfNucICKqdNoNP8UxmZI/Pvwr/4Lx9oV7dke0GcnAzBygRGWkcSCnDXtSbFsCb5/iBprou7mUdLDpdudk56B2syONkBIK9XDsiusYk+CNiBV/5V4p+J1tC/zo//VSi/5zoOt46TTbay7ucKDzJMZPIALTmdAehZzfA0az+QeH4RZ/pWuIVLyN2mqFVpXoszCP+L04lI6kWAImhPAJd+L80IEhBgzByg/oCEiiHlkUmB8eqB5GrC/9QHByDoJ8wrZVBw/pl67KhYNdM/saxplvbN3sQ+rmFb4LQ+fGCYKvOCBvYFgXzmPIFR4UJclxqLRwEFAULGtAZkWgvWreoN7mc8Ln4bedsRrNypbIYT4Ysz/OXiJ0P0iu1H4A4FkfCetQXyvjTXPjVeqNVYvQ/m90n/cB5+4nkzIOAMwGnQ2EBTexBoHRCDUr1BV/p56MV29xa3V8wNXQ4JX/JkGZu55EG8/RoXlY2RxOxbZU0qX0GIf4H//FaZp63gUtRptYRVVYhj+IUe2d0iPAyLuPzDSs2/OTz4nc3ERj8gRAvCtsye3zOvIJNE6TFRmpg0rxJYnMCHX/ndzR6k7MupI6rzQGl9210YhMnNlzgLqDgft1vwKNfy8tW1O4APhWmmhnjfuAqJ+3dSrm5rksU4NfYBOkI2t9WPQ1DjaFAS5DLg+T9oYmPkvs3OO/elm6SoIwQLSmrUStAhR74iVnXXGV3TNXVCIKpzwtcNHH6wAAAAAAAA==" alt="" style="width:24px;height:24px;object-fit:contain"> <span>' + { ar: "الموقع الرئيسي", en: "Home", fr: "Accueil", de: "Startseite", tr: "Ana sayfa" }[LANG] + "</span>";
    var _pf = document.getElementById("play-feedback-link");
    if (_pf) _pf.innerHTML = '<img src="data:image/webp;base64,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" alt="" style="width:24px;height:24px;object-fit:contain"> <span>' + { ar: "الملاحظات", en: "Feedback", fr: "Avis", de: "Rückmeldung", tr: "Geri bildirim" }[LANG] + "</span>"; setStartLabel("daily-btn", t("daily"));
