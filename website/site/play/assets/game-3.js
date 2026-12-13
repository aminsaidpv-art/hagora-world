
  function pointerX(e) {
    var rect = canvas.getBoundingClientRect();
    return (e.clientX - rect.left) / rect.width * W;
  }
  canvas.addEventListener("pointermove", function (e) {
    aimX = pointerX(e);
    if (!playing || paused || over || toolMode) return;
    var rect = canvas.getBoundingClientRect();
    var py = (e.clientY - rect.top) / rect.height * H;
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      var dx = b.x - aimX, dy = b.y - py;
      if (dx * dx + dy * dy < b.r * b.r && (!b.giggleUntil || nowSec > b.giggleUntil + 0.8)) {
        b.giggleUntil = nowSec + 0.55;
        giggle(700 + b.level * 60, 0.12);
        particles.push({ x: b.x, y: b.y - b.r, vx: (Math.random() - 0.5) * 40, vy: -70, life: 0.8, color: "#ff5d8f" });
        break;
      }
    }
  });
  var activePointerId = null;
  canvas.addEventListener("pointerdown", function (e) {
    if (activePointerId !== null) return;
    activePointerId = e.pointerId;
    ensureAudio(); aimX = pointerX(e);
  });
  canvas.addEventListener("pointercancel", function (e) {
    if (e.pointerId === activePointerId) activePointerId = null;
  });
  canvas.addEventListener("pointerup", function (e) {
    if (e.pointerId !== activePointerId) return;
    activePointerId = null;
    aimX = pointerX(e);
    if (toolMode && playing && !paused && !over) {
      var rect = canvas.getBoundingClientRect();
      var py = (e.clientY - rect.top) / rect.height * H;
      useToolAt(aimX, py);
      return;
    }
    drop();
  });
  document.addEventListener("keydown", function (e) {
    if (!playing || paused || over) return;
    ensureAudio();
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "ArrowLeft" || k === "a") { e.preventDefault(); aimX = Math.max(0, aimX - 18); }
    else if (k === "ArrowRight" || k === "d") { e.preventDefault(); aimX = Math.min(W, aimX + 18); }
    else if (k === " " || k === "ArrowDown" || k === "Enter") { e.preventDefault(); drop(); }
  });
  // ---- phone tilt: gentle nudge in the tilt direction -----------------
  var tiltBtn = document.getElementById("tilt-enable");
  var tiltStatus = document.getElementById("tilt-status");
  var tiltNeutral = null, tiltTarget = 0, tiltOn = false;
  function onOrientation(e) {
    if (e.gamma === null || e.gamma === undefined) return;
    if (tiltNeutral === null) tiltNeutral = e.gamma; // calibrate to how you hold it now
    var delta = e.gamma - tiltNeutral;
    if (Math.abs(delta) < 3) delta = 0;               // dead zone
    delta = Math.max(-28, Math.min(28, delta));
    tiltTarget = (delta / 28) * 300;                  // gentle, not a shove
  }
  function enableTilt() {
    function listen() {
      window.addEventListener("deviceorientation", onOrientation);
      tiltOn = true;
      tiltStatusKey = "tiltOn"; tiltStatus.textContent = t("tiltOn");
    }
    if (typeof window.__nativeTilt === "number") {
      tiltStatusKey = "tiltNative"; tiltStatus.textContent = t("tiltNative");
      tiltOn = true;
    } else if (typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission().then(function (res) {
        if (res === "granted") listen();
        else { tiltStatusKey = "tiltDenied"; tiltStatus.textContent = t("tiltDenied"); }
      }).catch(function () { tiltStatusKey = "tiltBlocked"; tiltStatus.textContent = t("tiltBlocked"); });
    } else if (typeof DeviceOrientationEvent !== "undefined") {
      listen();
    } else {
      tiltStatusKey = "tiltUnavailable"; tiltStatus.textContent = t("tiltUnavailable");
    }
  }
  tiltBtn.addEventListener("click", function () {
    if (tiltOn) { // recalibrate neutral to current hold
      tiltNeutral = null;
      tiltTarget = 0;
    } else {
      enableTilt();
    }
  });

  document.getElementById("again").addEventListener("click", function () {
    paused = false;
    if (dailyMode) {
      var ch = todaysChallenge();
      dailyGoalLevel = ch.level; dailyDropsLeft = ch.drops; dailyStageId = ch.stageId;
      applyTheme(ch.stageId);
      updateScoreLabel();
    }
    document.querySelector("#overlay .big").textContent = t("gameOver");
    document.getElementById("again").textContent = t("playAgain");
    start();
    applyMusic();
  });
  window.addEventListener("resize", fitCanvas);

  // ---- start screen + settings wiring ----------------------------------
  var startScreen = document.getElementById("start-screen");
  var settingsScreen = document.getElementById("settings-screen");
  var confirmScreen = document.getElementById("confirm-screen");
  function spriteTag(name, size) {
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[name])
      return '<img src="' + ANIMAL_SPRITES[name].base + '" alt="" style="width:' + size + 'px;height:' + size + 'px">';
    return "";
  }
  function refreshStartScreen() {
    var icons = FRUITS.map(function (f, i) { return setItem(i).emoji; });
    document.getElementById("start-title").textContent = icons[10] + " " + t("title") + (TRIAL_ALL_UNLOCKED ? " " + t("trial") : "");
    document.getElementById("evolution-label").textContent = t("evolution");
    document.getElementById("start-stage-chip").textContent = t("evolutionStage")(STAGE_ICONS[currentTheme], stageName(currentTheme));
    document.getElementById("start-chain").innerHTML = chainSprites(FRUITS.map(function (f, i) { return setItem(i).name; }));
    document.getElementById("start-sub").textContent =
      t("startSub")(shapeName(setItem(10).name), icons[10]);
    document.getElementById("album-btn").textContent = t("albumTitle");
    document.getElementById("feedback-open").textContent = t("feedbackTile");
    document.getElementById("start-best").textContent =
      best > 0 ? t("bestScore")(best) : "";
    document.getElementById("start-stats").innerHTML =
      '<div class="mini-stats">' +
      '<div class="mini-stat"><b>' + t("timesShort")(stats.watermelons) + '</b><span>' + t("biggestShort") + "</span></div>" +
      '<div class="mini-stat"><b>×' + fmtNum(Math.max(stats.bestCombo, 1)) + '</b><span>' + t("comboShort") + "</span></div>" +
      '<div class="mini-stat"><b>' + fmtNum(stats.games) + '</b><span>' + t("gamesShort") + "</span></div></div>";
    var history = loadHistory();
    document.getElementById("start-history").innerHTML = history.length
      ? '<div class="history-chips"><span>' + t("lastRuns").replace("<br>", "") + "</span>" + history.map(function (h) {
          var hs = THEME_SETS[h.theme || ""]; return '<span class="history-chip">' + (hs ? hs[h.maxLevel].emoji : FRUITS[h.maxLevel].icon) + " " + t("points")(h.score) + "</span>";
        }).join("") + "</div>"
      : "";
    document.getElementById("daily-btn").textContent = t("daily");
    var run = loadRun();
    document.getElementById("continue-btn").classList.toggle(
      "hidden", !(run && run.balls && run.balls.length));
    if (run && run.balls && run.balls.length) {
      document.getElementById("continue-btn").textContent = t("continueRun")(run.score);
    }
  }
  refreshStartScreen();
  var hud = document.getElementById("hud");
  var evolutionEl = document.getElementById("evolution");
  var pauseScreen = document.getElementById("pause-screen");
  function showGameUI(show) {
    hud.classList.toggle("hidden", !show);
    evolutionEl.classList.toggle("hidden", !show);
    document.getElementById("tools").classList.toggle("hidden", !show);
    fitCanvas();
  }
  ["hammer", "bomb"].forEach(function (name) {
    document.getElementById("tool-" + name).addEventListener("click", function () {
      if (!playing || paused || over || tools[name] <= 0) return;
      ensureAudio();
      toolMode = toolMode === name ? null : name;
      refreshTools();
    });
  });
  document.getElementById("tool-shake").addEventListener("click", function () {
    if (!playing || paused || over || tools.shake <= 0) return;
    ensureAudio();
    clearUndo();
    tools.shake--;
    balls.forEach(function (b) {
      b.vx += (Math.random() - 0.5) * 520;
      b.vy -= 140 + Math.random() * 220;
    });
    tone(90, 0.45, "triangle", 0.25, 55);
    vibrate([60, 40, 60, 40, 60]);
    refreshTools();
    saveRun();
  });
  document.getElementById("tool-shrink").addEventListener("click", function () {
    if (!playing || paused || over || tools.shrink <= 0) return;
    ensureAudio();
    clearUndo();
    tools.shrink--;
    balls.forEach(function (b) { b.r = Math.max(10, b.r * 0.84); });
    tone(1200, 0.35, "sine", 0.16, 500);
    vibrate(45);
    refreshTools();
    saveRun();
  });
  document.getElementById("tool-swap").addEventListener("click", function () {
    if (!playing || paused || over || tools.swap <= 0) return;
    ensureAudio();
    clearUndo();
    var tmp = current; current = next; next = tmp;
    tools.swap--;
    toolMode = null;
    refreshTools();
    updateBar();
    bubblePop(900, 0.16);
    saveRun();
  });
  document.getElementById("tool-undo").addEventListener("click", function () {
    if (!playing || paused || over || !undoSnapshot) return;
    ensureAudio();
    undoDrop();
  });
  function exitToStart() {
    saveRun(); // keep the run so it can be continued
    playing = false;
    paused = false;
    overlay.classList.remove("show");
    pauseScreen.classList.add("hidden");
    settingsScreen.classList.add("hidden");
    confirmScreen.classList.add("hidden");
    showGameUI(false);
    refreshStartScreen();
    startScreen.classList.remove("hidden");
    applyMusic(); // music only in gameplay
    start();
  }
  var confirmReturnToPause = false;
  function askExit() {
    if (!playing || over) { exitToStart(); return; }
    confirmReturnToPause = !pauseScreen.classList.contains("hidden");
    paused = true;
    pauseScreen.classList.add("hidden");
    confirmScreen.classList.remove("hidden");
    applyMusic();
  }
  function cancelExit() {
    confirmScreen.classList.add("hidden");
    if (confirmReturnToPause && playing && !over) {
      pauseScreen.classList.remove("hidden");
      paused = true;
    } else {
      paused = false;
    }
    confirmReturnToPause = false;
    applyMusic();
  }
  // leaving the app pauses music (and the run); coming back resumes music
  var hiddenPause = false;
  window.__onHide = function () {
    if (music) music.pause();
    if (playing && !over && !paused) { paused = true; hiddenPause = true; saveRun(); }
  };
  window.__onShow = function () {
    if (hiddenPause) {
      hiddenPause = false;
      pauseScreen.classList.remove("hidden");
    }
    applyMusic();
  };
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) window.__onHide();
    else window.__onShow();
  });
  // Android back gesture/button: never quit mid-game by accident
  window.__onBack = function () {
    if (!confirmScreen.classList.contains("hidden")) {
      cancelExit();
    } else if (!settingsScreen.classList.contains("hidden")) {
      closeSettings();
    } else if (!document.getElementById("missions-screen").classList.contains("hidden")) {
      document.getElementById("missions-screen").classList.add("hidden");
    } else if (!document.getElementById("daily-screen").classList.contains("hidden")) {
      document.getElementById("daily-screen").classList.add("hidden");
    } else if (!document.getElementById("album-screen").classList.contains("hidden")) {
      document.getElementById("album-screen").classList.add("hidden");
    } else if (!document.getElementById("themes-screen").classList.contains("hidden")) {
      document.getElementById("themes-screen").classList.add("hidden");
    } else if (!pauseScreen.classList.contains("hidden")) {
      pauseScreen.classList.add("hidden");
      paused = false;
      applyMusic();
    } else if (playing && over) {
      exitToStart();
    } else if (playing && !over) {
      askExit();
    } else if (window.Android && Android.exitApp) {
      saveRun();
      Android.exitApp();
    }
  };
  document.getElementById("confirm-exit").addEventListener("click", exitToStart);
  document.getElementById("cancel-exit").addEventListener("click", cancelExit);
  document.getElementById("play").addEventListener("click", function () {
    selectedTheme = currentTheme;
    renderThemes();
    document.getElementById("themes-screen").classList.remove("hidden");
  });
  document.getElementById("daily-btn").addEventListener("click", function () {
    refreshDailyScreen();
    document.getElementById("daily-screen").classList.remove("hidden");
  });
  document.getElementById("daily-cancel").addEventListener("click", function () {
    document.getElementById("daily-screen").classList.add("hidden");
  });
  document.getElementById("daily-start").addEventListener("click", function () {
    ensureAudio();
    document.getElementById("daily-screen").classList.add("hidden");
    clearRun();
    dailyMode = true;
    var ch = todaysChallenge();
    dailySeed = ch.seed;
    dailyIndex = 0;
    dailyGoalLevel = ch.level;
    dailyDropsLeft = ch.drops;
    dailyStageId = ch.stageId;
    applyTheme(ch.stageId);
    playing = true;
    paused = false;
    startScreen.classList.add("hidden");
    showGameUI(true);
    start();
    updateScoreLabel();
    popups.push({ x: W / 2, y: 200, text: "🎯 " + challengeGoalText(ch), life: 2.4 });
    applyMusic();
  });
  document.getElementById("missions-btn").addEventListener("click", function () {
    renderMissions();
    document.getElementById("missions-screen").classList.remove("hidden");
  });
  document.getElementById("close-missions").addEventListener("click", function () {
    document.getElementById("missions-screen").classList.add("hidden");
  });
  var FRUIT_EMOJI = ["🍒","🍓","🍇","🍊","🟠","🍎","🍐","🍑","🍍","🍈","🍉"];
  var albumTheme = null;
  function renderAlbum() {
    if (albumTheme === null) albumTheme = currentTheme;
    var tabs = ["", "theme-sea", "theme-desert", "theme-night",
                "theme-snow", "theme-candy", "theme-farm", "theme-jungle"].map(function (id) {
      return { id: id, label: STAGE_ICONS[id] + " " + stageName(id) };
    });
    document.getElementById("album-tabs").innerHTML = tabs.map(function (t) {
      return '<button type="button" class="album-tab' + (albumTheme === t.id ? " active" : "") +
        '" data-album-theme="' + t.id + '">' + t.label + "</button>";
    }).join("");
    document.querySelectorAll(".album-tab").forEach(function (btn) {
      btn.addEventListener("click", function () { albumTheme = btn.dataset.albumTheme; renderAlbum(); });
    });
    var set = THEME_SETS[albumTheme] || null;
    var album = albumFor(albumTheme);
    var reachedBefore = stats.stageMax[albumTheme] || 0;
    document.getElementById("album-grid").innerHTML = FRUITS.map(function (f, i) {
      var c = i <= 4 ? (album.drop[i] || 0) : (album.made[i] || 0);
      var locked = c === 0 && i > 4 && reachedBefore < i;
      var emoji = set ? set[i].emoji : FRUIT_EMOJI[i];
      var nm = set ? set[i].name : f.name;
      if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[nm]) emoji = '<img class="a-sprite" src="' + ANIMAL_SPRITES[nm].base + '" alt="" style="--s:' + spriteBoost(nm) + '">';
      var name = shapeName(set ? set[i].name : f.name);
      return '<div class="album-item' + (locked ? " locked" : "") + '">' +
        '<div class="a-emoji">' + (locked ? "❓" : emoji) + "</div>" +
        '<div class="a-name">' + (locked ? (LANG === "en" ? "???" : "؟؟؟") : name) + "</div>" +
        '<div class="a-count">' + (c > 0 ? (i <= 4 ? t("droppedTimes")(c) : t("madeTimes")(c)) : ((locked || reachedBefore < i) ? t("notReachedYet") : t("reachedBefore"))) + "</div></div>";
    }).join("") + '<div class="screen-sub" style="grid-column:1/-1; margin-top:2px; font-size:12px;">' + t("albumNote") + '</div>';
  }
  document.getElementById("album-btn").addEventListener("click", function () {
    albumTheme = currentTheme;
    renderAlbum();
    document.getElementById("album-screen").classList.remove("hidden");
  });
  document.getElementById("close-album").addEventListener("click", function () {
    document.getElementById("album-screen").classList.add("hidden");
  });
  var THEMES = ["", "theme-sea", "theme-desert", "theme-night",
                "theme-snow", "theme-candy", "theme-farm", "theme-jungle"]
    .map(function (id) { return { id: id }; });
  function stageUnlocked(idx) {
    if (idx === 0) return true;
    // stages unlock strictly in order: finish the previous stage first
    if (!stageUnlocked(idx - 1)) return false;
    var prev = THEMES[idx - 1].id;
    if ((stats.stageMax[prev] || 0) >= 10) return true;
    // stages legitimately unlocked earlier stay unlocked, in order only
    return stats.unlockedStages.indexOf(THEMES[idx].id) >= 0 &&
      (stats.stageMax[prev] || 0) >= 10;
  }
  function applyTheme(id) {
    currentTheme = id;
    document.body.className = id;
    storeSet("suika-theme", id);
    lastBarKey = "";
  }
  applyTheme(currentTheme);
  function stageItem(themeId, level) {
    var set = THEME_SETS[themeId];
    return set ? set[level] : { name: FRUITS[level].name, emoji: FRUITS[level].icon };
  }
  var selectedTheme = null;
  var STAGE_COLORS = ["#b2f2bb", "#a5d8ff", "#ffe8cc", "#3b3b63", "#e7f5ff", "#ffd6e7", "#e9fac8", "#c3fae8"];
  function renderThemes() {
    if (selectedTheme === null) selectedTheme = currentTheme;
    var current = selectedTheme;
    document.getElementById("themes-sub").textContent = t("stagesSub");
    document.getElementById("themes-list").innerHTML = THEMES.map(function (th, idx) {
      var un = stageUnlocked(idx);
      var goal = stageItem(th.id, 10);
      var reached = stats.stageMax[th.id] || 0;
      var prevGoal = idx > 0 ? stageItem(THEMES[idx - 1].id, 10) : goal;
      var status = !un
        ? t("lockedStatus")(prevGoal.emoji, shapeName(prevGoal.name))
        : (reached >= 10 ? t("completedGoal")(goal.emoji, shapeName(goal.name))
                         : t("goalStatus")(goal.emoji, shapeName(goal.name), reached > 0 ? stageItem(th.id, reached).emoji : ""));
      var art = spriteTag(goal.name, 54);
      var state = !un ? '<span class="stage-state">🔒</span>'
        : current === th.id ? '<span class="stage-state sel">' + t("selected") + "</span>"
        : reached >= 10 ? '<span class="stage-state done">✓</span>' : "";
      return '<button type="button" class="theme-btn' + (current === th.id ? " active" : "") + (un ? "" : " locked") +
        '" data-theme="' + th.id + '" style="background:' + STAGE_COLORS[idx] + (idx === 3 ? ";color:#e7e7ff" : "") + '">' +
        '<span class="stage-num">' + fmtNum(idx + 1) + "</span>" + state +
        (art ? '<img class="stage-art" src="' + ANIMAL_SPRITES[goal.name].base + '" alt="">' : '<span class="stage-art">' + goal.emoji + "</span>") +
        '<span class="stage-name">' + STAGE_ICONS[th.id] + " " + stageName(th.id) + "</span>" +
        '<span class="t-status">' + status + "</span></button>";
    }).join("");
    document.getElementById("start-stage").textContent = t("startStageNamed")(stageName(current));
    document.querySelectorAll(".theme-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = THEMES.findIndex(function (x) { return x.id === btn.dataset.theme; });
        if (!stageUnlocked(idx)) return;
        selectedTheme = btn.dataset.theme;
        renderThemes();
      });
    });
  }
  document.getElementById("start-stage").addEventListener("click", function () {
    var themeId = selectedTheme === null ? currentTheme : selectedTheme;
    var idx = THEMES.findIndex(function (x) { return x.id === themeId; });
    if (!stageUnlocked(idx)) return;
    applyTheme(themeId);
    document.getElementById("themes-screen").classList.add("hidden");
    ensureAudio();
    dailyMode = false;
    updateScoreLabel();
    clearRun();
    playing = true;
    paused = false;
    startScreen.classList.add("hidden");
    showGameUI(true);
    start();
    refreshStartScreen();
    renderEvolution();
    applyMusic();
  });
  document.getElementById("close-themes").addEventListener("click", function () {
    document.getElementById("themes-screen").classList.add("hidden");
  });
  document.getElementById("share-btn").addEventListener("click", function () {
    var text = "🍉 " + t("title") + "\n" +
      (dailyMode ? t("shareDaily") : t("shareNormal")) +
      "\n" + t("shareScore")(score) +
      "\n" + t("shareBiggest")(setItem(maxLevelReached).emoji, shapeName(setItem(maxLevelReached).name)) +
      "\n" + t("shareChallenge");
    if (window.Android && Android.shareText) {
      Android.shareText(text);
    } else if (navigator.share) {
      navigator.share({ text: text }).catch(function () {
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(text).then(function () {
            var btn = document.getElementById("share-btn");
            var old = btn.textContent; btn.textContent = t("copied");
            setTimeout(function () { btn.textContent = old; }, 1600);
          }).catch(function () {});
      });
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        var btn2 = document.getElementById("share-btn");
        var old2 = btn2.textContent; btn2.textContent = t("copied");
        setTimeout(function () { btn2.textContent = old2; }, 1600);
      }).catch(function () {});
    }
  });
  document.getElementById("continue-btn").addEventListener("click", function () {
    var run = loadRun();
    if (!run) return;
    ensureAudio();
    playing = true;
    paused = false;
    startScreen.classList.add("hidden");
    showGameUI(true);
    start(true); // keep saved run + banked tools; state restored below
    if (typeof run.theme === "string") applyTheme(run.theme);
    score = run.score || 0;
    current = run.current; next = run.next;
    bestAtRunStart = isFinite(run.bestAtRunStart) ? run.bestAtRunStart : best;
    nextMilestone = isFinite(run.nextMilestone) && run.nextMilestone > 0 ? run.nextMilestone : 300;
    dangerTimer = isFinite(run.dangerTimer) ? Math.max(0, run.dangerTimer) : 0;
    aimX = isFinite(run.aimX) ? run.aimX : W / 2;
    dailyMode = !!run.dailyMode;
    if (dailyMode) {
      dailySeed = run.dailySeed || 0; dailyIndex = run.dailyIndex || 0;
      var ch = todaysChallenge();
      dailyGoalLevel = isFinite(run.dailyGoalLevel) ? run.dailyGoalLevel : ch.level;
      dailyDropsLeft = isFinite(run.dailyDropsLeft) ? run.dailyDropsLeft : ch.drops;
      dailyStageId = typeof run.dailyStageId === "string" ? run.dailyStageId : (run.theme || "");
      updateScoreLabel();
    } else {
      updateScoreLabel();
    }
    maxLevelReached = isFinite(run.maxLevel) ? run.maxLevel : 0;
    if (run.tools && typeof run.tools === "object") {
      ["hammer", "bomb", "swap", "shake", "shrink"].forEach(function (n) {
        if (isFinite(run.tools[n]) && run.tools[n] >= 0) tools[n] = run.tools[n];
      });
    }
    refreshTools();
    balls = run.balls.map(function (sb) {
      var b = makeBall(sb.level, sb.x, sb.y);
      if (isFinite(sb.r) && sb.r >= 10) b.r = sb.r;
      b.vx = isFinite(sb.vx) ? sb.vx : 0;
      b.vy = isFinite(sb.vy) ? sb.vy : 0;
      b.age = isFinite(sb.age) ? sb.age : 3;
      b.lastTouched = nowSec;
      if (b.level > maxLevelReached) maxLevelReached = b.level;
      return b;
    });
    renderEvolution();
    updateBar();
    applyMusic();
  });
  document.getElementById("exit-btn").addEventListener("click", askExit);
  document.getElementById("overlay-exit").addEventListener("click", exitToStart);
  document.getElementById("pause-exit").addEventListener("click", askExit);
  document.getElementById("pause-btn").addEventListener("click", function () {
    if (!playing || over) return;
    paused = true;
    renderEvolution();
    pauseScreen.classList.remove("hidden");
    applyMusic();
  });
  document.getElementById("resume").addEventListener("click", function () {
    pauseScreen.classList.add("hidden");
    paused = false;
    applyMusic();
  });
  document.getElementById("pause-restart").addEventListener("click", function () {
    pauseScreen.classList.add("hidden");
    paused = false;
    if (dailyMode) {
      var ch = todaysChallenge();
      dailyGoalLevel = ch.level; dailyDropsLeft = ch.drops; dailyStageId = ch.stageId;
      applyTheme(ch.stageId);
      updateScoreLabel();
    }
    start();
    applyMusic();
  });
  var settingsReturnToPause = false;
  document.getElementById("pause-settings").addEventListener("click", function () {
    settingsReturnToPause = true;
    pauseScreen.classList.add("hidden");
    openSettings();
  });
  function openSettings() {
    paused = true;
    settingsScreen.classList.remove("hidden");
    applyMusic();
  }
  function closeSettings() {
    settingsScreen.classList.add("hidden");
    if (settingsReturnToPause && playing && !over) {
      pauseScreen.classList.remove("hidden");
      paused = true;
    } else if (playing) {
      paused = false;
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
      dailyMode ? t("dropsLeft")(Math.max(dailyDropsLeft, 0)) : t("score");
  }
  function refreshDailyScreen() {
    var todayStr = localDateStr();
    var dailyBest = safeStoredJSON("suika-daily-best", null);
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
  document.getElementById("feedback-open").addEventListener("click", function () {
    refreshFeedbackText();
    document.getElementById("feedback-screen").classList.remove("hidden");
  });
  document.getElementById("close-feedback").addEventListener("click", function () {
    document.getElementById("feedback-screen").classList.add("hidden");
  });
  document.querySelectorAll(".feedback-type").forEach(function (btn) {
    btn.addEventListener("click", function () {
      feedbackType = btn.dataset.feedbackType;
      document.querySelectorAll(".feedback-type").forEach(function (b) { b.classList.toggle("active", b === btn); });
    });
  });
  document.getElementById("feedback-send").addEventListener("click", function () {
    var msgEl = document.getElementById("feedback-message");
    var emailEl = document.getElementById("feedback-email");
    var statusEl = document.getElementById("feedback-status");
    var message = msgEl.value.trim();
    if (!message) { statusEl.textContent = t("feedbackEmpty"); return; }
    try { localStorage.setItem("hagora-feedback-draft", JSON.stringify({ type: feedbackType, message: message, email: emailEl.value.trim() })); } catch (e) {}
    if (!WEB3FORMS_ACCESS_KEY) { statusEl.textContent = t("feedbackUnavailable"); return; }
    statusEl.textContent = t("feedbackSending");
    fetch("https://api.web3forms.com/submit", {
      method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ access_key: WEB3FORMS_ACCESS_KEY, subject: "Hagora World feedback (" + feedbackType + ")",
        message: message, email: emailEl.value.trim() || undefined, feedback_type: feedbackType,
        language: LANG, stage: currentTheme, version: "6.3", platform: navigator.userAgent })
    }).then(function (r) { return r.json(); }).then(function (data) {
      if (data && data.success) {
        statusEl.textContent = t("feedbackSent"); msgEl.value = ""; emailEl.value = "";
        try { localStorage.removeItem("hagora-feedback-draft"); } catch (e) {}
      } else statusEl.textContent = t("feedbackError");
    }).catch(function () { statusEl.textContent = t("feedbackError"); });
  });
  try {
    var draft = JSON.parse(localStorage.getItem("hagora-feedback-draft") || "null");
    if (draft) {
      document.getElementById("feedback-message").value = draft.message || "";
      document.getElementById("feedback-email").value = draft.email || "";
    }
  } catch (e) {}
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
  var CLOUD_SCHEMA_VERSION = 1;
  var cloudUser = null, cloudAuth = null, cloudDb = null;
  var cloudStatusKey = null, cloudStatusArg = null;
  var cloudLastHash = "", cloudLastSyncAt = 0, cloudSyncTimer = null;
  var cloudMergedForUid = "", cloudBusy = false;
  try { cloudLastSyncAt = +(localStorage.getItem("hagora-cloud-last-sync") || 0) || 0; } catch (e) {}
  function cloudEnabled() { return !TRIAL_ALL_UNLOCKED; }
  function cloudConfigured() {
    return cloudEnabled() && !!window.HAGORA_FIREBASE_CONFIG &&
      typeof window.HAGORA_FIREBASE_CONFIG === "object" &&
      !!window.HAGORA_FIREBASE_CONFIG.apiKey && !!window.HAGORA_FIREBASE_CONFIG.projectId;
  }
  function cloudClone(v) {
    if (v === undefined || v === null) return v === undefined ? null : null;
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return null; }
  }
  function cloudNum(v) { return isFinite(v) && v > 0 ? +v : 0; }
  // Firestore rejects empty-string field names anywhere in a document.
  // Locally the garden stage id is "" (stats.stageMax[""]), and legacy
  // album data may also use "" (albumFor() itself stores "garden").
  // So before a Firestore write, stats.stageMax / stats.album encode the
  // garden stage as "garden"; on read/merge/apply, stageMax "garden" is
  // restored to "" (the local id) while album stays "garden" (its local
  // key). Any other empty key anywhere is encoded generically and
  // restored on read, so no empty field name can reach Firestore.
  var CLOUD_EMPTY_KEY = "hagora-empty-key";
  function cloudWarn(where, err) {
    try {
      console.warn("[hagora cloud] " + where,
        err && err.code ? err.code : "",
        err && err.message ? err.message : String(err || ""));
    } catch (e) {}
  }
  function cloudEncodeEmptyKeys(v) {
    if (Array.isArray(v)) return v.map(cloudEncodeEmptyKeys);
    if (!v || typeof v !== "object") return v;
    var out = {};
    Object.keys(v).forEach(function (k) {
      var key = k === "" ? CLOUD_EMPTY_KEY : k;
      var val = cloudEncodeEmptyKeys(v[k]);
      if (out[key] === undefined) out[key] = val;
      else if (isFinite(out[key]) && isFinite(val)) out[key] = Math.max(out[key], val);
      // on a sentinel collision keep the first value rather than crash
    });
    return out;
  }
  function cloudDecodeEmptyKeys(v) {
    if (Array.isArray(v)) return v.map(cloudDecodeEmptyKeys);
    if (!v || typeof v !== "object") return v;
    var out = {};
    Object.keys(v).forEach(function (k) {
      var key = k === CLOUD_EMPTY_KEY ? "" : k;
      var val = cloudDecodeEmptyKeys(v[k]);
      if (out[key] === undefined) out[key] = val;
      else if (isFinite(out[key]) && isFinite(val)) out[key] = Math.max(out[key], val);
    });
    return out;
  }
  // Local shape -> Firestore-safe shape (never mutates the input).
  function cloudSanitize(data) {
    var out = cloudClone(data) || {};
    var st = out.stats;
    if (st && typeof st === "object" && !Array.isArray(st)) {
      if (st.stageMax && typeof st.stageMax === "object" && !Array.isArray(st.stageMax)
          && Object.prototype.hasOwnProperty.call(st.stageMax, "")) {
        st.stageMax.garden = Math.max(cloudNum(st.stageMax.garden), cloudNum(st.stageMax[""]));
        delete st.stageMax[""];
      }
      if (st.album && typeof st.album === "object" && !Array.isArray(st.album)) {
        st.album = cloudMergeAlbum(st.album, {}); // canonicalizes "" -> "garden"
      }
    }
    return cloudEncodeEmptyKeys(out);
  }
  // Firestore shape -> local shape (never mutates the input; idempotent
  // on already-local data, so merged/local payloads pass through safely).
  function cloudRestore(data) {
    var out = cloudDecodeEmptyKeys(cloudClone(data) || {});
    var st = out.stats;
    if (st && typeof st === "object" && !Array.isArray(st)) {
      if (st.stageMax && typeof st.stageMax === "object" && !Array.isArray(st.stageMax)
          && Object.prototype.hasOwnProperty.call(st.stageMax, "garden")) {
        st.stageMax[""] = Math.max(cloudNum(st.stageMax[""]), cloudNum(st.stageMax.garden));
        delete st.stageMax.garden;
      }
      if (st.album && typeof st.album === "object" && !Array.isArray(st.album)) {
        st.album = cloudMergeAlbum(st.album, {}); // album local key is "garden"
      }
    }
    return out;
  }
  function cloudMaxArr(a, b) {
    a = Array.isArray(a) ? a : []; b = Array.isArray(b) ? b : [];
    var out = [], n = Math.max(a.length, b.length);
    for (var i = 0; i < n; i++) out.push(Math.max(cloudNum(a[i]), cloudNum(b[i])));
    return out;
  }
  function cloudMergeAlbum(a, b) {
    var out = {};
    [a, b].forEach(function (src) {
      if (!src || typeof src !== "object" || Array.isArray(src)) return;
      Object.keys(src).forEach(function (rawTheme) {
        var theme = rawTheme === "" ? "garden" : rawTheme;
        var entry = src[rawTheme];
        if (!out[theme]) out[theme] = { drop: [], made: [] };
        if (entry && typeof entry === "object" && !Array.isArray(entry)) {
          out[theme].drop = cloudMaxArr(out[theme].drop, entry.drop);
          out[theme].made = cloudMaxArr(out[theme].made, entry.made);
          Object.keys(entry).forEach(function (k) {
            if (k === "drop" || k === "made") return;
            if (Array.isArray(entry[k])) out[theme][k] = cloudMaxArr(out[theme][k], entry[k]);
            else if (isFinite(entry[k])) out[theme][k] = Math.max(cloudNum(out[theme][k]), cloudNum(entry[k]));
            else if (out[theme][k] === undefined) out[theme][k] = cloudClone(entry[k]);
          });
        }
      });
    });
    return out;
  }
  function cloudMergeStats(a, b) {
    a = (a && typeof a === "object" && !Array.isArray(a)) ? a : {};
    b = (b && typeof b === "object" && !Array.isArray(b)) ? b : {};
    var out = cloudClone(a) || {};
    ["watermelons", "bestCombo", "games", "peachCount", "bestScoreRun", "dailyDone"].forEach(function (k) {
      out[k] = Math.max(cloudNum(a[k]), cloudNum(b[k]));
    });
    out.fruitCounts = cloudMaxArr(a.fruitCounts, b.fruitCounts);
    out.dropCounts = cloudMaxArr(a.dropCounts, b.dropCounts);
    out.stageMax = {};
    [a.stageMax, b.stageMax].forEach(function (src) {
      if (!src || typeof src !== "object" || Array.isArray(src)) return;
      Object.keys(src).forEach(function (k) {
        var key = k === "garden" ? "" : k; // cloud "garden" == local ""
        out.stageMax[key] = Math.max(cloudNum(out.stageMax[key]), cloudNum(src[k]));
      });
    });
    out.missionsClaimed = {};
    [a.missionsClaimed, b.missionsClaimed].forEach(function (src) {
      if (!src || typeof src !== "object" || Array.isArray(src)) return;
      Object.keys(src).forEach(function (k) { if (src[k]) out.missionsClaimed[k] = true; });
    });
    var order = ["", "theme-sea", "theme-desert", "theme-night", "theme-snow", "theme-candy", "theme-farm", "theme-jungle"];
    var union = {};
    [a.unlockedStages, b.unlockedStages].forEach(function (src) {
      if (Array.isArray(src)) src.forEach(function (id) { if (typeof id === "string") union[id] = true; });
    });
    out.unlockedStages = order.filter(function (id) { return union[id]; })
      .concat(Object.keys(union).filter(function (id) { return order.indexOf(id) < 0; }));
    out.album = cloudMergeAlbum(a.album, b.album);
    // keep any other counters from either side at their maximum
    [a, b].forEach(function (src) {
      Object.keys(src).forEach(function (k) {
        if (out[k] !== undefined) return;
        out[k] = cloudClone(src[k]);
      });
    });
    return out;
  }
  function cloudMergeDailyBest(a, b) {
    a = (a && typeof a === "object") ? a : null;
    b = (b && typeof b === "object") ? b : null;
    if (!a) return cloudClone(b);
    if (!b) return cloudClone(a);
    if (a.date === b.date) {
      return { date: a.date, score: Math.max(cloudNum(a.score), cloudNum(b.score)), won: !!(a.won || b.won) };
    }
    return cloudClone(String(a.date || "") > String(b.date || "") ? a : b);
  }
  function cloudMergeHistory(a, b) {
    var seen = {}, out = [];
    [a, b].forEach(function (src) {
      if (!Array.isArray(src)) return;
      src.forEach(function (e) {
        if (!e || !isFinite(e.score) || !isFinite(e.maxLevel)) return;
        var key = [e.score, e.maxLevel, e.theme || "", e.date || "", e.ts || ""].join("|");
        if (seen[key]) return;
        seen[key] = true;
        out.push(cloudClone(e));
      });
    });
    // newest first when timestamps exist; legacy entries (date string only)
    // keep their relative order after timestamped ones (stable sort).
    out = out.map(function (e, i) { return { e: e, i: i }; })
      .sort(function (x, y) {
        var d = cloudNum(y.e.ts) - cloudNum(x.e.ts);
        return d !== 0 ? d : x.i - y.i;
      })
      .map(function (x) { return x.e; });
    return out.slice(0, 5);
  }
  function cloudMergeRun(a, b) {
    a = (a && typeof a === "object" && Array.isArray(a.balls) && a.balls.length) ? a : null;
    b = (b && typeof b === "object" && Array.isArray(b.balls) && b.balls.length) ? b : null;
    if (!a) return cloudClone(b);
    if (!b) return cloudClone(a);
    if (isFinite(a.savedAt) && isFinite(b.savedAt)) return cloudClone(b.savedAt > a.savedAt ? b : a);
    return cloudClone(a); // no comparable timestamps: keep this device's run
  }
  // Pure merge, exposed for tests: local = this device, cloud = Firestore doc.
  function hagoraMergeProgress(local, cloud) {
    local = (local && typeof local === "object") ? local : {};
    cloud = cloudRestore((cloud && typeof cloud === "object") ? cloud : {});
    return {
      schemaVersion: Math.max(CLOUD_SCHEMA_VERSION, cloudNum(local.schemaVersion), cloudNum(cloud.schemaVersion)),
      settings: cloudClone(local.settings) || cloudClone(cloud.settings) || {},
      stats: cloudMergeStats(local.stats, cloud.stats),
      best: Math.max(cloudNum(local.best), cloudNum(cloud.best)),
      dailyBest: cloudMergeDailyBest(local.dailyBest, cloud.dailyBest),
      history: cloudMergeHistory(local.history, cloud.history),
      theme: typeof local.theme === "string" && local.theme ? local.theme
        : (typeof cloud.theme === "string" ? cloud.theme : (local.theme || "")),
      toolbank: Math.min(2, Math.max(cloudNum(local.toolbank), cloudNum(cloud.toolbank))),
      run: cloudMergeRun(local.run, cloud.run),
      updatedAt: Math.max(cloudNum(local.updatedAt), cloudNum(cloud.updatedAt)),
      lastDevice: local.lastDevice || cloud.lastDevice || ""
    };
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
  function cloudCollect() {
    if (playing && !over) { try { saveRun(); } catch (e) {} }
    var bank = parseInt(localStorage.getItem("suika-toolbank") || "0", 10);
    return {
      schemaVersion: CLOUD_SCHEMA_VERSION,
      settings: cloudClone(settings) || {},
      stats: cloudClone(stats) || {},
      best: Math.max(cloudNum(best), cloudNum(+(localStorage.getItem("suika-best") || 0))),
      dailyBest: safeStoredJSON("suika-daily-best", null),
      history: loadHistory(),
      theme: currentTheme || "",
      toolbank: isFinite(bank) && bank > 0 ? bank : 0,
      run: safeStoredJSON("suika-run", null),
      updatedAt: Date.now(),
      lastDevice: cloudDeviceLabel()
    };
  }
  function cloudHash(data) {
    var copy = cloudSanitize(data);
    delete copy.updatedAt; delete copy.lastDevice;
    if (copy.run) delete copy.run.savedAt; // saveRun refreshes it on collect
    var s = "";
    try { s = JSON.stringify(copy); } catch (e) { return ""; }
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h.toString(36) + ":" + s.length;
  }
  function cloudApply(data) {
    if (!data || typeof data !== "object") return;
    data = cloudRestore(data);
    try { storeSet("hagora-precloud-backup", JSON.stringify({ at: Date.now(), data: cloudCollect() })); } catch (e) {}
    if (data.stats && typeof data.stats === "object") {
      Object.keys(stats).forEach(function (k) { delete stats[k]; });
      Object.assign(stats, cloudClone(data.stats));
      if (!stats.missionsClaimed || typeof stats.missionsClaimed !== "object") stats.missionsClaimed = {};
      if (!Array.isArray(stats.fruitCounts)) stats.fruitCounts = [];
      if (!Array.isArray(stats.dropCounts)) stats.dropCounts = [];
      if (!stats.stageMax || typeof stats.stageMax !== "object") stats.stageMax = {};
      if (!Array.isArray(stats.unlockedStages)) stats.unlockedStages = [];
      if (!stats.album || typeof stats.album !== "object") stats.album = {};
      saveStats();
    }
    best = Math.max(cloudNum(best), cloudNum(data.best));
    storeSet("suika-best", String(best));
    if (data.dailyBest) storeSet("suika-daily-best", JSON.stringify(data.dailyBest));
    if (Array.isArray(data.history)) storeSet("suika-history", JSON.stringify(data.history.slice(0, 5)));
    if (isFinite(data.toolbank)) storeSet("suika-toolbank", String(Math.min(2, Math.max(0, data.toolbank))));
    if (data.run && Array.isArray(data.run.balls) && data.run.balls.length) {
      storeSet("suika-run", JSON.stringify(data.run));
    }
    // settings stay as this device's (merge already kept local settings)
    if (typeof data.theme === "string" && data.theme !== currentTheme && !playing) {
      try { applyTheme(data.theme); } catch (e) {}
    }
    try {
      refreshSettingsUI(); refreshStartScreen(); renderThemes();
      renderAlbum(); renderMissions(); refreshDailyScreen();
      lastBarKey = ""; updateBar();
    } catch (e) {}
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
      return t("cloudLastSync")(new Date(cloudLastSyncAt).toLocaleString(LANG === "en" ? "en-US" : "ar-EG-u-nu-latn"));
    }
    return "";
  }
  function refreshCloudUI() {
    var card = document.getElementById("cloud-card");
    var section = document.getElementById("cloud-settings");
    if (!card || !section) return;
    if (!cloudEnabled()) { card.hidden = true; section.hidden = true; return; }
    card.hidden = false; section.hidden = false;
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
          if (!user) { cloudMergedForUid = ""; refreshCloudUI(); return; }
          refreshCloudUI();
          if (cloudMergedForUid !== user.uid) {
            cloudMergedForUid = user.uid;
            cloudInitialSync();
          }
        });
        if (cloudAuth.getRedirectResult) {
          cloudAuth.getRedirectResult().catch(function (err) { cloudWarn("redirect-result", err); cloudSetStatus("cloudSignInError"); });
        }
      }
      return firebase;
    });
  }
  function cloudDocRef() {
    return cloudDb.collection("players").doc(cloudUser.uid);
  }
  function cloudMarkDirty(dirty) {
    try {
      if (dirty) localStorage.setItem("hagora-cloud-dirty", "1");
      else localStorage.removeItem("hagora-cloud-dirty");
    } catch (e) {}
  }
  function cloudWrite(force) {
    if (!cloudConfigured() || !cloudUser || !cloudDb) return Promise.resolve(false);
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      cloudMarkDirty(true); cloudSetStatus("cloudOffline"); return Promise.resolve(false);
    }
    var data = cloudSanitize(cloudCollect());
    var hash = cloudHash(data);
    if (!force && hash === cloudLastHash) return Promise.resolve(true);
    cloudMarkDirty(true);
    return cloudDocRef().set(data, { merge: true }).then(function () {
      cloudLastHash = hash;
      cloudLastSyncAt = Date.now();
      try { localStorage.setItem("hagora-cloud-last-sync", String(cloudLastSyncAt)); } catch (e) {}
      cloudMarkDirty(false);
      cloudSetStatus("cloudSynced", new Date(cloudLastSyncAt).toLocaleTimeString(LANG === "en" ? "en-US" : "ar-EG-u-nu-latn"));
      return true;
    }).catch(function (err) {
      cloudWarn("write", err);
      cloudMarkDirty(true);
      cloudSetStatus(typeof navigator !== "undefined" && navigator.onLine === false ? "cloudOffline" : "cloudError");
      return false;
    });
  }
  function cloudScheduleSync() {
    if (!cloudConfigured() || !cloudUser) return;
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(function () { cloudSyncTimer = null; cloudWrite(false); }, 1500);
  }
  function cloudInitialSync() {
    if (!cloudUser || !cloudDb || cloudBusy) return Promise.resolve(false);
    cloudBusy = true;
    cloudSetStatus("cloudSyncing");
    return cloudDocRef().get().then(function (snap) {
      var cloudData = snap && snap.exists ? snap.data() : null;
      var merged = hagoraMergeProgress(cloudCollect(), cloudData || {});
      cloudApply(merged);
      cloudBusy = false;
      return cloudWrite(true);
    }).catch(function (err) {
      cloudWarn("initial-sync", err);
      cloudBusy = false;
      cloudMarkDirty(true);
      cloudSetStatus(typeof navigator !== "undefined" && navigator.onLine === false ? "cloudOffline" : "cloudError");
      return false;
    });
  }
  function cloudSignIn() {
    if (!cloudEnabled()) return;
    if (!cloudConfigured()) { cloudSetStatus("cloudComingSoon"); return; }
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
          return cloudAuth.signInWithRedirect(provider);
        }
        throw err;
      });
    }).catch(function (err) {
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
    cloudSetStatus("cloudSyncing");
    cloudEnsureFirebase().then(function (firebase) {
      var credential = firebase.auth.GoogleAuthProvider.credential(token);
      return cloudAuth.signInWithCredential(credential);
    }).catch(function (err) { cloudWarn("credential-sign-in", err); cloudSetStatus("cloudSignInError"); });
  };
  window.__onGoogleSignInError = function (code) {
    if (!cloudEnabled()) return;
    cloudSetStatus(code === "cancelled" || code === "canceled" ? "cloudCancelled" : "cloudSignInError");
  };
  function cloudSignOut() {
    if (!cloudAuth) { cloudUser = null; refreshCloudUI(); return; }
    cloudWrite(false).then(function () { return cloudAuth.signOut(); })
      .then(function () { cloudUser = null; cloudSetStatus(null); refreshCloudUI(); })
      .catch(function (err) { cloudWarn("sign-out", err); cloudSetStatus("cloudError"); });
  }
  function cloudDeleteAccount() {
    if (!cloudUser || !cloudDb) return;
    if (!window.confirm(t("cloudDeleteConfirm"))) return;
    var user = cloudUser;
    cloudSetStatus("cloudSyncing");
    cloudDocRef().delete().then(function () { return user.delete(); })
      .then(function () {
        cloudUser = null; cloudMergedForUid = ""; cloudLastHash = "";
        cloudMarkDirty(false);
        cloudSetStatus("cloudDeleted");
        refreshCloudUI();
      })
      .catch(function (err) {
        cloudWarn("delete-account", err);
        var code = err && err.code ? err.code : "";
        cloudSetStatus(code === "auth/requires-recent-login" ? "cloudReauth" : "cloudError");
      });
  }
  function initCloudSave() {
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
      if (cloudUser && cloudHash(cloudCollect()) !== cloudLastHash) cloudMarkDirty(true);
      cloudWrite(false);
    });
    window.addEventListener("online", function () {
      var dirty = false;
      try { dirty = localStorage.getItem("hagora-cloud-dirty") === "1"; } catch (e) {}
      if (dirty) cloudWrite(true); else cloudScheduleSync();
    });
    setInterval(function () {
      if (!cloudUser) return;
      if (cloudHash(cloudCollect()) !== cloudLastHash) cloudScheduleSync();
    }, 45000);
    if (cloudConfigured()) {
      cloudEnsureFirebase().catch(function (err) { cloudWarn("init", err); cloudSetStatus("cloudError"); });
    }
  }
  initCloudSave();

  function applyLanguage() {
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === "en" ? "ltr" : "rtl";
    document.title = LANG === "en" ? "Play Hagora World — Free Merge Game for Kids"
      : "العب عالم هجورة — لعبة دمج مجانية للأطفال";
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
    document.getElementById("tool-undo").title = t("undo");
    document.getElementById("tool-undo").setAttribute("aria-label", t("undo"));
    setText("overlay-big", t("gameOver")); setText("new-record", t("newRecord"));
    setText("again", t("playAgain")); setText("share-btn", t("share"));
    setText("overlay-exit", "🏠 " + t("exitHome"));
    setText("pause-title", "⏸️ " + t("pause")); setText("resume", t("resume"));
    setText("pause-restart", t("restart"));
    setText("pause-settings", "⚙️ " + t("settings"));
    setText("pause-exit", "🏠 " + t("exitHome"));
    setText("play", t("play")); setText("daily-btn", t("daily"));
    setText("missions-btn", t("missions")); setText("album-btn", t("album"));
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
    document.getElementById("lang-ar").classList.toggle("active", LANG === "ar");
    document.getElementById("lang-en").classList.toggle("active", LANG === "en");
    if (tiltStatusKey) tiltStatus.textContent = t(tiltStatusKey);
    updateScoreLabel();
    refreshStartScreen();
    refreshCloudUI();
    refreshFeedbackText();
    renderThemes();
    renderAlbum();
    renderMissions();
    refreshDailyScreen();
    renderEvolution();
    lastBarKey = ""; updateBar();
    fitCanvas();
  }
  document.getElementById("lang-ar").addEventListener("click", function () {
    if (LANG === "ar") return;
    LANG = "ar"; settings.lang = "ar"; saveSettings(); applyLanguage();
  });
