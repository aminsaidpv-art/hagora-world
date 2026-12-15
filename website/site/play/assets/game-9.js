      var img = new Image();
      img.src = ANIMAL_SPRITES[name][v];
      spriteImgs[name][v] = img;
      // preload other expressions only once a non-base variant is used
      // (gameplay), not for the base-art preload of all 88 shapes
      if (v !== "base") Object.keys(ANIMAL_SPRITES[name]).forEach(function (ov) {
        if (!spriteImgs[name][ov]) {
          var o = new Image(); o.src = ANIMAL_SPRITES[name][ov];
          spriteImgs[name][ov] = o;
        }
      });
    }
    return spriteImgs[name][v];
  }
  // preload base art for every shape (album/evolution/start screens)
  Object.keys(ANIMAL_SPRITES).forEach(function (name) { spriteImg(name, "base"); });
  function animalSprite(f, b, seed, expr) {
    var set = ANIMAL_SPRITES[f.name];
    if (!set) return null;
    var v = "base";
    var blinkCycle = (nowSec + seed * 2.7) % 5.1;
    if (expr === "dead") v = set["dead"] ? "dead" : "fear";
    else if (expr === "happy" || expr === "hearts") v = "happy";
    else if (expr === "bored") v = set["bored"] ? "bored" : "blink";
    else if (blinkCycle < 0.13) v = "blink";
    else if (expr === "fear") v = set["fear"] ? "fear" : "up";
    else {
      var look = Math.floor((nowSec + seed * 2.3) / 2.6) % 4;
      v = ["base", "left", "base", "right"][look];
      if (b.vy > 220) v = "up";
    }
    var img = spriteImg(f.name, v);
    if (img && img.complete && img.naturalWidth) { b._sprVariant = v; return img; }
    return null;
  }
  function drawFruit(b) {
    var set = currentSet();
    var f = set ? set[b.level] : FRUITS[b.level];
    var squash = 1 + (b.pop || 0) * 0.18;
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.angle) ctx.rotate(b.angle);
    ctx.scale(squash, 2 - squash > 0 ? 1 / squash : 1);
    // Arms only during the piece's first drop from the top (latched
    // per body in drop/stepPhysics) — never velocity-triggered, so
    // settled fruit never regrows arms on the slightest movement.
    if (!set && !b.isPreview && b.arms && !b.dead) drawArms(b, f);
    if (set) {
      // the drawing itself, round and full-size: no circle around it.
      // Animals keep their own features and animate as a whole per mood;
      // non-animal shapes get the animated face.
      var expr = expressionOf(b);
      var seed = ((b.id || 0) * 1.37) % 6.28;
      if (expr !== "dead") shapePersonality(f, b, seed, expr);
      if (f.animal) {
        // lively whole-body animation so the animal's own features move:
        // sway + bob + squash-stretch, stronger per mood
        var sway = Math.sin(nowSec * 2.6 + seed) * 0.07;
        var bob = Math.sin(nowSec * 3.4 + seed) * b.r * 0.045;
        var squashA = Math.sin(nowSec * 4.2 + seed) * 0.055;
        if (expr === "fear") {
          ctx.translate(Math.sin(nowSec * 31 + seed) * 1.6, Math.cos(nowSec * 27 + seed) * 1.6);
          sway *= 2.2;
        }
        if (expr === "happy") {
          bob = -Math.abs(Math.sin(nowSec * 9 + seed)) * b.r * 0.22;
          squashA = Math.sin(nowSec * 9 + seed) * 0.12;
          sway = Math.sin(nowSec * 9 + seed) * 0.1;
        }
        if (expr === "hearts") { bob = Math.sin(nowSec * 5 + seed) * b.r * 0.08; sway *= 1.8; }
        if (expr === "bored") { sway = Math.sin(nowSec * 1.2 + seed) * 0.12; bob *= 0.4; squashA *= 0.5; }
        if (expr === "lonely") sway = Math.sin(nowSec * 4.5 + seed) * 0.16;
        if (expr === "dead") { sway = 0; bob = 0; squashA = 0; }
        ctx.translate(0, bob);
        ctx.rotate(sway);
        // periodic blink: a quick vertical squash so the face itself moves
        ctx.scale(1 + squashA, 1 - squashA);
      }
      var spr = animalSprite(f, b, seed, expr);
      var drewSprite = false;
      if (spr) {
        var ss = b.r * 2.08 * (f.scale || 1);
        var nm = (typeof SPRITE_NORM !== "undefined" && SPRITE_NORM[f.name] && SPRITE_NORM[f.name][b._sprVariant]) || [1,0,0];
        var ds = ss * nm[0];
        ctx.drawImage(spr, -ds / 2 + ss * nm[1], -ds / 2 + ss * nm[2], ds, ds);
        drewSprite = true;
      } else if (f.custom === "date") {
        // a real date: brown oval with wrinkle lines and a little stem
        var dg = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.4, b.r * 0.15, 0, 0, b.r);
        dg.addColorStop(0, "#c47b3a"); dg.addColorStop(0.55, "#8a4b1f"); dg.addColorStop(1, "#5e2f10");
        ctx.beginPath(); ctx.ellipse(0, 0, b.r * 0.82, b.r * 0.98, 0, 0, Math.PI * 2);
        ctx.fillStyle = dg; ctx.fill();
        ctx.strokeStyle = "rgba(62,32,10,.65)"; ctx.lineWidth = Math.max(1.4, b.r * 0.06);
        for (var wl = -2; wl <= 2; wl++) {
          ctx.beginPath();
          ctx.moveTo(wl * b.r * 0.3, -b.r * 0.72);
          ctx.quadraticCurveTo(wl * b.r * 0.38, 0, wl * b.r * 0.3, b.r * 0.72);
          ctx.stroke();
        }
        ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = Math.max(2, b.r * 0.09);
        ctx.beginPath(); ctx.moveTo(0, -b.r * 0.95); ctx.lineTo(b.r * 0.16, -b.r * 1.12); ctx.stroke();
      } else if (f.custom === "pyramid") {
        // a sandy pyramid: two shaded faces with stone courses
        var pw = b.r * 1.02, ph = b.r * 0.95;
        ctx.beginPath();
        ctx.moveTo(0, -ph); ctx.lineTo(-pw, ph); ctx.lineTo(0, ph); ctx.closePath();
        ctx.fillStyle = "#e8c07a"; ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -ph); ctx.lineTo(pw, ph); ctx.lineTo(0, ph); ctx.closePath();
        ctx.fillStyle = "#c9974f"; ctx.fill();
        ctx.strokeStyle = "rgba(122,84,32,.55)";
        ctx.lineWidth = Math.max(1.2, b.r * 0.045);
        for (var row = 1; row <= 4; row++) {
          var ry = -ph + (2 * ph) * row / 5;
          var half = pw * row / 5;
          ctx.beginPath(); ctx.moveTo(-half, ry); ctx.lineTo(half, ry); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(0, -ph); ctx.lineTo(0, ph); ctx.stroke();
      } else if (f.custom === "planet") {
        // a cute little planet: violet sphere, soft spots, thin ring
        ctx.save();
        ctx.rotate(-0.32);
        ctx.beginPath(); ctx.ellipse(0, b.r * 0.18, b.r * 1.18, b.r * 0.34, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(209,196,255,.85)"; ctx.lineWidth = Math.max(3, b.r * 0.13); ctx.stroke();
        ctx.restore();
        var pg = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.15, 0, 0, b.r);
        pg.addColorStop(0, "#f3e8ff"); pg.addColorStop(0.45, "#b197fc"); pg.addColorStop(1, "#7048e8");
        ctx.beginPath(); ctx.arc(0, 0, b.r * 0.92, 0, Math.PI * 2);
        ctx.fillStyle = pg; ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.35)";
        [[-0.42, 0.32, 0.2], [0.38, -0.42, 0.16], [0.52, 0.42, 0.13]].forEach(function (p) {
          ctx.beginPath(); ctx.ellipse(p[0] * b.r, p[1] * b.r, p[2] * b.r, p[2] * b.r * 0.7, 0.4, 0, Math.PI * 2); ctx.fill();
        });
        ctx.save();
        ctx.rotate(-0.32);
        ctx.beginPath(); ctx.ellipse(0, b.r * 0.18, b.r * 1.18, b.r * 0.34, 0, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.strokeStyle = "#d0bfff"; ctx.lineWidth = Math.max(3, b.r * 0.13); ctx.stroke();
        ctx.restore();
      } else {
        var fg = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.15,
          0, 0, b.r);
        fg.addColorStop(0, "#ffffff");
        fg.addColorStop(0.25, f.color);
        fg.addColorStop(1, f.dark);
        ctx.beginPath(); ctx.arc(0, 0, b.r * 0.96, 0, Math.PI * 2);
        ctx.fillStyle = fg; ctx.fill();
      }
      // glossy highlight so the shape reads round and alive, not flat
      // (fallback art only: over a sprite it would draw a visible disc)
      if (!drewSprite) {
      ctx.save();
      var gloss = ctx.createRadialGradient(-b.r * 0.38, -b.r * 0.45, 2, -b.r * 0.38, -b.r * 0.45, b.r * 0.85);
      gloss.addColorStop(0, "rgba(255,255,255,.5)");
      gloss.addColorStop(0.55, "rgba(255,255,255,.12)");
      gloss.addColorStop(1, "rgba(255,255,255,0)");
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 0.96, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = gloss;
      ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);
      var shade = ctx.createLinearGradient(0, b.r * 0.25, 0, b.r);
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(1, "rgba(0,0,0,.16)");
      ctx.fillStyle = shade;
      ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);
      ctx.restore();
      }
      if (f.animal) {
        if (expr === "hearts") {
          ctx.fillStyle = "#ff5d8f";
          drawHeart(-b.r * 0.75, -b.r * 0.85 + Math.sin(nowSec * 4 + seed) * 3, b.r * 0.16);
          drawHeart(b.r * 0.78, -b.r * 0.7 + Math.cos(nowSec * 4 + seed) * 3, b.r * 0.13);
        }
        if (expr === "happy") {
          drawSparkle(-b.r * 0.8,
            -b.r * 0.75 + Math.sin(nowSec * 6 + seed) * 3, b.r * 0.24);
          drawSparkle(b.r * 0.82,
            -b.r * 0.55 + Math.cos(nowSec * 6 + seed) * 3, b.r * 0.2);
        }
        if (expr === "fear") {
          drawDroplet(b.r * 0.85,
            -b.r * 0.7 + Math.abs(Math.sin(nowSec * 7 + seed)) * 5,
            b.r * 0.2);
        }
        if (expr === "bored") {
          ctx.fillStyle = "rgba(90,90,160,.85)";
          ctx.font = "bold " + Math.round(b.r * 0.5) + "px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Z", b.r * 0.72, -b.r * 0.78 + Math.sin(nowSec * 2 + seed) * 3);
        }
      } else if (!f.animal && !drewSprite) {
        drawFace(b);
      }
      ctx.restore();
      return;
    }
    // fruit sprite 3d: same generated style, size fills the ball
    var fspr = animalSprite(f, b, ((b.id || 0) * 1.37) % 6.28, expressionOf(b));
    if (fspr) {
      var fss = b.r * 2.08;
      var fnm = (typeof SPRITE_NORM !== "undefined" && SPRITE_NORM[f.name] && SPRITE_NORM[f.name][b._sprVariant]) || [1,0,0];
      var fds = fss * fnm[0];
      ctx.drawImage(fspr, -fds / 2 + fss * fnm[1], -fds / 2 + fss * fnm[2], fds, fds);
      ctx.restore();
      return;
    }
    var grad = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.15, 0, 0, b.r);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.25, f.color);
    grad.addColorStop(1, f.dark);
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = f.dark;
    ctx.stroke();
    // watermelon stripes / pineapple crosshatch
    if (b.level === MAX_LEVEL || b.level === 8) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = b.level === MAX_LEVEL ? "rgba(27,94,32,.55)" : "rgba(184,115,0,.45)";
      ctx.lineWidth = Math.max(3, b.r * 0.09);
      for (var s = -2; s <= 2; s++) {
        ctx.beginPath();
        ctx.moveTo(s * b.r * 0.42, -b.r);
        ctx.quadraticCurveTo(s * b.r * 0.62, 0, s * b.r * 0.42, b.r);
        ctx.stroke();
      }
      ctx.restore();
    }
    // stem + leaf
    if (b.level !== 2) {
      ctx.strokeStyle = "#7a4a21";
      ctx.lineWidth = Math.max(2, b.r * 0.07);
      ctx.beginPath();
      ctx.moveTo(0, -b.r + 2);
      ctx.quadraticCurveTo(2, -b.r - b.r * 0.18, b.r * 0.18, -b.r - b.r * 0.24);
      ctx.stroke();
      ctx.fillStyle = "#37b24d";
      ctx.beginPath();
      ctx.ellipse(b.r * 0.3, -b.r - b.r * 0.16, b.r * 0.22, b.r * 0.11, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawFace(b);
    ctx.restore();
  }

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
          if (!friendMode && combo > stats.bestCombo) { stats.bestCombo = combo; saveStats(); }
          if (combo > runBestCombo) runBestCombo = combo;
          var comboCoinAt = [3, 5, 8].indexOf(combo);
          if (comboCoinAt >= 0 && !(comboCoinMask & (1 << comboCoinAt))) {
            comboCoinMask |= (1 << comboCoinAt);
            awardCoins(COIN_RATES.combo[combo], m.x, m.y - 34);
          }
          if (combo === 6 || m.level === 9) earnTool();
          if (!friendMode && m.level === MAX_LEVEL && !m.popped) { stats.watermelons++; saveStats(); }
          if (dailyMode && !over && m.level >= dailyGoalLevel) scheduleDailyEnd(true, 350);
          if (!friendMode && m.level === 7) { stats.peachCount++; }
          if (!friendMode && !m.popped) {
            stats.fruitCounts[m.level] = Math.min(1000000, (stats.fruitCounts[m.level] || 0) + 1);
            var am = albumFor(currentTheme).made;
            am[m.level] = Math.min(1000000, (am[m.level] || 0) + 1);
          }
          // stageMax drives stage unlocking: a challenge in a locked
          // stage must never raise it (no side unlocks).
          var prevStageMax = stats.stageMax[currentTheme] || 0;
          if (!friendMode && m.level > prevStageMax) {
            stats.stageMax[currentTheme] = m.level;
            if (m.level >= 5) awardCoins(m.level * 2, m.x, m.y - 34);
          }
          if (m.level === MAX_LEVEL && !m.popped) {
            awardCoins(COIN_RATES.biggestShape, m.x, m.y - 52);
          }
          var bonus = combo > 1 ? (combo - 1) * 5 : 0;
          score += (m.popped ? LEGENDARY_SCORE : m.points) + bonus;
          if (!friendMode) {
            if (score > stats.bestScoreRun) stats.bestScoreRun = score;
            saveStats();
          }
          checkMissions();
          if (combo >= 2) {
            comboBanner = { text: t("combo")(combo), bonus: bonus, until: nowSec + 1.4, born: nowSec };
            comboSound(combo);
          }
          if (!m.popped) { mergeSound(m.level); bigShapeSound(m.level); }
          if (m.level === MAX_LEVEL && !m.popped) {
            comboBanner = { text: t("reachedBiggest"), bonus: 0, until: nowSec + 2.2, born: nowSec };
            yaaySound(); vibrate(120);
            for (var bp = 0; bp < 60; bp++) {
              var bang = Math.random() * Math.PI * 2, bsp = 110 + Math.random() * 300;
              particles.push({ x: m.x, y: m.y, vx: Math.cos(bang) * bsp, vy: Math.sin(bang) * bsp - 170, life: 1.4, color: ["#ffd43b", "#ff5d8f", "#4dabf7", "#51cf66"][bp % 4] });
            }
          }
          if (m.popped) celebrateLegendary(m);
          if (m.level > maxLevelReached) { maxLevelReached = m.level; renderEvolution(); }
          if (m.popped || combo >= 3) vibrate(70);
          else if (m.level >= 5) vibrate(30);
          // YAAY moments: big combo, big fruit, score milestone
          if (!m.popped && (combo >= 3 || m.level >= 7 || score >= nextMilestone)) {
            if (score >= nextMilestone) nextMilestone += 300;
            comboBanner = { text: "Yaaay!", bonus: bonus, until: nowSec + 1.6, born: nowSec };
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
          if (!m.popped) {
            popups.push({ x: m.x, y: m.y - 10, text: "+" + m.points, life: 1 });
          }
          for (var p = 0; p < 14; p++) {
            var ang = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160;
            particles.push({ x: m.x, y: m.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60, life: 0.7, color: FRUITS[m.level].color });
          }
        });
      }
      if (!friendMode && score > best) { best = score; storeSet("suika-best", String(best)); }
      updateBar();
      // danger line check (grace decay instead of instant reset, so a
      // jittering pile above the line still ends the game)
      var danger = isDanger(balls);
      dangerTimer = danger
        ? dangerTimer + dt
        : Math.max(0, dangerTimer - dt * 2);
      if (danger && nowSec - (frame.lastBeep || 0) > 0.95) {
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
      if (dangerTimer > DANGER_SECONDS && dailyMode && !dailyGoalReached) {
        endChallenge(false);
      } else if (dangerTimer > DANGER_SECONDS && friendMode) {
        endFriendChallenge();
      } else if (dangerTimer > DANGER_SECONDS && !dailyMode) {
        over = true;
        stats.games++;
        if (score > stats.bestScoreRun) stats.bestScoreRun = score;
        recordStageRun(); awardRunEndCoins();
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
        setIconText("again", "play", t("playAgain"));
        document.getElementById("new-record").classList.toggle(
          "hidden", !(score > bestAtRunStart && score > 0));
        lastEndState = { type: "gameover", score: score, best: best, maxLevel: maxLevelReached,
          combo: runBestCombo, coins: runCoins, stage: currentTheme };
        document.getElementById("overlay-text").textContent =
          t("overText")(score, best, "", shapeName(setItem(maxLevelReached).name)) +
          (runCoins > 0 ? "\n" + t("coinsEarned")(runCoins) : "");
        overlay.classList.add("show");
        applyMusic();
        if (window.__hagoraOnRunFinished) window.__hagoraOnRunFinished();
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
      ctx.fillText(String(Math.max(1, Math.ceil(DANGER_SECONDS - dangerTimer))), W / 2, 92);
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
      var aw = 11 + strength * 9;
      ctx.translate(dir * strength * 46, 0);
      ctx.beginPath();
      ctx.moveTo(dir * aw, 0);
      ctx.lineTo(-dir * aw * 0.7, -aw * 0.75);
      ctx.lineTo(-dir * aw * 0.7, aw * 0.75);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    particles = particles.filter(function (p) { return p.life > 0; });
    particles.forEach(function (p) {
      p.life -= gameDt; p.x += p.vx * gameDt; p.y += p.vy * gameDt; p.vy += 500 * gameDt;
      ctx.globalAlpha = Math.max(Math.min(p.life, 1), 0);
      ctx.fillStyle = p.color;
      if (p.heart) drawHeart(p.x, p.y, 7);
      else if (p.star) {
        p.rot = (p.rot || 0) + (p.vr || 0) * gameDt;
        drawStar(p.x, p.y, p.size || 8, p.rot);
      } else if (p.confetti) {
        p.rot = (p.rot || 0) + (p.vr || 0) * gameDt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-(p.size || 6) / 2, -(p.size || 6) / 4,
          p.size || 6, (p.size || 6) / 2);
        ctx.restore();
      } else { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); }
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
      ctx.direction = LANG === "ar" ? "rtl" : "ltr";
      ctx.translate(W / 2, 190);
      ctx.scale(scale, scale);
      ctx.globalAlpha = Math.min(1, (comboBanner.until - nowSec) / 0.35);
      var bannerSize = 40;
      ctx.font = "900 " + bannerSize + "px Tahoma, Arial";
      while (bannerSize > 16 &&
             ctx.measureText(comboBanner.text).width * scale > W - 24) {
        bannerSize -= 2;
        ctx.font = "900 " + bannerSize + "px Tahoma, Arial";
      }
      ctx.textAlign = "center";
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#8a5a2b";
      ctx.strokeText(comboBanner.text, 0, 0);
      ctx.fillStyle = "#ffd43b";
      ctx.fillText(comboBanner.text, 0, 0);
      if (comboBanner.sub || comboBanner.bonus > 0) {
        var subText = comboBanner.sub ||
          ("+" + fmtNum(comboBanner.bonus) + " " + t("bonus"));
        var subSize = 20;
        ctx.font = "800 " + subSize + "px Tahoma, Arial";
        while (subSize > 12 &&
               ctx.measureText(subText).width * scale > W - 24) {
          subSize -= 1;
          ctx.font = "800 " + subSize + "px Tahoma, Arial";
        }
        ctx.fillStyle = "#fff";
        ctx.strokeText(subText, 0, 32);
        ctx.fillText(subText, 0, 32);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    popups = popups.filter(function (p) { return p.life > 0; });
    popups.forEach(function (p) {
      p.life -= gameDt; p.y -= 42 * gameDt;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = "#8a5a2b";
      ctx.direction = LANG === "ar" ? "rtl" : "ltr";
      ctx.textAlign = "center";
      // Wrap + shrink long texts (daily goal sentence) to the board.
      var size = 20;
      ctx.font = "800 " + size + "px Tahoma, Arial";
      var words = String(p.text).split(" ");
      var lines = [], cur = "";
      words.forEach(function (w) {
        var trial = cur ? cur + " " + w : w;
        if (ctx.measureText(trial).width > W - 28 && cur) {
          lines.push(cur); cur = w;
        } else cur = trial;
      });
      if (cur) lines.push(cur);
      while (size > 13 && lines.some(function (ln) {
        return ctx.measureText(ln).width > W - 28;
      })) {
        size -= 1;
        ctx.font = "800 " + size + "px Tahoma, Arial";
      }
      lines.forEach(function (ln, li) {
        ctx.fillText(ln, W / 2, p.y + li * (size + 5));
      });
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
    if (friendMode) friendIndex = 0; // retry: identical drop sequence
    else if (dailyMode) resetDailyChallenge();
    document.querySelector("#overlay .big").textContent = t("gameOver");
    setIconText("again", "play", t("playAgain"));
    start();
    updateScoreLabel();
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
    if (typeof refreshProfileChip === "function") refreshProfileChip();
    var _hn = document.getElementById("start-header-name");
    if (_hn) _hn.textContent = t("title");
    refreshStartLogo();
    var _playBtn = document.getElementById("play");
    if (_playBtn) _playBtn.setAttribute("aria-label", t("play"));
    var _playWord = document.getElementById("play-word-img");
    if (_playWord && _playWord.src !== PLAY_WORD_SRC)
      _playWord.src = PLAY_WORD_SRC;
    renderShapeGrid();
    if (typeof renderLoginReward === "function") renderLoginReward();
    setStartLabel("album-btn", t("album"));
    refreshShopTile();
    setStartLabel("feedback-open", t("feedbackTileShort"));
    var lbBtn = document.getElementById("leaderboard-btn");
    if (lbBtn) { setStartLabel("leaderboard-btn", t("lbTile")); lbBtn.hidden = TRIAL_ALL_UNLOCKED; }
    document.getElementById("start-best").textContent =
      best > 0 ? t("bestScore")(best) : "";
    document.getElementById("start-best-row").hidden = !(best > 0);
    document.getElementById("start-stats").innerHTML =
      '<div class="mini-stats">' +
      '<div class="mini-stat"><b>' + fmtNum(stats.games) + '</b><span>' + t("gamesShort") + "</span></div>" +
      '<div class="mini-stat"><b>×' + fmtNum(Math.max(stats.bestCombo, 1)) + '</b><span>' + t("comboShort") + "</span></div>" +
      '<div class="mini-stat"><b>' + t("timesShort")(stats.watermelons) + '</b><span>' + t("biggestShort") + "</span></div></div>";
    var history = loadHistory();
    document.getElementById("start-history").innerHTML = history.length
      ? '<div class="history-chips"><span class="history-label"><img class="start-icon" src="' + START_ICONS.history + '" alt="">' + t("lastRuns").replace("<br>", "") + "</span>" + history.map(function (h) {
          var hs = THEME_SETS[h.theme || ""];
          var spr = spriteTag(hs ? hs[h.maxLevel].name : FRUITS[h.maxLevel].name, 19);
          return '<span class="history-chip">' + (spr || '<img src="' + START_ICONS.watermelon + '" alt="">') + t("points")(h.score) + "</span>";
        }).join("") + "</div>"
      : "";
    setStartLabel("daily-btn", t("daily"));
    var _coinNum = document.getElementById("start-coin-num");
    if (_coinNum) _coinNum.textContent = fmtNum(coinBalance());
    var _coinPill = document.getElementById("start-coin-pill");
    if (_coinPill) _coinPill.setAttribute("aria-label", t("shop"));
    var _dailyBtn = document.getElementById("daily-btn");
    if (_dailyBtn && typeof dailyDoneDate === "function")
      _dailyBtn.classList.toggle("claimable",
        dailyDoneDate() !== localDateStr());
    var friendBtn = document.getElementById("friend-btn");
    if (friendBtn) {
      setStartLabel("friend-btn", t("friendTile"));
      friendBtn.classList.toggle("has-run",
        !!(typeof loadFriendRun === "function" && loadFriendRun()));
    }
    var run = loadRun();
    var canContinue = !!(run && (run.balls.length || run.score > 0 || run.dailyMode));
    document.getElementById("continue-btn").classList.toggle("hidden", !canContinue);
    if (canContinue) {
      var _cont = CONTINUE_TEXT[LANG] || CONTINUE_TEXT.ar;
      setStartLabel("continue-btn", _cont.label);
      var _contScore = document.getElementById("continue-score");
      if (_contScore) _contScore.textContent = _cont.score(run.score);
      document.getElementById("continue-btn")
        .setAttribute("aria-label", t("continueRun")(run.score));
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
    document.getElementById("friend-screen").classList.add("hidden");
    document.getElementById("profile-screen").classList.add("hidden");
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
    if (!document.getElementById("gift-screen").classList.contains("hidden")) {
      closeGiftWindow();
    } else if (!document.getElementById("login-screen").classList.contains("hidden")) {
      closeLoginReward();
    } else if (!confirmScreen.classList.contains("hidden")) {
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
    var prizeLine = dailyPrizeLine(ch.date);
    if (prizeLine) {
      popups.push({ x: W / 2, y: 248, text: prizeLine, life: 2.4 });
    }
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
      var c = Math.max(album.drop[i] || 0, album.made[i] || 0);
      var locked = c === 0 && (reachedBefore < i || (i === 0 && !albumHasAny && reachedBefore === 0));
      var emoji = set ? set[i].emoji : "";
      var nm = set ? set[i].name : f.name;
      if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[nm]) emoji = '<img class="a-sprite" src="' + ANIMAL_SPRITES[nm].base + '" alt="" style="--s:' + spriteBoost(nm) + '">';
      var name = shapeName(set ? set[i].name : f.name);
      return '<div class="album-item' + (locked ? " locked" : "") + '">' +
        '<div class="a-emoji">' + (locked ? uiIcon("mystery") : emoji) + "</div>" +
        '<div class="a-name">' + (locked ? (LANG === "ar" ? "؟؟؟" : "???") : name) + "</div>" +
        '<div class="a-count">' + (c > 0 ? (i <= 4 ? t("droppedTimes")(c) : t("madeTimes")(c)) : ((locked || reachedBefore < i) ? t("notReachedYet") : t("reachedBefore"))) + "</div></div>";
    }).join("") + '<div class="screen-sub" style="grid-column:1/-1; margin-top:2px; font-size:12px;">' +
      t("albumNote") + " · " +
      escText(t("legendaryCount")(
        (stats.stageStats[stageStatsKey(albumTheme)] || {}).legendary || 0
      ).trim()) + '</div>';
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
  // v7.7 mockup pastels (night is light lavender now).
  var STAGE_COLORS = ["#c9f2cf", "#e4f5d8", "#cfe9fd", "#fdeeda", "#d8f3e4", "#e3f0fa", "#ddd8f2", "#fde0ea"];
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
    var _themesCoin = document.getElementById("themes-coin-pill");
    if (_themesCoin) {
      var _tcImg = _themesCoin.querySelector("img");
      if (_tcImg && _tcImg.src !== COIN_ICON) _tcImg.src = COIN_ICON;
      document.getElementById("themes-coin-label").textContent =
        t("coinsShort");
      document.getElementById("themes-coin-num").textContent =
        fmtNum(coinBalance());
      _themesCoin.setAttribute("aria-label",
        String(t("coinsBalance")(coinBalance())).trim());
    }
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
        '" data-theme="' + th.id + '" style="background:' + STAGE_COLORS[idx] + '">' +
        state +
        (art ? '<img class="stage-art" src="' + ANIMAL_SPRITES[goal.name].base + '" alt="">' : "") +
        '<span class="stage-name">' + escText(stageName(th.id)) + "</span>" +
        '<span class="t-status">' + status + "</span>" +
        (!un && !TRIAL_ALL_UNLOCKED
          ? '<span class="stage-price">' + uiIcon("coin") +
            escText(t("unlockStagePrice")(stageUnlockPrice(idx)).trim()) +
            "</span>" : "") +
        "</button>";
    }).join(""); // v7.7: no arrows/path between stage cards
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
