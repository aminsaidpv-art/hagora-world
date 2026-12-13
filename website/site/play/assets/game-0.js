
"use strict";
/* Modeled on the real Suika Game (Watermelon Game):
   11-fruit chain, only the 5 smallest drop, triangular merge points,
   danger line near the top, two watermelons pop for a bonus. */
var W = 400, H = 700, LINE_Y = 118, GRAVITY = 1500;
var TILT_X = 0; // gentle sideways gravity from phone tilt, set by the UI
var FRUITS = [
  { name: "كرز",    icon: "🍒", r: 15,  color: "#e63950", dark: "#b31b34", points: 0 },
  { name: "فراولة", icon: "🍓", r: 21,  color: "#ff5d73", dark: "#d6334c", points: 1 },
  { name: "عنب",    icon: "🍇", r: 28,  color: "#9775fa", dark: "#7048e8", points: 3 },
  { name: "يوسفي",  icon: "🍊", r: 35,  color: "#ffa94d", dark: "#e8590c", points: 6 },
  { name: "كاكا",   icon: "🟠", r: 43,  color: "#fd7e35", dark: "#d9480f", points: 10 },
  { name: "تفاح",   icon: "🍎", r: 52,  color: "#fa5252", dark: "#c92a2a", points: 15 },
  { name: "كمثرى",  icon: "🍐", r: 62,  color: "#a9e34b", dark: "#66a80f", points: 21 },
  { name: "خوخ",    icon: "🍑", r: 73,  color: "#ffb3a7", dark: "#f08c7d", points: 28 },
  { name: "أناناس", icon: "🍍", r: 85,  color: "#ffd43b", dark: "#e8a00c", points: 36 },
  { name: "شمام",   icon: "🍈", r: 98,  color: "#c0e8a0", dark: "#7fb069", points: 45 },
  { name: "بطيخ",   icon: "🍉", r: 112, color: "#51cf66", dark: "#2b8a3e", points: 55 }
];
var MAX_LEVEL = FRUITS.length - 1;

var ballSeq = 0;
function makeBall(level, x, y) {
  return {
    id: ++ballSeq, level: level, x: x, y: y, vx: 0, vy: 0,
    r: FRUITS[level].r, age: 0, pop: 0, dead: false, angle: 0,
    happyUntil: 0, heartsUntil: 0, lastTouched: 0
  };
}

// One physics step. Mutates balls; returns list of merge events {x,y,level,points}.
function stepPhysics(balls, dt, events) {
  var merges = [];
  var i, j, b;
  for (i = 0; i < balls.length; i++) {
    b = balls[i];
    b.age += dt;
    if (b.pop > 0) b.pop = Math.max(0, b.pop - dt * 4);
    b.vy += GRAVITY * dt;
    b.vx += TILT_X * dt;
    b.vx *= 0.999; b.vy *= 0.999;
    if (b.vx > 1100) b.vx = 1100; else if (b.vx < -1100) b.vx = -1100;
    if (b.vy > 1300) b.vy = 1300; else if (b.vy < -900) b.vy = -900;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.35; }
    if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.35; }
    if (b.y > H - b.r) {
      b.y = H - b.r;
      if (events && b.vy > 280) events.push({ type: "land", level: b.level, strength: Math.min(b.vy / 900, 1) });
      b.vy = Math.abs(b.vy) > 60 ? -Math.abs(b.vy) * 0.25 : 0;
      b.vx *= 0.92;
    }
  }
  // pairwise collisions, a few relaxation passes for a stable pile
  for (var pass = 0; pass < 3; pass++) {
    for (i = 0; i < balls.length; i++) {
      for (j = i + 1; j < balls.length; j++) {
        var a = balls[i], c = balls[j];
        var dx = c.x - a.x, dy = c.y - a.y;
        var minDist = a.r + c.r;
        var d2 = dx * dx + dy * dy;
        if (d2 === 0) { dx = i < j ? -0.01 : 0.01; dy = 0.01; d2 = dx * dx + dy * dy; }
        if (d2 >= minDist * minDist) continue;
        var d = Math.sqrt(d2);
        var nx = dx / d, ny = dy / d;
        var overlap = (minDist - d) / 2;
        a.x -= nx * overlap; a.y -= ny * overlap;
        c.x += nx * overlap; c.y += ny * overlap;
        var rvx = c.vx - a.vx, rvy = c.vy - a.vy;
        var rel = rvx * nx + rvy * ny;
        if (rel < 0) {
          var imp = -rel * 0.55;
          a.vx -= imp * nx; a.vy -= imp * ny;
          c.vx += imp * nx; c.vy += imp * ny;
        }
        // friction so the pile settles instead of jittering
        a.vx *= 0.995; c.vx *= 0.995;
      }
    }
    for (i = 0; i < balls.length; i++) {
      b = balls[i];
      if (b.x < b.r) b.x = b.r;
      if (b.x > W - b.r) b.x = W - b.r;
      if (b.y > H - b.r) b.y = H - b.r;
    }
  }
  // merges: same level touching
  var dead = {};
  var born = [];
  for (i = 0; i < balls.length; i++) {
    if (dead[i]) continue;
    for (j = i + 1; j < balls.length; j++) {
      if (dead[j]) continue;
      var a2 = balls[i], c2 = balls[j];
      if (a2.level !== c2.level) continue;
      var dx2 = c2.x - a2.x, dy2 = c2.y - a2.y;
      var rr = a2.r + c2.r;
      if (dx2 * dx2 + dy2 * dy2 <= rr * rr * 1.02) {
        dead[i] = dead[j] = true;
        var mx = (a2.x + c2.x) / 2, my = (a2.y + c2.y) / 2;
        if (a2.level >= MAX_LEVEL) {
          merges.push({ x: mx, y: my, level: MAX_LEVEL, points: 66, popped: true });
        } else {
          var nb = makeBall(a2.level + 1, mx, my);
          nb.vx = (a2.vx + c2.vx) / 2;
          nb.vy = Math.min((a2.vy + c2.vy) / 2, 0) - 40;
          nb.pop = 1;
          born.push(nb);
          merges.push({ x: mx, y: my, level: nb.level, points: FRUITS[nb.level].points });
        }
        break;
      }
    }
  }
  if (born.length || Object.keys(dead).length) {
    var kept = balls.filter(function (_, idx) { return !dead[idx]; });
    balls.length = 0;
    kept.concat(born).forEach(function (bb) { balls.push(bb); });
  }
  return merges;
}

