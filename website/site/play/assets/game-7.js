      LOADING_TEXT[LANG] || LOADING_TEXT.ar);
  }
  function initStartBgShapes() {
    var host = document.getElementById("start-bg-shapes");
    if (!host) return;
    var names = ["بطيخ", "حوت", "أسد", "هرم", "مجرة", "تاج الحلويات"];
    names.forEach(function (n) {
      var spr = (typeof ANIMAL_SPRITES !== "undefined" &&
        ANIMAL_SPRITES[n] && ANIMAL_SPRITES[n].base) ||
        START_ICONS.watermelon;
      var img = document.createElement("img");
      img.src = spr; img.alt = ""; img.setAttribute("aria-hidden", "true");
      host.appendChild(img);
    });
    document.addEventListener("visibilitychange", function () {
      document.body.classList.toggle("doc-hidden", document.hidden);
    });
  }

  // ---- v7.6 reference-inspired top bar + animated characters ----
  // ONE fixed coin design everywhere: START_ICONS.coin is the single
  // coin artwork (gold coin, watermelon emblem); every coin in the
  // game (top bar, shop, stage unlock, login rewards, stats, toasts)
  // renders this same asset, only the size changes.
  var COIN_ICON = START_ICONS.coin;
  function initStartCharacters() {
    var host = document.getElementById("start-characters");
    if (!host || host.children.length) return;
    var cast = ["بطيخ", "حوت", "أسد", "تاج الحلويات"];
    var frames = ["base", "blink", "happy", "left", "right", "base"];
    cast.forEach(function (name, idx) {
      var spr = (typeof ANIMAL_SPRITES !== "undefined" &&
        ANIMAL_SPRITES[name]) || null;
      var img = document.createElement("img");
      img.alt = ""; img.setAttribute("aria-hidden", "true");
      img.src = spr ? spr.base : START_ICONS.watermelon;
      host.appendChild(img);
      if (!spr) return;
      var step = idx;
      setInterval(function () {
        if (document.hidden || !host.offsetParent ||
            startScreen.classList.contains("hidden") ||
            (window.matchMedia &&
             matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
        step = (step + 1) % frames.length;
        var src = spr[frames[step]] || spr.base;
        if (img.src !== src) img.src = src;
      }, 950 + idx * 170);
    });
    var coinPill = document.getElementById("start-coin-pill");
    if (coinPill) {
      var coinImg = coinPill.querySelector("img");
      if (coinImg) coinImg.src = COIN_ICON;
      coinPill.addEventListener("click", function () { openShop(null, false); });
    }
  }
  function preloadStartAssets() {
    var scr = document.getElementById("loading-screen");
    if (!scr) return;
    refreshStartLogo();
    if (typeof renderLoginReward === "function") renderLoginReward();
    var urls = [], seen = {};
    function add(u) {
      if (u && typeof u === "string" && u.indexOf("data:image") === 0 &&
          !seen[u]) { seen[u] = 1; urls.push(u); }
    }
    add(logoSrcForLang()); add(SHARE_PLANET_SRC);
    add(PLAY_WORD_SRC);
    [START_ICONS, HUD_ICONS, UI_ICONS].forEach(function (set) {
      Object.keys(set || {}).forEach(function (k) { add(set[k]); });
    });
    // Start-screen + first-stage shapes first; the rest decode lazily
    // in game, so entry stays fast and never waits on all 792 drawings.
    ["بطيخ", "حوت", "أسد", "هرم", "مجرة", "تاج الحلويات", "جرار",
     "زلاجة بابا نويل"].concat(FRUITS.map(function (f) { return f.name; }))
      .forEach(function (n) {
        if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[n])
          add(ANIMAL_SPRITES[n].base);
      });
    ["بطيخ", "حوت", "أسد", "تاج الحلويات"].forEach(function (n) {
      var spr = typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[n];
      if (spr) ["blink", "happy", "left", "right"].forEach(function (v) {
        add(spr[v]);
      });
    });
    var audioJobs = [];
    try {
      if (typeof MUSIC_CHUNKS !== "undefined" && MUSIC_CHUNKS > 0)
        audioJobs.push("assets/music/00.bin");
      if (typeof SFX_URLS !== "undefined")
        Object.keys(SFX_URLS).slice(0, 4).forEach(function (k) {
          audioJobs.push(SFX_URLS[k]);
        });
    } catch (e) {}
    var total = urls.length + audioJobs.length, done = 0, finished = false;
    // v8.3: if an account was signed in last time, keep the loading
    // screen up until Firebase Auth reports the real state, so the
    // start screen opens ready (no guest->signed-in flicker). Hard
    // timeout below still guarantees entry.
    var authPending = !TRIAL_ALL_UNLOCKED &&
      typeof storeGet === "function" &&
      (storeGet("hagora-cloud-signed-in") === "1" ||
       storeGet("hagora-cloud-pending-signin") === "1");
    if (authPending && typeof cloudEnsureFirebase === "function") {
      cloudEnsureFirebase().catch(function () {});
      if (window.__hagoraAuthReady) {
        window.__hagoraAuthReady.then(function () {
          authPending = false;
          if (typeof refreshProfileChip === "function") {
            refreshProfileChip();
          }
          if (done >= total) finish();
        });
      } else authPending = false;
    } else authPending = false;
    var bar = document.getElementById("loading-bar");
    var pct = document.getElementById("loading-pct");
    function finish() {
      if (finished) return; finished = true;
      if (bar) bar.style.width = "100%";
      if (pct) pct.textContent = "100%";
      scr.classList.add("done");
      setTimeout(function () { scr.remove(); }, 520);
      setTimeout(function () { if (typeof maybeShowProfileSetup === "function") maybeShowProfileSetup(); }, 560);
      setTimeout(function () { if (typeof maybeShowLoginReward === "function") maybeShowLoginReward(); }, 900);
      setTimeout(function () { if (typeof maybeShowDodoGift === "function") maybeShowDodoGift(); }, 1500);
      setTimeout(function () { if (typeof maybeShowUpdateReward === "function") maybeShowUpdateReward(); }, 2200);
    }
    function tick() {
      done++;
      var p = total ? Math.min(100, Math.round(done / total * 100)) : 100;
      if (bar) bar.style.width = Math.max(4, p) + "%";
      if (pct) pct.textContent = p + "%";
      if (done >= total && !authPending) finish();
    }
    // Never hang entry on a slow decode or slow auth.
    setTimeout(finish, 4000);
    if (!total && !authPending) { finish(); return; }
    urls.forEach(function (u) {
      var img = new Image(), called = false;
      function once() { if (!called) { called = true; tick(); } }
      img.onload = img.onerror = once;
      img.src = u;
      if (img.decode) img.decode().then(once, once);
      setTimeout(once, 2500);
    });
    audioJobs.forEach(function (u) {
      var called = false;
      function once() { if (!called) { called = true; tick(); } }
      try {
        var a = new Audio(); a.preload = "metadata";
        a.onloadedmetadata = a.onerror = once; a.src = u;
      } catch (e) { once(); }
      setTimeout(once, 1200);
    });
  }
  // Sprites/sounds are defined later in this script; start once the
  // whole document (and therefore every asset table) is parsed.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initStartBgShapes(); initStartCharacters(); preloadStartAssets();
    });
  } else { initStartBgShapes(); initStartCharacters(); preloadStartAssets(); }

  // Daily login rewards UI (v7.6). Texts live outside STR so the
  // 5-language STR parity is untouched.
  var LOGIN_TEXT = {
    ar: { title: "مكافأة الدخول اليومية", sub: "ادخل كل يوم واحصل على مكافأة جديدة، ويتجدد الأسبوع بعد اليوم السابع!",
      gift: "مكافأة", day: function (n) { return "اليوم " + n; }, claim: "استلم المكافأة",
      later: "لاحقًا", claimed: "استلمت مكافأة اليوم، عد غدًا!",
      note: "إذا فاتك يوم فلا تقلق؛ ستكمل من حيث توقفت.",
      trial: "في النسخة التجريبية الأدوات كاملة، لذا فالمكافأة للعرض فقط.",
      coins: function (n) { return n + " عملة"; }, done: "تم",
      overflow: function (n) { return "الأداة ممتلئة، لذا حصلت على " + n + " عملة بدلًا منها"; } },
    en: { title: "Daily login reward", sub: "Come back every day for a new reward. A fresh week starts after day 7!",
      gift: "Reward", day: function (n) { return "Day " + n; }, claim: "Claim reward",
      later: "Later", claimed: "You claimed today's reward. Come back tomorrow!",
      note: "Missed a day? No problem, you continue where you left off.",
      trial: "In the trial, tools are already full, so this is just a preview.",
      coins: function (n) { return n + " coins"; }, done: "Done",
      overflow: function (n) { return "That tool is full, so you got " + n + " coins instead"; } },
    fr: { title: "Récompense de connexion", sub: "Reviens chaque jour pour une nouvelle récompense. Une nouvelle semaine commence après le jour 7 !",
      gift: "Cadeau", day: function (n) { return "Jour " + n; }, claim: "Recevoir",
      later: "Plus tard", claimed: "Récompense du jour reçue. Reviens demain !",
      note: "Un jour manqué ? Pas de souci, tu continues où tu t'es arrêté.",
      trial: "Dans la démo, les outils sont déjà pleins : ceci est un aperçu.",
      coins: function (n) { return n + " pièces"; }, done: "Fait",
      overflow: function (n) { return "Outil plein : tu reçois " + n + " pièces à la place"; } },
    de: { title: "Tägliche Login-Belohnung", sub: "Komm jeden Tag für eine neue Belohnung. Nach Tag 7 beginnt eine neue Woche!",
      gift: "Bonus", day: function (n) { return "Tag " + n; }, claim: "Abholen",
      later: "Später", claimed: "Heutige Belohnung abgeholt. Komm morgen wieder!",
      note: "Einen Tag verpasst? Kein Problem, du machst weiter, wo du warst.",
      trial: "In der Testversion sind die Werkzeuge schon voll, dies ist nur eine Vorschau.",
      coins: function (n) { return n + " Münzen"; }, done: "Fertig",
      overflow: function (n) { return "Werkzeug voll, du bekommst " + n + " Münzen stattdessen"; } },
    tr: { title: "Günlük giriş ödülü", sub: "Her gün gel, yeni ödül al. 7. günden sonra yeni bir hafta başlar!",
      gift: "Ödül", day: function (n) { return n + ". gün"; }, claim: "Ödülü al",
      later: "Sonra", claimed: "Bugünkü ödülü aldın. Yarın yine gel!",
      note: "Bir gün kaçırdın mı? Sorun değil, kaldığın yerden devam edersin.",
      trial: "Deneme sürümünde araçlar zaten dolu, bu sadece bir önizleme.",
      coins: function (n) { return n + " para"; }, done: "Tamam",
      overflow: function (n) { return "Araç dolu, onun yerine " + n + " para aldın"; } }
  };
  var loginPopupShownFor = "";
  function loginText() { return LOGIN_TEXT[LANG] || LOGIN_TEXT.ar; }
  function loginRewardLabel(reward) {
    var parts = [];
    if (reward.coins) parts.push(loginText().coins(fmtNum(reward.coins)));
    if (reward.tool) parts.push(t(reward.tool));
    return parts.join(" + ");
  }
  function loginRewardIcon(reward) {
    if (reward.tool && typeof HUD_ICONS !== "undefined" && HUD_ICONS[reward.tool]) {
      return HUD_ICONS[reward.tool];
    }
    return COIN_ICON || "";
  }
  function renderLoginReward() {
    var btn = document.getElementById("login-gift-btn");
    if (!btn || typeof stats === "undefined" || !stats) return;
    var state = hagoraLoginState(stats, localDateStr());
    var giftImg = btn.querySelector("img.start-icon");
    if (!giftImg) {
      giftImg = document.createElement("img");
      giftImg.className = "start-icon"; giftImg.alt = "";
      btn.insertBefore(giftImg, btn.firstChild);
    }
    if (typeof UI_ICONS !== "undefined" && UI_ICONS.gift) giftImg.src = UI_ICONS.gift;
    document.getElementById("login-gift-label").textContent = loginText().gift;
    btn.classList.toggle("claimable", state.claimable && !TRIAL_ALL_UNLOCKED);
    btn.setAttribute("aria-label", loginText().title);
    var screen = document.getElementById("login-screen");
    if (!screen || screen.classList.contains("hidden")) return;
    var lt = loginText();
    document.getElementById("login-title").textContent = lt.title;
    document.getElementById("login-sub").textContent = lt.sub;
    document.getElementById("login-note").textContent =
      TRIAL_ALL_UNLOCKED ? lt.trial : lt.note;
    var hero = document.getElementById("login-hero");
    if (typeof UI_ICONS !== "undefined" && UI_ICONS.gift) hero.src = UI_ICONS.gift;
    var week = document.getElementById("login-week");
    week.innerHTML = "";
    LOGIN_REWARDS.forEach(function (reward, i) {
      var dayNum = i + 1;
      var cell = document.createElement("div");
      cell.className = "login-day";
      var done = state.claimedToday ? dayNum <= state.day
        : (state.day < 7 && dayNum <= state.day);
      if (done) cell.classList.add("done");
      if (state.claimable && dayNum === state.nextDay) cell.classList.add("today");
      var dnum = document.createElement("div");
      dnum.className = "dnum"; dnum.textContent = lt.day(dayNum);
      var img = document.createElement("img");
      img.alt = ""; img.src = loginRewardIcon(reward);
      var val = document.createElement("div");
      val.className = "dval"; val.textContent = loginRewardLabel(reward);
      var check = document.createElement("div");
      check.className = "dcheck"; check.textContent = done ? lt.done : "";
      cell.appendChild(dnum); cell.appendChild(img);
      cell.appendChild(val); cell.appendChild(check);
      week.appendChild(cell);
    });
    var claimBtn = document.getElementById("login-claim");
    claimBtn.innerHTML = "";
    var cimg = document.createElement("img");
    cimg.alt = "";
    if (typeof UI_ICONS !== "undefined" && UI_ICONS.gift) cimg.src = UI_ICONS.gift;
    var cspan = document.createElement("span");
    if (TRIAL_ALL_UNLOCKED) {
      cspan.textContent = lt.trial;
      claimBtn.disabled = true;
    } else if (state.claimable) {
      cspan.textContent = lt.claim + " — " +
        loginRewardLabel(LOGIN_REWARDS[state.nextDay - 1]);
      claimBtn.disabled = false;
    } else {
      cspan.textContent = lt.claimed;
      claimBtn.disabled = true;
    }
    claimBtn.appendChild(cimg); claimBtn.appendChild(cspan);
    document.getElementById("login-later").textContent = lt.later;
  }
  function openLoginReward() {
    var screen = document.getElementById("login-screen");
    if (!screen) return;
    screen.classList.remove("hidden");
    renderLoginReward();
  }
  function closeLoginReward() {
    var screen = document.getElementById("login-screen");
    if (screen) screen.classList.add("hidden");
    renderLoginReward();
  }
  function maybeShowLoginReward() {
    if (typeof profileModalOpen === "function" && profileModalOpen()) return;
    if (typeof hagoraProfileShouldShowSetup === "function" &&
        hagoraProfileShouldShowSetup(stats)) return; // setup first
    if (TRIAL_ALL_UNLOCKED) return; // trial never grants: no daily popup
    if (typeof stats === "undefined" || !stats) return;
    var start = document.getElementById("start-screen");
    if (!start || start.classList.contains("hidden")) return;
    var today = localDateStr();
    if (loginPopupShownFor === today) return;
    var state = hagoraLoginState(stats, today);
    if (!state.claimable) return;
    loginPopupShownFor = today;
    openLoginReward();
  }
  function claimLoginReward() {
    var result = hagoraLoginClaim(stats, localDateStr(), walletDeviceId(),
      { trial: TRIAL_ALL_UNLOCKED });
    if (!result.ok) { renderLoginReward(); return; }
    stats = result.stats;
    saveStats();
    if (typeof cloudScheduleSync === "function") cloudScheduleSync();
    if (result.overflowCoins > 0) {
      document.getElementById("login-note").textContent =
        loginText().overflow(fmtNum(result.overflowCoins));
    }
    refreshStartScreen();
    renderLoginReward();
    if (result.overflowCoins > 0) {
      document.getElementById("login-note").textContent =
        loginText().overflow(fmtNum(result.overflowCoins));
    }
    setTimeout(closeLoginReward, 1400);
  }
  document.addEventListener("DOMContentLoaded", function () {
    var gift = document.getElementById("login-gift-btn");
    if (gift) gift.addEventListener("click", openLoginReward);
    var close = document.getElementById("login-close");
    if (close) close.addEventListener("click", closeLoginReward);
    var later = document.getElementById("login-later");
    if (later) later.addEventListener("click", closeLoginReward);
    var claim = document.getElementById("login-claim");
    if (claim) claim.addEventListener("click", claimLoginReward);
    var screen = document.getElementById("login-screen");
    if (screen) screen.addEventListener("click", function (e) {
      if (e.target === screen) closeLoginReward();
    });
    renderLoginReward();
    initV78();
    initV79();
    initProfile();
  });

  // ---- v7.8 close icons, stage coins, gift window, coupons (UI) ----
  var V78_TEXT = {
    ar: { close: "إغلاق", giftTitle: "هدية من دودو",
      giftSub: "عندك هدية خاصة! اضغط لاستلام عملاتك.",
      couponGiftTitle: "هدية",
      couponGiftSub: "أحسنت! كوبونك صحيح، اضغط لاستلام عملاتك.",
      claim: "استلم الهدية", later: "لاحقًا", entry: "هدية",
      claimed: function (n) { return "وصلتك الهدية! أضيفت " + n + " عملة إلى رصيدك."; },
      couponLabel: "كوبون هدية", couponHint: "عندك كوبون هدية؟ اكتبه هنا واستلم عملاتك.",
      couponPlaceholder: "اكتب الكوبون هنا", couponRedeem: "استلم",
      couponInvalid: "هذا الكوبون غير صحيح، تأكد منه وحاول مرة أخرى.",
      couponAlready: "لقد استلمت هذا الكوبون من قبل.",
      couponTrial: "الكوبونات لا تُستلم في النسخة التجريبية؛ استلمها في النسخة الأساسية.",
      couponLocked: function (s) { return "محاولات كثيرة غير صحيحة، انتظر " + s + " ثانية ثم حاول مرة أخرى."; } },
    en: { close: "Close", giftTitle: "A gift from Dodo",
      giftSub: "You have a special gift! Tap to claim your coins.",
      couponGiftTitle: "Gift",
      couponGiftSub: "Well done! Your coupon is valid, tap to claim your coins.",
      claim: "Claim gift", later: "Later", entry: "Gift",
      claimed: function (n) { return "Gift received! " + n + " coins were added to your balance."; },
      couponLabel: "Gift coupon", couponHint: "Have a gift coupon? Enter it here to claim your coins.",
      couponPlaceholder: "Enter your coupon", couponRedeem: "Redeem",
      couponInvalid: "That coupon is not valid. Check it and try again.",
      couponAlready: "You have already claimed this coupon.",
      couponTrial: "Coupons cannot be claimed in the trial; claim yours in the main version.",
      couponLocked: function (s) { return "Too many wrong tries. Wait " + s + " seconds and try again."; } },
    fr: { close: "Fermer", giftTitle: "Un cadeau de Dodo",
      giftSub: "Tu as un cadeau spécial ! Touche pour recevoir tes pièces.",
      couponGiftTitle: "Cadeau",
      couponGiftSub: "Bravo ! Ton coupon est valide, touche pour recevoir tes pièces.",
      claim: "Recevoir le cadeau", later: "Plus tard", entry: "Cadeau",
      claimed: function (n) { return "Cadeau reçu ! " + n + " pièces ont été ajoutées à ton solde."; },
      couponLabel: "Coupon cadeau", couponHint: "Tu as un coupon cadeau ? Entre-le ici pour recevoir tes pièces.",
      couponPlaceholder: "Entre ton coupon", couponRedeem: "Recevoir",
      couponInvalid: "Ce coupon n'est pas valide. Vérifie-le et réessaie.",
      couponAlready: "Tu as déjà reçu ce coupon.",
      couponTrial: "Les coupons ne se reçoivent pas dans la démo ; reçois le tien dans la version principale.",
      couponLocked: function (s) { return "Trop d'essais incorrects. Attends " + s + " secondes et réessaie."; } },
    de: { close: "Schließen", giftTitle: "Ein Geschenk von Dodo",
      giftSub: "Du hast ein besonderes Geschenk! Tippe, um deine Münzen abzuholen.",
      couponGiftTitle: "Geschenk",
      couponGiftSub: "Gut gemacht! Dein Coupon ist gültig, tippe, um deine Münzen abzuholen.",
      claim: "Geschenk abholen", later: "Später", entry: "Geschenk",
      claimed: function (n) { return "Geschenk erhalten! " + n + " Münzen wurden deinem Guthaben hinzugefügt."; },
      couponLabel: "Geschenk-Coupon", couponHint: "Hast du einen Geschenk-Coupon? Gib ihn hier ein und hole deine Münzen ab.",
      couponPlaceholder: "Coupon eingeben", couponRedeem: "Einlösen",
      couponInvalid: "Dieser Coupon ist nicht gültig. Prüfe ihn und versuche es erneut.",
      couponAlready: "Du hast diesen Coupon schon eingelöst.",
      couponTrial: "Coupons können in der Testversion nicht eingelöst werden; löse deinen in der Hauptversion ein.",
      couponLocked: function (s) { return "Zu viele falsche Versuche. Warte " + s + " Sekunden und versuche es erneut."; } },
    tr: { close: "Kapat", giftTitle: "Dodo'dan bir hediye",
      giftSub: "Özel bir hediyen var! Paranı almak için dokun.",
      couponGiftTitle: "Hediye",
      couponGiftSub: "Aferin! Kuponun geçerli, paranı almak için dokun.",
      claim: "Hediyeyi al", later: "Sonra", entry: "Hediye",
      claimed: function (n) { return "Hediye alındı! Bakiyene " + n + " para eklendi."; },
      couponLabel: "Hediye kuponu", couponHint: "Hediye kuponun var mı? Paranı almak için buraya yaz.",
      couponPlaceholder: "Kuponunu yaz", couponRedeem: "Kullan",
      couponInvalid: "Bu kupon geçerli değil. Kontrol edip tekrar dene.",
      couponAlready: "Bu kuponu zaten aldın.",
      couponTrial: "Kuponlar deneme sürümünde alınamaz; kuponunu ana sürümde al.",
      couponLocked: function (s) { return "Çok fazla yanlış deneme. " + s + " saniye bekleyip tekrar dene."; } }
  };
  function v78Text() { return V78_TEXT[LANG] || V78_TEXT.ar; }

  var UPDATE_TEXT = {
    ar: { title: "مكافأة التحديث", sub: "شكرًا لتحديثك اللعبة! هذه هديتك عن هذا الإصدار." },
    en: { title: "Update reward", sub: "Thanks for updating the game! Here is your gift for this version." },
    fr: { title: "Récompense de mise à jour", sub: "Merci d'avoir mis le jeu à jour ! Voici ton cadeau pour cette version." },
    de: { title: "Update-Belohnung", sub: "Danke für das Update! Hier ist dein Geschenk für diese Version." },
    tr: { title: "Güncelleme ödülü", sub: "Oyunu güncellediğin için teşekkürler! İşte bu sürümün hediyesi." }
  };
  function updateText() { return UPDATE_TEXT[LANG] || UPDATE_TEXT.ar; }
  function hasExistingProgress() {
    if (!stats) return false;
    if (stats.games > 0 || stats.dailyDone > 0 || best > 0) return true;
    if (stats.profile && (stats.profile.name || stats.profile.setupDone)) return true;
    if (stats.loginRewards && Object.keys(stats.loginRewards.claims || {}).length) return true;
    if ((stats.unlockedStages || []).length > 1) return true;
    return Object.keys(stats.wallet.earned || {}).some(function (k) {
      return k !== "starter-gift-2026";
    });
  }
  var updateGiftShownThisEntry = false;
  function maybeShowUpdateReward() {
    if (TRIAL_ALL_UNLOCKED || updateGiftShownThisEntry || giftPending) return;
    var start = document.getElementById("start-screen");
    if (!start || start.classList.contains("hidden")) return;
    var login = document.getElementById("login-screen");
    if (login && !login.classList.contains("hidden")) return;
    var gift = document.getElementById("gift-screen");
    if (gift && !gift.classList.contains("hidden")) return;
    if (typeof profileModalOpen === "function" && profileModalOpen()) return;
    if (typeof hagoraProfileShouldShowSetup === "function" &&
        hagoraProfileShouldShowSetup(stats)) return;
    if (!hagoraUpdateRewardEligible(stats, GAME_VERSION,
        hasExistingProgress(), TRIAL_ALL_UNLOCKED)) {
      // Fresh install (or already current): record version, no gift.
      if (hagoraVersionCmp(stats.updateRewards.seenVersion,
          GAME_VERSION) < 0 &&
          !stats.updateRewards.claimed[GAME_VERSION]) {
        stats.updateRewards.seenVersion = GAME_VERSION;
        saveStats();
      }
      return;
    }
    updateGiftShownThisEntry = true;
    openGiftWindow({ kind: "updateReward", version: GAME_VERSION });
  }

  var giftPending = null; // { kind: "dodo" } | { kind: "coupon", coupon }
  var giftShownThisEntry = false;
  function dodoGiftEligibleNow() {
    return typeof cloudUser !== "undefined" && !!cloudUser &&
      hagoraDodoGiftEligible(stats, cloudUser.uid, TRIAL_ALL_UNLOCKED);
  }
  function renderGiftEntry() {
    var btn = document.getElementById("gift-entry-btn");
    if (!btn) return;
    var show = dodoGiftEligibleNow();
    btn.hidden = !show;
    if (show) {
      var img = btn.querySelector("img");
      if (img && typeof UI_ICONS !== "undefined" && UI_ICONS.gift) {
        img.src = UI_ICONS.gift;
      }
      var label = document.getElementById("gift-entry-label");
      if (label) label.textContent = v78Text().entry;
      btn.setAttribute("aria-label", v78Text().giftTitle);
    }
  }
  function openGiftWindow(pending) {
    giftPending = pending;
    var screen = document.getElementById("gift-screen");
    if (!screen) return;
    var vt = v78Text();
    var amount = pending.kind === "updateReward" ? UPDATE_REWARD_COINS
      : pending.kind === "dodo" ? DODO_GIFT_COINS
      : pending.kind === "googleReward" ? GOOGLE_REWARD_COINS
      : pending.kind === "referral" ? REFERRAL_COINS
      : pending.kind === "referralReward" ? pending.amount
      : pending.coupon.amount;
    var rt = v79Text();
    document.getElementById("gift-title").textContent =
      pending.kind === "updateReward" ? updateText().title
      : pending.kind === "googleReward" ? profileText().rewardGiftTitle
      : pending.kind === "dodo" ? vt.giftTitle
      : pending.kind === "referral" ? rt.giftTitle
      : pending.kind === "referralReward" ? rt.rewardTitle
      : vt.couponGiftTitle;
    document.getElementById("gift-sub").textContent =
      pending.kind === "updateReward" ? updateText().sub
      : pending.kind === "googleReward" ? profileText().rewardGiftSub
      : pending.kind === "dodo" ? vt.giftSub
      : pending.kind === "referral" ? rt.giftSub
      : pending.kind === "referralReward" ? rt.rewardSub
      : vt.couponGiftSub;
    var hero = document.getElementById("gift-hero");
    if (typeof UI_ICONS !== "undefined" && UI_ICONS.gift) {
      hero.src = UI_ICONS.gift;
    }
    var coinImg = document.getElementById("gift-coin-img");
    if (coinImg) coinImg.src = COIN_ICON;
    document.getElementById("gift-amount-num").textContent =
      fmtNum(amount);
    document.getElementById("gift-amount-label").textContent =
      t("coinsShort");
    var claimBtn = document.getElementById("gift-claim");
    claimBtn.disabled = false;
    var cimg = claimBtn.querySelector("img");
    if (cimg && typeof UI_ICONS !== "undefined" && UI_ICONS.gift) {
      cimg.src = UI_ICONS.gift;
    }
    document.getElementById("gift-claim-label").textContent = vt.claim;
    document.getElementById("gift-later").textContent = vt.later;
    document.getElementById("gift-note").textContent = "";
    screen.classList.remove("hidden");
  }
  function closeGiftWindow() {
    var screen = document.getElementById("gift-screen");
    if (screen) screen.classList.add("hidden");
    giftPending = null;
    renderGiftEntry();
  }
  function maybeShowDodoGift() {
    renderGiftEntry();
    if (giftShownThisEntry || giftPending) return;
    var start = document.getElementById("start-screen");
    if (!start || start.classList.contains("hidden")) return;
    var login = document.getElementById("login-screen");
    if (login && !login.classList.contains("hidden")) return;
    if (typeof profileModalOpen === "function" && profileModalOpen()) return;
    if (typeof hagoraProfileShouldShowSetup === "function" &&
        hagoraProfileShouldShowSetup(stats)) return;
    if (!dodoGiftEligibleNow()) return;
    giftShownThisEntry = true;
    openGiftWindow({ kind: "dodo" });
  }
  function claimGiftWindow() {
    if (!giftPending) return;
    var pending = giftPending;
    if (pending.kind === "googleReward") {
      var gr = hagoraGoogleRewardClaim(stats,
        typeof cloudUser !== "undefined" && cloudUser
          ? cloudUser.uid : "", walletDeviceId(),
        { trial: TRIAL_ALL_UNLOCKED });
      if (!gr.ok) {
        document.getElementById("gift-note").textContent =
          profileText().unavailable;
        document.getElementById("gift-claim").disabled = true;
        return;
      }
      stats = gr.stats;
      saveStats();
      if (typeof cloudScheduleSync === "function") cloudScheduleSync();
      document.getElementById("gift-note").textContent =
        profileText().rewardDone(fmtNum(gr.coins), gr.tool,
          gr.overflowCoins);
      document.getElementById("gift-claim").disabled = true;
      refreshStartScreen();
      setTimeout(closeGiftWindow, 1800);
      return;
    }
    if (pending.kind === "updateReward") {
      var ur = hagoraUpdateRewardClaim(stats, pending.version,
        walletDeviceId(), { trial: TRIAL_ALL_UNLOCKED,
          hasExistingProgress: hasExistingProgress(), now: Date.now() });
      if (!ur.ok) {
        document.getElementById("gift-note").textContent =
          v78Text().couponAlready;
        document.getElementById("gift-claim").disabled = true;
        return;
      }
      stats = ur.stats;
      saveStats();
      if (typeof cloudScheduleSync === "function") cloudScheduleSync();
      document.getElementById("gift-note").textContent =
        v78Text().claimed(fmtNum(ur.coins));
      document.getElementById("gift-claim").disabled = true;
      refreshStartScreen();
      setTimeout(closeGiftWindow, 1600);
      return;
    }
    if (pending.kind === "referral") { claimReferralGift(pending); return; }
    if (pending.kind === "referralReward") {
      document.getElementById("gift-note").textContent =
        v78Text().claimed(fmtNum(pending.amount));
      document.getElementById("gift-claim").disabled = true;
      setTimeout(closeGiftWindow, 1200);
      return;
    }
    var result = pending.kind === "dodo"
      ? hagoraDodoGiftClaim(stats,
          typeof cloudUser !== "undefined" && cloudUser
            ? cloudUser.uid : "", walletDeviceId(),
          { trial: TRIAL_ALL_UNLOCKED })
      : hagoraCouponClaim(stats, pending.coupon, walletDeviceId(),
          { trial: TRIAL_ALL_UNLOCKED, requireUid: true,
            uid: typeof cloudUser !== "undefined" && cloudUser
              ? cloudUser.uid : "" });
    var vt = v78Text();
    if (!result.ok) {
      document.getElementById("gift-note").textContent =
        result.reason === "already" ? vt.couponAlready : vt.couponInvalid;
      document.getElementById("gift-claim").disabled = true;
      renderGiftEntry();
      return;
    }
    stats = result.stats;
    saveStats();
    if (typeof cloudScheduleSync === "function") cloudScheduleSync();
    document.getElementById("gift-note").textContent =
      vt.claimed(fmtNum(result.coins));
    document.getElementById("gift-claim").disabled = true;
    refreshStartScreen();
    renderThemes();
    renderGiftEntry();
    setTimeout(closeGiftWindow, 1600);
  }
  function couponGuardState() {
    try {
      var v = JSON.parse(storeGet("hagora-coupon-guard") || "null");
      return isPlainObj(v) ? v : { fails: 0, lockedUntil: 0 };
    } catch (e) { return { fails: 0, lockedUntil: 0 }; }
  }
  function couponStatus(text, good) {
    var el = document.getElementById("coupon-status");
    if (!el) return;
    el.textContent = text || "";
    el.classList.toggle("good", !!good);
  }
  function redeemCoupon() {
    var vt = v78Text();
    var earlyInput = document.getElementById("coupon-input");
    if (hagoraReferralNormalize(earlyInput ? earlyInput.value : "")) {
      redeemReferralCode(earlyInput.value);
      return;
    }
    if (TRIAL_ALL_UNLOCKED) { couponStatus(vt.couponTrial, false); return; }
    if (typeof cloudUser === "undefined" || !cloudUser) {
      // Coupons are once per account: guests must sign in first, so
      // clearing storage cannot farm them into paid unlocks.
      couponStatus(v79Text().needSignIn, false);
      return;
    }
    var now = Date.now();
    var guard = hagoraCouponAttempt(couponGuardState(), now, true);
    if (guard.locked) {
      couponStatus(vt.couponLocked(guard.retryAfterSec), false);
      return;
    }
    var input = document.getElementById("coupon-input");
    var coupon = hagoraCouponLookup(input ? input.value : "");
    if (!coupon) {
      guard = hagoraCouponAttempt(couponGuardState(), now, false);
      storeSet("hagora-coupon-guard", JSON.stringify(
        { fails: guard.fails, lockedUntil: guard.lockedUntil }));
      couponStatus(guard.locked
        ? vt.couponLocked(guard.retryAfterSec) : vt.couponInvalid, false);
      return;
    }
    storeSet("hagora-coupon-guard",
      JSON.stringify({ fails: 0, lockedUntil: 0 }));
    if (stats.coupons && stats.coupons.claimed[coupon.id]) {
      couponStatus(vt.couponAlready, false);
      return;
    }
    couponStatus("", true);
    if (input) input.value = "";
    openGiftWindow({ kind: "coupon", coupon: coupon });
  }
  function refreshV78Text() {
    var vt = v78Text();
    document.querySelectorAll("[data-v78-label]").forEach(function (btn) {
      btn.setAttribute("aria-label",
        btn.getAttribute("data-v78-label") === "back"
          ? String(t("back")).trim() : vt.close);
      btn.title = btn.getAttribute("aria-label");
    });
    setIconText("coupon-label", "gift", vt.couponLabel);
    setText("coupon-hint", vt.couponHint);
    var input = document.getElementById("coupon-input");
    if (input) input.placeholder = vt.couponPlaceholder;
    setText("coupon-redeem", vt.couponRedeem);
    renderGiftEntry();
    renderReferralSetting();
    if (giftPending) openGiftWindow(giftPending);
  }
  function initV78() {
    document.querySelectorAll("img[data-v78-close-icon]")
      .forEach(function (img) {
        if (typeof UI_ICONS !== "undefined" && UI_ICONS.close) {
          img.src = UI_ICONS.close;
        }
      });
    document.querySelectorAll("[data-v78-close]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = document.getElementById(
          btn.getAttribute("data-v78-close"));
        if (target) target.click();
      });
    });
    var giftClose = document.getElementById("gift-close");
    if (giftClose) giftClose.addEventListener("click", closeGiftWindow);
    var giftLater = document.getElementById("gift-later");
    if (giftLater) giftLater.addEventListener("click", closeGiftWindow);
    var giftClaim = document.getElementById("gift-claim");
    if (giftClaim) giftClaim.addEventListener("click", claimGiftWindow);
    var giftScreen = document.getElementById("gift-screen");
    if (giftScreen) giftScreen.addEventListener("click", function (e) {
      if (e.target === giftScreen) closeGiftWindow();
    });
    var giftEntry = document.getElementById("gift-entry-btn");
    if (giftEntry) giftEntry.addEventListener("click", function () {
      if (dodoGiftEligibleNow()) openGiftWindow({ kind: "dodo" });
    });
    var redeem = document.getElementById("coupon-redeem");
    if (redeem) redeem.addEventListener("click", redeemCoupon);
    var input = document.getElementById("coupon-input");
    if (input) input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") redeemCoupon();
    });
    refreshV78Text();
  }

  // ---- v7.9 referral codes (UI + Firestore) --------------------------
  var V79_TEXT = {
    ar: { label: "كود الدعوة الخاص بك",
      hint: "ابعته لصاحبك يكتبه في خانة الكوبون، وانتوا الاتنين تاخدوا 3000 عملة.",
      guest: "سجل دخولك بحسابك عشان يبقى عندك كود دعوة خاص بيك.",
      copy: "انسخ", share: "ابعت لصاحبك", copied: "اتنسخ الكود!",
      count: function (n, cap) { return "أصحاب سجلوا بكودك: " + n + " من " + cap + "."; },
      shareText: function (code) { return "العب معايا «عالم هجورة» واكتب كود الدعوة بتاعي " + code + " في خانة الكوبون في الإعدادات، وهناخد احنا الاتنين 3000 عملة! https://hagora-world.pages.dev/"; },
      giftTitle: "هدية دعوة",
      giftSub: "كود صاحبك صحيح! اضغط لاستلام عملاتك، وصاحبك هياخد عملاته هو كمان.",
      rewardTitle: "هدية دعوة",
      rewardSub: "صاحب سجل بكود الدعوة بتاعك! اضغط لاستلام عملاتك.",
      needSignIn: "سجل دخولك بحسابك الأول عشان تستلم هدية الدعوة.",
      self: "ده كودك انت! ابعته لصاحبك وهو يكتبه عنده.",
      already: "لقد استلمت هدية دعوة من قبل، مرة واحدة لكل حساب.",
      unavailable: "هدايا الدعوة مش متاحة دلوقتي، حاول مرة أخرى بعد شوية.",
      trial: "أكواد الدعوة لا تُستلم في النسخة التجريبية؛ استلمها في النسخة الأساسية.",
      pending: "جارٍ تجهيز كود الدعوة…",
      failed: "تعذّر تجهيز كود الدعوة. تأكد من الاتصال وحاول مرة أخرى.",
      retry: "حاول مرة أخرى" },
    en: { label: "Your invite code",
      hint: "Send it to a friend to enter in the coupon field, and you both get 3000 coins.",
      guest: "Sign in with your account to get your own invite code.",
      copy: "Copy", share: "Send to a friend", copied: "Code copied!",
      count: function (n, cap) { return "Friends who joined with your code: " + n + " of " + cap + "."; },
      shareText: function (code) { return "Play Hagora World with me and enter my invite code " + code + " in the coupon field in Settings, and we both get 3000 coins! https://hagora-world.pages.dev/"; },
      giftTitle: "Invite gift",
      giftSub: "Your friend's code is valid! Tap to claim your coins, and your friend gets theirs too.",
      rewardTitle: "Invite gift",
      rewardSub: "A friend joined with your invite code! Tap to claim your coins.",
      needSignIn: "Sign in with your account first to claim the invite gift.",
      self: "That is your own code! Send it to a friend to enter on their account.",
      already: "You have already claimed an invite gift, once per account.",
      unavailable: "Invite gifts are not available right now, please try again later.",
      trial: "Invite codes cannot be claimed in the trial; claim yours in the main version.",
      pending: "Preparing your invite code…",
      failed: "Your invite code could not be prepared. Check your connection and try again.",
      retry: "Try again" },
    fr: { label: "Ton code d'invitation",
      hint: "Envoie-le à un ami pour l'écrire dans le champ coupon, et vous recevez tous les deux 3000 pièces.",
      guest: "Connecte-toi avec ton compte pour avoir ton propre code d'invitation.",
      copy: "Copier", share: "Envoyer à un ami", copied: "Code copié !",
      count: function (n, cap) { return "Amis inscrits avec ton code : " + n + " sur " + cap + "."; },
      shareText: function (code) { return "Joue à Hagora World avec moi et écris mon code d'invitation " + code + " dans le champ coupon des réglages, et on reçoit tous les deux 3000 pièces ! https://hagora-world.pages.dev/"; },
      giftTitle: "Cadeau d'invitation",
      giftSub: "Le code de ton ami est valide ! Touche pour recevoir tes pièces, ton ami recevra les siennes aussi.",
      rewardTitle: "Cadeau d'invitation",
      rewardSub: "Un ami s'est inscrit avec ton code d'invitation ! Touche pour recevoir tes pièces.",
      needSignIn: "Connecte-toi d'abord avec ton compte pour recevoir le cadeau d'invitation.",
      self: "C'est ton propre code ! Envoie-le à un ami pour l'écrire sur son compte.",
      already: "Tu as déjà reçu un cadeau d'invitation, une fois par compte.",
      unavailable: "Les cadeaux d'invitation ne sont pas disponibles pour le moment, réessaie plus tard.",
      trial: "Les codes d'invitation ne se reçoivent pas dans la démo ; reçois le tien dans la version principale.",
      pending: "Préparation de ton code d'invitation…",
      failed: "Ton code d'invitation n'a pas pu être préparé. Vérifie ta connexion et réessaie.",
      retry: "Réessayer" },
    de: { label: "Dein Einladungscode",
      hint: "Schick ihn einem Freund, der ihn ins Coupon-Feld einträgt, und ihr bekommt beide 3000 Münzen.",
      guest: "Melde dich mit deinem Konto an, um deinen eigenen Einladungscode zu bekommen.",
      copy: "Kopieren", share: "An Freund senden", copied: "Code kopiert!",
      count: function (n, cap) { return "Freunde, die sich mit deinem Code angemeldet haben: " + n + " von " + cap + "."; },
      shareText: function (code) { return "Spiel Hagora World mit mir und trag meinen Einladungscode " + code + " ins Coupon-Feld in den Einstellungen ein, dann bekommen wir beide 3000 Münzen! https://hagora-world.pages.dev/"; },
      giftTitle: "Einladungs-Geschenk",
      giftSub: "Der Code deines Freundes ist gültig! Tippe, um deine Münzen abzuholen, dein Freund bekommt seine auch.",
      rewardTitle: "Einladungs-Geschenk",
      rewardSub: "Ein Freund hat sich mit deinem Einladungscode angemeldet! Tippe, um deine Münzen abzuholen.",
      needSignIn: "Melde dich zuerst mit deinem Konto an, um das Einladungs-Geschenk abzuholen.",
      self: "Das ist dein eigener Code! Schick ihn einem Freund, der ihn bei sich einträgt.",
      already: "Du hast schon ein Einladungs-Geschenk abgeholt, einmal pro Konto.",
      unavailable: "Einladungs-Geschenke sind gerade nicht verfügbar, versuch es später noch einmal.",
      trial: "Einladungscodes können in der Testversion nicht eingelöst werden; löse deinen in der Hauptversion ein.",
      pending: "Dein Einladungscode wird vorbereitet…",
      failed: "Dein Einladungscode konnte nicht vorbereitet werden. Prüfe deine Verbindung und versuch es noch einmal.",
      retry: "Noch einmal versuchen" },
    tr: { label: "Davet kodun",
      hint: "Bir arkadaşına gönder, kupon alanına yazsın, ikiniz de 3000 para alın.",
      guest: "Kendi davet kodunu almak için hesabınla giriş yap.",
      copy: "Kopyala", share: "Arkadaşına gönder", copied: "Kod kopyalandı!",
      count: function (n, cap) { return "Kodunla katılan arkadaşlar: " + n + " / " + cap + "."; },
      shareText: function (code) { return "Benimle Hagora World oyna ve davet kodumu " + code + " Ayarlardaki kupon alanına yaz, ikimiz de 3000 para alalım! https://hagora-world.pages.dev/"; },
      giftTitle: "Davet hediyesi",
      giftSub: "Arkadaşının kodu geçerli! Paranı almak için dokun, arkadaşın da parasını alacak.",
      rewardTitle: "Davet hediyesi",
      rewardSub: "Bir arkadaşın davet kodunla katıldı! Paranı almak için dokun.",
      needSignIn: "Davet hediyesini almak için önce hesabınla giriş yap.",
      self: "Bu senin kendi kodun! Bir arkadaşına gönder, o kendi hesabında yazsın.",
      already: "Davet hediyesini zaten aldın, hesap başına bir kez.",
      unavailable: "Davet hediyeleri şu an kullanılamıyor, lütfen sonra tekrar dene.",
      trial: "Davet kodları deneme sürümünde alınamaz; kodunu ana sürümde al.",
      pending: "Davet kodun hazırlanıyor…",
      failed: "Davet kodun hazırlanamadı. Bağlantını kontrol edip tekrar dene.",
      retry: "Tekrar dene" }
  };
  function v79Text() { return V79_TEXT[LANG] || V79_TEXT.ar; }
  var referralEnsuredForUid = "";
  var referralConfirmedCode = ""; // only shown/shared once registered
  var referralClaimBusy = false;
  var referralRewardCheckedForUid = "";
  function referralOwnCode() {
    // Only a code confirmed registered to this uid may be shown or
    // shared; an unconfirmed derivation could belong to a squatter
    // or collision owner and would reward them instead.
    return referralConfirmedCode || "";
  }
  function referralDerivedCode() {
    if (stats && stats.referral && stats.referral.ownCode) {
      return stats.referral.ownCode;
    }
    return typeof cloudUser !== "undefined" && cloudUser
      ? hagoraReferralCodeForUid(cloudUser.uid, 0) : "";
  }
  var referralStatusIsEnsure = false; // status line owned by ensure state
  function renderReferralSetting() {
    var vt = v79Text();
    setIconText("referral-label", "friend", vt.label);
    var signedIn = typeof cloudUser !== "undefined" && !!cloudUser &&
      !TRIAL_ALL_UNLOCKED;
    setText("referral-hint", signedIn ? vt.hint : vt.guest);
    var codeEl = document.getElementById("referral-own-code");
    if (codeEl) codeEl.textContent = signedIn && referralOwnCode()
      ? referralOwnCode() : "HAG-·····-·····";
    ["referral-copy", "referral-share"].forEach(function (id) {
      var btn = document.getElementById(id);
      if (!btn) return;
      btn.disabled = !signedIn || !referralOwnCode();
      var img = btn.querySelector("img");
      var friendIcon = (typeof UI_ICONS !== "undefined" && UI_ICONS.friend) ||
        (typeof START_ICONS !== "undefined" && START_ICONS.friend);
      if (img && friendIcon) img.src = friendIcon;
    });
    setText("referral-copy-label", vt.copy);
    setText("referral-share-label", vt.share);
    var n = stats && stats.referral
      ? referralRewardCount(stats.referral) : 0;
    setText("referral-count", signedIn ? vt.count(fmtNum(n),
      fmtNum(REFERRAL_CAP)) : "");
    // Never silently dead (v8.1): while registration is pending or has
    // failed, say so in the status line and offer a manual retry.
    var ensureState = referralEnsurer.state();
    var statusEl = document.getElementById("referral-status");
    if (signedIn && !referralOwnCode() && ensureState === "pending") {
      referralStatusIsEnsure = true;
      if (statusEl) statusEl.classList.remove("error");
      setText("referral-status", vt.pending);
    } else if (signedIn && !referralOwnCode() && ensureState === "error") {
      referralStatusIsEnsure = true;
      if (statusEl) statusEl.classList.add("error");
      setText("referral-status", vt.failed +
        (referralEnsurer.error() ? " [" + referralEnsurer.error() + "]" : ""));
    } else if (referralStatusIsEnsure) {
      referralStatusIsEnsure = false;
      if (statusEl) statusEl.classList.remove("error");
      setText("referral-status", "");
    }
    var retryBtn = document.getElementById("referral-retry");
    if (retryBtn) {
      var showRetry = signedIn && !referralOwnCode() &&
        ensureState === "error";
      retryBtn.classList.toggle("hidden", !showRetry);
      retryBtn.disabled = !showRetry;
    }
    setText("referral-retry-label", vt.retry);
  }
  function referralStatus(text) {
    referralStatusIsEnsure = false;
    var statusEl = document.getElementById("referral-status");
    if (statusEl) statusEl.classList.remove("error");
    setText("referral-status", text || "");
  }
  // Register referralCodes/{code} -> uid so friends can address the
  // reward (v8.1 state machine; see hagoraReferralEnsurer). Retried
  // on Settings open, foreground/online return and the retry button,
  // so one transient failure can no longer leave the code masked
  // with dead buttons and no explanation.
  var referralEnsurer = hagoraReferralEnsurer({
    get: function (code) {
      return cloudDb.collection("referralCodes").doc(code).get();
    },
    set: function (code) {
      return cloudDb.collection("referralCodes").doc(code)
        .set({ uid: cloudUser.uid, createdAt: Date.now() });
    },
    onState: function (state, code, error) {
      if (state === "confirmed" && code) {
        referralEnsuredForUid = referralEnsurer.uid();
        referralConfirmedCode = code;
        if (!stats.referral || typeof stats.referral !== "object") {
          stats.referral = sanitizeReferral(null);
        }
        if (stats.referral.ownCode !== code) {
          stats.referral.ownCode = code;
          saveStats();
          if (typeof cloudScheduleSync === "function") cloudScheduleSync();
        }
      } else {
        // Pending/error/idle: nothing confirmed to show or share, and
        // a previous account's code must never leak into this one.
        referralEnsuredForUid = "";
        referralConfirmedCode = "";
        if (state === "error") {
          try {
            console.warn("[hagora] referral code registration failed:",
              error);
          } catch (e) {}
        }
      }
      renderReferralSetting();
    }
  });
  function ensureReferralCode() { return ensureReferralCodeInner(false); }
  function ensureReferralCodeInner(dbRetried) {
    if (TRIAL_ALL_UNLOCKED || typeof cloudUser === "undefined" ||
        !cloudUser) {
      return Promise.resolve(false);
    }
    if ((typeof cloudDb === "undefined" || !cloudDb) && !dbRetried) {
      // Signed in but Firestore not ready yet: load it, then register
      // (instead of silently leaving the code masked).
      if (typeof cloudEnsureFirebase === "function") {
        return cloudEnsureFirebase().then(function () {
          return ensureReferralCodeInner(true);
        }).catch(function (err) {
          try {
            console.warn("[hagora] referral code registration failed:",
              referralErrorCode(err));
          } catch (e) {}
          return false;
        });
      }
      return Promise.resolve(false);
    }
    if (typeof cloudDb === "undefined" || !cloudDb) {
      return Promise.resolve(false);
    }
    if (!stats.referral || typeof stats.referral !== "object") {
      stats.referral = sanitizeReferral(null);
    }
    return referralEnsurer.ensure(cloudUser.uid,
      stats.referral.ownCode || "").then(function (r) { return r.ok; });
  }
  // Retry hook for Settings open / foreground / online return: only
  // when signed in and not yet confirmed (pending shares the attempt).
  function referralRetryIfNeeded() {
    if (TRIAL_ALL_UNLOCKED || typeof cloudUser === "undefined" ||
        !cloudUser || referralOwnCode()) {
      return;
    }
    ensureReferralCode();
  }
  // Referrer discovery: referrals addressed to me, self-grant once
  // per friend (cap 10), gift window for the new coins.
  function checkReferralRewards() {
    if (TRIAL_ALL_UNLOCKED || typeof cloudUser === "undefined" ||
        !cloudUser || typeof cloudDb === "undefined" || !cloudDb) {
      return Promise.resolve(false);
    }
    var uid = cloudUser.uid;
    var lastCheck = referralRewardCheckedForUid.split("|");
    if (lastCheck[0] === uid && Date.now() - (+lastCheck[1] || 0) < 60000) {
      return Promise.resolve(false);
    }
    referralRewardCheckedForUid = uid + "|" + Date.now();
    return cloudDb.collection("referrals")
      .where("referrerUid", "==", uid).limit(50).get()
      .then(function (snap) {
        var refereeUids = [];
        snap.forEach(function (doc) {
          var data = doc.data() || {};
          if (data.refereeUid) refereeUids.push(data.refereeUid);
        });
        var result = hagoraReferralReward(stats, refereeUids,
          { uid: uid, trial: TRIAL_ALL_UNLOCKED });
        renderReferralSetting();
        if (!result.ok) return false;
        stats = result.stats;
        saveStats();
        if (typeof cloudScheduleSync === "function") cloudScheduleSync();
        refreshStartScreen();
        renderReferralSetting();
        var start = document.getElementById("start-screen");
        if (start && !start.classList.contains("hidden") && !giftPending) {
          openGiftWindow({ kind: "referralReward",
            amount: result.coins });
        }
        return true;
      }).catch(function () {
        referralRewardCheckedForUid = "";
        return false;
      });
  }
  function recoverReferralClaim() {
    // Crash between creating referrals/{uid} and the local grant:
    // the server record exists, so grant locally from it (once).
    if (TRIAL_ALL_UNLOCKED || typeof cloudUser === "undefined" ||
        !cloudUser || typeof cloudDb === "undefined" || !cloudDb ||
        (stats.referral && stats.referral.claimed)) {
      return Promise.resolve(false);
    }
    var uid = cloudUser.uid;
    return cloudDb.collection("referrals").doc(uid).get()
      .then(function (snap) {
        if (!snap || !snap.exists) return false;
        var data = snap.data() || {};
        if (!data.referrerUid || data.referrerUid === uid) return false;
        var result = hagoraReferralClaim(stats,
          { code: data.code, referrerUid: data.referrerUid, uid: uid },
          walletDeviceId(), { trial: TRIAL_ALL_UNLOCKED });
        if (!result.ok) return false;
        stats = result.stats; saveStats();
        if (typeof cloudScheduleSync === "function") cloudScheduleSync();
        refreshStartScreen(); renderThemes();
        return true;
      }).catch(function () { return false; });
  }
  function referralOnSignedIn() {
    renderReferralSetting();
    ensureReferralCode().then(function () {
      return recoverReferralClaim();
    }).then(function () {
      return checkReferralRewards();
    });
  }
  // Referee entry from the coupon field. Returns true when the input
  // was a referral code (handled here), false to fall through to the
  // gift-coupon path.
  function redeemReferralCode(raw) {
    var code = hagoraReferralNormalize(raw);
    if (!code) return false;
    var vt = v79Text();
    if (TRIAL_ALL_UNLOCKED) { couponStatus(vt.trial, false); return true; }
    if (typeof cloudUser === "undefined" || !cloudUser) {
      couponStatus(vt.needSignIn, false);
      return true;
    }
    var now = Date.now();
    var guard = hagoraCouponAttempt(couponGuardState(), now, true);
    if (guard.locked) {
      couponStatus(v78Text().couponLocked(guard.retryAfterSec), false);
      return true;
    }
    if (stats.referral && stats.referral.claimed) {
      couponStatus(vt.already, false);
      return true;
    }
    if (code === referralOwnCode() || code === referralDerivedCode() ||
        code === hagoraReferralCodeForUid(cloudUser.uid, 0)) {
      couponStatus(vt.self, false);
      return true;
    }
    if (typeof cloudDb === "undefined" || !cloudDb) {
      couponStatus(vt.unavailable, false);
      return true;
    }
    couponStatus("", true);
    cloudDb.collection("referralCodes").doc(code).get()
      .then(function (snap) {
        if (!snap || !snap.exists || !(snap.data() || {}).uid) {
          var g = hagoraCouponAttempt(couponGuardState(), Date.now(),
            false);
          storeSet("hagora-coupon-guard", JSON.stringify(
            { fails: g.fails, lockedUntil: g.lockedUntil }));
          couponStatus(g.locked
            ? v78Text().couponLocked(g.retryAfterSec)
            : v78Text().couponInvalid, false);
          return;
        }
        var referrerUid = snap.data().uid;
        if (referrerUid === cloudUser.uid) {
          couponStatus(vt.self, false);
          return;
        }
        storeSet("hagora-coupon-guard",
          JSON.stringify({ fails: 0, lockedUntil: 0 }));
        var input = document.getElementById("coupon-input");
        if (input) input.value = "";
        openGiftWindow({ kind: "referral", code: code,
          referrerUid: referrerUid });
      }).catch(function () {
        // Rules not published yet / offline: friendly, no grant,
        // gift coupons keep working.
        couponStatus(vt.unavailable, false);
      });
    return true;
  }
  function claimReferralGift(pending) {
    if (referralClaimBusy) return;
    referralClaimBusy = true;
    document.getElementById("gift-claim").disabled = true;
    var vt = v79Text();
    var uid = typeof cloudUser !== "undefined" && cloudUser
      ? cloudUser.uid : "";
    if (!uid || typeof cloudDb === "undefined" || !cloudDb) {
      referralClaimBusy = false;
      document.getElementById("gift-claim").disabled = false;
      document.getElementById("gift-note").textContent = vt.unavailable;
      return;
    }
    var ref = cloudDb.collection("referrals").doc(uid);
    var record = { referrerUid: pending.referrerUid, refereeUid: uid,
      code: pending.code, amount: REFERRAL_COINS,
      createdAt: Date.now() };
    cloudDb.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        if (snap && snap.exists) {
          var err = new Error("already");
          err.code = "hagora-already";
          throw err;
        }
        tx.set(ref, record);
      });
    }).then(function () {
      referralClaimBusy = false;
      var result = hagoraReferralClaim(stats,
        { code: pending.code, referrerUid: pending.referrerUid,
          uid: uid }, walletDeviceId(), { trial: TRIAL_ALL_UNLOCKED });
      if (!result.ok) {
        document.getElementById("gift-note").textContent =
          result.reason === "already" ? vt.already : vt.unavailable;
        document.getElementById("gift-claim").disabled = true;
        return;
      }
      stats = result.stats;
      saveStats();
      if (typeof cloudScheduleSync === "function") cloudScheduleSync();
      document.getElementById("gift-note").textContent =
        v78Text().claimed(fmtNum(result.coins));
      document.getElementById("gift-claim").disabled = true;
      refreshStartScreen();
      renderThemes();
      setTimeout(closeGiftWindow, 1600);
    }).catch(function (err) {
      referralClaimBusy = false;
      if (err && err.code === "hagora-already") {
        // Server record exists: recover the local grant if missing
        // (crash between create and grant), else truly already.
        recoverReferralClaim().then(function (granted) {
          document.getElementById("gift-note").textContent = granted
            ? v78Text().claimed(fmtNum(REFERRAL_COINS)) : vt.already;
          document.getElementById("gift-claim").disabled = true;
          if (granted) { refreshStartScreen(); renderThemes(); }
        });
        return;
      }
      document.getElementById("gift-note").textContent = vt.unavailable;
      document.getElementById("gift-claim").disabled = false;
    });
  }
  function initV79() {
    var copy = document.getElementById("referral-copy");
    if (copy) copy.addEventListener("click", function () {
      var code = referralOwnCode();
      if (!code) return;
      function done() { referralStatus(v79Text().copied); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done, function () {
          referralStatus(code);
        });
      } else {
        referralStatus(code);
      }
    });
    var share = document.getElementById("referral-share");
    if (share) share.addEventListener("click", function () {
      var code = referralOwnCode();
      if (!code) return;
      var text = v79Text().shareText(code);
      if (window.Android && Android.shareText) {
        Android.shareText(text);
      } else if (navigator.share) {
        navigator.share({ text: text }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          referralStatus(v79Text().copied);
        }, function () { referralStatus(code); });
      } else {
        referralStatus(code);
      }
    });
    var retry = document.getElementById("referral-retry");
    if (retry) retry.addEventListener("click", function () {
      ensureReferralCode();
    });
    if (!referralListenersBound) {
