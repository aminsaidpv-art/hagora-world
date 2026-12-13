  document.querySelectorAll("img[data-icon]").forEach(function (el) {
    el.src = HUD_ICONS[el.getAttribute("data-icon")];
  });
  function refreshTools() {
    ["hammer", "bomb", "swap", "shake", "shrink"].forEach(function (name) {
      var cnt = document.getElementById("count-" + name);
      cnt.textContent = tools[name];
      cnt.classList.toggle("zero", tools[name] <= 0);
      var btn = document.getElementById("tool-" + name);
      btn.classList.toggle("empty", tools[name] <= 0);
      btn.classList.toggle("active", toolMode === name);
    });
    
  }
  function earnTool() {
    var cap = TRIAL_ALL_UNLOCKED ? 99 : 2;
    var names = ["hammer", "bomb", "swap", "shake", "shrink"].filter(function (n) { return tools[n] < cap; });
    if (!names.length) return;
    var name = names[Math.floor(Math.random() * names.length)];
    tools[name]++;
    refreshTools();
    popups.push({ x: W / 2, y: 210, text: t("newTool") + { hammer: "🔨", bomb: "💣", swap: "🔄", shake: "🫨", shrink: "🔽" }[name], life: 1.4 });
  }
  function snapshotUndo() {
    undoSnapshot = {
      balls: balls.map(function (b) { return Object.assign({}, b); }),
      score: score, best: best, current: current, next: next, aimX: aimX,
      combo: combo, lastMergeAt: lastMergeAt, maxLevelReached: maxLevelReached,
      nextMilestone: nextMilestone, dangerTimer: dangerTimer,
      dailyDropsLeft: dailyDropsLeft, nowSec: nowSec,
      tools: Object.assign({}, tools),
      stats: JSON.parse(JSON.stringify(stats))
    };
    refreshTools();
  }
  function clearUndo() {
    if (undoSnapshot) { undoSnapshot = null; refreshTools(); }
  }
  function undoDrop() {
    if (!playing || paused || over || !undoSnapshot) return;
    var s = undoSnapshot;
    undoSnapshot = null;
    dailyEndSeq++; // cancel any pending daily win/lose from that drop
    balls = s.balls.map(function (b) { return Object.assign({}, b); });
    score = s.score; best = s.best;
    storeSet("suika-best", String(best));
    if (isFinite(s.nowSec)) nowSec = s.nowSec;
    current = s.current; next = s.next; aimX = s.aimX;
    combo = s.combo; lastMergeAt = s.lastMergeAt;
    maxLevelReached = s.maxLevelReached;
    nextMilestone = s.nextMilestone; dangerTimer = s.dangerTimer;
    dailyDropsLeft = s.dailyDropsLeft;
    tools = Object.assign({}, s.tools);
    stats = s.stats; saveStats();
    toolMode = null; cooldown = 0; comboBanner = null;
    particles = []; popups = [];
    if (dailyMode) {
      updateScoreLabel();
    }
    refreshTools();
    renderEvolution();
    updateBar();
    saveRun();
    tone(880, 0.22, "sine", 0.12, 440);
    vibrate(30);
  }
  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 220;
      particles.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 80, life: 0.8, color: color });
    }
  }
  function useToolAt(x, y) {
    if (toolMode === "hammer") {
      var target = null, bestDist = 1e9;
      balls.forEach(function (b) {
        var d = Math.hypot(b.x - x, b.y - y);
        if (d < b.r + 14 && d < bestDist) { bestDist = d; target = b; }
      });
      if (!target) return false;
      balls = balls.filter(function (b) { return b !== target; });
      burst(target.x, target.y, FRUITS[target.level].color, 22);
      bubblePop(220, 0.3); vibrate(50);
      tools.hammer--;
    } else if (toolMode === "bomb") {
      var radius = 78, affected = 0;
      balls = balls.filter(function (b) {
        var d = Math.hypot(b.x - x, b.y - y);
        if (d < radius && b.level <= 8) { affected++; burst(b.x, b.y, FRUITS[b.level].color, 10); return false; }
        if (d < radius + b.r) { // big fruit gets shoved, not destroyed
          affected++;
          var ang = Math.atan2(b.y - y, b.x - x);
          b.vx += Math.cos(ang) * 260; b.vy += Math.sin(ang) * 260 - 120;
        }
        return true;
      });
      if (!affected) return false;
      burst(x, y, "#ffa94d", 34);
      tone(140, 0.4, "triangle", 0.3, 45);
      vibrate([70, 40, 70]);
      tools.bomb--;
    } else {
      return false;
    }
    toolMode = null;
    undoSnapshot = null;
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
  var settings = { sfx: true, sfxVol: 0.9, music: true, musicVol: 0.45, tilt: true, tiltSens: 1, vibrate: true, lang: LANG };
  var savedSettings = safeStoredJSON("suika-settings", null);
  if (savedSettings && typeof savedSettings === "object") Object.assign(settings, savedSettings);
  settings.sfx = !!settings.sfx; settings.music = !!settings.music;
  settings.tilt = !!settings.tilt; settings.vibrate = !!settings.vibrate;
  var _qlang = new URLSearchParams(location.search).get("lang");
  if (_qlang === "en" || _qlang === "ar") settings.lang = _qlang;
  settings.lang = settings.lang === "en" ? "en" : "ar"; LANG = settings.lang;
  settings.sfxVol = isFinite(settings.sfxVol) ? Math.max(0, Math.min(1, settings.sfxVol)) : 0.9;
  settings.musicVol = isFinite(settings.musicVol) ? Math.max(0, Math.min(1, settings.musicVol)) : 0.45;
  settings.tiltSens = isFinite(settings.tiltSens) ? Math.max(0.2, Math.min(2, settings.tiltSens)) : 1;
  function saveSettings() { storeSet("suika-settings", JSON.stringify(settings)); }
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
        target = Math.max(target, 0.55 + Math.min(dangerTimer / 1.5, 1) * 0.45);
      }
    }
    musicTension += (target - musicTension) * Math.min(1, dt * 3);
    music.playbackRate = 1 + musicTension * 0.38;
    music.volume = Math.min(1, settings.musicVol * (1 + musicTension * 0.25));
  }
  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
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
    osc.connect(gain); gain.connect(audioCtx.destination);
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
  // farm: chicken clucking (MBPL, Freesound, CC0)
  // jungle: monkey calls (Archeos, Freesound, CC0)
  var SFX_URLS = { garden: "assets/sfx/garden.mp3", sea: "assets/sfx/sea.mp3", desert: "assets/sfx/desert.mp3", night: "assets/sfx/night.mp3", snow: "assets/sfx/snow.mp3", candy: "assets/sfx/candy.mp3", farm: "assets/sfx/farm.mp3", jungle: "assets/sfx/jungle.mp3" };
  var sfxBuffers = {}, sfxPending = {};
  function decodeStageSample(key, done) {
    if (sfxBuffers[key]) { if (done) done(sfxBuffers[key]); return; }
    if (sfxPending[key] || typeof SFX_URLS === "undefined" || !SFX_URLS[key]) return;
    sfxPending[key] = true;
    fetch(SFX_URLS[key]).then(function (r) { return r.arrayBuffer(); })
      .then(function (buf) { return audioCtx.decodeAudioData(buf); })
      .then(function (buf) {
        sfxBuffers[key] = buf; delete sfxPending[key];
        if (done) done(buf);
      }).catch(function () { delete sfxPending[key]; });
  }
  function preloadStageSamples() {
    if (!audioCtx || typeof SFX_URLS === "undefined") return;
    Object.keys(SFX_URLS).forEach(function (key) { decodeStageSample(key); });
  }
  function playStageSample(level, rateMul, delaySec) {
    if (!audioCtx || !settings.sfx || settings.sfxVol <= 0) return;
    var key = ({ "theme-sea": "sea", "theme-desert": "desert", "theme-night": "night", "theme-snow": "snow", "theme-candy": "candy", "theme-farm": "farm", "theme-jungle": "jungle" })[currentTheme] || "garden";
    function start(buf) {
      var src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = (0.82 + level * 0.055) * (rateMul || 1);
      var gain = audioCtx.createGain();
      gain.gain.value = Math.min(1, settings.sfxVol) * 0.9;
      src.connect(gain); gain.connect(audioCtx.destination);
      src.start(audioCtx.currentTime + (delaySec || 0));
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
  function yaaySound() {
    // cheerful arpeggio only; no spoken voice (removed at Amin's request)
    [523, 659, 784, 1046].forEach(function (f, i) { xylo(f, 0.17, i * 0.08); });
    giggle(900, 0.3);
  }
  function watermelonPopSound() {
    [0, 4, 7, 10].forEach(function (lv, i) { xylo(fruitFreq(lv) * 2, 0.2, i * 0.09); });
    yaaySound();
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
    var availH = window.innerHeight - (playing ? 164 : 20);
    var scale = Math.min(maxW / W, availH / 560); // fit height too (desktop)
    H = Math.max(560, Math.min(1020, Math.round(availH / scale)));
    var dpr = window.devicePixelRatio || 1;
    canvas.style.width = (W * scale) + "px";
    canvas.style.height = (H * scale) + "px";
    canvas.width = W * scale * dpr;
    canvas.height = H * scale * dpr;
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    if (balls) balls.forEach(function (b) {
      if (b.y > H - b.r) b.y = H - b.r;
    });
  }

  function start(keepSavedRun) {
    balls = []; score = 0; over = false; dangerTimer = 0; nowSec = 0;
    combo = 0; lastMergeAt = -10; comboBanner = null; nextMilestone = 300;
    maxLevelReached = 0; bestAtRunStart = best;
    if (playing && !keepSavedRun) clearRun();
    document.querySelector("#overlay .big").textContent = t("gameOver");
    document.getElementById("again").textContent = t("playAgain");
    document.getElementById("new-record").classList.add("hidden");
    tools = { hammer: 0, bomb: 0, swap: 1, shake: 0, shrink: 0 };
    var bank = (playing && !keepSavedRun) ? parseInt(localStorage.getItem("suika-toolbank") || "0", 10) : 0;
    if (!isFinite(bank) || bank < 0) bank = 0;
    while (bank > 0) { bank--; var pool = ["hammer", "bomb", "shake", "shrink"]; tools[pool[Math.floor(Math.random() * pool.length)]]++; }
    if (playing && !keepSavedRun) storeSet("suika-toolbank", "0");
    toolMode = null;
    undoSnapshot = null;
    dailyEndSeq++;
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
    snapshotUndo();
    if (current > maxLevelReached) { maxLevelReached = current; renderEvolution(); }
    var r = FRUITS[current].r;
    var x = Math.max(r, Math.min(W - r, aimX));
    var dropped = makeBall(current, x, 58);
    dropped.lastTouched = nowSec;
    balls.push(dropped);
    stats.dropCounts[current] = (stats.dropCounts[current] || 0) + 1;
    var ad = albumFor(currentTheme).drop; ad[current] = (ad[current] || 0) + 1;
    saveStats();
    dropSound(current);
    current = next;
    next = randomDropLevel();
    cooldown = 0.45;
    updateBar();
    if (dailyMode && !over) {
      dailyDropsLeft--;
      updateScoreLabel();
      if (dailyDropsLeft <= 0) scheduleDailyEnd(false, 1600);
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
      { name: "صدفة", emoji: "🐚", color: "#ffd6e7", dark: "#e598b8" , scale: 0.92 },
      { name: "جمبري", animal: true, emoji: "🦐", color: "#ffa8a8", dark: "#fa5252" , scale: 1.18 },
      { name: "سلطعون", animal: true, emoji: "🦀", color: "#ff8787", dark: "#e03131" , scale: 0.95 },
      { name: "سمكة", animal: true, emoji: "🐠", color: "#ffd43b", dark: "#f08c00" },
      { name: "سمكة منتفخة", animal: true, emoji: "🐡", color: "#ffe066", dark: "#fab005" },
      { name: "أخطبوط", animal: true, emoji: "🐙", color: "#da77f2", dark: "#9c36b5" , scale: 1.15 },
      { name: "حبار", animal: true, emoji: "🦑", color: "#f783ac", dark: "#d6336c" },
      { name: "سلحفاة", animal: true, emoji: "🐢", color: "#69db7c", dark: "#2b8a3e" },
      { name: "قرش", animal: true, emoji: "🦈", color: "#a5d8ff", dark: "#1971c2" , scale: 1.05 },
      { name: "دولفين", animal: true, emoji: "🐬", color: "#74c0fc", dark: "#1864ab" },
      { name: "حوت", animal: true, emoji: "🐳", color: "#4dabf7", dark: "#0b4f8a" }
    ],
    "theme-desert": [
      { name: "تمرة", emoji: "🟤", custom: "date", color: "#d8a05a", dark: "#8a5a2b" },
      { name: "عقرب", animal: true, emoji: "🦂", color: "#e8b04b", dark: "#b07d2b" },
      { name: "سحلية", animal: true, emoji: "🦎", color: "#a9e34b", dark: "#5c940d" },
      { name: "ثعبان", animal: true, emoji: "🐍", color: "#69db7c", dark: "#2b8a3e" },
      { name: "صبار صغير", emoji: "🌵", color: "#51cf66", dark: "#2f9e44" },
      { name: "نخلة", emoji: "🌴", color: "#8ce99a", dark: "#2b8a3e" },
      { name: "جمل", animal: true, emoji: "🐪", color: "#ffd8a8", dark: "#d9480f" },
      { name: "شمس", emoji: "☀️", color: "#ffe066", dark: "#f08c00" , scale: 0.95 },
      { name: "خيمة", emoji: "⛺", color: "#f0c297", dark: "#a9713f" },
      { name: "واحة", emoji: "🏝️", color: "#99e9f2", dark: "#1098ad" , scale: 0.95 },
      { name: "هرم", emoji: "⛰️", custom: "pyramid", color: "#ffe3b3", dark: "#e8a13a" , scale: 1.05 }
    ],
    "theme-night": [
      { name: "نجمة صغيرة", emoji: "⭐", color: "#ffe066", dark: "#f08c00" },
      { name: "هلال", emoji: "🌙", color: "#d0bfff", dark: "#7048e8" },
      { name: "قمر كامل", emoji: "🌕", color: "#fff3bf", dark: "#e8b04b" },
      { name: "رائد فضاء", animal: true, emoji: "👨‍🚀", color: "#e7f5ff", dark: "#1971c2" , scale: 1.05 },
      { name: "طبق طائر", emoji: "🛸", color: "#c3fae8", dark: "#0ca678" },
      { name: "صاروخ", emoji: "🚀", color: "#ffc9c9", dark: "#e03131" , scale: 1.1 },
      { name: "كوكب صغير", emoji: "🪐", color: "#e5dbff", dark: "#845ef7", custom: "planet" , scale: 0.95 },
      { name: "كوكب الأرض", emoji: "🌍", color: "#a5d8ff", dark: "#1864ab" },
      { name: "زحل", emoji: "🪐", color: "#ffe8cc", dark: "#d9480f" },
      { name: "الشمس", emoji: "🌞", color: "#ffd43b", dark: "#e8590c" },
      { name: "مجرة", emoji: "🌌", color: "#b197fc", dark: "#5f3dc4" , scale: 1.05 }
    ],
    "theme-snow": [
      { name: "ندفة تلج", emoji: "❄️", color: "#e7f5ff", dark: "#74c0fc" },
      { name: "بومة", animal: true, emoji: "🦉", color: "#d8b48f", dark: "#8a5a2b" },
      { name: "بطريق", animal: true, emoji: "🐧", color: "#dee2e6", dark: "#495057" },
      { name: "فقمة", animal: true, emoji: "🦭", color: "#ced4da", dark: "#868e96" },
      { name: "رنة", animal: true, emoji: "🦌", color: "#e6ccb2", dark: "#9c6644" },
      { name: "دب قطبي", animal: true, emoji: "🐻‍❄️", color: "#ffffff", dark: "#90a4ae" },
      { name: "رجل التلج", animal: true, emoji: "☃️", color: "#ffffff", dark: "#74c0fc" , scale: 1.05 },
      { name: "بيت إسكيمو", emoji: "🧊", color: "#e7f5ff", dark: "#74c0fc" },
      { name: "جبل تلج", emoji: "🏔️", color: "#dbe4ff", dark: "#748ffc" , scale: 1.05 },
      { name: "بابا نويل", animal: true, emoji: "🎅", color: "#ffe3e3", dark: "#c92a2a" },
      { name: "زلاجة بابا نويل", emoji: "🛷", color: "#ffc9c9", dark: "#e03131" }
    ],
    "theme-candy": [
      { name: "بونبوني", emoji: "🍬", color: "#ffc2d4", dark: "#d6336c" },
      { name: "مصاصة", emoji: "🍭", color: "#f783ac", dark: "#a61e4d" },
      { name: "كوكيز", emoji: "🍪", color: "#e6ccb2", dark: "#9c6644" },
      { name: "آيس كريم", emoji: "🍦", color: "#fff3bf", dark: "#f08c00" },
      { name: "شوكولاتة", emoji: "🍫", color: "#b08968", dark: "#5f370e" },
      { name: "كب كيك", emoji: "🧁", color: "#ffd6e7", dark: "#e598b8" },
      { name: "بان كيك", emoji: "🥞", color: "#ffe3b3", dark: "#d9480f" },
      { name: "كيكة فراولة", emoji: "🍰", color: "#ffd6e7", dark: "#c2255c" },
      { name: "كريم كراميل", emoji: "🍮", color: "#ffe8cc", dark: "#e8590c" },
      { name: "تورتة", emoji: "🎂", color: "#ffc9c9", dark: "#e03131" },
      { name: "تاج الحلويات", emoji: "👑", color: "#ffe066", dark: "#f08c00" }
    ],
    "theme-farm": [
      { name: "عباد الشمس", emoji: "🌻", color: "#ffe066", dark: "#e8590c" },
      { name: "بيضة", emoji: "🥚", color: "#fff8e7", dark: "#e8b04b" },
      { name: "كتكوت", animal: true, emoji: "🐣", color: "#ffe066", dark: "#f08c00" },
      { name: "بطة", animal: true, emoji: "🦆", color: "#b2f2bb", dark: "#2b8a3e" },
      { name: "أرنب", animal: true, emoji: "🐇", color: "#e9ecef", dark: "#868e96" },
      { name: "ماعز", animal: true, emoji: "🐐", color: "#e6ccb2", dark: "#9c6644" },
      { name: "خروف", animal: true, emoji: "🐑", color: "#f8f9fa", dark: "#495057" },
      { name: "حمار", animal: true, emoji: "🫏", color: "#ffc2d4", dark: "#d6336c" },
      { name: "بقرة", animal: true, emoji: "🐄", color: "#f1f3f5", dark: "#343a40" },
      { name: "حصان", animal: true, emoji: "🐎", color: "#ffd8a8", dark: "#d9480f" },
      { name: "جرار", emoji: "🚜", color: "#b2f2bb", dark: "#2b8a3e" }
    ],
    "theme-jungle": [
      { name: "دودة", emoji: "🐛", color: "#b2f2bb", dark: "#2b8a3e" },
      { name: "فراشة", emoji: "🦋", color: "#a5d8ff", dark: "#1971c2" },
      { name: "ضفدع", animal: true, emoji: "🐸", color: "#8ce99a", dark: "#2f9e44" },
      { name: "ببغاء", animal: true, emoji: "🦜", color: "#69db7c", dark: "#087f5b" },
      { name: "قرد", animal: true, emoji: "🐒", color: "#e6ccb2", dark: "#9c6644" },
      { name: "حمار وحشي", animal: true, emoji: "🦓", color: "#f1f3f5", dark: "#343a40" },
      { name: "زرافة", animal: true, emoji: "🦒", color: "#ffe066", dark: "#e8590c" },
      { name: "فرس النهر", animal: true, emoji: "🦛", color: "#d0bfff", dark: "#7048e8" },
      { name: "فيل", animal: true, emoji: "🐘", color: "#ced4da", dark: "#868e96" },
      { name: "نمر", animal: true, emoji: "🐅", color: "#ffc078", dark: "#d9480f" },
      { name: "أسد", animal: true, emoji: "🦁", color: "#ffd43b", dark: "#e8590c" }
    ]
  };
  function currentSet() {
    return THEME_SETS[currentTheme] || null;
  }
  function setItem(i) {
    var set = currentSet();
    return set ? set[i] : { name: FRUITS[i].name, emoji: FRUITS[i].icon };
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
      ctx.globalAlpha = 0.3;
      ctx.font = "24px serif"; ctx.textAlign = "center";
      for (var fi = 0; fi < 3; fi++) {
        var fx = ((nowSec * (16 + fi * 7) + fi * 170) % (W + 90)) - 45;
        ctx.fillText(fi % 2 ? "🐟" : "🐠", fx, 150 + fi * 190 + Math.sin(nowSec * 2 + fi * 2) * 9);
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
      ctx.globalAlpha = 0.4;
      ctx.font = "30px serif"; ctx.textAlign = "center";
      ctx.fillText("🌵", 34, H - 26);
      ctx.fillText("🌴", W - 34, H - 26);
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
        ctx.font = "18px serif"; ctx.textAlign = "center";
        ctx.fillText("⭐", shx, shy + 6);
      }
    } else if (theme === "theme-snow") {
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(50, H + 34, 250, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 106, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.font = "20px serif"; ctx.textAlign = "center";
      for (var sn = 0; sn < 26; sn++) {
        var snx = (sn * 67 + nowSec * (10 + sn % 5 * 4)) % W;
        var sny = (sn * 131 + nowSec * (26 + sn % 4 * 9)) % Math.max(H, 200);
        ctx.globalAlpha = 0.35 + (sn % 3) * 0.2;
        ctx.fillText("❄️", snx, sny);
      }
      ctx.globalAlpha = 0.45; ctx.font = "30px serif";
      ctx.fillText("🌲", 32, H - 24); ctx.fillText("🌲", W - 32, H - 24);
    } else if (theme === "theme-candy") {
      ctx.globalAlpha = 0.16; ctx.fillStyle = "#f783ac";
      ctx.beginPath(); ctx.ellipse(50 + Math.sin(nowSec * 0.6) * 10, H + 34, 250, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 106, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.font = "24px serif"; ctx.textAlign = "center";
      for (var cd = 0; cd < 5; cd++) {
        var cdx = ((nowSec * (12 + cd * 4) + cd * 110) % (W + 60)) - 30;
        var cdy = 100 + cd * 120 + Math.sin(nowSec * 1.7 + cd * 2) * 15;
        ctx.globalAlpha = 0.4;
        ctx.fillText(cd % 2 ? "🍬" : "🍭", cdx, cdy);
      }
      ctx.globalAlpha = 0.45; ctx.font = "30px serif";
      ctx.fillText("🧁", 32, H - 24); ctx.fillText("🍩", W - 32, H - 24);
    } else if (theme === "theme-farm") {
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#ffd43b";
      ctx.beginPath(); ctx.arc(56, 72, 27 + Math.sin(nowSec * 1.5) * 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.18; ctx.fillStyle = "#94d82d";
      ctx.beginPath(); ctx.ellipse(50 + Math.sin(nowSec * 0.45) * 10, H + 34, 250, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 106, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.font = "22px serif"; ctx.textAlign = "center"; ctx.globalAlpha = 0.45;
      for (var fm = 0; fm < 4; fm++) {
        var fmx = ((nowSec * (11 + fm * 5) + fm * 140) % (W + 60)) - 30;
        ctx.fillText(fm % 2 ? "🌾" : "🦋", fmx, 110 + fm * 130 + Math.sin(nowSec * 1.9 + fm * 2) * 14);
      }
      ctx.font = "30px serif";
      ctx.fillText("🌻", 32, H - 24); ctx.fillText("🌻", W - 32, H - 24);
    } else if (theme === "theme-jungle") {
      ctx.globalAlpha = 0.2; ctx.fillStyle = "#2b8a3e";
      ctx.beginPath(); ctx.ellipse(40 + Math.sin(nowSec * 0.5) * 8, H + 34, 250, 92, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 108, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.font = "24px serif"; ctx.textAlign = "center";
      for (var jg = 0; jg < 5; jg++) {
        var jgx = ((nowSec * (10 + jg * 4) + jg * 105) % (W + 60)) - 30;
        ctx.globalAlpha = 0.42;
        ctx.fillText(jg % 2 ? "🍃" : "🦋", jgx, 95 + jg * 118 + Math.sin(nowSec * 1.8 + jg * 2.1) * 15);
      }
      ctx.globalAlpha = 0.5; ctx.font = "34px serif";
      ctx.fillText("🌴", 34, H - 24); ctx.fillText("🌿", W - 34, H - 24);
    } else {
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = "#51cf66";
      ctx.beginPath(); ctx.ellipse(40 + Math.sin(nowSec * 0.5) * 10, H + 36, 240, 86, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 30, H + 52, 280, 104, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.font = "26px serif"; ctx.textAlign = "center";
      ctx.font = "20px serif";
      for (var lf = 0; lf < 4; lf++) {
        var lx = ((nowSec * (13 + lf * 5) + lf * 130) % (W + 60)) - 30;
        var ly = 90 + lf * 130 + Math.sin(nowSec * 1.8 + lf * 2.2) * 16;
        ctx.fillText(lf % 2 ? "🍃" : "🌸", lx, ly);
      }
      ctx.font = "26px serif";
      ctx.fillText("🌿", 30 + Math.sin(nowSec * 1.4) * 3, H - 22);
      ctx.fillText("🌸", W - 30 + Math.cos(nowSec * 1.2) * 3, H - 22 + Math.sin(nowSec * 1.7) * 2);
    }
    ctx.restore();
  }
  // ---- custom-drawn themed shapes with integrated animated faces -------
  function shapeEyes(b, expr, seed, dx, dy, spread) {
    var lookX = Math.sin(nowSec * 0.9 + seed) * b.r * 0.05;
    var lookY = Math.cos(nowSec * 1.3 + seed) * b.r * 0.035;
    if (expr === "fear") lookY = -b.r * 0.06;
    var blinkCycle = (nowSec + seed * 1.7) % 3.1;
    var open = blinkCycle < 0.13 ? 0.12 : 1;
    if (expr === "bored" || expr === "dead") open = 0.1;
    if (expr === "hearts") open = 0.6;
    [-1, 1].forEach(function (side) {
      var ex = dx + side * spread, ey = dy;
      if (expr === "dead") {
        ctx.strokeStyle = "#26221f"; ctx.lineWidth = Math.max(2, b.r * 0.06); ctx.lineCap = "round";
        var s = b.r * 0.09;
        ctx.beginPath();
        ctx.moveTo(ex - s, ey - s); ctx.lineTo(ex + s, ey + s);
        ctx.moveTo(ex + s, ey - s); ctx.lineTo(ex - s, ey + s);
        ctx.stroke();
        return;
      }
      ctx.beginPath();
      ctx.ellipse(ex, ey, b.r * 0.11, b.r * 0.14 * open, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff"; ctx.fill();
      if (open > 0.3) {
        ctx.beginPath(); ctx.arc(ex + lookX, ey + lookY, b.r * 0.062, 0, Math.PI * 2);
        ctx.fillStyle = "#26221f"; ctx.fill();
        ctx.beginPath(); ctx.arc(ex + lookX + b.r * 0.022, ey + lookY - b.r * 0.028, b.r * 0.022, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff"; ctx.fill();
      }
    });
    // mouth
    ctx.strokeStyle = "#7a3b2e"; ctx.lineWidth = Math.max(2, b.r * 0.05); ctx.lineCap = "round";
    ctx.beginPath();
    if (expr === "happy" || expr === "hearts") ctx.arc(dx, dy + b.r * 0.16, b.r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI);
    else if (expr === "fear") ctx.arc(dx, dy + b.r * 0.34, b.r * 0.09, 1.15 * Math.PI, 1.85 * Math.PI);
    else if (expr === "dead") { ctx.moveTo(dx - b.r * 0.1, dy + b.r * 0.28); ctx.lineTo(dx + b.r * 0.1, dy + b.r * 0.28); }
    else ctx.arc(dx, dy + b.r * 0.14, b.r * 0.11, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    // blush
    ctx.fillStyle = "rgba(255,120,150,.5)";
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.ellipse(dx + side * spread * 1.55, dy + b.r * 0.16, b.r * 0.11, b.r * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  function roundBody(b, color, dark, squashY) {
    var g = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.15, 0, 0, b.r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.28, color); g.addColorStop(1, dark);
    ctx.beginPath();
    ctx.ellipse(0, 0, b.r * 0.96, b.r * (squashY || 0.96), 0, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = dark; ctx.stroke();
  }
  function drawCustomShape(f, b, expr, seed) {
    var r = b.r, name = f.name;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    switch (name) {
      case "صدفة": {
        roundBody(b, "#ffe3ec", "#e598b8");
        ctx.strokeStyle = "rgba(214,120,160,.7)"; ctx.lineWidth = Math.max(2, r * 0.06);
        for (var i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.moveTo(i * r * 0.34, r * 0.78);
          ctx.quadraticCurveTo(i * r * 0.5, 0, i * r * 0.22, -r * 0.8); ctx.stroke();
        }
        shapeEyes(b, expr, seed, 0, -r * 0.05, r * 0.3);
        break;
      }
      case "سلطعون": {
        ctx.strokeStyle = "#e03131"; ctx.lineWidth = Math.max(3, r * 0.11);
        [-1, 1].forEach(function (s) {
          for (var leg = 0; leg < 3; leg++) {
            ctx.beginPath();
            ctx.moveTo(s * r * 0.75, r * (0.25 + leg * 0.22));
            ctx.lineTo(s * r * 1.05, r * (0.45 + leg * 0.24)); ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(s * r * 0.92, -r * 0.52, r * 0.3, 0, Math.PI * 2);
          ctx.fillStyle = "#fa5252"; ctx.fill(); ctx.strokeStyle = "#c92a2a"; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(s * r * 0.92, -r * 0.52);
          ctx.lineTo(s * r * 1.12, -r * 0.78); ctx.stroke();
        });
        roundBody(b, "#ff8787", "#e03131", 0.82);
        shapeEyes(b, expr, seed, 0, -r * 0.28, r * 0.3);
        break;
      }
      case "جمبري": {
        ctx.strokeStyle = "#f76707"; ctx.lineWidth = Math.max(3, r * 0.1);
        for (var a = 0; a < 3; a++) {
          ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.55);
          ctx.quadraticCurveTo(-r * 1.05, -r * (0.75 + a * 0.18), -r * 1.15, -r * (0.3 + a * 0.3)); ctx.stroke();
        }
        roundBody(b, "#ffa8a8", "#f76707");
        ctx.strokeStyle = "rgba(217,72,15,.65)"; ctx.lineWidth = Math.max(2, r * 0.07);
        [-0.45, 0, 0.45].forEach(function (off) {
          ctx.beginPath(); ctx.arc(off * r, 0, r * 0.72, -0.9, 0.9); ctx.stroke();
        });
        ctx.beginPath();
        ctx.moveTo(r * 0.82, r * 0.35); ctx.lineTo(r * 1.18, r * 0.05); ctx.lineTo(r * 1.18, r * 0.68); ctx.closePath();
        ctx.fillStyle = "#fd7e14"; ctx.fill();
        shapeEyes(b, expr, seed, -r * 0.3, -r * 0.18, r * 0.26);
        break;
      }
      case "سمكة": case "قرش": case "دولفين": case "حوت": {
        var cols = { "سمكة": ["#ffe066", "#fab005"], "قرش": ["#a5d8ff", "#1971c2"], "دولفين": ["#74c0fc", "#1864ab"], "حوت": ["#4dabf7", "#0b4f8a"] }[name];
        ctx.beginPath();
        ctx.moveTo(r * 0.78, 0); ctx.lineTo(r * 1.2, -r * 0.55); ctx.lineTo(r * 1.2, r * 0.55); ctx.closePath();
        ctx.fillStyle = cols[1]; ctx.fill();
        roundBody(b, cols[0], cols[1], 0.88);
        if (name === "سمكة") {
          ctx.strokeStyle = "rgba(16,152,173,.8)"; ctx.lineWidth = Math.max(3, r * 0.12);
          [-0.25, 0.18].forEach(function (off) {
            ctx.beginPath(); ctx.arc(off * r, 0, r * 0.66, -1, 1); ctx.stroke();
          });
        }
        ctx.beginPath(); ctx.ellipse(r * 0.05, r * 0.42, r * 0.34, r * 0.16, 0.5, 0, Math.PI * 2);
        ctx.fillStyle = cols[1]; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
        if (name === "حوت") {
          ctx.strokeStyle = "#a5d8ff"; ctx.lineWidth = Math.max(2.5, r * 0.07);
          [-0.35, 0, 0.35].forEach(function (off) {
            ctx.beginPath(); ctx.moveTo(0, -r * 0.9);
            ctx.quadraticCurveTo(off * r, -r * 1.3, off * r * 1.5, -r * 1.05); ctx.stroke();
          });
        }
        shapeEyes(b, expr, seed, -r * 0.38, -r * 0.16, r * 0.24);
        break;
      }
      case "أخطبوط": case "حبار": {
        var oc = name === "أخطبوط" ? ["#ffa8c5", "#e64980"] : ["#f783ac", "#c2255c"];
        ctx.strokeStyle = oc[1]; ctx.lineWidth = Math.max(4, r * 0.16);
        for (var t = -3; t <= 3; t++) {
          var swayT = Math.sin(nowSec * 3.4 + seed + t) * r * 0.09;
          ctx.beginPath();
          ctx.moveTo(t * r * 0.24, r * 0.62);
          ctx.quadraticCurveTo(t * r * 0.3 + swayT, r * 0.95, t * r * 0.34 + swayT * 1.6, r * 1.08);
          ctx.stroke();
        }
        roundBody(b, oc[0], oc[1], 1.0);
        shapeEyes(b, expr, seed, 0, -r * 0.12, r * 0.32);
        break;
      }
      case "سمكة منتفخة": {
        ctx.strokeStyle = "#e8a13a"; ctx.lineWidth = Math.max(3, r * 0.09);
        for (var sp = 0; sp < 14; sp++) {
          var ang = sp / 14 * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r * 0.88, Math.sin(ang) * r * 0.88);
          ctx.lineTo(Math.cos(ang) * r * 1.14, Math.sin(ang) * r * 1.14); ctx.stroke();
        }
        roundBody(b, "#ffe8b3", "#e8a13a");
        shapeEyes(b, expr, seed, 0, -r * 0.14, r * 0.3);
        break;
      }
      case "سلحفاة": {
        [-1, 1].forEach(function (s) {
          ctx.beginPath(); ctx.ellipse(s * r * 0.92, r * 0.55, r * 0.3, r * 0.17, s * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = "#69db7c"; ctx.fill();
        });
        roundBody(b, "#8ce99a", "#2b8a3e", 0.92);
        ctx.strokeStyle = "rgba(43,138,62,.7)"; ctx.lineWidth = Math.max(2, r * 0.06);
        ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.58, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r * 0.58, r * 0.12); ctx.lineTo(r * 0.58, r * 0.12); ctx.stroke();
        shapeEyes(b, expr, seed, 0, -r * 0.42, r * 0.28);
        break;
      }
      case "عقرب": {
        ctx.strokeStyle = "#b07d2b"; ctx.lineWidth = Math.max(3.5, r * 0.13);
        ctx.beginPath();
        ctx.moveTo(r * 0.55, r * 0.35);
        ctx.quadraticCurveTo(r * 1.25, -r * 0.25, r * 0.82, -r * 0.95); ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.78, -r * 1.02, r * 0.17, 0, Math.PI * 2);
        ctx.fillStyle = "#e8b04b"; ctx.fill();
        [-1, 1].forEach(function (s) {
          ctx.beginPath(); ctx.arc(s * r * 0.95, -r * 0.42, r * 0.26, 0, Math.PI * 2);
          ctx.fillStyle = "#e8b04b"; ctx.fill(); ctx.strokeStyle = "#b07d2b"; ctx.lineWidth = 2; ctx.stroke();
        });
        roundBody(b, "#f3c96b", "#b07d2b", 0.86);
        shapeEyes(b, expr, seed, 0, -r * 0.2, r * 0.28);
        break;
      }
      case "سحلية": case "ثعبان": {
        var sc = name === "سحلية" ? ["#a9e34b", "#5c940d"] : ["#69db7c", "#2b8a3e"];
        ctx.strokeStyle = sc[1]; ctx.lineWidth = Math.max(4, r * 0.15);
        ctx.beginPath();
        ctx.moveTo(r * 0.72, r * 0.55);
        ctx.quadraticCurveTo(r * 1.3, r * 0.85, r * 1.05, r * 0.25 + Math.sin(nowSec * 3 + seed) * r * 0.1);
        ctx.stroke();
        if (name === "ثعبان") {
          ctx.strokeStyle = "#e03131"; ctx.lineWidth = Math.max(2, r * 0.05);
          var tongue = (nowSec + seed) % 2.4 < 0.35 ? 1 : 0.25;
          ctx.beginPath(); ctx.moveTo(-r * 0.88, r * 0.18);
          ctx.lineTo(-r * (0.88 + 0.34 * tongue), r * 0.18); ctx.stroke();
        }
        roundBody(b, sc[0], sc[1], 0.9);
        ctx.fillStyle = "rgba(255,255,255,.35)";
        [[-0.35, 0.4], [0.3, 0.5], [0.05, -0.55]].forEach(function (p) {
          ctx.beginPath(); ctx.arc(p[0] * r, p[1] * r, r * 0.13, 0, Math.PI * 2); ctx.fill();
        });
        shapeEyes(b, expr, seed, -r * 0.22, -r * 0.22, r * 0.27);
        break;
      }
      case "صبار صغير": {
        ctx.fillStyle = "#37b24d"; ctx.strokeStyle = "#2b8a3e"; ctx.lineWidth = 2;
        [-1, 1].forEach(function (s) {
          ctx.beginPath();
          ctx.ellipse(s * r * 0.82, -r * 0.12, r * 0.24, r * 0.46, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        });
        roundBody(b, "#51cf66", "#2b8a3e", 1.02);
        ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = Math.max(2, r * 0.05);
        [-0.45, 0, 0.45].forEach(function (off) {
          ctx.beginPath(); ctx.moveTo(off * r, -r * 0.8); ctx.lineTo(off * r, r * 0.8); ctx.stroke();
        });
        ctx.font = Math.round(r * 0.5) + "px serif"; ctx.textAlign = "center";
        ctx.fillText("🌸", 0, -r * 0.98);
        shapeEyes(b, expr, seed, 0, -r * 0.08, r * 0.3);
        break;
      }
      case "جمل": case "خيمة": {
        var humps = name === "جمل" ? [0.05] : [-0.34, 0.36];
        humps.forEach(function (off) {
          ctx.beginPath(); ctx.arc(off * r, -r * 0.78, r * 0.36, Math.PI, 0);
          ctx.fillStyle = "#e8a13a"; ctx.fill();
        });
        roundBody(b, "#ffd8a8", "#d9480f", 0.9);
        ctx.beginPath(); ctx.ellipse(-r * 0.72, r * 0.28, r * 0.34, r * 0.24, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#ffe3c2"; ctx.fill();
        shapeEyes(b, expr, seed, -r * 0.3, -r * 0.3, r * 0.26);
        break;
      }
      case "نخلة": {
        ctx.strokeStyle = "#a9743a"; ctx.lineWidth = Math.max(6, r * 0.3);
        ctx.beginPath(); ctx.moveTo(0, r * 0.95);
        ctx.quadraticCurveTo(r * 0.14, r * 0.2, 0, -r * 0.42); ctx.stroke();
        ctx.strokeStyle = "#2b8a3e"; ctx.lineWidth = Math.max(4, r * 0.15);
        for (var lf = 0; lf < 6; lf++) {
          var la = Math.PI * (0.08 + lf * 0.17);
          var swayL = Math.sin(nowSec * 1.8 + seed + lf) * r * 0.05;
          ctx.beginPath(); ctx.moveTo(0, -r * 0.42);
          ctx.quadraticCurveTo(Math.cos(la) * r * 0.85, -r * 0.42 - Math.sin(la) * r * 0.62,
            Math.cos(la) * r * 1.18 + swayL, -r * 0.42 - Math.sin(la) * r * 0.3);
          ctx.stroke();
        }
        shapeEyes(b, expr, seed, 0, r * 0.28, r * 0.27);
        break;
      }
      case "واحة": {
        ctx.beginPath(); ctx.ellipse(0, r * 0.42, r * 0.98, r * 0.52, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#66d9e8"; ctx.fill();
        ctx.strokeStyle = "#1098ad"; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = Math.round(r * 1.05) + "px serif"; ctx.textAlign = "center";
        ctx.fillText("🌴", -r * 0.42, -r * 0.42);
        shapeEyes(b, expr, seed, r * 0.3, r * 0.3, r * 0.26);
        break;
      }
      case "شمس": case "الشمس": {
        ctx.strokeStyle = "#f08c00"; ctx.lineWidth = Math.max(4, r * 0.13);
        for (var ray = 0; ray < 8; ray++) {
          var ra = ray / 8 * Math.PI * 2 + nowSec * 0.25;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ra) * r * 0.95, Math.sin(ra) * r * 0.95);
          ctx.lineTo(Math.cos(ra) * r * 1.2, Math.sin(ra) * r * 1.2); ctx.stroke();
        }
        roundBody(b, "#ffe066", "#f08c00");
        shapeEyes(b, expr, seed, 0, -r * 0.12, r * 0.3);
        break;
      }
      case "نجمة صغيرة": {
        ctx.beginPath();
        for (var st = 0; st < 10; st++) {
          var sa = -Math.PI / 2 + st * Math.PI / 5;
          var sr = st % 2 === 0 ? r * 1.05 : r * 0.52;
          var sx = Math.cos(sa) * sr, sy = Math.sin(sa) * sr;
          if (st === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        var sg = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
        sg.addColorStop(0, "#fff3bf"); sg.addColorStop(1, "#fab005");
        ctx.fillStyle = sg; ctx.fill();
        ctx.strokeStyle = "#f08c00"; ctx.lineWidth = 2; ctx.stroke();
        shapeEyes(b, expr, seed, 0, -r * 0.05, r * 0.26);
        break;
      }
      case "هلال": {
        ctx.strokeStyle = "rgba(151,117,250,.75)"; ctx.lineWidth = Math.max(4, r * 0.16);
        [-0.3, 0, 0.3].forEach(function (off) {
          ctx.beginPath(); ctx.moveTo(r * 0.45, off * r - r * 0.3);
          ctx.lineTo(r * 1.25, off * r - r * 0.85); ctx.stroke();
        });
        roundBody(b, "#d0bfff", "#7048e8");
        shapeEyes(b, expr, seed, -r * 0.12, -r * 0.1, r * 0.28);
        break;
      }
      case "قمر كامل": {
        ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
        ctx.fillStyle = "#fff3bf"; ctx.fill();
        ctx.strokeStyle = "#e8b04b"; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.48, -r * 0.22, r * 0.8, 0, Math.PI * 2);
        ctx.save(); ctx.globalCompositeOperation = "destination-out";
        ctx.fill(); ctx.restore();
        shapeEyes(b, expr, seed, -r * 0.42, -r * 0.05, r * 0.2);
        break;
      }
      case "كوكب صغير": case "زحل": case "كوكب الأرض": {
        var pc = name === "كوكب الأرض" ? ["#a5d8ff", "#1864ab"] : ["#e5dbff", "#845ef7"];
        roundBody(b, pc[0], pc[1]);
        if (name === "كوكب الأرض") {
          ctx.fillStyle = "#51cf66";
          [[-0.4, -0.3, 0.34], [0.35, 0.25, 0.4], [-0.1, 0.55, 0.26]].forEach(function (p) {
            ctx.beginPath(); ctx.ellipse(p[0] * r, p[1] * r, p[2] * r, p[2] * r * 0.72, 0.4, 0, Math.PI * 2); ctx.fill();
          });
        }
        ctx.beginPath(); ctx.ellipse(0, r * 0.22, r * 1.28, r * 0.34, -0.18, 0, Math.PI * 2);
        ctx.strokeStyle = name === "زحل" ? "#e8a13a" : "#b197fc";
        ctx.lineWidth = Math.max(4, r * 0.14); ctx.stroke();
        shapeEyes(b, expr, seed, 0, -r * 0.22, r * 0.28);
        break;
      }
      case "صاروخ": {
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.12);
        ctx.quadraticCurveTo(r * 0.72, -r * 0.45, r * 0.6, r * 0.62);
        ctx.lineTo(-r * 0.6, r * 0.62);
        ctx.quadraticCurveTo(-r * 0.72, -r * 0.45, 0, -r * 1.12);
        var rg = ctx.createLinearGradient(-r, 0, r, 0);
        rg.addColorStop(0, "#ffffff"); rg.addColorStop(1, "#ffc9c9");
        ctx.fillStyle = rg; ctx.fill();
        ctx.strokeStyle = "#e03131"; ctx.lineWidth = 2; ctx.stroke();
        [-1, 1].forEach(function (s) {
          ctx.beginPath();
          ctx.moveTo(s * r * 0.58, r * 0.25); ctx.lineTo(s * r * 1.02, r * 0.85); ctx.lineTo(s * r * 0.55, r * 0.85);
          ctx.closePath(); ctx.fillStyle = "#fa5252"; ctx.fill();
        });
        var flame = 0.75 + Math.sin(nowSec * 14 + seed) * 0.22;
        ctx.beginPath();
        ctx.moveTo(-r * 0.3, r * 0.68); ctx.lineTo(0, r * (0.68 + 0.5 * flame)); ctx.lineTo(r * 0.3, r * 0.68);
        ctx.closePath(); ctx.fillStyle = "#fd7e14"; ctx.fill();
        shapeEyes(b, expr, seed, 0, -r * 0.28, r * 0.26);
        break;
      }
      case "رائد فضاء": {
        roundBody(b, "#ffffff", "#adb5bd");
        ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * 0.66, r * 0.58, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#ffe3c2"; ctx.fill();
        ctx.strokeStyle = "#868e96"; ctx.lineWidth = Math.max(2.5, r * 0.07); ctx.stroke();
        shapeEyes(b, expr, seed, 0, -r * 0.18, r * 0.27);
        break;
      }
      case "طبق طائر": {
        ctx.beginPath(); ctx.ellipse(0, -r * 0.34, r * 0.55, r * 0.48, 0, Math.PI, 0);
        ctx.fillStyle = "rgba(165,216,255,.85)"; ctx.fill();
        ctx.strokeStyle = "#1098ad"; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, r * 0.28, r * 1.08, r * 0.46, 0, 0, Math.PI * 2);
        var ug = ctx.createLinearGradient(0, -r * 0.2, 0, r * 0.75);
        ug.addColorStop(0, "#c3fae8"); ug.addColorStop(1, "#0ca678");
        ctx.fillStyle = ug; ctx.fill(); ctx.stroke();
        for (var li = -2; li <= 2; li++) {
          var lit = Math.sin(nowSec * 6 + li * 1.6 + seed) > 0;
          ctx.beginPath(); ctx.arc(li * r * 0.38, r * 0.42, r * 0.09, 0, Math.PI * 2);
          ctx.fillStyle = lit ? "#ffe066" : "#fff3bf"; ctx.fill();
        }
        shapeEyes(b, expr, seed, 0, -r * 0.42, r * 0.24);
        break;
      }
      case "مجرة": {
        ctx.save();
        ctx.rotate(nowSec * 0.35 + seed);
        for (var arm = 0; arm < 3; arm++) {
          ctx.save(); ctx.rotate(arm * Math.PI * 2 / 3);
          ctx.beginPath();
          ctx.ellipse(r * 0.5, 0, r * 0.62, r * 0.24, 0.5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(151,117,250,.55)"; ctx.fill();
          ctx.restore();
        }
        ctx.restore();
        roundBody(b, "#d0bfff", "#5f3dc4", 0.72);
        shapeEyes(b, expr, seed, 0, -r * 0.08, r * 0.28);
        break;
      }
      default: {
        ctx.font = Math.round(r * 1.95) + "px serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(f.emoji, 0, r * 0.05);
        if (!f.animal) drawFace(b);
      }
    }
  }
