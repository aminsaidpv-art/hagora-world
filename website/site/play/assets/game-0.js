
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
      feedbackTile: "💬 ملاحظاتك — شاركنا رأيك في اللعبة",
      feedbackTitle: "💬 ملاحظاتك تهمنا",
      feedbackIntro: "اكتب اقتراحك أو المشكلة التي وجدتها، وسنقرأ كل ملاحظة تصلنا.",
      feedbackIdea: "💡 اقتراح", feedbackBug: "🐞 مشكلة", feedbackOther: "💬 أخرى",
      feedbackPlaceholder: "اكتب ملاحظتك هنا…",
      feedbackEmailPlaceholder: "بريدك للرد عليك (اختياري)",
      feedbackPrivacy: "لا نطلب اسمك. إذا كتبت بريدك فسنستخدمه للرد على ملاحظتك فقط.",
      feedbackSend: "إرسال الملاحظة", feedbackSending: "جارٍ الإرسال…",
      feedbackSent: "وصلتنا ملاحظتك، شكرًا لك! 🎉",
      feedbackUnavailable: "الإرسال غير متاح بعد، لكن ملاحظتك محفوظة هنا ولن تضيع.",
      feedbackError: "تعذّر الإرسال الآن. ملاحظتك محفوظة هنا، حاول مرة أخرى لاحقًا.",
      feedbackEmpty: "اكتب ملاحظتك أولًا.",
      cloudTitle: "☁️ حفظ التقدم في السحابة",
      cloudBenefit: "سجّل الدخول لحفظ تقدمك واستعادته على أي جهاز، حتى لا يضيع إذا غيّرت الهاتف.",
      cloudSignIn: "تسجيل الدخول بحساب Google (للوالدين)",
      cloudSignedIn: "تم تسجيل الدخول",
      cloudSignOut: "تسجيل الخروج",
      cloudDelete: "حذف الحساب والبيانات",
      cloudDeleteConfirm: "هل تريد حذف حسابك وبياناتك المحفوظة في السحابة نهائيًا؟ سيبقى تقدمك على هذا الجهاز.",
      cloudComingSoon: "حفظ التقدم في السحابة قادم قريبًا، ويمكنك اللعب الآن كضيف دون أي مشكلة.",
      cloudSyncing: "جارٍ المزامنة…",
      cloudSynced: function (time) { return "تمت المزامنة ✓ " + time; },
      cloudLastSync: function (when) { return "آخر مزامنة: " + when; },
      cloudOffline: "لا يوجد اتصال بالإنترنت الآن؛ سيُحفظ تقدمك ويُزامَن عند عودة الاتصال.",
      cloudError: "تعذّرت المزامنة الآن، لكن تقدمك محفوظ على هذا الجهاز وسنحاول مرة أخرى.",
      cloudSignInError: "تعذّر تسجيل الدخول الآن، حاول مرة أخرى لاحقًا. يمكنك اللعب كضيف.",
      cloudCancelled: "أُلغي تسجيل الدخول، ويمكنك اللعب كضيف.",
      cloudDeleted: "حُذف حسابك وبياناتك من السحابة، وتقدمك على هذا الجهاز كما هو.",
      cloudReauth: "لحمايتك، سجّل الخروج ثم سجّل الدخول مرة أخرى، وبعدها احذف الحساب مباشرة.",
      evolutionStage: function (icon, name) { return icon + " مرحلة " + name; },
      stagesSub: "اختر مرحلة، ثم اضغط «ابدأ اللعب» — تُفتح المراحل بالترتيب",
      startStageNamed: function (name) { return "▶ ابدأ اللعب: " + name; },
      biggestShort: "أكبر شكل صنعته", comboShort: "أكبر مجموعة", gamesShort: "عدد الجولات",
      timesShort: function (n) { return fmtNum(n) + " مرة"; },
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
      feedbackTile: "💬 Your feedback — tell us what you think",
      feedbackTitle: "💬 We value your feedback",
      feedbackIntro: "Write your idea or the problem you found — we read every message.",
      feedbackIdea: "💡 Idea", feedbackBug: "🐞 Problem", feedbackOther: "💬 Other",
      feedbackPlaceholder: "Write your feedback here…",
      feedbackEmailPlaceholder: "Your email for a reply (optional)",
      feedbackPrivacy: "We do not ask for your name. If you add your email, we will use it only to reply to your feedback.",
      feedbackSend: "Send feedback", feedbackSending: "Sending…",
      feedbackSent: "Your feedback reached us — thank you! 🎉",
      feedbackUnavailable: "Sending is not available yet, but your message is saved here and will not be lost.",
      feedbackError: "Could not send right now. Your message is saved here — please try again later.",
      feedbackEmpty: "Please write your feedback first.",
      cloudTitle: "☁️ Cloud save",
      cloudBenefit: "Sign in to save your progress and restore it on any device, so it is not lost if you change phones.",
      cloudSignIn: "Sign in with Google (for parents)",
      cloudSignedIn: "Signed in",
      cloudSignOut: "Sign out",
      cloudDelete: "Delete account & data",
      cloudDeleteConfirm: "Delete your account and cloud-saved data permanently? Your progress on this device will stay.",
      cloudComingSoon: "Cloud save is coming soon — you can keep playing as a guest.",
      cloudSyncing: "Syncing…",
      cloudSynced: function (time) { return "Synced ✓ " + time; },
      cloudLastSync: function (when) { return "Last synced: " + when; },
      cloudOffline: "No internet connection right now; your progress is saved and will sync when you are back online.",
      cloudError: "Sync did not work just now, but your progress is saved on this device and we will try again.",
      cloudSignInError: "Sign-in did not work just now; please try again later. You can play as a guest.",
      cloudCancelled: "Sign-in was cancelled; you can play as a guest.",
      cloudDeleted: "Your account and cloud data were deleted; progress on this device is unchanged.",
      cloudReauth: "For your safety, sign out and sign in again, then delete the account right away.",
      evolutionStage: function (icon, name) { return icon + " " + name + " stage"; },
      stagesSub: "Choose a stage, then tap Start playing — stages unlock in order",
      startStageNamed: function (name) { return "▶ Start playing: " + name; },
      biggestShort: "Biggest shape made", comboShort: "Best combo", gamesShort: "Games played",
      timesShort: function (n) { return fmtNum(n) + (n === 1 ? " time" : " times"); },
      missionTitles: ["🔥 Reach a ×5 combo", "⭐ Reach the level-8 shape 3 times",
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
  // drop weights levels 1-5: 34/28/20/12/6% (high levels rarer)
  var roll = Math.random();
  if (roll < 0.34) return 0;
  if (roll < 0.62) return 1;
  if (roll < 0.82) return 2;
  if (roll < 0.94) return 3;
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
      dangerTimer: dangerTimer, aimX: aimX, savedAt: Date.now(),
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
    h.unshift({ score: score, maxLevel: maxLevelReached, theme: currentTheme, date: new Date().toLocaleDateString("ar-EG"), ts: Date.now() });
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
  var HUD_ICONS = {
    home: "data:image/webp;base64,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",
    settings: "data:image/webp;base64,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",
    pause: "data:image/webp;base64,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",
    undo: "data:image/webp;base64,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",
    shrink: "data:image/webp;base64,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",
    shake: "data:image/webp;base64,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",
    swap: "data:image/webp;base64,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",
    bomb: "data:image/webp;base64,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",
    hammer: "data:image/webp;base64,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"
  };
