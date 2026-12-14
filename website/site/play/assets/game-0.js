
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
    happyUntil: 0, heartsUntil: 0, lastTouched: 0,
    // Fruit arms: latched on only by drop() for the initial fall from
    // the top, latched off forever at first contact in stepPhysics.
    // Merged/restored/preview pieces never get arms.
    arms: false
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
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.35; b.arms = false; }
    if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.35; b.arms = false; }
    if (b.y > H - b.r) {
      b.arms = false; // first landing: arms off for good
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
        a.arms = false; c.arms = false; // first touch: arms off for good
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
  var GAME_VERSION = "7.4";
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
  // ---- language: Fusha Arabic / English / French / German --------------
  // A saved language is never changed. New users (no saved settings)
  // start in their device/browser language when it is ar/en/fr/de,
  // otherwise Arabic.
  var LANG = "ar";
  try {
    var _savedLang = JSON.parse(storeGet("suika-settings") || "null");
    if (_savedLang && ["ar", "en", "fr", "de"].indexOf(_savedLang.lang) >= 0) {
      LANG = _savedLang.lang;
    } else if (!_savedLang) {
      var _devLang = String(navigator.language || "").slice(0, 2).toLowerCase();
      if (["ar", "en", "fr", "de"].indexOf(_devLang) >= 0) LANG = _devLang;
    }
  } catch (e) {}
  var STR = {
    ar: {
      title: "عالم هجورة", trial: "تجريبية", score: "النقاط", best: "الأفضل", next: "التالي",
      pause: "إيقاف مؤقت", settings: "الإعدادات", exitHome: "الخروج إلى البداية",
      hammer: "المطرقة", bomb: "القنبلة", swap: "التبديل",
      shake: "الهز", shrink: "التصغير",
      gameOver: "انتهت اللعبة!", newRecord: "🏆 رقم قياسي جديد!", playAgain: "العب مرة أخرى",
      share: "🔗 شارك النتيجة", resume: "▶ تابع", restart: "↺ من البداية",
      play: "العب", daily: "تحدي اليوم", missions: "المهام",
      album: "الألبوم", albumTitle: "📖 ألبوم المجموعات", done: "حسنًا ✓",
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
      dropsLeft: function (n) { return "🎯 " + fmtNum(n); },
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
      bestScore: function (n) { return "أفضل نتيجة: " + fmtNum(n); },
      biggestMade: function (n) { return "🏆 أكبر شكل صنعته: " + fmtNum(n) + " مرة"; },
      bestCombo: function (n) { return "🔥 أكبر مجموعة متتالية: ×" + fmtNum(n); },
      gamesPlayed: function (n) { return "🎮 الجولات التي لعبتها: " + fmtNum(n); },
      lastRuns: "جولاتك الأخيرة:<br>",
      points: function (n) { return fmtNum(n) + " نقطة"; },
      continueRun: function (n) { return "تابع الجولة (" + fmtNum(n) + " نقطة)"; },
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
      cloudTitle: "حفظ التقدم في السحابة",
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
      stagesSub: "اختر مرحلة، ثم اضغط «ابدأ اللعب» — تُفتح المراحل بالترتيب أو بالعملات",
      unlockStagePrice: function (price) { return "🔓 افتح بـ 🪙" + fmtNum(price); },
      confirmStageUnlock: function (name, price, balance, after) {
        return "هل تفتح مرحلة " + name + " بـ " + fmtNum(price) + " عملة؟ معك " +
          fmtNum(balance) + " عملة، وسيبقى معك " + fmtNum(after) + " عملة."; },
      stageUnlockInsufficient: function (name, price, balance) {
        return "عملاتك لا تكفي لفتح مرحلة " + name + " بعد: تحتاج " + fmtNum(price) +
          " ومعك " + fmtNum(balance) + ". العب واكسب المزيد من العملات! 💪"; },
      stageUnlockedToast: function (name) { return "أحسنت! فتحت مرحلة " + name + " 🎉"; },
      unlockStageYes: "نعم، افتح ✓",
      startStageNamed: function (name) { return "▶ ابدأ اللعب: " + name; },
      biggestShort: "أكبر شكل صنعته", comboShort: "أكبر مجموعة", gamesShort: "عدد الجولات",
      shopTile: "المتجر", statsTile: "إحصائياتي",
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
      stageBest: function (n) { return "أفضل نتيجة: " + fmtNum(n); },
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
      lbTile: "لوحة الصدارة", feedbackTileShort: "ملاحظاتك",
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

      friendTile: "تحدي صديق",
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
      coinsShort: "العملات",
      notifyBody: "تحدي اليوم في انتظارك 📅",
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
      play: "Play", daily: "Daily challenge", missions: "Missions",
      album: "Album", albumTitle: "📖 Collection album", done: "Done ✓",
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
      dropsLeft: function (n) { return "🎯 " + fmtNum(n); },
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
      bestScore: function (n) { return "Best score: " + fmtNum(n); },
      biggestMade: function (n) { return "🏆 Biggest shape made: " + fmtNum(n) + (n === 1 ? " time" : " times"); },
      bestCombo: function (n) { return "🔥 Best combo: ×" + fmtNum(n); },
      gamesPlayed: function (n) { return "🎮 Games played: " + fmtNum(n); },
      lastRuns: "Your recent runs:<br>",
      points: function (n) { return fmtNum(n) + " pts"; },
      continueRun: function (n) { return "Continue run (" + fmtNum(n) + " pts)"; },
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
      cloudTitle: "Cloud save",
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
      stagesSub: "Choose a stage, then tap Start playing — stages unlock in order or with coins",
      unlockStagePrice: function (price) { return "🔓 Unlock for 🪙" + fmtNum(price); },
      confirmStageUnlock: function (name, price, balance, after) {
        return "Unlock the " + name + " stage for " + fmtNum(price) + " coins? You have " +
          fmtNum(balance) + " coins and will have " + fmtNum(after) + " left."; },
      stageUnlockInsufficient: function (name, price, balance) {
        return "Not enough coins to unlock the " + name + " stage yet: you need " +
          fmtNum(price) + " and have " + fmtNum(balance) +
          ". Play and earn more coins! 💪"; },
      stageUnlockedToast: function (name) { return "Well done! You unlocked the " + name + " stage 🎉"; },
      unlockStageYes: "Yes, unlock ✓",
      startStageNamed: function (name) { return "▶ Start playing: " + name; },
      biggestShort: "Biggest shape made", comboShort: "Best combo", gamesShort: "Games played",
      shopTile: "Tools shop", statsTile: "My stats",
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
      stageBest: function (n) { return "Best score: " + fmtNum(n); },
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
      lbTile: "Leaderboard", feedbackTileShort: "Feedback",
      lbTitle: "🏆 Leaderboard",
      lbSub: "The best scores from Hagora World players. Appearing on the board is completely optional, and you can leave at any time.",
      lbOverall: "🏆 Best overall",
      lbLoading: "Loading the leaderboard… ⏳",
      lbEmpty: "No players here yet. Be the first on the board! 🌟",
      lbOffline: "No internet connection right now, so the leaderboard cannot load. Your progress is saved and you can keep playing as usual.",
      lbUnavailable: "The leaderboard is unavailable right now; please try again later. You can keep playing as usual.",
      lbYou: "You", lbPlayer: "Player",
      lbYourRank: function (n) { return "Your rank: " + fmtNum(n) + " 🏆"; },
      lbBiggestLevel: function (n) { return "Biggest: level " + fmtNum(n); },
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

      friendTile: "Friend challenge",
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
      coinsShort: "Coins",
      notifyBody: "Today's daily challenge is waiting for you 📅",
      missionTitles: ["🔥 Reach a ×5 combo", "⭐ Reach the level-8 shape 3 times",
        "🏆 Make the biggest shape in any stage", "⭐ Score over 1,000 points in one run",
        "🎮 Play 10 full games", "📅 Complete a daily challenge"]
    },
    fr: {
      title: "Hagora World", trial: "Essai", score: "Score", best: "Record", next: "Suivant",
      pause: "Pause", settings: "Réglages", exitHome: "Retour au début",
      hammer: "Marteau", bomb: "Bombe", swap: "Échange",
      shake: "Secousse", shrink: "Rétrécir",
      gameOver: "Partie terminée !", newRecord: "🏆 Nouveau record !", playAgain: "Rejouer",
      share: "🔗 Partager le résultat", resume: "▶ Continuer", restart: "↺ Recommencer",
      play: "Jouer", daily: "Défi du jour", missions: "Missions",
      album: "Album", albumTitle: "📖 Album des collections", done: "Terminé ✓",
      stages: "🗺️ Niveaux", startPlay: "▶ Commencer à jouer", back: "Retour",
      dailyTitle: "📅 Défi du jour", startChallenge: "▶ Commencer le défi",
      dailyIntro: "Gagne pour recevoir un outil en cadeau 🎁<br>Si tes lancers se terminent avant l'objectif, tu pourras réessayer.",
      missionsTitle: "🎯 Missions et réussites",
      confirmTitle: "🏠 Quitter cette partie ?",
      confirmText: "Ta progression sera sauvegardée, et tu pourras continuer cette partie plus tard depuis l'écran d'accueil.",
      keepPlaying: "Non, continuer à jouer", yesExit: "Oui, quitter",
      sfx: "🔊 Effets sonores", music: "🎵 Musique", tilt: "📱 Mouvement par inclinaison",
      tiltEnable: "Activer le capteur d'inclinaison dans le navigateur", vibrate: "📳 Vibration",
      language: "🌐 Langue", evolution: "Chaîne d'évolution",
      credit: "Musique : <bdi dir=\"ltr\">\"Monkeys Spinning Monkeys\" — Kevin MacLeod (incompetech.com)</bdi><br>Sous licence CC BY 4.0<br>Son de la mer : <bdi dir=\"ltr\">« water plop » — junggle (Freesound)</bdi>, sous licence CC BY-NC",
      dropsLeft: function (n) { return "🎯 " + fmtNum(n); },
      newTool: "Nouvel outil ! ",
      missionDone: "🎯 Mission accomplie !",
      missionReward: " — Récompense : un outil d'aide 🛠️",
      missionProg: function (v, g) { return "Progression : " + fmtNum(v) + " sur " + fmtNum(g); },
      combo: function (n) { return "Combo ×" + fmtNum(n) + " !"; },
      reachedBiggest: "Tu as atteint le plus grand ! 🎉",
      bonus: "bonus",
      hammerHint: "🔨 Touche un élément pour le casser",
      bombHint: "💣 Touche l'endroit à dégager",
      tiltOn: "Le capteur d'inclinaison est actif ✓ Touche encore pour le recalibrer selon ta prise",
      tiltNative: "L'inclinaison fonctionne depuis l'application ✓",
      tiltDenied: "Le navigateur a refusé l'autorisation du capteur ✕",
      tiltBlocked: "Le navigateur bloque le capteur de mouvement ✕",
      tiltUnavailable: "Capteur non disponible ici ✕",
      startSub: function (name, icon) { return "Laisse tomber des éléments et fusionne ceux qui se ressemblent jusqu'à atteindre " + name + " " + icon + ", et incline ton téléphone pour les pousser doucement !"; },
      bestScore: function (n) { return "Meilleur score : " + fmtNum(n); },
      biggestMade: function (n) { return "🏆 Plus grande forme créée : " + fmtNum(n) + (n === 1 ? " fois" : " fois"); },
      bestCombo: function (n) { return "🔥 Meilleur combo : ×" + fmtNum(n); },
      gamesPlayed: function (n) { return "🎮 Parties jouées : " + fmtNum(n); },
      lastRuns: "Tes parties récentes :<br>",
      points: function (n) { return fmtNum(n) + " pts"; },
      continueRun: function (n) { return "Continuer la partie (" + fmtNum(n) + " pts)"; },
      dailyGoalToday: function (s) { return "🎯 Objectif du jour : " + s; },
      dailyBestToday: function (n) { return "Ton meilleur résultat au défi du jour : " + fmtNum(n); },
      dailyNotPlayed: "Tu n'as pas encore joué au défi du jour — c'est ton premier essai !",
      goalText: function (icon, name, stage, drops) { return "Atteins " + icon + " " + name + " dans le niveau " + stage + " en " + fmtNum(drops) + " lancers !"; },
      wonChallenge: "Tu as gagné le défi ! 🏆",
      outOfDrops: "Plus de lancers ! 😅",
      wonText: function (left, score) { return "Bravo ! Tu as terminé le défi avec " + fmtNum(left) + (left === 1 ? " lancer" : " lancers") + " d'avance et gagné un outil en cadeau 🎁 Ton score : " + fmtNum(score); },
      lostText: function (score) { return "Tu n'as pas atteint l'objectif cette fois. Ton score : " + fmtNum(score) + ". Réessaie — le défi est encore là aujourd'hui !"; },
      tryAgain: "Réessayer 🔁",
      overText: function (score, best, icon, name) { return "Ton score : " + fmtNum(score) + " · Record : " + fmtNum(best) + " — Plus grande forme atteinte : " + icon + " " + name; },
      droppedTimes: function (n) { return "Lancée " + fmtNum(n) + (n === 1 ? " fois" : " fois"); },
      madeTimes: function (n) { return "Créée " + fmtNum(n) + (n === 1 ? " fois" : " fois"); },
      notReachedYet: "Pas encore atteinte",
      reachedBefore: "Déjà atteinte",
      albumNote: "Les compteurs sont gardés séparément pour chaque niveau",
      stage: function (n, name, icon) { return "Niveau " + fmtNum(n) + " : " + name + " " + icon; },
      lockedStatus: function (icon, name) { return "🔒 Atteins " + icon + " " + name + " dans le niveau précédent"; },
      completedGoal: function (icon, name) { return "Terminé ✓ Objectif : " + icon + " " + name; },
      goalStatus: function (icon, name, reachedIcon) { return "Objectif : " + icon + " " + name + (reachedIcon ? " — atteint " + reachedIcon : ""); },
      selected: "✓ Choisi",
      choose: "Choisir",
      shareDaily: "📅 Défi du jour",
      shareNormal: "Partie normale",
      shareScore: function (n) { return "Mon score : " + fmtNum(n) + " points"; },
      shareBiggest: function (icon, name) { return "Plus grande forme atteinte : " + icon + " " + name; },
      shareChallenge: "Peux-tu me battre ? 😄",
      copied: "Copié ✓",
      feedbackTile: "💬 Ton avis — dis-nous ce que tu en penses",
      feedbackTitle: "💬 Ton avis compte pour nous",
      feedbackIntro: "Écris ton idée ou le problème que tu as trouvé — nous lisons chaque message.",
      feedbackIdea: "💡 Idée",
      feedbackBug: "🐞 Problème",
      feedbackOther: "💬 Autre",
      feedbackPlaceholder: "Écris ton avis ici…",
      feedbackEmailPlaceholder: "Ton e-mail pour une réponse (facultatif)",
      feedbackPrivacy: "Nous ne demandons pas ton nom. Si tu ajoutes ton e-mail, nous l'utiliserons seulement pour répondre à ton avis.",
      feedbackSend: "Envoyer l'avis",
      feedbackSending: "Envoi en cours…",
      feedbackSent: "Ton avis nous est parvenu — merci ! 🎉",
      feedbackUnavailable: "L'envoi n'est pas encore disponible, mais ton message est sauvegardé ici et ne sera pas perdu.",
      feedbackError: "Impossible d'envoyer pour le moment. Ton message est sauvegardé ici — réessaie plus tard.",
      feedbackEmpty: "Écris d'abord ton avis.",
      feedbackEmailInvalid: "Cet e-mail semble incorrect — corrige-le ou laisse-le vide.",
      cloudTitle: "Sauvegarde dans le cloud",
      cloudBenefit: "Connecte-toi pour sauvegarder ta progression et la retrouver sur n'importe quel appareil, pour ne pas la perdre si tu changes de téléphone.",
      cloudSignIn: "Se connecter avec Google (pour les parents)",
      cloudSignedIn: "Connecté",
      cloudAccount: "Compte et synchronisation",
      cloudSignOut: "Se déconnecter",
      cloudDelete: "Supprimer le compte et les données",
      cloudDeleteConfirm: "Supprimer définitivement ton compte et tes données sauvegardées dans le cloud ? Ta progression sur cet appareil restera.",
      cloudComingSoon: "La sauvegarde dans le cloud arrive bientôt — tu peux continuer à jouer en invité.",
      cloudSyncing: "Synchronisation…",
      cloudSynced: function (time) { return "Synchronisé ✓ " + time; },
      cloudLastSync: function (when) { return "Dernière synchronisation : " + when; },
      cloudOffline: "Pas de connexion Internet pour le moment ; ta progression est sauvegardée et se synchronisera quand tu seras de nouveau en ligne.",
      cloudError: "La synchronisation n'a pas fonctionné pour le moment, mais ta progression est sauvegardée sur cet appareil et nous réessaierons.",
      cloudSignInError: "La connexion n'a pas fonctionné pour le moment ; réessaie plus tard. Tu peux jouer en invité.",
      cloudCancelled: "La connexion a été annulée ; tu peux jouer en invité.",
      cloudDeleted: "Ton compte et tes données du cloud ont été supprimés ; la progression sur cet appareil est inchangée.",
      cloudReauth: "Pour ta sécurité, déconnecte-toi puis reconnecte-toi, et supprime aussitôt le compte.",
      evolutionStage: function (icon, name) { return icon + " Niveau " + name; },
      stagesSub: "Choisis un niveau, puis touche Commencer à jouer — les niveaux se débloquent dans l'ordre ou avec des pièces",
      unlockStagePrice: function (price) { return "🔓 Débloquer pour 🪙" + fmtNum(price); },
      confirmStageUnlock: function (name, price, balance, after) {
        return "Débloquer le niveau " + name + " pour " + fmtNum(price) + " pièces ? Tu en as " +
          fmtNum(balance) + " et il t'en restera " + fmtNum(after) + "."; },
      stageUnlockInsufficient: function (name, price, balance) {
        return "Pas encore assez de pièces pour débloquer le niveau " + name +
          " : il t'en faut " + fmtNum(price) + " et tu en as " + fmtNum(balance) +
          ". Joue et gagne plus de pièces ! 💪"; },
      stageUnlockedToast: function (name) { return "Bravo ! Tu as débloqué le niveau " + name + " 🎉"; },
      unlockStageYes: "Oui, débloquer ✓",
      startStageNamed: function (name) { return "▶ Commencer à jouer : " + name; },
      biggestShort: "Plus grande forme créée",
      comboShort: "Meilleur combo",
      gamesShort: "Parties jouées",
      shopTile: "Boutique d'outils",
      statsTile: "Mes statistiques",
      shopTitle: "🛒 Boutique d'outils",
      shopSub: "Achète des outils avec des pièces gagnées uniquement en jouant. Pas d'argent réel, pas de publicité — le jeu est entièrement gratuit.",
      coinsBalance: function (n) { return "🪙 Tes pièces : " + fmtNum(n); },
      ownedTools: function (n) { return "Tu en as : " + fmtNum(n); },
      buyOne: "Acheter 1",
      buyBundle: "Acheter 3",
      confirmBuy: function (name, qty, price, after) {
        return "Acheter " + fmtNum(qty) + " × " + name + " ? Tu paieras " + fmtNum(price) +
          " pièces et il t'en restera " + fmtNum(after) + "."; },
      confirmYes: "Oui, acheter ✓",
      cancelBuy: "Annuler",
      insufficient: function (need, have) {
        return "Pas encore assez de pièces : il t'en faut " + fmtNum(need) + " et tu en as " + fmtNum(have) +
          ". Joue et gagnes-en plus ! 💪"; },
      howEarnTitle: "Comment gagner des pièces ? 🪙",
      howEarn: "• Termine une partie : 1 pièce par 100 points (jusqu'à 30).<br>• Atteins une nouvelle grande forme pour la première fois dans un niveau : 10 à 20 pièces.<br>• Combo ×3, ×5 ou ×8 : 2, 3 ou 5 pièces.<br>• Crée la plus grande forme : 15 pièces. Accomplis une mission : 40 pièces.<br>• Gagne le défi du jour : 50 pièces (une fois par jour).",
      shopFull: "Tu as déjà beaucoup de cet outil (maximum 9).",
      trialShopNote: "Dans la version d'essai, les outils sont toujours au maximum, pas besoin d'acheter.",
      bought: function (name, qty) { return "Bravo ! Tu as reçu " + fmtNum(qty) + " × " + name + " 🎉"; },
      toolDescHammer: "Casse un élément que tu choisis.",
      toolDescBomb: "Dégage la zone autour de l'endroit touché.",
      toolDescSwap: "Échange la forme actuelle avec la suivante.",
      toolDescShake: "Secoue tous les éléments pour faire de la place.",
      toolDescShrink: "Rétrécis un peu tous les éléments.",
      statsTitle: "📊 Mes statistiques",
      stageBest: function (n) { return "Meilleur score : " + fmtNum(n); },
      stageRuns: function (n) { return "🎮 Parties : " + fmtNum(n); },
      albumProgress: function (n) { return "📖 Album : " + fmtNum(n) + " sur 11"; },
      biggestReached: function (name) { return "Plus grande forme : " + name; },
      stageNotPlayed: "Tu n'as pas encore joué à ce niveau",
      stageLocked: "🔒 Verrouillé — termine le niveau précédent pour l'ouvrir",
      stageUnlocked: "Débloqué ✓",
      statsNote: "Le meilleur score et les parties par niveau sont comptés à partir de cette version ; l'album et la plus grande forme incluent toute ta progression précédente.",
      coinsEarned: function (n) { return "🪙 Tu as gagné " + fmtNum(n) + " pièces dans cette partie"; },
      shareSaved: "Image sauvegardée ✓",
      shareScoreLabel: "Score",
      shareBestLabel: "Meilleur score",
      shareBiggestLabel: "Plus grande forme atteinte",
      shareStageLabel: "Niveau",
      shareComboLabel: "Meilleur combo",
      sharePlayAt: "Joue gratuitement sur",
      timesShort: function (n) { return fmtNum(n) + (n === 1 ? " fois" : " fois"); },
      lbTile: "Classement",
      feedbackTileShort: "Avis",
      lbTitle: "🏆 Classement",
      lbSub: "Les meilleurs scores des joueurs de Hagora World. Apparaître au classement est entièrement facultatif, et tu peux le quitter à tout moment.",
      lbOverall: "🏆 Meilleur score général",
      lbLoading: "Chargement du classement… ⏳",
      lbEmpty: "Aucun joueur ici pour le moment. Sois le premier au classement ! 🌟",
      lbOffline: "Pas de connexion Internet pour le moment, le classement ne peut donc pas se charger. Ta progression est sauvegardée et tu peux continuer à jouer comme d'habitude.",
      lbUnavailable: "Le classement est indisponible pour le moment ; réessaie plus tard. Tu peux continuer à jouer comme d'habitude.",
      lbYou: "Toi",
      lbPlayer: "Joueur",
      lbYourRank: function (n) { return "Ton rang : " + fmtNum(n) + " 🏆"; },
      lbBiggestLevel: function (n) { return "Plus grande : niveau " + fmtNum(n); },
      lbJoinTitle: "Apparaître au classement ?",
      lbJoinText: "Ton nom et ta photo Google ainsi que ton meilleur score seront montrés aux autres joueurs. Ton adresse e-mail n'est jamais montrée, et tu peux quitter le classement et supprimer ton entrée à tout moment depuis les Réglages ou cette page.",
      lbJoin: "Oui, me montrer ✓",
      lbNotNow: "Pas maintenant",
      lbLeave: "Quitter le classement",
      lbJoinedNote: "Tu es au classement ✓",
      lbGuestNote: "Tu peux voir le classement en invité. Connecte-toi depuis l'écran d'accueil ou les Réglages si tu veux y apparaître.",
      lbSetting: "🏆 Apparaître au classement",
      runConflictTitle: "☁️ Une partie d'un autre appareil",
      runConflictText: "Nous avons trouvé une partie sauvegardée plus récente depuis un autre appareil, et tu as aussi une partie sur cet appareil. Choisis la partie à continuer ; aucune n'est supprimée avant ton choix.",
      runConflictCloud: function (score, stage) { return "☁️ Partie de l'autre appareil<br>Score : " + fmtNum(score) + " · Niveau " + stage; },
      runConflictLocal: function (score, stage) { return "📱 Partie sur cet appareil<br>Score : " + fmtNum(score) + " · Niveau " + stage; },
      runConflictUseCloud: "Continuer la partie de l'autre appareil",
      runConflictKeepLocal: "Garder la partie de cet appareil",
      friendTile: "Défi entre amis",
      friendTitle: "🤝 Défi entre amis",
      friendSub: "Joue une partie avec les mêmes formes dans le même ordre, puis envoie le défi à un ami pour qu'il batte ton score. Les parties de défi n'affectent jamais ta progression, tes pièces ni le déblocage des niveaux, et ta partie normale reste sauvegardée telle quelle.",
      friendCreateTitle: "Créer un nouveau défi",
      friendPlaySet: "▶ Jouer et fixer l'objectif avec ton score",
      friendPresetLabel: "Ou envoie un défi tout prêt avec un objectif que tu choisis :",
      friendShareReady: "📤 Envoyer le défi tout prêt",
      friendPasteTitle: "Tu as un code de défi d'un ami ?",
      friendPastePlaceholder: "Colle le code ou le lien ici",
      friendPasteBtn: "Ouvrir",
      friendInvalid: "Ce code ou ce lien n'est pas valide — vérifie-le et réessaie. Tu peux continuer à jouer comme d'habitude.",
      friendFrom: function (name) { return "🤝 Un défi de " + name + " !"; },
      friendIntroTitle: "🤝 Un défi d'ami est arrivé !",
      friendIntroText: function (stage, target) {
        return "Niveau " + stage + " — bats " + fmtNum(target) +
          " points avec les mêmes formes dans le même ordre. Ta progression et le déblocage des niveaux ne sont pas affectés, et ta partie normale reste sauvegardée."; },
      friendLockedNote: "Ce niveau est verrouillé pour toi, mais tu peux jouer ce défi dedans seulement ; le défi ne débloquera pas le niveau.",
      friendStart: "▶ Commencer le défi",
      friendContinueTitle: "Tu as un défi inachevé",
      friendContinue: function (n) { return "⏩ Continuer le défi (" + fmtNum(n) + " pts)"; },
      friendConsent: function (name) {
        return "J'accepte de montrer mon nom (" + name + ") dans le texte du défi que j'envoie, pour que mon ami sache qui l'a envoyé."; },
      friendNameNoteGuest: "Ton nom n'apparaîtra pas dans le défi. Si tu te connectes, tu pourras choisir de montrer ton nom seulement ; ton adresse e-mail n'est jamais montrée.",
      friendNameNoteSigned: "Ton nom n'apparaît que si tu acceptes ci-dessus ; ton adresse e-mail n'est jamais montrée.",
      friendShareLine: function (stage, target) {
        return "🤝 Défi entre amis dans Hagora World ! Niveau " + stage +
          " : bats " + fmtNum(target) + " points avec les mêmes formes dans le même ordre."; },
      friendCodeLine: function (code) { return "Code du défi : " + code; },
      friendFromLine: function (name) { return "Envoyé par : " + name; },
      friendWin: "Tu as gagné le défi ! 🏆",
      friendLose: "Tu n'as pas battu l'objectif cette fois 😅",
      friendTie: "Égalité ! 🤝",
      friendResultText: function (score, target) {
        return "Ton score : " + fmtNum(score) + " · Objectif : " + fmtNum(target) + " points."; },
      friendCreatorDone: function (score) {
        return "Ton score : " + fmtNum(score) + " — envoie ce défi à un ami pour qu'il le batte avec les mêmes formes dans le même ordre !"; },
      friendRetry: "Réessayer 🔁",
      friendShareBtn: "📤 Envoyer le défi à un ami",
      friendShareBackBtn: "📤 Partager ton résultat et défier en retour",
      friendChallengeBtn: "🤝 Défier un ami",
      shareFriend: "🤝 Défi entre amis",
      friendHudTarget: function (n) { return "🎯 " + fmtNum(n); },
      friendHudCreator: "🤝 Objectif",
      friendQueued: "Un défi d'ami est arrivé ! Il apparaîtra quand tu reviendras à l'écran d'accueil.",
      notifyTitle: "🔔 Rappel du défi du jour",
      notifyHourLabel: "Heure du rappel",
      notifyNoteNative: "Un petit rappel par jour, seulement si tu n'as pas terminé le défi du jour. Tu peux le désactiver à tout moment, et il ne contient jamais de données personnelles.",
      notifyNoteWeb: "Dans un navigateur, aucun rappel ne peut être envoyé quand le jeu est fermé ; il ne fonctionne que lorsque le jeu est ouvert. Dans l'application Android, le rappel arrive même quand le jeu est fermé.",
      notifyOn: function (hour) { return "Activé pour " + hour + " ✓"; },
      notifyOff: "Le rappel est désactivé.",
      notifyDenied: "Les notifications ne sont pas autorisées, aucun rappel n'arrivera donc. Tu peux les autoriser dans les réglages de ton téléphone, puis activer le rappel ici.",
      notifyUnsupported: "Les notifications ne sont pas disponibles dans ce navigateur, aucun rappel n'arrivera donc quand le jeu est fermé.",
      coinsShort: "Pièces",
      notifyBody: "Le défi du jour t'attend 📅",
      missionTitles: ["🔥 Atteins un combo ×5", "⭐ Atteins la forme de niveau 8 trois fois",
        "🏆 Crée la plus grande forme dans n'importe quel niveau", "⭐ Marque plus de 1 000 points en une partie",
        "🎮 Joue 10 parties complètes", "📅 Termine un défi du jour"]
    },
    de: {
      title: "Hagora World", trial: "Testversion", score: "Punkte", best: "Rekord", next: "Nächste",
      pause: "Pause", settings: "Einstellungen", exitHome: "Zum Start",
      hammer: "Hammer", bomb: "Bombe", swap: "Tauschen",
      shake: "Schütteln", shrink: "Verkleinern",
      gameOver: "Spiel vorbei!", newRecord: "🏆 Neuer Rekord!", playAgain: "Noch einmal spielen",
      share: "🔗 Ergebnis teilen", resume: "▶ Weiter", restart: "↺ Von vorn",
      play: "Spielen", daily: "Tagesaufgabe", missions: "Aufgaben",
      album: "Album", albumTitle: "📖 Sammlungsalbum", done: "Fertig ✓",
      stages: "🗺️ Welten", startPlay: "▶ Spiel starten", back: "Zurück",
      dailyTitle: "📅 Tagesaufgabe", startChallenge: "▶ Aufgabe starten",
      dailyIntro: "Gewinne und erhalte ein Werkzeug als Geschenk 🎁<br>Wenn deine Würfe vor dem Ziel enden, kannst du es noch einmal versuchen.",
      missionsTitle: "🎯 Aufgaben und Erfolge",
      confirmTitle: "🏠 Diese Runde verlassen?",
      confirmText: "Dein Fortschritt wird gespeichert, und du kannst diese Runde später vom Startbildschirm aus fortsetzen.",
      keepPlaying: "Nein, weiter spielen", yesExit: "Ja, verlassen",
      sfx: "🔊 Soundeffekte", music: "🎵 Musik", tilt: "📱 Neigen zum Bewegen",
      tiltEnable: "Neigungssensor im Browser aktivieren", vibrate: "📳 Vibration",
      language: "🌐 Sprache", evolution: "Entwicklungskette",
      credit: "Musik: <bdi dir=\"ltr\">\"Monkeys Spinning Monkeys\" — Kevin MacLeod (incompetech.com)</bdi><br>Lizenziert unter CC BY 4.0<br>Meeresklang: <bdi dir=\"ltr\">„water plop“ — junggle (Freesound)</bdi>, lizenziert unter CC BY-NC",
      dropsLeft: function (n) { return "🎯 " + fmtNum(n); },
      newTool: "Neues Werkzeug! ",
      missionDone: "🎯 Aufgabe geschafft!",
      missionReward: " — Belohnung: ein Hilfswerkzeug 🛠️",
      missionProg: function (v, g) { return "Fortschritt: " + fmtNum(v) + " von " + fmtNum(g); },
      combo: function (n) { return "Combo ×" + fmtNum(n) + "!"; },
      reachedBiggest: "Du hast die größte erreicht! 🎉",
      bonus: "Bonus",
      hammerHint: "🔨 Tippe auf ein Teil, um es zu zerbrechen",
      bombHint: "💣 Tippe auf die Stelle, die frei werden soll",
      tiltOn: "Neigungssensor ist an ✓ Tippe noch einmal, um ihn auf deine Hand einzustellen",
      tiltNative: "Neigen funktioniert direkt in der App ✓",
      tiltDenied: "Der Browser hat die Sensor-Erlaubnis abgelehnt ✕",
      tiltBlocked: "Der Browser blockiert den Bewegungssensor ✕",
      tiltUnavailable: "Sensor hier nicht verfügbar ✕",
      startSub: function (name, icon) { return "Lass Teile fallen und verbinde gleiche miteinander, bis du " + name + " " + icon + " erreichst, und neige dein Handy, um sie sanft anzustoßen!"; },
      bestScore: function (n) { return "Beste Punktzahl: " + fmtNum(n); },
      biggestMade: function (n) { return "🏆 Größte geschaffene Form: " + fmtNum(n) + (n === 1 ? " Mal" : " Mal"); },
      bestCombo: function (n) { return "🔥 Beste Combo: ×" + fmtNum(n); },
      gamesPlayed: function (n) { return "🎮 Gespielte Spiele: " + fmtNum(n); },
      lastRuns: "Deine letzten Runden:<br>",
      points: function (n) { return fmtNum(n) + " Pkt."; },
      continueRun: function (n) { return "Runde fortsetzen (" + fmtNum(n) + " Pkt.)"; },
      dailyGoalToday: function (s) { return "🎯 Heutiges Ziel: " + s; },
      dailyBestToday: function (n) { return "Dein bestes Ergebnis in der heutigen Aufgabe: " + fmtNum(n); },
      dailyNotPlayed: "Du hast die heutige Aufgabe noch nicht gespielt — das ist dein erster Versuch!",
      goalText: function (icon, name, stage, drops) { return "Erreiche " + icon + " " + name + " in der Welt " + stage + " mit " + fmtNum(drops) + " Würfen!"; },
      wonChallenge: "Du hast die Aufgabe gewonnen! 🏆",
      outOfDrops: "Keine Würfe mehr! 😅",
      wonText: function (left, score) { return "Gut gemacht! Du hast die Aufgabe mit " + fmtNum(left) + (left === 1 ? " Wurf" : " Würfen") + " übrig geschafft und ein Werkzeug als Geschenk erhalten 🎁 Deine Punkte: " + fmtNum(score); },
      lostText: function (score) { return "Du hast das Ziel diesmal nicht erreicht. Deine Punkte: " + fmtNum(score) + ". Versuch es noch einmal — die Aufgabe gilt noch heute!"; },
      tryAgain: "Noch einmal 🔁",
      overText: function (score, best, icon, name) { return "Deine Punkte: " + fmtNum(score) + " · Rekord: " + fmtNum(best) + " — Größte erreicht: " + icon + " " + name; },
      droppedTimes: function (n) { return fmtNum(n) + (n === 1 ? " Mal" : " Mal") + " geworfen"; },
      madeTimes: function (n) { return fmtNum(n) + (n === 1 ? " Mal" : " Mal") + " geschaffen"; },
      notReachedYet: "Noch nicht erreicht",
      reachedBefore: "Früher erreicht",
      albumNote: "Die Zähler werden für jede Welt getrennt geführt",
      stage: function (n, name, icon) { return "Welt " + fmtNum(n) + ": " + name + " " + icon; },
      lockedStatus: function (icon, name) { return "🔒 Erreiche " + icon + " " + name + " in der vorherigen Welt"; },
      completedGoal: function (icon, name) { return "Geschafft ✓ Ziel: " + icon + " " + name; },
      goalStatus: function (icon, name, reachedIcon) { return "Ziel: " + icon + " " + name + (reachedIcon ? " — erreicht " + reachedIcon : ""); },
      selected: "✓ Ausgewählt",
      choose: "Auswählen",
      shareDaily: "📅 Tagesaufgabe",
      shareNormal: "Normale Runde",
      shareScore: function (n) { return "Meine Punkte: " + fmtNum(n) + " Punkte"; },
      shareBiggest: function (icon, name) { return "Größte erreichte Form: " + icon + " " + name; },
      shareChallenge: "Kannst du mich schlagen? 😄",
      copied: "Kopiert ✓",
      feedbackTile: "💬 Deine Rückmeldung — sag uns deine Meinung",
      feedbackTitle: "💬 Deine Rückmeldung ist uns wichtig",
      feedbackIntro: "Schreibe deine Idee oder das Problem, das du gefunden hast — wir lesen jede Nachricht.",
      feedbackIdea: "💡 Idee",
      feedbackBug: "🐞 Problem",
      feedbackOther: "💬 Anderes",
      feedbackPlaceholder: "Schreibe deine Rückmeldung hier…",
      feedbackEmailPlaceholder: "Deine E-Mail für eine Antwort (freiwillig)",
      feedbackPrivacy: "Wir fragen nicht nach deinem Namen. Wenn du deine E-Mail angibst, nutzen wir sie nur, um auf deine Rückmeldung zu antworten.",
      feedbackSend: "Rückmeldung senden",
      feedbackSending: "Wird gesendet…",
      feedbackSent: "Deine Rückmeldung ist angekommen — danke! 🎉",
      feedbackUnavailable: "Senden ist noch nicht möglich, aber deine Nachricht ist hier gespeichert und geht nicht verloren.",
      feedbackError: "Gerade konnte nichts gesendet werden. Deine Nachricht ist hier gespeichert — versuch es später noch einmal.",
      feedbackEmpty: "Schreibe zuerst deine Rückmeldung.",
      feedbackEmailInvalid: "Diese E-Mail sieht falsch aus — korrigiere sie oder lass sie leer.",
      cloudTitle: "Cloud-Speicherung",
      cloudBenefit: "Melde dich an, um deinen Fortschritt zu speichern und auf jedem Gerät wiederzufinden, damit er beim Handywechsel nicht verloren geht.",
      cloudSignIn: "Mit Google anmelden (für Eltern)",
      cloudSignedIn: "Angemeldet",
      cloudAccount: "Konto & Abgleich",
      cloudSignOut: "Abmelden",
      cloudDelete: "Konto & Daten löschen",
      cloudDeleteConfirm: "Dein Konto und deine in der Cloud gespeicherten Daten endgültig löschen? Dein Fortschritt auf diesem Gerät bleibt.",
      cloudComingSoon: "Die Cloud-Speicherung kommt bald — du kannst als Gast weiter spielen.",
      cloudSyncing: "Wird abgeglichen…",
      cloudSynced: function (time) { return "Abgeglichen ✓ " + time; },
      cloudLastSync: function (when) { return "Zuletzt abgeglichen: " + when; },
      cloudOffline: "Gerade keine Internetverbindung; dein Fortschritt ist gespeichert und wird abgeglichen, sobald du wieder online bist.",
      cloudError: "Der Abgleich hat gerade nicht geklappt, aber dein Fortschritt ist auf diesem Gerät gespeichert und wir versuchen es erneut.",
      cloudSignInError: "Die Anmeldung hat gerade nicht geklappt; versuch es später noch einmal. Du kannst als Gast spielen.",
      cloudCancelled: "Die Anmeldung wurde abgebrochen; du kannst als Gast spielen.",
      cloudDeleted: "Dein Konto und deine Cloud-Daten wurden gelöscht; der Fortschritt auf diesem Gerät ist unverändert.",
      cloudReauth: "Zu deiner Sicherheit melde dich ab und wieder an und lösche das Konto dann sofort.",
      evolutionStage: function (icon, name) { return icon + " Welt " + name; },
      stagesSub: "Wähle eine Welt und tippe dann auf Spiel starten — Welten schaltest du der Reihe nach oder mit Münzen frei",
      unlockStagePrice: function (price) { return "🔓 Für 🪙" + fmtNum(price) + " freischalten"; },
      confirmStageUnlock: function (name, price, balance, after) {
        return "Die Welt " + name + " für " + fmtNum(price) + " Münzen freischalten? Du hast " +
          fmtNum(balance) + " Münzen und danach noch " + fmtNum(after) + " übrig."; },
      stageUnlockInsufficient: function (name, price, balance) {
        return "Noch nicht genug Münzen, um die Welt " + name + " freizuschalten: Du brauchst " +
          fmtNum(price) + " und hast " + fmtNum(balance) +
          ". Spiele und verdiene mehr Münzen! 💪"; },
      stageUnlockedToast: function (name) { return "Gut gemacht! Du hast die Welt " + name + " freigeschaltet 🎉"; },
      unlockStageYes: "Ja, freischalten ✓",
      startStageNamed: function (name) { return "▶ Spiel starten: " + name; },
      biggestShort: "Größte geschaffene Form",
      comboShort: "Beste Combo",
      gamesShort: "Gespielte Spiele",
      shopTile: "Werkzeug-Shop",
      statsTile: "Meine Statistik",
      shopTitle: "🛒 Werkzeugladen",
      shopSub: "Kaufe Werkzeuge mit Münzen, die du nur durch Spielen verdienst. Kein echtes Geld, keine Werbung — das Spiel ist komplett kostenlos.",
      coinsBalance: function (n) { return "🪙 Deine Münzen: " + fmtNum(n); },
      ownedTools: function (n) { return "Du hast: " + fmtNum(n); },
      buyOne: "1 kaufen",
      buyBundle: "3 kaufen",
      confirmBuy: function (name, qty, price, after) {
        return fmtNum(qty) + " × " + name + " kaufen? Du zahlst " + fmtNum(price) +
          " Münzen und hast danach noch " + fmtNum(after) + " übrig."; },
      confirmYes: "Ja, kaufen ✓",
      cancelBuy: "Abbrechen",
      insufficient: function (need, have) {
        return "Noch nicht genug Münzen: Du brauchst " + fmtNum(need) + " und hast " + fmtNum(have) +
          ". Spiele und verdiene mehr! 💪"; },
      howEarnTitle: "Wie verdienst du Münzen? 🪙",
      howEarn: "• Runde beenden: 1 Münze pro 100 Punkte (bis zu 30).<br>• Neue große Form zum ersten Mal in einer Welt erreichen: 10–20 Münzen.<br>• Combo ×3, ×5 oder ×8: 2, 3 oder 5 Münzen.<br>• Größte Form schaffen: 15 Münzen. Aufgabe abschließen: 40 Münzen.<br>• Tagesaufgabe gewinnen: 50 Münzen (einmal am Tag).",
      shopFull: "Du hast schon genug von diesem Werkzeug (höchstens 9).",
      trialShopNote: "In der Testversion sind die Werkzeuge immer voll, du musst nichts kaufen.",
      bought: function (name, qty) { return "Gut gemacht! Du hast " + fmtNum(qty) + " × " + name + " erhalten 🎉"; },
      toolDescHammer: "Zerbricht ein Teil deiner Wahl.",
      toolDescBomb: "Räumt den Bereich um die angetippte Stelle frei.",
      toolDescSwap: "Tauscht die aktuelle Form mit der nächsten.",
      toolDescShake: "Schüttelt alle Teile, um Platz zu schaffen.",
      toolDescShrink: "Verkleinert alle Teile ein wenig.",
      statsTitle: "📊 Meine Statistik",
      stageBest: function (n) { return "Beste Punktzahl: " + fmtNum(n); },
      stageRuns: function (n) { return "🎮 Runden: " + fmtNum(n); },
      albumProgress: function (n) { return "📖 Album: " + fmtNum(n) + " von 11"; },
      biggestReached: function (name) { return "Größte Form: " + name; },
      stageNotPlayed: "Du hast diese Welt noch nicht gespielt",
      stageLocked: "🔒 Gesperrt — beende die vorherige Welt, um sie zu öffnen",
      stageUnlocked: "Freigeschaltet ✓",
      statsNote: "Beste Punktzahl und Runden pro Welt zählen ab dieser Version; Album und größte Form enthalten deinen ganzen früheren Fortschritt.",
      coinsEarned: function (n) { return "🪙 Du hast in dieser Runde " + fmtNum(n) + " Münzen verdient"; },
      shareSaved: "Bild gespeichert ✓",
      shareScoreLabel: "Punkte",
      shareBestLabel: "Beste Punktzahl",
      shareBiggestLabel: "Größte erreichte Form",
      shareStageLabel: "Welt",
      shareComboLabel: "Beste Combo",
      sharePlayAt: "Kostenlos spielen auf",
      timesShort: function (n) { return fmtNum(n) + (n === 1 ? " Mal" : " Mal"); },
      lbTile: "Bestenliste",
      feedbackTileShort: "Feedback",
      lbTitle: "🏆 Bestenliste",
      lbSub: "Die besten Punktzahlen der Hagora-World-Spieler. Auf der Liste zu erscheinen ist völlig freiwillig, und du kannst sie jederzeit verlassen.",
      lbOverall: "🏆 Beste Punktzahl insgesamt",
      lbLoading: "Bestenliste wird geladen… ⏳",
      lbEmpty: "Noch keine Spieler hier. Sei der Erste auf der Liste! 🌟",
      lbOffline: "Gerade keine Internetverbindung, deshalb kann die Bestenliste nicht geladen werden. Dein Fortschritt ist gespeichert und du kannst wie gewohnt weiter spielen.",
      lbUnavailable: "Die Bestenliste ist gerade nicht verfügbar; versuch es später noch einmal. Du kannst wie gewohnt weiter spielen.",
      lbYou: "Du",
      lbPlayer: "Spieler",
      lbYourRank: function (n) { return "Dein Rang: " + fmtNum(n) + " 🏆"; },
      lbBiggestLevel: function (n) { return "Größte Form: Stufe " + fmtNum(n); },
      lbJoinTitle: "Auf der Bestenliste erscheinen?",
      lbJoinText: "Dein Google-Name und -Foto sowie deine beste Punktzahl werden anderen Spielern gezeigt. Deine E-Mail-Adresse wird niemals gezeigt, und du kannst die Liste jederzeit in den Einstellungen oder auf dieser Seite verlassen und deinen Eintrag löschen.",
      lbJoin: "Ja, mich zeigen ✓",
      lbNotNow: "Nicht jetzt",
      lbLeave: "Liste verlassen",
      lbJoinedNote: "Du bist auf der Bestenliste ✓",
      lbGuestNote: "Du kannst die Liste als Gast ansehen. Melde dich auf dem Startbildschirm oder in den Einstellungen an, wenn du darauf erscheinen möchtest.",
      lbSetting: "🏆 Auf der Bestenliste erscheinen",
      runConflictTitle: "☁️ Eine Runde von einem anderen Gerät",
      runConflictText: "Wir haben eine neuere gespeicherte Runde von einem anderen Gerät gefunden, und du hast auch eine Runde auf diesem Gerät. Wähle, welche Runde du fortsetzen möchtest; keine wird gelöscht, bevor du wählst.",
      runConflictCloud: function (score, stage) { return "☁️ Runde vom anderen Gerät<br>Punkte: " + fmtNum(score) + " · Welt " + stage; },
      runConflictLocal: function (score, stage) { return "📱 Runde auf diesem Gerät<br>Punkte: " + fmtNum(score) + " · Welt " + stage; },
      runConflictUseCloud: "Runde vom anderen Gerät fortsetzen",
      runConflictKeepLocal: "Runde dieses Geräts behalten",
      friendTile: "Duell mit Freunden",
      friendTitle: "🤝 Freunde-Herausforderung",
      friendSub: "Spiele eine Runde mit denselben Formen in derselben Reihenfolge und sende die Herausforderung dann an einen Freund, der deine Punktzahl schlagen soll. Herausforderungsrunden beeinflussen niemals deinen Fortschritt, deine Münzen oder das Freischalten der Welten, und deine normale Runde bleibt gespeichert, wie sie ist.",
      friendCreateTitle: "Neue Herausforderung erstellen",
      friendPlaySet: "▶ Spielen und Ziel mit deiner Punktzahl setzen",
      friendPresetLabel: "Oder sende eine fertige Herausforderung mit einem Ziel deiner Wahl:",
      friendShareReady: "📤 Fertige Herausforderung senden",
      friendPasteTitle: "Hast du einen Herausforderungscode von einem Freund?",
      friendPastePlaceholder: "Code oder Link hier einfügen",
      friendPasteBtn: "Öffnen",
      friendInvalid: "Dieser Code oder Link ist nicht gültig — prüfe ihn und versuch es noch einmal. Du kannst wie gewohnt weiter spielen.",
      friendFrom: function (name) { return "🤝 Eine Herausforderung von " + name + "!"; },
      friendIntroTitle: "🤝 Eine Freunde-Herausforderung ist da!",
      friendIntroText: function (stage, target) {
        return "Welt " + stage + " — schlage " + fmtNum(target) +
          " Punkte mit denselben Formen in derselben Reihenfolge. Dein Fortschritt und das Freischalten der Welten werden nicht beeinflusst, und deine normale Runde bleibt gespeichert."; },
      friendLockedNote: "Diese Welt ist für dich gesperrt, aber du darfst diese Herausforderung nur darin spielen; die Herausforderung schaltet die Welt nicht frei.",
      friendStart: "▶ Herausforderung starten",
      friendContinueTitle: "Du hast eine unfertige Herausforderung",
      friendContinue: function (n) { return "⏩ Herausforderung fortsetzen (" + fmtNum(n) + " Pkt.)"; },
      friendConsent: function (name) {
        return "Ich bin einverstanden, meinen Namen (" + name + ") im Herausforderungstext zu zeigen, den ich sende, damit mein Freund weiß, von wem sie kommt."; },
      friendNameNoteGuest: "Dein Name erscheint nicht in der Herausforderung. Wenn du dich anmeldest, kannst du wählen, nur deinen Namen zu zeigen; deine E-Mail-Adresse wird niemals gezeigt.",
      friendNameNoteSigned: "Dein Name erscheint nur, wenn du oben zustimmst; deine E-Mail-Adresse wird niemals gezeigt.",
      friendShareLine: function (stage, target) {
        return "🤝 Freunde-Herausforderung in Hagora World! Welt " + stage +
          ": Schlage " + fmtNum(target) + " Punkte mit denselben Formen in derselben Reihenfolge."; },
      friendCodeLine: function (code) { return "Herausforderungscode: " + code; },
      friendFromLine: function (name) { return "Gesendet von: " + name; },
      friendWin: "Du hast die Herausforderung gewonnen! 🏆",
      friendLose: "Du hast das Ziel diesmal nicht geschlagen 😅",
      friendTie: "Unentschieden! 🤝",
      friendResultText: function (score, target) {
        return "Deine Punkte: " + fmtNum(score) + " · Ziel: " + fmtNum(target) + " Punkte."; },
      friendCreatorDone: function (score) {
        return "Deine Punkte: " + fmtNum(score) + " — sende diese Herausforderung an einen Freund, der sie mit denselben Formen in derselben Reihenfolge schlagen soll!"; },
      friendRetry: "Noch einmal 🔁",
      friendShareBtn: "📤 Herausforderung an einen Freund senden",
      friendShareBackBtn: "📤 Ergebnis teilen und zurückfordern",
      friendChallengeBtn: "🤝 Freund herausfordern",
      shareFriend: "🤝 Freunde-Herausforderung",
      friendHudTarget: function (n) { return "🎯 " + fmtNum(n); },
      friendHudCreator: "🤝 Ziel",
      friendQueued: "Eine Freunde-Herausforderung ist da! Sie erscheint, wenn du zum Startbildschirm zurückkehrst.",
      notifyTitle: "🔔 Erinnerung an die Tagesaufgabe",
      notifyHourLabel: "Erinnerungszeit",
      notifyNoteNative: "Eine sanfte Erinnerung pro Tag, nur wenn du die heutige Aufgabe noch nicht geschafft hast. Du kannst sie jederzeit ausschalten, und sie enthält niemals persönliche Daten.",
      notifyNoteWeb: "Im Browser kann keine Erinnerung gesendet werden, wenn das Spiel geschlossen ist; sie funktioniert nur, solange das Spiel offen ist. In der Android-App kommt die Erinnerung auch bei geschlossenem Spiel an.",
      notifyOn: function (hour) { return "An für " + hour + " ✓"; },
      notifyOff: "Die Erinnerung ist aus.",
      notifyDenied: "Benachrichtigungen sind nicht erlaubt, deshalb kommt keine Erinnerung an. Du kannst sie in den Handy-Einstellungen erlauben und die Erinnerung dann hier einschalten.",
      notifyUnsupported: "Benachrichtigungen sind in diesem Browser nicht verfügbar, deshalb kommt bei geschlossenem Spiel keine Erinnerung an.",
      coinsShort: "Münzen",
      notifyBody: "Die Tagesaufgabe wartet auf dich 📅",
      missionTitles: ["🔥 Erreiche eine ×5-Combo", "⭐ Erreiche die Form der Stufe 8 dreimal",
        "🏆 Schaffe die größte Form in irgendeiner Welt", "⭐ Erziele über 1.000 Punkte in einer Runde",
        "🎮 Spiele 10 vollständige Spiele", "📅 Schließe eine Tagesaufgabe ab"]
    }
  };
