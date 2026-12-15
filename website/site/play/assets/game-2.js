      return { ok: false, reason: "trial", coins: 0, stats: out };
    }
    if (opts && opts.requireUid && !opts.uid) {
      return { ok: false, reason: "guest", coins: 0, stats: out };
    }
    if (!amount) {
      return { ok: false, reason: "invalid", coins: 0, stats: out };
    }
    if (out.coupons.claimed[coupon.id]) {
      return { ok: false, reason: "already", coins: 0, stats: out };
    }
    var dev = String(deviceId || "device").slice(0, 64) || "device";
    var key = couponKeyForAmount(amount);
    out.wallet.earned[key] = Math.max(out.wallet.earned[key] || 0, amount);
    out.coupons.claimed[coupon.id] = { dev: dev,
      at: clampInt(opts && opts.now, 0, 4102444800000, 0) || Date.now() };
    return { ok: true, reason: "claimed", coins: amount,
      balance: walletBalance(out.wallet), stats: out };
  }
  function mergeCoupons(a, b, wallet) {
    a = sanitizeCoupons(a); b = sanitizeCoupons(b);
    var out = { claimed: {} };
    COUPON_AMOUNTS.forEach(function (amount) {
      var id = couponIdForAmount(amount);
      var ca = a.claimed[id], cb = b.claimed[id];
      if (!ca && !cb) return;
      // Same coupon claimed on two devices: union the claim and let
      // the shared synthetic earned key merge by max, so the coupon
      // pays exactly once (duplicate compensated by construction).
      out.claimed[id] = (ca && cb)
        ? ((ca.at && cb.at) ? (ca.at <= cb.at ? ca : cb)
                             : (ca.dev <= cb.dev ? ca : cb))
        : (ca || cb);
      if (wallet) {
        var key = couponKeyForAmount(amount);
        wallet.earned[key] = Math.max(wallet.earned[key] || 0, amount);
      }
    });
    return out;
  }
  // Gentle rate limit: 5 wrong tries lock redemption for a minute.
  function hagoraCouponAttempt(state, now, ok) {
    var s = isPlainObj(state) ? state : {};
    var fails = clampInt(s.fails, 0, 100, 0);
    var lockedUntil = clampInt(s.lockedUntil, 0, 4102444800000, 0);
    now = clampInt(now, 0, 4102444800000, 0) || Date.now();
    if (lockedUntil > now) {
      return { locked: true, fails: fails, lockedUntil: lockedUntil,
        retryAfterSec: Math.ceil((lockedUntil - now) / 1000) };
    }
    if (ok) return { locked: false, fails: 0, lockedUntil: 0,
      retryAfterSec: 0 };
    // Decay: once a lock has expired (or an hour passed since it was
    // set), old fails no longer count — one typo after a lock must
    // not instantly re-lock. lastFailAt is recorded by callers via
    // lockedUntil/fails only, so expiry itself is the decay signal.
    if (lockedUntil && lockedUntil <= now) { fails = 0; lockedUntil = 0; }
    fails += 1;
    if (fails >= 5) lockedUntil = now + 60000;
    return { locked: lockedUntil > now, fails: fails,
      lockedUntil: lockedUntil,
      retryAfterSec: lockedUntil > now ? 60 : 0 };
  }

  // ---- v7.9 referral codes (pure) -----------------------------------
  // Every signed-in account has a personal code HAG-XXXXX-XXXXX
  // derived from a salted hash of its uid (8 payload chars + 2
  // checksum chars, base32). The code itself never exposes the uid:
  // a referralCodes/{code} Firestore doc (created by the owner on
  // sign-in) maps code -> uid, so a friend entering the code can
  // address the reward record to the referrer. The referee creates
  // referrals/{refereeUid} exactly once (doc id = referee uid, so a
  // second claim is impossible at the rules level); the referrer's
  // client discovers those records by query on entry/sync and
  // self-grants 3000 per referred friend, capped at 10 friends.
  // Grants use single cumulative synthetic earned-ledger keys
  // (referral-claim = 3000, referral-rewards = count x 3000) set by
  // max, so two-device merges pay exactly once and the wallet's
  // 24-key ledger cap is never pressured. Honest limit: determined
  // multi-account abuse cannot be fully prevented client-side; the
  // one-claim-per-account doc, self-referral block, checksum, rate
  // limit and the 10-friend cap bound it.
  var REFERRAL_COINS = 3000;
  var REFERRAL_CAP = 10;
  var REFERRAL_CLAIM_KEY = "referral-claim-2026";
  var REFERRAL_REWARDS_KEY = "referral-rewards-2026";
  var REFERRAL_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  function referralChecksum(payload) {
    var n = 0;
    for (var i = 0; i < payload.length; i++) {
      n = (n + (i + 1) * (REFERRAL_ALPHABET.indexOf(payload[i]) + 1)) % 1024;
    }
    return REFERRAL_ALPHABET[Math.floor(n / 32)] +
      REFERRAL_ALPHABET[n % 32];
  }
  function hagoraReferralCodeForUid(uid, attempt) {
    uid = String(uid || "");
    if (!uid) return "";
    var hex = hagoraSha256Hex("hagora-referral-v79:" + uid + ":" +
      clampInt(attempt, 0, 99, 0));
    var payload = "";
    for (var i = 0; i < 8; i++) {
      payload += REFERRAL_ALPHABET[parseInt(hex.substr(i * 2, 2), 16) % 32];
    }
    var body = payload + referralChecksum(payload);
    return "HAG-" + body.slice(0, 5) + "-" + body.slice(5);
  }
  // Canonical "HAG-XXXXX-XXXXX" or null. Case/space/hyphen tolerant,
  // HAG prefix optional when the 10-char body is entered alone.
  function hagoraReferralNormalize(code) {
    var s = String(code || "").toUpperCase().replace(/[^A-Z2-7]/g, "");
    // Full form HAG+10; body-only form is exactly 10 chars and may
    // itself start with HAG (stripping it broke ~1/32768 of codes).
    if (s.length === 13 && s.indexOf("HAG") === 0) s = s.slice(3);
    if (s.length !== 10) return null;
    for (var i = 0; i < s.length; i++) {
      if (REFERRAL_ALPHABET.indexOf(s[i]) < 0) return null;
    }
    if (referralChecksum(s.slice(0, 8)) !== s.slice(8)) return null;
    return "HAG-" + s.slice(0, 5) + "-" + s.slice(5);
  }
  function referralHashOf(uid) {
    return hagoraSha256Hex("hagora-referral-id:" + String(uid || ""))
      .slice(0, 16);
  }
  function sanitizeReferral(v) {
    v = isPlainObj(v) ? v : {};
    var out = { ownCode: hagoraReferralNormalize(v.ownCode) || "",
      claimed: null, rewarded: {} };
    if (isPlainObj(v.claimed) && v.claimed.done === true) {
      out.claimed = { done: true,
        code: hagoraReferralNormalize(v.claimed.code) || "",
        dev: String(v.claimed.dev || "").slice(0, 64),
        at: clampInt(v.claimed.at, 0, 4102444800000, 0) };
    }
    var rewarded = isPlainObj(v.rewarded) ? v.rewarded : {};
    Object.keys(rewarded).sort().forEach(function (k) {
      if (!/^[0-9a-f]{16}$/.test(k)) return;
      if (Object.keys(out.rewarded).length >= REFERRAL_CAP) return;
      out.rewarded[k] = {
        at: clampInt(isPlainObj(rewarded[k]) ? rewarded[k].at : 0,
          0, 4102444800000, 0) };
    });
    return out;
  }
  function referralRewardCount(referral) {
    return Object.keys(sanitizeReferral(referral).rewarded).length;
  }
  function assertReferralGrants(out) {
    if (out.referral.claimed) {
      out.wallet.earned[REFERRAL_CLAIM_KEY] = Math.max(
        out.wallet.earned[REFERRAL_CLAIM_KEY] || 0, REFERRAL_COINS);
    }
    var n = Object.keys(out.referral.rewarded).length;
    if (n > 0) {
      out.wallet.earned[REFERRAL_REWARDS_KEY] = Math.max(
        out.wallet.earned[REFERRAL_REWARDS_KEY] || 0,
        Math.min(n, REFERRAL_CAP) * REFERRAL_COINS);
    }
  }
  // Referee side: claim a friend's code once per account, ever.
  function hagoraReferralClaim(statsData, input, deviceId, opts) {
    var out = sanitizeStatsData(statsData);
    input = isPlainObj(input) ? input : {};
    if (opts && opts.trial) {
      return { ok: false, reason: "trial", coins: 0, stats: out };
    }
    if (!input.uid) {
      return { ok: false, reason: "guest", coins: 0, stats: out };
    }
    var code = hagoraReferralNormalize(input.code);
    if (!code || !input.referrerUid) {
      return { ok: false, reason: "invalid", coins: 0, stats: out };
    }
    if (input.referrerUid === input.uid ||
        code === hagoraReferralCodeForUid(input.uid, 0) ||
        (out.referral.ownCode && code === out.referral.ownCode)) {
      return { ok: false, reason: "self", coins: 0, stats: out };
    }
    if (out.referral.claimed) {
      return { ok: false, reason: "already", coins: 0, stats: out };
    }
    out.referral.claimed = { done: true, code: code,
      dev: String(deviceId || "device").slice(0, 64) || "device",
      at: clampInt(opts && opts.now, 0, 4102444800000, 0) || Date.now() };
    assertReferralGrants(out);
    return { ok: true, reason: "claimed", coins: REFERRAL_COINS,
      balance: walletBalance(out.wallet), stats: out };
  }
  // Referrer side: grant for newly discovered referred friends,
  // idempotent per referee, capped at REFERRAL_CAP friends total.
  function hagoraReferralReward(statsData, refereeUids, opts) {
    var out = sanitizeStatsData(statsData);
    if (opts && opts.trial) {
      return { ok: false, reason: "trial", coins: 0, newCount: 0,
        total: referralRewardCount(out.referral), stats: out };
    }
    var added = 0;
    (Array.isArray(refereeUids) ? refereeUids : []).forEach(function (uid) {
      if (!uid || (opts && opts.uid && uid === opts.uid)) return;
      var key = referralHashOf(uid);
      if (out.referral.rewarded[key]) return;
      if (Object.keys(out.referral.rewarded).length >= REFERRAL_CAP) return;
      out.referral.rewarded[key] = {
        at: clampInt(opts && opts.now, 0, 4102444800000, 0) || Date.now() };
      added++;
    });
    if (added > 0) assertReferralGrants(out);
    return { ok: added > 0, reason: added > 0 ? "rewarded" : "none",
      coins: added * REFERRAL_COINS, newCount: added,
      total: Object.keys(out.referral.rewarded).length,
      balance: walletBalance(out.wallet), stats: out };
  }
  function mergeReferral(a, b, wallet) {
    a = sanitizeReferral(a); b = sanitizeReferral(b);
    var out = { ownCode: a.ownCode || b.ownCode, claimed: null,
      rewarded: {} };
    if (a.claimed && b.claimed) {
      out.claimed = (a.claimed.at && b.claimed.at)
        ? (a.claimed.at <= b.claimed.at ? a.claimed : b.claimed)
        : (a.claimed.dev <= b.claimed.dev ? a.claimed : b.claimed);
    } else {
      out.claimed = a.claimed || b.claimed;
    }
    // Union rewarded friends, earliest first, capped: the shared
    // cumulative earned key merges by max, paying each friend once.
    var all = {};
    [a, b].forEach(function (side) {
      Object.keys(side.rewarded).forEach(function (k) {
        if (!all[k] || (side.rewarded[k].at &&
            (!all[k].at || side.rewarded[k].at < all[k].at))) {
          all[k] = side.rewarded[k];
        }
      });
    });
    Object.keys(all).sort(function (x, y) {
      return (all[x].at || 0) - (all[y].at || 0) || (x < y ? -1 : 1);
    }).slice(0, REFERRAL_CAP).forEach(function (k) {
      out.rewarded[k] = all[k];
    });
    if (wallet) {
      var holder = { referral: out, wallet: wallet };
      assertReferralGrants(holder);
    }
    return out;
  }

  // ---- v8.1 referral registration retry/state -----------------------
  // v8.0 bug: registration ran once after sign-in and swallowed any
  // failure, leaving the code masked with dead copy/share buttons and
  // no explanation until the next cold sign-in cycle. Registration is
  // now a state machine (idle -> pending -> confirmed | error) that
  // Settings-open, foreground/online return and a manual retry button
  // can re-enter; concurrent calls for one uid share one attempt, and
  // a timeout keeps pending from hanging forever. The code is still
  // shown/shared only once its doc is confirmed owned by this uid.
  var REFERRAL_ENSURE_TIMEOUT_MS = 15000;
  function referralErrorCode(err) {
    return String((err && (err.code || err.message)) || err || "unknown")
      .slice(0, 80);
  }
  // Register referralCodes/{code} -> uid via injected get/set (each
  // takes a code, returns a Promise; get resolves a Firestore-like
  // snapshot). A stored ownCode whose doc is missing is re-created
  // (friends may already hold it); a code owned by someone else falls
  // through to the next derived attempt. Never rejects: failures come
  // back as { ok:false, error:<code> } for the UI to surface.
  function hagoraReferralRegister(opts) {
    opts = isPlainObj(opts) ? opts : {};
    var uid = String(opts.uid || "");
    var stored = hagoraReferralNormalize(opts.storedCode) || "";
    var timeoutMs = clampInt(opts.timeoutMs, 1, 120000,
      REFERRAL_ENSURE_TIMEOUT_MS);
    if (!uid || typeof opts.get !== "function" ||
        typeof opts.set !== "function") {
      return Promise.resolve({ ok: false, code: "", error: "not-ready" });
    }
    function withTimeout(p) {
      if (typeof setTimeout !== "function") return p;
      var timer = null;
      return Promise.race([p, new Promise(function (_, reject) {
        timer = setTimeout(function () {
          var err = new Error("timeout"); err.code = "timeout";
          reject(err);
        }, timeoutMs);
      })]).then(function (v) {
        if (timer && typeof clearTimeout === "function") clearTimeout(timer);
        return v;
      }, function (err) {
        if (timer && typeof clearTimeout === "function") clearTimeout(timer);
        throw err;
      });
    }
    function snapOwner(snap) {
      if (!snap || !snap.exists) return null;
      var data = (typeof snap.data === "function" ? snap.data()
        : snap.data) || {};
      return data.uid || "";
    }
    var attempt = 0;
    function tryAttempt() {
      var code = stored && attempt === 0 ? stored
        : hagoraReferralCodeForUid(uid, attempt);
      return withTimeout(Promise.resolve().then(function () {
        return opts.get(code);
      })).then(function (snap) {
        var owner = snapOwner(snap);
        if (owner !== null) {
          if (owner === uid) return { ok: true, code: code, created: false };
          attempt++; stored = "";
          if (attempt > 5) {
            return { ok: false, code: "", error: "collision" };
          }
          return tryAttempt();
        }
        return withTimeout(Promise.resolve().then(function () {
          return opts.set(code);
        })).then(function () {
          return { ok: true, code: code, created: true };
        }, function (setErr) {
          // Another device may have created our doc between get and
          // set (create-only rules then deny the second write):
          // re-read once and confirm if it is ours.
          return withTimeout(Promise.resolve().then(function () {
            return opts.get(code);
          })).then(function (snap2) {
            if (snapOwner(snap2) === uid) {
              return { ok: true, code: code, created: false };
            }
            throw setErr;
          });
        });
      });
    }
    return tryAttempt().catch(function (err) {
      return { ok: false, code: "", error: referralErrorCode(err) };
    });
  }
  // Stateful wrapper: pending/error/confirmed + concurrent-ensure
  // guard + stale-result drop when the account changes mid-flight.
  function hagoraReferralEnsurer(deps) {
    deps = isPlainObj(deps) ? deps : {};
    var state = "idle", uid = "", code = "", error = "";
    var inflight = null, seq = 0;
    function emit() {
      if (typeof deps.onState === "function") {
        try { deps.onState(state, code, error); } catch (e) {}
      }
    }
    function ensure(nextUid, storedCode) {
      nextUid = String(nextUid || "");
      if (!nextUid) {
        return Promise.resolve({ ok: false, code: "",
          error: "not-ready", state: state });
      }
      if (state === "confirmed" && uid === nextUid && code) {
        return Promise.resolve({ ok: true, code: code, error: "",
          state: state });
      }
      if (inflight && uid === nextUid) return inflight; // shared attempt
      uid = nextUid; code = ""; error = ""; state = "pending";
      var token = ++seq;
      emit();
      inflight = hagoraReferralRegister({ uid: uid,
        storedCode: storedCode, get: deps.get, set: deps.set,
        timeoutMs: deps.timeoutMs }).then(function (r) {
        if (token !== seq) { // signed out / switched mid-flight
          return { ok: false, code: "", error: "stale", state: state };
        }
        inflight = null;
        if (r.ok) { code = r.code; state = "confirmed"; error = ""; }
        else { state = "error"; error = r.error || "unknown"; }
        emit();
        return { ok: r.ok, code: code, error: error, state: state };
      });
      return inflight;
    }
    function reset() {
      seq++; state = "idle"; uid = ""; code = ""; error = "";
      inflight = null; emit();
    }
    return { ensure: ensure, reset: reset,
      state: function () { return state; },
      code: function () { return code; },
      error: function () { return error; },
      uid: function () { return uid; } };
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
      loginRewards: sanitizeLoginRewards(v.loginRewards),
      dodoGift: sanitizeDodoGift(v.dodoGift),
      coupons: sanitizeCoupons(v.coupons),
      referral: sanitizeReferral(v.referral)
    };
    // Re-assert claimed synthetic grants: if an older build or a
    // trimmed ledger dropped the key, the claimed flag restores
    // exactly the granted amount (never more).
    if (out.dodoGift.claimed) {
      out.wallet.earned[DODO_GIFT_KEY] = Math.max(
        out.wallet.earned[DODO_GIFT_KEY] || 0, DODO_GIFT_COINS);
    }
    COUPON_AMOUNTS.forEach(function (amount) {
      if (out.coupons.claimed[couponIdForAmount(amount)]) {
        var key = couponKeyForAmount(amount);
        out.wallet.earned[key] = Math.max(
          out.wallet.earned[key] || 0, amount);
      }
    });
    assertReferralGrants(out);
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
      dangerTimer: clampNum(v.dangerTimer, 0, DANGER_SECONDS, 0),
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
      loginRewards: { day: 0, cycle: 0, lastDate: "", claims: {} },
      dodoGift: { claimed: false, dev: "", at: 0 },
      coupons: { claimed: {} },
      referral: { ownCode: "", claimed: null, rewarded: {} }
    };
    out.loginRewards = mergeLoginRewards(a.loginRewards, b.loginRewards, out.wallet);
    out.dodoGift = mergeDodoGift(a.dodoGift, b.dodoGift, out.wallet);
    out.coupons = mergeCoupons(a.coupons, b.coupons, out.wallet);
    out.referral = mergeReferral(a.referral, b.referral, out.wallet);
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
    if (name && /[\uD800-\uDBFF]$/.test(name)) name = name.slice(0, -1);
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
    if (next.maxLevel > prev.maxLevel) return true;
    if (next.name !== prev.name || next.photo !== prev.photo) return true;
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
        mergedSettings.notifyChoiceMade = localSettings.notifyChoiceMade;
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
      toolbank: (function () {
        var lt = clampInt(local.toolbank, 0, TOOL_BANK_CAP, 0);
        var ct = clampInt(cloud.toolbank, 0, TOOL_BANK_CAP, 0);
        // A bank spent on this device must not resurrect from a stale
        // cloud copy: if this device recorded a bank spend newer than
        // the cloud doc, its (lower) bank stands. Otherwise max, so a
        // bank earned on another device still arrives.
        var spentAt = clampTs(local.toolbankSpentAt, now);
        var cloudAt = clampTs(cloud.updatedAt, now);
        if (spentAt && spentAt >= cloudAt && lt < ct) return lt;
        return Math.max(lt, ct);
      })(),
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
    dailySeedFor: dailySeedFor, isDanger: isDanger, W: W, H: H, LINE_Y: LINE_Y, DANGER_SECONDS: DANGER_SECONDS,
    STAGE_IDS: STAGE_IDS, LEGACY_STAGE_IDS: LEGACY_STAGE_IDS,
    stageUnlockedFor: stageUnlockedFor,
    STAGE_UNLOCK_PRICES: STAGE_UNLOCK_PRICES,
    stageUnlockPrice: stageUnlockPrice,
    hagoraPaidStageUnlock: hagoraPaidStageUnlock,
    LOGIN_REWARDS: LOGIN_REWARDS,
    sanitizeLoginRewards: sanitizeLoginRewards,
    hagoraLoginState: hagoraLoginState,
    hagoraLoginClaim: hagoraLoginClaim,
    mergeLoginRewards: mergeLoginRewards,
    DODO_GIFT_UID: DODO_GIFT_UID, DODO_GIFT_COINS: DODO_GIFT_COINS,
    DODO_GIFT_KEY: DODO_GIFT_KEY, COUPON_AMOUNTS: COUPON_AMOUNTS,
    hagoraSha256Hex: hagoraSha256Hex,
    sanitizeDodoGift: sanitizeDodoGift,
    hagoraDodoGiftEligible: hagoraDodoGiftEligible,
    hagoraDodoGiftClaim: hagoraDodoGiftClaim,
    mergeDodoGift: mergeDodoGift,
    sanitizeCoupons: sanitizeCoupons,
    hagoraCouponNormalize: hagoraCouponNormalize,
    hagoraCouponLookup: hagoraCouponLookup,
    hagoraCouponClaim: hagoraCouponClaim,
    mergeCoupons: mergeCoupons,
    hagoraCouponAttempt: hagoraCouponAttempt,
    hagoraValidDateStr: hagoraValidDateStr,
    REFERRAL_COINS: REFERRAL_COINS, REFERRAL_CAP: REFERRAL_CAP,
    hagoraReferralCodeForUid: hagoraReferralCodeForUid,
    hagoraReferralNormalize: hagoraReferralNormalize,
    sanitizeReferral: sanitizeReferral,
    hagoraReferralClaim: hagoraReferralClaim,
    hagoraReferralReward: hagoraReferralReward,
    mergeReferral: mergeReferral,
    hagoraReferralRegister: hagoraReferralRegister,
    hagoraReferralEnsurer: hagoraReferralEnsurer,
    REFERRAL_ENSURE_TIMEOUT_MS: REFERRAL_ENSURE_TIMEOUT_MS,
    dailyChallengeForStages: dailyChallengeForStages,
    DAILY_PRIZE_COINS: DAILY_PRIZE_COINS,
    DAILY_PRIZE_TOOLS: DAILY_PRIZE_TOOLS,
    hagoraDailyPrizeFor: hagoraDailyPrizeFor,
    hagoraDailyPrizeClaim: hagoraDailyPrizeClaim,
    hagoraCairoDateStr: hagoraCairoDateStr,
    TOOL_CAP: TOOL_CAP, TOOL_BANK_CAP: TOOL_BANK_CAP,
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
    hagoraRunToolsTopUp: hagoraRunToolsTopUp,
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
    STR: STR, STAGE_NAMES: STAGE_NAMES, LOCALES: LOCALES,
    SHAPE_TR: SHAPE_TR,
    hagoraSetLangForTest: function (l) { LANG = l; },
    shapeName: shapeName, stageName: stageName,
    hagoraHighestReached: hagoraHighestReached,
    hagoraHighestGridState: hagoraHighestGridState,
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
  // Persist the v7.3 stage-order migration snapshot immediately.
  try { localStorage.setItem(storeKey("suika-stats"), JSON.stringify(stats)); } catch (e) {}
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
    // Starter gift under ONE synthetic key: reinstalls/new browsers
    // signing into the same account merge by max and cannot stack
    // +50 each time. Legacy per-device gifts still count via gift[].
    if (!stats.wallet.gift[_giftDev] &&
        !stats.wallet.earned["starter-gift-2026"] &&
        walletBalanceRaw(stats.wallet) === 0 &&
        !Object.keys(stats.wallet.earned).length) {
      stats.wallet.gift[_giftDev] = 1;
      stats.wallet.earned["starter-gift-2026"] = COIN_RATES.starterGift;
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
        text: "+" + fmtNum(amount) + " " + t("coinsShort"), life: 1.3 });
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
  function setStartLabel(id, text) {
    var btn = document.getElementById(id);
    if (!btn) return;
    var label = btn.querySelector(".btn-label");
    if (label) label.textContent = text; else btn.textContent = text;
  }
  function refreshShopTile() {
    setStartLabel("shop-btn", t("shopTile"));
    var num = document.getElementById("shop-balance-num");
    if (num) num.textContent = fmtNum(coinBalance());
    setStartLabel("stats-btn", t("statsTile"));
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
  function setToolBank(n) {
    var before = getToolBank();
    var after = clampInt(n, 0, toolBankCap(), 0);
    storeSet("suika-toolbank", String(after));
    if (after < before) storeSet("hagora-toolbank-spent-at", String(Date.now()));
  }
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
  var MISSION_ICONS = ["flame", "star", "trophy", "star", "gamepad", "daily"];
  function renderMissions() {
    document.getElementById("missions-list").innerHTML = MISSIONS.map(function (m, mi) {
      var v = Math.min(m.value(), m.goal);
      var done = !!stats.missionsClaimed[m.id];
      return '<div class="mission' + (done ? " done" : "") + '">' +
        '<div class="m-title">' + uiIcon(MISSION_ICONS[mi]) +
        escText(t("missionTitles")[mi].trim()) +
        (done ? '<span class="done-check" aria-hidden="true"></span>' : "") + "</div>" +
        '<div class="m-bar"><div class="m-fill" style="width:' + Math.round(v / m.goal * 100) + '%"></div></div>' +
        '<div class="m-prog">' + t("missionProg")(v, m.goal) +
        (done ? uiIcon("tools", "inline-icon") +
          escText(t("missionReward").trim()) : "") + "</div></div>";
    }).join("");
  }
  // ---- v6.9 tools shop + per-stage stats UI ---------------------------
  var pendingPurchase = null; // {tool, qty, price} awaiting confirmation
  var shopMessage = "", shopMessageGood = false;
  var shopFromGame = false, shopHighlightTool = null;
  var SHOP_ORDER = ["swap", "shake", "shrink", "hammer", "bomb"];
  function toolDesc(name) {
    return t("toolDesc" + name.charAt(0).toUpperCase() + name.slice(1));
  }
  function renderShop() {
    var list = document.getElementById("shop-list");
    if (!list) return;
    setIconText("shop-title", "shop", t("shopTitle"));
    setIconText("shop-balance", "coin", t("coinsBalance")(coinBalance()));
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
      var icon = '<img src="' + HUD_ICONS[name] + '" alt="">';
      var full = owned >= SHOP_OWNED_CAP;
      var disOne = TRIAL_ALL_UNLOCKED || full ? " disabled" : "";
      var disBundle = TRIAL_ALL_UNLOCKED || owned > SHOP_OWNED_CAP - 3 ? " disabled" : "";
      return '<div class="shop-item"' +
        (shopHighlightTool === name ? ' style="border-color:#e8a00c;border-width:2.5px"' : "") + '>' +
        '<div class="shop-item-main"><span class="shop-icon">' + icon + "</span>" +
        '<span class="shop-info"><span class="shop-name">' + t(name) +
        '</span><br><span class="shop-desc">' + toolDesc(name) + "</span></span>" +
        '<span class="shop-owned">' + t("ownedTools")(owned) + "</span></div>" +
        '<div class="shop-actions">' +
        '<button type="button" class="buy-one" data-shop-tool="' + name + '" data-shop-qty="1"' + disOne + ">" +
          uiIcon("coin") + escText(t("buyOne").trim()) + " · " +
          fmtNum(shopPrice(name, 1)) + "</button>" +
        '<button type="button" class="buy-bundle" data-shop-tool="' + name + '" data-shop-qty="3"' + disBundle + ">" +
          uiIcon("coin") + escText(t("buyBundle").trim()) + " · " +
          fmtNum(shopPrice(name, 3)) + "</button>" +
        "</div></div>";
    }).join("");
    list.querySelectorAll("[data-shop-tool]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        requestPurchase(btn.dataset.shopTool, parseInt(btn.dataset.shopQty, 10));
      });
    });
    document.getElementById("shop-earn").innerHTML =
      "<b>" + uiIcon("coin") + escText(t("howEarnTitle").trim()) +
      "</b><br>" + t("howEarn");
    setText("close-shop", t("done"));
    refreshShopTile();
  }
  function requestPurchase(tool, qty) {
    if (TRIAL_ALL_UNLOCKED) return;
    var price = shopPrice(tool, qty);
    shopMessageGood = false;
    if (ownedTools(tool) + qty > SHOP_OWNED_CAP) {
