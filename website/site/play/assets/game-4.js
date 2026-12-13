
  function frame(now) {
    requestAnimationFrame(frame);
    if (!lastTime) lastTime = now;
    var dt = Math.min((now - lastTime) / 1000, 0.033);
    lastTime = now;
    var gameDt = (playing && paused) ? 0 : dt;
    nowSec += gameDt;
    // native app bridge (APK) feeds tilt directly, bypassing browser sensors
    if (typeof window.__nativeTilt === "number" && isFinite(window.__nativeTilt)) {
      tiltTarget = Math.max(-300, Math.min(300, window.__nativeTilt));
    }
    if (!isFinite(tiltTarget)) tiltTarget = 0;
    if (!isFinite(TILT_X)) TILT_X = 0;
    var effectiveTilt = settings.tilt ? tiltTarget * settings.tiltSens : 0;
    TILT_X += (effectiveTilt - TILT_X) * Math.min(1, dt * 5); // smooth the nudge
    if (cooldown > 0) cooldown -= gameDt;
    updateMusicTension(dt);

    if (playing && !paused && !over) {
      if (nowSec - (frame.lastSave || 0) > 2) { frame.lastSave = nowSec; saveRun(); }
      var sub = 3;
      for (var s = 0; s < sub; s++) {
        var events = [];
        var merges = stepPhysics(balls, dt / sub, events);
        events.forEach(function (ev) {
          if (ev.type === "land" && nowSec - (frame.lastLand || 0) > 0.09) {
            frame.lastLand = nowSec;
            landSound(ev.level, ev.strength);
          }
        });
        merges.forEach(function (m) {
          // COMBO: merges chained within 1.4s of each other
          combo = (nowSec - lastMergeAt < 1.4) ? combo + 1 : 1;
          lastMergeAt = nowSec;
          if (combo > stats.bestCombo) { stats.bestCombo = combo; saveStats(); }
          if (combo === 6 || m.level === 9) earnTool();
          if (m.level === MAX_LEVEL && !m.popped) { stats.watermelons++; saveStats(); }
          if (dailyMode && !over && m.level >= dailyGoalLevel) scheduleDailyEnd(true, 350);
          if (m.level === 7) { stats.peachCount++; }
          if (!m.popped) {
            stats.fruitCounts[m.level] = Math.min(1000000, (stats.fruitCounts[m.level] || 0) + 1);
            var am = albumFor(currentTheme).made;
            am[m.level] = Math.min(1000000, (am[m.level] || 0) + 1);
          }
          if (m.level > (stats.stageMax[currentTheme] || 0)) stats.stageMax[currentTheme] = m.level;
          var bonus = combo > 1 ? (combo - 1) * 5 : 0;
          score += m.points + bonus;
          if (score > stats.bestScoreRun) stats.bestScoreRun = score;
          saveStats();
          checkMissions();
          if (combo >= 2) {
            comboBanner = { text: t("combo")(combo), bonus: bonus, until: nowSec + 1.4, born: nowSec };
            comboSound(combo);
          }
          if (m.popped) watermelonPopSound(); else { mergeSound(m.level); bigShapeSound(m.level); }
          if (m.level === MAX_LEVEL && !m.popped) {
            comboBanner = { text: t("reachedBiggest"), bonus: 0, until: nowSec + 2.2, born: nowSec };
            yaaySound(); vibrate(120);
            for (var bp = 0; bp < 60; bp++) {
              var bang = Math.random() * Math.PI * 2, bsp = 110 + Math.random() * 300;
              particles.push({ x: m.x, y: m.y, vx: Math.cos(bang) * bsp, vy: Math.sin(bang) * bsp - 170, life: 1.4, color: ["#ffd43b", "#ff5d8f", "#4dabf7", "#51cf66"][bp % 4] });
            }
          }
          if (m.level > maxLevelReached) { maxLevelReached = m.level; renderEvolution(); }
          if (m.popped || combo >= 3) vibrate(70);
          else if (m.level >= 5) vibrate(30);
          // YAAY moments: big combo, big fruit, score milestone
          if (combo >= 3 || m.level >= 7 || score >= nextMilestone) {
            if (score >= nextMilestone) nextMilestone += 300;
            comboBanner = { text: "Yaaay! 🎉", bonus: bonus, until: nowSec + 1.6, born: nowSec };
            yaaySound();
            for (var cp = 0; cp < 36; cp++) {
              var cang = Math.random() * Math.PI * 2, csp = 90 + Math.random() * 240;
              particles.push({ x: m.x, y: m.y, vx: Math.cos(cang) * csp, vy: Math.sin(cang) * csp - 140, life: 1.1, color: FRUITS[Math.floor(Math.random() * 11)].color });
            }
          }
          // expressions: big new fruit is happy; neighbours in the busy
          // area get heart eyes and count as "touched" (not lonely)
          balls.forEach(function (b) {
            var dist = Math.hypot(b.x - m.x, b.y - m.y);
            if (dist < 190) {
              b.lastTouched = nowSec;
              if (dist > 4) b.heartsUntil = nowSec + 2;
            }
            if (!m.popped && b.level === m.level && dist < 4 && m.level >= 4) {
              b.happyUntil = nowSec + 2.5;
              b.heartsUntil = 0;
            }
          });
          popups.push({ x: m.x, y: m.y - 10, text: "+" + m.points, life: 1 });
          for (var p = 0; p < 14; p++) {
            var ang = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160;
            particles.push({ x: m.x, y: m.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60, life: 0.7, color: FRUITS[m.level].color });
          }
        });
      }
      if (score > best) { best = score; storeSet("suika-best", String(best)); }
      updateBar();
      // danger line check (grace decay instead of instant reset, so a
      // jittering pile above the line still ends the game)
      var danger = isDanger(balls);
      dangerTimer = danger
        ? dangerTimer + dt
        : Math.max(0, dangerTimer - dt * 2);
      if (danger && nowSec - (frame.lastBeep || 0) > 0.45) {
        frame.lastBeep = nowSec;
        dangerBeep();
      }
      // ambient expression sounds, throttled so they stay cute not noisy
      if (nowSec - (frame.lastAmbient || 0) > 4) {
        var lonely = balls.some(function (b) { return expressionOf(b) === "lonely"; });
        var bored = balls.some(function (b) { return expressionOf(b) === "bored"; });
        if (lonely) { frame.lastAmbient = nowSec; winkSound(); }
        else if (bored) { frame.lastAmbient = nowSec; yawnSound(); }
      }
      if (dangerTimer > 1.5 && dailyMode && !dailyGoalReached) {
        endChallenge(false);
      } else if (dangerTimer > 1.5 && !dailyMode) {
        over = true;
        stats.games++;
        if (score > stats.bestScoreRun) stats.bestScoreRun = score;
        saveStats();
        checkMissions();
        recordHistory();
        clearRun();
        // the fruit that crossed the line dies: X eyes + tongue out
        balls.forEach(function (b) {
          if ((b.y - b.r) < LINE_Y) b.dead = true;
        });
        gameOverSound();
        vibrate([120, 60, 120]);
        document.querySelector("#overlay .big").textContent = t("gameOver");
        document.getElementById("again").textContent = t("playAgain");
        document.getElementById("new-record").classList.toggle(
          "hidden", !(score > bestAtRunStart && score > 0));
        lastEndState = { type: "gameover", score: score, best: best, maxLevel: maxLevelReached };
        document.getElementById("overlay-text").textContent =
          t("overText")(score, best, setItem(maxLevelReached).emoji, shapeName(setItem(maxLevelReached).name));
        overlay.classList.add("show");
        applyMusic();
      }
    }

    // draw
    ctx.clearRect(0, 0, W, H);
    drawThemeBackground();
    ctx.strokeStyle = dangerTimer > 0 ? "#e03131" : "rgba(224,49,49,.45)";
    ctx.lineWidth = dangerTimer > 0 ? 3 : 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.moveTo(6, LINE_Y); ctx.lineTo(W - 6, LINE_Y); ctx.stroke();
    ctx.setLineDash([]);

    if (playing && !over && cooldown <= 0) {
      var r = FRUITS[current].r;
      var x = Math.max(r, Math.min(W - r, aimX));
      ctx.strokeStyle = "rgba(138,90,43,.4)";
      ctx.setLineDash([4, 7]);
      ctx.beginPath(); ctx.moveTo(x, 58 + r); ctx.lineTo(x, H - 6); ctx.stroke();
      ctx.setLineDash([]);
      drawFruit({ level: current, x: x, y: 58, r: r, pop: 0, isPreview: true, id: 0 });
    }

    balls.forEach(drawFruit);

    // danger warning: pulsing red vignette + countdown
    if (playing && !over && dangerTimer > 0.05) {
      var pulse = 0.35 + 0.3 * Math.sin(nowSec * 10);
      var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.72);
      vg.addColorStop(0, "rgba(224,49,49,0)");
      vg.addColorStop(1, "rgba(224,49,49," + pulse + ")");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#e03131";
      ctx.font = "900 54px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText(String(Math.max(1, Math.ceil(1.5 - dangerTimer))), W / 2, 92);
    }
    // tool aiming hint
    if (toolMode && playing && !over) {
      ctx.fillStyle = "rgba(91,58,30,.92)";
      ctx.font = "800 21px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText(toolMode === "hammer" ? t("hammerHint") : t("bombHint"), W / 2, 92);
    }

    // tilt indicator: little arrow showing the nudge direction/strength
    if (Math.abs(TILT_X) > 25) {
      var dir = TILT_X > 0 ? 1 : -1;
      var strength = Math.min(Math.abs(TILT_X) / 300, 1);
      ctx.save();
      ctx.translate(W / 2, H - 22);
      ctx.globalAlpha = 0.35 + strength * 0.5;
      ctx.fillStyle = "#8a5a2b";
      ctx.font = "900 " + (18 + strength * 14) + "px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText(dir > 0 ? "➜" : "⬅", dir * strength * 46, 6);
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    particles = particles.filter(function (p) { return p.life > 0; });
    particles.forEach(function (p) {
      p.life -= gameDt; p.x += p.vx * gameDt; p.y += p.vy * gameDt; p.vy += 500 * gameDt;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.color;
      if (p.heart) drawHeart(p.x, p.y, 7);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    });
    // falling styles per colour: 0 = arms up, 1 = spins, 2 = blows kisses
    balls.forEach(function (b) {
      var style = b.level % 3;
      if (style === 1 && b.vy > 150 && !b.dead) b.angle += gameDt * 7;
      else if (b.angle) {
        var target = Math.round(b.angle / (Math.PI * 2)) * Math.PI * 2;
        b.angle += (target - b.angle) * Math.min(1, gameDt * 6);
      }
      if (style === 2 && b.vy > 170 && !b.dead && Math.random() < gameDt * 5) {
        particles.push({ x: b.x + b.r * 0.3, y: b.y + b.r * 0.25, vx: 26, vy: -46, life: 0.9, color: "#ff5d8f", heart: true });
      }
    });

    // combo / yaay banner
    if (comboBanner && nowSec < comboBanner.until) {
      var age = nowSec - comboBanner.born;
      var scale = age < 0.18 ? 0.5 + (age / 0.18) * 0.7 : 1.2 - Math.min((age - 0.18) * 0.35, 0.2);
      ctx.save();
      ctx.translate(W / 2, 190);
      ctx.scale(scale, scale);
      ctx.globalAlpha = Math.min(1, (comboBanner.until - nowSec) / 0.35);
      ctx.font = "900 40px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#8a5a2b";
      ctx.strokeText(comboBanner.text, 0, 0);
      ctx.fillStyle = "#ffd43b";
      ctx.fillText(comboBanner.text, 0, 0);
      if (comboBanner.bonus > 0) {
        ctx.font = "800 20px Tahoma, Arial";
        ctx.fillStyle = "#fff";
        ctx.strokeText("+" + fmtNum(comboBanner.bonus) + " " + t("bonus"), 0, 32);
        ctx.fillText("+" + fmtNum(comboBanner.bonus) + " " + t("bonus"), 0, 32);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    popups = popups.filter(function (p) { return p.life > 0; });
    popups.forEach(function (p) {
      p.life -= gameDt; p.y -= 42 * gameDt;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = "#8a5a2b";
      ctx.font = "800 20px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
    });
  }

  function pointerX(e) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !isFinite(e.clientX)) return aimX;
    var x = (e.clientX - rect.left) / rect.width * W;
    return isFinite(x) ? Math.max(0, Math.min(W, x)) : aimX;
  }
  function pointerY(e) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.height || !isFinite(e.clientY)) return 0;
    var y = (e.clientY - rect.top) / rect.height * H;
    return isFinite(y) ? y : 0;
  }
  var activePointerId = null;
  canvas.addEventListener("pointermove", function (e) {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    aimX = pointerX(e);
    if (!playing || paused || over || toolMode) return;
    var py = pointerY(e);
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
  function releasePointer(e) {
    if (e.pointerId !== activePointerId) return false;
    activePointerId = null;
    try {
      if (canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch (err) {}
    return true;
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (activePointerId !== null) return;
    activePointerId = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    ensureAudio(); aimX = pointerX(e);
  });
  canvas.addEventListener("pointercancel", releasePointer);
  canvas.addEventListener("lostpointercapture", function (e) {
    if (e.pointerId === activePointerId) activePointerId = null;
  });
  canvas.addEventListener("pointerup", function (e) {
    if (!releasePointer(e)) return;
    aimX = pointerX(e);
    if (toolMode && playing && !paused && !over) {
      useToolAt(aimX, pointerY(e));
      return;
    }
    drop();
  });
  document.addEventListener("keydown", function (e) {
    if (!playing || paused || over) return;
    // Never steal keys from buttons/inputs: Space must activate the
    // focused control, arrows must move sliders.
    var target = e.target;
    if (target && target.closest &&
        target.closest("button, input, textarea, select, [contenteditable]")) return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "ArrowLeft" || k === "a") { e.preventDefault(); aimX = Math.max(0, aimX - 18); }
    else if (k === "ArrowRight" || k === "d") { e.preventDefault(); aimX = Math.min(W, aimX + 18); }
    else if (k === " " || k === "ArrowDown" || k === "Enter") {
      e.preventDefault();
      if (e.repeat) return; // holding the key must not auto-drop
      ensureAudio();
      drop();
    }
  });
  // ---- phone tilt: gentle nudge in the tilt direction -----------------
  var tiltBtn = document.getElementById("tilt-enable");
  var tiltStatus = document.getElementById("tilt-status");
  var tiltNeutral = null, tiltTarget = 0, tiltOn = false, tiltListening = false;
  function onOrientation(e) {
    if (!e || !isFinite(e.gamma)) return;
    if (tiltNeutral === null) tiltNeutral = e.gamma; // calibrate to how you hold it now
    var delta = e.gamma - tiltNeutral;
    if (Math.abs(delta) < 3) delta = 0;               // dead zone
    delta = Math.max(-28, Math.min(28, delta));
    tiltTarget = (delta / 28) * 300;                  // gentle, not a shove
  }
  function enableTilt() {
    function listen() {
      if (!tiltListening) {
        window.addEventListener("deviceorientation", onOrientation);
        tiltListening = true;
      }
      tiltOn = true;
      tiltStatusKey = "tiltOn"; tiltStatus.textContent = t("tiltOn");
    }
    if (typeof window.__nativeTilt === "number" && isFinite(window.__nativeTilt)) {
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
  // Restore tilt after a reload when the platform needs no permission
  // prompt; where it does (iOS), ask on the first user gesture instead
  // of silently staying off.
  if (settings.tilt) {
    if (typeof window.__nativeTilt === "number" ||
        typeof DeviceOrientationEvent === "undefined" ||
        typeof DeviceOrientationEvent.requestPermission !== "function") {
      enableTilt();
    } else {
      document.addEventListener("pointerdown", function restoreTilt() {
        document.removeEventListener("pointerdown", restoreTilt);
        if (settings.tilt && !tiltOn) enableTilt();
      });
    }
  }

  document.getElementById("again").addEventListener("click", function () {
    paused = false;
    if (dailyMode) resetDailyChallenge();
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
    var canContinue = !!(run && (run.balls.length || run.score > 0 || run.dailyMode));
    document.getElementById("continue-btn").classList.toggle("hidden", !canContinue);
    if (canContinue) {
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
      if (!playing || paused || over || tools[name] <= 0 || !balls.length) return;
      ensureAudio();
      toolMode = toolMode === name ? null : name;
      refreshTools();
    });
  });
  document.getElementById("tool-shake").addEventListener("click", function () {
    if (!playing || paused || over || tools.shake <= 0 || !balls.length) return;
    ensureAudio();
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
    if (!playing || paused || over || tools.shrink <= 0 || !balls.length) return;
    if (!balls.some(function (b) { return b.r > 10.01; })) return;
    ensureAudio();
    tools.shrink--;
    balls.forEach(function (b) { b.r = Math.max(10, b.r * 0.84); });
    tone(1200, 0.35, "sine", 0.16, 500);
    vibrate(45);
    refreshTools();
    saveRun();
  });
  document.getElementById("tool-swap").addEventListener("click", function () {
    if (!playing || paused || over || tools.swap <= 0 || current === next) return;
    ensureAudio();
    var tmp = current; current = next; next = tmp;
    tools.swap--;
    toolMode = null;
    refreshTools();
    updateBar();
    bubblePop(900, 0.16);
    saveRun();
  });
  function exitToStart() {
    saveRun(); // keep the run so it can be continued
    cancelDailyEnd();
    dailyMode = false;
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
    if (typeof cloudPendingTheme !== "undefined" && cloudPendingTheme) {
      applyTheme(cloudPendingTheme.id, { ts: cloudPendingTheme.ts });
      cloudPendingTheme = null;
      refreshStartScreen();
    }
    updateScoreLabel();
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
    playing = true;
    paused = false;
    startScreen.classList.add("hidden");
    showGameUI(true);
    var ch = resetDailyChallenge();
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
    if (STAGE_IDS.indexOf(albumTheme) < 0) albumTheme = currentTheme;
    var set = THEME_SETS[albumTheme] || null;
    var album = albumFor(albumTheme);
    var reachedBefore = stats.stageMax[albumTheme] || 0;
    var albumHasAny = album.drop.concat(album.made).some(function (n) { return n > 0; });
    document.getElementById("album-grid").innerHTML = FRUITS.map(function (f, i) {
      var c = i <= 4 ? (album.drop[i] || 0) : (album.made[i] || 0);
      var locked = c === 0 && (reachedBefore < i || (i === 0 && !albumHasAny && reachedBefore === 0));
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
  function applyTheme(id, opts) {
    id = sanitizeThemeId(id);
    var changed = id !== currentTheme;
    currentTheme = id;
    document.body.className = id;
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
    applyTheme(run.theme, { keepTs: true });
    score = run.score;
    current = run.current; next = run.next;
    bestAtRunStart = run.bestAtRunStart;
    nextMilestone = run.nextMilestone;
    dangerTimer = run.dangerTimer;
    aimX = run.aimX;
    maxLevelReached = run.maxLevel;
    tools = sanitizeToolsData(run.tools, toolCap());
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
    if (dailyMode) resetDailyChallenge();
    start();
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
      dailyMode ? t("dropsLeft")(Math.max(dailyDropsLeft, 0)) : t("score");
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
        language: LANG, stage: currentTheme, version: "6.5", platform: navigator.userAgent })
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
      theme: currentTheme || "",
      themeUpdatedAt: themeUpdatedAt,
      toolbank: getToolBank(),
      run: sanitizeRunData(safeStoredJSON("suika-run", null)),
      updatedAt: Date.now(),
      lastDevice: cloudDeviceLabel(),
      deviceId: deviceId
    };
  }
  function cloudHash(data) {
    var copy = cloudSanitize(data);
    delete copy.updatedAt; delete copy.lastDevice;
    delete copy.rev; delete copy.deviceId;
    if (copy.run) delete copy.run.savedAt; // saveRun refreshes it on collect
    var str = "";
    try { str = JSON.stringify(copy); } catch (e) { return ""; }
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36) + ":" + str.length;
  }
  function cloudApply(data) {
    if (!isPlainObj(data)) return null;
    // Always merge with the current local state first: progress made
    // while a sync was in flight can never be rolled back by applying.
    var before = cloudCollect();
    var merged = hagoraMergeProgress(before, cloudRestore(data));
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
      refreshSettingsUI(); refreshStartScreen(); renderThemes();
      renderAlbum(); renderMissions(); refreshDailyScreen();
      lastBarKey = ""; updateBar();
    } catch (e) {}
    if (langChanged) { LANG = settings.lang; applyLanguage(); }
    // A mission completed by the other device is rewarded here too
    // (claimed missions are unioned, so this cannot double-pay).
    checkMissions();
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
          if (!user) {
            cloudStopListener();
            cloudMergedForUid = "";
            cloudKnownRev = -1;
            cloudLastHash = "";
            storeRemove("hagora-cloud-signed-in");
            refreshCloudUI();
            return;
          }
          storeSet("hagora-cloud-signed-in", "1");
          storeRemove("hagora-cloud-pending-signin");
          if (cloudExplicitSignIn && storeGet("hagora-cloud-deleted-uid") === user.uid) {
            storeRemove("hagora-cloud-deleted-uid");
          }
          cloudExplicitSignIn = false;
          refreshCloudUI();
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
      var rev = clampInt(data && data.rev, 0, 1000000000, 0);
      if (rev <= cloudKnownRev) return; // our own write / already applied
      cloudKnownRev = rev;
      var merged = cloudApply(data);
      if (!merged) return;
      cloudLastHash = cloudHash(merged);
      cloudLastSyncAt = Date.now();
      storeSet("hagora-cloud-last-sync", String(cloudLastSyncAt));
      cloudSetStatus("cloudSynced",
        new Date(cloudLastSyncAt).toLocaleTimeString(LANG === "en" ? "en-US" : "ar-EG-u-nu-latn"));
      // Local-only progress merged in above still needs pushing.
      if (cloudHash(merged) !== cloudHash(cloudRestore(data))) cloudScheduleSync();
    }, function (err) {
      cloudWarn("listener", err);
      if (cloudUser) {
        cloudSetStatus(typeof navigator !== "undefined" && navigator.onLine === false
          ? "cloudOffline" : "cloudError");
      }
    });
  }
