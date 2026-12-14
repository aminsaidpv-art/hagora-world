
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


  var TRIAL_ALL_UNLOCKED = false;
  // Trial and main must never share saved data when served from one origin:
  // every storage key goes through storeKey(), which namespaces the trial.
  function storeKey(key) { return TRIAL_ALL_UNLOCKED ? "trial:" + key : key; }
  function storeGet(key) { try { return localStorage.getItem(storeKey(key)); } catch (e) { return null; } }
  function storeSet(key, value) { try { localStorage.setItem(storeKey(key), value); } catch (e) {} }
  function storeRemove(key) { try { localStorage.removeItem(storeKey(key)); } catch (e) {} }
  function safeStoredJSON(key, fallback) {
    try {
      var v = JSON.parse(storeGet(key) || "null");
      return v === null ? fallback : v;
    } catch (e) { return fallback; }
  }
  // ---- language: Fusha Arabic (default) / English ----------------------
  var LANG = "ar";
  try {
    var _savedLang = JSON.parse(storeGet("suika-settings") || "null");
    if (_savedLang && _savedLang.lang === "en") LANG = "en";
  } catch (e) {}
  var STR = {
    ar: {
      title: "عالم هجورة", trial: "تجريبية", score: "النقاط", best: "الأفضل", next: "التالي",
      pause: "إيقاف مؤقت", settings: "الإعدادات", exitHome: "الخروج إلى البداية",
      hammer: "المطرقة", bomb: "القنبلة", swap: "التبديل",
      shake: "الهز", shrink: "التصغير",
      gameOver: "انتهت اللعبة!", newRecord: "🏆 رقم قياسي جديد!", playAgain: "العب مرة أخرى",
      share: "🔗 شارك النتيجة", resume: "▶ تابع", restart: "↺ من البداية",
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
      credit: "الموسيقى: <bdi dir=\"ltr\">\"Monkeys Spinning Monkeys\" — Kevin MacLeod (incompetech.com)</bdi><br>مرخصة بموجب CC BY 4.0<br>صوت البحر: <bdi dir=\"ltr\">«water plop» — junggle (Freesound)</bdi>، مرخص بموجب CC BY-NC",
      dropsLeft: function (n) { return "🎯 المتبقي " + fmtNum(n) + " إسقاطة"; },
      newTool: "أداة جديدة! ", missionDone: "🎯 أُنجزت مهمة!",
      missionReward: " — المكافأة: أداة مساعدة 🛠️",
      missionProg: function (v, g) { return "التقدم: " + fmtNum(v) + " من " + fmtNum(g); },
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
      albumNote: "يُحسب العدد لكل مرحلة على حدة",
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
      feedbackEmailInvalid: "يبدو أن البريد الإلكتروني غير صحيح؛ صحّحه أو اتركه فارغًا.",
      cloudTitle: "☁️ حفظ التقدم في السحابة",
      cloudBenefit: "سجّل الدخول لحفظ تقدمك واستعادته على أي جهاز، حتى لا يضيع إذا غيّرت الهاتف.",
      cloudSignIn: "تسجيل الدخول بحساب Google (للوالدين)",
      cloudSignedIn: "تم تسجيل الدخول",
      cloudAccount: "الحساب والمزامنة",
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
      hammer: "Hammer", bomb: "Bomb", swap: "Swap",
      shake: "Shake", shrink: "Shrink",
      gameOver: "Game over!", newRecord: "🏆 New record!", playAgain: "Play again",
      share: "🔗 Share result", resume: "▶ Resume", restart: "↺ Restart",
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
      credit: "Music: <bdi dir=\"ltr\">\"Monkeys Spinning Monkeys\" — Kevin MacLeod (incompetech.com)</bdi><br>Licensed under CC BY 4.0<br>Sea sound: <bdi dir=\"ltr\">“water plop” — junggle (Freesound)</bdi>, licensed under CC BY-NC",
      dropsLeft: function (n) { return "🎯 " + fmtNum(n) + " drops left"; },
      newTool: "New tool! ", missionDone: "🎯 Mission complete!",
      missionReward: " — Reward: a helper tool 🛠️",
      missionProg: function (v, g) { return "Progress: " + fmtNum(v) + " of " + fmtNum(g); },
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
      albumNote: "Counts are kept separately for each stage",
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
      feedbackEmailInvalid: "That email looks incorrect — fix it or leave it empty.",
      cloudTitle: "☁️ Cloud save",
      cloudBenefit: "Sign in to save your progress and restore it on any device, so it is not lost if you change phones.",
      cloudSignIn: "Sign in with Google (for parents)",
      cloudSignedIn: "Signed in",
      cloudAccount: "Account & sync",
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

function localDateStr() {
  var d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
var dailyMode = false, dailySeed = 0, dailyIndex = 0, dailyDateStr = "";
  var dailyGoalLevel = 8, dailyDropsLeft = 0, dailyStageId = "";
  var STAGE_IDS = ["", "theme-sea", "theme-desert", "theme-night", "theme-snow", "theme-candy", "theme-farm", "theme-jungle"];
  function dailySeedFor(dateStr) {
    var seed = 0, str = String(dateStr || "");
    for (var i = 0; i < str.length; i++) seed = (Math.imul(seed, 31) + str.charCodeAt(i)) >>> 0;
    return seed;
  }
  // Pure: same date + same unlocked-stage count => same challenge for everyone.
  function dailyChallengeFor(dateStr, unlockedCount) {
    var seed = dailySeedFor(dateStr);
    var count = Math.max(1, Math.min(STAGE_IDS.length, Math.floor(unlockedCount) || 1));
    var stageId = STAGE_IDS[seed % count];
    var level = 7 + ((seed >> 3) % 3); // 7, 8 or 9
    return { seed: seed, stageId: stageId, level: level, drops: 40 + level * 4, date: String(dateStr || "") };
  }
  function todaysChallenge() {
    var count = 1;
    if (TRIAL_ALL_UNLOCKED) count = STAGE_IDS.length;
    else if (typeof stats !== "undefined" && stats && stats.stageMax) {
      for (var si = 1; si < STAGE_IDS.length; si++) {
        if ((stats.stageMax[STAGE_IDS[si - 1]] || 0) >= 10) count++;
        else break;
      }
    }
    return dailyChallengeFor(localDateStr(), count);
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
function dropLevelForRoll(roll) {
  // drop weights levels 1-5: 34/28/20/12/6% (high levels rarer)
  if (!isFinite(roll)) roll = 0;
  if (roll < 0.34) return 0;
  if (roll < 0.62) return 1;
  if (roll < 0.82) return 2;
  if (roll < 0.94) return 3;
  return 4;
}
function seededDropLevel(seed, index) {
  var t = ((seed >>> 0) + Math.floor(index || 0) * 0x6D2B79F5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return dropLevelForRoll(((t ^ (t >>> 14)) >>> 0) / 4294967296);
}
function randomDropLevel() {
  // Daily challenge drops are seeded: every player/retry gets the same
  // sequence today. Normal runs stay random.
  if (dailyMode) return dropLevelForRoll(seededRoll());
  return dropLevelForRoll(Math.random());
}

  // ---- validation + cloud merge (pure; also unit-tested in Node) -------
  // Every value that comes back from localStorage or Firestore passes
  // through a sanitizer here: fractional levels, arbitrary themes, huge
  // radii/tools/scores or future timestamps must never crash the game or
  // win a merge just because a clock is wrong.
  var CLOUD_SCHEMA_VERSION = 2;
  var TOOL_NAMES = ["hammer", "bomb", "swap", "shake", "shrink"];
  var TOOL_CAP = 2;       // per tool, main build (trial: 99)
  var TOOL_BANK_CAP = 2;  // banked bonus tools, main build
  var MISSION_IDS = ["combo5", "peach3", "watermelon1", "score1000", "games10", "daily1"];
  function isPlainObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
  function clampInt(v, min, max, def) {
    v = Number(v);
    if (!isFinite(v)) return def || 0;
    return Math.max(min, Math.min(max, Math.floor(v)));
  }
  function clampNum(v, min, max, def) {
    v = Number(v);
    if (!isFinite(v)) return def || 0;
    return Math.max(min, Math.min(max, v));
  }
  // Timestamps from another device may be in the future (wrong clock):
  // clamp them to just ahead of now so they cannot win forever.
  function clampTs(v, nowMs) {
    v = Number(v);
    if (!isFinite(v) || v <= 0) return 0;
    var now = isFinite(nowMs) ? nowMs : Date.now();
    return Math.min(Math.floor(v), now + 5 * 60 * 1000);
  }
  function sanitizeThemeId(id) { return STAGE_IDS.indexOf(id) >= 0 ? id : ""; }
  function sanitizeSettingsData(v) {
    v = isPlainObj(v) ? v : {};
    return {
      sfx: v.sfx !== false, sfxVol: clampNum(v.sfxVol, 0, 1, 0.9),
      music: v.music !== false, musicVol: clampNum(v.musicVol, 0, 1, 0.45),
      tilt: v.tilt !== false, tiltSens: clampNum(v.tiltSens, 0.2, 2, 1),
      vibrate: v.vibrate !== false, lang: v.lang === "en" ? "en" : "ar"
    };
  }
  function sanitizeCountArr(v, len, cap) {
    var out = [];
    for (var i = 0; i < len; i++) out.push(clampInt(Array.isArray(v) ? v[i] : 0, 0, cap || 1000000, 0));
    return out;
  }
  function sanitizeAlbumData(v) {
    var out = {};
    if (!isPlainObj(v)) return out;
    STAGE_IDS.forEach(function (id) {
      var key = id || "garden";
      var entry = isPlainObj(v[key]) ? v[key] : (id === "" && isPlainObj(v[""]) ? v[""] : null);
      if (!entry) return;
      out[key] = { drop: sanitizeCountArr(entry.drop, 11), made: sanitizeCountArr(entry.made, 11) };
    });
    return out;
  }
  // Additive lifetime counters are tracked per device (stats._contrib):
  // merging sums each device's own contribution (max per device, so a
  // re-merge is idempotent) instead of max-ing totals and losing the
  // other device's progress, or summing totals and double-counting.
  var ADDITIVE_COUNTERS = ["watermelons", "games", "peachCount", "dailyDone"];
  function sanitizeContribBucket(v) {
    v = isPlainObj(v) ? v : {};
    var out = { fruitCounts: sanitizeCountArr(v.fruitCounts, 11),
                dropCounts: sanitizeCountArr(v.dropCounts, 11),
                album: sanitizeAlbumData(v.album) };
    ADDITIVE_COUNTERS.forEach(function (k) { out[k] = clampInt(v[k], 0, 1000000, 0); });
    return out;
  }
  function sanitizeContrib(v) {
    var out = {};
    if (!isPlainObj(v)) return out;
    Object.keys(v).slice(0, 24).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      out[String(k).slice(0, 64)] = sanitizeContribBucket(v[k]);
    });
    return out;
  }
  function contribBucketFromTotals(stats) {
    var bucket = { fruitCounts: sanitizeCountArr(stats.fruitCounts, 11),
                   dropCounts: sanitizeCountArr(stats.dropCounts, 11),
                   album: sanitizeAlbumData(stats.album) };
    ADDITIVE_COUNTERS.forEach(function (k) { bucket[k] = clampInt(stats[k], 0, 1000000, 0); });
    return bucket;
  }
  function contribDelta(bucket, base) {
    var out = sanitizeContribBucket(bucket);
    ADDITIVE_COUNTERS.forEach(function (k) { out[k] = Math.max(0, out[k] - clampInt(base[k], 0, 1000000, 0)); });
    ["fruitCounts", "dropCounts"].forEach(function (k) {
      var b = sanitizeCountArr(base[k], 11);
      out[k] = out[k].map(function (n, i) { return Math.max(0, n - b[i]); });
    });
    var baseAlbum = sanitizeAlbumData(base.album);
    Object.keys(out.album).forEach(function (theme) {
      var ba = baseAlbum[theme] || { drop: [], made: [] };
      ["drop", "made"].forEach(function (kind) {
        out.album[theme][kind] = out.album[theme][kind].map(function (n, i) {
          return Math.max(0, n - (ba[kind][i] || 0));
        });
      });
    });
    return out;
  }
  function contribTotals(contrib) {
    var totals = { fruitCounts: sanitizeCountArr(null, 11), dropCounts: sanitizeCountArr(null, 11), album: {} };
    ADDITIVE_COUNTERS.forEach(function (k) { totals[k] = 0; });
    Object.keys(contrib || {}).forEach(function (dev) {
      var b = contrib[dev];
      ADDITIVE_COUNTERS.forEach(function (k) { totals[k] = Math.min(1000000, totals[k] + b[k]); });
      ["fruitCounts", "dropCounts"].forEach(function (k) {
        for (var i = 0; i < 11; i++) totals[k][i] = Math.min(1000000, totals[k][i] + (b[k][i] || 0));
      });
      Object.keys(b.album || {}).forEach(function (theme) {
        if (!totals.album[theme]) totals.album[theme] = { drop: sanitizeCountArr(null, 11), made: sanitizeCountArr(null, 11) };
        ["drop", "made"].forEach(function (kind) {
          for (var i = 0; i < 11; i++) {
            totals.album[theme][kind][i] = Math.min(1000000, totals.album[theme][kind][i] + (b.album[theme][kind][i] || 0));
          }
        });
      });
    });
    return totals;
  }
  function mergeContribBuckets(a, b) {
    var out = sanitizeContribBucket(a);
    b = sanitizeContribBucket(b);
    ADDITIVE_COUNTERS.forEach(function (k) { out[k] = Math.max(out[k], b[k]); });
    ["fruitCounts", "dropCounts"].forEach(function (k) {
      out[k] = out[k].map(function (n, i) { return Math.max(n, b[k][i] || 0); });
    });
    Object.keys(b.album).forEach(function (theme) {
      if (!out.album[theme]) out.album[theme] = { drop: sanitizeCountArr(null, 11), made: sanitizeCountArr(null, 11) };
      ["drop", "made"].forEach(function (kind) {
        out.album[theme][kind] = out.album[theme][kind].map(function (n, i) {
          return Math.max(n, b.album[theme][kind][i] || 0);
        });
      });
    });
    return out;
  }
  function sanitizeStatsData(v) {
    v = isPlainObj(v) ? v : {};
    var out = {
      watermelons: clampInt(v.watermelons, 0, 1000000, 0),
      bestCombo: clampInt(v.bestCombo, 0, 999, 0),
      games: clampInt(v.games, 0, 1000000, 0),
      peachCount: clampInt(v.peachCount, 0, 1000000, 0),
      bestScoreRun: clampInt(v.bestScoreRun, 0, 10000000, 0),
      dailyDone: clampInt(v.dailyDone, 0, 1000000, 0),
      missionsClaimed: {},
      fruitCounts: sanitizeCountArr(v.fruitCounts, 11),
      dropCounts: sanitizeCountArr(v.dropCounts, 11),
      stageMax: {},
      unlockedStages: [],
      album: sanitizeAlbumData(v.album)
    };
    if (isPlainObj(v.missionsClaimed)) {
      MISSION_IDS.forEach(function (id) { if (v.missionsClaimed[id]) out.missionsClaimed[id] = true; });
    }
    if (isPlainObj(v.stageMax)) {
      STAGE_IDS.forEach(function (id) {
        var raw = v.stageMax[id];
        if (id === "" && raw === undefined) raw = v.stageMax.garden;
        if (raw !== undefined) out.stageMax[id] = clampInt(raw, 0, MAX_LEVEL, 0);
      });
    }
    if (Array.isArray(v.unlockedStages)) {
      out.unlockedStages = STAGE_IDS.filter(function (id) { return v.unlockedStages.indexOf(id) >= 0; });
    }
    var contrib = sanitizeContrib(v._contrib);
    if (Object.keys(contrib).length) out._contrib = contrib;
    var syncMeta = sanitizeSyncMeta(v._sync);
    if (syncMeta) out._sync = syncMeta;
    return out;
  }
  function sanitizeHistoryData(v, nowMs) {
    if (!Array.isArray(v)) return [];
    return v.filter(isPlainObj).map(function (e) {
      return {
        score: clampInt(e.score, 0, 10000000, 0),
        maxLevel: clampInt(e.maxLevel, 0, MAX_LEVEL, 0),
        theme: sanitizeThemeId(e.theme),
        date: typeof e.date === "string" ? e.date.slice(0, 32) : "",
        ts: clampTs(e.ts, nowMs)
      };
    }).slice(0, 5);
  }
  function sanitizeDailyBestData(v) {
    if (!isPlainObj(v) || typeof v.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v.date)) return null;
    return { date: v.date, score: clampInt(v.score, 0, 10000000, 0), won: !!v.won };
  }
  function sanitizeToolsData(v, cap) {
    v = isPlainObj(v) ? v : {};
    var out = {};
    TOOL_NAMES.forEach(function (n) { out[n] = clampInt(v[n], 0, cap || TOOL_CAP, 0); });
    return out;
  }
  // A saved run, or a deletion tombstone ({deleted:true}) so a run that
  // was finished/deleted on one device cannot resurrect from another.
  function sanitizeRunData(v, opts) {
    if (!isPlainObj(v)) return null;
    opts = opts || {};
    var savedAt = clampTs(v.savedAt, opts.nowMs);
    if (v.deleted) return { deleted: true, balls: [], savedAt: savedAt };
    if (!Array.isArray(v.balls)) return null;
    var balls = v.balls.filter(isPlainObj).slice(0, 160).map(function (sb) {
      var level = clampInt(sb.level, 0, MAX_LEVEL, 0);
      var r = clampNum(sb.r, 10, FRUITS[level].r, FRUITS[level].r);
      return {
        level: level,
        x: clampNum(sb.x, r, W - r, W / 2),
        y: clampNum(sb.y, 0, 1020, 58),
        r: r,
        vx: clampNum(sb.vx, -1100, 1100, 0),
        vy: clampNum(sb.vy, -900, 1300, 0),
        age: clampNum(sb.age, 0, 3600, 3)
      };
    });
    var dailyModeRun = !!v.dailyMode;
    return {
      score: clampInt(v.score, 0, 10000000, 0),
      current: clampInt(v.current, 0, 4, 0),
      next: clampInt(v.next, 0, 4, 0),
      maxLevel: clampInt(v.maxLevel, 0, MAX_LEVEL, 0),
      tools: sanitizeToolsData(v.tools, opts.toolCap),
      theme: sanitizeThemeId(v.theme),
      bestAtRunStart: clampInt(v.bestAtRunStart, 0, 10000000, 0),
      nextMilestone: clampInt(v.nextMilestone, 300, 10000000, 300),
      dangerTimer: clampNum(v.dangerTimer, 0, 1.5, 0),
      aimX: clampNum(v.aimX, 0, W, W / 2),
      savedAt: savedAt,
      dailyMode: dailyModeRun,
      dailySeed: clampInt(v.dailySeed, 0, 4294967295, 0),
      dailyIndex: clampInt(v.dailyIndex, 0, 10000, 0),
      dailyGoalLevel: clampInt(v.dailyGoalLevel, 1, MAX_LEVEL, 8),
      dailyDropsLeft: clampInt(v.dailyDropsLeft, 0, 1000, 0),
      dailyStageId: sanitizeThemeId(v.dailyStageId),
      dailyDate: dailyModeRun && typeof v.dailyDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(v.dailyDate) ? v.dailyDate : "",
      balls: balls
    };
  }
  function cloudClone(v) {
    if (v === undefined || v === null) return null;
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return null; }
  }
  function cloudNum(v) { return isFinite(v) && v > 0 ? +v : 0; }
  function cloudWarn(where, err) {
    try {
      console.warn("[hagora cloud] " + where,
        err && err.code ? err.code : "",
        err && err.message ? err.message : String(err || ""));
    } catch (e) {}
  }
  // Firestore rejects empty-string field names anywhere in a document.
  // Locally the garden stage id is "" (stats.stageMax[""]); before a
  // Firestore write it is encoded as "garden" and restored on read.
  // Any other empty key anywhere is encoded generically and restored.
  var CLOUD_EMPTY_KEY = "hagora-empty-key";
  function cloudEncodeEmptyKeys(v) {
    if (Array.isArray(v)) return v.map(cloudEncodeEmptyKeys);
    if (!isPlainObj(v)) return v;
    var out = {};
    Object.keys(v).forEach(function (k) {
      var key = k === "" ? CLOUD_EMPTY_KEY : k;
      var val = cloudEncodeEmptyKeys(v[k]);
      if (out[key] === undefined) out[key] = val;
      else if (isFinite(out[key]) && isFinite(val)) out[key] = Math.max(out[key], val);
    });
    return out;
  }
  function cloudDecodeEmptyKeys(v) {
    if (Array.isArray(v)) return v.map(cloudDecodeEmptyKeys);
    if (!isPlainObj(v)) return v;
    var out = {};
    Object.keys(v).forEach(function (k) {
      var key = k === CLOUD_EMPTY_KEY ? "" : k;
      var val = cloudDecodeEmptyKeys(v[k]);
      if (out[key] === undefined) out[key] = val;
      else if (isFinite(out[key]) && isFinite(val)) out[key] = Math.max(out[key], val);
    });
    return out;
  }
  function cloudMaxArr(a, b) {
    a = Array.isArray(a) ? a : []; b = Array.isArray(b) ? b : [];
    var out = [], n = Math.max(a.length, b.length);
    for (var i = 0; i < n; i++) out.push(Math.max(cloudNum(a[i]), cloudNum(b[i])));
    return out;
  }
  // Canonicalize one album ("" -> "garden"); max, not sum: this is a
  // single source being normalized, not two devices being merged.
  function cloudMergeAlbum(a, b) {
    var out = {};
    [a, b].forEach(function (src) {
      if (!isPlainObj(src)) return;
      Object.keys(src).forEach(function (rawTheme) {
        var theme = rawTheme === "" ? "garden" : rawTheme;
        if (theme !== "garden" && STAGE_IDS.indexOf(theme) < 0) return;
        var entry = src[rawTheme];
        if (!out[theme]) out[theme] = { drop: [], made: [] };
        if (isPlainObj(entry)) {
          out[theme].drop = cloudMaxArr(out[theme].drop, entry.drop).slice(0, 11);
          out[theme].made = cloudMaxArr(out[theme].made, entry.made).slice(0, 11);
        }
      });
    });
    return out;
  }
  // The published Firestore rules whitelist exactly these 11 top-level
  // keys. Sync metadata (rev/settingsUpdatedAt/themeUpdatedAt/deviceId)
  // therefore travels packed in stats._sync on the wire and is unpacked
  // back to top level on read, so merge/hash/rev logic is unchanged.
  var CLOUD_WIRE_KEYS = ["settings", "stats", "best", "dailyBest",
    "history", "theme", "toolbank", "run", "schemaVersion",
    "updatedAt", "lastDevice"];
  function sanitizeSyncMeta(v) {
    if (!isPlainObj(v)) return null;
    var out = {
      rev: clampInt(v.rev, 0, 1000000000, 0),
      settingsUpdatedAt: clampInt(v.settingsUpdatedAt, 0, 4102444800000, 0),
      themeUpdatedAt: clampInt(v.themeUpdatedAt, 0, 4102444800000, 0),
      deviceId: typeof v.deviceId === "string" ? v.deviceId.slice(0, 64) : ""
    };
    return out;
  }
  function cloudSanitize(data) {
    var out = cloudClone(data) || {};
    if (!isPlainObj(out.stats)) out.stats = {};
    var st = out.stats;
    // Pack sync metadata into stats._sync; an explicit top-level value
    // (even 0/"") wins over any stale packed copy, then strip every
    // non-whitelisted top-level key so the wire payload always fits
    // the published rules.
    var packed = isPlainObj(st._sync) ? st._sync : {};
    st._sync = sanitizeSyncMeta({
      rev: "rev" in out ? out.rev : packed.rev,
      settingsUpdatedAt: "settingsUpdatedAt" in out
        ? out.settingsUpdatedAt : packed.settingsUpdatedAt,
      themeUpdatedAt: "themeUpdatedAt" in out
        ? out.themeUpdatedAt : packed.themeUpdatedAt,
      deviceId: "deviceId" in out ? out.deviceId : packed.deviceId
    });
    Object.keys(out).forEach(function (k) {
      if (CLOUD_WIRE_KEYS.indexOf(k) < 0) delete out[k];
    });
    if (isPlainObj(st)) {
      if (isPlainObj(st.stageMax) && Object.prototype.hasOwnProperty.call(st.stageMax, "")) {
        st.stageMax.garden = Math.max(cloudNum(st.stageMax.garden), cloudNum(st.stageMax[""]));
        delete st.stageMax[""];
      }
      if (isPlainObj(st.album)) st.album = cloudMergeAlbum(st.album, {});
      if (isPlainObj(st._contrib)) {
        Object.keys(st._contrib).forEach(function (dev) {
          var bucket = st._contrib[dev];
          if (isPlainObj(bucket) && isPlainObj(bucket.album)) bucket.album = cloudMergeAlbum(bucket.album, {});
        });
      }
    }
    return cloudEncodeEmptyKeys(out);
  }
  function cloudRestore(data) {
    var out = cloudDecodeEmptyKeys(cloudClone(data) || {});
    var st = out.stats;
    // Unpack stats._sync to top level. A future top-level field (once
    // the corrected rules allowing it are published) wins over the
    // packed copy.
    if (isPlainObj(st) && isPlainObj(st._sync)) {
      var meta = sanitizeSyncMeta(st._sync);
      if (!("rev" in out)) out.rev = meta.rev;
      if (!("settingsUpdatedAt" in out)) {
        out.settingsUpdatedAt = meta.settingsUpdatedAt;
      }
      if (!("themeUpdatedAt" in out)) out.themeUpdatedAt = meta.themeUpdatedAt;
      if (!("deviceId" in out)) out.deviceId = meta.deviceId;
      delete st._sync;
    }
    if (isPlainObj(st)) {
      if (isPlainObj(st.stageMax) && Object.prototype.hasOwnProperty.call(st.stageMax, "garden")) {
        st.stageMax[""] = Math.max(cloudNum(st.stageMax[""]), cloudNum(st.stageMax.garden));
        delete st.stageMax.garden;
      }
      if (isPlainObj(st.album)) st.album = cloudMergeAlbum(st.album, {});
    }
    return out;
  }
  function cloudMergeStats(a, b, localDeviceId) {
    a = sanitizeStatsData(a);
    b = sanitizeStatsData(b);
    var out = {
      watermelons: 0, games: 0, peachCount: 0, dailyDone: 0,
      bestCombo: Math.max(a.bestCombo, b.bestCombo),
      bestScoreRun: Math.max(a.bestScoreRun, b.bestScoreRun),
      missionsClaimed: {}, fruitCounts: [], dropCounts: [],
      stageMax: {}, unlockedStages: [], album: {}
    };
    MISSION_IDS.forEach(function (id) {
      if (a.missionsClaimed[id] || b.missionsClaimed[id]) out.missionsClaimed[id] = true;
    });
    STAGE_IDS.forEach(function (id) {
      var m = Math.max(a.stageMax[id] || 0, b.stageMax[id] || 0);
      if (m > 0 || a.stageMax[id] !== undefined || b.stageMax[id] !== undefined) out.stageMax[id] = m;
    });
    out.unlockedStages = STAGE_IDS.filter(function (id) {
      return a.unlockedStages.indexOf(id) >= 0 || b.unlockedStages.indexOf(id) >= 0;
    });
    // Additive counters via per-device contributions. A side with no
    // contributions (legacy data) contributes only its excess over the
    // other side's totals, so shared history is never double-counted.
    var contrib = {};
    var aContrib = a._contrib || null, bContrib = b._contrib || null;
    if (aContrib) Object.keys(aContrib).forEach(function (dev) { contrib[dev] = aContrib[dev]; });
    if (bContrib) Object.keys(bContrib).forEach(function (dev) {
      contrib[dev] = contrib[dev] ? mergeContribBuckets(contrib[dev], bContrib[dev]) : bContrib[dev];
    });
    if (!aContrib) {
      var localKey = String(localDeviceId || "local").slice(0, 64);
      // Both sides legacy: local totals are the baseline and the cloud
      // side adds only its excess (per-counter max). One side legacy:
      // that side adds only its excess over the known totals.
      var localBucket = bContrib
        ? contribDelta(contribBucketFromTotals(a), b)
        : contribBucketFromTotals(a);
      contrib[localKey] = contrib[localKey]
        ? mergeContribBuckets(contrib[localKey], localBucket) : localBucket;
    }
    if (!bContrib && (b.games || b.watermelons || b.peachCount || b.dailyDone ||
        b.fruitCounts.some(function (n) { return n > 0; }))) {
      var legacyBucket = contribDelta(contribBucketFromTotals(b), a);
      contrib["legacy-cloud"] = contrib["legacy-cloud"]
        ? mergeContribBuckets(contrib["legacy-cloud"], legacyBucket) : legacyBucket;
    }
    var totals = contribTotals(contrib);
    ADDITIVE_COUNTERS.forEach(function (k) { out[k] = totals[k]; });
    out.fruitCounts = totals.fruitCounts;
    out.dropCounts = totals.dropCounts;
    out.album = totals.album;
    out._contrib = contrib;
    return out;
  }
  function cloudMergeDailyBest(a, b, nowMs) {
    a = sanitizeDailyBestData(a);
    b = sanitizeDailyBestData(b);
    // A daily-best dated in the future (wrong clock) must not win.
    var limit = new Date((isFinite(nowMs) ? nowMs : Date.now()) + 36 * 3600 * 1000);
    var limitStr = limit.getFullYear() + "-" + String(limit.getMonth() + 1).padStart(2, "0") +
      "-" + String(limit.getDate()).padStart(2, "0");
    if (a && a.date > limitStr) a = null;
    if (b && b.date > limitStr) b = null;
    if (!a) return b;
    if (!b) return a;
    if (a.date === b.date) {
      return { date: a.date, score: Math.max(a.score, b.score), won: !!(a.won || b.won) };
    }
    return a.date > b.date ? a : b;
  }
  function cloudMergeHistory(a, b, nowMs) {
    var seen = {}, out = [];
    [sanitizeHistoryData(a, nowMs), sanitizeHistoryData(b, nowMs)].forEach(function (src) {
      src.forEach(function (e) {
        var key = [e.score, e.maxLevel, e.theme, e.date, e.ts].join("|");
        if (seen[key]) return;
        seen[key] = true;
        out.push(e);
      });
    });
    out = out.map(function (e, i) { return { e: e, i: i }; })
      .sort(function (x, y) {
        var d = y.e.ts - x.e.ts;
        return d !== 0 ? d : x.i - y.i;
      })
      .map(function (x) { return x.e; });
    return out.slice(0, 5);
  }
  function cloudMergeRun(a, b, nowMs) {
    a = sanitizeRunData(a, { nowMs: nowMs });
    b = sanitizeRunData(b, { nowMs: nowMs });
    if (!a) return b;
    if (!b) return a;
    // Newer wins, including a deletion tombstone over an older live run
    // and a live run over an older tombstone. Ties keep this device's.
    return b.savedAt > a.savedAt ? b : a;
  }
  // Pure merge, exposed for tests: local = this device, cloud = Firestore doc.
  function hagoraMergeProgress(local, cloud, nowMs) {
    local = isPlainObj(local) ? local : {};
    cloud = cloudRestore(isPlainObj(cloud) ? cloud : {});
    var now = isFinite(nowMs) ? nowMs : Date.now();
    var localSettingsTs = clampTs(local.settingsUpdatedAt, now);
    var cloudSettingsTs = clampTs(cloud.settingsUpdatedAt, now);
    var localGames = clampInt(isPlainObj(local.stats) ? local.stats.games : 0, 0, 1000000, 0);
    // Legacy data has no timestamps: a fresh install (no games yet)
    // adopts the cloud settings/theme; an established device keeps its
    // own (including garden) until a newer timestamp says otherwise.
    var settingsFromCloud = cloudSettingsTs > localSettingsTs ||
      (cloudSettingsTs === localSettingsTs && localGames === 0 && isPlainObj(cloud.settings));
    var localThemeTs = clampTs(local.themeUpdatedAt, now);
    var cloudThemeTs = clampTs(cloud.themeUpdatedAt, now);
    var themeFromCloud = cloudThemeTs > localThemeTs ||
      (cloudThemeTs === localThemeTs && localGames === 0 && !!cloud.theme);
    return {
      schemaVersion: Math.max(CLOUD_SCHEMA_VERSION,
        clampInt(local.schemaVersion, 0, 99, 0), clampInt(cloud.schemaVersion, 0, 99, 0)),
      rev: Math.max(clampInt(local.rev, 0, 1000000000, 0), clampInt(cloud.rev, 0, 1000000000, 0)),
      settings: sanitizeSettingsData(settingsFromCloud ? cloud.settings : local.settings),
      settingsUpdatedAt: Math.max(localSettingsTs, cloudSettingsTs),
      stats: cloudMergeStats(local.stats, cloud.stats, local.deviceId),
      best: Math.max(clampInt(local.best, 0, 10000000, 0), clampInt(cloud.best, 0, 10000000, 0)),
      dailyBest: cloudMergeDailyBest(local.dailyBest, cloud.dailyBest, now),
      history: cloudMergeHistory(local.history, cloud.history, now),
      // Garden ("") is a real choice: the newer theme wins, ties stay local.
      theme: sanitizeThemeId(themeFromCloud ? cloud.theme : local.theme),
      themeUpdatedAt: Math.max(localThemeTs, cloudThemeTs),
      toolbank: clampInt(Math.max(cloudNum(local.toolbank), cloudNum(cloud.toolbank)), 0, TOOL_BANK_CAP, 0),
      run: cloudMergeRun(local.run, cloud.run, now),
      updatedAt: Math.max(clampTs(local.updatedAt, now), clampTs(cloud.updatedAt, now)),
      lastDevice: String(local.lastDevice || cloud.lastDevice || "").slice(0, 64),
      deviceId: String(local.deviceId || "").slice(0, 64)
    };
  }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    FRUITS: FRUITS, makeBall: makeBall, stepPhysics: stepPhysics,
    randomDropLevel: randomDropLevel, dropLevelForRoll: dropLevelForRoll,
    seededDropLevel: seededDropLevel, dailyChallengeFor: dailyChallengeFor,
    dailySeedFor: dailySeedFor, isDanger: isDanger, W: W, H: H, LINE_Y: LINE_Y,
    STAGE_IDS: STAGE_IDS, TOOL_CAP: TOOL_CAP, TOOL_BANK_CAP: TOOL_BANK_CAP,
    sanitizeStatsData: sanitizeStatsData, sanitizeRunData: sanitizeRunData,
    sanitizeHistoryData: sanitizeHistoryData, sanitizeSettingsData: sanitizeSettingsData,
    sanitizeDailyBestData: sanitizeDailyBestData, sanitizeToolsData: sanitizeToolsData,
    hagoraMergeProgress: hagoraMergeProgress, cloudSanitize: cloudSanitize,
    cloudRestore: cloudRestore, cloudMergeStats: cloudMergeStats,
    cloudMergeRun: cloudMergeRun, clampTs: clampTs
  };
}


  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var scoreEl = document.getElementById("score");
  var bestEl = document.getElementById("best");
  var nextEl = document.getElementById("next");
  var overlay = document.getElementById("overlay");
  var balls, score, best = clampInt(+(storeGet("suika-best") || 0), 0, 10000000, 0);
  var currentTheme = sanitizeThemeId(storeGet("suika-theme") || "");
  var settingsUpdatedAt = clampTs(+(storeGet("hagora-settings-updated-at") || 0));
  var themeUpdatedAt = clampTs(+(storeGet("hagora-theme-updated-at") || 0));
  var current, next, aimX, cooldown, over, dangerTimer, particles, popups, lastTime;
  var nowSec = 0;
  var combo = 0, lastMergeAt = -10, comboBanner = null, nextMilestone = 300;
  var playing = false, paused = false;
  var maxLevelReached = 0, bestAtRunStart = 0;
  var dailyEndSeq = 0;        // cancels a pending daily win/lose
  var dailyEndPending = null; // "win" | "lose" | null (win beats lose)
  var dailyGoalReached = false;
  var lastEndState = null;    // for re-rendering the end overlay on language switch
  // ---- lifetime stats + saved run (continue where you left off) -------
  var stats = sanitizeStatsData(safeStoredJSON("suika-stats", null));
  function albumFor(theme) {
    var key = theme || "garden";
    if (!isPlainObj(stats.album[key])) stats.album[key] = { drop: [], made: [] };
    ["drop", "made"].forEach(function (kind) {
      if (!Array.isArray(stats.album[key][kind])) stats.album[key][kind] = [];
      for (var i = 0; i < 11; i++) {
        if (!isFinite(stats.album[key][kind][i]) || stats.album[key][kind][i] < 0) stats.album[key][kind][i] = 0;
      }
    });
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
  function toolCap() { return TRIAL_ALL_UNLOCKED ? 99 : TOOL_CAP; }
  function toolBankCap() { return TRIAL_ALL_UNLOCKED ? 99 : TOOL_BANK_CAP; }
  function getToolBank() { return clampInt(parseInt(storeGet("suika-toolbank") || "0", 10), 0, toolBankCap(), 0); }
  function setToolBank(n) { storeSet("suika-toolbank", String(clampInt(n, 0, toolBankCap(), 0))); }
  // Banked tools are capped too: no farming an unlimited stockpile.
  function addToolBank(n) {
    var before = getToolBank();
    setToolBank(before + n);
    return getToolBank() - before;
  }
  function checkMissions() {
    MISSIONS.forEach(function (m) {
      if (!stats.missionsClaimed[m.id] && m.value() >= m.goal) {
        stats.missionsClaimed[m.id] = true;
        saveStats();
        comboBanner = { text: t("missionDone"), bonus: 0, until: nowSec + 1.8, born: nowSec };
        yaaySound();
        if (playing && !over) earnTool();
        else addToolBank(1);
      }
    });
  }
