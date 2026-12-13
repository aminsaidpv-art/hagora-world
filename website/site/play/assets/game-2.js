var SPRITE_BOOST = {"سلطعون": 1.16, "جمبري": 1.18, "سمكة": 1.027, "أخطبوط": 1.0, "سمكة منتفخة": 1.028, "حبار": 1.046, "سلحفاة": 1.098, "قرش": 1.145, "دولفين": 1.103, "حوت": 1.08, "عقرب": 1.038, "سحلية": 1.02, "ثعبان": 1.031, "جمل": 1.135, "رائد فضاء": 1.18, "صدفة": 1.18, "صبار صغير": 1.046, "نخلة": 1.085, "واحة": 1.003, "شمس": 1.007, "الشمس": 1.007, "نجمة صغيرة": 1.02, "صاروخ": 1.043, "طبق طائر": 1.18, "كوكب الأرض": 1.025, "زحل": 1.18, "مجرة": 1.09, "ندفة تلج": 1.053, "بطريق": 1.106, "فقمة": 1.053, "بومة": 1.081, "رنة": 1.18, "جبل تلج": 1.135, "رجل التلج": 1.084, "بونبوني": 1.18, "مصاصة": 1.18, "كب كيك": 1.116, "بان كيك": 1.067, "آيس كريم": 1.18, "كوكيز": 1.01, "شوكولاتة": 1.165, "تورتة": 1.013, "كريم كراميل": 1.18, "كيكة فراولة": 1.007, "تاج الحلويات": 1.107, "بيضة": 1.112, "كتكوت": 1.155, "بطة": 1.135, "أرنب": 1.18, "خروف": 1.038, "ماعز": 1.09, "بقرة": 1.073, "حصان": 1.18, "جرار": 1.035, "عباد الشمس": 1.103, "دودة": 1.18, "فراشة": 1.081, "ضفدع": 1.053, "قرد": 1.106, "ببغاء": 1.18, "حمار وحشي": 1.18, "زرافة": 1.18, "فرس النهر": 1.155, "نمر": 1.135, "فيل": 1.065, "أسد": 1.075, "زلاجة بابا نويل": 1.135, "بابا نويل": 1.18, "بيت إسكيمو": 1.18, "تمرة": 1.18, "هرم": 1.103, "كوكب صغير": 1.003, "كرز": 1.035, "فراولة": 1.107, "عنب": 1.09, "يوسفي": 1.0, "كاكا": 1.003, "تفاح": 1.013, "كمثرى": 1.121, "خوخ": 1.038, "أناناس": 1.18, "شمام": 1.069, "بطيخ": 1.027, "هلال": 1.057, "قمر كامل": 1.035, "حمار": 1.135, "خيمة": 1.075, "دب قطبي": 1.16};
function spriteBoost(nm) { return (typeof SPRITE_BOOST !== "undefined" && SPRITE_BOOST[nm]) || 1; }
function chainSprites(names) {
  var arrow = (typeof LANG !== "undefined" && LANG === "en") ? "\u2192" : "\u2190";
  return names.map(function (nm, i) {
    var g = (0.62 + i * 0.038).toFixed(3);
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[nm])
      return '<img class="chain-sprite" src="' + ANIMAL_SPRITES[nm].base +
        '" alt="" style="--s:' + spriteBoost(nm) + ';--g:' + g + '">';
    return nm;
  }).join(arrow);
}
  var spriteImgs = {};
  function spriteImg(name, v) {
    if (!spriteImgs[name]) spriteImgs[name] = {};
    if (!spriteImgs[name][v]) {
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
    var blinkCycle = (nowSec + seed * 2.7) % 4.3;
    if (expr === "dead") v = set["dead"] ? "dead" : "fear";
    else if (expr === "happy" || expr === "hearts") v = "happy";
    else if (expr === "bored") v = set["bored"] ? "bored" : "blink";
    else if (blinkCycle < 0.13) v = "blink";
    else if (expr === "fear") v = set["fear"] ? "fear" : "up";
    else {
      var look = Math.floor((nowSec + seed * 2.3) / 1.6) % 4;
      v = ["base", "left", "base", "right"][look];
      if (b.vy > 220) v = "up";
    }
    var img = spriteImg(f.name, v);
    return img && img.complete && img.naturalWidth ? img : null;
  }
  function drawFruit(b) {
    var set = currentSet();
    var f = set ? set[b.level] : FRUITS[b.level];
    var squash = 1 + (b.pop || 0) * 0.18;
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.angle) ctx.rotate(b.angle);
    ctx.scale(squash, 2 - squash > 0 ? 1 / squash : 1);
    // arms appear only while falling, not all the time
    if (!set && !b.isPreview && b.vy > 150 && !b.dead) drawArms(b, f);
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
          ctx.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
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
        var blinkCycle = (nowSec + seed * 1.7) % 3.1;
        var blink = blinkCycle < 0.13 ? Math.sin(blinkCycle / 0.13 * Math.PI) * 0.16 : 0;
        ctx.scale(1 + squashA + blink * 0.4, 1 - squashA - blink);
      }
      // soft ground shadow for depth
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = "#3a2a1a";
      ctx.beginPath();
      ctx.ellipse(b.r * 0.08, b.r * 0.92, b.r * 0.78, b.r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      var spr = animalSprite(f, b, seed, expr);
      var drewSprite = false;
      if (spr) {
        var ss = b.r * 2.08 * (f.scale || 1);
        ctx.drawImage(spr, -ss / 2, -ss / 2, ss, ss);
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
        ctx.font = Math.round(b.r * 1.95) + "px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(f.emoji, 0, b.r * 0.05);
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
          ctx.font = Math.round(b.r * 0.42) + "px serif";
          ctx.textAlign = "center";
          ctx.fillText("✨", -b.r * 0.8, -b.r * 0.75 + Math.sin(nowSec * 6 + seed) * 3);
          ctx.fillText("✨", b.r * 0.82, -b.r * 0.55 + Math.cos(nowSec * 6 + seed) * 3);
        }
        if (expr === "fear") {
          ctx.font = Math.round(b.r * 0.4) + "px serif";
          ctx.textAlign = "center";
          ctx.fillText("💦", b.r * 0.85, -b.r * 0.7 + Math.abs(Math.sin(nowSec * 7 + seed)) * 5);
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
      ctx.drawImage(fspr, -fss / 2, -fss / 2, fss, fss);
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
    if (typeof window.__nativeTilt === "number") tiltTarget = window.__nativeTilt;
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
          stats.fruitCounts[m.level] = (stats.fruitCounts[m.level] || 0) + 1;
          var am = albumFor(currentTheme).made; am[m.level] = (am[m.level] || 0) + 1;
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
      if (dangerTimer > 1.5 && dailyMode) {
        endChallenge(false);
      } else if (dangerTimer > 1.5) {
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
  function refreshStartScreen() {
    var icons = FRUITS.map(function (f, i) { return setItem(i).emoji; });
    document.getElementById("start-title").textContent = icons[10] + " " + t("title") + (TRIAL_ALL_UNLOCKED ? " " + t("trial") : "");
    document.getElementById("start-chain").innerHTML = chainSprites(FRUITS.map(function (f, i) { return setItem(i).name; }));
    document.getElementById("start-sub").textContent =
      t("startSub")(shapeName(setItem(10).name), icons[10]);
    document.getElementById("album-btn").textContent = t("albumTitle");
    document.getElementById("start-best").textContent =
      best > 0 ? t("bestScore")(best) : "";
    document.getElementById("start-stats").innerHTML =
      t("biggestMade")(stats.watermelons) +
      " &nbsp;•&nbsp; " + t("bestCombo")(Math.max(stats.bestCombo, 1)) +
      "<br>" + t("gamesPlayed")(stats.games);
    var history = loadHistory();
    document.getElementById("start-history").innerHTML = history.length
      ? t("lastRuns") + history.map(function (h) {
          var hs = THEME_SETS[h.theme || ""]; return (hs ? hs[h.maxLevel].emoji : FRUITS[h.maxLevel].icon) + " " + t("points")(h.score);
        }).join(" &nbsp;•&nbsp; ")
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
  function renderThemes() {
    if (selectedTheme === null) selectedTheme = currentTheme;
    var current = selectedTheme;
    document.getElementById("themes-list").innerHTML = THEMES.map(function (th, idx) {
      var un = stageUnlocked(idx);
      var goal = stageItem(th.id, 10);
      var reached = stats.stageMax[th.id] || 0;
      var prevGoal = idx > 0 ? stageItem(THEMES[idx - 1].id, 10) : goal;
      var status = !un
        ? t("lockedStatus")(prevGoal.emoji, shapeName(prevGoal.name))
        : (reached >= 10 ? t("completedGoal")(goal.emoji, shapeName(goal.name))
                         : t("goalStatus")(goal.emoji, shapeName(goal.name), reached > 0 ? stageItem(th.id, reached).emoji : ""));
      return '<button type="button" class="theme-btn' + (current === th.id ? " active" : "") + (un ? "" : " locked") +
        '" data-theme="' + th.id + '"><span class="t-main">' + t("stage")(idx + 1, stageName(th.id), STAGE_ICONS[th.id]) +
        '<span class="t-status">' + status + "</span></span>" +
        '<span class="t-cond">' + (un ? (current === th.id ? t("selected") : t("choose")) : "🔒") + "</span></button>";
    }).join("");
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
  function applyLanguage() {
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === "en" ? "ltr" : "rtl";
    document.title = LANG === "en" ? "Play Hagora World — Free Merge Game for Kids"
      : "العب عالم هجورة — لعبة دمج مجانية للأطفال";
    setText("score-label", t("score")); setText("best-label", t("best"));
    setText("next-label", t("next"));
    document.getElementById("pause-btn").title = t("pause");
    document.getElementById("open-settings").title = t("settings");
    document.getElementById("exit-btn").title = t("exitHome");
    ["hammer", "bomb", "swap", "shake", "shrink"].forEach(function (n) {
      document.getElementById("tool-" + n).title = t(n);
    });
    document.getElementById("tool-undo").title = t("undo");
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
  document.getElementById("lang-en").addEventListener("click", function () {
    if (LANG === "en") return;
    LANG = "en"; settings.lang = "en"; saveSettings(); applyLanguage();
  });

  fitCanvas();
  start();
  applyLanguage();
  requestAnimationFrame(frame);