// Game-over danger: a settled fruit whose top stays above the line.
// (No velocity condition: a big pile jitters forever, which used to
// reset the timer and make the game endless.)
function isDanger(balls) {
  return balls.some(function (b) {
    return b.age > 1.2 && (b.y - b.r) < LINE_Y;
  });
}


  // ---- language: Fusha Arabic (default) / English ----------------------
  var LANG = "ar";
  try {
    var _savedLang = JSON.parse(localStorage.getItem("suika-settings") || "null");
    if (_savedLang && _savedLang.lang === "en") LANG = "en";
  } catch (e) {}
  var STR = {
    ar: {
      title: "عالم هجورة", trial: "تجريبية", score: "النقاط", best: "الأفضل", next: "التالي",
      pause: "إيقاف مؤقت", settings: "الإعدادات", exitHome: "الخروج إلى البداية",
      undo: "التراجع عن آخر إسقاط", hammer: "المطرقة", bomb: "القنبلة", swap: "التبديل",
      shake: "الهز", shrink: "التصغير",
      gameOver: "انتهت اللعبة!", newRecord: "🏆 رقم قياسي جديد!", playAgain: "العب مرة أخرى",
      share: "📤 شارك النتيجة", resume: "▶ تابع", restart: "↺ من البداية",
      play: "▶ العب", daily: "📅 تحدي اليوم", missions: "🎯 المهام",
      album: "📖 الألبوم", albumTitle: "📖 ألبوم المجموعات", done: "حسنًا ✓",
      stages: "🗺️ المراحل", startPlay: "▶ ابدأ اللعب", back: "رجوع",
      dailyTitle: "📅 تحدي اليوم", startChallenge: "▶ ابدأ التحدي",
      dailyIntro: "إذا نجحت فستحصل على أداة هدية 🎁<br>وإذا انتهت مرات الإسقاط قبل بلوغ الهدف، فيمكنك المحاولة مرة أخرى.",
      missionsTitle: "🎯 المهام والإنجازات",
      confirmTitle: "🏠 هل تخرج من الجولة؟",
      confirmText: "سيُحفظ تقدمك، ويمكنك متابعة هذه الجولة لاحقًا من شاشة البداية.",
      keepPlaying: "لا، تابع اللعب", yesExit: "نعم، اخرج",
      sfx: "🔊 المؤثرات الصوتية", music: "🎵 الموسيقى", tilt: "📱 الحركة بالميل",
      tiltEnable: "تفعيل حساس الميل في المتصفح", vibrate: "📳 الاهتزاز",
      language: "🌐 اللغة", evolution: "سلسلة التطور",
      credit: "الموسيقى: \"Monkeys Spinning Monkeys\" — Kevin MacLeod (incompetech.com)<br>مرخصة بموجب CC BY 4.0",
      dropsLeft: function (n) { return "🎯 المتبقي " + fmtNum(n) + " إسقاطة"; },
      newTool: "أداة جديدة! ", missionDone: "🎯 أُنجزت مهمة!",
      missionReward: " — المكافأة: أداة مساعدة 🛠️",
      combo: function (n) { return "مجموعة متتالية ×" + fmtNum(n) + "!"; },
      reachedBiggest: "وصلت إلى الأكبر! 🎉", bonus: "مكافأة",
      hammerHint: "🔨 انقر عنصرًا لتحطيمه", bombHint: "💣 انقر المكان الذي تريد إخلاءه",
      tiltOn: "حساس الميل يعمل ✓ انقر مرة أخرى للمعايرة على طريقة إمساكك",
      tiltNative: "يعمل الميل من التطبيق نفسه ✓",
      tiltDenied: "رفض المتصفح إذن الحساس ✕",
      tiltBlocked: "يمنع المتصفح حساس الحركة ✕",
      tiltUnavailable: "الحساس غير متاح هنا ✕",
      startSub: function (name, icon) { return "أسقط العناصر وادمج المتشابه منها حتى تصل إلى " + name + " " + icon + "، وأمِل الهاتف لدفعها دفعة بسيطة!"; },
      bestScore: function (n) { return "🏆 أفضل نتيجة: " + fmtNum(n); },
      biggestMade: function (n) { return "🏆 أكبر شكل صنعته: " + fmtNum(n) + " مرة"; },
      bestCombo: function (n) { return "🔥 أكبر مجموعة متتالية: ×" + fmtNum(n); },
      gamesPlayed: function (n) { return "🎮 الجولات التي لعبتها: " + fmtNum(n); },
      lastRuns: "📜 جولاتك الأخيرة:<br>",
      points: function (n) { return fmtNum(n) + " نقطة"; },
      continueRun: function (n) { return "⏩ تابع الجولة (" + fmtNum(n) + " نقطة)"; },
      dailyGoalToday: function (s) { return "🎯 هدف اليوم: " + s; },
      dailyBestToday: function (n) { return "أفضل نتيجة لك في تحدي اليوم: " + fmtNum(n); },
      dailyNotPlayed: "لم تلعب تحدي اليوم بعد، هذه محاولتك الأولى!",
      goalText: function (icon, name, stage, drops) { return "صِل إلى " + icon + " " + name + " في مرحلة " + stage + " قبل انتهاء " + fmtNum(drops) + " إسقاطة!"; },
      wonChallenge: "فزت بالتحدي! 🏆", outOfDrops: "انتهت مرات الإسقاط! 😅",
      wonText: function (left, score) { return "أحسنت! أكملت التحدي ويتبقى " + fmtNum(left) + " إسقاطة، وحصلت على أداة هدية 🎁 نقاطك " + fmtNum(score); },
      lostText: function (score) { return "لم تصل إلى الهدف هذه المرة، نقاطك " + fmtNum(score) + ". حاول مرة أخرى، فالتحدي ما يزال متاحًا اليوم!"; },
      tryAgain: "حاول مرة أخرى 🔁",
      overText: function (score, best, icon, name) { return "نقاطك " + fmtNum(score) + " وأفضل نتيجة " + fmtNum(best) + " — أكبر ما وصلت إليه: " + icon + " " + name; },
      droppedTimes: function (n) { return "أسقطتها " + fmtNum(n) + " مرة"; },
      madeTimes: function (n) { return "صنعتها " + fmtNum(n) + " مرة"; },
      notReachedYet: "لم تصل إليها بعد", reachedBefore: "وصلت إليها سابقًا",
      albumNote: "يبدأ العدّ لكل مرحلة من هذه النسخة",
      stage: function (n, name, icon) { return "المرحلة " + fmtNum(n) + ": " + name + " " + icon; },
      lockedStatus: function (icon, name) { return "🔒 صِل إلى " + icon + " " + name + " في المرحلة السابقة"; },
      completedGoal: function (icon, name) { return "أكملتها ✓ الهدف: " + icon + " " + name; },
      goalStatus: function (icon, name, reachedIcon) { return "الهدف: " + icon + " " + name + (reachedIcon ? " — وصلت إلى " + reachedIcon : ""); },
      selected: "✓ مختارة", choose: "اختر",
      shareDaily: "📅 تحدي اليوم", shareNormal: "جولة عادية",
      shareScore: function (n) { return "نتيجتي: " + fmtNum(n) + " نقطة"; },
      shareBiggest: function (icon, name) { return "أكبر ما وصلت إليه: " + icon + " " + name; },
      shareChallenge: "هل تستطيع تجاوزي؟ 😄", copied: "نُسخت ✓",
      missionTitles: ["🔥 حقّق مجموعة متتالية ×5", "⭐ صِل إلى شكل المستوى الثامن 3 مرات",
        "🏆 اصنع أكبر شكل في أي مرحلة", "⭐ تجاوز 1000 نقطة في جولة واحدة",
        "🎮 العب 10 جولات كاملة", "📅 أكمل تحديًا يوميًا"]
    },
    en: {
      title: "Hagora World", trial: "Trial", score: "Score", best: "Best", next: "Next",
      pause: "Pause", settings: "Settings", exitHome: "Exit to start",
      undo: "Undo last drop", hammer: "Hammer", bomb: "Bomb", swap: "Swap",
      shake: "Shake", shrink: "Shrink",
      gameOver: "Game over!", newRecord: "🏆 New record!", playAgain: "Play again",
      share: "📤 Share result", resume: "▶ Resume", restart: "↺ Restart",
      play: "▶ Play", daily: "📅 Daily challenge", missions: "🎯 Missions",
      album: "📖 Album", albumTitle: "📖 Collection album", done: "Done ✓",
      stages: "🗺️ Stages", startPlay: "▶ Start playing", back: "Back",
      dailyTitle: "📅 Daily challenge", startChallenge: "▶ Start challenge",
      dailyIntro: "Win to earn a bonus tool 🎁<br>If your drops run out before the goal, you can try again.",
      missionsTitle: "🎯 Missions & achievements",
      confirmTitle: "🏠 Leave this run?",
      confirmText: "Your progress will be saved, and you can continue this run later from the start screen.",
      keepPlaying: "No, keep playing", yesExit: "Yes, exit",
      sfx: "🔊 Sound effects", music: "🎵 Music", tilt: "📱 Tilt movement",
      tiltEnable: "Enable tilt sensor in browser", vibrate: "📳 Vibration",
      language: "🌐 Language", evolution: "Evolution chain",
      credit: "Music: \"Monkeys Spinning Monkeys\" — Kevin MacLeod (incompetech.com)<br>Licensed under CC BY 4.0",
      dropsLeft: function (n) { return "🎯 " + fmtNum(n) + " drops left"; },
      newTool: "New tool! ", missionDone: "🎯 Mission complete!",
      missionReward: " — Reward: a helper tool 🛠️",
      combo: function (n) { return "Combo ×" + fmtNum(n) + "!"; },
      reachedBiggest: "You reached the biggest! 🎉", bonus: "bonus",
      hammerHint: "🔨 Tap an item to break it", bombHint: "💣 Tap the spot to clear",
      tiltOn: "Tilt sensor is on ✓ Tap again to recalibrate to your grip",
      tiltNative: "Tilt works from the app itself ✓",
      tiltDenied: "The browser denied sensor permission ✕",
      tiltBlocked: "The browser blocks the motion sensor ✕",
      tiltUnavailable: "Sensor not available here ✕",
      startSub: function (name, icon) { return "Drop items and merge matching ones until you reach the " + name + " " + icon + ", and tilt your phone to nudge them gently!"; },
      bestScore: function (n) { return "🏆 Best score: " + fmtNum(n); },
      biggestMade: function (n) { return "🏆 Biggest shape made: " + fmtNum(n) + (n === 1 ? " time" : " times"); },
      bestCombo: function (n) { return "🔥 Best combo: ×" + fmtNum(n); },
      gamesPlayed: function (n) { return "🎮 Games played: " + fmtNum(n); },
      lastRuns: "📜 Your recent runs:<br>",
      points: function (n) { return fmtNum(n) + " pts"; },
      continueRun: function (n) { return "⏩ Continue run (" + fmtNum(n) + " pts)"; },
      dailyGoalToday: function (s) { return "🎯 Today's goal: " + s; },
      dailyBestToday: function (n) { return "Your best in today's challenge: " + fmtNum(n); },
      dailyNotPlayed: "You haven't played today's challenge yet — this is your first try!",
      goalText: function (icon, name, stage, drops) { return "Reach " + icon + " " + name + " in the " + stage + " stage within " + fmtNum(drops) + " drops!"; },
      wonChallenge: "You won the challenge! 🏆", outOfDrops: "Out of drops! 😅",
      wonText: function (left, score) { return "Well done! You completed the challenge with " + fmtNum(left) + " drops to spare and earned a bonus tool 🎁 Your score: " + fmtNum(score); },
      lostText: function (score) { return "You didn't reach the goal this time. Your score: " + fmtNum(score) + ". Try again — the challenge is still on today!"; },
      tryAgain: "Try again 🔁",
      overText: function (score, best, icon, name) { return "Your score: " + fmtNum(score) + " · Best: " + fmtNum(best) + " — Biggest reached: " + icon + " " + name; },
      droppedTimes: function (n) { return "Dropped " + fmtNum(n) + (n === 1 ? " time" : " times"); },
      madeTimes: function (n) { return "Made " + fmtNum(n) + (n === 1 ? " time" : " times"); },
      notReachedYet: "Not reached yet", reachedBefore: "Reached before",
      albumNote: "Per-stage counting starts from this version",
      stage: function (n, name, icon) { return "Stage " + fmtNum(n) + ": " + name + " " + icon; },
      lockedStatus: function (icon, name) { return "🔒 Reach " + icon + " " + name + " in the previous stage"; },
      completedGoal: function (icon, name) { return "Completed ✓ Goal: " + icon + " " + name; },
      goalStatus: function (icon, name, reachedIcon) { return "Goal: " + icon + " " + name + (reachedIcon ? " — reached " + reachedIcon : ""); },
      selected: "✓ Selected", choose: "Select",
      shareDaily: "📅 Daily challenge", shareNormal: "Normal run",
      shareScore: function (n) { return "My score: " + fmtNum(n) + " points"; },
      shareBiggest: function (icon, name) { return "Biggest I reached: " + icon + " " + name; },
      shareChallenge: "Can you beat me? 😄", copied: "Copied ✓",
      missionTitles: ["🔥 Make a ×5 combo", "⭐ Reach the level-8 shape 3 times",
        "🏆 Make the biggest shape in any stage", "⭐ Score over 1,000 points in one run",
        "🎮 Play 10 full games", "📅 Complete a daily challenge"]
    }
  };
  function t(key) { return STR[LANG][key]; }
  function fmtNum(n) {
    return (isFinite(n) ? Number(n) : 0).toLocaleString(LANG === "en" ? "en-US" : "ar-EG-u-nu-latn");
  }
  // Display names only; sprite/personality keys keep the original Arabic names.
  var SHAPE_AR = {
    "جمبري": "روبيان", "ندفة تلج": "ندفة ثلج", "رجل التلج": "رجل الثلج",
    "جبل تلج": "جبل ثلج", "بيت إسكيمو": "كوخ ثلجي", "بونبوني": "حلوى",
    "كوكيز": "بسكويت", "آيس كريم": "مثلجات", "كب كيك": "كعكة صغيرة",
    "بان كيك": "فطائر", "تورتة": "كعكة كبيرة", "كتكوت": "صوص"
  };
  var SHAPE_EN = {
    "كرز": "Cherry", "فراولة": "Strawberry", "عنب": "Grapes", "يوسفي": "Mandarin",
    "كاكا": "Persimmon", "تفاح": "Apple", "كمثرى": "Pear", "خوخ": "Peach",
    "أناناس": "Pineapple", "شمام": "Melon", "بطيخ": "Watermelon",
    "صدفة": "Shell", "جمبري": "Shrimp", "سلطعون": "Crab", "سمكة": "Fish",
    "سمكة منتفخة": "Pufferfish", "أخطبوط": "Octopus", "حبار": "Squid",
    "سلحفاة": "Turtle", "قرش": "Shark", "دولفين": "Dolphin", "حوت": "Whale",
    "تمرة": "Date", "عقرب": "Scorpion", "سحلية": "Lizard", "ثعبان": "Snake",
    "صبار صغير": "Small cactus", "نخلة": "Palm tree", "جمل": "Camel",
    "شمس": "Sun", "خيمة": "Tent", "واحة": "Oasis", "هرم": "Pyramid",
    "نجمة صغيرة": "Small star", "هلال": "Crescent moon", "قمر كامل": "Full moon",
    "رائد فضاء": "Astronaut", "طبق طائر": "UFO", "صاروخ": "Rocket",
    "كوكب صغير": "Small planet", "كوكب الأرض": "Earth", "زحل": "Saturn",
    "الشمس": "The Sun", "مجرة": "Galaxy",
    "ندفة تلج": "Snowflake", "بومة": "Owl", "بطريق": "Penguin", "فقمة": "Seal",
    "رنة": "Reindeer", "دب قطبي": "Polar bear", "رجل التلج": "Snowman",
    "بيت إسكيمو": "Igloo", "جبل تلج": "Iceberg", "بابا نويل": "Santa Claus",
    "زلاجة بابا نويل": "Santa's sleigh",
    "بونبوني": "Candy", "مصاصة": "Lollipop", "كوكيز": "Cookie",
    "آيس كريم": "Ice cream", "شوكولاتة": "Chocolate", "كب كيك": "Cupcake",
    "بان كيك": "Pancakes", "كيكة فراولة": "Strawberry cake",
    "كريم كراميل": "Crème caramel", "تورتة": "Cake", "تاج الحلويات": "Sweets crown",
    "عباد الشمس": "Sunflower", "بيضة": "Egg", "كتكوت": "Chick", "بطة": "Duck",
    "أرنب": "Rabbit", "ماعز": "Goat", "خروف": "Sheep", "حمار": "Donkey",
    "بقرة": "Cow", "حصان": "Horse", "جرار": "Tractor",
    "دودة": "Caterpillar", "فراشة": "Butterfly", "ضفدع": "Frog",
    "ببغاء": "Parrot", "قرد": "Monkey", "حمار وحشي": "Zebra",
    "زرافة": "Giraffe", "فرس النهر": "Hippopotamus", "فيل": "Elephant",
    "نمر": "Tiger", "أسد": "Lion"
  };
  function shapeName(name) {
    if (LANG === "en") return SHAPE_EN[name] || name;
    return SHAPE_AR[name] || name;
  }
  var STAGE_NAMES = {
    ar: { "": "الحديقة", "theme-sea": "البحر", "theme-desert": "الصحراء",
          "theme-night": "الليل والنجوم", "theme-snow": "الثلج",
          "theme-candy": "الحلويات", "theme-farm": "المزرعة", "theme-jungle": "الغابة" },
    en: { "": "Garden", "theme-sea": "Sea", "theme-desert": "Desert",
          "theme-night": "Night & Stars", "theme-snow": "Snow",
          "theme-candy": "Sweets", "theme-farm": "Farm", "theme-jungle": "Jungle" }
  };
  var STAGE_ICONS = { "": "🌳", "theme-sea": "🌊", "theme-desert": "🏜️",
    "theme-night": "🌙", "theme-snow": "❄️", "theme-candy": "🍬",
    "theme-farm": "🚜", "theme-jungle": "🦁" };
  function stageName(id) { return STAGE_NAMES[LANG][id] || id; }

  var TRIAL_ALL_UNLOCKED = false;
