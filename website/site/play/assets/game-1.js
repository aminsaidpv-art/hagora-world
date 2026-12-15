  function t(key) { return STR[LANG][key]; }
  var LOCALES = { ar: "ar-EG-u-nu-latn", en: "en-US", fr: "fr-FR", de: "de-DE", tr: "tr-TR" };
  function fmtNum(n) {
    return (isFinite(n) ? Number(n) : 0).toLocaleString(LOCALES[LANG] || "ar-EG-u-nu-latn");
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
  var SHAPE_FR = {
    "كرز": "Cerise", "فراولة": "Fraise", "عنب": "Raisin", "يوسفي": "Mandarine",
    "كاكا": "Kaki", "تفاح": "Pomme", "كمثرى": "Poire", "خوخ": "Pêche",
    "أناناس": "Ananas", "شمام": "Melon", "بطيخ": "Pastèque",
    "صدفة": "Coquillage", "جمبري": "Crevette", "سلطعون": "Crabe", "سمكة": "Poisson",
    "سمكة منتفخة": "Poisson-globe", "أخطبوط": "Pieuvre", "حبار": "Calamar",
    "سلحفاة": "Tortue", "قرش": "Requin", "دولفين": "Dauphin", "حوت": "Baleine",
    "تمرة": "Datte", "عقرب": "Scorpion", "سحلية": "Lézard", "ثعبان": "Serpent",
    "صبار صغير": "Petit cactus", "نخلة": "Palmier", "جمل": "Chameau",
    "شمس": "Soleil", "خيمة": "Tente", "واحة": "Oasis", "هرم": "Pyramide",
    "نجمة صغيرة": "Petite étoile", "هلال": "Croissant de lune", "قمر كامل": "Pleine lune",
    "رائد فضاء": "Astronaute", "طبق طائر": "OVNI", "صاروخ": "Fusée",
    "كوكب صغير": "Petite planète", "كوكب الأرض": "Terre", "زحل": "Saturne",
    "الشمس": "Le Soleil", "مجرة": "Galaxie",
    "ندفة تلج": "Flocon de neige", "بومة": "Chouette", "بطريق": "Pingouin", "فقمة": "Phoque",
    "رنة": "Renne", "دب قطبي": "Ours polaire", "رجل التلج": "Bonhomme de neige",
    "بيت إسكيمو": "Igloo", "جبل تلج": "Iceberg", "بابا نويل": "Père Noël",
    "زلاجة بابا نويل": "Traîneau du Père Noël",
    "بونبوني": "Bonbon", "مصاصة": "Sucette", "كوكيز": "Biscuit",
    "آيس كريم": "Glace", "شوكولاتة": "Chocolat", "كب كيك": "Cupcake",
    "بان كيك": "Pancakes", "كيكة فراولة": "Gâteau à la fraise",
    "كريم كراميل": "Crème caramel", "تورتة": "Gâteau", "تاج الحلويات": "Couronne des douceurs",
    "عباد الشمس": "Tournesol", "بيضة": "Œuf", "كتكوت": "Poussin", "بطة": "Canard",
    "أرنب": "Lapin", "ماعز": "Chèvre", "خروف": "Mouton", "حمار": "Âne",
    "بقرة": "Vache", "حصان": "Cheval", "جرار": "Tracteur",
    "دودة": "Chenille", "فراشة": "Papillon", "ضفدع": "Grenouille",
    "ببغاء": "Perroquet", "قرد": "Singe", "حمار وحشي": "Zèbre",
    "زرافة": "Girafe", "فرس النهر": "Hippopotame", "فيل": "Éléphant",
    "نمر": "Tigre", "أسد": "Lion"
  };
  var SHAPE_DE = {
    "كرز": "Kirsche", "فراولة": "Erdbeere", "عنب": "Trauben", "يوسفي": "Mandarine",
    "كاكا": "Kaki", "تفاح": "Apfel", "كمثرى": "Birne", "خوخ": "Pfirsich",
    "أناناس": "Ananas", "شمام": "Melone", "بطيخ": "Wassermelone",
    "صدفة": "Muschel", "جمبري": "Garnele", "سلطعون": "Krabbe", "سمكة": "Fisch",
    "سمكة منتفخة": "Kugelfisch", "أخطبوط": "Oktopus", "حبار": "Tintenfisch",
    "سلحفاة": "Schildkröte", "قرش": "Hai", "دولفين": "Delfin", "حوت": "Wal",
    "تمرة": "Dattel", "عقرب": "Skorpion", "سحلية": "Eidechse", "ثعبان": "Schlange",
    "صبار صغير": "Kleiner Kaktus", "نخلة": "Palme", "جمل": "Kamel",
    "شمس": "Sonne", "خيمة": "Zelt", "واحة": "Oase", "هرم": "Pyramide",
    "نجمة صغيرة": "Kleiner Stern", "هلال": "Mondsichel", "قمر كامل": "Vollmond",
    "رائد فضاء": "Astronaut", "طبق طائر": "UFO", "صاروخ": "Rakete",
    "كوكب صغير": "Kleiner Planet", "كوكب الأرض": "Erde", "زحل": "Saturn",
    "الشمس": "Die Sonne", "مجرة": "Galaxie",
    "ندفة تلج": "Schneeflocke", "بومة": "Eule", "بطريق": "Pinguin", "فقمة": "Robbe",
    "رنة": "Rentier", "دب قطبي": "Eisbär", "رجل التلج": "Schneemann",
    "بيت إسكيمو": "Iglu", "جبل تلج": "Eisberg", "بابا نويل": "Weihnachtsmann",
    "زلاجة بابا نويل": "Schlitten des Weihnachtsmanns",
    "بونبوني": "Bonbon", "مصاصة": "Lutscher", "كوكيز": "Keks",
    "آيس كريم": "Eiscreme", "شوكولاتة": "Schokolade", "كب كيك": "Cupcake",
    "بان كيك": "Pfannkuchen", "كيكة فراولة": "Erdbeerkuchen",
    "كريم كراميل": "Crème caramel", "تورتة": "Kuchen", "تاج الحلويات": "Süßigkeitenkrone",
    "عباد الشمس": "Sonnenblume", "بيضة": "Ei", "كتكوت": "Küken", "بطة": "Ente",
    "أرنب": "Hase", "ماعز": "Ziege", "خروف": "Schaf", "حمار": "Esel",
    "بقرة": "Kuh", "حصان": "Pferd", "جرار": "Traktor",
    "دودة": "Raupe", "فراشة": "Schmetterling", "ضفدع": "Frosch",
    "ببغاء": "Papagei", "قرد": "Affe", "حمار وحشي": "Zebra",
    "زرافة": "Giraffe", "فرس النهر": "Nilpferd", "فيل": "Elefant",
    "نمر": "Tiger", "أسد": "Löwe"
  };
  var SHAPE_TR = {
    "كرز": "Kiraz",
    "فراولة": "Çilek",
    "عنب": "Üzüm",
    "يوسفي": "Mandalina",
    "كاكا": "Trabzon hurması",
    "تفاح": "Elma",
    "كمثرى": "Armut",
    "خوخ": "Şeftali",
    "أناناس": "Ananas",
    "شمام": "Kavun",
    "بطيخ": "Karpuz",
    "صدفة": "Deniz kabuğu",
    "جمبري": "Karides",
    "سلطعون": "Yengeç",
    "سمكة": "Balık",
    "سمكة منتفخة": "Kirpi balığı",
    "أخطبوط": "Ahtapot",
    "حبار": "Kalamar",
    "سلحفاة": "Kaplumbağa",
    "قرش": "Köpek balığı",
    "دولفين": "Yunus",
    "حوت": "Balina",
    "تمرة": "Hurma",
    "عقرب": "Akrep",
    "سحلية": "Kertenkele",
    "ثعبان": "Yılan",
    "صبار صغير": "Küçük kaktüs",
    "نخلة": "Palmiye",
    "جمل": "Deve",
    "شمس": "Güneş",
    "خيمة": "Çadır",
    "واحة": "Vaha",
    "هرم": "Piramit",
    "نجمة صغيرة": "Küçük yıldız",
    "هلال": "Hilal",
    "قمر كامل": "Dolunay",
    "رائد فضاء": "Astronot",
    "طبق طائر": "UFO",
    "صاروخ": "Roket",
    "كوكب صغير": "Küçük gezegen",
    "كوكب الأرض": "Dünya",
    "زحل": "Satürn",
    "الشمس": "Güneş",
    "مجرة": "Galaksi",
    "ندفة تلج": "Kar tanesi",
    "بومة": "Baykuş",
    "بطريق": "Penguen",
    "فقمة": "Fok",
    "رنة": "Ren geyiği",
    "دب قطبي": "Kutup ayısı",
    "رجل التلج": "Kardan adam",
    "بيت إسكيمو": "İglo",
    "جبل تلج": "Buzdağı",
    "بابا نويل": "Noel Baba",
    "زلاجة بابا نويل": "Noel Baba’nın kızağı",
    "بونبوني": "Şeker",
    "مصاصة": "Lolipop",
    "كوكيز": "Kurabiye",
    "آيس كريم": "Dondurma",
    "شوكولاتة": "Çikolata",
    "كب كيك": "Kekçik",
    "بان كيك": "Pankek",
    "كيكة فراولة": "Çilekli pasta",
    "كريم كراميل": "Krem karamel",
    "تورتة": "Pasta",
    "تاج الحلويات": "Tatlılar tacı",
    "عباد الشمس": "Ayçiçeği",
    "بيضة": "Yumurta",
    "كتكوت": "Civciv",
    "بطة": "Ördek",
    "أرنب": "Tavşan",
    "ماعز": "Keçi",
    "خروف": "Koyun",
    "حمار": "Eşek",
    "بقرة": "İnek",
    "حصان": "At",
    "جرار": "Traktör",
    "دودة": "Tırtıl",
    "فراشة": "Kelebek",
    "ضفدع": "Kurbağa",
    "ببغاء": "Papağan",
    "قرد": "Maymun",
    "حمار وحشي": "Zebra",
    "زرافة": "Zürafa",
    "فرس النهر": "Su aygırı",
    "فيل": "Fil",
    "نمر": "Kaplan",
    "أسد": "Aslan"
  };
  function shapeName(name) {
    if (LANG === "en") return SHAPE_EN[name] || name;
    if (LANG === "fr") return SHAPE_FR[name] || name;
    if (LANG === "de") return SHAPE_DE[name] || name;
    if (LANG === "tr") return SHAPE_TR[name] || name;
    return SHAPE_AR[name] || name;
  }
  // v7.3 stage order (Amin): garden, farm, sea, desert, jungle,
  // snow, night, sweets. Stage ids and all per-stage data are keyed
  // by id and unchanged; only display order + next-unlock change.
  var STAGE_NAMES = {
    ar: { "": "الحديقة", "theme-farm": "المزرعة", "theme-sea": "البحر",
          "theme-desert": "الصحراء", "theme-jungle": "الغابة",
          "theme-snow": "الثلج", "theme-night": "الليل والنجوم",
          "theme-candy": "الحلويات" },
    en: { "": "Garden", "theme-farm": "Farm", "theme-sea": "Sea",
          "theme-desert": "Desert", "theme-jungle": "Jungle",
          "theme-snow": "Snow", "theme-night": "Night & Stars",
          "theme-candy": "Sweets" },
    fr: { "": "Jardin", "theme-farm": "Ferme", "theme-sea": "Mer",
          "theme-desert": "Désert", "theme-jungle": "Jungle",
          "theme-snow": "Neige", "theme-night": "Nuit et étoiles",
          "theme-candy": "Douceurs" },
    de: { "": "Garten", "theme-farm": "Bauernhof", "theme-sea": "Meer",
          "theme-desert": "Wüste", "theme-jungle": "Dschungel",
          "theme-snow": "Schnee", "theme-night": "Nacht & Sterne",
          "theme-candy": "Süßigkeiten" },
    tr: { "": "Bahçe", "theme-farm": "Çiftlik", "theme-sea": "Deniz",
          "theme-desert": "Çöl", "theme-jungle": "Orman",
          "theme-snow": "Kar", "theme-night": "Gece ve Yıldızlar",
          "theme-candy": "Tatlılar" }
  };
  function stageName(id) { return STAGE_NAMES[LANG][id] || id; }

// Daily challenge date is the Africa/Cairo calendar date for every
// player (v7.3), so travelling players get the same daily/seed and
// done-date as Egypt. Migration: a stored daily-best/run date from
// device-local time simply compares unequal for at most one day
// (challenge can be replayed); no progress is lost.
function hagoraCairoDateStr(ms) {
  try {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo", year: "numeric",
      month: "2-digit", day: "2-digit"
    }).formatToParts(new Date(isFinite(ms) ? ms : Date.now()));
    var v = {};
    parts.forEach(function (p) { v[p.type] = p.value; });
    if (v.year && v.month && v.day) return v.year + "-" + v.month + "-" + v.day;
  } catch (e) {}
  var d = new Date(isFinite(ms) ? ms : Date.now());
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
    "-" + String(d.getDate()).padStart(2, "0");
}
function localDateStr() { return hagoraCairoDateStr(Date.now()); }
var dailyMode = false, dailySeed = 0, dailyIndex = 0, dailyDateStr = "";
  var dailyGoalLevel = 8, dailyDropsLeft = 0, dailyStageId = "";
  var dailyCard = "medium";
  var STAGE_IDS = ["", "theme-farm", "theme-sea", "theme-desert",
                   "theme-jungle", "theme-snow", "theme-night", "theme-candy"];
  // Pre-v7.3 order, kept only for the one-time unlock migration and
  // for friend-challenge codes (stage index in the code is stable).
  var LEGACY_STAGE_IDS = ["", "theme-sea", "theme-desert", "theme-night",
                          "theme-snow", "theme-candy", "theme-farm", "theme-jungle"];
  function dailySeedFor(dateStr) {
    var seed = 0, str = String(dateStr || "");
    for (var i = 0; i < str.length; i++) seed = (Math.imul(seed, 31) + str.charCodeAt(i)) >>> 0;
    return seed;
  }
  // Pure: same date + same unlocked-stage list => same challenge.
  // The stage rotates through the player's actually-unlocked stages
  // in the v7.3 order.
  function dailyChallengeForStages(dateStr, stageIds) {
    var seed = dailySeedFor(dateStr);
    var ids = (Array.isArray(stageIds) && stageIds.length)
      ? stageIds.filter(function (id) { return STAGE_IDS.indexOf(id) >= 0; })
      : [""];
    if (!ids.length) ids = [""];
    var stageId = ids[seed % ids.length];
    // v8.1 easier (Amin): target one level lower and drops +25%.
    // Old: level 7/8/9, drops 68/72/76. New: level 6/7/8 (floor 6),
    // drops round((40 + 4*level) * 1.25) = 80/85/90. Seed, stage
    // rotation and drop sequence are unchanged, so the same date
    // gives the same challenge on every device.
    var level = 6 + ((seed >>> 3) % 3); // 6, 7 or 8 (unsigned shift: seed can exceed 2^31)
    return { seed: seed, stageId: stageId, level: level,
      drops: Math.round((40 + level * 4) * 1.25),
      date: String(dateStr || "") };
  }
  function dailyChallengeFor(dateStr, unlockedCount) {
    var count = Math.max(1, Math.min(STAGE_IDS.length, Math.floor(unlockedCount) || 1));
    return dailyChallengeForStages(dateStr, STAGE_IDS.slice(0, count));
  }

  // ---- v8.1 daily prize (pure) --------------------------------------
  // First completion of the day pays 100 coins + 1 tool rotating
  // deterministically by date; repeat same-day completions pay no
  // duplicate prize. A tool already at the owned cap converts to its
  // shop price in coins (same rule as login rewards). Trial: no grant.
  var DAILY_PRIZE_COINS = 100;
  var DAILY_PRIZE_TOOLS = ["hammer", "bomb", "swap", "shake", "shrink"];
  function hagoraDailyPrizeFor(dateStr) {
    return { coins: DAILY_PRIZE_COINS,
      tool: DAILY_PRIZE_TOOLS[dailySeedFor(dateStr) %
        DAILY_PRIZE_TOOLS.length] };
  }
  function hagoraDailyPrizeClaim(statsData, dateStr, deviceId, opts) {
    var out = sanitizeStatsData(statsData);
    var prize = hagoraDailyPrizeFor(dateStr);
    if (opts && opts.trial) {
      return { ok: false, reason: "trial", coins: 0, tool: "",
        overflowCoins: 0, prize: prize, stats: out };
    }
    if (opts && opts.alreadyWon) {
      return { ok: false, reason: "already", coins: 0, tool: "",
        overflowCoins: 0, prize: prize, stats: out };
    }
    var dev = String(deviceId || "device").slice(0, 64) || "device";
    var coins = prize.coins, toolGranted = "", overflowCoins = 0;
    if (walletOwned(out.wallet, prize.tool) >= SHOP_OWNED_CAP) {
      overflowCoins = (SHOP_PRICES && SHOP_PRICES[prize.tool]) || 0;
      coins += overflowCoins;
    } else {
      toolGranted = prize.tool;
      if (!isPlainObj(out.wallet.bought[dev])) {
        out.wallet.bought[dev] = { hammer: 0, bomb: 0, swap: 0,
          shake: 0, shrink: 0 };
      }
      out.wallet.bought[dev][prize.tool] =
        (out.wallet.bought[dev][prize.tool] || 0) + 1;
    }
    out.wallet.earned[dev] = (out.wallet.earned[dev] || 0) + coins;
    return { ok: true, reason: "claimed", coins: coins,
      tool: toolGranted, overflowCoins: overflowCoins, prize: prize,
      balance: walletBalance(out.wallet), stats: out };
  }

  // ---- v8.5 challenge cards: 3 daily + weekly (pure) -----------------
  // Easy 50 coins; medium = the legacy daily (same seed/stage/level/
  // drops, 100 + rotating tool) so today's progress carries over;
  // hard 200 + rotating tool. Weekly: complete 9 daily cards in the
  // Africa/Cairo week (Mon-Sun) for 500 coins + hammer + bomb.
  // Prizes use synthetic wallet keys (grant-daily-<date>-<card>,
  // grant-weekly-<monday>) merged by max, so two devices completing
  // the same card/week grant exactly once. Trial grants nothing.
  var CHAL_CARDS = ["easy", "medium", "hard"];
  var CHAL_PRIZES = { easy: { coins: 50, tool: "" },
    medium: { coins: 100, tool: "rotate" },
    hard: { coins: 200, tool: "rotate" } };
  var WEEKLY_GOAL = 9, WEEKLY_COINS = 500;
  var WEEKLY_TOOLS = ["hammer", "bomb"];
  function hagoraWeekStart(dateStr) {
    var p = String(dateStr || "").split("-");
    if (p.length !== 3) return "";
    var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    if (isNaN(d.getTime())) return "";
    var back = (d.getUTCDay() + 6) % 7; // Monday = 0
    d.setUTCDate(d.getUTCDate() - back);
    return d.getUTCFullYear() + "-" +
      String(d.getUTCMonth() + 1).padStart(2, "0") + "-" +
      String(d.getUTCDate()).padStart(2, "0");
  }
  function hagoraDailyCardsFor(dateStr, stageIds) {
    var ids = (Array.isArray(stageIds) && stageIds.length)
      ? stageIds.filter(function (id) { return STAGE_IDS.indexOf(id) >= 0; })
      : [""];
    if (!ids.length) ids = [""];
    var seed = dailySeedFor(dateStr);
    var med = dailyChallengeForStages(dateStr, ids);
    function pick(off) { return ids[(seed + off) % ids.length]; }
    var easyLevel = 5 + ((seed >>> 5) % 2);        // 5 or 6
    var hardLevel = 8 + ((seed >>> 7) % 2);        // 8 or 9
    return [
      { card: "easy", seed: (seed ^ 0x9e3779b9) >>> 0,
        stageId: pick(1), level: easyLevel, drops: 70,
        date: String(dateStr || "") },
      { card: "medium", seed: med.seed, stageId: med.stageId,
        level: med.level, drops: med.drops, date: med.date },
      { card: "hard", seed: (seed ^ 0x85ebca6b) >>> 0,
        stageId: pick(2), level: hardLevel, drops: 95,
        date: String(dateStr || "") }
    ];
  }
  function hagoraCardPrizeFor(dateStr, card) {
    var base = CHAL_PRIZES[card] || CHAL_PRIZES.medium;
    var tool = "";
    if (base.tool === "rotate") {
      var idx = dailySeedFor(dateStr) % DAILY_PRIZE_TOOLS.length;
      if (card === "hard") idx = (idx + 2) % DAILY_PRIZE_TOOLS.length;
      tool = DAILY_PRIZE_TOOLS[idx];
    }
    return { coins: base.coins, tool: tool };
  }
  function sanitizeChallenges(v) {
    v = isPlainObj(v) ? v : {};
    var out = { daily: { date: "", cards: {} },
      weekly: { week: "", done: {}, claimed: null } };
    var d = isPlainObj(v.daily) ? v.daily : {};
    if (/^\d{4}-\d{2}-\d{2}$/.test(d.date || "")) out.daily.date = d.date;
    CHAL_CARDS.forEach(function (c) {
      var raw = isPlainObj(d.cards) && isPlainObj(d.cards[c]) ? d.cards[c] : {};
      out.daily.cards[c] = { best: clampInt(raw.best, 0, 10000000, 0),
        won: raw.won === true };
    });
    var w = isPlainObj(v.weekly) ? v.weekly : {};
    if (/^\d{4}-\d{2}-\d{2}$/.test(w.week || "")) out.weekly.week = w.week;
    if (isPlainObj(w.done)) {
      Object.keys(w.done).sort().slice(0, 21).forEach(function (k) {
        if (/^\d{4}-\d{2}-\d{2}:(easy|medium|hard)$/.test(k) && w.done[k]) {
          out.weekly.done[k] = true;
        }
      });
    }
    if (isPlainObj(w.claimed)) {
      out.weekly.claimed = {
        dev: String(w.claimed.dev || "").slice(0, 64),
        at: clampInt(w.claimed.at, 0, 4102444800000, 0) };
    }
    return out;
  }
  function mergeChallenges(a, b) {
    a = sanitizeChallenges(a); b = sanitizeChallenges(b);
    var out = sanitizeChallenges(null);
    // Daily: later date wins; same date merges per card.
    var src = a.daily.date >= b.daily.date ? a : b;
    var other = src === a ? b : a;
    out.daily.date = src.daily.date;
    CHAL_CARDS.forEach(function (c) {
      var s = src.daily.cards[c];
      var o = other.daily.date === src.daily.date
        ? other.daily.cards[c] : { best: 0, won: false };
      out.daily.cards[c] = { best: Math.max(s.best, o.best),
        won: s.won || o.won };
    });
    // Weekly: later week wins; same week unions completions.
    var wsrc = a.weekly.week >= b.weekly.week ? a : b;
    var wother = wsrc === a ? b : a;
    out.weekly.week = wsrc.weekly.week;
    out.weekly.done = {};
    [wsrc, wother].forEach(function (s) {
      if (s.weekly.week !== out.weekly.week) return;
      Object.keys(s.weekly.done).forEach(function (k) {
        out.weekly.done[k] = true;
      });
    });
    var claims = [a.weekly, b.weekly].filter(function (w) {
      return w.week === out.weekly.week && w.claimed;
    }).map(function (w) { return w.claimed; });
    if (claims.length) {
      claims.sort(function (x, y) { return (x.at || 0) - (y.at || 0); });
      out.weekly.claimed = claims[0];
    }
    return out;
  }
  function hagoraWeeklyProgress(challenges, dateStr) {
    var c = sanitizeChallenges(challenges);
    var week = hagoraWeekStart(dateStr);
    var done = c.weekly.week === week
      ? Object.keys(c.weekly.done).length : 0;
    return { week: week, done: Math.min(done, WEEKLY_GOAL),
      goal: WEEKLY_GOAL,
      claimed: !!(c.weekly.week === week && c.weekly.claimed),
      ready: done >= WEEKLY_GOAL &&
        !(c.weekly.week === week && c.weekly.claimed) };
  }
  // Grant coins+tools under a synthetic key; cap overflow -> coins.
  function hagoraGrantPrize(out, key, coins, tools) {
    var grantedTools = [], overflow = 0;
    (tools || []).forEach(function (tool) {
      if (!tool) return;
      if (walletOwned(out.wallet, tool) >= SHOP_OWNED_CAP) {
        overflow += (SHOP_PRICES && SHOP_PRICES[tool]) || 0;
      } else {
        if (!isPlainObj(out.wallet.bought[key])) {
          out.wallet.bought[key] = { hammer: 0, bomb: 0, swap: 0,
            shake: 0, shrink: 0 };
        }
        out.wallet.bought[key][tool] =
          Math.max(out.wallet.bought[key][tool] || 0, 1);
        grantedTools.push(tool);
      }
    });
    var total = coins + overflow;
    out.wallet.earned[key] = Math.max(out.wallet.earned[key] || 0, total);
    return { coins: total, tools: grantedTools, overflowCoins: overflow };
  }
  // First completion of a daily card: record + prize + weekly progress.
  function hagoraCardComplete(statsData, dateStr, card, scoreVal, opts) {
    var out = sanitizeStatsData(statsData);
    if (CHAL_CARDS.indexOf(card) < 0) card = "medium";
    var c = out.challenges;
    if (c.daily.date !== dateStr) {
      c.daily = { date: dateStr, cards: {} };
      CHAL_CARDS.forEach(function (x) {
        c.daily.cards[x] = { best: 0, won: false };
      });
    }
    var slot = c.daily.cards[card];
    slot.best = Math.max(slot.best, clampInt(scoreVal, 0, 10000000, 0));
    var first = !slot.won;
    slot.won = true;
    var week = hagoraWeekStart(dateStr);
    if (c.weekly.week !== week) {
      c.weekly = { week: week, done: {}, claimed: null };
    }
    c.weekly.done[dateStr + ":" + card] = true;
    var prize = hagoraCardPrizeFor(dateStr, card);
    var grant = { coins: 0, tools: [], overflowCoins: 0 };
    if (first && !(opts && opts.trial)) {
      grant = hagoraGrantPrize(out,
        "grant-daily-" + dateStr + "-" + card,
        prize.coins, prize.tool ? [prize.tool] : []);
    }
    return { first: first, prize: prize, granted: grant,
      weekly: hagoraWeeklyProgress(c, dateStr), stats: out };
  }
  function hagoraWeeklyClaim(statsData, dateStr, deviceId, opts) {
    var out = sanitizeStatsData(statsData);
    var prog = hagoraWeeklyProgress(out.challenges, dateStr);
    if (opts && opts.trial) return { ok: false, reason: "trial", stats: out };
    if (prog.claimed) return { ok: false, reason: "already", stats: out };
    if (!prog.ready) return { ok: false, reason: "not-ready", stats: out };
    var grant = hagoraGrantPrize(out, "grant-weekly-" + prog.week,
      WEEKLY_COINS, WEEKLY_TOOLS.slice());
    out.challenges.weekly.claimed = {
      dev: String(deviceId || "device").slice(0, 64),
      at: clampInt(opts && opts.now, 0, 4102444800000, 0) || Date.now() };
    return { ok: true, reason: "claimed", granted: grant,
      weekly: hagoraWeeklyProgress(out.challenges, dateStr), stats: out };
  }


  // ---- v8.5 update reward (pure) --------------------------------------
  // 500 coins once per version for players who UPDATE from an older
  // version (Amin: every update). Fresh installs get nothing: with no
  // seen-version marker and no existing progress the version is just
  // recorded. Existing players upgrading to v8.5 (progress but no
  // marker yet) are eligible. Synthetic wallet key
  // grant-update-<version> merges by max: reinstall / second device
  // can never grant twice for the same version. Trial: none.
  var UPDATE_REWARD_COINS = 500;
  function hagoraVersionCmp(a, b) {
    var pa = String(a || "").split("."), pb = String(b || "").split(".");
    for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
      var d = (parseInt(pa[i], 10) || 0) - (parseInt(pb[i], 10) || 0);
      if (d) return d < 0 ? -1 : 1;
    }
    return 0;
  }
  function sanitizeUpdateRewards(v) {
    v = isPlainObj(v) ? v : {};
    var out = { seenVersion: /^\d+(\.\d+)*$/.test(v.seenVersion || "")
        ? v.seenVersion : "", claimed: {} };
    if (isPlainObj(v.claimed)) {
      Object.keys(v.claimed).sort().slice(-40).forEach(function (ver) {
        if (!/^\d+(\.\d+)*$/.test(ver)) return;
        var raw = isPlainObj(v.claimed[ver]) ? v.claimed[ver] : {};
        out.claimed[ver] = { dev: String(raw.dev || "").slice(0, 64),
          at: clampInt(raw.at, 0, 4102444800000, 0) };
      });
    }
    return out;
  }
  function mergeUpdateRewards(a, b) {
    a = sanitizeUpdateRewards(a); b = sanitizeUpdateRewards(b);
    var out = { seenVersion: hagoraVersionCmp(a.seenVersion,
        b.seenVersion) >= 0 ? a.seenVersion : b.seenVersion,
      claimed: {} };
    [a, b].forEach(function (s) {
      Object.keys(s.claimed).forEach(function (ver) {
        if (!out.claimed[ver] ||
            (s.claimed[ver].at || 0) < (out.claimed[ver].at || 0)) {
          out.claimed[ver] = s.claimed[ver];
        }
      });
    });
    return out;
  }
  function hagoraUpdateRewardEligible(statsData, version,
      hasExistingProgress, trial) {
    if (trial) return false;
    var ur = sanitizeUpdateRewards(
      isPlainObj(statsData) ? statsData.updateRewards : null);
    if (ur.claimed[version]) return false;
    if (ur.seenVersion) return hagoraVersionCmp(ur.seenVersion, version) < 0;
    return !!hasExistingProgress;
  }
  function hagoraUpdateRewardClaim(statsData, version, deviceId, opts) {
    var out = sanitizeStatsData(statsData);
    opts = opts || {};
    if (opts.trial) return { ok: false, reason: "trial", stats: out };
    if (out.updateRewards.claimed[version]) {
      return { ok: false, reason: "already", stats: out };
    }
    if (!hagoraUpdateRewardEligible(out, version,
        opts.hasExistingProgress, false)) {
      return { ok: false, reason: "not-eligible", stats: out };
    }
    var key = "grant-update-" + version;
    out.wallet.earned[key] = Math.max(out.wallet.earned[key] || 0,
      UPDATE_REWARD_COINS);
    out.updateRewards.claimed[version] = {
      dev: String(deviceId || "device").slice(0, 64),
      at: clampInt(opts.now, 0, 4102444800000, 0) || Date.now() };
    if (hagoraVersionCmp(out.updateRewards.seenVersion, version) < 0) {
      out.updateRewards.seenVersion = version;
    }
    return { ok: true, reason: "claimed", coins: UPDATE_REWARD_COINS,
      stats: out };
  }

  function todaysCards() {
    if (TRIAL_ALL_UNLOCKED) return hagoraDailyCardsFor(localDateStr(), STAGE_IDS);
    if (typeof stats !== "undefined" && stats) {
      var unlocked = STAGE_IDS.filter(function (id, idx) {
        return stageUnlockedFor(stats, idx);
      });
      return hagoraDailyCardsFor(localDateStr(), unlocked);
    }
    return hagoraDailyCardsFor(localDateStr(), [""]);
  }
  function todaysChallenge() { return todaysCards()[1]; }
  function challengeGoalText(ch) {
    var set = THEME_SETS[ch.stageId];
    var item = set ? set[ch.level] : { name: FRUITS[ch.level].name, emoji: FRUITS[ch.level].icon };
    return t("goalText")("", shapeName(item.name),
      stageName(ch.stageId), ch.drops);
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
  // drop weights levels 1-5: 40/32/18/7/3% (Amin 2026-12-15: level 5
  // dropped too often at 6%, halved to 3%; level 4 12% -> 7%).
  // Single source for normal, daily-seeded and friend-challenge drops.
  if (!isFinite(roll)) roll = 0;
  if (roll < 0.40) return 0;
  if (roll < 0.72) return 1;
  if (roll < 0.90) return 2;
  if (roll < 0.97) return 3;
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
  // Slugs/indexes follow LEGACY_STAGE_IDS so codes and links issued
  // before the v7.3 reorder still decode to the same stage.
  var FRIEND_STAGE_SLUGS = ["garden", "sea", "desert", "night", "snow",
                            "candy", "farm", "jungle"];
  var FRIEND_TARGET_MAX = 1000000;
  var FRIEND_LINK_BASE = "https://hagora-world.pages.dev/play/";
  function friendStageSlug(id) {
    var i = LEGACY_STAGE_IDS.indexOf(id);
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
    var stageIdx = LEGACY_STAGE_IDS.indexOf(ch.stageId);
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
    return { stageId: LEGACY_STAGE_IDS[stageIdx], seed: seed >>> 0,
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
      ch = { stageId: LEGACY_STAGE_IDS[idx], seed: seed >>> 0, target: target,
             code: hagoraFriendEncode({ stageId: LEGACY_STAGE_IDS[idx],
                                         seed: seed, target: target }) };
      if (!ch.code) return null;
    } else {
      var m = /\bH1[0-7][0-9A-Za-z]{13}\b/i.exec(s);
      if (!m) return null;
      ch = hagoraFriendDecode(m[0]);
      if (!ch) return null;
    }
    ch.name = hagoraFriendSanitizeName((friendParam(s, "n") || "").replace(/[).,;:!?\]]+$/, ""));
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
      // Daily dates are Africa/Cairo dates (native does the same):
      // compare the Cairo calendar date of the fire instant, not the
      // device-local date, so web reminders outside Cairo skip right.
      var dateStr = hagoraCairoDateStr(d.getTime());
      if (dailyDoneDate === dateStr) continue;
      return d.getTime();
    }
    return null;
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
  // ---- v6.9 tools shop economy (pure; in-game coins only, no real
  // money for now). Prices by tool power: swap cheapest, bomb dearest.
  // Bundle of 3 is discounted (e.g. bomb 3x100 -> 250).
  var SHOP_PRICES = { swap: 30, shake: 45, shrink: 60, hammer: 80, bomb: 100 };
  var SHOP_BUNDLE_PRICES = { swap: 75, shake: 110, shrink: 150, hammer: 200, bomb: 250 };
  var SHOP_OWNED_CAP = 9;
  var COIN_RATES = { starterGift: 50, mission: 40, dailyWin: 100,
    biggestShape: 15, scorePerCoin: 100, scoreCap: 30,
    combo: { 3: 2, 5: 3, 8: 5 } };
  function shopPrice(tool, qty) {
    if (qty === 3) return SHOP_BUNDLE_PRICES[tool] || 0;
    return (SHOP_PRICES[tool] || 0) * clampInt(qty, 0, 99, 0);
  }
  // Wallet + owned tools live inside stats (already a whitelisted
  // Firestore top-level object), so the wire payload still fits the
  // published 11-key rules; old versions sanitize-drop the new fields
  // and ignore them safely. Earn/spend/buy/use are per-device
  // monotonic ledgers (like stats._contrib): merging takes the max of
  // each device's own totals, so re-merges never double-count and a
  // spend on one device is never resurrected by another device's older
  // copy. If two devices spend the same balance while offline, the
  // merged balance can go negative internally: it displays as 0 and
  // future earnings repay the deficit first. Owned tools work the
  // same way (bought minus used, summed over devices, clamped 0..cap
  // for display/buying).
  // Ledger key cap (v8.0): 24 was reachable by reinstalls/new
  // profiles and silently dropped money (a paid unlock became free
  // when its spent key was the 25th). 128 keys is far beyond any
  // real account; keys are sorted deterministically and synthetic
  // grant keys (coupon/gift/referral) are always kept first, so a
  // grant can never be truncated away. Balance uses this same
  // sanitized view, so what is written is what is counted.
  var LEDGER_KEY_CAP = 128;
  function ledgerKeys(v) {
    var keys = Object.keys(v).filter(function (k) {
      return k !== "__proto__" && k !== "constructor" && k !== "prototype";
    });
    var synthetic = keys.filter(function (k) {
      return /^(coupon-|grant-|referral-)/.test(k);
    }).sort();
    var rest = keys.filter(function (k) {
      return synthetic.indexOf(k) < 0;
    }).sort();
    return synthetic.concat(rest).slice(0, LEDGER_KEY_CAP);
  }
  function sanitizeDeviceTotals(v, cap) {
    var out = {};
    if (!isPlainObj(v)) return out;
    ledgerKeys(v).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      out[String(k).slice(0, 64)] = clampInt(v[k], 0, cap || 100000000, 0);
    });
    return out;
  }
  function sanitizeDeviceTools(v) {
    var out = {};
    if (!isPlainObj(v)) return out;
    ledgerKeys(v).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      out[String(k).slice(0, 64)] = sanitizeToolsData(v[k], 100000);
    });
    return out;
  }
  function sanitizeWalletData(v) {
    v = isPlainObj(v) ? v : {};
    return {
      earned: sanitizeDeviceTotals(v.earned),
      spent: sanitizeDeviceTotals(v.spent),
      gift: sanitizeDeviceTotals(v.gift, 1),
      bought: sanitizeDeviceTools(v.bought),
      used: sanitizeDeviceTools(v.used)
    };
  }
  function walletBalanceRaw(w) {
    w = sanitizeWalletData(w);
    var total = 0;
    Object.keys(w.earned).forEach(function (d) { total += w.earned[d]; });
    Object.keys(w.spent).forEach(function (d) { total -= w.spent[d]; });
    return total;
  }
  function walletBalance(w) { return Math.max(0, walletBalanceRaw(w)); }
  function walletOwned(w, tool) {
    w = sanitizeWalletData(w);
    var total = 0;
    Object.keys(w.bought).forEach(function (d) { total += w.bought[d][tool] || 0; });
    Object.keys(w.used).forEach(function (d) { total -= w.used[d][tool] || 0; });
    return Math.max(0, Math.min(SHOP_OWNED_CAP, total));
  }
  // Tools available in a restored run: the saved snapshot plus any
  // purchased stock bought after that snapshot was saved (e.g. bought
  // on the start screen, then Continue). Earned/baseline tools are
  // already inside the snapshot; owned stock is the wallet ledger, so
  // a purchase can never look lost just because the run is older.
  function hagoraRunToolsTopUp(runTools, earnedTools, wallet) {
    var tools = sanitizeToolsData(runTools, 10);
    var earned = sanitizeToolsData(earnedTools, 10);
    TOOL_NAMES.forEach(function (name) {
      tools[name] = Math.max(tools[name],
        Math.min(10, earned[name] + walletOwned(wallet, name)));
    });
    return tools;
  }
  function mergeDeviceTotals(a, b, cap) {
    var out = sanitizeDeviceTotals(a, cap);
    var bb = sanitizeDeviceTotals(b, cap);
    Object.keys(bb).forEach(function (d) {
      out[d] = Math.max(out[d] || 0, bb[d]);
    });
    return out;
  }
  function mergeDeviceTools(a, b) {
    var out = sanitizeDeviceTools(a);
    var bb = sanitizeDeviceTools(b);
    Object.keys(bb).forEach(function (d) {
      if (!out[d]) out[d] = bb[d];
      else TOOL_NAMES.forEach(function (n) {
        out[d][n] = Math.max(out[d][n] || 0, bb[d][n] || 0);
      });
    });
    return out;
  }
  function mergeWalletData(a, b) {
    a = sanitizeWalletData(a); b = sanitizeWalletData(b);
    return {
      earned: mergeDeviceTotals(a.earned, b.earned),
      spent: mergeDeviceTotals(a.spent, b.spent),
      gift: mergeDeviceTotals(a.gift, b.gift, 1),
      bought: mergeDeviceTools(a.bought, b.bought),
      used: mergeDeviceTools(a.used, b.used)
    };
  }
  // Per-stage best/runs (v6.9+). Keyed like the album ("garden" for the
  // garden stage) so no empty key ever reaches Firestore. Runs merge
  // additively via the _contrib stageRuns buckets; best is a max.
  function stageStatsKey(id) { return id || "garden"; }
  function sanitizeStageStatsData(v) {
    var out = {};
    if (!isPlainObj(v)) return out;
    STAGE_IDS.forEach(function (id) {
      var key = stageStatsKey(id);
      var entry = isPlainObj(v[key]) ? v[key]
        : (id === "" && isPlainObj(v[""]) ? v[""] : null);
      if (!entry) return;
      out[key] = { best: clampInt(entry.best, 0, 10000000, 0),
                   runs: clampInt(entry.runs, 0, 1000000, 0),
                   legendary: clampInt(entry.legendary, 0, 1000000, 0) };
    });
    return out;
  }
  function sanitizeStageRuns(v) {
    var out = {};
    if (!isPlainObj(v)) return out;
    STAGE_IDS.forEach(function (id) {
      var key = stageStatsKey(id);
      var raw = v[key];
      if (id === "" && raw === undefined) raw = v[""];
      if (raw !== undefined) out[key] = clampInt(raw, 0, 1000000, 0);
    });
    return out;
  }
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
      vibrate: v.vibrate !== false,
      lang: ["ar", "en", "fr", "de", "tr"].indexOf(v.lang) >= 0 ? v.lang : "ar",
      notifyChoiceMade: v.notifyChoiceMade === true,
      notifyDaily: v.notifyChoiceMade === true ? v.notifyDaily === true
                                                : true,
      notifyHour: clampInt(v.notifyHour, 0, 23, 17)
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
                album: sanitizeAlbumData(v.album),
                stageRuns: sanitizeStageRuns(v.stageRuns),
                stageLegendary: sanitizeStageRuns(v.stageLegendary) };
    ADDITIVE_COUNTERS.forEach(function (k) { out[k] = clampInt(v[k], 0, 1000000, 0); });
    return out;
  }
  function sanitizeContrib(v) {
    var out = {};
    if (!isPlainObj(v)) return out;
    ledgerKeys(v).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      out[String(k).slice(0, 64)] = sanitizeContribBucket(v[k]);
    });
    return out;
  }
  function contribBucketFromTotals(stats) {
    var bucket = { fruitCounts: sanitizeCountArr(stats.fruitCounts, 11),
                   dropCounts: sanitizeCountArr(stats.dropCounts, 11),
                   album: sanitizeAlbumData(stats.album), stageRuns: {},
                   stageLegendary: {} };
    var ss = sanitizeStageStatsData(stats.stageStats);
    Object.keys(ss).forEach(function (k) {
      bucket.stageRuns[k] = ss[k].runs;
      bucket.stageLegendary[k] = ss[k].legendary;
    });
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
    var baseRuns = sanitizeStageRuns(base.stageRuns);
    Object.keys(out.stageRuns).forEach(function (k) {
      out.stageRuns[k] = Math.max(0, out.stageRuns[k] - (baseRuns[k] || 0));
    });
    var baseSs = sanitizeStageStatsData(base.stageStats);
    Object.keys(out.stageLegendary).forEach(function (k) {
      out.stageLegendary[k] = Math.max(0,
        out.stageLegendary[k] - ((baseSs[k] || {}).legendary || 0));
    });
    return out;
  }
  function contribTotals(contrib) {
    var totals = { fruitCounts: sanitizeCountArr(null, 11), dropCounts: sanitizeCountArr(null, 11), album: {}, stageRuns: {}, stageLegendary: {} };
    ADDITIVE_COUNTERS.forEach(function (k) { totals[k] = 0; });
    Object.keys(contrib || {}).forEach(function (dev) {
      var b = contrib[dev];
      ADDITIVE_COUNTERS.forEach(function (k) { totals[k] = Math.min(1000000, totals[k] + b[k]); });
      ["fruitCounts", "dropCounts"].forEach(function (k) {
        for (var i = 0; i < 11; i++) totals[k][i] = Math.min(1000000, totals[k][i] + (b[k][i] || 0));
      });
      Object.keys(b.stageRuns || {}).forEach(function (k) {
        totals.stageRuns[k] = Math.min(1000000, (totals.stageRuns[k] || 0) + (b.stageRuns[k] || 0));
      });
      Object.keys(b.stageLegendary || {}).forEach(function (k) {
        totals.stageLegendary[k] = Math.min(1000000,
          (totals.stageLegendary[k] || 0) + (b.stageLegendary[k] || 0));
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
    Object.keys(b.stageRuns).forEach(function (k) {
      out.stageRuns[k] = Math.max(out.stageRuns[k] || 0, b.stageRuns[k] || 0);
    });
    Object.keys(b.stageLegendary).forEach(function (k) {
      out.stageLegendary[k] = Math.max(out.stageLegendary[k] || 0,
        b.stageLegendary[k] || 0);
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
  // ---- v7.3 stage-order unlock rules (pure) ------------------------
  // A stage is unlocked when any of these holds:
  //  1. it is the garden (first stage);
  //  2. it is in stats.unlockedStages (the one-time migration snapshot
  //     of stages unlocked under the old order, plus any explicit
  //     unlocks) — existing players keep every unlocked stage;
  //  3. the player has actually played it (stageMax/runs/album > 0);
  //  4. its predecessor in the NEW order is unlocked and completed
  //     (stageMax >= 10) — this is how the next locked stage opens.
  function stagePlayedEvidence(statsData, id) {
    if ((statsData.stageMax[id] || 0) > 0) return true;
    var key = stageStatsKey(id);
    var ss = statsData.stageStats[key];
    if (ss && ss.runs > 0) return true;
    var album = statsData.album[key];
    if (album && album.drop.concat(album.made).some(function (n) { return n > 0; })) return true;
    return false;
  }
  function stageUnlockedFor(statsData, idx) {
    if (idx <= 0) return true;
    var id = STAGE_IDS[idx];
    if (!id) return false;
    if (statsData.unlockedStages.indexOf(id) >= 0) return true;
    if (stagePlayedEvidence(statsData, id)) return true;
    var prev = STAGE_IDS[idx - 1];
    return stageUnlockedFor(statsData, idx - 1) &&
      (statsData.stageMax[prev] || 0) >= 10;
  }

  // v7.7 start centre grid (pure): has the player reached a stage's
  // highest shape (level 10)? Reached = stageMax >= 10 or the album
  // recorded making/dropping it. Both fields are cloud-merged (max /
  // union), so synced progress lights the shape up too. Trial: all
  // shapes in full colour.
  function hagoraHighestReached(statsData, idx, trial) {
    if (trial) return true;
    var id = STAGE_IDS[idx];
    if (id === undefined || !isPlainObj(statsData)) return false;
    if (isPlainObj(statsData.stageMax) &&
        (statsData.stageMax[id] || 0) >= 10) return true;
    var album = isPlainObj(statsData.album)
      ? statsData.album[stageStatsKey(id)] : null;
    if (isPlainObj(album)) {
      if (Array.isArray(album.made) && album.made[10] > 0) return true;
      if (Array.isArray(album.drop) && album.drop[10] > 0) return true;
    }
    return false;
  }
  function hagoraHighestGridState(statsData, trial) {
    return STAGE_IDS.map(function (_, idx) {
      return hagoraHighestReached(statsData, idx, trial);
    });
  }
  // Paid stage unlock (pure): price is stage number x 1000 coins
  // (farm 2000 ... sweets 8000; garden is open). Coins come only
  // from playing. The spend goes through the wallet per-device
  // spent ledger and the stage joins unlockedStages, so the unlock
  // persists locally, merges by union in the cloud, and a stale
  // copy can never resurrect the spent coins. Unlocking a later
  // stage never unlocks the stages before it.
  var STAGE_UNLOCK_PRICES = [0, 2000, 3000, 4000, 5000, 6000, 7000, 8000];
  function stageUnlockPrice(idx) {
    return STAGE_UNLOCK_PRICES[idx] || 0;
  }
  function hagoraPaidStageUnlock(statsData, idx, deviceId, opts) {
    var price = stageUnlockPrice(idx);
    var out = sanitizeStatsData(statsData);
    var balance = walletBalance(out.wallet);
    if (opts && opts.trial) {
      return { ok: false, reason: "trial", price: price,
               balance: balance, stats: out };
    }
    if (!STAGE_IDS[idx] || idx <= 0) {
      return { ok: false, reason: "invalid", price: price,
               balance: balance, stats: out };
    }
    if (stageUnlockedFor(out, idx)) {
      return { ok: false, reason: "unlocked", price: price,
               balance: balance, stats: out };
    }
    if (balance < price) {
      return { ok: false, reason: "insufficient", price: price,
               balance: balance, stats: out };
    }
    var dev = String(deviceId || "device").slice(0, 64) || "device";
    out.wallet.spent[dev] = (out.wallet.spent[dev] || 0) + price;
    out.wallet = sanitizeWalletData(out.wallet);
    out.unlockedStages.push(STAGE_IDS[idx]);
    out.unlockedStages = STAGE_IDS.filter(function (id) {
      return out.unlockedStages.indexOf(id) >= 0;
    });
    return { ok: true, reason: "unlocked-now", price: price,
             balance: walletBalance(out.wallet), stats: out };
  }
  // One-time migration: snapshot stages unlocked under the legacy
  // order into unlockedStages and mark stageOrder=2. Runs inside
  // sanitizeStatsData so local load and cloud merge both migrate;
  // a fresh v7.3 player is marked immediately, so completing the
  // garden later opens only the farm (new order), never the sea.
  function migrateStageOrder(out) {
    if (out.stageOrder >= 2) return out;
    var legacyUnlocked = true;
    LEGACY_STAGE_IDS.forEach(function (id, i) {
      if (i === 0) legacyUnlocked = true;
      else legacyUnlocked = legacyUnlocked &&
        (out.stageMax[LEGACY_STAGE_IDS[i - 1]] || 0) >= 10;
      if (legacyUnlocked && out.unlockedStages.indexOf(id) < 0) {
        out.unlockedStages.push(id);
      }
    });
    out.unlockedStages = STAGE_IDS.filter(function (id) {
      return out.unlockedStages.indexOf(id) >= 0;
    });
    out.stageOrder = 2;
    return out;
  }

  // Daily login rewards (v7.6): a friendly 7-day cycle. One claim per
  // Africa/Cairo calendar day, based on actual entry. Missing a day
  // PAUSES the sequence (kids never lose progress): the next claim is
  // simply the next day in the cycle. After day 7 the next claim
  // starts a fresh week. State lives in stats.loginRewards so it
  // cloud-syncs; claims are recorded per date so two devices claiming
  // the same day merge to one grant (the duplicate is compensated in
  // the wallet ledgers). A tool reward at the owned cap converts to
  // coins at its shop price instead of being lost.
  var LOGIN_REWARDS = [
    { coins: 50, tool: "" },
    { coins: 0, tool: "swap" },
    { coins: 75, tool: "" },
    { coins: 0, tool: "shake" },
    { coins: 100, tool: "shrink" },
    { coins: 0, tool: "hammer" },
    { coins: 200, tool: "bomb" }
  ];
  function sanitizeLoginRewards(v) {
    v = isPlainObj(v) ? v : {};
    var out = {
