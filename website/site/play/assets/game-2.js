      wallet.earned[DODO_GIFT_KEY] = Math.max(
        wallet.earned[DODO_GIFT_KEY] || 0, DODO_GIFT_COINS);
    }
    return out;
  }
  function couponIdForAmount(amount) { return "coupon-" + amount; }
  function couponKeyForAmount(amount) {
    return "coupon-2026-12-14-" + amount;
  }
  function sanitizeCoupons(v) {
    var out = { claimed: {} };
    var claimed = isPlainObj(v) && isPlainObj(v.claimed) ? v.claimed : {};
    COUPON_AMOUNTS.forEach(function (amount) {
      var id = couponIdForAmount(amount);
      if (!isPlainObj(claimed[id])) return;
      out.claimed[id] = {
        dev: String(claimed[id].dev || "").slice(0, 64),
        at: clampInt(claimed[id].at, 0, 4102444800000, 0) };
    });
    return out;
  }
  function hagoraCouponNormalize(code) {
    var s = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (s.indexOf("HAGORA") !== 0 && s.length === 12) s = "HAGORA" + s;
    return s;
  }
  function hagoraCouponLookup(code) {
    var norm = hagoraCouponNormalize(code);
    if (norm.length !== 18 || norm.indexOf("HAGORA") !== 0) return null;
    var hit = COUPON_HASHES[hagoraSha256Hex(COUPON_SALT + ":" + norm)];
    return hit ? { id: hit.id, amount: hit.amount } : null;
  }
  function hagoraCouponClaim(statsData, coupon, deviceId, opts) {
    var out = sanitizeStatsData(statsData);
    var amount = coupon && COUPON_AMOUNTS.indexOf(coupon.amount) >= 0 &&
      coupon.id === couponIdForAmount(coupon.amount) ? coupon.amount : 0;
    if (opts && opts.trial) {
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
    assertGoogleRewardGrant(out);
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
  // ---- v8.2 profile + player number + friends + Google reward (pure) --
  // Profile lives inside stats (owner-only players doc when signed in,
  // local-only for guests/trial), so age/gender never leave the owner
  // doc. The ONLY public copy is playerNumbers/{HG-xxxxxx} (and the
  // leaderboard entry): name, chosen avatar (game shape id OR Google
  // photo URL), best score, biggest level, uid. Age, gender and email
  // are never in a public payload (asserted in tests-v82.js).
  var PROFILE_AVATAR_STAGES = [
    { slug: "garden", id: "" }, { slug: "farm", id: "theme-farm" },
    { slug: "sea", id: "theme-sea" }, { slug: "desert", id: "theme-desert" },
    { slug: "jungle", id: "theme-jungle" }, { slug: "snow", id: "theme-snow" },
    { slug: "night", id: "theme-night" }, { slug: "candy", id: "theme-candy" }
  ];
  var PROFILE_FRIENDS_CAP = 50;
  var GOOGLE_REWARD_COINS = 500;
  var GOOGLE_REWARD_TOOL = "hammer";
  var GOOGLE_REWARD_KEY = "grant-google-signin-500";
  function hagoraAvatarId(stageSlug, level) {
    var ok = PROFILE_AVATAR_STAGES.some(function (s) {
      return s.slug === stageSlug;
    });
    if (!ok) return "";
    return stageSlug + ":" + clampInt(level, 0, MAX_LEVEL, 0);
  }
  function hagoraAvatarParse(avatarId) {
    var m = /^([a-z]+):(\d{1,2})$/.exec(String(avatarId || ""));
    if (!m) return null;
    var stage = null;
    PROFILE_AVATAR_STAGES.forEach(function (s) {
      if (s.slug === m[1]) stage = s;
    });
    var level = clampInt(m[2], 0, MAX_LEVEL, -1);
    if (!stage || level < 0 || String(level) !== m[2]) return null;
    return { slug: stage.slug, stageId: stage.id, level: level,
             id: stage.slug + ":" + level };
  }
  function hagoraProfileName(v) {
    var name = String(v == null ? "" : v)
      .replace(/[\u0000-\u001f\u007f<>]/g, " ")
      .replace(/\s+/g, " ").trim().slice(0, 24).trim();
    if (name && /[\uD800-\uDBFF]$/.test(name)) name = name.slice(0, -1);
    return name;
  }
  function hagoraPlayerNumberNormalize(v) {
    var s = String(v == null ? "" : v).toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (s.indexOf("HG") === 0) s = s.slice(2);
    if (!/^\d{6}$/.test(s)) return "";
    var n = parseInt(s, 10);
    if (n < 100000 || n > 999999) return "";
    return "HG-" + s;
  }
  // Deterministic candidate for a signed-in account (attempt bumps on
  // collision); the number itself reveals nothing about the uid.
  function hagoraPlayerNumberForUid(uid, attempt) {
    uid = String(uid || "");
    if (!uid) return "";
    var hex = hagoraSha256Hex("hagora-player-number-v82:" + uid + ":" +
      clampInt(attempt, 0, 99, 0));
    var n = 100000 + (parseInt(hex.slice(0, 8), 16) % 900000);
    return "HG-" + n;
  }
  function hagoraGuestPlayerNumber(rand) {
    var r = isFinite(rand) ? Math.abs(rand) % 1 : Math.random();
    return "HG-" + (100000 + Math.floor(r * 900000));
  }
  function sanitizeProfileFriends(v) {
    var out = {};
    if (!isPlainObj(v)) return out;
    Object.keys(v).sort().forEach(function (k) {
      var number = hagoraPlayerNumberNormalize(k);
      if (!number || !isPlainObj(v[k])) return;
      if (Object.keys(out).length >= 100) return;
      out[number] = {
        at: clampInt(v[k].at, 0, 4102444800000, 0),
        del: v[k].del === true
      };
    });
    return out;
  }
  function sanitizeProfile(v) {
    v = isPlainObj(v) ? v : {};
    var avatar = hagoraAvatarParse(v.avatar);
    var age = clampInt(v.age, 0, 99, 0);
    if (age > 0 && age < 3) age = 0;
    var seen = [];
    if (Array.isArray(v.seenAvatars)) {
      v.seenAvatars.forEach(function (id) {
        var p = hagoraAvatarParse(id);
        if (p && seen.indexOf(p.id) < 0 && seen.length < 88) {
          seen.push(p.id);
        }
      });
    }
    return {
      name: hagoraProfileName(v.name),
      age: age,
      gender: v.gender === "boy" || v.gender === "girl" ? v.gender : "",
      avatar: avatar ? avatar.id : "garden:0",
      avatarKind: v.avatarKind === "google" ? "google" : "shape",
      number: hagoraPlayerNumberNormalize(v.number),
      numberClaimed: v.numberClaimed === true &&
        !!hagoraPlayerNumberNormalize(v.number),
      setupDone: v.setupDone === true,
      skipped: v.skipped === true,
      seenAvatars: seen,
      seenInit: v.seenInit === true,
      friends: sanitizeProfileFriends(v.friends),
      updatedAt: clampInt(v.updatedAt, 0, 4102444800000, 0)
    };
  }
  function hagoraProfileFriendNumbers(profile) {
    var p = sanitizeProfile(profile);
    return Object.keys(p.friends).filter(function (n) {
      return !p.friends[n].del;
    }).sort(function (a, b) {
      return (p.friends[a].at || 0) - (p.friends[b].at || 0) ||
        (a < b ? -1 : 1);
    });
  }
  // A shape unlocks as an avatar when reached in its stage: stageMax
  // (highest level reached) or an album drop/made count. The first
  // fruit shape is always unlocked; trial unlocks every avatar locally.
  function hagoraAvatarUnlocked(statsData, avatarId, trial) {
    var p = hagoraAvatarParse(avatarId);
    if (!p) return false;
    if (trial) return true;
    if (p.slug === "garden" && p.level === 0) return true;
    var s = isPlainObj(statsData) ? statsData : {};
    var stageMax = isPlainObj(s.stageMax) ? s.stageMax : {};
    var reached = clampInt(stageMax[p.stageId], 0, MAX_LEVEL, 0);
    if (p.level > 0 && reached >= p.level) return true;
    var album = isPlainObj(s.album) ? s.album : {};
    var entry = album[stageStatsKey(p.stageId)];
    if (isPlainObj(entry)) {
      var drop = Array.isArray(entry.drop) ? entry.drop : [];
      var made = Array.isArray(entry.made) ? entry.made : [];
      if ((drop[p.level] || 0) > 0 || (made[p.level] || 0) > 0) {
        return true;
      }
      if (p.level === 0 &&
          drop.concat(made).some(function (n) { return n > 0; })) {
        return true;
      }
    }
    if (p.level === 0) {
      var ss = isPlainObj(s.stageStats)
        ? s.stageStats[stageStatsKey(p.stageId)] : null;
      if (ss && ss.runs > 0) return true;
      if (reached > 0) return true;
    }
    return false;
  }
  function hagoraUnlockedAvatars(statsData, trial) {
    var out = [];
    PROFILE_AVATAR_STAGES.forEach(function (stage) {
      for (var level = 0; level <= MAX_LEVEL; level++) {
        var id = stage.slug + ":" + level;
        if (hagoraAvatarUnlocked(statsData, id, trial)) out.push(id);
      }
    });
    return out;
  }
  // Newly unlocked since the picker was last viewed (red dot + marker).
  // Before the seen-baseline exists nothing counts as new, so existing
  // players are not greeted by a dot for shapes they reached long ago.
  function hagoraNewAvatars(statsData, trial) {
    var s = isPlainObj(statsData) ? statsData : {};
    var p = sanitizeProfile(s.profile);
    if (!p.seenInit) return [];
    return hagoraUnlockedAvatars(s, trial).filter(function (id) {
      return p.seenAvatars.indexOf(id) < 0;
    });
  }
  function hagoraProfileShouldShowSetup(statsData) {
    var s = isPlainObj(statsData) ? statsData : {};
    return !sanitizeProfile(s.profile).setupDone;
  }
  // Save setup/profile edits. Name/age/gender are all optional (the
  // setup is skippable and never blocks play); an entered age must be
  // a whole number 3..99. Choosing a locked avatar is refused.
  function hagoraProfileSave(statsData, input, opts) {
    var out = sanitizeStatsData(statsData);
    input = isPlainObj(input) ? input : {};
    opts = isPlainObj(opts) ? opts : {};
    var age = input.age === "" || input.age == null ? 0
      : Number(input.age);
    if (!isFinite(age) || Math.floor(age) !== age ||
        (age !== 0 && (age < 3 || age > 99))) {
      return { ok: false, reason: "age", stats: out };
    }
    var avatar = hagoraAvatarParse(input.avatar || out.profile.avatar);
    if (!avatar) return { ok: false, reason: "avatar", stats: out };
    if (!hagoraAvatarUnlocked(out, avatar.id, opts.trial)) {
      return { ok: false, reason: "locked", stats: out };
    }
    out.profile.name = hagoraProfileName(input.name);
    out.profile.age = age;
    out.profile.gender = input.gender === "boy" ||
      input.gender === "girl" ? input.gender : "";
    out.profile.avatar = avatar.id;
    out.profile.avatarKind = input.avatarKind === "google" &&
      opts.hasGooglePhoto ? "google" : "shape";
    out.profile.setupDone = true;
    out.profile.skipped = false;
    out.profile.updatedAt =
      clampInt(opts.now, 0, 4102444800000, 0) || Date.now();
    return { ok: true, reason: "saved", stats: out };
  }
  function hagoraProfileSkip(statsData, opts) {
    var out = sanitizeStatsData(statsData);
    opts = isPlainObj(opts) ? opts : {};
    out.profile.setupDone = true;
    out.profile.skipped = true;
    out.profile.updatedAt =
      clampInt(opts.now, 0, 4102444800000, 0) || Date.now();
    return { ok: true, reason: "skipped", stats: out };
  }
  // Viewing the picker marks every currently-unlocked avatar seen
  // (clears the red dot); the marker set is computed BEFORE this runs.
  function hagoraProfileMarkAvatarsSeen(statsData, trial) {
    var out = sanitizeStatsData(statsData);
    out.profile.seenAvatars = hagoraUnlockedAvatars(out, trial);
    out.profile.seenInit = true;
    return out;
  }
  function hagoraProfileEnsureSeenBaseline(statsData, trial) {
    var out = sanitizeStatsData(statsData);
    if (!out.profile.seenInit) {
      out.profile.seenAvatars = hagoraUnlockedAvatars(out, trial);
      out.profile.seenInit = true;
    }
    return out;
  }
  function mergeProfile(a, b) {
    a = sanitizeProfile(a); b = sanitizeProfile(b);
    // Identity fields: last writer wins (updatedAt); ties keep `a`
    // (local) so a merge never flip-flops.
    var win = b.updatedAt > a.updatedAt ? b : a;
    var out = {
      name: win.name, age: win.age, gender: win.gender,
      avatar: win.avatar, avatarKind: win.avatarKind,
      number: "", numberClaimed: false,
      setupDone: a.setupDone || b.setupDone,
      skipped: win.skipped && !(a.name || b.name),
      seenAvatars: [], seenInit: a.seenInit || b.seenInit,
      friends: {}, updatedAt: Math.max(a.updatedAt, b.updatedAt)
    };
    if (out.setupDone && (a.name || b.name)) out.skipped = false;
    // A cloud-claimed number always beats an unclaimed local/guest
    // candidate; two claimed numbers for one account should not
    // exist, so keep the winner's (then the smaller, deterministically).
    if (a.numberClaimed && b.numberClaimed) {
      out.number = win.numberClaimed ? win.number
        : (a.number < b.number ? a.number : b.number);
      out.numberClaimed = true;
    } else if (a.numberClaimed || b.numberClaimed) {
      out.number = a.numberClaimed ? a.number : b.number;
      out.numberClaimed = true;
    } else {
      out.number = win.number || a.number || b.number;
    }
    a.seenAvatars.concat(b.seenAvatars).forEach(function (id) {
      if (out.seenAvatars.indexOf(id) < 0 &&
          out.seenAvatars.length < 88) out.seenAvatars.push(id);
    });
    [a, b].forEach(function (side) {
      Object.keys(side.friends).forEach(function (n) {
        var cur = out.friends[n], next = side.friends[n];
        if (!cur || next.at > cur.at ||
            (next.at === cur.at && next.del && !cur.del)) {
          out.friends[n] = { at: next.at, del: next.del };
        }
      });
    });
    out.friends = sanitizeProfileFriends(out.friends);
    return out;
  }
  // The exact public payload (playerNumbers doc). Whitelist only:
  // age/gender/email can never ride along, whatever the caller passes.
  function hagoraPublicProfilePayload(input) {
    input = isPlainObj(input) ? input : {};
    var avatar = hagoraAvatarParse(input.avatar);
    var kind = input.avatarKind === "google" ? "google" : "shape";
    var photo = typeof input.photo === "string" &&
      input.photo.length <= 500 && /^https:\/\//.test(input.photo)
      ? input.photo : "";
    if (kind === "google" && !photo) kind = "shape";
    var name = hagoraProfileName(input.name) || "Player";
    return {
      uid: String(input.uid || "").slice(0, 128),
      name: name,
      avatarKind: kind,
      avatar: kind === "shape" ? (avatar ? avatar.id : "garden:0") : "",
      photo: kind === "google" ? photo : "",
      best: clampInt(input.best, 0, 10000000, 0),
      maxLevel: clampInt(input.maxLevel, 0, MAX_LEVEL, 0),
      updatedAt: clampInt(input.updatedAt, 0, 4102444800000, 0) ||
        Date.now()
    };
  }
  function sanitizePublicProfile(v, number) {
    if (!isPlainObj(v)) return null;
    var p = hagoraPublicProfilePayload(v);
    if (!p.uid) return null;
    p.number = hagoraPlayerNumberNormalize(number || v.number);
    return p;
  }
  // Friends add/remove validation (pure). Lookup itself is Firestore.
  function hagoraFriendAddCheck(profile, input, ownNumber) {
    var number = hagoraPlayerNumberNormalize(input);
    if (!number) return { ok: false, reason: "invalid", number: "" };
    if (number === hagoraPlayerNumberNormalize(ownNumber)) {
      return { ok: false, reason: "self", number: number };
    }
    var friends = hagoraProfileFriendNumbers(profile);
    if (friends.indexOf(number) >= 0) {
      return { ok: false, reason: "already", number: number };
    }
    if (friends.length >= PROFILE_FRIENDS_CAP) {
      return { ok: false, reason: "full", number: number };
    }
    return { ok: true, reason: "ok", number: number };
  }
  function hagoraFriendSet(statsData, number, added, opts) {
    var out = sanitizeStatsData(statsData);
    var n = hagoraPlayerNumberNormalize(number);
    if (!n) return { ok: false, reason: "invalid", stats: out };
    opts = isPlainObj(opts) ? opts : {};
    out.profile.friends[n] = {
      at: clampInt(opts.now, 0, 4102444800000, 0) || Date.now(),
      del: !added
    };
    out.profile.updatedAt = out.profile.friends[n].at;
    return { ok: true, reason: added ? "added" : "removed",
             number: n, stats: out };
  }
  // ---- Google sign-in reward: 500 coins + 1 hammer, once per account.
  // Coins ride a synthetic earned key (max-merge pays once); the tool
  // is a per-device bought entry, so a two-device double claim is
  // compensated in mergeGoogleReward (comp flag, like login rewards).
  // A hammer at the owned cap (9) converts to its shop price (80).
  function sanitizeGoogleReward(v) {
    v = isPlainObj(v) ? v : {};
    return { claimed: v.claimed === true,
      dev: String(v.dev || "").slice(0, 64),
      at: clampInt(v.at, 0, 4102444800000, 0),
      tool: v.tool === true,
      overflow: v.overflow === SHOP_PRICES[GOOGLE_REWARD_TOOL]
        ? SHOP_PRICES[GOOGLE_REWARD_TOOL] : 0,
      comp: v.comp === true };
  }
  function assertGoogleRewardGrant(out) {
    if (out.googleReward && out.googleReward.claimed) {
      out.wallet.earned[GOOGLE_REWARD_KEY] = Math.max(
        out.wallet.earned[GOOGLE_REWARD_KEY] || 0,
        GOOGLE_REWARD_COINS + (out.googleReward.overflow || 0));
    }
  }
  function hagoraGoogleRewardClaim(statsData, uid, deviceId, opts) {
    var out = sanitizeStatsData(statsData);
    opts = isPlainObj(opts) ? opts : {};
    if (opts.trial) {
      return { ok: false, reason: "trial", coins: 0, tool: "",
        overflowCoins: 0, stats: out };
    }
    if (!uid) {
      return { ok: false, reason: "guest", coins: 0, tool: "",
        overflowCoins: 0, stats: out };
    }
    if (out.googleReward.claimed) {
      return { ok: false, reason: "already", coins: 0, tool: "",
        overflowCoins: 0, stats: out };
    }
    var dev = String(deviceId || "device").slice(0, 64) || "device";
    var toolGranted = "", overflowCoins = 0;
    if (walletOwned(out.wallet, GOOGLE_REWARD_TOOL) >= SHOP_OWNED_CAP) {
      overflowCoins = SHOP_PRICES[GOOGLE_REWARD_TOOL];
    } else {
      if (!isPlainObj(out.wallet.bought[dev])) {
        out.wallet.bought[dev] = { hammer: 0, bomb: 0, swap: 0,
          shake: 0, shrink: 0 };
      }
      out.wallet.bought[dev][GOOGLE_REWARD_TOOL] =
        (out.wallet.bought[dev][GOOGLE_REWARD_TOOL] || 0) + 1;
      toolGranted = GOOGLE_REWARD_TOOL;
    }
    out.googleReward = { claimed: true, dev: dev,
      at: clampInt(opts.now, 0, 4102444800000, 0) || Date.now(),
      tool: !!toolGranted, overflow: overflowCoins, comp: false };
    assertGoogleRewardGrant(out);
    return { ok: true, reason: "claimed",
      coins: GOOGLE_REWARD_COINS + overflowCoins, tool: toolGranted,
      overflowCoins: overflowCoins,
      balance: walletBalance(out.wallet), stats: out };
  }
  function mergeGoogleReward(a, b, wallet) {
    a = sanitizeGoogleReward(a); b = sanitizeGoogleReward(b);
    if (!a.claimed || !b.claimed) {
      var only = a.claimed ? a : b;
      if (only.claimed && wallet) {
        wallet.earned[GOOGLE_REWARD_KEY] = Math.max(
          wallet.earned[GOOGLE_REWARD_KEY] || 0,
          GOOGLE_REWARD_COINS + only.overflow);
      }
      return only;
    }
    // Claimed on two devices before syncing: earlier claim is
    // canonical; compensate the duplicate exactly once (comp flag
    // stops a re-merge compensating again).
    var keep = (a.at && b.at) ? (a.at <= b.at ? a : b)
      : (a.dev <= b.dev ? a : b);
    var dup = keep === a ? b : a;
    var out = { claimed: true, dev: keep.dev, at: keep.at,
      tool: keep.tool, overflow: keep.overflow,
      comp: keep.comp || dup.comp };
    if (wallet) {
      wallet.earned[GOOGLE_REWARD_KEY] = Math.max(
        wallet.earned[GOOGLE_REWARD_KEY] || 0,
        GOOGLE_REWARD_COINS + keep.overflow);
      if (!out.comp) {
        if (dup.tool && dup.dev) {
          if (!isPlainObj(wallet.used[dup.dev])) {
            wallet.used[dup.dev] = { hammer: 0, bomb: 0, swap: 0,
              shake: 0, shrink: 0 };
          }
          wallet.used[dup.dev][GOOGLE_REWARD_TOOL] =
            (wallet.used[dup.dev][GOOGLE_REWARD_TOOL] || 0) + 1;
        }
        if (dup.overflow) {
          wallet.spent[GOOGLE_REWARD_KEY + "-comp"] = Math.max(
            wallet.spent[GOOGLE_REWARD_KEY + "-comp"] || 0, dup.overflow);
        }
        out.comp = true;
      }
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
      loginRewards: sanitizeLoginRewards(v.loginRewards),
      dodoGift: sanitizeDodoGift(v.dodoGift),
      coupons: sanitizeCoupons(v.coupons),
      referral: sanitizeReferral(v.referral),
      profile: sanitizeProfile(v.profile),
      googleReward: sanitizeGoogleReward(v.googleReward)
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
      referral: { ownCode: "", claimed: null, rewarded: {} },
      profile: sanitizeProfile(null),
      googleReward: { claimed: false, dev: "", at: 0, tool: false,
        overflow: 0, comp: false }
    };
    out.loginRewards = mergeLoginRewards(a.loginRewards, b.loginRewards, out.wallet);
    out.dodoGift = mergeDodoGift(a.dodoGift, b.dodoGift, out.wallet);
    out.coupons = mergeCoupons(a.coupons, b.coupons, out.wallet);
    out.referral = mergeReferral(a.referral, b.referral, out.wallet);
    out.profile = mergeProfile(a.profile, b.profile);
    out.googleReward = mergeGoogleReward(a.googleReward, b.googleReward, out.wallet);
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
    var lbAvatar = hagoraAvatarParse(v.avatar);
    return {
      name: name, photo: photo,
      playerNumber: hagoraPlayerNumberNormalize(v.playerNumber),
      avatar: lbAvatar ? lbAvatar.id : "",
      avatarKind: v.avatarKind === "google" ? "google" : "shape",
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
      name: input.name, photo: input.photo,
      playerNumber: input.playerNumber, avatar: input.avatar,
      avatarKind: input.avatarKind, best: input.best,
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
    if (next.name !== prev.name || next.photo !== prev.photo ||
        next.playerNumber !== prev.playerNumber ||
        next.avatar !== prev.avatar ||
        next.avatarKind !== prev.avatarKind) return true;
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
      name: b.name, photo: b.photo, playerNumber: b.playerNumber,
      avatar: b.avatar, avatarKind: b.avatarKind,
      best: Math.max(a.best, b.best), stageBest: stageBest,
      maxLevel: Math.max(a.maxLevel, b.maxLevel),
      updatedAt: Math.max(a.updatedAt, b.updatedAt)
    };
  }
  // Submit decision (v8.2, no opt-in): signed-in + not trial + improvement +
  // >=60s throttle. Returns a reason string for tests/UI.
  function hagoraLeaderboardShouldSubmit(state) {
    state = isPlainObj(state) ? state : {};
    if (state.trial) return "trial";
    if (!state.signedIn) return "guest";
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
