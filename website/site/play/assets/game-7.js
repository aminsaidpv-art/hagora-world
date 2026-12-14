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
      if (!playing || paused || over) return;
      if (tools[name] <= 0) { if (!friendMode) openShop(name, true); return; }
      if (!balls.length) return;
      ensureAudio();
      toolMode = toolMode === name ? null : name;
      refreshTools();
    });
  });
  document.getElementById("tool-shake").addEventListener("click", function () {
    if (!playing || paused || over) return;
    if (tools.shake <= 0) { if (!friendMode) openShop("shake", true); return; }
    if (!balls.length) return;
    ensureAudio();
    consumeTool("shake");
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
    if (!playing || paused || over) return;
    if (tools.shrink <= 0) { if (!friendMode) openShop("shrink", true); return; }
    if (!balls.length) return;
    if (!balls.some(function (b) { return b.r > 10.01; })) return;
    ensureAudio();
    consumeTool("shrink");
    balls.forEach(function (b) { b.r = Math.max(10, b.r * 0.84); });
    tone(1200, 0.35, "sine", 0.16, 500);
    vibrate(45);
    refreshTools();
    saveRun();
  });
  document.getElementById("tool-swap").addEventListener("click", function () {
    if (!playing || paused || over) return;
    if (tools.swap <= 0) { if (!friendMode) openShop("swap", true); return; }
    if (current === next) return;
    ensureAudio();
    var tmp = current; current = next; next = tmp;
    consumeTool("swap");
    toolMode = null;
    refreshTools();
    updateBar();
    bubblePop(900, 0.16);
    saveRun();
  });
  function exitToStart() {
    saveRun(); // keep the run so it can be continued (friend slot if any)
    cancelDailyEnd();
    dailyMode = false;
    if (friendMode) {
      friendMode = false;
      if (friendPrevTheme !== null) {
        applyTheme(friendPrevTheme, { keepTs: true });
      }
      friendPrevTheme = null;
    }
    playing = false;
    paused = false;
    overlay.classList.remove("show");
    pauseScreen.classList.add("hidden");
    settingsScreen.classList.add("hidden");
    confirmScreen.classList.add("hidden");
    document.getElementById("shop-screen").classList.add("hidden");
    document.getElementById("stats-screen").classList.add("hidden");
    document.getElementById("leaderboard-screen").classList.add("hidden");
    document.getElementById("lb-optin-screen").classList.add("hidden");
    document.getElementById("friend-screen").classList.add("hidden");
    showGameUI(false);
    refreshStartScreen();
    startScreen.classList.remove("hidden");
    if (window.__hagoraCloudSyncNow) window.__hagoraCloudSyncNow();
    if (window.__hagoraMaybeShowRunConflict) window.__hagoraMaybeShowRunConflict();
    applyMusic(); // music only in gameplay
    start();
    if (typeof cloudPendingTheme !== "undefined" && cloudPendingTheme) {
      applyTheme(cloudPendingTheme.id, { ts: cloudPendingTheme.ts });
      cloudPendingTheme = null;
      refreshStartScreen();
    }
    updateScoreLabel();
    // A challenge link / reminder tap that arrived mid-run is shown
    // only now: it never interrupts a run or overwrites a saved run.
    if (typeof friendPendingChallenge !== "undefined" &&
        friendPendingChallenge) {
      openFriendScreen();
    } else if (typeof openDailyPending !== "undefined" && openDailyPending) {
      openDailyPending = false;
      refreshDailyScreen();
      document.getElementById("daily-screen").classList.remove("hidden");
    }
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
    if (window.__hagoraCloudSyncNow) window.__hagoraCloudSyncNow();
  };
  window.__onShow = function () {
    ensureAudio();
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
    } else if (!document.getElementById("feedback-screen").classList.contains("hidden")) {
      document.getElementById("feedback-screen").classList.add("hidden");
    } else if (!document.getElementById("shop-screen").classList.contains("hidden")) {
      closeShop();
    } else if (!document.getElementById("leaderboard-screen").classList.contains("hidden")) {
      document.getElementById("leaderboard-screen").classList.add("hidden");
    } else if (!document.getElementById("lb-optin-screen").classList.contains("hidden")) {
      document.getElementById("lb-optin-screen").classList.add("hidden");
    } else if (!document.getElementById("stats-screen").classList.contains("hidden")) {
      document.getElementById("stats-screen").classList.add("hidden");
    } else if (!document.getElementById("missions-screen").classList.contains("hidden")) {
      document.getElementById("missions-screen").classList.add("hidden");
    } else if (!document.getElementById("friend-screen").classList.contains("hidden")) {
      document.getElementById("friend-screen").classList.add("hidden");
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
    friendMode = false; friendPrevTheme = null;
    document.getElementById("daily-screen").classList.add("hidden");
    clearRun();
    playing = true;
    paused = false;
    startScreen.classList.add("hidden");
    showGameUI(true);
    var ch = resetDailyChallenge();
    start();
    updateScoreLabel();
    popups.push({ x: W / 2, y: 200, text: challengeGoalText(ch), life: 2.4 });
    applyMusic();
  });
  document.getElementById("missions-btn").addEventListener("click", function () {
    renderMissions();
    document.getElementById("missions-screen").classList.remove("hidden");
  });
  document.getElementById("close-missions").addEventListener("click", function () {
    document.getElementById("missions-screen").classList.add("hidden");
  });
  document.getElementById("shop-btn").addEventListener("click", function () {
    openShop(null, false);
  });
  document.getElementById("close-shop").addEventListener("click", closeShop);
  document.getElementById("shop-confirm-yes").addEventListener("click", confirmPurchase);
  document.getElementById("shop-confirm-no").addEventListener("click", function () {
    pendingPurchase = null; renderShop();
  });
  document.getElementById("stats-btn").addEventListener("click", function () {
    renderStatsPage();
    document.getElementById("stats-screen").classList.remove("hidden");
  });
  document.getElementById("close-stats").addEventListener("click", function () {
    document.getElementById("stats-screen").classList.add("hidden");
  });
  var albumTheme = null;
  function renderAlbum() {
    if (albumTheme === null) albumTheme = currentTheme;
    var tabs = STAGE_IDS.map(function (id) {
      return { id: id, label: stageName(id) };
    });
    document.getElementById("album-tabs").innerHTML = tabs.map(function (t) {
      return '<button type="button" class="album-tab' + (albumTheme === t.id ? " active" : "") +
        '" data-album-theme="' + t.id + '">' + t.label + "</button>";
    }).join("");
    document.querySelectorAll(".album-tab").forEach(function (btn) {
      btn.addEventListener("click", function () { albumTheme = btn.dataset.albumTheme; renderAlbum(); });
    });
    if (STAGE_IDS.indexOf(albumTheme) < 0) albumTheme = currentTheme;
    var set = THEME_SETS[albumTheme] || null;
    var album = albumFor(albumTheme);
    var reachedBefore = stats.stageMax[albumTheme] || 0;
    var albumHasAny = album.drop.concat(album.made).some(function (n) { return n > 0; });
    document.getElementById("album-grid").innerHTML = FRUITS.map(function (f, i) {
      var c = i <= 4 ? (album.drop[i] || 0) : (album.made[i] || 0);
      var locked = c === 0 && (reachedBefore < i || (i === 0 && !albumHasAny && reachedBefore === 0));
      var emoji = set ? set[i].emoji : "";
      var nm = set ? set[i].name : f.name;
      if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[nm]) emoji = '<img class="a-sprite" src="' + ANIMAL_SPRITES[nm].base + '" alt="" style="--s:' + spriteBoost(nm) + '">';
      var name = shapeName(set ? set[i].name : f.name);
      return '<div class="album-item' + (locked ? " locked" : "") + '">' +
        '<div class="a-emoji">' + (locked ? uiIcon("mystery") : emoji) + "</div>" +
        '<div class="a-name">' + (locked ? (LANG === "ar" ? "؟؟؟" : "???") : name) + "</div>" +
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
  var THEMES = STAGE_IDS.map(function (id) { return { id: id }; });
  function stageUnlocked(idx) {
    if (idx === 0) return true;
    // v7.3 order; migrated/played stages stay unlocked (see
    // stageUnlockedFor), the next locked stage opens by completing
    // its predecessor in the new order.
    return stageUnlockedFor(stats, idx);
  }
  function applyTheme(id, opts) {
    id = sanitizeThemeId(id);
    var changed = id !== currentTheme;
    currentTheme = id;
    document.body.className = id;
    // Transient (friends challenge in a possibly locked stage): the
    // stage is shown for this run only and is never saved/synced as
    // the player's selected theme.
    if (opts && opts.transient) { lastBarKey = ""; return; }
    storeSet("suika-theme", id);
    if (opts && opts.ts !== undefined) {
      themeUpdatedAt = clampTs(opts.ts);
      storeSet("hagora-theme-updated-at", String(themeUpdatedAt));
    } else if (changed && !(opts && opts.keepTs)) {
      themeUpdatedAt = Date.now();
      storeSet("hagora-theme-updated-at", String(themeUpdatedAt));
    }
    lastBarKey = "";
  }
  applyTheme(currentTheme);
  function stageItem(themeId, level) {
    var set = THEME_SETS[themeId];
    return set ? set[level] : { name: FRUITS[level].name, emoji: FRUITS[level].icon };
  }
  var selectedTheme = null;
  var pendingStageUnlock = null; // stage index awaiting confirmation
  var stageUnlockMessage = "";
  var STAGE_COLORS = ["#b2f2bb", "#e9fac8", "#a5d8ff", "#ffe8cc", "#c3fae8", "#e7f5ff", "#3b3b63", "#ffd6e7"];
  // Subtle dashed path with arrowheads through the stage cards in
  // unlock order (garden -> farm -> sea -> desert -> jungle -> snow
  // -> night -> sweets). Card centres in the 2x4 grid; the SVG is
  // flipped in RTL so it always follows the visual order.
  function stagePathSvg() {
    var pts = [[25, 12.5], [75, 12.5], [25, 37.5], [75, 37.5],
               [25, 62.5], [75, 62.5], [25, 87.5], [75, 87.5]];
    var d = pts.map(function (p, i) {
      return (i ? "L" : "M") + p[0] + " " + p[1];
    }).join(" ");
    var heads = "";
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1];
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      heads += '<path d="M-2.6 -1.9 L2.2 0 L-2.6 1.9 Z" fill="#b34700" ' +
        'opacity="0.75" transform="translate(' + mx + " " + my +
        ") rotate(" + ang.toFixed(1) + ')"/>';
    }
    return '<svg class="stage-path" viewBox="0 0 100 100" ' +
      'preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + d + '" fill="none" stroke="#b34700" ' +
      'stroke-width="1.1" stroke-dasharray="2.4 1.8" opacity="0.45" ' +
      'stroke-linejoin="round" stroke-linecap="round"/>' + heads + "</svg>";
  }
  function renderThemes() {
    if (selectedTheme === null) selectedTheme = currentTheme;
    var current = selectedTheme;
    document.getElementById("themes-sub").textContent = t("stagesSub");
    var unlockBox = document.getElementById("stage-unlock-box");
    if (pendingStageUnlock !== null && !TRIAL_ALL_UNLOCKED &&
        !stageUnlocked(pendingStageUnlock)) {
      var pIdx = pendingStageUnlock, pPrice = stageUnlockPrice(pIdx);
      unlockBox.hidden = false;
      setText("stage-unlock-text", t("confirmStageUnlock")(
        stageName(THEMES[pIdx].id), pPrice, coinBalance(),
        coinBalance() - pPrice));
      setIconText("stage-unlock-yes", "unlock", t("unlockStageYes"));
      setText("stage-unlock-no", t("cancelBuy"));
      document.getElementById("stage-unlock-no").style.display = "";
    } else if (stageUnlockMessage) {
      unlockBox.hidden = false;
      setText("stage-unlock-text", stageUnlockMessage);
      setText("stage-unlock-yes", t("done"));
      document.getElementById("stage-unlock-no").style.display = "none";
    } else {
      unlockBox.hidden = true;
    }
    document.getElementById("themes-list").innerHTML = THEMES.map(function (th, idx) {
      var un = stageUnlocked(idx);
      var goal = stageItem(th.id, 10);
      var reached = stats.stageMax[th.id] || 0;
      var prevGoal = idx > 0 ? stageItem(THEMES[idx - 1].id, 10) : goal;
      var status = !un
        ? escText(
            t("lockedStatus")("", shapeName(prevGoal.name)).trim())
        : escText((reached >= 10
            ? t("completedGoal")("", shapeName(goal.name))
            : t("goalStatus")("", shapeName(goal.name),
                reached > 0 ? shapeName(stageItem(th.id, reached).name)
                            : "")).trim());
      var art = spriteTag(goal.name, 54);
      var state = !un
        ? '<span class="stage-state">' + uiIcon("lock") + "</span>"
        : current === th.id
          ? '<span class="stage-state sel">' +
            escText(t("selected").trim()) + "</span>"
          : reached >= 10
            ? '<span class="stage-state done">' +
              '<span class="done-check" aria-hidden="true"></span></span>'
            : "";
      return '<button type="button" class="theme-btn' + (current === th.id ? " active" : "") + (un ? "" : " locked") +
        '" data-theme="' + th.id + '" style="background:' + STAGE_COLORS[idx] + (th.id === "theme-night" ? ";color:#e7e7ff" : "") + '">' +
        state +
        (art ? '<img class="stage-art" src="' + ANIMAL_SPRITES[goal.name].base + '" alt="">' : "") +
        '<span class="stage-name">' + escText(stageName(th.id)) + "</span>" +
        '<span class="t-status">' + status + "</span>" +
        (!un && !TRIAL_ALL_UNLOCKED
          ? '<span class="stage-price">' + uiIcon("coin") +
            escText(t("unlockStagePrice")(stageUnlockPrice(idx)).trim()) +
            "</span>" : "") +
        "</button>";
    }).join("") + stagePathSvg();
    setIconText("start-stage", "play", t("startStageNamed")(stageName(current)));
    document.querySelectorAll(".theme-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = THEMES.findIndex(function (x) { return x.id === btn.dataset.theme; });
        if (!stageUnlocked(idx)) { requestStageUnlock(idx); return; }
        pendingStageUnlock = null; stageUnlockMessage = "";
        selectedTheme = btn.dataset.theme;
        renderThemes();
      });
    });
  }
  function requestStageUnlock(idx) {
    if (TRIAL_ALL_UNLOCKED || stageUnlocked(idx)) return;
    var price = stageUnlockPrice(idx);
    if (coinBalance() < price) {
      pendingStageUnlock = null;
      stageUnlockMessage = t("stageUnlockInsufficient")(
        stageName(THEMES[idx].id), price, coinBalance());
    } else {
      pendingStageUnlock = idx;
      stageUnlockMessage = "";
    }
    renderThemes();
  }
  function confirmStageUnlock() {
    if (pendingStageUnlock === null) {
      stageUnlockMessage = ""; renderThemes(); return;
    }
    var idx = pendingStageUnlock;
    pendingStageUnlock = null; // double-tap guard: consume first
    var result = hagoraPaidStageUnlock(stats, idx, walletDeviceId(),
      { trial: TRIAL_ALL_UNLOCKED });
    if (result.ok) {
      stats.wallet = result.stats.wallet;
      stats.unlockedStages = result.stats.unlockedStages;
      saveStats();
      selectedTheme = THEMES[idx].id;
      stageUnlockMessage = t("stageUnlockedToast")(stageName(THEMES[idx].id));
      refreshShopTile();
      renderThemes();
      refreshStartScreen();
    } else if (result.reason === "insufficient") {
      stageUnlockMessage = t("stageUnlockInsufficient")(
        stageName(THEMES[idx].id), result.price, result.balance);
      renderThemes();
    } else {
      // Already unlocked (e.g. completed meanwhile): never charge.
      stageUnlockMessage = "";
      if (stageUnlocked(idx)) selectedTheme = THEMES[idx].id;
      renderThemes();
    }
  }
  document.getElementById("stage-unlock-yes")
    .addEventListener("click", confirmStageUnlock);
  document.getElementById("stage-unlock-no")
    .addEventListener("click", function () {
      pendingStageUnlock = null; stageUnlockMessage = ""; renderThemes();
    });
  document.getElementById("start-stage").addEventListener("click", function () {
    var themeId = selectedTheme === null ? currentTheme : selectedTheme;
    var idx = THEMES.findIndex(function (x) { return x.id === themeId; });
    if (!stageUnlocked(idx)) return;
    applyTheme(themeId);
    document.getElementById("themes-screen").classList.add("hidden");
    ensureAudio();
    dailyMode = false;
    friendMode = false; friendPrevTheme = null;
    cancelDailyEnd();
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
  // ---- v6.9 share-result image (1080x1350 portrait PNG) ---------------
  function shareRoundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function loadShareImage(src) {
    return new Promise(function (resolve) {
      if (!src) { resolve(null); return; }
      var img = new Image();
      var done = false;
      var finish = function (v) { if (!done) { done = true; resolve(v); } };
      img.onload = function () { finish(img); };
      img.onerror = function () { finish(null); };
      setTimeout(function () { finish(null); }, 2500);
      img.src = src;
    });
  }
  function makeShareImage() {
    var item = setItem(maxLevelReached);
    var spriteSrc = (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[item.name])
      ? ANIMAL_SPRITES[item.name].base : null;
    return Promise.all([
      loadShareImage(SHARE_PLANET_SRC),
      loadShareImage(spriteSrc),
      loadShareImage(START_ICONS.trophy),
      loadShareImage(UI_ICONS.flame)
    ]).then(function (imgs) {
      var c = document.createElement("canvas");
      c.width = 1080; c.height = 1350;
      var g = c.getContext("2d");
      var grad = g.createLinearGradient(0, 0, 0, 1350);
      grad.addColorStop(0, "#fff6de"); grad.addColorStop(1, "#ffe3b3");
      g.fillStyle = grad; g.fillRect(0, 0, 1080, 1350);
      // soft decorative circles
      [["#ffd8a8", 90, 120, 130], ["#b2f2bb", 990, 210, 150],
       ["#a5d8ff", 60, 1180, 140], ["#ffd6e7", 1010, 1120, 120]].forEach(function (d) {
        g.globalAlpha = 0.45; g.fillStyle = d[0];
        g.beginPath(); g.arc(d[1], d[2], d[3], 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      g.direction = LANG === "ar" ? "rtl" : "ltr";
      g.textAlign = "center"; g.textBaseline = "middle";
      var titleX = LANG === "ar" ? 490 : 590;
      if (imgs[0]) g.drawImage(imgs[0], LANG === "ar" ? 820 : 70, 56, 190, 190);
      g.fillStyle = "#4e3013";
      g.font = "900 92px Tahoma, Arial, sans-serif";
      g.fillText(t("title"), titleX, 132);
      g.font = "800 40px Tahoma, Arial, sans-serif";
      g.fillStyle = "#6e4e28";
      g.fillText((friendMode ? t("shareFriend")
        : dailyMode ? t("shareDaily") : t("shareNormal")) + " · " +
        t("shareStageLabel") + ": " + stageName(currentTheme), titleX, 208);
      // biggest shape artwork on a soft disc
      g.fillStyle = "rgba(255,253,247,.92)";
      g.beginPath(); g.arc(540, 520, 238, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(122,74,0,.16)"; g.lineWidth = 4; g.stroke();
      if (imgs[1]) {
        g.drawImage(imgs[1], 540 - 205, 520 - 205, 410, 410);
      } else if (imgs[0]) {
        g.drawImage(imgs[0], 540 - 180, 520 - 180, 360, 360);
      }
      g.fillStyle = "#4e3013";
      g.font = "900 52px Tahoma, Arial, sans-serif";
      g.fillText(t("shareBiggestLabel") + ": " + shapeName(item.name), 540, 812);
      // score
      g.font = "800 40px Tahoma, Arial, sans-serif"; g.fillStyle = "#6e4e28";
      g.fillText(t("shareScoreLabel"), 540, 884);
      g.font = "900 118px Tahoma, Arial, sans-serif"; g.fillStyle = "#1e7a34";
      g.fillText(fmtNum(score), 540, 972);
      // best + combo boxes
      [[90, t("shareBestLabel"), fmtNum(Math.max(best, score)), imgs[2]],
       [560, t("shareComboLabel"), "×" + fmtNum(Math.max(runBestCombo, 1)), imgs[3]]].forEach(function (b) {
        g.fillStyle = "rgba(255,253,247,.94)";
        shareRoundRect(g, b[0], 1052, 430, 132, 34); g.fill();
        g.strokeStyle = "rgba(122,74,0,.14)"; g.lineWidth = 3; g.stroke();
        g.fillStyle = "#6e4e28"; g.font = "800 34px Tahoma, Arial, sans-serif";
        g.fillText(b[1], b[0] + 215, 1092);
        g.fillStyle = "#4e3013"; g.font = "900 52px Tahoma, Arial, sans-serif";
        var tw = g.measureText(b[2]).width;
        if (b[3]) g.drawImage(b[3], b[0] + 215 - tw / 2 - 66, 1118, 58, 58);
        g.fillText(b[2], b[0] + 215 + (b[3] ? 30 : 0), 1148);
      });
      g.fillStyle = "#6e4e28"; g.font = "800 36px Tahoma, Arial, sans-serif";
      g.fillText(t("shareChallenge"), 540, 1232);
      g.direction = "ltr";
      g.fillStyle = "#145a8a"; g.font = "900 40px Tahoma, Arial, sans-serif";
      g.fillText("https://hagora-world.pages.dev/", 540, 1292);
      return c;
    });
  }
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