function localDateStr() {
  var d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function safeStoredJSON(key, fallback) {
  try {
    var v = JSON.parse(localStorage.getItem(key) || "null");
    return v === null ? fallback : v;
  } catch (e) { return fallback; }
}
function storeSet(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
function storeRemove(key) { try { localStorage.removeItem(key); } catch (e) {} }
var dailyMode = false, dailySeed = 0, dailyIndex = 0;
  var dailyGoalLevel = 8, dailyDropsLeft = 0, dailyStageId = "";
  function todaysChallenge() {
    var today = localDateStr();
    var seed = 0;
    for (var i = 0; i < today.length; i++) seed = (Math.imul(seed, 31) + today.charCodeAt(i)) >>> 0;
    var allStages = ["", "theme-sea", "theme-desert", "theme-night", "theme-snow", "theme-candy", "theme-farm", "theme-jungle"];
    // daily challenge only uses stages the player has actually unlocked
    var stages = [""];
    if (TRIAL_ALL_UNLOCKED) stages = allStages.slice();
    else if (typeof stats !== "undefined" && stats && stats.stageMax) {
      for (var si = 1; si < allStages.length; si++) {
        if ((stats.stageMax[allStages[si - 1]] || 0) >= 10) stages.push(allStages[si]);
        else break;
      }
    }
    var stageId = stages[seed % stages.length];
    var level = 7 + ((seed >> 3) % 3); // 7, 8 or 9
    var drops = 40 + level * 4; // 68..76 drops
    return { seed: seed, stageId: stageId, level: level, drops: drops };
  }
  function challengeGoalText(ch) {
    var set = THEME_SETS[ch.stageId];
    var item = set ? set[ch.level] : { name: FRUITS[ch.level].name, emoji: FRUITS[ch.level].icon };
    return t("goalText")(item.emoji, shapeName(item.name),
      stageName(ch.stageId) + " " + STAGE_ICONS[ch.stageId], ch.drops);
  }
function seededRoll() {
  // mulberry32 from (seed + index): same sequence for everyone today
  var t = (dailySeed + dailyIndex * 0x6D2B79F5) >>> 0;
  dailyIndex++;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function randomDropLevel() {
  var roll = Math.random();
  if (roll < 0.30) return 0;
  if (roll < 0.56) return 1;
  if (roll < 0.76) return 2;
  if (roll < 0.90) return 3;
  return 4;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { FRUITS: FRUITS, makeBall: makeBall, stepPhysics: stepPhysics, randomDropLevel: randomDropLevel, isDanger: isDanger, W: W, H: H, LINE_Y: LINE_Y };
}


  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var scoreEl = document.getElementById("score");
  var bestEl = document.getElementById("best");
  var nextEl = document.getElementById("next");
  var overlay = document.getElementById("overlay");
  var balls, score, best = +(localStorage.getItem("suika-best") || 0);
  if (!isFinite(best) || best < 0) best = 0;
  var currentTheme = localStorage.getItem("suika-theme") || "";
  var current, next, aimX, cooldown, over, dangerTimer, particles, popups, lastTime;
  var nowSec = 0;
  var combo = 0, lastMergeAt = -10, comboBanner = null, nextMilestone = 300;
  var playing = false, paused = false;
  var maxLevelReached = 0, bestAtRunStart = 0;
  // ---- lifetime stats + saved run (continue where you left off) -------
  var stats = { watermelons: 0, bestCombo: 0, games: 0, peachCount: 0, bestScoreRun: 0, dailyDone: 0, missionsClaimed: {}, fruitCounts: [], dropCounts: [], stageMax: {}, unlockedStages: [], album: {} };
  var savedStats = safeStoredJSON("suika-stats", null);
  if (savedStats && typeof savedStats === "object") Object.assign(stats, savedStats);
  ["watermelons", "bestCombo", "games", "peachCount", "bestScoreRun", "dailyDone"].forEach(function (k) {
    if (!isFinite(stats[k]) || stats[k] < 0) stats[k] = 0;
  });
  if (!stats.missionsClaimed || typeof stats.missionsClaimed !== "object" || Array.isArray(stats.missionsClaimed)) stats.missionsClaimed = {};
  if (!Array.isArray(stats.fruitCounts)) stats.fruitCounts = [];
  if (!Array.isArray(stats.dropCounts)) stats.dropCounts = [];
  if (!stats.stageMax || typeof stats.stageMax !== "object" || Array.isArray(stats.stageMax)) stats.stageMax = {};
  if (!Array.isArray(stats.unlockedStages)) stats.unlockedStages = [];
  if (!stats.album || typeof stats.album !== "object" || Array.isArray(stats.album)) stats.album = {};
  function albumFor(theme) {
    var key = theme || "garden";
    if (!stats.album[key] || typeof stats.album[key] !== "object") stats.album[key] = { drop: [], made: [] };
    if (!Array.isArray(stats.album[key].drop)) stats.album[key].drop = [];
    if (!Array.isArray(stats.album[key].made)) stats.album[key].made = [];
    return stats.album[key];
  }
  function saveStats() { storeSet("suika-stats", JSON.stringify(stats)); }
  var MISSIONS = [
    { id: "combo5", goal: 5, value: function () { return stats.bestCombo; } },
    { id: "peach3", goal: 3, value: function () { return stats.peachCount; } },
    { id: "watermelon1", goal: 1, value: function () { return stats.watermelons; } },
    { id: "score1000", goal: 1000, value: function () { return stats.bestScoreRun; } },
    { id: "games10", goal: 10, value: function () { return stats.games; } },
    { id: "daily1", goal: 1, value: function () { return stats.dailyDone; } }
  ];
  function checkMissions() {
    MISSIONS.forEach(function (m) {
      if (!stats.missionsClaimed[m.id] && m.value() >= m.goal) {
        stats.missionsClaimed[m.id] = true;
        saveStats();
        comboBanner = { text: t("missionDone"), bonus: 0, until: nowSec + 1.8, born: nowSec };
        yaaySound();
        if (playing && !over) earnTool();
        else {
          var bank = parseInt(localStorage.getItem("suika-toolbank") || "0", 10);
          if (!isFinite(bank) || bank < 0) bank = 0;
          storeSet("suika-toolbank", String(bank + 1));
        }
      }
    });
  }
  function renderMissions() {
    document.getElementById("missions-list").innerHTML = MISSIONS.map(function (m, mi) {
      var v = Math.min(m.value(), m.goal);
      var done = !!stats.missionsClaimed[m.id];
      return '<div class="mission' + (done ? " done" : "") + '">' +
        '<div class="m-title">' + t("missionTitles")[mi] + (done ? " ✓" : "") + "</div>" +
        '<div class="m-bar"><div class="m-fill" style="width:' + Math.round(v / m.goal * 100) + '%"></div></div>' +
        '<div class="m-prog"><span dir="ltr">' + fmtNum(v) + " / " + fmtNum(m.goal) + "</span>" + (done ? t("missionReward") : "") + "</div></div>";
    }).join("");
  }
  function saveRun() {
    if (!playing || over) return;
    if (!balls.length) { clearRun(); return; }
    storeSet("suika-run", JSON.stringify({
      score: score, current: current, next: next, maxLevel: maxLevelReached, tools: tools,
      theme: currentTheme, bestAtRunStart: bestAtRunStart, nextMilestone: nextMilestone,
      dangerTimer: dangerTimer, aimX: aimX,
      dailyMode: dailyMode, dailySeed: dailySeed, dailyIndex: dailyIndex,
      dailyGoalLevel: dailyGoalLevel, dailyDropsLeft: dailyDropsLeft, dailyStageId: dailyStageId,
      balls: balls.map(function (b) {
        return { level: b.level, x: Math.round(b.x), y: Math.round(b.y), r: Math.round(b.r),
                 vx: Math.round(b.vx), vy: Math.round(b.vy), age: Math.round(b.age * 10) / 10 };
      })
    }));
  }
  function clearRun() { storeRemove("suika-run"); }
  function loadRun() {
    var run = safeStoredJSON("suika-run", null);
    if (!run || typeof run !== "object" || !Array.isArray(run.balls)) return null;
    run.balls = run.balls.filter(function (sb) {
      return sb && isFinite(sb.level) && sb.level >= 0 && sb.level <= 10 && isFinite(sb.x) && isFinite(sb.y);
    });
    if (!isFinite(run.score) || run.score < 0) run.score = 0;
    if (!isFinite(run.current) || run.current < 0 || run.current > 4) run.current = 0;
    if (!isFinite(run.next) || run.next < 0 || run.next > 4) run.next = 0;
    return run;
  }
  // ---- score history (last 5 runs) -------------------------------------
  function loadHistory() {
    var h = safeStoredJSON("suika-history", []);
    if (!Array.isArray(h)) return [];
    return h.filter(function (e) {
      return e && isFinite(e.score) && isFinite(e.maxLevel) && e.maxLevel >= 0 && e.maxLevel <= 10;
    });
  }
  function recordHistory() {
    var h = loadHistory();
    h.unshift({ score: score, maxLevel: maxLevelReached, theme: currentTheme, date: new Date().toLocaleDateString("ar-EG") });
    storeSet("suika-history", JSON.stringify(h.slice(0, 5)));
  }
  function endChallenge(won) {
    if (over) return;
    over = true;
    stats.games++;
    if (score > stats.bestScoreRun) stats.bestScoreRun = score;
    if (won) {
      stats.dailyDone++;
      var bank = parseInt(localStorage.getItem("suika-toolbank") || "0", 10);
      if (!isFinite(bank) || bank < 0) bank = 0;
      storeSet("suika-toolbank", String(bank + 1));
      yaaySound(); vibrate([80, 50, 80, 50, 140]);
      for (var cp = 0; cp < 70; cp++) {
        var ang = Math.random() * Math.PI * 2, sp = 110 + Math.random() * 300;
        particles.push({ x: W / 2, y: 260, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 170, life: 1.4, color: ["#ffd43b", "#ff5d8f", "#4dabf7", "#51cf66"][cp % 4] });
      }
    } else {
      balls.forEach(function (b) { if ((b.y - b.r) < LINE_Y) b.dead = true; });
      gameOverSound(); vibrate([120, 60, 120]);
    }
    var today = localDateStr();
    var db = safeStoredJSON("suika-daily-best", null);
    var bestScore = db && db.date === today && isFinite(db.score) ? Math.max(db.score, score) : score;
    var everWon = won || !!(db && db.date === today && db.won);
    storeSet("suika-daily-best", JSON.stringify({ date: today, score: bestScore, won: everWon }));
    saveStats(); checkMissions(); recordHistory(); clearRun();
    document.querySelector("#overlay .big").textContent = won ? t("wonChallenge") : t("outOfDrops");
    document.getElementById("new-record").classList.add("hidden");
    document.getElementById("overlay-text").textContent = won
      ? t("wonText")(dailyDropsLeft, score) : t("lostText")(score);
    document.getElementById("again").textContent = won ? t("playAgain") : t("tryAgain");
    overlay.classList.add("show");
    applyMusic();
  }
  function scheduleDailyEnd(won, delay) {
    var seq = ++dailyEndSeq;
    (function wait(ms) {
      setTimeout(function () {
        if (seq !== dailyEndSeq || !dailyMode || over) return;
        if (paused) { wait(250); return; }
        endChallenge(won);
      }, ms);
    })(delay);
  }
  // ---- power-up tools ---------------------------------------------------
  var tools = { hammer: 0, bomb: 0, swap: 1, shake: 0, shrink: 0 };
  var toolMode = null; // "hammer" | "bomb" | null
  var undoSnapshot = null; // state before the last drop, for ↩️ undo
  var dailyEndSeq = 0; // cancels a pending daily win/lose after undo
  function refreshTools() {
    ["hammer", "bomb", "swap", "shake", "shrink"].forEach(function (name) {
      document.getElementById("count-" + name).textContent = tools[name];
      var btn = document.getElementById("tool-" + name);
      btn.classList.toggle("empty", tools[name] <= 0);
      btn.classList.toggle("active", toolMode === name);
    });
    document.getElementById("tool-undo").classList.toggle("empty", !undoSnapshot);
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
    // cheerful arpeggio + an actual little "yaaay!" voice
    [523, 659, 784, 1046].forEach(function (f, i) { xylo(f, 0.17, i * 0.08); });
    giggle(900, 0.3);
    if (soundOn && window.speechSynthesis) {
      try {
        var u = new SpeechSynthesisUtterance("yaaay!");
        u.pitch = 1.9; u.rate = 1.05; u.volume = 0.9;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch (e) { /* voice is a bonus, never break the game */ }
    }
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
  function expressionOf(b) {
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
