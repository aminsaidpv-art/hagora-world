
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
      shopTile: "🛒 المتجر", statsTile: "📊 إحصائياتي",
      shopTitle: "🛒 متجر المساعدات",
      shopSub: "اشترِ الأدوات بعملات تكسبها من اللعب فقط. لا مال حقيقي ولا إعلانات، واللعبة مجانية بالكامل.",
      coinsBalance: function (n) { return "🪙 عملاتك: " + fmtNum(n); },
      ownedTools: function (n) { return "عندك: " + fmtNum(n); },
      buyOne: "اشترِ واحدة", buyBundle: "اشترِ 3",
      confirmBuy: function (name, qty, price, after) {
        return "هل تشتري " + fmtNum(qty) + " × " + name + "؟ ستدفع " + fmtNum(price) +
          " عملة، وسيبقى معك " + fmtNum(after) + " عملة."; },
      confirmYes: "نعم، اشترِ ✓", cancelBuy: "إلغاء",
      insufficient: function (need, have) {
        return "عملاتك لا تكفي بعد: تحتاج " + fmtNum(need) + " ومعك " + fmtNum(have) +
          ". العب واكسب المزيد! 💪"; },
      howEarnTitle: "كيف تكسب العملات؟ 🪙",
      howEarn: "• أنهِ جولة: عملة عن كل 100 نقطة (حتى 30 عملة).<br>" +
        "• صِل إلى شكل جديد كبير لأول مرة في مرحلة: من 10 إلى 20 عملة.<br>" +
        "• مجموعة متتالية ×3 أو ×5 أو ×8: 2 أو 3 أو 5 عملات.<br>" +
        "• اصنع أكبر شكل: 15 عملة. أكمل مهمة: 40 عملة.<br>" +
        "• افز بتحدي اليوم: 50 عملة (مرة واحدة في اليوم).",
      shopFull: "عندك الكثير من هذه الأداة الآن، والحد الأقصى 9.",
      trialShopNote: "في النسخة التجريبية الأدوات كاملة دائمًا، فلا حاجة إلى الشراء.",
      bought: function (name, qty) { return "أحسنت! حصلت على " + fmtNum(qty) + " × " + name + " 🎉"; },
      toolDescHammer: "حطّم عنصرًا واحدًا تختاره.",
      toolDescBomb: "أخلِ مكانًا حول النقطة التي تنقرها.",
      toolDescSwap: "بدّل الشكل الحالي بالشكل التالي.",
      toolDescShake: "هُزّ العناصر كلها لتصنع مكانًا.",
      toolDescShrink: "صغّر العناصر كلها قليلًا.",
      statsTitle: "📊 إحصائياتي",
      stageBest: function (n) { return "🏆 أفضل نتيجة: " + fmtNum(n); },
      stageRuns: function (n) { return "🎮 الجولات: " + fmtNum(n); },
      albumProgress: function (n) { return "📖 الألبوم: " + fmtNum(n) + " من 11"; },
      biggestReached: function (name) { return "أكبر شكل: " + name; },
      stageNotPlayed: "لم تلعب هذه المرحلة بعد",
      stageLocked: "🔒 مقفلة — أكمل المرحلة السابقة لفتحها",
      stageUnlocked: "مفتوحة ✓",
      statsNote: "تُحسب أفضل نتيجة وعدد الجولات لكل مرحلة من هذا الإصدار فصاعدًا، أما الألبوم وأكبر شكل فيشملان تقدمك السابق كله.",
      coinsEarned: function (n) { return "🪙 كسبت " + fmtNum(n) + " عملة في هذه الجولة"; },
      shareSaved: "حُفظت الصورة ✓",
      shareScoreLabel: "النقاط", shareBestLabel: "أفضل نتيجة",
      shareBiggestLabel: "أكبر شكل وصلت إليه", shareStageLabel: "المرحلة",
      shareComboLabel: "أكبر مجموعة متتالية", sharePlayAt: "العب مجانًا على",
      timesShort: function (n) { return fmtNum(n) + " مرة"; },
      lbTile: "🏆 لوحة الصدارة", feedbackTileShort: "💬 ملاحظاتك",
      lbTitle: "🏆 لوحة الصدارة",
      lbSub: "أفضل النتائج من لاعبي عالم هجورة. الظهور في اللوحة اختياري تمامًا، ويمكنك المغادرة في أي وقت.",
      lbOverall: "🏆 الأفضل عمومًا",
      lbLoading: "جارٍ تحميل لوحة الصدارة… ⏳",
      lbEmpty: "لا يوجد لاعبون هنا بعد. كن أول من يظهر في اللوحة! 🌟",
      lbOffline: "لا يوجد اتصال بالإنترنت الآن، فلا يمكن تحميل لوحة الصدارة. تقدمك محفوظ ويمكنك اللعب كالمعتاد.",
      lbUnavailable: "لوحة الصدارة غير متاحة الآن، حاول مرة أخرى لاحقًا. يمكنك اللعب كالمعتاد.",
      lbYou: "أنت", lbPlayer: "لاعب",
      lbYourRank: function (n) { return "ترتيبك: " + fmtNum(n) + " 🏆"; },
      lbBiggestLevel: function (n) { return "أكبر شكل: مستوى " + fmtNum(n); },
      lbJoinTitle: "هل تظهر في لوحة الصدارة؟",
      lbJoinText: "سيظهر اسمك وصورتك من حساب Google وأفضل نتيجتك للاعبين الآخرين. لن يظهر بريدك الإلكتروني أبدًا، ويمكنك المغادرة وحذف اسمك في أي وقت من الإعدادات أو من هذه الصفحة.",
      lbJoin: "نعم، أظهرني ✓", lbNotNow: "ليس الآن",
      lbLeave: "مغادرة اللوحة", lbJoinedNote: "أنت ظاهر في لوحة الصدارة ✓",
      lbGuestNote: "يمكنك مشاهدة اللوحة كضيف. سجّل الدخول من شاشة البداية أو الإعدادات إذا أردت الظهور فيها.",
      lbSetting: "🏆 الظهور في لوحة الصدارة",
      runConflictTitle: "☁️ جولة من جهاز آخر",
      runConflictText: "وجدنا جولة محفوظة أحدث من جهاز آخر، وعندك أيضًا جولة على هذا الجهاز. اختر الجولة التي تريد متابعتها؛ لن تُحذف الأخرى حتى تختار.",
      runConflictCloud: function (score, stage) { return "☁️ جولة الجهاز الآخر<br>النقاط: " + fmtNum(score) + " · مرحلة " + stage; },
      runConflictLocal: function (score, stage) { return "📱 جولة هذا الجهاز<br>النقاط: " + fmtNum(score) + " · مرحلة " + stage; },
      runConflictUseCloud: "تابع جولة الجهاز الآخر",
      runConflictKeepLocal: "احتفظ بجولة هذا الجهاز",

      friendTile: "🤝 تحدي صديق",
      friendTitle: "🤝 تحدي صديق",
      friendSub: "العب جولة بالأشكال نفسها وبالترتيب نفسه، ثم أرسل التحدي إلى صديق ليحاول تجاوز نقاطك. لا تؤثر جولات التحدي في تقدمك أو عملاتك أو فتح المراحل، وجولتك العادية تبقى محفوظة كما هي.",
      friendCreateTitle: "أنشئ تحديًا جديدًا",
      friendPlaySet: "▶ العب وحدّد الهدف بنقاطك",
      friendPresetLabel: "أو أرسل تحديًا جاهزًا بهدف تختاره:",
      friendShareReady: "📤 أرسل التحدي الجاهز",
      friendPasteTitle: "عندك رمز تحدي من صديق؟",
      friendPastePlaceholder: "الصق الرمز أو الرابط هنا",
      friendPasteBtn: "افتح",
      friendInvalid: "هذا الرمز أو الرابط غير صحيح، تأكد منه وحاول مرة أخرى. يمكنك اللعب كالمعتاد.",
      friendFrom: function (name) { return "🤝 تحدي من " + name + "!"; },
      friendIntroTitle: "🤝 وصل إليك تحدي صديق!",
      friendIntroText: function (stage, target) {
        return "مرحلة " + stage + " — تجاوز " + fmtNum(target) +
          " نقطة بالأشكال نفسها وبالترتيب نفسه. لن يتأثر تقدمك أو فتح المراحل، وجولتك العادية محفوظة."; },
      friendLockedNote: "هذه المرحلة مقفلة عندك، لكن يمكنك لعب هذا التحدي فيها فقط؛ لن تُفتح المرحلة بهذا التحدي.",
      friendStart: "▶ ابدأ التحدي",
      friendContinueTitle: "عندك تحدي لم تكمله",
      friendContinue: function (n) { return "⏩ تابع التحدي (" + fmtNum(n) + " نقطة)"; },
      friendConsent: function (name) {
        return "أوافق على ظهور اسمي (" + name + ") في نص التحدي الذي أرسله، ليعرف صديقي من أرسله."; },
      friendNameNoteGuest: "لن يظهر اسمك في التحدي. إذا سجلت الدخول يمكنك اختيار إظهار اسمك فقط، ولن يظهر بريدك الإلكتروني أبدًا.",
      friendNameNoteSigned: "اسمك لا يظهر إلا إذا وافقت أعلاه، ولن يظهر بريدك الإلكتروني أبدًا.",
      friendShareLine: function (stage, target) {
        return "🤝 تحدي صديق في عالم هجورة! مرحلة " + stage +
          ": تجاوز " + fmtNum(target) + " نقطة بالأشكال نفسها وبالترتيب نفسه."; },
      friendCodeLine: function (code) { return "رمز التحدي: " + code; },
      friendFromLine: function (name) { return "أرسله إليك: " + name; },
      friendWin: "فزت بالتحدي! 🏆",
      friendLose: "لم تتجاوز الهدف هذه المرة 😅",
      friendTie: "تعادل! 🤝",
      friendResultText: function (score, target) {
        return "نقاطك " + fmtNum(score) + " والهدف " + fmtNum(target) + " نقطة."; },
      friendCreatorDone: function (score) {
        return "نقاطك " + fmtNum(score) + " — أرسل هذا التحدي إلى صديق ليحاول تجاوزها بالأشكال نفسها وبالترتيب نفسه!"; },
      friendRetry: "حاول مرة أخرى 🔁",
      friendShareBtn: "📤 أرسل التحدي إلى صديق",
      friendShareBackBtn: "📤 شارك نتيجتك وأعد التحدي",
      friendChallengeBtn: "🤝 تحدَّ صديقًا",
      shareFriend: "🤝 تحدي صديق",
      friendHudTarget: function (n) { return "🎯 " + fmtNum(n); },
      friendHudCreator: "🤝 الهدف",
      friendQueued: "وصل إليك تحدي صديق! سيظهر لك عند عودتك إلى شاشة البداية.",
      notifyTitle: "🔔 تذكير تحدي اليوم",
      notifyHourLabel: "وقت التذكير",
      notifyNoteNative: "تذكير لطيف واحد في اليوم فقط إذا لم تكمل تحدي اليوم. يمكنك إيقافه في أي وقت، ولن يحتوي على أي بيانات شخصية.",
      notifyNoteWeb: "في المتصفح لا يمكن إرسال تذكير عندما تكون اللعبة مغلقة؛ يعمل التذكير فقط واللعبة مفتوحة. في تطبيق أندرويد يصلك التذكير حتى واللعبة مغلقة.",
      notifyOn: function (hour) { return "مفعّل للساعة " + hour + " ✓"; },
      notifyOff: "التذكير متوقف.",
      notifyDenied: "لم يُسمح بالإشعارات، فلن يصلك تذكير. يمكنك السماح بها من إعدادات الهاتف ثم تفعيل التذكير هنا.",
      notifyUnsupported: "الإشعارات غير متاحة في هذا المتصفح، فلن يصلك تذكير عندما تكون اللعبة مغلقة.",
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
      shopTile: "🛒 Tools shop", statsTile: "📊 My stats",
      shopTitle: "🛒 Tools shop",
      shopSub: "Buy tools with coins you earn by playing only. No real money, no ads — the game is completely free.",
      coinsBalance: function (n) { return "🪙 Your coins: " + fmtNum(n); },
      ownedTools: function (n) { return "You have: " + fmtNum(n); },
      buyOne: "Buy 1", buyBundle: "Buy 3",
      confirmBuy: function (name, qty, price, after) {
        return "Buy " + fmtNum(qty) + " × " + name + "? You will pay " + fmtNum(price) +
          " coins and have " + fmtNum(after) + " left."; },
      confirmYes: "Yes, buy ✓", cancelBuy: "Cancel",
      insufficient: function (need, have) {
        return "Not enough coins yet: you need " + fmtNum(need) + " and have " + fmtNum(have) +
          ". Play and earn more! 💪"; },
      howEarnTitle: "How do you earn coins? 🪙",
      howEarn: "• Finish a run: 1 coin per 100 points (up to 30).<br>" +
        "• Reach a new big shape for the first time in a stage: 10–20 coins.<br>" +
        "• Combo ×3, ×5 or ×8: 2, 3 or 5 coins.<br>" +
        "• Make the biggest shape: 15 coins. Complete a mission: 40 coins.<br>" +
        "• Win the daily challenge: 50 coins (once a day).",
      shopFull: "You already have plenty of this tool (maximum 9).",
      trialShopNote: "In the trial build tools are always full, so there is no need to buy.",
      bought: function (name, qty) { return "Well done! You got " + fmtNum(qty) + " × " + name + " 🎉"; },
      toolDescHammer: "Break one item you choose.",
      toolDescBomb: "Clear the area around the spot you tap.",
      toolDescSwap: "Swap the current shape with the next one.",
      toolDescShake: "Shake all the items to make room.",
      toolDescShrink: "Shrink all the items a little.",
      statsTitle: "📊 My stats",
      stageBest: function (n) { return "🏆 Best score: " + fmtNum(n); },
      stageRuns: function (n) { return "🎮 Runs: " + fmtNum(n); },
      albumProgress: function (n) { return "📖 Album: " + fmtNum(n) + " of 11"; },
      biggestReached: function (name) { return "Biggest shape: " + name; },
      stageNotPlayed: "You have not played this stage yet",
      stageLocked: "🔒 Locked — finish the previous stage to open it",
      stageUnlocked: "Unlocked ✓",
      statsNote: "Best score and runs per stage are counted from this version onward; the album and biggest shape include all your earlier progress.",
      coinsEarned: function (n) { return "🪙 You earned " + fmtNum(n) + " coins in this run"; },
      shareSaved: "Image saved ✓",
      shareScoreLabel: "Score", shareBestLabel: "Best score",
      shareBiggestLabel: "Biggest shape reached", shareStageLabel: "Stage",
      shareComboLabel: "Best combo", sharePlayAt: "Play free at",
      timesShort: function (n) { return fmtNum(n) + (n === 1 ? " time" : " times"); },
      lbTile: "🏆 Leaderboard", feedbackTileShort: "💬 Feedback",
      lbTitle: "🏆 Leaderboard",
      lbSub: "The best scores from Hagora World players. Appearing on the board is completely optional, and you can leave at any time.",
      lbOverall: "🏆 Best overall",
      lbLoading: "Loading the leaderboard… ⏳",
      lbEmpty: "No players here yet. Be the first on the board! 🌟",
      lbOffline: "No internet connection right now, so the leaderboard cannot load. Your progress is saved and you can keep playing as usual.",
      lbUnavailable: "The leaderboard is unavailable right now; please try again later. You can keep playing as usual.",
      lbYou: "You", lbPlayer: "Player",
      lbYourRank: function (n) { return "Your rank: " + fmtNum(n) + " 🏆"; },
      lbBiggestLevel: function (n) { return "Biggest shape: level " + fmtNum(n); },
      lbJoinTitle: "Appear on the leaderboard?",
      lbJoinText: "Your Google name and photo and your best score will be shown to other players. Your email address is never shown, and you can leave and delete your entry at any time from Settings or this page.",
      lbJoin: "Yes, show me ✓", lbNotNow: "Not now",
      lbLeave: "Leave the board", lbJoinedNote: "You are on the leaderboard ✓",
      lbGuestNote: "You can view the board as a guest. Sign in from the start screen or Settings if you want to appear on it.",
      lbSetting: "🏆 Appear on the leaderboard",
      runConflictTitle: "☁️ A run from another device",
      runConflictText: "We found a newer saved run from another device, and you also have a run on this device. Choose which run to continue; neither is deleted until you choose.",
      runConflictCloud: function (score, stage) { return "☁️ Run from the other device<br>Score: " + fmtNum(score) + " · " + stage + " stage"; },
      runConflictLocal: function (score, stage) { return "📱 Run on this device<br>Score: " + fmtNum(score) + " · " + stage + " stage"; },
      runConflictUseCloud: "Continue the other device's run",
      runConflictKeepLocal: "Keep this device's run",

      friendTile: "🤝 Friend challenge",
      friendTitle: "🤝 Friend challenge",
      friendSub: "Play a run with the same shapes in the same order, then send the challenge to a friend to beat your score. Challenge runs never affect your progress, coins or stage unlocking, and your normal run stays saved as it is.",
      friendCreateTitle: "Create a new challenge",
      friendPlaySet: "▶ Play and set the target with your score",
      friendPresetLabel: "Or send a ready-made challenge with a target you choose:",
      friendShareReady: "📤 Send the ready-made challenge",
      friendPasteTitle: "Have a challenge code from a friend?",
      friendPastePlaceholder: "Paste the code or link here",
      friendPasteBtn: "Open",
      friendInvalid: "That code or link is not valid — check it and try again. You can keep playing as usual.",
      friendFrom: function (name) { return "🤝 A challenge from " + name + "!"; },
      friendIntroTitle: "🤝 A friend challenge arrived!",
      friendIntroText: function (stage, target) {
        return stage + " stage — beat " + fmtNum(target) +
          " points with the same shapes in the same order. Your progress and stage unlocking are not affected, and your normal run stays saved."; },
      friendLockedNote: "This stage is locked for you, but you may play this challenge in it only; the challenge will not unlock the stage.",
      friendStart: "▶ Start the challenge",
      friendContinueTitle: "You have an unfinished challenge",
      friendContinue: function (n) { return "⏩ Continue the challenge (" + fmtNum(n) + " pts)"; },
      friendConsent: function (name) {
        return "I agree to show my name (" + name + ") in the challenge text I send, so my friend knows who sent it."; },
      friendNameNoteGuest: "Your name will not appear in the challenge. If you sign in you may choose to show your name only; your email address is never shown.",
      friendNameNoteSigned: "Your name appears only if you agree above; your email address is never shown.",
      friendShareLine: function (stage, target) {
        return "🤝 Friend challenge in Hagora World! " + stage +
          " stage: beat " + fmtNum(target) + " points with the same shapes in the same order."; },
      friendCodeLine: function (code) { return "Challenge code: " + code; },
      friendFromLine: function (name) { return "Sent by: " + name; },
      friendWin: "You won the challenge! 🏆",
      friendLose: "You did not beat the target this time 😅",
      friendTie: "A tie! 🤝",
      friendResultText: function (score, target) {
        return "Your score: " + fmtNum(score) + " · Target: " + fmtNum(target) + " points."; },
      friendCreatorDone: function (score) {
        return "Your score: " + fmtNum(score) + " — send this challenge to a friend to beat it with the same shapes in the same order!"; },
      friendRetry: "Try again 🔁",
      friendShareBtn: "📤 Send the challenge to a friend",
      friendShareBackBtn: "📤 Share your result and challenge back",
      friendChallengeBtn: "🤝 Challenge a friend",
      shareFriend: "🤝 Friend challenge",
      friendHudTarget: function (n) { return "🎯 " + fmtNum(n); },
      friendHudCreator: "🤝 Target",
      friendQueued: "A friend challenge arrived! It will appear when you return to the start screen.",
      notifyTitle: "🔔 Daily challenge reminder",
      notifyHourLabel: "Reminder time",
      notifyNoteNative: "One gentle reminder a day, only if you have not completed today's challenge. You can turn it off at any time, and it never contains personal data.",
      notifyNoteWeb: "In a browser no reminder can be sent while the game is closed; it only works while the game is open. In the Android app the reminder arrives even when the game is closed.",
      notifyOn: function (hour) { return "On for " + hour + " ✓"; },
      notifyOff: "The reminder is off.",
      notifyDenied: "Notifications are not allowed, so no reminder will arrive. You can allow them in your phone settings, then turn the reminder on here.",
      notifyUnsupported: "Notifications are not available in this browser, so no reminder will arrive while the game is closed.",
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
var friendMode = false, friendSeed = 0, friendIndex = 0, friendTarget = 0;
var friendStageId = "", friendName = "", friendCreator = false;
var friendPrevTheme = null;
function seededRoll() {
  // mulberry32 from (seed + index): same sequence for everyone today,
  // and the same sequence for both sides of a friends challenge.
  var seed = friendMode ? friendSeed : dailySeed;
  var index = friendMode ? friendIndex : dailyIndex;
  var t = (seed + index * 0x6D2B79F5) >>> 0;
  if (friendMode) friendIndex++; else dailyIndex++;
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
  if (dailyMode || friendMode) return dropLevelForRoll(seededRoll());
  return dropLevelForRoll(Math.random());
}

  // ---- v7.1 friends challenge (pure helpers, exposed for tests) -------
  // A challenge is stage + 32-bit seed + target score. The short code
  // packs all three plus a 2-char checksum: H1<stage><seed36x7>
  // <target36x4><check2> (16 chars). The share link carries the code
  // plus readable stage/target params (validated against the code)
  // and, only with explicit consent, the challenger's display name.
  // Email is never included. Challenge runs are progression-isolated:
  // no album/stats/coins/tools/best/unlock/leaderboard/history and
  // no cloud run (saved in a separate local slot only), so a locked
  // stage can be played for the challenge without unlocking it and
  // replaying one seed cannot farm anything.
  var FRIEND_STAGE_SLUGS = ["garden", "sea", "desert", "night", "snow",
                            "candy", "farm", "jungle"];
  var FRIEND_TARGET_MAX = 1000000;
  var FRIEND_LINK_BASE = "https://hagora-world.pages.dev/play/";
  function friendStageSlug(id) {
    var i = STAGE_IDS.indexOf(id);
    return i >= 0 ? FRIEND_STAGE_SLUGS[i] : "garden";
  }
  function friendChecksum(body) {
    var h = 5381;
    for (var i = 0; i < body.length; i++) {
      h = ((h << 5) + h + body.charCodeAt(i)) >>> 0;
    }
    var s = (h % 1296).toString(36).toUpperCase();
    return s.length < 2 ? "0" + s : s;
  }
  function hagoraFriendEncode(ch) {
    if (!ch || typeof ch !== "object") return null;
    var stageIdx = STAGE_IDS.indexOf(ch.stageId);
    var seed = Number(ch.seed), target = Number(ch.target);
    if (stageIdx < 0 || !isFinite(seed) || seed < 0 || seed > 4294967295 ||
        Math.floor(seed) !== seed) return null;
    if (!isFinite(target) || Math.floor(target) !== target ||
        target < 1 || target > FRIEND_TARGET_MAX) return null;
    var seed36 = (seed >>> 0).toString(36).toUpperCase();
    while (seed36.length < 7) seed36 = "0" + seed36;
    var target36 = target.toString(36).toUpperCase();
    while (target36.length < 4) target36 = "0" + target36;
    var body = "H1" + stageIdx + seed36 + target36;
    return body + friendChecksum(body);
  }
  function hagoraFriendDecode(code) {
    if (typeof code !== "string") return null;
    var c = code.toUpperCase().replace(/[\s-]/g, "");
    if (!/^H1[0-7][0-9A-Z]{13}$/.test(c)) return null;
    if (friendChecksum(c.slice(0, 14)) !== c.slice(14)) return null;
    var stageIdx = Number(c.charAt(2));
    var seed = parseInt(c.slice(3, 10), 36);
    var target = parseInt(c.slice(10, 14), 36);
    if (!isFinite(seed) || seed > 4294967295 ||
        !isFinite(target) || target < 1 || target > FRIEND_TARGET_MAX) {
      return null;
    }
    return { stageId: STAGE_IDS[stageIdx], seed: seed >>> 0,
             target: target, code: c };
  }
  function hagoraFriendSanitizeName(name) {
    if (typeof name !== "string") return "";
    var n = name.replace(/[\u0000-\u001f\u007f<>&]/g, "")
                .split(String.fromCharCode(34)).join("")
                .split(String.fromCharCode(39)).join("")
                .replace(/\s+/g, " ").trim().slice(0, 40).trim();
    if (!n || n.indexOf("@") >= 0 || /https?:/i.test(n)) return "";
    return n;
  }
  function hagoraFriendLink(ch, name) {
    var code = hagoraFriendEncode(ch);
    if (!code) return "";
    var url = FRIEND_LINK_BASE + "?c=" + code +
      "&stage=" + friendStageSlug(ch.stageId) + "&target=" + ch.target;
    var clean = hagoraFriendSanitizeName(name);
    if (clean) url += "&n=" + encodeURIComponent(clean);
    return url;
  }
  function friendParam(input, key) {
    var m = new RegExp("[?&#]" + key + "=([^&#\\s]+)").exec(input);
    if (!m) return null;
    try { return decodeURIComponent(m[1].replace(/\+/g, " ")); }
    catch (e) { return m[1]; }
  }
  // Parse a share link, a bare code, or pasted share text. Returns
  // {stageId, seed, target, code, name} or null when malformed.
  function hagoraFriendParse(input) {
    if (typeof input !== "string") return null;
    var s = input.trim().slice(0, 2000);
    if (!s) return null;
    var codeParam = friendParam(s, "c");
    var ch = null;
    if (codeParam !== null) {
      ch = hagoraFriendDecode(codeParam);
      if (!ch) return null;
      var stageParam = friendParam(s, "stage");
      if (stageParam !== null &&
          stageParam !== friendStageSlug(ch.stageId)) return null;
      var targetParam = friendParam(s, "target");
      if (targetParam !== null &&
          (!/^\d+$/.test(targetParam) ||
           Number(targetParam) !== ch.target)) return null;
    } else if (friendParam(s, "seed") !== null ||
               friendParam(s, "target") !== null) {
      var slug = friendParam(s, "stage");
      var seedStr = friendParam(s, "seed");
      var targetStr = friendParam(s, "target");
      var idx = FRIEND_STAGE_SLUGS.indexOf(slug);
      if (idx < 0 || !/^\d+$/.test(seedStr || "") ||
          !/^\d+$/.test(targetStr || "")) return null;
      var seed = Number(seedStr), target = Number(targetStr);
      if (seed > 4294967295 || target < 1 || target > FRIEND_TARGET_MAX) {
        return null;
      }
      ch = { stageId: STAGE_IDS[idx], seed: seed >>> 0, target: target,
             code: hagoraFriendEncode({ stageId: STAGE_IDS[idx],
                                         seed: seed, target: target }) };
      if (!ch.code) return null;
    } else {
      var m = /\bH1[0-7][0-9A-Za-z]{13}\b/i.exec(s);
      if (!m) return null;
      ch = hagoraFriendDecode(m[0]);
      if (!ch) return null;
    }
    ch.name = hagoraFriendSanitizeName(friendParam(s, "n") || "");
    return ch;
  }
  function hagoraFriendLinkAttempted(input) {
    return typeof input === "string" &&
      /([?&#](c|seed|target)=|\bH1[0-7][0-9A-Za-z]{10,})/i.test(input);
  }
  function hagoraFriendResult(score, target) {
    if (!target || target < 1) return "creator";
    if (score > target) return "win";
    if (score === target) return "tie";
    return "lose";
  }
  // ---- v7.1 daily reminder decision (pure mirror of the native rule) --
  // One gentle reminder per day at the chosen local hour, only when
  // today's daily challenge is not completed. Returns the next fire
  // time (local wall clock, so DST shifts are absorbed by recomputing
  // from the calendar date) or null when disabled. Native code checks
  // the stored daily-best date again at fire time and skips if done.
  function hagoraNotifyNextFire(nowMs, enabled, hour, dailyDoneDate) {
    if (!enabled) return null;
    hour = Math.max(0, Math.min(23, Math.floor(Number(hour)) || 0));
    var now = new Date(nowMs);
    for (var add = 0; add < 3; add++) {
      var d = new Date(now.getFullYear(), now.getMonth(),
                       now.getDate() + add, hour, 0, 0, 0);
      if (d.getTime() <= nowMs) continue;
      var dateStr = d.getFullYear() + "-" +
        String(d.getMonth() + 1).padStart(2, "0") + "-" +
        String(d.getDate()).padStart(2, "0");
      if (add === 0 && dailyDoneDate === dateStr) continue;
      return d.getTime();
    }
    return null;
  }
