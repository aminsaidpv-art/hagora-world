      var ang = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 220;
      particles.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 80, life: 0.8, color: color });
    }
  }
  function useToolAt(x, y) {
    if (toolMode === "hammer") {
      var target = null, bestDist = 1e9;
      balls.forEach(function (b) {
        if (b.level >= MAX_LEVEL) return; // never waste a hammer on the biggest shape
        var d = Math.hypot(b.x - x, b.y - y);
        if (d < b.r + 14 && d < bestDist) { bestDist = d; target = b; }
      });
      if (!target) return false;
      balls = balls.filter(function (b) { return b !== target; });
      burst(target.x, target.y, FRUITS[target.level].color, 22);
      bubblePop(220, 0.3); vibrate(50);
      consumeTool("hammer");
    } else if (toolMode === "bomb") {
      var radius = 78;
      var destroys = balls.some(function (b) {
        return b.level <= 8 && Math.hypot(b.x - x, b.y - y) < radius;
      });
      if (!destroys) return false; // nothing would be destroyed: keep the bomb
      balls = balls.filter(function (b) {
        var d = Math.hypot(b.x - x, b.y - y);
        if (d < radius && b.level <= 8) { burst(b.x, b.y, FRUITS[b.level].color, 10); return false; }
        if (d < radius + b.r) { // big fruit gets shoved, not destroyed
          var ang = Math.atan2(b.y - y, b.x - x);
          b.vx += Math.cos(ang) * 260; b.vy += Math.sin(ang) * 260 - 120;
        }
        return true;
      });
      burst(x, y, "#ffa94d", 34);
      tone(140, 0.4, "triangle", 0.3, 45);
      vibrate([70, 40, 70]);
      consumeTool("bomb");
    } else {
      return false;
    }
    toolMode = null;
    refreshTools();
    saveRun();
    return true;
  }
  function vibrate(pattern) {
    if (settings.vibrate && navigator.vibrate) navigator.vibrate(pattern);
  }
  function renderEvolution() {
    var set = (typeof currentSet === "function") ? currentSet() : null;
    var icons = FRUITS.map(function (f, i) {
      var nm = set ? set[i].name : f.name;
      if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[nm]) return '<img class="evo-sprite" src="' + ANIMAL_SPRITES[nm].base + '" alt="" style="--s:' + spriteBoost(nm) + ';--g:' + (0.62 + i * 0.038).toFixed(3) + '">';
      return set ? set[i].emoji : f.icon;
    });
    var el = document.getElementById("evolution");
    el.innerHTML = icons.map(function (icon, i) {
      var cls = "evo" + (i <= maxLevelReached ? " reached" : "") + (i === maxLevelReached ? " max" : "");
      return '<span class="' + cls + '">' + icon + "</span>" +
        (i < icons.length - 1 ? '<span class="arrow">›</span>' : "");
    }).join("");
    document.getElementById("pause-evolution").innerHTML = chainSprites(FRUITS.map(function (f, i) { return set ? set[i].name : f.name; }));
  }

  // ---- cartoon sounds, one pitch per fruit colour ---------------------
  // Pentatonic ladder: bigger fruit = higher, happier note.
  var NOTE_RATIOS = [1, 9/8, 5/4, 3/2, 5/3, 2, 9/4, 5/2, 3, 10/3, 4];
  function fruitFreq(level) { return 262 * NOTE_RATIOS[level]; }
  var audioCtx = null;
  // ---- settings (persisted) -------------------------------------------
  var settings = sanitizeSettingsData(safeStoredJSON("suika-settings", null));
  if (!safeStoredJSON("suika-settings", null)) settings.lang = LANG;
  var _qlang = new URLSearchParams(location.search).get("lang");
  if (["ar", "en", "fr", "de", "tr"].indexOf(_qlang) >= 0) settings.lang = _qlang;
  LANG = settings.lang;
  function saveSettings() {
    settings = sanitizeSettingsData(settings);
    LANG = settings.lang;
    settingsUpdatedAt = Date.now();
    storeSet("suika-settings", JSON.stringify(settings));
    storeSet("hagora-settings-updated-at", String(settingsUpdatedAt));
  }
  var soundOn = settings.sfx;
  // ---- background music: "Monkeys Spinning Monkeys" Kevin MacLeod, CC BY 4.0
  var music = null;
  function ensureMusic() {
    if (!music && typeof MUSIC_CHUNKS !== "undefined") {
      music = new Audio();
      music.loop = true;
      music.preload = "auto";
      music.preservesPitch = false; // let pitch rise with tempo when tense
      music.webkitPreservesPitch = false;
      var urls = [];
      for (var i = 0; i < MUSIC_CHUNKS; i++) {
        urls.push("assets/music/" + (i < 10 ? "0" : "") + i + ".bin");
      }
      Promise.all(urls.map(function (u) {
        return fetch(u).then(function (r) {
          if (!r.ok) throw new Error(u + " " + r.status);
          return r.arrayBuffer();
        });
      })).then(function (parts) {
        music.src = URL.createObjectURL(new Blob(parts, { type: "audio/mpeg" }));
        applyMusic();
      }).catch(function () { music = null; });
      // if the blob arrives after the tap that started play, the first
      // play() may be blocked by autoplay policy; retry on next input
      var retry = function () { applyMusic(); };
      document.addEventListener("pointerdown", retry);
      document.addEventListener("keydown", retry);
    }
    return music;
  }
  function applyMusic() {
    var m = ensureMusic();
    if (!m) return;
    m.volume = settings.musicVol;
    if (settings.music && playing && !paused && !over) {
      var p = m.play();
      if (p && p.catch) p.catch(function () { /* needs a tap first */ });
    } else {
      m.pause();
    }
  }
  var musicTension = 0;
  function updateMusicTension(dt) {
    if (!music) return;
    var target = 0;
    if (playing && !paused && !over && balls) {
      var top = 1e9;
      balls.forEach(function (b) {
        if (b.age > 1.2) top = Math.min(top, b.y - b.r);
      });
      if (top < LINE_Y + 110) {
        target = Math.max(target, Math.min(1, (LINE_Y + 110 - top) / 110) * 0.55);
      }
      if (dangerTimer > 0) {
        target = Math.max(target, 0.55 + Math.min(dangerTimer / DANGER_SECONDS, 1) * 0.45);
      }
    }
    musicTension += (target - musicTension) * Math.min(1, dt * 3);
    music.playbackRate = 1 + musicTension * 0.38;
    music.volume = Math.min(1, settings.musicVol * (1 + musicTension * 0.25));
  }
  var masterGain = null;
  function masterDest() {
    if (!audioCtx) return null;
    if (!masterGain) {
      // Master gain + compressor limiter: stacked merge/combo/big-shape
      // sounds can no longer clip past 0 dBFS.
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.9;
      var comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 18;
      comp.ratio.value = 12; comp.attack.value = 0.003;
      comp.release.value = 0.18;
      masterGain.connect(comp); comp.connect(audioCtx.destination);
    }
    return masterGain;
  }
  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { audioCtx = new AC(); } catch (e) { audioCtx = null; } }
    }
    if (audioCtx && audioCtx.state !== "running" && audioCtx.state !== "closed") {
      try {
        var p = audioCtx.resume();
        if (p && p.catch) p.catch(function () { /* next gesture retries */ });
      } catch (e) {}
    }
    preloadStageSamples();
  }
  function tone(freq, dur, type, vol, sweepTo, delay) {
    if (!soundOn || !audioCtx) return;
    var t0 = audioCtx.currentTime + (delay || 0);
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (sweepTo) osc.frequency.exponentialRampToValueAtTime(Math.max(sweepTo, 1), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime((vol || 0.18) * settings.sfxVol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(masterDest());
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  // childish cheerful cartoon voices: xylophone, bubble pops, giggles
  function xylo(freq, vol, delay) {
    tone(freq, 0.35, "sine", vol || 0.18, null, delay);
    tone(freq * 3, 0.12, "sine", (vol || 0.18) * 0.35, null, delay);
  }
  function bubblePop(freq, vol, delay) {
    tone(freq * 0.6, 0.1, "sine", vol || 0.2, freq * 1.8, delay);
  }
  function giggle(base, delay) {
    for (var i = 0; i < 4; i++) {
      tone(base * (1 + i * 0.18), 0.09, "sine", 0.09, base * (1.25 + i * 0.18), (delay || 0) + i * 0.085);
    }
  }
  function dropSound(level) { // cute slide-whistle "whee!"
    var f = fruitFreq(level);
    tone(f * 2.2, 0.22, "sine", 0.07, f * 1.1);
    bubblePop(f * 1.4, 0.1, 0.05);
  }
  function landSound(level, strength) { // springy boing
    var f = fruitFreq(level);
    tone(f * 0.9, 0.14, "triangle", 0.05 + strength * 0.1, f * 0.45);
    tone(f * 0.45, 0.16, "triangle", 0.04 + strength * 0.07, f * 0.75, 0.1);
  }
  // real recorded merge sounds per stage (not synthesized):
  // garden: bubble-wrap pop (CoolGuy198, Freesound, CC0)
  // sea: water plop (junggle, Freesound, CC BY-NC)
  // desert: bottle plopp (Moehre1992, Wikimedia Commons)
  // night: wind chimes (Wikimedia Commons, public domain)
  // snow: sleigh bells hit (Selector, Freesound, CC0)
  // candy: hard candy crunch (clif_creates, Freesound, CC0)
  // farm: same bubble-wrap pop as garden/fruit (Amin 2026-12-15)
  // jungle: monkey calls (Archeos, Freesound, CC0)
  var SFX_URLS = { garden: "assets/sfx/garden.mp3", sea: "assets/sfx/sea.mp3", desert: "assets/sfx/desert.mp3", night: "assets/sfx/night.mp3", snow: "assets/sfx/snow.mp3", candy: "assets/sfx/candy.mp3", jungle: "assets/sfx/jungle.mp3" };
  var sfxBuffers = {}, sfxPending = {};
  function decodeStageSample(key, done) {
    if (sfxBuffers[key]) { if (done) done(sfxBuffers[key]); return; }
    if (!audioCtx || typeof SFX_URLS === "undefined" || !SFX_URLS[key]) return;
    if (sfxPending[key]) { if (done) sfxPending[key].push(done); return; }
    sfxPending[key] = done ? [done] : [];
    function finish(buf) {
      var waiters = sfxPending[key] || [];
      delete sfxPending[key];
      if (buf) {
        sfxBuffers[key] = buf;
        waiters.forEach(function (cb) { try { cb(buf); } catch (e) {} });
      }
    }
    fetch(SFX_URLS[key]).then(function (r) {
        if (!r.ok) throw new Error(SFX_URLS[key] + " " + r.status);
        return r.arrayBuffer();
      }).then(function (buf) { return audioCtx.decodeAudioData(buf); })
      .then(finish).catch(function () { finish(null); });
  }
  function preloadStageSamples() {
    if (!audioCtx || typeof SFX_URLS === "undefined") return;
    Object.keys(SFX_URLS).forEach(function (key) { decodeStageSample(key); });
  }
  // Per-stage gains toward -24 dB active RMS (v7.3 audit; desert
  // re-encoded -2.5dB + DC removal, so its gain restores the target
  // instead of double-attenuating). Peak-checked: no clipping.
  // v8.0 rebalanced on the current samples (eff. active RMS about
  // -25.5..-27.5 dB at defaults, eff. peak below 0 dBFS before the
  // master compressor; desert trimmed of its ~190ms late head and
  // sea/desert limited up in-file, see audit-v80 REPORT).
  var STAGE_SAMPLE_GAIN = { garden: 1.06, sea: 1.85, desert: 1.45,
    night: 1.50, snow: 0.82, candy: 1.40, jungle: 0.75 };
  var lastSampleStartAt = -1;
  function playStageSample(level, rateMul, delaySec) {
    if (!audioCtx || !settings.sfx || settings.sfxVol <= 0) return;
    var key = ({ "theme-sea": "sea", "theme-desert": "desert", "theme-night": "night", "theme-snow": "snow", "theme-candy": "candy", "theme-farm": "garden", "theme-jungle": "jungle" })[currentTheme] || "garden";
    // Throttle: at most one merge sample start per 60ms (chain merges
    // used to stack samples into clipping). Delayed big-shape motif
    // notes are spaced 110ms and pass through.
    var startAt = audioCtx.currentTime + (delaySec || 0);
    if (startAt - lastSampleStartAt < 0.06) return;
    lastSampleStartAt = startAt;
    function start(buf) {
      if (!settings.sfx || settings.sfxVol <= 0) return;
      var src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = (0.82 + level * 0.055) * (rateMul || 1);
      var gain = audioCtx.createGain();
      gain.gain.value = Math.min(1, settings.sfxVol) * 0.9 *
        (STAGE_SAMPLE_GAIN[key] || 1);
      src.connect(gain); gain.connect(masterDest());
      src.start(startAt);
    }
    if (sfxBuffers[key]) { start(sfxBuffers[key]); return; }
    decodeStageSample(key, start);
  }
  function mergeSound(level) { // bubble pop + xylophone note of its colour
    var f = fruitFreq(level);
    playStageSample(level);
    xylo(f * 2, 0.16, 0.04);
    if (level >= 4) giggle(f * 2.2, 0.1);
    if (level >= 7) { xylo(f * 3, 0.14, 0.16); xylo(f * 4, 0.12, 0.24); }
  }
  function bigShapeSound(level) {
    // Each big shape gets its own motif, played with the stage's real
    // recorded sample at different pitches: bigger shape, longer motif.
    if (level < 7) return;
    var patterns = {
      7: [0.72],
      8: [0.78, 1.0],
      9: [0.7, 0.92, 1.14],
      10: [0.62, 0.82, 1.02, 1.28]
    };
    (patterns[level] || []).forEach(function (rate, i) {
      playStageSample(level, rate, 0.08 + i * 0.11);
    });
  }
  function comboSound(n) { // ascending happy notes, one per combo step
    for (var i = 0; i < Math.min(n + 1, 8); i++) {
      xylo(523 * Math.pow(1.122, i), 0.15, i * 0.07);
    }
  }
  var lastYaayAt = 0;
  function yaaySound() {
    // Dedupe: one biggest-shape merge could fire yaay 2-3x in a frame.
    var nowMs = Date.now();
    if (nowMs - lastYaayAt < 350) return;
    lastYaayAt = nowMs;
    // cheerful arpeggio only; no spoken voice (removed at Amin's request)
    [523, 659, 784, 1046].forEach(function (f, i) { xylo(f, 0.17, i * 0.08); });
    giggle(900, 0.3);
  }
  function watermelonPopSound() {
    [0, 4, 7, 10].forEach(function (lv, i) { xylo(fruitFreq(lv) * 2, 0.2, i * 0.09); });
    yaaySound();
  }
  function legendarySound() {
    // Victory fanfare from the stage's own real recorded sample plus
    // a rising arpeggio; no spoken voice.
    [0.62, 0.82, 1.02, 1.28, 1.55].forEach(function (rate, i) {
      playStageSample(MAX_LEVEL, rate, i * 0.13);
    });
    [523, 659, 784, 1046, 1318, 1568].forEach(function (f, i) {
      xylo(f, 0.22, i * 0.11);
    });
    giggle(1100, 0.4);
  }
  function dangerBeep() { tone(990, 0.1, "sine", 0.06, 1180); }
  function gameOverSound() { // sad trombone, but soft and silly
    tone(392, 0.3, "triangle", 0.12, 370);
    tone(370, 0.3, "triangle", 0.12, 349, 0.28);
    tone(349, 0.3, "triangle", 0.12, 330, 0.56);
    tone(330, 0.65, "triangle", 0.13, 208, 0.84);
  }
  function winkSound() { bubblePop(1500, 0.07); }
  function yawnSound() { tone(340, 0.5, "sine", 0.04, 190); }

  function fitCanvas() {
    // Truly responsive: board height adapts to the phone's screen so
    // there is no empty space below, whatever the device.
    var maxW = Math.min(window.innerWidth - 14, 540);
    // reserve room for HUD + evolution only while playing; on the start
    // screen the board (and its overlay) fills the whole phone screen
    var availH = window.innerHeight - (playing ? 160 : 14);
    var scale = Math.min(maxW / W, availH / 560); // fit height too (desktop/short screens)
    var oldH = H;
    H = Math.max(560, Math.min(1020, Math.round(availH / scale)));
    var dpr = window.devicePixelRatio || 1;
    canvas.style.width = (W * scale) + "px";
    canvas.style.height = (H * scale) + "px";
    canvas.width = W * scale * dpr;
    canvas.height = H * scale * dpr;
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    if (balls) balls.forEach(function (b) {
      if (oldH && H !== oldH) b.y = b.y * H / oldH;
      if (b.y > H - b.r) b.y = H - b.r;
      if (b.y < b.r) b.y = b.r;
    });
  }

  function resetDailyChallenge() {
    var ch = todaysChallenge();
    dailyMode = true;
    dailySeed = ch.seed;
    dailyIndex = 0;
    dailyDateStr = ch.date;
    dailyGoalLevel = ch.level;
    dailyDropsLeft = ch.drops;
    dailyStageId = ch.stageId;
    cancelDailyEnd();
    applyTheme(ch.stageId, { keepTs: true });
    updateScoreLabel();
    return ch;
  }
  function start(keepSavedRun) {
    balls = []; score = 0; over = false; dangerTimer = 0; nowSec = 0;
    combo = 0; lastMergeAt = -10; comboBanner = null; nextMilestone = 300;
    maxLevelReached = 0; bestAtRunStart = best;
    lastEndState = null;
    cancelDailyEnd();
    frame.lastSave = 0; frame.lastBeep = -10;
    frame.lastLand = -10; frame.lastAmbient = 0;
    if (playing && !keepSavedRun && !friendMode) clearRun();
    document.querySelector("#overlay .big").textContent = t("gameOver");
    setIconText("again", "play", t("playAgain"));
    document.getElementById("new-record").classList.add("hidden");
    runBestCombo = 0; runCoins = 0; comboCoinMask = 0;
    if (!keepSavedRun) {
      runId = "r" + Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);
      runLegendary = 0;
    }
    runEarnedTools = { hammer: 0, bomb: 0, swap: 1, shake: 0, shrink: 0 };
    tools = friendMode
      ? { hammer: 0, bomb: 0, swap: 1, shake: 0, shrink: 0 }
      : { hammer: ownedTools("hammer"), bomb: ownedTools("bomb"),
          swap: 1 + ownedTools("swap"), shake: ownedTools("shake"),
          shrink: ownedTools("shrink") };
    if (playing && !keepSavedRun && !friendMode) {
      var bank = getToolBank();
      while (bank > 0) {
        var pool = ["hammer", "bomb", "shake", "shrink"].filter(function (n) {
          return tools[n] < toolCap();
        });
        if (!pool.length) break; // leftovers stay banked, never over the cap
        var bankedTool = pool[Math.floor(Math.random() * pool.length)];
        tools[bankedTool]++;
        runEarnedTools[bankedTool]++;
        bank--;
      }
      setToolBank(bank);
    }
    toolMode = null;
    musicTension = 0;
    refreshTools();
    renderEvolution();
    particles = []; popups = [];
    current = randomDropLevel();
    next = randomDropLevel();
    aimX = W / 2; cooldown = 0;
    overlay.classList.remove("show");
    updateBar();
  }

  var lastBarKey = "";
  function updateBar() {
    var barKey = score + "|" + best + "|" + next + "|" + currentTheme + "|" + LANG;
    if (barKey === lastBarKey) return;
    lastBarKey = barKey;
    scoreEl.textContent = fmtNum(score);
    bestEl.textContent = fmtNum(best);
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[setItem(next).name]) nextEl.innerHTML = '<img class="next-sprite" src="' + ANIMAL_SPRITES[setItem(next).name].base + '" alt="" style="--s:' + spriteBoost(setItem(next).name) + '">';
  else nextEl.textContent = setItem(next).emoji;
  }

  function drop() {
    if (!playing || paused || over || cooldown > 0) return;
    if (dailyMode && dailyDropsLeft <= 0) return;
    if (current > maxLevelReached) { maxLevelReached = current; renderEvolution(); }
    var r = FRUITS[current].r;
    var x = Math.max(r, Math.min(W - r, aimX));
    var dropped = makeBall(current, x, 58);
    dropped.arms = true; // arms only for this first drop from the top
    dropped.lastTouched = nowSec;
    balls.push(dropped);
    if (!friendMode) {
      stats.dropCounts[current] = Math.min(1000000, (stats.dropCounts[current] || 0) + 1);
      var ad = albumFor(currentTheme).drop; ad[current] = Math.min(1000000, (ad[current] || 0) + 1);
      saveStats();
    }
    dropSound(current);
    current = next;
    next = randomDropLevel();
    cooldown = 0.45;
    updateBar();
    if (dailyMode && !over) {
      dailyDropsLeft--;
      updateScoreLabel();
      if (dailyDropsLeft <= 0) scheduleDailyEnd(false, 2500);
    }
  }

  // ---- animated expressions -------------------------------------------
  // fear (near the danger line) > happy (just merged big) > hearts
  // (busy area) > bored (buried a long time) > lonely (left on a side,
  // winks + eyebrow play) > normal with blinking.
  function expressionRaw(b) {
    if (b.dead) return "dead";
    if (b.age > 1.2 && (b.y - b.r) < LINE_Y + 46) return "fear";
    if (nowSec < (b.happyUntil || 0)) return "happy";
    if (nowSec < (b.heartsUntil || 0)) return "hearts";
    var speed = Math.hypot(b.vx, b.vy);
    if (b.age > 10 && speed < 18) {
      var buried = balls.some(function (o) {
        return o !== b && o.y < b.y - b.r * 0.45 &&
          Math.abs(o.x - b.x) < (o.r + b.r) * 0.72;
      });
      if (buried) return "bored";
    }
    var nearSide = b.x < 78 || b.x > W - 78;
    if (nearSide && b.age > 12 && nowSec - (b.lastTouched || 0) > 12) return "lonely";
    return "normal";
  }

  function expressionOf(b) {
    var raw = expressionRaw(b);
    if (raw === "dead" || b.isPreview) { b._expr = raw; b._exprCand = null; return raw; }
    var cur = b._expr || "normal";
    if (raw === cur) { b._exprCand = null; return cur; }
    // fear enters fast, exits slow; bored/lonely need persistence;
    // others need a short dwell so threshold flicker never shows.
    var need = raw === "fear" ? 0.08 : (cur === "fear" ? 0.55 :
      (raw === "bored" || raw === "lonely" ? 0.9 : 0.35));
    if (b._exprCand !== raw) { b._exprCand = raw; b._exprSince = nowSec; return cur; }
    if (nowSec - (b._exprSince || 0) >= need) {
      b._expr = raw; b._exprCand = null; return raw;
    }
    return cur;
  }

  function drawHeart(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.5, y - s * 0.2, x, y + s * 0.9);
    ctx.fill();
  }

  function drawStar(x, y, s, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? s : s * 0.45;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFace(b) {
    var expr = b.isPreview ? "normal" : expressionOf(b);
    var t = nowSec + (b.id || 0) * 1.37;
    var r = b.r;
    var ex = r * 0.34, ey = -r * 0.08;
    var er = Math.max(2, r * 0.075);
    var ink = "#33241a";
    // tremble when scared
    if (expr === "fear") ctx.translate(Math.sin(nowSec * 40 + b.id) * 1.4, 0);

    // eyebrows
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.6, r * 0.055);
    ctx.lineCap = "round";
    var browY = ey - r * 0.24, liftL = 0, liftR = 0;
    if (expr === "fear") { liftL = liftR = -r * 0.1; }
    if (expr === "bored") { liftL = r * 0.05; liftR = r * 0.05; }
    if (expr === "lonely") {
      // eyebrow play: alternate raising each brow
      var phase = Math.sin(nowSec * 3.2 + b.id);
      liftL = phase > 0 ? -r * 0.13 : 0;
      liftR = phase > 0 ? 0 : -r * 0.13;
    }
    if (expr === "happy" || expr === "hearts") { liftL = liftR = -r * 0.06; }
    ctx.beginPath();
    ctx.moveTo(-ex - r * 0.14, browY + liftL + (expr === "bored" ? r * 0.04 : 0));
    ctx.quadraticCurveTo(-ex, browY + liftL - r * 0.07, -ex + r * 0.14, browY + liftL);
    ctx.moveTo(ex - r * 0.14, browY + liftR);
    ctx.quadraticCurveTo(ex, browY + liftR - r * 0.07, ex + r * 0.14, browY + liftR + (expr === "bored" ? r * 0.04 : 0));
    ctx.stroke();

    // eyes
    ctx.fillStyle = ink;
    var blink = (t % 3.1) < 0.12;
    var wink = expr === "lonely" && (nowSec % 3) < 0.45;
    function dotEye(x) {
      if (blink) {
        ctx.strokeStyle = ink;
        ctx.beginPath(); ctx.moveTo(x - er * 1.4, ey); ctx.lineTo(x + er * 1.4, ey); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(x, ey, er, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (expr === "dead") {
      // X X eyes
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(2.2, r * 0.075);
      [-ex, ex].forEach(function (x) {
        var s = er * 1.9;
        ctx.beginPath();
        ctx.moveTo(x - s, ey - s); ctx.lineTo(x + s, ey + s);
        ctx.moveTo(x + s, ey - s); ctx.lineTo(x - s, ey + s);
        ctx.stroke();
      });
    } else if (expr === "happy") {
      ctx.strokeStyle = ink;
      [-ex, ex].forEach(function (x) {
        ctx.beginPath();
        ctx.arc(x, ey + er * 0.6, er * 1.7, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      });
    } else if (expr === "hearts") {
      ctx.fillStyle = "#e0315b";
      drawHeart(-ex, ey, er * 1.9);
      drawHeart(ex, ey, er * 1.9);
    } else if (expr === "fear") {
      [-ex, ex].forEach(function (x) {
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(x, ey, er * 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, r * 0.035); ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(x, ey - er * 0.7, er * 0.85, 0, Math.PI * 2); ctx.fill();
      });
      // tears / sweat drops falling
      ctx.fillStyle = "rgba(77,171,247,.9)";
      [-1, 1].forEach(function (side) {
        var fall = ((nowSec * 1.4 + b.id * 0.3 + (side > 0 ? 0.5 : 0)) % 1);
        var tx = side * r * 0.72, ty = ey + fall * r * 0.85;
        ctx.beginPath();
        ctx.moveTo(tx, ty - r * 0.12);
        ctx.quadraticCurveTo(tx + r * 0.09, ty + r * 0.05, tx, ty + r * 0.13);
        ctx.quadraticCurveTo(tx - r * 0.09, ty + r * 0.05, tx, ty - r * 0.12);
        ctx.fill();
      });
    } else if (expr === "bored") {
      [-ex, ex].forEach(function (x) {
        ctx.beginPath(); ctx.arc(x, ey + er * 0.4, er, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ink;
        ctx.beginPath();
        ctx.moveTo(x - er * 1.7, ey - er * 0.5);
        ctx.lineTo(x + er * 1.7, ey - er * 0.5);
        ctx.stroke();
      });
      // floating Zzz
      ctx.fillStyle = "rgba(91,58,30,.75)";
      ctx.font = "800 " + Math.max(11, r * 0.34) + "px Tahoma, Arial";
      ctx.textAlign = "center";
      var bob = Math.sin(nowSec * 1.6 + b.id) * 3;
      ctx.fillText("Z", r * 0.62, -r * 0.55 + bob);
      ctx.font = "800 " + Math.max(8, r * 0.24) + "px Tahoma, Arial";
      ctx.fillText("z", r * 0.85, -r * 0.82 + bob);
    } else if (wink) {
      dotEye(-ex);
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.arc(ex, ey - er * 0.4, er * 1.6, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
    } else {
      dotEye(-ex); dotEye(ex);
    }

    // mouth
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.6, r * 0.05);
    if (expr === "dead") {
      // mouth line + tongue hanging out, gently swaying
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, r * 0.2);
      ctx.lineTo(r * 0.2, r * 0.2);
      ctx.stroke();
      var sway = Math.sin(nowSec * 2.2 + b.id) * r * 0.04;
      ctx.fillStyle = "#ff8fab";
      ctx.strokeStyle = "#d6336c";
      ctx.lineWidth = Math.max(1.4, r * 0.04);
      ctx.beginPath();
      ctx.moveTo(-r * 0.13 + sway, r * 0.2);
      ctx.lineTo(-r * 0.13 + sway, r * 0.42);
      ctx.quadraticCurveTo(-r * 0.13 + sway, r * 0.58, sway, r * 0.58);
      ctx.quadraticCurveTo(r * 0.13 + sway, r * 0.58, r * 0.13 + sway, r * 0.42);
      ctx.lineTo(r * 0.13 + sway, r * 0.2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#d6336c";
      ctx.beginPath();
      ctx.moveTo(sway, r * 0.3);
      ctx.lineTo(sway, r * 0.5);
      ctx.stroke();
    } else if (expr === "happy" || expr === "hearts") {
      ctx.fillStyle = "#8a3b2e";
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.22, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.closePath(); ctx.fill();
    } else if (expr === "fear") {
      ctx.beginPath();
      for (var i = 0; i <= 4; i++) {
        var mx = -r * 0.22 + i * r * 0.11;
        var my = r * 0.24 + (i % 2 ? -r * 0.05 : r * 0.05);
        if (i === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
      }
      ctx.stroke();
    } else if (expr === "bored") {
      ctx.beginPath();
      ctx.moveTo(-r * 0.16, r * 0.26);
      ctx.lineTo(r * 0.16, r * 0.26);
      ctx.stroke();
    } else if (expr === "lonely") {
      ctx.beginPath();
      ctx.arc(r * 0.05, r * 0.1, r * 0.19, 0.1 * Math.PI, 0.75 * Math.PI);
      ctx.stroke();
    } else if (b.level % 3 === 2 && b.vy > 150) {
      // puckered lips while blowing kisses on the way down
      ctx.fillStyle = "#e0315b";
      ctx.beginPath();
      ctx.ellipse(r * 0.16, r * 0.22, r * 0.13, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, r * 0.08, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    // blush (stronger when happy / hearts / lonely)
    var blush = (expr === "happy" || expr === "hearts" || expr === "lonely") ? 0.8 : 0.5;
    if (expr !== "fear" && expr !== "bored" && expr !== "dead") {
      ctx.fillStyle = "rgba(255,120,150," + blush + ")";
      ctx.beginPath(); ctx.ellipse(-r * 0.55, r * 0.14, r * 0.16, r * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.55, r * 0.14, r * 0.16, r * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawArms(b, f) {
    // little arms; pose depends on the fruit's falling style
    var style = b.level % 3;
    var falling = b.vy > 150 && !b.dead;
    var t = nowSec * 11 + (b.id || 0);
    ctx.strokeStyle = f.dark;
    ctx.lineWidth = Math.max(3, b.r * 0.13);
    ctx.lineCap = "round";
    [-1, 1].forEach(function (side) {
      var sx = side * b.r * 0.82, sy = b.r * 0.18;
      var hx, hy;
      if (falling && style === 0) {          // arms raised, waving "whee!"
        hx = side * b.r * 1.25 + Math.sin(t + side) * b.r * 0.16;
        hy = -b.r * 1.05;
      } else if (falling && style === 1) {   // arms out while spinning
        hx = side * b.r * 1.45; hy = -b.r * 0.1;
      } else if (falling && style === 2 && side === 1) { // hand to mouth, blowing a kiss
        hx = b.r * 0.34; hy = r0(b) * 0.3;
      } else {                                // relaxed sway
        hx = side * b.r * 1.18;
        hy = b.r * 0.62 + Math.sin(nowSec * 2.4 + (b.id || 0) + side) * b.r * 0.07;
      }
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(side * b.r * 1.12, (sy + hy) / 2, hx, hy);
      ctx.stroke();
      ctx.fillStyle = f.dark;
      ctx.beginPath(); ctx.arc(hx, hy, Math.max(2.6, b.r * 0.13), 0, Math.PI * 2); ctx.fill();
    });
    function r0(bb) { return bb.r; }
  }

  var THEME_SETS = {
    "theme-sea": [
      { name: "صدفة", emoji: "", color: "#ffd6e7", dark: "#e598b8" , scale: 0.92 },
      { name: "جمبري", animal: true, emoji: "", color: "#ffa8a8", dark: "#fa5252" , scale: 1.18 },
      { name: "سلطعون", animal: true, emoji: "", color: "#ff8787", dark: "#e03131" , scale: 0.95 },
      { name: "سمكة", animal: true, emoji: "", color: "#ffd43b", dark: "#f08c00" },
      { name: "سمكة منتفخة", animal: true, emoji: "", color: "#ffe066", dark: "#fab005" },
      { name: "أخطبوط", animal: true, emoji: "", color: "#da77f2", dark: "#9c36b5" , scale: 1.15 },
      { name: "حبار", animal: true, emoji: "", color: "#f783ac", dark: "#d6336c" },
      { name: "سلحفاة", animal: true, emoji: "", color: "#69db7c", dark: "#2b8a3e" },
      { name: "قرش", animal: true, emoji: "", color: "#a5d8ff", dark: "#1971c2" , scale: 1.05 },
      { name: "دولفين", animal: true, emoji: "", color: "#74c0fc", dark: "#1864ab" },
      { name: "حوت", animal: true, emoji: "", color: "#4dabf7", dark: "#0b4f8a" }
    ],
    "theme-desert": [
      { name: "تمرة", emoji: "", custom: "date", color: "#d8a05a", dark: "#8a5a2b" },
      { name: "عقرب", animal: true, emoji: "", color: "#e8b04b", dark: "#b07d2b" },
      { name: "سحلية", animal: true, emoji: "", color: "#a9e34b", dark: "#5c940d" },
      { name: "ثعبان", animal: true, emoji: "", color: "#69db7c", dark: "#2b8a3e" },
      { name: "صبار صغير", emoji: "", color: "#51cf66", dark: "#2f9e44" },
      { name: "نخلة", emoji: "", color: "#8ce99a", dark: "#2b8a3e" },
      { name: "جمل", animal: true, emoji: "", color: "#ffd8a8", dark: "#d9480f" },
      { name: "شمس", emoji: "", color: "#ffe066", dark: "#f08c00" , scale: 0.95 },
      { name: "خيمة", emoji: "", color: "#f0c297", dark: "#a9713f" },
      { name: "واحة", emoji: "", color: "#99e9f2", dark: "#1098ad" , scale: 0.95 },
      { name: "هرم", emoji: "", custom: "pyramid", color: "#ffe3b3", dark: "#e8a13a" , scale: 1.05 }
    ],
    "theme-night": [
      { name: "نجمة صغيرة", emoji: "", color: "#ffe066", dark: "#f08c00" },
      { name: "هلال", emoji: "", color: "#d0bfff", dark: "#7048e8" },
      { name: "قمر كامل", emoji: "", color: "#fff3bf", dark: "#e8b04b" },
      { name: "رائد فضاء", animal: true, emoji: "", color: "#e7f5ff", dark: "#1971c2" , scale: 1.05 },
      { name: "طبق طائر", emoji: "", color: "#c3fae8", dark: "#0ca678" },
      { name: "صاروخ", emoji: "", color: "#ffc9c9", dark: "#e03131" , scale: 1.1 },
      { name: "كوكب صغير", emoji: "", color: "#e5dbff", dark: "#845ef7", custom: "planet" , scale: 0.95 },
      { name: "كوكب الأرض", emoji: "", color: "#a5d8ff", dark: "#1864ab" },
      { name: "زحل", emoji: "", color: "#ffe8cc", dark: "#d9480f" },
      { name: "الشمس", emoji: "", color: "#ffd43b", dark: "#e8590c" },
      { name: "مجرة", emoji: "", color: "#b197fc", dark: "#5f3dc4" , scale: 1.05 }
    ],
    "theme-snow": [
      { name: "ندفة تلج", emoji: "", color: "#e7f5ff", dark: "#74c0fc" },
      { name: "بومة", animal: true, emoji: "", color: "#d8b48f", dark: "#8a5a2b" },
      { name: "بطريق", animal: true, emoji: "", color: "#dee2e6", dark: "#495057" },
      { name: "فقمة", animal: true, emoji: "", color: "#ced4da", dark: "#868e96" },
      { name: "رنة", animal: true, emoji: "", color: "#e6ccb2", dark: "#9c6644" },
      { name: "دب قطبي", animal: true, emoji: "", color: "#ffffff", dark: "#90a4ae" },
      { name: "رجل التلج", animal: true, emoji: "", color: "#ffffff", dark: "#74c0fc" , scale: 1.05 },
      { name: "بيت إسكيمو", emoji: "", color: "#e7f5ff", dark: "#74c0fc" },
      { name: "جبل تلج", emoji: "", color: "#dbe4ff", dark: "#748ffc" , scale: 1.05 },
      { name: "بابا نويل", animal: true, emoji: "", color: "#ffe3e3", dark: "#c92a2a" },
      { name: "زلاجة بابا نويل", emoji: "", color: "#ffc9c9", dark: "#e03131" }
    ],
    "theme-candy": [
      { name: "بونبوني", emoji: "", color: "#ffc2d4", dark: "#d6336c" },
      { name: "مصاصة", emoji: "", color: "#f783ac", dark: "#a61e4d" },
      { name: "كوكيز", emoji: "", color: "#e6ccb2", dark: "#9c6644" },
      { name: "آيس كريم", emoji: "", color: "#fff3bf", dark: "#f08c00" },
      { name: "شوكولاتة", emoji: "", color: "#b08968", dark: "#5f370e" },
      { name: "كب كيك", emoji: "", color: "#ffd6e7", dark: "#e598b8" },
      { name: "بان كيك", emoji: "", color: "#ffe3b3", dark: "#d9480f" },
      { name: "كيكة فراولة", emoji: "", color: "#ffd6e7", dark: "#c2255c" },
      { name: "كريم كراميل", emoji: "", color: "#ffe8cc", dark: "#e8590c" },
      { name: "تورتة", emoji: "", color: "#ffc9c9", dark: "#e03131" },
      { name: "تاج الحلويات", emoji: "", color: "#ffe066", dark: "#f08c00" }
    ],
    "theme-farm": [
      { name: "عباد الشمس", emoji: "", color: "#ffe066", dark: "#e8590c" },
      { name: "بيضة", emoji: "", color: "#fff8e7", dark: "#e8b04b" },
      { name: "كتكوت", animal: true, emoji: "", color: "#ffe066", dark: "#f08c00" },
      { name: "بطة", animal: true, emoji: "", color: "#b2f2bb", dark: "#2b8a3e" },
      { name: "أرنب", animal: true, emoji: "", color: "#e9ecef", dark: "#868e96" },
      { name: "ماعز", animal: true, emoji: "", color: "#e6ccb2", dark: "#9c6644" },
      { name: "خروف", animal: true, emoji: "", color: "#f8f9fa", dark: "#495057" },
      { name: "حمار", animal: true, emoji: "", color: "#ffc2d4", dark: "#d6336c" },
      { name: "بقرة", animal: true, emoji: "", color: "#f1f3f5", dark: "#343a40" },
      { name: "حصان", animal: true, emoji: "", color: "#ffd8a8", dark: "#d9480f" },
      { name: "جرار", emoji: "", color: "#b2f2bb", dark: "#2b8a3e" }
    ],
    "theme-jungle": [
      { name: "دودة", emoji: "", color: "#b2f2bb", dark: "#2b8a3e" },
      { name: "فراشة", emoji: "", color: "#a5d8ff", dark: "#1971c2" },
      { name: "ضفدع", animal: true, emoji: "", color: "#8ce99a", dark: "#2f9e44" },
      { name: "ببغاء", animal: true, emoji: "", color: "#69db7c", dark: "#087f5b" },
      { name: "قرد", animal: true, emoji: "", color: "#e6ccb2", dark: "#9c6644" },
      { name: "حمار وحشي", animal: true, emoji: "", color: "#f1f3f5", dark: "#343a40" },
      { name: "زرافة", animal: true, emoji: "", color: "#ffe066", dark: "#e8590c" },
      { name: "فرس النهر", animal: true, emoji: "", color: "#d0bfff", dark: "#7048e8" },
      { name: "فيل", animal: true, emoji: "", color: "#ced4da", dark: "#868e96" },
      { name: "نمر", animal: true, emoji: "", color: "#ffc078", dark: "#d9480f" },
      { name: "أسد", animal: true, emoji: "", color: "#ffd43b", dark: "#e8590c" }
    ]
  };
  function currentSet() {
    return THEME_SETS[currentTheme] || null;
  }
  function setItem(i) {
    var set = currentSet();
    return set ? set[i] : { name: FRUITS[i].name, emoji: FRUITS[i].icon };
  }
  function decorSprite(name, x, y, size) {
    var set = spriteImgs[name];
    var img = set && set.base;
    if (img && img.complete && img.naturalWidth) {
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    }
  }
  function drawStarPath(x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 ? r * 0.45 : r;
      var px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  function drawSnowflake(x, y, r) {
    ctx.save();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    for (var i = 0; i < 6; i++) {
      var ang = i * Math.PI / 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawSparkle(x, y, r) {
    ctx.save();
    ctx.fillStyle = "#ffd43b";
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
    ctx.restore();
  }
  function drawDroplet(x, y, r) {
    ctx.save();
    ctx.fillStyle = "#74c0fc";
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.85, y + r * 0.25, x + r * 0.55, y + r * 0.7);
    ctx.quadraticCurveTo(x, y + r * 1.05, x - r * 0.55, y + r * 0.7);
    ctx.quadraticCurveTo(x - r * 0.85, y + r * 0.25, x, y - r);
    ctx.fill();
    ctx.restore();
  }
  function drawThemeBackground() {
    var theme = currentTheme;
    ctx.save();
    if (theme === "theme-sea") {
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = "#1971c2";
      for (var i = 0; i < 5; i++) {
        ctx.beginPath();
        var wy = H - 26 - i * 34 + Math.sin(nowSec * 1.3 + i * 1.4) * 5;
        ctx.moveTo(0, wy);
        var phase = (nowSec * 22 + i * 14) % 40;
        for (var x = -40; x <= W; x += 20) ctx.quadraticCurveTo(x + phase + 10, wy - 12, x + phase + 20, wy);
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 0.35;
      for (var fi = 0; fi < 3; fi++) {
        var fx = ((nowSec * (16 + fi * 7) + fi * 170) % (W + 90)) - 45;
        decorSprite(fi % 2 ? "سمكة" : "جمبري", fx,
          150 + fi * 190 + Math.sin(nowSec * 2 + fi * 2) * 9, 34);
      }
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = "#74c0fc";
      ctx.lineWidth = 2;
      [[40,120,9],[90,300,6],[350,180,8],[320,420,5],[60,520,7],[370,560,10]].forEach(function (bub) {
        var rise = ((nowSec * 14 + bub[1]) % Math.max(H - 80, 120));
        ctx.beginPath(); ctx.arc(bub[0] + Math.sin(nowSec * 2 + bub[1]) * 4, H - 50 - rise, bub[2], 0, Math.PI * 2); ctx.stroke();
      });
    } else if (theme === "theme-desert") {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = "#ffd43b";
      ctx.beginPath(); ctx.arc(W - 58, 74, 30 + Math.sin(nowSec * 1.6) * 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = "#e8a13a";
      ctx.beginPath(); ctx.ellipse(60 + Math.sin(nowSec * 0.35) * 14, H + 30, 260, 90, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 46, 300, 110, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.5;
      decorSprite("صبار صغير", 34, H - 30, 52);
      decorSprite("نخلة", W - 34, H - 30, 52);
    } else if (theme === "theme-night") {
      ctx.fillStyle = "#fff3bf";
      ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(W - 56, 70, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#23234d";
      ctx.beginPath(); ctx.arc(W - 44, 62, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      for (var s = 0; s < 46; s++) {
        var sx = (s * 97) % W, sy = (s * 173) % Math.max(H - 60, 100);
        ctx.globalAlpha = 0.3 + Math.abs(Math.sin(nowSec * 1.8 + s * 1.7)) * 0.65;
        ctx.beginPath(); ctx.arc(sx, sy, s % 3 === 0 ? 2.2 : 1.3, 0, Math.PI * 2); ctx.fill();
      }
      var shootCycle = nowSec % 7;
      if (shootCycle < 0.9) {
        var shx = W - shootCycle * W * 0.85, shy = 60 + shootCycle * 190;
        ctx.globalAlpha = 0.9 - shootCycle;
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(shx, shy); ctx.lineTo(shx + 52, shy - 30); ctx.stroke();
        ctx.fillStyle = "#fff3bf";
        drawStarPath(shx, shy, 9);
      }
    } else if (theme === "theme-snow") {
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(50, H + 34, 250, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 106, 0, Math.PI, Math.PI * 2); ctx.fill();
      for (var sn = 0; sn < 26; sn++) {
        var snx = (sn * 67 + nowSec * (10 + sn % 5 * 4)) % W;
        var sny = (sn * 131 + nowSec * (26 + sn % 4 * 9)) % Math.max(H, 200);
        ctx.globalAlpha = 0.35 + (sn % 3) * 0.2;
        drawSnowflake(snx, sny, 5 + (sn % 3) * 2);
      }
      ctx.globalAlpha = 0.55;
      decorSprite("بيت إسكيمو", 34, H - 28, 54);
      decorSprite("رجل التلج", W - 34, H - 28, 54);
    } else if (theme === "theme-candy") {
      ctx.globalAlpha = 0.16; ctx.fillStyle = "#f783ac";
      ctx.beginPath(); ctx.ellipse(50 + Math.sin(nowSec * 0.6) * 10, H + 34, 250, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 106, 0, Math.PI, Math.PI * 2); ctx.fill();
      for (var cd = 0; cd < 5; cd++) {
        var cdx = ((nowSec * (12 + cd * 4) + cd * 110) % (W + 60)) - 30;
        var cdy = 100 + cd * 120 + Math.sin(nowSec * 1.7 + cd * 2) * 15;
        ctx.globalAlpha = 0.45;
        decorSprite(cd % 2 ? "بونبوني" : "مصاصة", cdx, cdy, 34);
      }
      ctx.globalAlpha = 0.55;
      decorSprite("كب كيك", 34, H - 28, 52);
      decorSprite("كوكيز", W - 34, H - 28, 52);
    } else if (theme === "theme-farm") {
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#ffd43b";
      ctx.beginPath(); ctx.arc(56, 72, 27 + Math.sin(nowSec * 1.5) * 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.18; ctx.fillStyle = "#94d82d";
      ctx.beginPath(); ctx.ellipse(50 + Math.sin(nowSec * 0.45) * 10, H + 34, 250, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 106, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.5;
      for (var fm = 0; fm < 4; fm++) {
        var fmx = ((nowSec * (11 + fm * 5) + fm * 140) % (W + 60)) - 30;
        decorSprite(fm % 2 ? "عباد الشمس" : "كتكوت", fmx,
          110 + fm * 130 + Math.sin(nowSec * 1.9 + fm * 2) * 14, 34);
      }
      decorSprite("عباد الشمس", 34, H - 28, 52);
      decorSprite("بطة", W - 34, H - 28, 52);
    } else if (theme === "theme-jungle") {
      ctx.globalAlpha = 0.2; ctx.fillStyle = "#2b8a3e";
      ctx.beginPath(); ctx.ellipse(40 + Math.sin(nowSec * 0.5) * 8, H + 34, 250, 92, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 108, 0, Math.PI, Math.PI * 2); ctx.fill();
      for (var jg = 0; jg < 5; jg++) {
        var jgx = ((nowSec * (10 + jg * 4) + jg * 105) % (W + 60)) - 30;
        ctx.globalAlpha = 0.45;
        decorSprite(jg % 2 ? "فراشة" : "ببغاء", jgx,
          95 + jg * 118 + Math.sin(nowSec * 1.8 + jg * 2.1) * 15, 34);
      }
      ctx.globalAlpha = 0.55;
      decorSprite("ضفدع", 34, H - 28, 52);
      decorSprite("فراشة", W - 34, H - 28, 52);
    } else {
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = "#51cf66";
      ctx.beginPath(); ctx.ellipse(40 + Math.sin(nowSec * 0.5) * 10, H + 36, 240, 86, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 30, H + 52, 280, 104, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.45;
      for (var lf = 0; lf < 4; lf++) {
        var lx = ((nowSec * (13 + lf * 5) + lf * 130) % (W + 60)) - 30;
        var ly = 90 + lf * 130 + Math.sin(nowSec * 1.8 + lf * 2.2) * 16;
        decorSprite(lf % 2 ? "كرز" : "فراولة", lx, ly, 32);
      }
      ctx.globalAlpha = 0.55;
      decorSprite("عنب", 32 + Math.sin(nowSec * 1.4) * 3, H - 26, 50);
      decorSprite("خوخ", W - 32 + Math.cos(nowSec * 1.2) * 3,
        H - 26 + Math.sin(nowSec * 1.7) * 2, 50);
    }
    ctx.restore();
  }
  // each themed shape moves with its own personality (the drawing itself
  // is untouched; life comes from how it moves and reacts)
  function shapePersonality(f, b, seed, expr) {
    var t = nowSec, r = b.r;
    switch (f.name) {
      case "سلطعون": ctx.translate(Math.sin(t * 2.2 + seed) * r * 0.22, -Math.abs(Math.sin(t * 4.4 + seed)) * r * 0.05); ctx.rotate(Math.sin(t * 2.2 + seed) * 0.06); break;
      case "أخطبوط": case "حبار":
        ctx.translate(0, -Math.abs(Math.sin(t * 3.2 + seed)) * r * 0.14);
        ctx.scale(1 + Math.sin(t * 3.2 + seed) * 0.07, 1 - Math.sin(t * 3.2 + seed) * 0.07);
        ctx.transform(1, Math.sin(t * 2.6 + seed) * 0.05, 0, 1, 0, 0); break;
      case "سمكة": case "قرش": case "دولفين":
        ctx.translate(Math.sin(t * 2.8 + seed) * r * 0.12, Math.sin(t * 3.6 + seed) * r * 0.05);
        ctx.rotate(Math.sin(t * 2.8 + seed) * 0.08); break;
      case "حوت":
        ctx.translate(0, Math.sin(t * 1.6 + seed) * r * 0.06);
        if ((t + seed) % 4 < 0.7) {
          drawDroplet(0, -r * 1.15 - ((t + seed) % 4) * r * 0.25,
            r * 0.22);
        } break;
      case "جمبري": ctx.rotate(Math.sin(t * 5 + seed) * 0.07); break;
      case "سمكة منتفخة": { var pu = 1 + Math.sin(t * 2.4 + seed) * 0.06; ctx.scale(pu, pu); } break;
      case "سلحفاة": ctx.translate(Math.sin(t * 0.9 + seed) * r * 0.05, 0); break;
      case "صدفة": ctx.rotate(Math.sin(t * 1.4 + seed) * 0.05); break;
      case "عقرب": ctx.rotate(Math.sin(t * 3.8 + seed) * 0.09); break;
      case "سحلية": ctx.translate(Math.sin(t * 4.4 + seed) * r * 0.07, 0); break;
      case "ثعبان": ctx.rotate(Math.sin(t * 3 + seed) * 0.13); ctx.transform(1, 0, Math.sin(t * 3.4 + seed) * 0.08, 1, 0, 0); break;
      case "جمل": case "خيمة":
        ctx.translate(0, Math.abs(Math.sin(t * 2.6 + seed)) * r * 0.05);
        ctx.rotate(Math.sin(t * 2.6 + seed) * 0.06); break;
      case "صبار صغير": ctx.rotate(Math.sin(t * 1.8 + seed) * 0.05); break;
      case "نخلة": ctx.rotate(Math.sin(t * 1.5 + seed) * 0.07); break;
      case "واحة": { var rip = 1 + Math.sin(t * 2 + seed) * 0.03; ctx.scale(rip, 1); } break;
      case "شمس": case "الشمس": { var pu2 = 1 + Math.sin(t * 2.2 + seed) * 0.05; ctx.scale(pu2, pu2); } break;
      case "نجمة صغيرة": { var tw = 1 + Math.sin(t * 4 + seed) * 0.09; ctx.scale(tw, tw); ctx.rotate(Math.sin(t * 2 + seed) * 0.1); } break;
      case "هلال": ctx.translate(Math.sin(t * 6 + seed) * r * 0.05, Math.cos(t * 6 + seed) * r * 0.05); break;
      case "قمر كامل": ctx.rotate(Math.sin(t * 1.2 + seed) * 0.08); break;
      case "كوكب صغير": case "زحل": case "كوكب الأرض": ctx.rotate(Math.sin(t * 0.8 + seed) * 0.07); break;
      case "صاروخ": ctx.translate(Math.sin(t * 23 + seed) * r * 0.018, Math.sin(t * 7 + seed) * r * 0.04); break;
      case "رائد فضاء":
        ctx.translate(0, Math.sin(t * 1.7 + seed) * r * 0.1);
        ctx.rotate(Math.sin(t * 1.1 + seed) * 0.12); break;
      case "طبق طائر": ctx.translate(Math.sin(t * 2 + seed) * r * 0.1, Math.sin(t * 3.4 + seed) * r * 0.07); break;
      case "مجرة": ctx.rotate(Math.sin(t * 0.6 + seed) * 0.16); break;
      case "بطريق": ctx.rotate(Math.sin(t * 5.2 + seed) * 0.18); ctx.translate(Math.sin(t * 2.6 + seed) * r * 0.1, -Math.abs(Math.sin(t * 5.2 + seed)) * r * 0.09); break;
      case "أرنب قطبي": case "أرنب": ctx.translate(0, -Math.abs(Math.sin(t * 3.4 + seed)) * r * 0.13); break;
      case "فقمة": ctx.rotate(Math.sin(t * 2.2 + seed) * 0.1); ctx.translate(Math.sin(t * 2.2 + seed) * r * 0.08, 0); break;
      case "بومة": ctx.rotate(Math.sin(t * 1.6 + seed) * 0.14); break;
      case "ثعلب قطبي": case "نمر": ctx.translate(Math.sin(t * 3 + seed) * r * 0.09, -Math.abs(Math.sin(t * 3.8 + seed)) * r * 0.05); break;
      case "رنة": case "حصان": case "حمار وحشي": ctx.translate(0, Math.abs(Math.sin(t * 3.2 + seed)) * r * 0.06); ctx.rotate(Math.sin(t * 3.2 + seed) * 0.05); break;
      case "دب قطبي": case "فرس النهر": case "فيل": ctx.translate(Math.sin(t * 1.4 + seed) * r * 0.05, Math.sin(t * 1.8 + seed) * r * 0.03); break;
      case "رجل التلج": ctx.rotate(Math.sin(t * 1.8 + seed) * 0.07); break;
      case "زلاجة بابا نويل": ctx.translate(Math.sin(t * 2.4 + seed) * r * 0.14, Math.sin(t * 3.2 + seed) * r * 0.07); ctx.rotate(Math.sin(t * 2.4 + seed) * 0.09); break;
      case "بابا نويل": ctx.translate(0, -Math.abs(Math.sin(t * 2.6 + seed)) * r * 0.09); ctx.rotate(Math.sin(t * 2.6 + seed) * 0.07); { var ho = 1 + Math.max(0, Math.sin(t * 2.6 + seed)) * 0.04; ctx.scale(ho, ho); } break;
      case "ندفة تلج": ctx.rotate(t * 0.35 + seed); { var tw2 = 1 + Math.sin(t * 3.6 + seed) * 0.07; ctx.scale(tw2, tw2); } break;
      case "جبل تلج": case "بيت إسكيمو": ctx.rotate(Math.sin(t * 0.9 + seed) * 0.03); break;
      case "بونبوني": ctx.rotate(Math.sin(t * 3 + seed) * 0.2); ctx.translate(0, -Math.abs(Math.sin(t * 3 + seed)) * r * 0.08); break;
      case "مصاصة": ctx.rotate(Math.sin(t * 2.2 + seed) * 0.16); { var lp = 1 + Math.sin(t * 3.4 + seed) * 0.05; ctx.scale(lp, lp); } break;
      case "كب كيك": case "بان كيك": case "كيكة فراولة": case "تورتة": { var sq = Math.sin(t * 3 + seed) * 0.045; ctx.scale(1 + sq, 1 - sq); } break;
      case "آيس كريم": ctx.rotate(Math.sin(t * 2 + seed) * 0.09); break;
      case "كوكيز": case "شوكولاتة": case "كريم كراميل": ctx.rotate(Math.sin(t * 2.3 + seed) * 0.07); break;
      case "تاج الحلويات": { var gl = 1 + Math.sin(t * 2.4 + seed) * 0.055; ctx.scale(gl, gl); ctx.rotate(Math.sin(t * 1.6 + seed) * 0.06); } break;
      case "بيضة": ctx.rotate(Math.sin(t * 2.8 + seed) * 0.11); break;
      case "كتكوت": ctx.translate(0, -Math.abs(Math.sin(t * 5.6 + seed)) * r * 0.14); ctx.rotate(Math.sin(t * 5.6 + seed) * 0.12); break;
      case "بطة": ctx.rotate(Math.sin(t * 5 + seed) * 0.17); ctx.translate(Math.sin(t * 2.5 + seed) * r * 0.08, -Math.abs(Math.sin(t * 5 + seed)) * r * 0.05); break;
      case "خروف": case "ماعز": ctx.translate(0, -Math.abs(Math.sin(t * 2.8 + seed)) * r * 0.07); break;
      case "حمار": ctx.rotate(Math.sin(t * 3.6 + seed) * 0.09); break;
      case "بقرة": ctx.rotate(Math.sin(t * 1.7 + seed) * 0.06); ctx.translate(0, Math.sin(t * 2.1 + seed) * r * 0.03); break;
      case "جرار": ctx.translate(Math.sin(t * 21 + seed) * r * 0.015, Math.abs(Math.sin(t * 6 + seed)) * r * 0.03); break;
      case "عباد الشمس": ctx.rotate(Math.sin(t * 1.6 + seed) * 0.1); break;
      case "دودة": ctx.rotate(Math.sin(t * 2.1 + seed) * 0.18); ctx.translate(Math.sin(t * 1.7 + seed) * r * 0.07, Math.sin(t * 2.4 + seed) * r * 0.05); break;
      case "فراشة": ctx.translate(Math.sin(t * 3.4 + seed) * r * 0.16, Math.sin(t * 5 + seed) * r * 0.14); { var fl = 1 + Math.sin(t * 11 + seed) * 0.09; ctx.scale(fl, 1); } ctx.rotate(Math.sin(t * 3.4 + seed) * 0.12); break;
      case "ضفدع": { var hop = Math.pow(Math.abs(Math.sin(t * 2.2 + seed)), 2); ctx.translate(0, -hop * r * 0.24); ctx.scale(1 + hop * 0.05, 1 - hop * 0.05); } break;
      case "قرد": ctx.rotate(Math.sin(t * 3.8 + seed) * 0.2); ctx.translate(Math.sin(t * 3.8 + seed) * r * 0.12, -Math.abs(Math.sin(t * 3.8 + seed)) * r * 0.12); break;
      case "ببغاء": ctx.rotate(Math.sin(t * 3.8 + seed) * 0.11); ctx.translate(0, -Math.abs(Math.sin(t * 3.8 + seed)) * r * 0.06); break;
      case "زرافة": ctx.rotate(Math.sin(t * 1.5 + seed) * 0.07); break;
      case "أسد": { var roar = Math.max(0, Math.sin(t * 1.4 + seed)); ctx.translate(0, -roar * r * 0.05); var rs = 1 + roar * roar * 0.06; ctx.scale(rs, rs); ctx.rotate(Math.sin(t * 1.3 + seed) * 0.05); } break;
    }
    // excitement: a same-shape neighbour nearby, or falling toward one
    var excited = false;
    if (typeof balls !== "undefined" && balls) {
      for (var i = 0; i < balls.length; i++) {
        var o = balls[i];
        if (o === b || o.level !== b.level || o.dead) continue;
        var dx = o.x - b.x, dy = o.y - b.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < (b.r + o.r) * 1.45) { excited = true; break; }
        if (b.vy > 170 && dy > 0 && Math.abs(dx) < b.r * 1.3 && dy < 300) { excited = true; break; }
      }
    }
    if (excited && expr !== "dead") {
      ctx.translate(Math.sin(t * 9 + seed) * r * 0.03, -Math.abs(Math.sin(t * 7 + seed)) * r * 0.05);
      ctx.rotate(Math.sin(t * 8 + seed) * 0.05);
    }
    // giggle hop when touched
    if (b.giggleUntil && t < b.giggleUntil) {
      var gp = 1 - (b.giggleUntil - t) / 0.55;
      ctx.translate(0, -Math.sin(gp * Math.PI) * r * 0.3);
      ctx.rotate(Math.sin(gp * Math.PI * 4) * 0.14);
    }
  }
  // animal sprites (Noto Emoji artwork, Apache-2.0) with the animal's OWN
  // eyes shifted/blinked per character, so eyes really move
  var ANIMAL_SPRITES = {"سلطعون": {"base": "assets/sprites/00-base.webp", "left": "assets/sprites/00-left.webp", "right": "assets/sprites/00-right.webp", "up": "assets/sprites/00-up.webp", "blink": "assets/sprites/00-blink.webp", "happy": "assets/sprites/00-happy.webp", "bored": "assets/sprites/00-bored.webp", "fear": "assets/sprites/00-fear.webp", "dead": "assets/sprites/00-dead.webp"}, "جمبري": {"base": "assets/sprites/01-base.webp", "left": "assets/sprites/01-left.webp", "right": "assets/sprites/01-right.webp", "up": "assets/sprites/01-up.webp", "blink": "assets/sprites/01-blink.webp", "happy": "assets/sprites/01-happy.webp", "bored": "assets/sprites/01-bored.webp", "fear": "assets/sprites/01-fear.webp", "dead": "assets/sprites/01-dead.webp"}, "سمكة": {"base": "assets/sprites/02-base.webp", "left": "assets/sprites/02-left.webp", "right": "assets/sprites/02-right.webp", "up": "assets/sprites/02-up.webp", "blink": "assets/sprites/02-blink.webp", "happy": "assets/sprites/02-happy.webp", "bored": "assets/sprites/02-bored.webp", "fear": "assets/sprites/02-fear.webp", "dead": "assets/sprites/02-dead.webp"}, "أخطبوط": {"base": "assets/sprites/03-base.webp", "left": "assets/sprites/03-left.webp", "right": "assets/sprites/03-right.webp", "up": "assets/sprites/03-up.webp", "blink": "assets/sprites/03-blink.webp", "happy": "assets/sprites/03-happy.webp", "bored": "assets/sprites/03-bored.webp", "fear": "assets/sprites/03-fear.webp", "dead": "assets/sprites/03-dead.webp"}, "سمكة منتفخة": {"base": "assets/sprites/04-base.webp", "left": "assets/sprites/04-left.webp", "right": "assets/sprites/04-right.webp", "up": "assets/sprites/04-up.webp", "blink": "assets/sprites/04-blink.webp", "happy": "assets/sprites/04-happy.webp", "bored": "assets/sprites/04-bored.webp", "fear": "assets/sprites/04-fear.webp", "dead": "assets/sprites/04-dead.webp"}, "حبار": {"base": "assets/sprites/05-base.webp", "left": "assets/sprites/05-left.webp", "right": "assets/sprites/05-right.webp", "up": "assets/sprites/05-up.webp", "blink": "assets/sprites/05-blink.webp", "happy": "assets/sprites/05-happy.webp", "bored": "assets/sprites/05-bored.webp", "fear": "assets/sprites/05-fear.webp", "dead": "assets/sprites/05-dead.webp"}, "سلحفاة": {"base": "assets/sprites/06-base.webp", "left": "assets/sprites/06-left.webp", "right": "assets/sprites/06-right.webp", "up": "assets/sprites/06-up.webp", "blink": "assets/sprites/06-blink.webp", "happy": "assets/sprites/06-happy.webp", "bored": "assets/sprites/06-bored.webp", "fear": "assets/sprites/06-fear.webp", "dead": "assets/sprites/06-dead.webp"}, "قرش": {"base": "assets/sprites/07-base.webp", "left": "assets/sprites/07-left.webp", "right": "assets/sprites/07-right.webp", "up": "assets/sprites/07-up.webp", "blink": "assets/sprites/07-blink.webp", "happy": "assets/sprites/07-happy.webp", "bored": "assets/sprites/07-bored.webp", "fear": "assets/sprites/07-fear.webp", "dead": "assets/sprites/07-dead.webp"}, "دولفين": {"base": "assets/sprites/08-base.webp", "left": "assets/sprites/08-left.webp", "right": "assets/sprites/08-right.webp", "up": "assets/sprites/08-up.webp", "blink": "assets/sprites/08-blink.webp", "happy": "assets/sprites/08-happy.webp", "bored": "assets/sprites/08-bored.webp", "fear": "assets/sprites/08-fear.webp", "dead": "assets/sprites/08-dead.webp"}, "حوت": {"base": "assets/sprites/09-base.webp", "left": "assets/sprites/09-left.webp", "right": "assets/sprites/09-right.webp", "up": "assets/sprites/09-up.webp", "blink": "assets/sprites/09-blink.webp", "happy": "assets/sprites/09-happy.webp", "bored": "assets/sprites/09-bored.webp", "fear": "assets/sprites/09-fear.webp", "dead": "assets/sprites/09-dead.webp"}, "عقرب": {"base": "assets/sprites/10-base.webp", "left": "assets/sprites/10-left.webp", "right": "assets/sprites/10-right.webp", "up": "assets/sprites/10-up.webp", "blink": "assets/sprites/10-blink.webp", "happy": "assets/sprites/10-happy.webp", "bored": "assets/sprites/10-bored.webp", "fear": "assets/sprites/10-fear.webp", "dead": "assets/sprites/10-dead.webp"}, "سحلية": {"base": "assets/sprites/11-base.webp", "left": "assets/sprites/11-left.webp", "right": "assets/sprites/11-right.webp", "up": "assets/sprites/11-up.webp", "blink": "assets/sprites/11-blink.webp", "happy": "assets/sprites/11-happy.webp", "bored": "assets/sprites/11-bored.webp", "fear": "assets/sprites/11-fear.webp", "dead": "assets/sprites/11-dead.webp"}, "ثعبان": {"base": "assets/sprites/12-base.webp", "left": "assets/sprites/12-left.webp", "right": "assets/sprites/12-right.webp", "up": "assets/sprites/12-up.webp", "blink": "assets/sprites/12-blink.webp", "happy": "assets/sprites/12-happy.webp", "bored": "assets/sprites/12-bored.webp", "fear": "assets/sprites/12-fear.webp", "dead": "assets/sprites/12-dead.webp"}, "جمل": {"base": "assets/sprites/13-base.webp", "left": "assets/sprites/13-left.webp", "right": "assets/sprites/13-right.webp", "up": "assets/sprites/13-up.webp", "blink": "assets/sprites/13-blink.webp", "happy": "assets/sprites/13-happy.webp", "bored": "assets/sprites/13-bored.webp", "fear": "assets/sprites/13-fear.webp", "dead": "assets/sprites/13-dead.webp"}, "رائد فضاء": {"base": "assets/sprites/14-base.webp", "left": "assets/sprites/14-left.webp", "right": "assets/sprites/14-right.webp", "up": "assets/sprites/14-up.webp", "blink": "assets/sprites/14-blink.webp", "happy": "assets/sprites/14-happy.webp", "bored": "assets/sprites/14-bored.webp", "fear": "assets/sprites/14-fear.webp", "dead": "assets/sprites/14-dead.webp"}, "صدفة": {"base": "assets/sprites/15-base.webp", "left": "assets/sprites/15-left.webp", "right": "assets/sprites/15-right.webp", "up": "assets/sprites/15-up.webp", "blink": "assets/sprites/15-blink.webp", "happy": "assets/sprites/15-happy.webp", "bored": "assets/sprites/15-bored.webp", "fear": "assets/sprites/15-fear.webp", "dead": "assets/sprites/15-dead.webp"}, "صبار صغير": {"base": "assets/sprites/16-base.webp", "left": "assets/sprites/16-left.webp", "right": "assets/sprites/16-right.webp", "up": "assets/sprites/16-up.webp", "blink": "assets/sprites/16-blink.webp", "happy": "assets/sprites/16-happy.webp", "bored": "assets/sprites/16-bored.webp", "fear": "assets/sprites/16-fear.webp", "dead": "assets/sprites/16-dead.webp"}, "نخلة": {"base": "assets/sprites/17-base.webp", "left": "assets/sprites/17-left.webp", "right": "assets/sprites/17-right.webp", "up": "assets/sprites/17-up.webp", "blink": "assets/sprites/17-blink.webp", "happy": "assets/sprites/17-happy.webp", "bored": "assets/sprites/17-bored.webp", "fear": "assets/sprites/17-fear.webp", "dead": "assets/sprites/17-dead.webp"}, "واحة": {"base": "assets/sprites/18-base.webp", "left": "assets/sprites/18-left.webp", "right": "assets/sprites/18-right.webp", "up": "assets/sprites/18-up.webp", "blink": "assets/sprites/18-blink.webp", "happy": "assets/sprites/18-happy.webp", "bored": "assets/sprites/18-bored.webp", "fear": "assets/sprites/18-fear.webp", "dead": "assets/sprites/18-dead.webp"}, "شمس": {"base": "assets/sprites/19-base.webp", "left": "assets/sprites/19-left.webp", "right": "assets/sprites/19-right.webp", "up": "assets/sprites/19-up.webp", "blink": "assets/sprites/19-blink.webp", "happy": "assets/sprites/19-happy.webp", "bored": "assets/sprites/19-bored.webp", "fear": "assets/sprites/19-fear.webp", "dead": "assets/sprites/19-dead.webp"}, "الشمس": {"base": "assets/sprites/20-base.webp", "left": "assets/sprites/20-left.webp", "right": "assets/sprites/20-right.webp", "up": "assets/sprites/20-up.webp", "blink": "assets/sprites/20-blink.webp", "happy": "assets/sprites/20-happy.webp", "bored": "assets/sprites/20-bored.webp", "fear": "assets/sprites/20-fear.webp", "dead": "assets/sprites/20-dead.webp"}, "نجمة صغيرة": {"base": "assets/sprites/21-base.webp", "left": "assets/sprites/21-left.webp", "right": "assets/sprites/21-right.webp", "up": "assets/sprites/21-up.webp", "blink": "assets/sprites/21-blink.webp", "happy": "assets/sprites/21-happy.webp", "bored": "assets/sprites/21-bored.webp", "fear": "assets/sprites/21-fear.webp", "dead": "assets/sprites/21-dead.webp"}, "صاروخ": {"base": "assets/sprites/22-base.webp", "left": "assets/sprites/22-left.webp", "right": "assets/sprites/22-right.webp", "up": "assets/sprites/22-up.webp", "blink": "assets/sprites/22-blink.webp", "happy": "assets/sprites/22-happy.webp", "bored": "assets/sprites/22-bored.webp", "fear": "assets/sprites/22-fear.webp", "dead": "assets/sprites/22-dead.webp"}, "طبق طائر": {"base": "assets/sprites/23-base.webp", "left": "assets/sprites/23-left.webp", "right": "assets/sprites/23-right.webp", "up": "assets/sprites/23-up.webp", "blink": "assets/sprites/23-blink.webp", "happy": "assets/sprites/23-happy.webp", "bored": "assets/sprites/23-bored.webp", "fear": "assets/sprites/23-fear.webp", "dead": "assets/sprites/23-dead.webp"}, "كوكب الأرض": {"base": "assets/sprites/24-base.webp", "left": "assets/sprites/24-left.webp", "right": "assets/sprites/24-right.webp", "up": "assets/sprites/24-up.webp", "blink": "assets/sprites/24-blink.webp", "happy": "assets/sprites/24-happy.webp", "bored": "assets/sprites/24-bored.webp", "fear": "assets/sprites/24-fear.webp", "dead": "assets/sprites/24-dead.webp"}, "زحل": {"base": "assets/sprites/25-base.webp", "left": "assets/sprites/25-left.webp", "right": "assets/sprites/25-right.webp", "up": "assets/sprites/25-up.webp", "blink": "assets/sprites/25-blink.webp", "happy": "assets/sprites/25-happy.webp", "bored": "assets/sprites/25-bored.webp", "fear": "assets/sprites/25-fear.webp", "dead": "assets/sprites/25-dead.webp"}, "مجرة": {"base": "assets/sprites/26-base.webp", "left": "assets/sprites/26-left.webp", "right": "assets/sprites/26-right.webp", "up": "assets/sprites/26-up.webp", "blink": "assets/sprites/26-blink.webp", "happy": "assets/sprites/26-happy.webp", "bored": "assets/sprites/26-bored.webp", "fear": "assets/sprites/26-fear.webp", "dead": "assets/sprites/26-dead.webp"}, "ندفة تلج": {"base": "assets/sprites/27-base.webp", "left": "assets/sprites/27-left.webp", "right": "assets/sprites/27-right.webp", "up": "assets/sprites/27-up.webp", "blink": "assets/sprites/27-blink.webp", "happy": "assets/sprites/27-happy.webp", "bored": "assets/sprites/27-bored.webp", "fear": "assets/sprites/27-fear.webp", "dead": "assets/sprites/27-dead.webp"}, "بطريق": {"base": "assets/sprites/28-base.webp", "left": "assets/sprites/28-left.webp", "right": "assets/sprites/28-right.webp", "up": "assets/sprites/28-up.webp", "blink": "assets/sprites/28-blink.webp", "happy": "assets/sprites/28-happy.webp", "bored": "assets/sprites/28-bored.webp", "fear": "assets/sprites/28-fear.webp", "dead": "assets/sprites/28-dead.webp"}, "فقمة": {"base": "assets/sprites/29-base.webp", "left": "assets/sprites/29-left.webp", "right": "assets/sprites/29-right.webp", "up": "assets/sprites/29-up.webp", "blink": "assets/sprites/29-blink.webp", "happy": "assets/sprites/29-happy.webp", "bored": "assets/sprites/29-bored.webp", "fear": "assets/sprites/29-fear.webp", "dead": "assets/sprites/29-dead.webp"}, "بومة": {"base": "assets/sprites/30-base.webp", "left": "assets/sprites/30-left.webp", "right": "assets/sprites/30-right.webp", "up": "assets/sprites/30-up.webp", "blink": "assets/sprites/30-blink.webp", "happy": "assets/sprites/30-happy.webp", "bored": "assets/sprites/30-bored.webp", "fear": "assets/sprites/30-fear.webp", "dead": "assets/sprites/30-dead.webp"}, "رنة": {"base": "assets/sprites/31-base.webp", "left": "assets/sprites/31-left.webp", "right": "assets/sprites/31-right.webp", "up": "assets/sprites/31-up.webp", "blink": "assets/sprites/31-blink.webp", "happy": "assets/sprites/31-happy.webp", "bored": "assets/sprites/31-bored.webp", "fear": "assets/sprites/31-fear.webp", "dead": "assets/sprites/31-dead.webp"}, "جبل تلج": {"base": "assets/sprites/32-base.webp", "left": "assets/sprites/32-left.webp", "right": "assets/sprites/32-right.webp", "up": "assets/sprites/32-up.webp", "blink": "assets/sprites/32-blink.webp", "happy": "assets/sprites/32-happy.webp", "bored": "assets/sprites/32-bored.webp", "fear": "assets/sprites/32-fear.webp", "dead": "assets/sprites/32-dead.webp"}, "رجل التلج": {"base": "assets/sprites/33-base.webp", "left": "assets/sprites/33-left.webp", "right": "assets/sprites/33-right.webp", "up": "assets/sprites/33-up.webp", "blink": "assets/sprites/33-blink.webp", "happy": "assets/sprites/33-happy.webp", "bored": "assets/sprites/33-bored.webp", "fear": "assets/sprites/33-fear.webp", "dead": "assets/sprites/33-dead.webp"}, "بونبوني": {"base": "assets/sprites/34-base.webp", "left": "assets/sprites/34-left.webp", "right": "assets/sprites/34-right.webp", "up": "assets/sprites/34-up.webp", "blink": "assets/sprites/34-blink.webp", "happy": "assets/sprites/34-happy.webp", "bored": "assets/sprites/34-bored.webp", "fear": "assets/sprites/34-fear.webp", "dead": "assets/sprites/34-dead.webp"}, "مصاصة": {"base": "assets/sprites/35-base.webp", "left": "assets/sprites/35-left.webp", "right": "assets/sprites/35-right.webp", "up": "assets/sprites/35-up.webp", "blink": "assets/sprites/35-blink.webp", "happy": "assets/sprites/35-happy.webp", "bored": "assets/sprites/35-bored.webp", "fear": "assets/sprites/35-fear.webp", "dead": "assets/sprites/35-dead.webp"}, "كب كيك": {"base": "assets/sprites/36-base.webp", "left": "assets/sprites/36-left.webp", "right": "assets/sprites/36-right.webp", "up": "assets/sprites/36-up.webp", "blink": "assets/sprites/36-blink.webp", "happy": "assets/sprites/36-happy.webp", "bored": "assets/sprites/36-bored.webp", "fear": "assets/sprites/36-fear.webp", "dead": "assets/sprites/36-dead.webp"}, "بان كيك": {"base": "assets/sprites/37-base.webp", "left": "assets/sprites/37-left.webp", "right": "assets/sprites/37-right.webp", "up": "assets/sprites/37-up.webp", "blink": "assets/sprites/37-blink.webp", "happy": "assets/sprites/37-happy.webp", "bored": "assets/sprites/37-bored.webp", "fear": "assets/sprites/37-fear.webp", "dead": "assets/sprites/37-dead.webp"}, "آيس كريم": {"base": "assets/sprites/38-base.webp", "left": "assets/sprites/38-left.webp", "right": "assets/sprites/38-right.webp", "up": "assets/sprites/38-up.webp", "blink": "assets/sprites/38-blink.webp", "happy": "assets/sprites/38-happy.webp", "bored": "assets/sprites/38-bored.webp", "fear": "assets/sprites/38-fear.webp", "dead": "assets/sprites/38-dead.webp"}, "كوكيز": {"base": "assets/sprites/39-base.webp", "left": "assets/sprites/39-left.webp", "right": "assets/sprites/39-right.webp", "up": "assets/sprites/39-up.webp", "blink": "assets/sprites/39-blink.webp", "happy": "assets/sprites/39-happy.webp", "bored": "assets/sprites/39-bored.webp", "fear": "assets/sprites/39-fear.webp", "dead": "assets/sprites/39-dead.webp"}, "شوكولاتة": {"base": "assets/sprites/40-base.webp", "left": "assets/sprites/40-left.webp", "right": "assets/sprites/40-right.webp", "up": "assets/sprites/40-up.webp", "blink": "assets/sprites/40-blink.webp", "happy": "assets/sprites/40-happy.webp", "bored": "assets/sprites/40-bored.webp", "fear": "assets/sprites/40-fear.webp", "dead": "assets/sprites/40-dead.webp"}, "تورتة": {"base": "assets/sprites/41-base.webp", "left": "assets/sprites/41-left.webp", "right": "assets/sprites/41-right.webp", "up": "assets/sprites/41-up.webp", "blink": "assets/sprites/41-blink.webp", "happy": "assets/sprites/41-happy.webp", "bored": "assets/sprites/41-bored.webp", "fear": "assets/sprites/41-fear.webp", "dead": "assets/sprites/41-dead.webp"}, "كريم كراميل": {"base": "assets/sprites/42-base.webp", "left": "assets/sprites/42-left.webp", "right": "assets/sprites/42-right.webp", "up": "assets/sprites/42-up.webp", "blink": "assets/sprites/42-blink.webp", "happy": "assets/sprites/42-happy.webp", "bored": "assets/sprites/42-bored.webp", "fear": "assets/sprites/42-fear.webp", "dead": "assets/sprites/42-dead.webp"}, "كيكة فراولة": {"base": "assets/sprites/43-base.webp", "left": "assets/sprites/43-left.webp", "right": "assets/sprites/43-right.webp", "up": "assets/sprites/43-up.webp", "blink": "assets/sprites/43-blink.webp", "happy": "assets/sprites/43-happy.webp", "bored": "assets/sprites/43-bored.webp", "fear": "assets/sprites/43-fear.webp", "dead": "assets/sprites/43-dead.webp"}, "تاج الحلويات": {"base": "assets/sprites/44-base.webp", "left": "assets/sprites/44-left.webp", "right": "assets/sprites/44-right.webp", "up": "assets/sprites/44-up.webp", "blink": "assets/sprites/44-blink.webp", "happy": "assets/sprites/44-happy.webp", "bored": "assets/sprites/44-bored.webp", "fear": "assets/sprites/44-fear.webp", "dead": "assets/sprites/44-dead.webp"}, "بيضة": {"base": "assets/sprites/45-base.webp", "left": "assets/sprites/45-left.webp", "right": "assets/sprites/45-right.webp", "up": "assets/sprites/45-up.webp", "blink": "assets/sprites/45-blink.webp", "happy": "assets/sprites/45-happy.webp", "bored": "assets/sprites/45-bored.webp", "fear": "assets/sprites/45-fear.webp", "dead": "assets/sprites/45-dead.webp"}, "كتكوت": {"base": "assets/sprites/46-base.webp", "left": "assets/sprites/46-left.webp", "right": "assets/sprites/46-right.webp", "up": "assets/sprites/46-up.webp", "blink": "assets/sprites/46-blink.webp", "happy": "assets/sprites/46-happy.webp", "bored": "assets/sprites/46-bored.webp", "fear": "assets/sprites/46-fear.webp", "dead": "assets/sprites/46-dead.webp"}, "بطة": {"base": "assets/sprites/47-base.webp", "left": "assets/sprites/47-left.webp", "right": "assets/sprites/47-right.webp", "up": "assets/sprites/47-up.webp", "blink": "assets/sprites/47-blink.webp", "happy": "assets/sprites/47-happy.webp", "bored": "assets/sprites/47-bored.webp", "fear": "assets/sprites/47-fear.webp", "dead": "assets/sprites/47-dead.webp"}, "أرنب": {"base": "assets/sprites/48-base.webp", "left": "assets/sprites/48-left.webp", "right": "assets/sprites/48-right.webp", "up": "assets/sprites/48-up.webp", "blink": "assets/sprites/48-blink.webp", "happy": "assets/sprites/48-happy.webp", "bored": "assets/sprites/48-bored.webp", "fear": "assets/sprites/48-fear.webp", "dead": "assets/sprites/48-dead.webp"}, "خروف": {"base": "assets/sprites/49-base.webp", "left": "assets/sprites/49-left.webp", "right": "assets/sprites/49-right.webp", "up": "assets/sprites/49-up.webp", "blink": "assets/sprites/49-blink.webp", "happy": "assets/sprites/49-happy.webp", "bored": "assets/sprites/49-bored.webp", "fear": "assets/sprites/49-fear.webp", "dead": "assets/sprites/49-dead.webp"}, "ماعز": {"base": "assets/sprites/50-base.webp", "left": "assets/sprites/50-left.webp", "right": "assets/sprites/50-right.webp", "up": "assets/sprites/50-up.webp", "blink": "assets/sprites/50-blink.webp", "happy": "assets/sprites/50-happy.webp", "bored": "assets/sprites/50-bored.webp", "fear": "assets/sprites/50-fear.webp", "dead": "assets/sprites/50-dead.webp"}, "بقرة": {"base": "assets/sprites/51-base.webp", "left": "assets/sprites/51-left.webp", "right": "assets/sprites/51-right.webp", "up": "assets/sprites/51-up.webp", "blink": "assets/sprites/51-blink.webp", "happy": "assets/sprites/51-happy.webp", "bored": "assets/sprites/51-bored.webp", "fear": "assets/sprites/51-fear.webp", "dead": "assets/sprites/51-dead.webp"}, "حصان": {"base": "assets/sprites/52-base.webp", "left": "assets/sprites/52-left.webp", "right": "assets/sprites/52-right.webp", "up": "assets/sprites/52-up.webp", "blink": "assets/sprites/52-blink.webp", "happy": "assets/sprites/52-happy.webp", "bored": "assets/sprites/52-bored.webp", "fear": "assets/sprites/52-fear.webp", "dead": "assets/sprites/52-dead.webp"}, "جرار": {"base": "assets/sprites/53-base.webp", "left": "assets/sprites/53-left.webp", "right": "assets/sprites/53-right.webp", "up": "assets/sprites/53-up.webp", "blink": "assets/sprites/53-blink.webp", "happy": "assets/sprites/53-happy.webp", "bored": "assets/sprites/53-bored.webp", "fear": "assets/sprites/53-fear.webp", "dead": "assets/sprites/53-dead.webp"}, "عباد الشمس": {"base": "assets/sprites/54-base.webp", "left": "assets/sprites/54-left.webp", "right": "assets/sprites/54-right.webp", "up": "assets/sprites/54-up.webp", "blink": "assets/sprites/54-blink.webp", "happy": "assets/sprites/54-happy.webp", "bored": "assets/sprites/54-bored.webp", "fear": "assets/sprites/54-fear.webp", "dead": "assets/sprites/54-dead.webp"}, "دودة": {"base": "assets/sprites/55-base.webp", "left": "assets/sprites/55-left.webp", "right": "assets/sprites/55-right.webp", "up": "assets/sprites/55-up.webp", "blink": "assets/sprites/55-blink.webp", "happy": "assets/sprites/55-happy.webp", "bored": "assets/sprites/55-bored.webp", "fear": "assets/sprites/55-fear.webp", "dead": "assets/sprites/55-dead.webp"}, "فراشة": {"base": "assets/sprites/56-base.webp", "left": "assets/sprites/56-left.webp", "right": "assets/sprites/56-right.webp", "up": "assets/sprites/56-up.webp", "blink": "assets/sprites/56-blink.webp", "happy": "assets/sprites/56-happy.webp", "bored": "assets/sprites/56-bored.webp", "fear": "assets/sprites/56-fear.webp", "dead": "assets/sprites/56-dead.webp"}, "ضفدع": {"base": "assets/sprites/57-base.webp", "left": "assets/sprites/57-left.webp", "right": "assets/sprites/57-right.webp", "up": "assets/sprites/57-up.webp", "blink": "assets/sprites/57-blink.webp", "happy": "assets/sprites/57-happy.webp", "bored": "assets/sprites/57-bored.webp", "fear": "assets/sprites/57-fear.webp", "dead": "assets/sprites/57-dead.webp"}, "قرد": {"base": "assets/sprites/58-base.webp", "left": "assets/sprites/58-left.webp", "right": "assets/sprites/58-right.webp", "up": "assets/sprites/58-up.webp", "blink": "assets/sprites/58-blink.webp", "happy": "assets/sprites/58-happy.webp", "bored": "assets/sprites/58-bored.webp", "fear": "assets/sprites/58-fear.webp", "dead": "assets/sprites/58-dead.webp"}, "ببغاء": {"base": "assets/sprites/59-base.webp", "left": "assets/sprites/59-left.webp", "right": "assets/sprites/59-right.webp", "up": "assets/sprites/59-up.webp", "blink": "assets/sprites/59-blink.webp", "happy": "assets/sprites/59-happy.webp", "bored": "assets/sprites/59-bored.webp", "fear": "assets/sprites/59-fear.webp", "dead": "assets/sprites/59-dead.webp"}, "حمار وحشي": {"base": "assets/sprites/60-base.webp", "left": "assets/sprites/60-left.webp", "right": "assets/sprites/60-right.webp", "up": "assets/sprites/60-up.webp", "blink": "assets/sprites/60-blink.webp", "happy": "assets/sprites/60-happy.webp", "bored": "assets/sprites/60-bored.webp", "fear": "assets/sprites/60-fear.webp", "dead": "assets/sprites/60-dead.webp"}, "زرافة": {"base": "assets/sprites/61-base.webp", "left": "assets/sprites/61-left.webp", "right": "assets/sprites/61-right.webp", "up": "assets/sprites/61-up.webp", "blink": "assets/sprites/61-blink.webp", "happy": "assets/sprites/61-happy.webp", "bored": "assets/sprites/61-bored.webp", "fear": "assets/sprites/61-fear.webp", "dead": "assets/sprites/61-dead.webp"}, "فرس النهر": {"base": "assets/sprites/62-base.webp", "left": "assets/sprites/62-left.webp", "right": "assets/sprites/62-right.webp", "up": "assets/sprites/62-up.webp", "blink": "assets/sprites/62-blink.webp", "happy": "assets/sprites/62-happy.webp", "bored": "assets/sprites/62-bored.webp", "fear": "assets/sprites/62-fear.webp", "dead": "assets/sprites/62-dead.webp"}, "نمر": {"base": "assets/sprites/63-base.webp", "left": "assets/sprites/63-left.webp", "right": "assets/sprites/63-right.webp", "up": "assets/sprites/63-up.webp", "blink": "assets/sprites/63-blink.webp", "happy": "assets/sprites/63-happy.webp", "bored": "assets/sprites/63-bored.webp", "fear": "assets/sprites/63-fear.webp", "dead": "assets/sprites/63-dead.webp"}, "فيل": {"base": "assets/sprites/64-base.webp", "left": "assets/sprites/64-left.webp", "right": "assets/sprites/64-right.webp", "up": "assets/sprites/64-up.webp", "blink": "assets/sprites/64-blink.webp", "happy": "assets/sprites/64-happy.webp", "bored": "assets/sprites/64-bored.webp", "fear": "assets/sprites/64-fear.webp", "dead": "assets/sprites/64-dead.webp"}, "أسد": {"base": "assets/sprites/65-base.webp", "left": "assets/sprites/65-left.webp", "right": "assets/sprites/65-right.webp", "up": "assets/sprites/65-up.webp", "blink": "assets/sprites/65-blink.webp", "happy": "assets/sprites/65-happy.webp", "bored": "assets/sprites/65-bored.webp", "fear": "assets/sprites/65-fear.webp", "dead": "assets/sprites/65-dead.webp"}, "زلاجة بابا نويل": {"base": "assets/sprites/66-base.webp", "left": "assets/sprites/66-left.webp", "right": "assets/sprites/66-right.webp", "up": "assets/sprites/66-up.webp", "blink": "assets/sprites/66-blink.webp", "happy": "assets/sprites/66-happy.webp", "bored": "assets/sprites/66-bored.webp", "fear": "assets/sprites/66-fear.webp", "dead": "assets/sprites/66-dead.webp"}, "بابا نويل": {"base": "assets/sprites/67-base.webp", "left": "assets/sprites/67-left.webp", "right": "assets/sprites/67-right.webp", "up": "assets/sprites/67-up.webp", "blink": "assets/sprites/67-blink.webp", "happy": "assets/sprites/67-happy.webp", "bored": "assets/sprites/67-bored.webp", "fear": "assets/sprites/67-fear.webp", "dead": "assets/sprites/67-dead.webp"}, "بيت إسكيمو": {"base": "assets/sprites/68-base.webp", "left": "assets/sprites/68-left.webp", "right": "assets/sprites/68-right.webp", "up": "assets/sprites/68-up.webp", "blink": "assets/sprites/68-blink.webp", "happy": "assets/sprites/68-happy.webp", "bored": "assets/sprites/68-bored.webp", "fear": "assets/sprites/68-fear.webp", "dead": "assets/sprites/68-dead.webp"}, "تمرة": {"base": "assets/sprites/69-base.webp", "left": "assets/sprites/69-left.webp", "right": "assets/sprites/69-right.webp", "up": "assets/sprites/69-up.webp", "blink": "assets/sprites/69-blink.webp", "happy": "assets/sprites/69-happy.webp", "bored": "assets/sprites/69-bored.webp", "fear": "assets/sprites/69-fear.webp", "dead": "assets/sprites/69-dead.webp"}, "هرم": {"base": "assets/sprites/70-base.webp", "left": "assets/sprites/70-left.webp", "right": "assets/sprites/70-right.webp", "up": "assets/sprites/70-up.webp", "blink": "assets/sprites/70-blink.webp", "happy": "assets/sprites/70-happy.webp", "bored": "assets/sprites/70-bored.webp", "fear": "assets/sprites/70-fear.webp", "dead": "assets/sprites/70-dead.webp"}, "كوكب صغير": {"base": "assets/sprites/71-base.webp", "left": "assets/sprites/71-left.webp", "right": "assets/sprites/71-right.webp", "up": "assets/sprites/71-up.webp", "blink": "assets/sprites/71-blink.webp", "happy": "assets/sprites/71-happy.webp", "bored": "assets/sprites/71-bored.webp", "fear": "assets/sprites/71-fear.webp", "dead": "assets/sprites/71-dead.webp"}, "كرز": {"base": "assets/sprites/72-base.webp", "left": "assets/sprites/72-left.webp", "right": "assets/sprites/72-right.webp", "up": "assets/sprites/72-up.webp", "blink": "assets/sprites/72-blink.webp", "happy": "assets/sprites/72-happy.webp", "bored": "assets/sprites/72-bored.webp", "fear": "assets/sprites/72-fear.webp", "dead": "assets/sprites/72-dead.webp"}, "فراولة": {"base": "assets/sprites/73-base.webp", "left": "assets/sprites/73-left.webp", "right": "assets/sprites/73-right.webp", "up": "assets/sprites/73-up.webp", "blink": "assets/sprites/73-blink.webp", "happy": "assets/sprites/73-happy.webp", "bored": "assets/sprites/73-bored.webp", "fear": "assets/sprites/73-fear.webp", "dead": "assets/sprites/73-dead.webp"}, "عنب": {"base": "assets/sprites/74-base.webp", "left": "assets/sprites/74-left.webp", "right": "assets/sprites/74-right.webp", "up": "assets/sprites/74-up.webp", "blink": "assets/sprites/74-blink.webp", "happy": "assets/sprites/74-happy.webp", "bored": "assets/sprites/74-bored.webp", "fear": "assets/sprites/74-fear.webp", "dead": "assets/sprites/74-dead.webp"}, "يوسفي": {"base": "assets/sprites/75-base.webp", "left": "assets/sprites/75-left.webp", "right": "assets/sprites/75-right.webp", "up": "assets/sprites/75-up.webp", "blink": "assets/sprites/75-blink.webp", "happy": "assets/sprites/75-happy.webp", "bored": "assets/sprites/75-bored.webp", "fear": "assets/sprites/75-fear.webp", "dead": "assets/sprites/75-dead.webp"}, "كاكا": {"base": "assets/sprites/76-base.webp", "left": "assets/sprites/76-left.webp", "right": "assets/sprites/76-right.webp", "up": "assets/sprites/76-up.webp", "blink": "assets/sprites/76-blink.webp", "happy": "assets/sprites/76-happy.webp", "bored": "assets/sprites/76-bored.webp", "fear": "assets/sprites/76-fear.webp", "dead": "assets/sprites/76-dead.webp"}, "تفاح": {"base": "assets/sprites/77-base.webp", "left": "assets/sprites/77-left.webp", "right": "assets/sprites/77-right.webp", "up": "assets/sprites/77-up.webp", "blink": "assets/sprites/77-blink.webp", "happy": "assets/sprites/77-happy.webp", "bored": "assets/sprites/77-bored.webp", "fear": "assets/sprites/77-fear.webp", "dead": "assets/sprites/77-dead.webp"}, "كمثرى": {"base": "assets/sprites/78-base.webp", "left": "assets/sprites/78-left.webp", "right": "assets/sprites/78-right.webp", "up": "assets/sprites/78-up.webp", "blink": "assets/sprites/78-blink.webp", "happy": "assets/sprites/78-happy.webp", "bored": "assets/sprites/78-bored.webp", "fear": "assets/sprites/78-fear.webp", "dead": "assets/sprites/78-dead.webp"}, "خوخ": {"base": "assets/sprites/79-base.webp", "left": "assets/sprites/79-left.webp", "right": "assets/sprites/79-right.webp", "up": "assets/sprites/79-up.webp", "blink": "assets/sprites/79-blink.webp", "happy": "assets/sprites/79-happy.webp", "bored": "assets/sprites/79-bored.webp", "fear": "assets/sprites/79-fear.webp", "dead": "assets/sprites/79-dead.webp"}, "أناناس": {"base": "assets/sprites/80-base.webp", "left": "assets/sprites/80-left.webp", "right": "assets/sprites/80-right.webp", "up": "assets/sprites/80-up.webp", "blink": "assets/sprites/80-blink.webp", "happy": "assets/sprites/80-happy.webp", "bored": "assets/sprites/80-bored.webp", "fear": "assets/sprites/80-fear.webp", "dead": "assets/sprites/80-dead.webp"}, "شمام": {"base": "assets/sprites/81-base.webp", "left": "assets/sprites/81-left.webp", "right": "assets/sprites/81-right.webp", "up": "assets/sprites/81-up.webp", "blink": "assets/sprites/81-blink.webp", "happy": "assets/sprites/81-happy.webp", "bored": "assets/sprites/81-bored.webp", "fear": "assets/sprites/81-fear.webp", "dead": "assets/sprites/81-dead.webp"}, "بطيخ": {"base": "assets/sprites/82-base.webp", "left": "assets/sprites/82-left.webp", "right": "assets/sprites/82-right.webp", "up": "assets/sprites/82-up.webp", "blink": "assets/sprites/82-blink.webp", "happy": "assets/sprites/82-happy.webp", "bored": "assets/sprites/82-bored.webp", "fear": "assets/sprites/82-fear.webp", "dead": "assets/sprites/82-dead.webp"}, "هلال": {"base": "assets/sprites/83-base.webp", "left": "assets/sprites/83-left.webp", "right": "assets/sprites/83-right.webp", "up": "assets/sprites/83-up.webp", "blink": "assets/sprites/83-blink.webp", "happy": "assets/sprites/83-happy.webp", "bored": "assets/sprites/83-bored.webp", "fear": "assets/sprites/83-fear.webp", "dead": "assets/sprites/83-dead.webp"}, "قمر كامل": {"base": "assets/sprites/84-base.webp", "left": "assets/sprites/84-left.webp", "right": "assets/sprites/84-right.webp", "up": "assets/sprites/84-up.webp", "blink": "assets/sprites/84-blink.webp", "happy": "assets/sprites/84-happy.webp", "bored": "assets/sprites/84-bored.webp", "fear": "assets/sprites/84-fear.webp", "dead": "assets/sprites/84-dead.webp"}, "حمار": {"base": "assets/sprites/85-base.webp", "left": "assets/sprites/85-left.webp", "right": "assets/sprites/85-right.webp", "up": "assets/sprites/85-up.webp", "blink": "assets/sprites/85-blink.webp", "happy": "assets/sprites/85-happy.webp", "bored": "assets/sprites/85-bored.webp", "fear": "assets/sprites/85-fear.webp", "dead": "assets/sprites/85-dead.webp"}, "خيمة": {"base": "assets/sprites/86-base.webp", "left": "assets/sprites/86-left.webp", "right": "assets/sprites/86-right.webp", "up": "assets/sprites/86-up.webp", "blink": "assets/sprites/86-blink.webp", "happy": "assets/sprites/86-happy.webp", "bored": "assets/sprites/86-bored.webp", "fear": "assets/sprites/86-fear.webp", "dead": "assets/sprites/86-dead.webp"}, "دب قطبي": {"base": "assets/sprites/87-base.webp", "left": "assets/sprites/87-left.webp", "right": "assets/sprites/87-right.webp", "up": "assets/sprites/87-up.webp", "blink": "assets/sprites/87-blink.webp", "happy": "assets/sprites/87-happy.webp", "bored": "assets/sprites/87-bored.webp", "fear": "assets/sprites/87-fear.webp", "dead": "assets/sprites/87-dead.webp"}};
var SPRITE_BOOST = {"سلطعون": 1.16, "جمبري": 1.18, "سمكة": 1.027, "أخطبوط": 1.0, "سمكة منتفخة": 1.028, "حبار": 1.046, "سلحفاة": 1.098, "قرش": 1.145, "دولفين": 1.103, "حوت": 1.08, "عقرب": 1.038, "سحلية": 1.02, "ثعبان": 1.031, "جمل": 1.135, "رائد فضاء": 1.18, "صدفة": 1.18, "صبار صغير": 1.046, "نخلة": 1.085, "واحة": 1.003, "شمس": 1.007, "الشمس": 1.007, "نجمة صغيرة": 1.02, "صاروخ": 1.043, "طبق طائر": 1.18, "كوكب الأرض": 1.025, "زحل": 1.18, "مجرة": 1.09, "ندفة تلج": 1.053, "بطريق": 1.106, "فقمة": 1.053, "بومة": 1.081, "رنة": 1.18, "جبل تلج": 1.135, "رجل التلج": 1.084, "بونبوني": 1.18, "مصاصة": 1.18, "كب كيك": 1.116, "بان كيك": 1.067, "آيس كريم": 1.18, "كوكيز": 1.01, "شوكولاتة": 1.165, "تورتة": 1.013, "كريم كراميل": 1.18, "كيكة فراولة": 1.007, "تاج الحلويات": 1.107, "بيضة": 1.112, "كتكوت": 1.155, "بطة": 1.135, "أرنب": 1.18, "خروف": 1.038, "ماعز": 1.09, "بقرة": 1.073, "حصان": 1.18, "جرار": 1.035, "عباد الشمس": 1.103, "دودة": 1.18, "فراشة": 1.081, "ضفدع": 1.053, "قرد": 1.106, "ببغاء": 1.18, "حمار وحشي": 1.18, "زرافة": 1.18, "فرس النهر": 1.155, "نمر": 1.135, "فيل": 1.065, "أسد": 1.075, "زلاجة بابا نويل": 1.135, "بابا نويل": 1.18, "بيت إسكيمو": 1.18, "تمرة": 1.18, "هرم": 1.103, "كوكب صغير": 1.003, "كرز": 1.035, "فراولة": 1.107, "عنب": 1.09, "يوسفي": 1.0, "كاكا": 1.003, "تفاح": 1.013, "كمثرى": 1.121, "خوخ": 1.038, "أناناس": 1.18, "شمام": 1.069, "بطيخ": 1.027, "هلال": 1.057, "قمر كامل": 1.035, "حمار": 1.135, "خيمة": 1.075, "دب قطبي": 1.16};
function spriteBoost(nm) { return (typeof SPRITE_BOOST !== "undefined" && SPRITE_BOOST[nm]) || 1; }
function chainSprites(names) {
  return names.map(function (nm, i) {
    var g = (0.62 + i * 0.038).toFixed(3);
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[nm])
      return '<img class="chain-sprite" src="' + ANIMAL_SPRITES[nm].base +
        '" alt="" style="--s:' + spriteBoost(nm) + ';--g:' + g + '">';
    return nm;
  }).join("");
}
var SPRITE_NORM = {"سلطعون": {"base": [1.0, 0.0, 0.0], "left": [1.009, 0.0, -0.0063], "right": [1.0229, 0.0, -0.0031], "up": [1.0277, 0.0, 0.0001], "blink": [1.0229, 0.0, -0.0031], "happy": [1.0, 0.0, 0.0], "bored": [1.0045, 0.0, -0.0031], "fear": [1.0135, 0.0, -0.0031], "dead": [1.009, 0.0, 0.0]}, "جمبري": {"base": [1.0, 0.0, 0.0], "left": [1.0403, 0.0001, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9815, -0.0031, 0.0], "blink": [0.9876, -0.0, 0.0], "happy": [0.9815, -0.0031, 0.0], "bored": [0.9876, -0.0, 0.0], "fear": [0.9876, -0.0, 0.0], "dead": [0.9815, -0.0031, 0.0]}, "سمكة": {"base": [1.0, 0.0, 0.0], "left": [1.0215, 0.0, 0.0], "right": [1.029, 0.0, 0.0], "up": [0.9965, 0.0031, 0.0], "blink": [0.9931, 0.0, 0.0], "happy": [0.9864, 0.0, 0.0], "bored": [0.9931, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [0.9864, 0.0, 0.0]}, "أخطبوط": {"base": [0.94, 0.0, -0.01], "left": [0.8855, 0.0, 0.0028], "right": [0.889, 0.0, 0.0], "up": [0.889, 0.0, 0.0], "blink": [0.889, 0.0, 0.0], "happy": [0.8821, 0.0, 0.0], "bored": [0.8821, 0.0, 0.0], "fear": [0.889, 0.0, 0.0], "dead": [0.8855, 0.0, -0.0028]}, "سمكة منتفخة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [0.9929, 0.0, 0.0], "up": [0.9929, 0.0, 0.0], "blink": [0.9929, 0.0, 0.0], "happy": [0.9929, 0.0, 0.0], "bored": [0.9929, 0.0, 0.0], "fear": [0.986, 0.0, 0.0], "dead": [0.9929, 0.0, 0.0]}, "حبار": {"base": [1.0, 0.0, 0.0], "left": [1.0036, 0.0031, 0.0], "right": [1.011, 0.0031, 0.0], "up": [0.9929, 0.0062, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [0.9964, 0.0031, 0.0], "bored": [0.9964, 0.0031, 0.0], "fear": [1.0, 0.0063, 0.0], "dead": [0.9964, 0.0031, 0.0]}, "سلحفاة": {"base": [1.0, 0.0, 0.0], "left": [1.008, 0.0, 0.0], "right": [0.9922, 0.0, 0.0], "up": [1.008, 0.0, 0.0], "blink": [1.0163, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.008, 0.0, 0.0], "fear": [1.0163, 0.0, 0.0], "dead": [1.0121, 0.0, 0.0032]}, "قرش": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.0031, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, -0.0031, 0.0], "blink": [1.0, -0.0031, 0.0], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, -0.0031, 0.0], "fear": [1.0, -0.0031, 0.0], "dead": [1.0, -0.0031, 0.0]}, "دولفين": {"base": [1.0, 0.0, 0.0], "left": [1.0612, 0.0002, 0.0], "right": [1.0, -0.0063, 0.0], "up": [1.004, -0.0031, 0.0], "blink": [1.004, -0.0031, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0081, 0.0, 0.0], "fear": [1.0081, 0.0, 0.0], "dead": [1.004, -0.0031, 0.0]}, "حوت": {"base": [1.0, 0.0, 0.0], "left": [1.0555, -0.0031, 0.0], "right": [1.012, -0.0031, 0.0], "up": [1.004, -0.0031, 0.0], "blink": [0.9961, -0.0031, 0.0], "happy": [1.0, -0.0063, 0.0], "bored": [0.9961, -0.0031, 0.0], "fear": [0.9961, -0.0031, 0.0], "dead": [0.9961, -0.0031, 0.0]}, "عقرب": {"base": [1.0, 0.0, 0.0], "left": [0.9959, -0.0031, 0.0], "right": [0.9761, -0.0031, 0.0], "up": [0.9965, -0.0031, 0.0], "blink": [0.993, -0.0, 0.0], "happy": [0.9965, -0.0031, 0.0], "bored": [0.9965, -0.0031, 0.0], "fear": [0.9965, -0.0031, 0.0], "dead": [0.9965, -0.0031, 0.0]}, "سحلية": {"base": [1.0, 0.0, 0.0], "left": [0.9801, 0.0, 0.0], "right": [0.9932, 0.0, 0.0], "up": [0.9932, 0.0, 0.0], "blink": [0.9932, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9899, 0.0031, 0.0], "fear": [0.9801, 0.0, 0.0], "dead": [0.9866, 0.0, 0.0]}, "ثعبان": {"base": [1.0, 0.0, 0.0], "left": [1.0071, 0.0, 0.0], "right": [1.0107, -0.0031, 0.0], "up": [0.9965, -0.0031, 0.0], "blink": [0.9965, -0.0031, 0.0], "happy": [0.9897, -0.0031, 0.0], "bored": [0.9965, -0.0031, 0.0], "fear": [0.9965, -0.0031, 0.0], "dead": [0.9897, -0.0031, 0.0]}, "جمل": {"base": [1.0, 0.0, 0.0], "left": [1.0756, 0.0, 0.0], "right": [1.031, 0.0032, 0.0], "up": [0.9916, 0.0, 0.0], "blink": [0.9916, 0.0, 0.0], "happy": [0.9916, 0.0, 0.0], "bored": [0.9916, 0.0, 0.0], "fear": [0.9958, 0.0031, 0.0], "dead": [0.9916, 0.0, 0.0]}, "رائد فضاء": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9905, 0.0, 0.0], "happy": [0.9905, 0.0, 0.0], "bored": [0.9952, 0.0031, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "صدفة": {"base": [1.0, 0.0, 0.0], "left": [1.0202, 0.0, 0.0], "right": [1.0049, 0.0031, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9951, 0.0031, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9903, 0.0, 0.0], "fear": [1.01, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "صبار صغير": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.0031, 0.0], "right": [1.0, -0.0031, 0.0], "up": [1.0137, 0.0, 0.0], "blink": [1.0, -0.0031, 0.0], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0278, -0.0031, 0.0]}, "نخلة": {"base": [1.0, 0.0, 0.0], "left": [0.9961, -0.0031, 0.0], "right": [0.9886, -0.0031, 0.0], "up": [0.9775, -0.0001, 0.0], "blink": [0.9812, -0.0031, 0.0], "happy": [0.9961, -0.0031, 0.0], "bored": [0.9812, -0.0031, 0.0], "fear": [0.9812, -0.0031, 0.0], "dead": [0.9775, -0.0001, 0.0]}, "واحة": {"base": [1.0, 0.0, 0.0], "left": [1.0104, 0.0, -0.0031], "right": [1.0104, 0.0, -0.0031], "up": [1.0104, 0.0, -0.0031], "blink": [1.0104, 0.0, -0.0031], "happy": [1.0104, 0.0, -0.0031], "bored": [1.0104, 0.0, -0.0031], "fear": [1.0104, 0.0, -0.0031], "dead": [1.0069, 0.0, 0.0]}, "شمس": {"base": [1.0, 0.0, 0.0], "left": [1.0067, 0.0, 0.0], "right": [1.0067, 0.0, 0.0], "up": [1.0136, 0.0, 0.0], "blink": [1.0136, 0.0, 0.0], "happy": [1.0136, 0.0, 0.0], "bored": [1.0136, 0.0, 0.0], "fear": [1.0102, 0.0, 0.0032], "dead": [1.0067, 0.0, 0.0]}, "الشمس": {"base": [1.0, 0.0, 0.0], "left": [0.9934, 0.0, 0.0], "right": [1.0067, 0.0, 0.0], "up": [1.0067, 0.0, 0.0], "blink": [1.0067, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0067, 0.0, 0.0], "fear": [1.0034, 0.0, 0.0031], "dead": [1.0067, 0.0, 0.0]}, "نجمة صغيرة": {"base": [1.0, 0.0, 0.0], "left": [0.9932, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.014, 0.0, 0.0], "blink": [1.0069, 0.0, 0.0], "happy": [1.014, 0.0, 0.0], "bored": [1.0104, 0.0, 0.0032], "fear": [1.0069, 0.0, 0.0], "dead": [1.0104, 0.0, 0.0032]}, "صاروخ": {"base": [1.0, 0.0, 0.0], "left": [0.9927, 0.0, 0.0], "right": [0.9927, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9963, -0.0031, 0.0], "dead": [0.9963, 0.0031, 0.0]}, "طبق طائر": {"base": [1.0, 0.0, 0.0], "left": [1.0157, 0.0, 0.0032], "right": [1.0104, 0.0, 0.0], "up": [1.0104, 0.0, 0.0], "blink": [1.0157, 0.0, -0.0032], "happy": [1.0211, 0.0, 0.0], "bored": [1.0104, 0.0, 0.0], "fear": [1.0051, 0.0, 0.0031], "dead": [1.0157, 0.0, 0.0032]}, "كوكب الأرض": {"base": [1.0337, -0.032, 0.0112], "left": [0.9897, 0.0139, -0.0021], "right": [0.9827, 0.0138, -0.0041], "up": [0.9897, 0.0139, -0.0021], "blink": [0.9827, 0.0138, -0.0031], "happy": [0.9827, 0.0138, -0.0031], "bored": [0.9827, 0.0138, -0.0031], "fear": [0.9967, 0.014, -0.0031], "dead": [0.9827, 0.0138, -0.0031]}, "زحل": {"base": [1.0, 0.0, 0.0], "left": [1.0106, 0.0, 0.0], "right": [1.0215, 0.0, 0.0], "up": [1.0215, 0.0, 0.0], "blink": [1.0106, 0.0, 0.0], "happy": [1.0106, 0.0, 0.0], "bored": [1.0106, 0.0, 0.0], "fear": [1.0106, 0.0, 0.0], "dead": [1.0106, 0.0, 0.0]}, "مجرة": {"base": [1.0, 0.0, 0.0], "left": [1.0039, 0.0, 0.0031], "right": [0.9774, 0.0, 0.0], "up": [1.0039, 0.0, 0.0031], "blink": [1.0079, 0.0, 0.0], "happy": [1.0243, 0.0, 0.0], "bored": [1.0079, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0039, 0.0, 0.0031]}, "ندفة تلج": {"base": [1.0, 0.0, 0.0], "left": [0.9857, -0.0, 0.0], "right": [0.9857, -0.0, 0.0], "up": [0.9928, -0.0, 0.0], "blink": [0.9857, -0.0, 0.0], "happy": [0.9857, -0.0, 0.0], "bored": [0.9892, -0.0031, 0.0], "fear": [0.9857, -0.0, 0.0], "dead": [0.9857, -0.0, 0.0]}, "بطريق": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.0031, 0.0], "right": [0.9932, -0.0031, -0.0031], "up": [0.9932, -0.0031, -0.0031], "blink": [1.0, -0.0031, 0.0], "happy": [0.9865, -0.0031, -0.0062], "bored": [1.0657, -0.0065, -0.0029], "fear": [0.9865, -0.0155, -0.0062], "dead": [1.0, -0.075, 0.0]}, "فقمة": {"base": [1.0, 0.0, 0.0], "left": [1.0324, -0.0031, 0.0], "right": [1.0134, 0.0, 0.0], "up": [1.0171, -0.0031, 0.0], "blink": [0.9964, -0.0031, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0037, -0.0031, 0.0], "fear": [1.0037, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "بومة": {"base": [1.0, 0.0, 0.0], "left": [0.9887, 0.0031, 0.0], "right": [0.9962, 0.0031, 0.0], "up": [0.9924, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9962, 0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "رنة": {"base": [1.0, 0.0, 0.0], "left": [0.9905, 0.0, 0.0], "right": [1.0198, 0.0, 0.0], "up": [0.9952, 0.0031, 0.0], "blink": [0.9952, 0.0031, 0.0], "happy": [0.9952, -0.0031, 0.0], "bored": [0.9952, 0.0031, 0.0], "fear": [0.9859, 0.0031, 0.0], "dead": [0.9859, 0.0031, 0.0]}, "جبل تلج": {"base": [1.0, 0.0, 0.0], "left": [1.0667, -0.0384, 0.0034], "right": [0.9573, 0.0115, 0.0055], "up": [1.0467, -0.0304, 0.0024], "blink": [0.8875, -0.016, 0.0752], "happy": [1.0467, -0.0324, 0.0034], "bored": [0.9106, 0.0118, 0.0583], "fear": [1.0, -0.013, 0.002], "dead": [1.0, -0.014, 0.002]}, "رجل التلج": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.005, 0.006], "right": [1.0, -0.041, -0.02], "up": [0.9452, -0.0416, -0.0162], "blink": [1.0, 0.013, -0.008], "happy": [1.0, -0.001, -0.01], "bored": [0.9511, -0.0371, -0.0117], "fear": [1.0, 0.007, -0.002], "dead": [1.0, 0.012, -0.008]}, "بونبوني": {"base": [1.0, 0.0, 0.0], "left": [1.023, 0.0, 0.0], "right": [1.0171, 0.0, 0.0032], "up": [1.0113, 0.0, 0.0], "blink": [1.0351, 0.0, 0.0], "happy": [1.023, 0.0, 0.0], "bored": [1.023, 0.0, 0.0], "fear": [1.0171, 0.0, 0.0032], "dead": [1.0171, 0.0, 0.0032]}, "مصاصة": {"base": [1.0, 0.0, 0.0], "left": [0.9865, -0.0031, 0.0], "right": [0.9865, -0.0031, 0.0], "up": [0.991, -0.0, 0.0], "blink": [0.9865, -0.0031, 0.0], "happy": [0.9865, -0.0031, 0.0], "bored": [0.9865, -0.0031, 0.0], "fear": [0.9821, -0.0001, 0.0], "dead": [0.9821, -0.0001, 0.0]}, "كب كيك": {"base": [1.0, 0.0, 0.0], "left": [0.9919, 0.0, 0.0], "right": [0.9879, 0.0031, 0.0], "up": [0.9919, 0.0, 0.0], "blink": [0.9879, 0.0031, 0.0], "happy": [0.9959, 0.0031, 0.0], "bored": [0.9959, -0.0031, 0.0], "fear": [0.9879, -0.0031, 0.0], "dead": [0.984, 0.0, 0.0]}, "بان كيك": {"base": [1.0, 0.0, 0.0], "left": [1.0023, 0.0, 0.0], "right": [1.0357, 0.0, 0.0], "up": [1.0551, -0.0099, 0.0], "blink": [0.9944, 0.0, 0.0], "happy": [0.9906, 0.0, 0.0031], "bored": [1.0103, 0.0, 0.0], "fear": [0.9944, 0.0, 0.0], "dead": [0.9944, 0.0, 0.0]}, "آيس كريم": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0051, 0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "كوكيز": {"base": [1.0, 0.0, 0.0], "left": [1.0102, 0.0, -0.0031], "right": [1.0068, 0.0, 0.0], "up": [1.0102, 0.0, -0.0031], "blink": [1.0034, 0.0, -0.0031], "happy": [1.0102, 0.0, -0.0031], "bored": [1.0034, 0.0, -0.0031], "fear": [1.0068, 0.0, 0.0], "dead": [1.0102, 0.0, -0.0031]}, "شوكولاتة": {"base": [1.0, 0.0, 0.0], "left": [1.0045, 0.0031, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9956, 0.0031, 0.0], "blink": [0.9826, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9956, 0.0031, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.009, 0.0, 0.0]}, "تورتة": {"base": [0.9856, 0.0197, -0.0132], "left": [0.9721, 0.0399, 0.0333], "right": [1.0138, 0.0497, 0.0187], "up": [1.1002, 0.0616, -0.002], "blink": [1.0436, 0.0501, -0.0039], "happy": [1.0138, 0.0223, -0.0097], "bored": [0.9721, 0.0321, 0.0255], "fear": [1.1088, 0.061, -0.0023], "dead": [1.0285, 0.0226, -0.0104]}, "كريم كراميل": {"base": [1.0, 0.0, 0.0], "left": [1.0047, 0.0, -0.0031], "right": [1.0095, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0378, -0.0032, -0.0031], "happy": [1.0192, 0.0, 0.0001], "bored": [1.0, 0.0, 0.0], "fear": [0.9954, 0.0, -0.0031], "dead": [1.0143, 0.0, -0.0031]}, "كيكة فراولة": {"base": [1.0, 0.0, 0.0], "left": [1.0102, 0.0032, 0.0], "right": [1.0067, 0.0, 0.0], "up": [1.0067, 0.0, 0.0], "blink": [1.0136, 0.0, 0.0], "happy": [0.9934, 0.0, 0.0], "bored": [1.0067, 0.0, 0.0], "fear": [1.0102, 0.0032, 0.0], "dead": [0.9934, 0.0, 0.0]}, "تاج الحلويات": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0041, 0.0, 0.0031], "up": [0.996, 0.0, 0.0031], "blink": [1.0041, 0.0, 0.0031], "happy": [0.996, 0.0, 0.0031], "bored": [0.992, 0.0, 0.0], "fear": [1.0082, 0.0, 0.0], "dead": [0.996, 0.0, 0.0031]}, "بيضة": {"base": [1.0, 0.0, 0.0], "left": [1.0082, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0041, -0.0031, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [0.996, -0.0031, 0.0], "bored": [1.0082, 0.0, 0.0], "fear": [0.996, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "كتكوت": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.004, 0.001], "right": [1.0541, 0.0042, 0.017], "up": [1.0, 0.003, -0.003], "blink": [1.0, 0.003, -0.002], "happy": [1.0, 0.002, -0.001], "bored": [1.0, 0.005, -0.016], "fear": [1.0, 0.005, 0.002], "dead": [1.0068, 0.004, -0.0082]}, "بطة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9958, 0.0031, 0.0], "happy": [0.9958, 0.0031, 0.0], "bored": [0.9916, 0.0, 0.0], "fear": [1.0043, 0.0031, 0.0], "dead": [0.9916, 0.0, 0.0]}, "أرنب": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0031, 0.0], "up": [1.0, -0.0969, 0.0], "blink": [1.0, -0.0438, 0.0], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, -0.0031, 0.0], "fear": [1.0, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "خروف": {"base": [1.0, 0.0, 0.0], "left": [1.0258, -0.0031, 0.0], "right": [1.0108, -0.0031, 0.0], "up": [0.9965, -0.0031, 0.0], "blink": [1.0072, 0.0, 0.0], "happy": [0.9895, -0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.022, -0.0063, 0.0], "dead": [1.0, 0.0, 0.0]}, "ماعز": {"base": [1.0, 0.0, 0.0], "left": [0.9643, 0.0039, -0.0035], "right": [1.0, 0.025, -0.001], "up": [0.9505, 0.0038, 0.0087], "blink": [0.946, 0.0028, 0.0029], "happy": [1.0, 0.002, 0.012], "bored": [0.946, 0.0028, 0.001], "fear": [1.0, 0.006, 0.013], "dead": [1.0, -0.002, 0.026]}, "بقرة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0155, 0.0, 0.0], "up": [0.9925, 0.0, 0.0], "blink": [0.9852, 0.0, 0.0], "happy": [0.9888, -0.0031, 0.0], "bored": [0.9852, 0.0, 0.0], "fear": [0.9925, 0.0, 0.0], "dead": [0.9888, 0.0031, 0.0]}, "حصان": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [0.9948, -0.0031, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.039, -0.0031, 0.0], "bored": [1.039, -0.0031, 0.0], "fear": [0.9948, -0.0031, 0.0], "dead": [1.045, 0.0001, 0.0]}, "جرار": {"base": [1.0, 0.0, 0.0], "left": [0.993, 0.0, 0.0], "right": [0.9862, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9896, 0.0031, 0.0], "happy": [0.993, 0.0, 0.0], "bored": [0.993, 0.0, 0.0], "fear": [0.993, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "عباد الشمس": {"base": [1.0, 0.0, 0.0], "left": [0.996, -0.0031, 0.0], "right": [0.996, -0.0031, 0.0], "up": [0.9882, -0.0031, 0.0], "blink": [0.996, -0.0031, 0.0], "happy": [0.9921, -0.0, 0.0], "bored": [0.9921, -0.0, 0.0], "fear": [0.9882, -0.0031, 0.0], "dead": [0.9882, -0.0031, 0.0]}, "دودة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9931, 0.0031, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "فراشة": {"base": [1.0, 0.0, 0.0], "left": [0.985, 0.0, 0.0], "right": [0.985, 0.0, 0.0], "up": [0.985, 0.0, 0.0], "blink": [0.9777, 0.0, 0.0], "happy": [0.985, 0.0, 0.0], "bored": [0.985, 0.0, 0.0], "fear": [0.9777, 0.0, 0.0], "dead": [0.9777, 0.0, 0.0]}, "ضفدع": {"base": [1.0, 0.0, 0.0], "left": [0.9964, -0.0031, 0.0], "right": [0.9964, -0.0031, 0.0], "up": [0.9892, -0.0031, 0.0], "blink": [0.9964, -0.0031, 0.0], "happy": [1.0037, -0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [0.9928, -0.0, 0.0]}, "قرد": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.006, -0.003], "right": [1.0, -0.003, -0.002], "up": [1.0, -0.003, -0.004], "blink": [1.0, -0.004, -0.003], "happy": [1.0, -0.007, -0.003], "bored": [1.0, -0.039, -0.004], "fear": [1.0, -0.003, -0.002], "dead": [1.0, -0.002, -0.004]}, "ببغاء": {"base": [1.0, 0.0, 0.0], "left": [1.0202, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9856, 0.0031, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9856, 0.0031, 0.0], "dead": [0.9903, 0.0, 0.0]}, "حمار وحشي": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.0031, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, -0.0031, 0.0], "blink": [1.0882, 0.0139, 0.0272], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, -0.0031, 0.0]}, "زرافة": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.005, -0.018], "right": [1.052, 0.0053, -0.02], "up": [1.0, 0.004, 0.001], "blink": [1.0, -0.003, -0.014], "happy": [1.0, -0.006, -0.004], "bored": [0.9442, -0.0066, 0.0055], "fear": [1.0, 0.007, 0.014], "dead": [1.0, 0.003, -0.009]}, "فرس النهر": {"base": [1.0, 0.0, 0.0], "left": [0.9913, 0.0, 0.0], "right": [0.9913, 0.0, 0.0], "up": [0.9913, 0.0, 0.0], "blink": [0.9913, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9913, 0.0, 0.0], "fear": [0.9913, 0.0, 0.0], "dead": [0.9913, 0.0, 0.0]}, "نمر": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.004, 0.002], "right": [1.0, -0.004, 0.0], "up": [1.0, -0.004, 0.001], "blink": [1.0, -0.034, 0.002], "happy": [1.0, -0.006, 0.0], "bored": [1.0, -0.069, -0.013], "fear": [1.0, -0.001, 0.0], "dead": [1.0, -0.001, 0.001]}, "فيل": {"base": [1.0, 0.0, 0.0], "left": [1.0075, 0.0, 0.0], "right": [1.0114, 0.0, 0.0032], "up": [1.0114, 0.0, 0.0032], "blink": [1.0075, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0075, 0.0, 0.0], "fear": [1.0038, 0.0, 0.0031], "dead": [1.0075, 0.0, 0.0]}, "أسد": {"base": [1.0, 0.0, 0.0], "left": [0.9717, 0.0, 0.0], "right": [0.9868, 0.0, 0.0], "up": [0.9868, 0.0, 0.0], "blink": [0.9868, 0.0, 0.0], "happy": [0.9868, 0.0, 0.0], "bored": [0.9791, 0.0, 0.0], "fear": [0.9791, 0.0, 0.0], "dead": [0.9868, 0.0, 0.0]}, "زلاجة بابا نويل": {"base": [1.0, 0.0, 0.0], "left": [1.0219, 0.0, 0.0032], "right": [1.0174, 0.0, 0.0], "up": [1.0174, 0.0, 0.0], "blink": [1.0174, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0086, 0.0, 0.0], "fear": [1.0086, 0.0, 0.0], "dead": [1.0264, 0.0, 0.0]}, "بابا نويل": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.056, -0.01], "right": [1.0, 0.003, -0.016], "up": [1.0, 0.006, -0.016], "blink": [1.0, -0.001, -0.01], "happy": [0.9165, 0.0018, -0.015], "bored": [1.0, -0.004, -0.016], "fear": [0.9238, -0.0046, -0.0075], "dead": [1.0, 0.001, -0.011]}, "بيت إسكيمو": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [0.9953, 0.0, -0.0031], "up": [0.9953, 0.0, -0.0031], "blink": [1.0048, 0.0, -0.0031], "happy": [1.0048, 0.0, -0.0031], "bored": [1.0048, 0.0, -0.0031], "fear": [1.0, 0.0, 0.0], "dead": [1.0048, 0.0, -0.0031]}, "تمرة": {"base": [1.0, 0.0, 0.0], "left": [1.0102, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9901, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "هرم": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0344, -0.0031], "right": [1.0, 0.0344, -0.0094], "up": [1.0, 0.0188, -0.0062], "blink": [1.0, 0.0, -0.0031], "happy": [1.0, 0.0, 0.0], "bored": [1.0, -0.0031, -0.0062], "fear": [1.0, 0.0125, -0.0031], "dead": [1.0, 0.0, -0.0031]}, "كوكب صغير": {"base": [1.0, 0.0, 0.0], "left": [0.9967, -0.0031, 0.0], "right": [0.9967, -0.0031, 0.0], "up": [1.0, -0.0031, 0.0031], "blink": [1.0236, -0.0031, 0.0], "happy": [1.0236, -0.0031, 0.0], "bored": [1.0236, -0.0031, 0.0], "fear": [0.9967, -0.0031, 0.0], "dead": [1.0, -0.0031, 0.0031]}, "كرز": {"base": [1.0, 0.0, 0.0], "left": [1.0107, 0.0, 0.0032], "right": [1.0107, 0.0, 0.0032], "up": [1.0181, 0.0, 0.0032], "blink": [1.0218, 0.0, 0.0], "happy": [1.0181, 0.0, 0.0032], "bored": [1.0071, 0.0, 0.0], "fear": [1.0035, 0.0, 0.0031], "dead": [1.0218, 0.0, 0.0]}, "فراولة": {"base": [1.0, 0.0, 0.0], "left": [1.0123, 0.0032, 0.0], "right": [1.0123, 0.0032, 0.0], "up": [0.996, 0.0031, 0.0], "blink": [0.9881, 0.0031, 0.0], "happy": [0.996, 0.0031, 0.0], "bored": [0.9881, 0.0031, 0.0], "fear": [0.996, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "عنب": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9885, 0.0031, 0.0], "blink": [0.9774, 0.0, 0.0], "happy": [0.9847, 0.0, 0.0], "bored": [0.9847, 0.0, 0.0], "fear": [0.9885, 0.0031, 0.0], "dead": [0.9923, 0.0, 0.0]}, "يوسفي": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0066, 0.0, 0.0], "up": [1.0066, 0.0, 0.0], "blink": [1.0134, 0.0, 0.0], "happy": [1.01, 0.0, 0.0032], "bored": [1.0134, 0.0, 0.0], "fear": [1.0134, 0.0, 0.0], "dead": [1.0033, 0.0, -0.0031]}, "كاكا": {"base": [1.0, 0.0, 0.0], "left": [0.9967, -0.0031, 0.0], "right": [1.0033, -0.0031, 0.0], "up": [0.9967, -0.0031, 0.0], "blink": [0.9967, -0.0031, 0.0], "happy": [0.9967, -0.0031, 0.0], "bored": [0.9967, -0.0031, 0.0], "fear": [0.9967, -0.0031, 0.0], "dead": [1.0033, -0.0031, 0.0]}, "تفاح": {"base": [1.0, 0.0, 0.0], "left": [1.0173, 0.0032, 0.0], "right": [1.0245, 0.0032, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9868, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0068, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "كمثرى": {"base": [1.0, 0.0, 0.0], "left": [1.0126, -0.0031, 0.0], "right": [1.0126, -0.0031, 0.0], "up": [0.9918, -0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0126, -0.0031, 0.0], "bored": [1.0042, -0.0031, 0.0], "fear": [1.0042, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "خوخ": {"base": [1.0, 0.0, 0.0], "left": [0.9895, -0.0031, 0.0], "right": [0.9794, -0.0001, 0.0], "up": [0.9761, -0.0031, 0.0], "blink": [0.9761, -0.0031, 0.0], "happy": [0.9794, -0.0001, 0.0], "bored": [0.9827, -0.0031, 0.0], "fear": [0.9827, -0.0031, 0.0], "dead": [0.9827, -0.0031, 0.0]}, "أناناس": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9903, 0.0, 0.0], "blink": [0.9951, 0.0031, 0.0], "happy": [0.9951, 0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9903, 0.0, 0.0], "dead": [0.9951, 0.0031, 0.0]}, "شمام": {"base": [1.0, 0.0, 0.0], "left": [0.9712, -0.0001, 0.0], "right": [0.9817, -0.0031, 0.0], "up": [0.9817, -0.0031, 0.0], "blink": [0.9817, -0.0031, 0.0], "happy": [0.9712, -0.0001, 0.0], "bored": [0.9889, -0.0031, 0.0], "fear": [0.9853, -0.0, 0.0], "dead": [0.9817, -0.0031, 0.0]}, "بطيخ": {"base": [1.0431, -0.025, 0.0014], "left": [1.029, 0.0041, 0.0031], "right": [1.036, 0.0052, -0.0003], "up": [1.029, 0.0021, -0.001], "blink": [1.029, 0.0031, 0.001], "happy": [1.029, 0.0041, 0.0], "bored": [1.029, 0.0062, 0.001], "fear": [1.029, 0.0021, -0.001], "dead": [1.029, 0.0031, 0.0051]}, "هلال": {"base": [1.0, 0.0, 0.0], "left": [0.9927, 0.0, 0.0], "right": [1.0037, 0.0031, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9963, 0.0031, 0.0], "fear": [0.9963, 0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "قمر كامل": {"base": [1.0, 0.0, 0.0], "left": [0.9896, 0.0031, 0.0], "right": [0.993, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9896, 0.0031, 0.0], "happy": [0.993, 0.0, 0.0], "bored": [0.993, 0.0, 0.0], "fear": [0.993, 0.0, 0.0], "dead": [0.9896, 0.0031, 0.0]}, "حمار": {"base": [1.0, 0.0, 0.0], "left": [0.9916, 0.0, 0.0], "right": [0.9916, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [0.9916, 0.0, 0.0], "bored": [0.9916, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [0.9916, 0.0, 0.0]}, "خيمة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "دب قطبي": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0046, 0.0031, 0.0], "bored": [1.0046, 0.0031, 0.0], "fear": [1.0092, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}};
  var spriteImgs = {};
  function spriteImg(name, v) {
    if (!spriteImgs[name]) spriteImgs[name] = {};
    if (!spriteImgs[name][v]) {
