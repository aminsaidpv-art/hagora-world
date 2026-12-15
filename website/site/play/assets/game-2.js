      day: clampInt(v.day, 0, 7, 0),
      cycle: clampInt(v.cycle, 0, 100000, 0),
      lastDate: (typeof v.lastDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(v.lastDate)) ? v.lastDate : "", // calendar-checked in hagoraLoginState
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
  function hagoraValidDateStr(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ""))) return false;
    var p = String(s).split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 &&
      d.getUTCDate() === p[2];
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
      claimable: !claimedToday && hagoraValidDateStr(today) &&
        !(lr.lastDate && lr.lastDate > today)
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
    // A future-dated claim (wrong clock) keeps its grant record but
    // must not drag day/lastDate into the future and skew the cycle.
    var cairoToday = hagoraCairoDateStr(Date.now());
    var pastDates = dates.filter(function (d) { return d <= cairoToday; });
    var last = pastDates.length ? pastDates[pastDates.length - 1] : "";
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

  // ---- v7.8 targeted gift + gift coupons (pure) ---------------------
  // One signed-in player receives a one-time gift window (drawn gift
  // icon, claim button) granting coins through the wallet earned
  // ledger under a synthetic key. The same gift window serves coupon
  // redemption from Settings. Each grant uses its own synthetic
  // earned-ledger key set to exactly the amount (max, never +=), so
  // claiming on two devices merges by max on that key and pays once;
  // the claimed flag/id also lives in synced stats, so the popup
  // never re-grants after a cloud merge. No Firestore rules change:
  // both fields nest inside stats (map, <=64 keys).
  var DODO_GIFT_UID = "OslKmoZCTBbYHiFuNCKVz4OXKk53";
  var DODO_GIFT_COINS = 3000;
  var DODO_GIFT_KEY = "grant-2026-12-14-dodo";
  var COUPON_SALT = "hagora-coupon-v78-2026";
  var COUPON_AMOUNTS = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000];
  // Only salted SHA-256 hashes of the coupon codes live in the game
  // (the repository is public); the codes themselves never do.
  var COUPON_HASHES = {
    "b98fc2e986c48b1b0f84d0c87c12c0cc92ffa2f7ad7897349ce94bb6cc17775f": { id: "coupon-1000", amount: 1000 },
    "237aab90561da2e5943cfca69ca586c6dfa22122ab70df7e308249d895988352": { id: "coupon-2000", amount: 2000 },
    "9ef69cfdc9efdd153211366f0257a535fe1cfccd55ffafc4458663fe062bc534": { id: "coupon-3000", amount: 3000 },
    "06fc4ee60b8e47477f581f497744ae1d35d3fc5b6d68c4d46323b85b117f152e": { id: "coupon-4000", amount: 4000 },
    "d7eef2e2c13575d269f2d37893392926ac803517f1140ea658afefa3e33bbcfd": { id: "coupon-5000", amount: 5000 },
    "f10fe5e70b3729c75751f6fc96fc86ee0e17314756eee6ccc0a76073daf29280": { id: "coupon-6000", amount: 6000 },
    "21765fcdeee5e80833800b3a6eb7d835992eb2d70992eb385b2d3a71abe26f6b": { id: "coupon-7000", amount: 7000 },
    "a8cf8c6214e6134496f805f3325f18b251736d426a789204d0320ab53e3ecc91": { id: "coupon-8000", amount: 8000 }
  };
  // Synchronous SHA-256 (hex), so coupon checks work identically in
  // the app WebView, web and PWA without crypto.subtle availability
  // or secure-context differences. Verified against known vectors
  // in tests-v78.js.
  function hagoraSha256Hex(input) {
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,
      0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,
      0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,
      0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,
      0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,
      0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,
      0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,
      0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,
      0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,
      0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,
      0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,
      0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var bytes = [];
    var str = unescape(encodeURIComponent(String(input)));
    for (var i = 0; i < str.length; i++) bytes.push(str.charCodeAt(i));
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (var j = 7; j >= 0; j--) {
      bytes.push(Math.floor(bitLen / Math.pow(2, j * 8)) & 0xff);
    }
    function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
    var w = new Array(64);
    for (var b = 0; b < bytes.length; b += 64) {
      for (var t = 0; t < 16; t++) {
        w[t] = (bytes[b + t * 4] << 24) | (bytes[b + t * 4 + 1] << 16) |
          (bytes[b + t * 4 + 2] << 8) | bytes[b + t * 4 + 3];
      }
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5],
        g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & bb) ^ (a & c) ^ (bb & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H = [(H[0] + a) | 0, (H[1] + bb) | 0, (H[2] + c) | 0, (H[3] + d) | 0,
        (H[4] + e) | 0, (H[5] + f) | 0, (H[6] + g) | 0, (H[7] + h) | 0];
    }
    return H.map(function (x) {
      return ("00000000" + (x >>> 0).toString(16)).slice(-8);
    }).join("");
  }
  function sanitizeDodoGift(v) {
    v = isPlainObj(v) ? v : {};
    return { claimed: v.claimed === true,
      dev: String(v.dev || "").slice(0, 64),
      at: clampInt(v.at, 0, 4102444800000, 0) };
  }
  function hagoraDodoGiftEligible(statsData, uid, trial) {
    if (trial || !uid || uid !== DODO_GIFT_UID) return false;
    return !sanitizeDodoGift(isPlainObj(statsData) &&
      statsData.dodoGift).claimed;
  }
  function hagoraDodoGiftClaim(statsData, uid, deviceId, opts) {
    var out = sanitizeStatsData(statsData);
    if (opts && opts.trial) {
      return { ok: false, reason: "trial", coins: 0, stats: out };
    }
    if (!uid || uid !== DODO_GIFT_UID) {
      return { ok: false, reason: "not-target", coins: 0, stats: out };
    }
    if (out.dodoGift.claimed) {
      return { ok: false, reason: "already", coins: 0, stats: out };
    }
    var dev = String(deviceId || "device").slice(0, 64) || "device";
    out.wallet.earned[DODO_GIFT_KEY] = Math.max(
      out.wallet.earned[DODO_GIFT_KEY] || 0, DODO_GIFT_COINS);
    out.dodoGift = { claimed: true, dev: dev,
      at: clampInt(opts && opts.now, 0, 4102444800000, 0) || Date.now() };
    return { ok: true, reason: "claimed", coins: DODO_GIFT_COINS,
      balance: walletBalance(out.wallet), stats: out };
  }
  function mergeDodoGift(a, b, wallet) {
    a = sanitizeDodoGift(a); b = sanitizeDodoGift(b);
    var out = a.claimed ? a : b;
    if (a.claimed && b.claimed) {
      // Claimed on two devices: keep the earlier claim record; the
      // duplicate grant is compensated by construction because both
      // devices wrote the same synthetic earned key, which the wallet
      // merge takes by max, paying the gift exactly once.
      out = (a.at && b.at) ? (a.at <= b.at ? a : b)
        : (a.dev <= b.dev ? a : b);
    }
    if (out.claimed && wallet) {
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
  // ---- v8.5 friend requests (pure) -----------------------------------
  // Adding by player number SENDS a request; the recipient accepts or
  // declines. One doc per ordered pair in friendRequests/{fromUid_toUid}
  // (deterministic id = no duplicates). Accepted = mutual friends for
  // BOTH sides (each side lists incoming + outgoing). Decline/cancel/
  // remove deletes the doc, so a fresh request stays possible. Legacy
  // local friends (stats.profile.friends, pre-v8.5 one-way adds) keep
  // showing as before; they never auto-become mutual without consent.
  // Payload whitelist only: uids + player numbers + status + times —
  // never age, gender or email (mirrored in firestore.rules).
  function hagoraFriendRequestId(fromUid, toUid) {
    fromUid = String(fromUid || "").slice(0, 128);
    toUid = String(toUid || "").slice(0, 128);
    if (!fromUid || !toUid || fromUid === toUid) return "";
    return fromUid + "_" + toUid;
  }
  function hagoraFriendRequestPayload(input) {
    input = isPlainObj(input) ? input : {};
    var now = clampInt(input.now, 0, 4102444800000, 0) || Date.now();
    return {
      fromUid: String(input.fromUid || "").slice(0, 128),
      toUid: String(input.toUid || "").slice(0, 128),
      fromNumber: hagoraPlayerNumberNormalize(input.fromNumber),
      toNumber: hagoraPlayerNumberNormalize(input.toNumber),
      status: input.status === "accepted" ? "accepted" : "pending",
      createdAt: clampInt(input.createdAt, 0, 4102444800000, 0) || now,
      updatedAt: now
    };
  }
  function sanitizeFriendRequest(v, id) {
    if (!isPlainObj(v)) return null;
    var p = hagoraFriendRequestPayload({
      fromUid: v.fromUid, toUid: v.toUid, fromNumber: v.fromNumber,
      toNumber: v.toNumber, status: v.status,
      createdAt: v.createdAt, now: v.updatedAt });
    if (!p.fromUid || !p.toUid || p.fromUid === p.toUid) return null;
    if (!p.fromNumber || !p.toNumber) return null;
    if (v.status !== "pending" && v.status !== "accepted") return null;
    p.id = hagoraFriendRequestId(p.fromUid, p.toUid);
    if (id && id !== p.id) return null;
    return p;
  }
  // Split every request touching `uid` into incoming pending, outgoing
  // pending and accepted mutual friends (other side's uid + number).
  function hagoraFriendRequestLists(requests, uid) {
    var out = { incoming: [], outgoing: [], friends: [] };
    uid = String(uid || "");
    if (!uid || !Array.isArray(requests)) return out;
    var seen = {};
    requests.forEach(function (raw) {
      var r = sanitizeFriendRequest(raw, raw && raw.id);
      if (!r || seen[r.id]) return;
      seen[r.id] = true;
      if (r.toUid === uid && r.status === "pending") out.incoming.push(r);
      else if (r.fromUid === uid && r.status === "pending") {
        out.outgoing.push(r);
      } else if (r.status === "accepted" &&
                 (r.fromUid === uid || r.toUid === uid)) {
        var mine = r.fromUid === uid;
        out.friends.push({ uid: mine ? r.toUid : r.fromUid,
          number: mine ? r.toNumber : r.fromNumber, requestId: r.id,
          at: r.updatedAt });
      }
    });
    var byTime = function (a, b) {
      return (a.createdAt || a.at || 0) - (b.createdAt || b.at || 0);
    };
    out.incoming.sort(byTime); out.outgoing.sort(byTime);
    out.friends.sort(byTime);
    return out;
  }
  function hagoraFriendRequestState(requests, uid, otherUid) {
    var lists = hagoraFriendRequestLists(requests, uid);
    var i;
    for (i = 0; i < lists.friends.length; i++) {
      if (lists.friends[i].uid === otherUid) return "friends";
    }
    for (i = 0; i < lists.outgoing.length; i++) {
      if (lists.outgoing[i].toUid === otherUid) return "outgoing";
    }
    for (i = 0; i < lists.incoming.length; i++) {
      if (lists.incoming[i].fromUid === otherUid) return "incoming";
    }
    return "none";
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

  // ---- Legendary merge (v8.4): two largest shapes (level 10 + 10)
  // vanish and free the board. Amin chose a grand celebration:
  // +1000 coins, hammer + bomb, +5000 score. Coins ride a synthetic
  // earned key per run event (grant-legendary-<eventId>, max-merge
  // pays once); tools are per-device bought entries, so the same
  // event claimed on two devices is compensated in
  // mergeLegendaryEvents. A tool at the owned cap (9) converts to
  // its shop price. Friend challenge: celebration + score only
  // (progression-isolated, no coins/tools/count). Trial: celebration
  // + score + local count, no coins/tools. Daily counts like normal.
  var LEGENDARY_COINS = 1000;
  var LEGENDARY_SCORE = 5000;
  var LEGENDARY_TOOLS = ["hammer", "bomb"];
  function legendaryEventKey(eventId) {
    return ("grant-legendary-" + String(eventId || ""))
      .replace(/[^A-Za-z0-9-]/g, "").slice(0, 64);
  }
  function sanitizeLegendaryEvents(v) {
    var out = {};
    if (!isPlainObj(v)) return out;
    var ids = Object.keys(v).filter(function (k) {
      return k !== "__proto__" && k !== "constructor" &&
        k !== "prototype" && isPlainObj(v[k]);
    }).sort(function (x, y) {
      return clampInt(v[x].at, 0, 4102444800000, 0) -
        clampInt(v[y].at, 0, 4102444800000, 0);
    }).slice(-64);
    ids.forEach(function (id) {
      var e = v[id];
      out[String(id).slice(0, 48)] = {
        stage: STAGE_IDS.indexOf(e.stage) >= 0 ? e.stage : "",
        dev: String(e.dev || "").slice(0, 64),
        at: clampInt(e.at, 0, 4102444800000, 0),
        coins: clampInt(e.coins, 0, LEGENDARY_COINS +
          SHOP_PRICES.hammer + SHOP_PRICES.bomb, 0),
        overflow: clampInt(e.overflow, 0,
          SHOP_PRICES.hammer + SHOP_PRICES.bomb, 0),
        tools: LEGENDARY_TOOLS.filter(function (n) {
          return Array.isArray(e.tools) && e.tools.indexOf(n) >= 0;
        }),
        comp: e.comp === true
      };
    });
    return out;
  }
  function hagoraLegendaryMerge(statsData, stageId, deviceId, eventId, opts) {
    var out = sanitizeStatsData(statsData);
    opts = isPlainObj(opts) ? opts : {};
    var base = { celebrate: true, score: LEGENDARY_SCORE, coins: 0,
      tools: [], overflowCoins: 0, stats: out };
    if (opts.friend) {
      base.ok = false; base.reason = "friend"; return base;
    }
    var id = String(eventId || "").replace(/[^A-Za-z0-9-]/g, "")
      .slice(0, 48);
    if (!id) { base.ok = false; base.reason = "invalid"; return base; }
    if (out.legendaryEvents[id]) {
      base.ok = false; base.reason = "duplicate"; return base;
    }
    var dev = String(deviceId || "device").slice(0, 64) || "device";
    var key = stageStatsKey(STAGE_IDS.indexOf(stageId) >= 0
      ? stageId : "");
    // Per-stage count: stageStats total + per-device contrib bucket
    // (additive cloud merge). A stats object with no contrib yet gets
    // a bucket seeded from its current totals first, so legacy
    // counters are never lost by creating a partial bucket.
    if (!isPlainObj(out._contrib)) {
      out._contrib = {};
      out._contrib[dev] = contribBucketFromTotals(out);
    }
    if (!isPlainObj(out._contrib[dev])) {
      out._contrib[dev] = sanitizeContribBucket(null);
    }
    if (!isPlainObj(out.stageStats[key])) {
      out.stageStats[key] = { best: 0, runs: 0, legendary: 0 };
    }
    out.stageStats[key].legendary = Math.min(1000000,
      (out.stageStats[key].legendary || 0) + 1);
    var bucket = sanitizeContribBucket(out._contrib[dev]);
    bucket.stageLegendary[key] = Math.min(1000000,
      (bucket.stageLegendary[key] || 0) + 1);
    out._contrib[dev] = bucket;
    var granted = [], overflow = 0, coins = 0;
    if (!opts.trial) {
      LEGENDARY_TOOLS.forEach(function (name) {
        if (walletOwned(out.wallet, name) >= SHOP_OWNED_CAP) {
          overflow += SHOP_PRICES[name];
        } else {
          if (!isPlainObj(out.wallet.bought[dev])) {
            out.wallet.bought[dev] = { hammer: 0, bomb: 0, swap: 0,
              shake: 0, shrink: 0 };
          }
          out.wallet.bought[dev][name] =
            (out.wallet.bought[dev][name] || 0) + 1;
          granted.push(name);
        }
      });
      coins = LEGENDARY_COINS + overflow;
      var wkey = legendaryEventKey(id);
      out.wallet.earned[wkey] = Math.max(
        out.wallet.earned[wkey] || 0, coins);
    }
    out.legendaryEvents[id] = {
      stage: STAGE_IDS.indexOf(stageId) >= 0 ? stageId : "",
      dev: dev,
      at: clampInt(opts.now, 0, 4102444800000, 0) || Date.now(),
      coins: coins, overflow: overflow, tools: granted, comp: false
    };
    out.legendaryEvents = sanitizeLegendaryEvents(out.legendaryEvents);
    base.ok = true; base.reason = "legendary";
    base.coins = coins; base.tools = granted;
    base.overflowCoins = overflow;
    base.count = out.stageStats[key].legendary;
    base.balance = walletBalance(out.wallet);
    base.stats = out;
    return base;
  }
  function mergeLegendaryEvents(a, b, wallet) {
    a = sanitizeLegendaryEvents(a); b = sanitizeLegendaryEvents(b);
    var out = {};
    [a, b].forEach(function (src) {
      Object.keys(src).forEach(function (id) {
        var e = src[id], cur = out[id];
        if (!cur) { out[id] = e; return; }
        if (cur.dev === e.dev) {
          if (e.comp) cur.comp = true;
          return;
        }
        // Same run event granted on two devices: coins already pay
        // once (shared synthetic key, max); compensate the duplicate
        // tools/overflow exactly once.
        var keep = (cur.at && e.at) ? (cur.at <= e.at ? cur : e)
          : (cur.dev <= e.dev ? cur : e);
        var dup = keep === cur ? e : cur;
        if (wallet && !keep.comp && !dup.comp) {
          dup.tools.forEach(function (name) {
            if (!isPlainObj(wallet.used[dup.dev])) {
              wallet.used[dup.dev] = { hammer: 0, bomb: 0, swap: 0,
                shake: 0, shrink: 0 };
            }
            wallet.used[dup.dev][name] =
              (wallet.used[dup.dev][name] || 0) + 1;
          });
          if (dup.overflow) {
            var ckey = legendaryEventKey(id) + "-comp";
            wallet.spent[ckey] = Math.max(wallet.spent[ckey] || 0,
              dup.overflow);
          }
        }
        keep.comp = keep.comp || dup.comp || !!wallet;
        out[id] = keep;
      });
    });
    if (wallet) {
      Object.keys(out).forEach(function (id) {
        if (out[id].coins > 0) {
          var wkey = legendaryEventKey(id);
          wallet.earned[wkey] = Math.max(wallet.earned[wkey] || 0,
            out[id].coins);
        }
      });
    }
    return sanitizeLegendaryEvents(out);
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
