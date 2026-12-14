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
    var level = 7 + ((seed >> 3) % 3); // 7, 8 or 9
    return { seed: seed, stageId: stageId, level: level, drops: 40 + level * 4, date: String(dateStr || "") };
  }
  function dailyChallengeFor(dateStr, unlockedCount) {
    var count = Math.max(1, Math.min(STAGE_IDS.length, Math.floor(unlockedCount) || 1));
    return dailyChallengeForStages(dateStr, STAGE_IDS.slice(0, count));
  }
  function todaysChallenge() {
    if (TRIAL_ALL_UNLOCKED) return dailyChallengeForStages(localDateStr(), STAGE_IDS);
    if (typeof stats !== "undefined" && stats) {
      var unlocked = STAGE_IDS.filter(function (id, idx) {
        return stageUnlockedFor(stats, idx);
      });
      return dailyChallengeForStages(localDateStr(), unlocked);
    }
    return dailyChallengeFor(localDateStr(), 1);
  }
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
  // money, no ads). Prices by tool power: swap cheapest, bomb dearest.
  // Bundle of 3 is discounted (e.g. bomb 3x100 -> 250).
  var SHOP_PRICES = { swap: 30, shake: 45, shrink: 60, hammer: 80, bomb: 100 };
  var SHOP_BUNDLE_PRICES = { swap: 75, shake: 110, shrink: 150, hammer: 200, bomb: 250 };
  var SHOP_OWNED_CAP = 9;
  var COIN_RATES = { starterGift: 50, mission: 40, dailyWin: 50,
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
  function sanitizeDeviceTotals(v, cap) {
    var out = {};
    if (!isPlainObj(v)) return out;
    Object.keys(v).slice(0, 24).forEach(function (k) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") return;
      out[String(k).slice(0, 64)] = clampInt(v[k], 0, cap || 100000000, 0);
    });
    return out;
  }
  function sanitizeDeviceTools(v) {
    var out = {};
    if (!isPlainObj(v)) return out;
    Object.keys(v).slice(0, 24).forEach(function (k) {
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
                   runs: clampInt(entry.runs, 0, 1000000, 0) };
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
                stageRuns: sanitizeStageRuns(v.stageRuns) };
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
                   album: sanitizeAlbumData(stats.album), stageRuns: {} };
    var ss = sanitizeStageStatsData(stats.stageStats);
    Object.keys(ss).forEach(function (k) { bucket.stageRuns[k] = ss[k].runs; });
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
    return out;
  }
  function contribTotals(contrib) {
    var totals = { fruitCounts: sanitizeCountArr(null, 11), dropCounts: sanitizeCountArr(null, 11), album: {}, stageRuns: {} };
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
      day: clampInt(v.day, 0, 7, 0),
      cycle: clampInt(v.cycle, 0, 100000, 0),
      lastDate: (typeof v.lastDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(v.lastDate)) ? v.lastDate : "",
      claims: {}
    };
    if (isPlainObj(v.claims)) {
      Object.keys(v.claims).sort().slice(-21).forEach(function (date) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
        var c = isPlainObj(v.claims[date]) ? v.claims[date] : {};
        out.claims[date] = {
          d: clampInt(c.d, 1, 7, 1),
          c: clampInt(c.c, 0, 100000, 0),
          dev: String(c.dev || "").slice(0, 64),
          coins: clampInt(c.coins, 0, 100000, 0),
          tool: TOOL_NAMES.indexOf(c.tool) >= 0 ? c.tool : "",
          comp: c.comp === true
        };
      });
    }
    return out;
  }
  function hagoraLoginState(statsData, dateStr) {
    var st = sanitizeStatsData(statsData);
    var lr = st.loginRewards;
    var today = String(dateStr || "");
    var claimedToday = !!lr.claims[today] || lr.lastDate === today;
    return {
      day: lr.day, cycle: lr.cycle, lastDate: lr.lastDate,
      nextDay: (lr.day % 7) + 1,
      nextCycle: lr.day >= 7 ? lr.cycle + 1 : lr.cycle,
      claimedToday: claimedToday,
      claimable: !claimedToday && /^\d{4}-\d{2}-\d{2}$/.test(today)
    };
  }
  function hagoraLoginClaim(statsData, dateStr, deviceId, opts) {
    var out = sanitizeStatsData(statsData);
    var state = hagoraLoginState(out, dateStr);
    if (opts && opts.trial) {
      return { ok: false, reason: "trial", state: state, stats: out };
    }
    if (!state.claimable) {
      return { ok: false, reason: "already", state: state, stats: out };
    }
    var reward = LOGIN_REWARDS[state.nextDay - 1];
    var dev = String(deviceId || "device").slice(0, 64) || "device";
    var coins = reward.coins, toolGranted = "", overflowCoins = 0;
    if (reward.tool) {
      if (walletOwned(out.wallet, reward.tool) >= SHOP_OWNED_CAP) {
        overflowCoins = (SHOP_PRICES && SHOP_PRICES[reward.tool]) || 0;
        coins += overflowCoins;
      } else {
        toolGranted = reward.tool;
        if (!isPlainObj(out.wallet.bought[dev])) {
          out.wallet.bought[dev] = { hammer: 0, bomb: 0, swap: 0, shake: 0, shrink: 0 };
        }
        out.wallet.bought[dev][reward.tool] =
          (out.wallet.bought[dev][reward.tool] || 0) + 1;
      }
    }
    if (coins > 0) {
      out.wallet.earned[dev] = (out.wallet.earned[dev] || 0) + coins;
    }
    out.loginRewards.day = state.nextDay;
    out.loginRewards.cycle = state.nextCycle;
    out.loginRewards.lastDate = String(dateStr);
    out.loginRewards.claims[String(dateStr)] = {
      d: state.nextDay, c: state.nextCycle, dev: dev,
      coins: coins, tool: toolGranted, comp: false
    };
    var dates = Object.keys(out.loginRewards.claims).sort();
    dates.slice(0, Math.max(0, dates.length - 21)).forEach(function (d) {
      delete out.loginRewards.claims[d];
    });
    return {
      ok: true, reason: "claimed", day: state.nextDay,
      cycle: state.nextCycle, coins: coins, tool: toolGranted,
      overflowCoins: overflowCoins, reward: reward,
      state: hagoraLoginState(out, dateStr), stats: out
    };
  }
  // Merge two login-reward states; compensates a same-day duplicate
  // grant in the (already merged) wallet so the day pays out once.
  function mergeLoginRewards(a, b, wallet) {
    a = sanitizeLoginRewards(a); b = sanitizeLoginRewards(b);
    var claims = {};
    [a, b].forEach(function (src) {
      Object.keys(src.claims).forEach(function (date) {
        var c = src.claims[date], cur = claims[date];
        if (!cur) { claims[date] = c; return; }
        if (cur.dev === c.dev) {
          if (c.comp) cur.comp = true;
          return;
        }
        // Same day claimed on two devices: keep the canonical grant
        // (smaller device id) and compensate the duplicate once.
        var keep = cur.dev < c.dev ? cur : c;
        var dup = cur.dev < c.dev ? c : cur;
        if (!dup.comp && !keep.comp && wallet) {
          if (dup.coins > 0) {
            wallet.spent[dup.dev] = (wallet.spent[dup.dev] || 0) + dup.coins;
          }
          if (dup.tool) {
            if (!isPlainObj(wallet.used[dup.dev])) {
              wallet.used[dup.dev] = { hammer: 0, bomb: 0, swap: 0, shake: 0, shrink: 0 };
            }
            wallet.used[dup.dev][dup.tool] =
              (wallet.used[dup.dev][dup.tool] || 0) + 1;
          }
        }
        keep.comp = keep.comp || dup.comp || !!wallet;
        claims[date] = keep;
      });
    });
    var dates = Object.keys(claims).sort();
    dates.slice(0, Math.max(0, dates.length - 21)).forEach(function (d) {
      delete claims[d];
    });
    var out = { day: 0, cycle: 0, lastDate: "", claims: claims };
    var last = dates.length ? dates[dates.length - 1] : "";
    if (last && claims[last]) {
      out.day = claims[last].d;
      out.cycle = claims[last].c;
      out.lastDate = last;
    } else {
      var pick = (b.lastDate > a.lastDate) ? b : a;
      out.day = pick.day; out.cycle = pick.cycle; out.lastDate = pick.lastDate;
    }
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
      album: sanitizeAlbumData(v.album),
      wallet: sanitizeWalletData(v.wallet),
      stageStats: sanitizeStageStatsData(v.stageStats),
      lbOptIn: v.lbOptIn === true ? true : (v.lbOptIn === false ? false : null),
      lbOptInAt: clampInt(v.lbOptInAt, 0, 4102444800000, 0),
      stageOrder: clampInt(v.stageOrder, 0, 2, 0),
      loginRewards: sanitizeLoginRewards(v.loginRewards)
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
    return migrateStageOrder(out);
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
    if (v.deleted) return { deleted: true, balls: [], savedAt: savedAt,
      v: 2, deviceId: typeof v.deviceId === "string" ? v.deviceId.slice(0, 64) : "" };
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
      v: 2,
      deviceId: typeof v.deviceId === "string" ? v.deviceId.slice(0, 64) : "",
      dailyMode: dailyModeRun,
      dailySeed: clampInt(v.dailySeed, 0, 4294967295, 0),
      dailyIndex: clampInt(v.dailyIndex, 0, 10000, 0),
      dailyGoalLevel: clampInt(v.dailyGoalLevel, 1, MAX_LEVEL, 8),
      dailyDropsLeft: clampInt(v.dailyDropsLeft, 0, 1000, 0),
      dailyStageId: sanitizeThemeId(v.dailyStageId),
      dailyDate: dailyModeRun && typeof v.dailyDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(v.dailyDate) ? v.dailyDate : "",
      friendMode: !!v.friendMode,
      friendSeed: clampInt(v.friendSeed, 0, 4294967295, 0),
      friendIndex: clampInt(v.friendIndex, 0, 100000, 0),
      friendTarget: clampInt(v.friendTarget, 0, FRIEND_TARGET_MAX, 0),
      friendStageId: sanitizeThemeId(v.friendStageId),
      friendName: hagoraFriendSanitizeName(v.friendName),
      friendCreator: !!v.friendCreator,
      runBestCombo: clampInt(v.runBestCombo, 0, 999, 0),
      runCoins: clampInt(v.runCoins, 0, 100000, 0),
      comboCoinMask: clampInt(v.comboCoinMask, 0, 7, 0),
      earnedTools: sanitizeToolsData(v.earnedTools, 10),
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
      stageMax: {}, unlockedStages: [], album: {},
      wallet: mergeWalletData(a.wallet, b.wallet), stageStats: {},
      lbOptIn: null, lbOptInAt: Math.max(a.lbOptInAt, b.lbOptInAt),
      stageOrder: Math.max(a.stageOrder || 0, b.stageOrder || 0),
      loginRewards: { day: 0, cycle: 0, lastDate: "", claims: {} }
    };
    out.loginRewards = mergeLoginRewards(a.loginRewards, b.loginRewards, out.wallet);
    if (a.lbOptInAt > b.lbOptInAt) out.lbOptIn = a.lbOptIn;
    else if (b.lbOptInAt > a.lbOptInAt) out.lbOptIn = b.lbOptIn;
    else out.lbOptIn = (a.lbOptIn === false || b.lbOptIn === false)
      ? false : (a.lbOptIn === true || b.lbOptIn === true ? true : null);
    STAGE_IDS.forEach(function (id) {
      var key = stageStatsKey(id);
      var bestStage = Math.max((a.stageStats[key] || {}).best || 0,
                               (b.stageStats[key] || {}).best || 0);
      if (bestStage > 0 || a.stageStats[key] || b.stageStats[key]) {
        out.stageStats[key] = { best: bestStage, runs: 0 };
      }
    });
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
    Object.keys(totals.stageRuns).forEach(function (k) {
      if (!out.stageStats[k]) out.stageStats[k] = { best: 0, runs: 0 };
      out.stageStats[k].runs = totals.stageRuns[k];
    });
    out._contrib = contrib;
    return out;
  }
