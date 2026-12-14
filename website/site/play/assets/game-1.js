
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
      vibrate: v.vibrate !== false, lang: v.lang === "en" ? "en" : "ar",
      notifyDaily: v.notifyDaily === true,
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
      lbOptInAt: clampInt(v.lbOptInAt, 0, 4102444800000, 0)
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
      lbOptIn: null, lbOptInAt: Math.max(a.lbOptInAt, b.lbOptInAt)
    };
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
    a = sanitizeRunData(a, { nowMs: nowMs, toolCap: 10 });
    b = sanitizeRunData(b, { nowMs: nowMs, toolCap: 10 });
    // Friends-challenge runs are local-only: they never enter or leave
    // the cloud run slot, so they cannot overwrite a normal cloud run.
    if (a && a.friendMode) a = null;
    if (b && b.friendMode) b = null;
    if (!a) return b;
    if (!b) return a;
    // Newer wins, including a deletion tombstone over an older live run
    // and a live run over an older tombstone. Ties keep this device's.
    return b.savedAt > a.savedAt ? b : a;
  }

  // ---- v7.0 leaderboard (pure helpers, exposed for tests) -------------
  // One Firestore doc per opted-in player: leaderboard/{uid}. The client
  // payload is a strict whitelist mirroring firestore.rules. Scores are
  // client-reported, so this is friendly competition, not cheat-proof:
  // sanity caps (best/stageBest <= 10,000,000, maxLevel <= 10) and
  // monotonic-best rules limit abuse, nothing more is claimed.
  var LB_STAGE_KEYS = STAGE_IDS.map(stageStatsKey);
  var LB_SCORE_CAP = 10000000;
  var LB_SUBMIT_THROTTLE_MS = 60000;
  function sanitizeLeaderboardEntry(v) {
    if (!isPlainObj(v)) return null;
    var stageBest = {};
    if (isPlainObj(v.stageBest)) {
      LB_STAGE_KEYS.forEach(function (key) {
        var raw = v.stageBest[key];
        if (key === "garden" && raw === undefined) raw = v.stageBest[""];
        var entryBest = isPlainObj(raw) ? raw.best : raw;
        var n = clampInt(entryBest, 0, LB_SCORE_CAP, 0);
        if (n > 0) stageBest[key] = n;
      });
    }
    var name = typeof v.name === "string" ? v.name.trim().slice(0, 60) : "";
    var photo = typeof v.photo === "string" && v.photo.length <= 500 &&
      /^https:\/\//.test(v.photo) ? v.photo : "";
    return {
      name: name, photo: photo,
      best: clampInt(v.best, 0, LB_SCORE_CAP, 0),
      stageBest: stageBest,
      maxLevel: clampInt(v.maxLevel, 0, MAX_LEVEL, 0),
      updatedAt: clampInt(v.updatedAt, 0, 4102444800000, 0)
    };
  }
  // Build the exact wire payload (whitelist only, capped, no email ever).
  function hagoraLeaderboardPayload(input) {
    input = isPlainObj(input) ? input : {};
    var entry = sanitizeLeaderboardEntry({
      name: input.name, photo: input.photo, best: input.best,
      stageBest: input.stageBest, maxLevel: input.maxLevel,
      updatedAt: input.updatedAt
    });
    if (!entry.name) entry.name = "Player";
    return entry;
  }
  function hagoraLeaderboardImproved(prev, next) {
    if (!next) return false;
    if (!prev) return true;
    prev = sanitizeLeaderboardEntry(prev);
    next = sanitizeLeaderboardEntry(next);
    if (!prev) return true;
    if (next.best > prev.best) return true;
    return LB_STAGE_KEYS.some(function (key) {
      return (next.stageBest[key] || 0) > (prev.stageBest[key] || 0);
    });
  }
  // Max-merge so a submit can never lower an existing entry (e.g. a
  // fresh device that has not synced its best yet). Name/photo are the
  // freshest (from `next`); updatedAt is the newest.
  function hagoraLeaderboardMerge(prev, next) {
    var a = sanitizeLeaderboardEntry(prev);
    var b = hagoraLeaderboardPayload(next);
    if (!a) return b;
    var stageBest = {};
    LB_STAGE_KEYS.forEach(function (key) {
      var n = Math.max(a.stageBest[key] || 0, b.stageBest[key] || 0);
      if (n > 0) stageBest[key] = n;
    });
    return {
      name: b.name, photo: b.photo,
      best: Math.max(a.best, b.best), stageBest: stageBest,
      maxLevel: Math.max(a.maxLevel, b.maxLevel),
      updatedAt: Math.max(a.updatedAt, b.updatedAt)
    };
  }
  // Submit decision: opt-in + signed-in + not trial + improvement +
  // >=60s throttle. Returns a reason string for tests/UI.
  function hagoraLeaderboardShouldSubmit(state) {
    state = isPlainObj(state) ? state : {};
    if (state.trial) return "trial";
    if (!state.signedIn) return "guest";
    if (state.optedIn !== true) return "not-opted-in";
    if (!hagoraLeaderboardImproved(state.prev, state.next)) {
      return "not-improved";
    }
    var now = isFinite(state.now) ? state.now : Date.now();
    var last = clampInt(state.lastSubmitAt, 0, 4102444800000, 0);
    if (last && now - last < LB_SUBMIT_THROTTLE_MS) return "throttled";
    return "submit";
  }
  function leaderboardScoreOf(entry, stageKey) {
    if (!entry) return 0;
    if (!stageKey || stageKey === "overall") return entry.best || 0;
    return (entry.stageBest && entry.stageBest[stageKey]) || 0;
  }
  // Ranking view over already-fetched rows: score desc, earlier
  // updatedAt wins ties, competition ranks (ties share a rank), top 50,
  // and the own row+rank even when outside the top 50 of `rows`.
  function hagoraLeaderboardView(rows, uid, stageKey) {
    var clean = (Array.isArray(rows) ? rows : []).map(function (r) {
      var e = sanitizeLeaderboardEntry(r);
      if (!e) return null;
      e.uid = typeof r.uid === "string" ? r.uid : "";
      e.score = leaderboardScoreOf(e, stageKey);
      return e.score > 0 ? e : null;
    }).filter(Boolean);
    clean.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return (a.updatedAt || 0) - (b.updatedAt || 0);
    });
    clean.forEach(function (e) {
      e.rank = 1 + clean.filter(function (o) {
        return o.score > e.score;
      }).length;
    });
    var own = null;
    clean.forEach(function (e) { if (uid && e.uid === uid) own = e; });
    return { top: clean.slice(0, 50), own: own,
             ownInTop: !!(own && clean.slice(0, 50).indexOf(own) >= 0) };
  }
  // ---- v7.0 cloud-run conflict decision (pure, exposed for tests) -----
  function runMeaningful(run) {
    return !!(run && !run.deleted &&
      (run.balls.length > 0 || run.score > 0 || run.dailyMode ||
       run.friendMode));
  }
  function runSignature(run) {
    if (!run || run.deleted) return "";
    return [run.score, run.theme, run.dailyMode ? 1 : 0,
      run.friendMode ? run.friendSeed + ":" + run.friendTarget : "",
      run.balls.map(function (b) {
        return b.level + ":" + Math.round(b.x) + ":" + Math.round(b.y);
      }).join(",")].join("|");
  }
  // Decide what an incoming cloud run means for the local run:
  //  "adopt"  apply the cloud run (fresh device, same device newer, or
  //           a newer tombstone clearing a finished-elsewhere run)
  //  "keep"   local run stands (it is newer, or a local tombstone is
  //           newer than the cloud live run: never resurrect)
  //  "prompt" newer live cloud run from another device AND a different
  //           meaningful local live run: ask, never silently overwrite
  //  "none"   nothing to do (no cloud run / identical run)
  // Old payloads without v/deviceId are accepted; an unknown device is
  // treated as another device, so they prompt instead of overwriting.
  function hagoraRunConflict(localRun, cloudRun, deviceId) {
    var local = sanitizeRunData(localRun, { toolCap: 10 });
    var cloud = sanitizeRunData(cloudRun, { toolCap: 10 });
    if (cloud && cloud.friendMode) return "none"; // local-only, ignore
    if (local && local.friendMode) return "keep"; // never overwrite it
    if (!cloud) return "none";
    if (cloud.deleted) {
      if (!local || local.deleted) return "none";
      return cloud.savedAt > local.savedAt ? "adopt" : "keep";
    }
    if (!local) return "adopt";
    if (local.deleted) {
      return local.savedAt >= cloud.savedAt ? "keep" : "adopt";
    }
    if (runSignature(local) === runSignature(cloud)) {
      return cloud.savedAt > local.savedAt ? "adopt" : "none";
    }
    if (cloud.deviceId && deviceId && cloud.deviceId === deviceId) {
      return cloud.savedAt > local.savedAt ? "adopt" : "keep";
    }
    if (cloud.savedAt <= local.savedAt) return "keep";
    if (!runMeaningful(local)) return "adopt";
    return "prompt";
  }
  // Pure merge, exposed for tests: local = this device, cloud = Firestore doc.
  function hagoraMergeProgress(local, cloud, nowMs, opts) {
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
      settings: (function () {
        var mergedSettings = sanitizeSettingsData(
          settingsFromCloud ? cloud.settings : local.settings);
        // Reminder opt-in/hour are device-local: a cloud settings win
        // must never enable notifications on this device (or disable
        // them) without the player choosing it here.
        var localSettings = sanitizeSettingsData(local.settings);
        mergedSettings.notifyDaily = localSettings.notifyDaily;
        mergedSettings.notifyHour = localSettings.notifyHour;
        return mergedSettings;
      })(),
      settingsUpdatedAt: Math.max(localSettingsTs, cloudSettingsTs),
      stats: cloudMergeStats(local.stats, cloud.stats, local.deviceId),
      best: Math.max(clampInt(local.best, 0, 10000000, 0), clampInt(cloud.best, 0, 10000000, 0)),
      dailyBest: cloudMergeDailyBest(local.dailyBest, cloud.dailyBest, now),
      history: cloudMergeHistory(local.history, cloud.history, now),
      // Garden ("") is a real choice: the newer theme wins, ties stay local.
      theme: sanitizeThemeId(themeFromCloud ? cloud.theme : local.theme),
      themeUpdatedAt: Math.max(localThemeTs, cloudThemeTs),
      toolbank: clampInt(Math.max(cloudNum(local.toolbank), cloudNum(cloud.toolbank)), 0, TOOL_BANK_CAP, 0),
      run: opts && "runOverride" in opts
        ? sanitizeRunData(opts.runOverride, { nowMs: now, toolCap: 10 })
        : cloudMergeRun(local.run, cloud.run, now),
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
    cloudMergeRun: cloudMergeRun, clampTs: clampTs,
    SHOP_PRICES: SHOP_PRICES, SHOP_BUNDLE_PRICES: SHOP_BUNDLE_PRICES,
    SHOP_OWNED_CAP: SHOP_OWNED_CAP, COIN_RATES: COIN_RATES,
    shopPrice: shopPrice, sanitizeWalletData: sanitizeWalletData,
    walletBalance: walletBalance, walletBalanceRaw: walletBalanceRaw,
    walletOwned: walletOwned, mergeWalletData: mergeWalletData,
    sanitizeStageStatsData: sanitizeStageStatsData,
    LB_STAGE_KEYS: LB_STAGE_KEYS,
    LB_SUBMIT_THROTTLE_MS: LB_SUBMIT_THROTTLE_MS,
    sanitizeLeaderboardEntry: sanitizeLeaderboardEntry,
    hagoraLeaderboardPayload: hagoraLeaderboardPayload,
    hagoraLeaderboardImproved: hagoraLeaderboardImproved,
    hagoraLeaderboardMerge: hagoraLeaderboardMerge,
    hagoraLeaderboardShouldSubmit: hagoraLeaderboardShouldSubmit,
    hagoraLeaderboardView: hagoraLeaderboardView,
    hagoraRunConflict: hagoraRunConflict,
    hagoraFriendEncode: hagoraFriendEncode,
    hagoraFriendDecode: hagoraFriendDecode,
    hagoraFriendParse: hagoraFriendParse,
    hagoraFriendLink: hagoraFriendLink,
    hagoraFriendLinkAttempted: hagoraFriendLinkAttempted,
    hagoraFriendSanitizeName: hagoraFriendSanitizeName,
    hagoraFriendResult: hagoraFriendResult,
    hagoraNotifyNextFire: hagoraNotifyNextFire,
    FRIEND_STAGE_SLUGS: FRIEND_STAGE_SLUGS,
    FRIEND_TARGET_MAX: FRIEND_TARGET_MAX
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
  var runBestCombo = 0, runCoins = 0, comboCoinMask = 0;
  var runEarnedTools = { hammer: 0, bomb: 0, swap: 0, shake: 0, shrink: 0 };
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
  function walletDeviceId() {
    var id = storeGet("hagora-device-id");
    if (!id || typeof id !== "string" || id.length > 64) {
      id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      storeSet("hagora-device-id", id);
    }
    return id;
  }
  function coinBalance() { return walletBalance(stats.wallet); }
  function ownedTools(name) { return walletOwned(stats.wallet, name); }
  // Starter gift once per device (main build only; trial tools are full).
  if (!TRIAL_ALL_UNLOCKED) {
    var _giftDev = walletDeviceId();
    if (!stats.wallet.gift[_giftDev] && walletBalanceRaw(stats.wallet) === 0 &&
        !Object.keys(stats.wallet.earned).length) {
      stats.wallet.gift[_giftDev] = 1;
      stats.wallet.earned[_giftDev] = COIN_RATES.starterGift;
      saveStats();
    }
  }
  function awardCoins(amount, x, y) {
    amount = clampInt(amount, 0, 100000, 0);
    // Friends challenge: no coins ever (replaying a seed cannot farm).
    if (!amount || TRIAL_ALL_UNLOCKED || friendMode) return 0;
    var dev = walletDeviceId();
    stats.wallet.earned[dev] = (stats.wallet.earned[dev] || 0) + amount;
    runCoins += amount;
    saveStats();
    if (playing && !over && typeof popups !== "undefined" && Array.isArray(popups)) {
      popups.push({ x: x || W / 2, y: y || 150,
        text: "+" + fmtNum(amount) + " 🪙", life: 1.3 });
    }
    if (typeof refreshShopTile === "function") refreshShopTile();
    return amount;
  }
  function awardRunEndCoins() {
    var amount = Math.min(COIN_RATES.scoreCap,
      Math.floor(Math.max(0, score) / COIN_RATES.scorePerCoin));
    return awardCoins(amount);
  }
  function recordStageRun() {
    if (friendMode) return; // challenge runs never touch stage stats
    var key = stageStatsKey(currentTheme);
    if (!isPlainObj(stats.stageStats[key])) stats.stageStats[key] = { best: 0, runs: 0 };
    stats.stageStats[key].runs = Math.min(1000000, stats.stageStats[key].runs + 1);
    if (score > stats.stageStats[key].best) stats.stageStats[key].best = score;
  }
  function refreshShopTile() {
    var btn = document.getElementById("shop-btn");
    if (btn) btn.textContent = t("shopTile") + " · " + fmtNum(coinBalance()) + "🪙";
    var st = document.getElementById("stats-btn");
    if (st) st.textContent = t("statsTile");
  }
  var MISSIONS = [
    { id: "combo5", goal: 5, value: function () { return stats.bestCombo; } },
    { id: "peach3", goal: 3, value: function () { return stats.peachCount; } },
    { id: "watermelon1", goal: 1, value: function () { return stats.watermelons; } },
    { id: "score1000", goal: 1000, value: function () { return stats.bestScoreRun; } },
    { id: "games10", goal: 10, value: function () { return stats.games; } },
    { id: "daily1", goal: 1, value: function () { return stats.dailyDone; } }
  ];
  function toolCap() { return TRIAL_ALL_UNLOCKED ? 99 : TOOL_CAP; }
  function toolRunCap() { return TRIAL_ALL_UNLOCKED ? 99 : 10; }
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
    if (friendMode) return; // no mission progress/rewards in a challenge
    MISSIONS.forEach(function (m) {
      if (!stats.missionsClaimed[m.id] && m.value() >= m.goal) {
        stats.missionsClaimed[m.id] = true;
        saveStats();
        comboBanner = { text: t("missionDone"), bonus: 0, until: nowSec + 1.8, born: nowSec };
        awardCoins(COIN_RATES.mission, W / 2, 150);
        yaaySound();
        if (playing && !over) earnTool();
        else addToolBank(1);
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
        '<div class="m-prog">' + t("missionProg")(v, m.goal) + (done ? t("missionReward") : "") + "</div></div>";
    }).join("");
  }
  // ---- v6.9 tools shop + per-stage stats UI ---------------------------
  var pendingPurchase = null; // {tool, qty, price} awaiting confirmation
  var shopMessage = "", shopMessageGood = false;
  var shopFromGame = false, shopHighlightTool = null;
  var SHOP_ORDER = ["swap", "shake", "shrink", "hammer", "bomb"];
  var TOOL_EMOJI = { hammer: "🔨", bomb: "💣", swap: "🔄", shake: "🫨", shrink: "🔽" };
  function toolDesc(name) {
    return t("toolDesc" + name.charAt(0).toUpperCase() + name.slice(1));
  }
  function renderShop() {
    var list = document.getElementById("shop-list");
    if (!list) return;
    setText("shop-title", t("shopTitle"));
    setText("shop-balance", t("coinsBalance")(coinBalance()));
    setText("shop-sub", TRIAL_ALL_UNLOCKED ? t("trialShopNote") : t("shopSub"));
    var msg = document.getElementById("shop-message");
    msg.textContent = shopMessage;
    msg.classList.toggle("good", shopMessageGood);
    var confirmBox = document.getElementById("shop-confirm");
    if (pendingPurchase) {
      confirmBox.hidden = false;
      setText("shop-confirm-text", t("confirmBuy")(t(pendingPurchase.tool),
        pendingPurchase.qty, pendingPurchase.price,
        coinBalance() - pendingPurchase.price));
      setText("shop-confirm-yes", t("confirmYes"));
      setText("shop-confirm-no", t("cancelBuy"));
    } else {
      confirmBox.hidden = true;
    }
    list.innerHTML = SHOP_ORDER.map(function (name) {
      var owned = TRIAL_ALL_UNLOCKED ? 9 : ownedTools(name);
      var icon = (typeof HUD_ICONS !== "undefined" && HUD_ICONS[name])
        ? '<img src="' + HUD_ICONS[name] + '" alt="">' : TOOL_EMOJI[name];
      var full = owned >= SHOP_OWNED_CAP;
      var disOne = TRIAL_ALL_UNLOCKED || full ? " disabled" : "";
      var disBundle = TRIAL_ALL_UNLOCKED || owned > SHOP_OWNED_CAP - 3 ? " disabled" : "";
      return '<div class="shop-item"' +
        (shopHighlightTool === name ? ' style="border-color:#e8a00c;border-width:2.5px"' : "") + '>' +
        '<div class="shop-item-main"><span class="shop-icon">' + icon + "</span>" +
        '<span class="shop-info"><span class="shop-name">' + TOOL_EMOJI[name] + " " + t(name) +
        '</span><br><span class="shop-desc">' + toolDesc(name) + "</span></span>" +
        '<span class="shop-owned">' + t("ownedTools")(owned) + "</span></div>" +
        '<div class="shop-actions">' +
        '<button type="button" class="buy-one" data-shop-tool="' + name + '" data-shop-qty="1"' + disOne + ">" +
          t("buyOne") + " · 🪙" + fmtNum(shopPrice(name, 1)) + "</button>" +
        '<button type="button" class="buy-bundle" data-shop-tool="' + name + '" data-shop-qty="3"' + disBundle + ">" +
          t("buyBundle") + " · 🪙" + fmtNum(shopPrice(name, 3)) + "</button>" +
        "</div></div>";
    }).join("");
    list.querySelectorAll("[data-shop-tool]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        requestPurchase(btn.dataset.shopTool, parseInt(btn.dataset.shopQty, 10));
      });
    });
    document.getElementById("shop-earn").innerHTML =
      "<b>" + t("howEarnTitle") + "</b><br>" + t("howEarn");
    setText("close-shop", t("done"));
    refreshShopTile();
  }
  function requestPurchase(tool, qty) {
    if (TRIAL_ALL_UNLOCKED) return;
    var price = shopPrice(tool, qty);
    shopMessageGood = false;
    if (ownedTools(tool) + qty > SHOP_OWNED_CAP) {
      shopMessage = t("shopFull"); pendingPurchase = null; renderShop(); return;
    }
    if (coinBalance() < price) {
      shopMessage = t("insufficient")(price, coinBalance());
      pendingPurchase = null; renderShop(); return;
    }
    shopMessage = "";
    pendingPurchase = { tool: tool, qty: qty, price: price };
    renderShop();
    var box = document.getElementById("shop-confirm");
    if (box && box.scrollIntoView) {
      try { box.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
    }
  }
  function confirmPurchase() {
    if (!pendingPurchase || TRIAL_ALL_UNLOCKED) return;
    var p = pendingPurchase;
    pendingPurchase = null;
    // Re-validate at confirm time: balance/owned may have changed.
    if (coinBalance() < p.price) {
      shopMessage = t("insufficient")(p.price, coinBalance());
      shopMessageGood = false; renderShop(); return;
    }
    if (ownedTools(p.tool) + p.qty > SHOP_OWNED_CAP) {
      shopMessage = t("shopFull"); shopMessageGood = false; renderShop(); return;
    }
    var dev = walletDeviceId();
    stats.wallet.spent[dev] = (stats.wallet.spent[dev] || 0) + p.price;
    if (!isPlainObj(stats.wallet.bought[dev])) {
      stats.wallet.bought[dev] = { hammer: 0, bomb: 0, swap: 0, shake: 0, shrink: 0 };
    }
    stats.wallet.bought[dev][p.tool] += p.qty;
    saveStats();
    if (shopFromGame && playing && !over && typeof tools !== "undefined") {
      tools[p.tool] = Math.min(toolRunCap(), tools[p.tool] + p.qty);
      refreshTools(); saveRun();
    }
    shopMessage = t("bought")(t(p.tool), p.qty);
    shopMessageGood = true;
    renderShop();
    refreshStartScreen();
  }
  function openShop(highlightTool, fromGame) {
    shopHighlightTool = highlightTool || null;
    shopFromGame = !!fromGame;
    shopMessage = ""; shopMessageGood = false; pendingPurchase = null;
    if (shopFromGame && playing && !over) { paused = true; applyMusic(); }
    renderShop();
    document.getElementById("shop-screen").classList.remove("hidden");
  }
  function closeShop() {
    document.getElementById("shop-screen").classList.add("hidden");
    pendingPurchase = null;
    if (shopFromGame && playing && !over) { paused = false; applyMusic(); }
    shopFromGame = false; shopHighlightTool = null;
    refreshStartScreen();
  }
  // Consume one tool from the run: free/earned tools first (including
  // the starting swap), then purchased inventory, so unused purchased
  // tools are never lost when a run ends or is abandoned.
  function consumeTool(name) {
    tools[name]--;
    if (TRIAL_ALL_UNLOCKED || friendMode) return; // never spend inventory
    if (runEarnedTools[name] > 0) { runEarnedTools[name]--; return; }
    if (ownedTools(name) > 0) {
      var dev = walletDeviceId();
      if (!isPlainObj(stats.wallet.used[dev])) {
        stats.wallet.used[dev] = { hammer: 0, bomb: 0, swap: 0, shake: 0, shrink: 0 };
      }
      stats.wallet.used[dev][name]++;
      saveStats();
      refreshShopTile();
    }
  }
  function renderStatsPage() {
    var list = document.getElementById("stats-list");
    if (!list) return;
    setText("stats-title", t("statsTitle"));
    setText("stats-note", t("statsNote"));
    setText("close-stats", t("done"));
    document.getElementById("stats-summary").innerHTML =
      '<div class="mini-stat"><b>' + fmtNum(best) + "</b><span>" + t("shareBestLabel") + "</span></div>" +
      '<div class="mini-stat"><b>' + fmtNum(stats.games) + "</b><span>" + t("gamesShort") + "</span></div>" +
      '<div class="mini-stat"><b>🪙' + fmtNum(coinBalance()) + "</b><span>" +
        (LANG === "en" ? "Coins" : "العملات") + "</span></div>";
    list.innerHTML = STAGE_IDS.map(function (id, idx) {
      var unlocked = TRIAL_ALL_UNLOCKED || stageUnlocked(idx);
      var reached = stats.stageMax[id] || 0;
      var album = albumFor(id);
      var discovered = 0;
      for (var i = 0; i < 11; i++) {
        var c = i <= 4 ? (album.drop[i] || 0) : (album.made[i] || 0);
        if (c > 0 || (reached > 0 && i <= reached)) discovered++;
      }
      var ss = stats.stageStats[stageStatsKey(id)] || { best: 0, runs: 0 };
      var goal = stageItem(id, 10);
      var art = spriteTag(goal.name, 52);
      var biggest = reached > 0
        ? t("biggestReached")(shapeName(stageItem(id, reached).name) + " " +
            stageItem(id, reached).emoji)
        : t("stageNotPlayed");
      var lines = unlocked
        ? biggest + "<br>" + t("albumProgress")(discovered) +
          (ss.runs > 0 ? "<br>" + t("stageBest")(ss.best) + " · " + t("stageRuns")(ss.runs)
                       : "<br>" + t("stageRuns")(0))
        : t("stageLocked");
      return '<div class="stage-stat' + (unlocked ? "" : " locked") + '">' +
        '<span class="stage-stat-art">' +
          (unlocked ? (art || goal.emoji) : "🔒") + "</span>" +
        '<span class="stage-stat-info"><span class="stage-stat-name">' +
          STAGE_ICONS[id] + " " + t("stage")(idx + 1, stageName(id), "") +
          (unlocked ? ' <span style="color:#1e7a34;font-size:12px">' + t("stageUnlocked") + "</span>" : "") +
          '</span><br><span class="stage-stat-line">' + lines + "</span>" +
          '<span class="bar-track" style="display:block"><span class="bar-fill" style="display:block;width:' +
          Math.round((unlocked ? discovered : 0) / 11 * 100) + '%"></span></span></span></div>';
    }).join("");
  }
  window.__hagoraSaveRun = function () { try { saveRun(); } catch (e) {} };
  function saveRun() {
    if (!playing || over) return;
    // Friends-challenge runs live in their own local slot: the normal
    // saved run (and therefore the cloud run) is never overwritten.
    var runKey = friendMode ? "hagora-friend-run" : "suika-run";
    // An empty board is still a live run (score/tools/daily drops left):
    // saving it keeps Continue instead of wiping it mid-run.
    var run = sanitizeRunData({
      score: score, current: current, next: next, maxLevel: maxLevelReached, tools: tools,
      theme: currentTheme, bestAtRunStart: bestAtRunStart, nextMilestone: nextMilestone,
      dangerTimer: dangerTimer, aimX: aimX, savedAt: Date.now(),
      dailyMode: dailyMode, dailySeed: dailySeed, dailyIndex: dailyIndex,
      dailyGoalLevel: dailyGoalLevel, dailyDropsLeft: dailyDropsLeft,
      dailyStageId: dailyStageId, dailyDate: dailyDateStr,
      friendMode: friendMode, friendSeed: friendSeed,
      friendIndex: friendIndex, friendTarget: friendTarget,
      friendStageId: friendStageId, friendName: friendName,
      friendCreator: friendCreator,
      runBestCombo: runBestCombo, runCoins: runCoins,
      comboCoinMask: comboCoinMask, earnedTools: runEarnedTools,
      v: 2, deviceId: walletDeviceId(),
      balls: balls.map(function (b) {
        return { level: b.level, x: Math.round(b.x), y: Math.round(b.y), r: Math.round(b.r),
                 vx: Math.round(b.vx), vy: Math.round(b.vy), age: Math.round(b.age * 10) / 10 };
      })
    }, { toolCap: toolRunCap() });
    if (run) storeSet(runKey, JSON.stringify(run));
  }
  function clearFriendRun() { storeRemove("hagora-friend-run"); }
  function loadFriendRun() {
    var run = sanitizeRunData(safeStoredJSON("hagora-friend-run", null),
                              { toolCap: toolRunCap() });
    return run && !run.deleted && run.friendMode ? run : null;
  }
  // Deletion is a tombstone, not an absence, so cloud merge cannot
  // resurrect a finished/deleted run from another device.
  function clearRun() {
    storeSet("suika-run", JSON.stringify({ deleted: true, balls: [],
      savedAt: Date.now(), v: 2, deviceId: walletDeviceId() }));
  }
  function loadRun() {
    var run = sanitizeRunData(safeStoredJSON("suika-run", null), { toolCap: toolRunCap() });
    return run && !run.deleted ? run : null;
  }
  // ---- score history (last 5 runs) -------------------------------------
  function loadHistory() {
    return sanitizeHistoryData(safeStoredJSON("suika-history", []));
  }
  function recordHistory() {
    if (friendMode) return; // challenge runs stay out of run history
    var h = loadHistory();
    h.unshift({ score: score, maxLevel: maxLevelReached, theme: currentTheme, date: new Date().toLocaleDateString("ar-EG"), ts: Date.now() });
    storeSet("suika-history", JSON.stringify(sanitizeHistoryData(h)));
  }
