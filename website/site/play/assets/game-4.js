  function cloudMergeStats(a, b) {
    a = (a && typeof a === "object" && !Array.isArray(a)) ? a : {};
    b = (b && typeof b === "object" && !Array.isArray(b)) ? b : {};
    var out = cloudClone(a) || {};
    ["watermelons", "bestCombo", "games", "peachCount", "bestScoreRun", "dailyDone"].forEach(function (k) {
      out[k] = Math.max(cloudNum(a[k]), cloudNum(b[k]));
    });
    out.fruitCounts = cloudMaxArr(a.fruitCounts, b.fruitCounts);
    out.dropCounts = cloudMaxArr(a.dropCounts, b.dropCounts);
    out.stageMax = {};
    [a.stageMax, b.stageMax].forEach(function (src) {
      if (!src || typeof src !== "object" || Array.isArray(src)) return;
      Object.keys(src).forEach(function (k) {
        var key = k === "garden" ? "" : k; // cloud "garden" == local ""
        out.stageMax[key] = Math.max(cloudNum(out.stageMax[key]), cloudNum(src[k]));
      });
    });
    out.missionsClaimed = {};
    [a.missionsClaimed, b.missionsClaimed].forEach(function (src) {
      if (!src || typeof src !== "object" || Array.isArray(src)) return;
      Object.keys(src).forEach(function (k) { if (src[k]) out.missionsClaimed[k] = true; });
    });
    var order = ["", "theme-sea", "theme-desert", "theme-night", "theme-snow", "theme-candy", "theme-farm", "theme-jungle"];
    var union = {};
    [a.unlockedStages, b.unlockedStages].forEach(function (src) {
      if (Array.isArray(src)) src.forEach(function (id) { if (typeof id === "string") union[id] = true; });
    });
    out.unlockedStages = order.filter(function (id) { return union[id]; })
      .concat(Object.keys(union).filter(function (id) { return order.indexOf(id) < 0; }));
    out.album = cloudMergeAlbum(a.album, b.album);
    // keep any other counters from either side at their maximum
    [a, b].forEach(function (src) {
      Object.keys(src).forEach(function (k) {
        if (out[k] !== undefined) return;
        out[k] = cloudClone(src[k]);
      });
    });
    return out;
  }
  function cloudMergeDailyBest(a, b) {
    a = (a && typeof a === "object") ? a : null;
    b = (b && typeof b === "object") ? b : null;
    if (!a) return cloudClone(b);
    if (!b) return cloudClone(a);
    if (a.date === b.date) {
      return { date: a.date, score: Math.max(cloudNum(a.score), cloudNum(b.score)), won: !!(a.won || b.won) };
    }
    return cloudClone(String(a.date || "") > String(b.date || "") ? a : b);
  }
  function cloudMergeHistory(a, b) {
    var seen = {}, out = [];
    [a, b].forEach(function (src) {
      if (!Array.isArray(src)) return;
      src.forEach(function (e) {
        if (!e || !isFinite(e.score) || !isFinite(e.maxLevel)) return;
        var key = [e.score, e.maxLevel, e.theme || "", e.date || "", e.ts || ""].join("|");
        if (seen[key]) return;
        seen[key] = true;
        out.push(cloudClone(e));
      });
    });
    // newest first when timestamps exist; legacy entries (date string only)
    // keep their relative order after timestamped ones (stable sort).
    out = out.map(function (e, i) { return { e: e, i: i }; })
      .sort(function (x, y) {
        var d = cloudNum(y.e.ts) - cloudNum(x.e.ts);
        return d !== 0 ? d : x.i - y.i;
      })
      .map(function (x) { return x.e; });
    return out.slice(0, 5);
  }
  function cloudMergeRun(a, b) {
    a = (a && typeof a === "object" && Array.isArray(a.balls) && a.balls.length) ? a : null;
    b = (b && typeof b === "object" && Array.isArray(b.balls) && b.balls.length) ? b : null;
    if (!a) return cloudClone(b);
    if (!b) return cloudClone(a);
    if (isFinite(a.savedAt) && isFinite(b.savedAt)) return cloudClone(b.savedAt > a.savedAt ? b : a);
    return cloudClone(a); // no comparable timestamps: keep this device's run
  }
  // Pure merge, exposed for tests: local = this device, cloud = Firestore doc.
  function hagoraMergeProgress(local, cloud) {
    local = (local && typeof local === "object") ? local : {};
    cloud = cloudRestore((cloud && typeof cloud === "object") ? cloud : {});
    return {
      schemaVersion: Math.max(CLOUD_SCHEMA_VERSION, cloudNum(local.schemaVersion), cloudNum(cloud.schemaVersion)),
      settings: cloudClone(local.settings) || cloudClone(cloud.settings) || {},
      stats: cloudMergeStats(local.stats, cloud.stats),
      best: Math.max(cloudNum(local.best), cloudNum(cloud.best)),
      dailyBest: cloudMergeDailyBest(local.dailyBest, cloud.dailyBest),
      history: cloudMergeHistory(local.history, cloud.history),
      theme: typeof local.theme === "string" && local.theme ? local.theme
        : (typeof cloud.theme === "string" ? cloud.theme : (local.theme || "")),
      toolbank: Math.min(2, Math.max(cloudNum(local.toolbank), cloudNum(cloud.toolbank))),
      run: cloudMergeRun(local.run, cloud.run),
      updatedAt: Math.max(cloudNum(local.updatedAt), cloudNum(cloud.updatedAt)),
      lastDevice: local.lastDevice || cloud.lastDevice || ""
    };
  }
  window.__hagoraMergeProgress = hagoraMergeProgress;
  window.__hagoraCloudSanitize = cloudSanitize;
  window.__hagoraCloudRestore = cloudRestore;
  function cloudDeviceLabel() {
    try {
      if (window.Android) return "android-app";
      return (navigator.platform || "web") + " web";
    } catch (e) { return "web"; }
  }
  function cloudCollect() {
    if (playing && !over) { try { saveRun(); } catch (e) {} }
    var bank = parseInt(localStorage.getItem("suika-toolbank") || "0", 10);
    return {
      schemaVersion: CLOUD_SCHEMA_VERSION,
      settings: cloudClone(settings) || {},
      stats: cloudClone(stats) || {},
      best: Math.max(cloudNum(best), cloudNum(+(localStorage.getItem("suika-best") || 0))),
      dailyBest: safeStoredJSON("suika-daily-best", null),
      history: loadHistory(),
      theme: currentTheme || "",
      toolbank: isFinite(bank) && bank > 0 ? bank : 0,
      run: safeStoredJSON("suika-run", null),
      updatedAt: Date.now(),
      lastDevice: cloudDeviceLabel()
    };
  }
  function cloudHash(data) {
    var copy = cloudSanitize(data);
    delete copy.updatedAt; delete copy.lastDevice;
    if (copy.run) delete copy.run.savedAt; // saveRun refreshes it on collect
    var s = "";
    try { s = JSON.stringify(copy); } catch (e) { return ""; }
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h.toString(36) + ":" + s.length;
  }
  function cloudApply(data) {
    if (!data || typeof data !== "object") return;
    data = cloudRestore(data);
    try { storeSet("hagora-precloud-backup", JSON.stringify({ at: Date.now(), data: cloudCollect() })); } catch (e) {}
    if (data.stats && typeof data.stats === "object") {
      Object.keys(stats).forEach(function (k) { delete stats[k]; });
      Object.assign(stats, cloudClone(data.stats));
      if (!stats.missionsClaimed || typeof stats.missionsClaimed !== "object") stats.missionsClaimed = {};
      if (!Array.isArray(stats.fruitCounts)) stats.fruitCounts = [];
      if (!Array.isArray(stats.dropCounts)) stats.dropCounts = [];
      if (!stats.stageMax || typeof stats.stageMax !== "object") stats.stageMax = {};
      if (!Array.isArray(stats.unlockedStages)) stats.unlockedStages = [];
      if (!stats.album || typeof stats.album !== "object") stats.album = {};
      saveStats();
    }
    best = Math.max(cloudNum(best), cloudNum(data.best));
    storeSet("suika-best", String(best));
    if (data.dailyBest) storeSet("suika-daily-best", JSON.stringify(data.dailyBest));
    if (Array.isArray(data.history)) storeSet("suika-history", JSON.stringify(data.history.slice(0, 5)));
    if (isFinite(data.toolbank)) storeSet("suika-toolbank", String(Math.min(2, Math.max(0, data.toolbank))));
    if (data.run && Array.isArray(data.run.balls) && data.run.balls.length) {
      storeSet("suika-run", JSON.stringify(data.run));
    }
    // settings stay as this device's (merge already kept local settings)
    if (typeof data.theme === "string" && data.theme !== currentTheme && !playing) {
      try { applyTheme(data.theme); } catch (e) {}
    }
    try {
      refreshSettingsUI(); refreshStartScreen(); renderThemes();
      renderAlbum(); renderMissions(); refreshDailyScreen();
      lastBarKey = ""; updateBar();
    } catch (e) {}
  }
  function cloudSetStatus(key, arg) {
    cloudStatusKey = key; cloudStatusArg = arg || null;
    refreshCloudUI();
  }
  function cloudStatusText() {
    if (cloudStatusKey) {
      var v = t(cloudStatusKey);
      return typeof v === "function" ? v(cloudStatusArg) : v;
    }
    if (cloudUser && cloudLastSyncAt) {
      return t("cloudLastSync")(new Date(cloudLastSyncAt).toLocaleString(LANG === "en" ? "en-US" : "ar-EG-u-nu-latn"));
    }
    return "";
  }
  function refreshCloudUI() {
    var card = document.getElementById("cloud-card");
    var section = document.getElementById("cloud-settings");
    if (!card || !section) return;
    if (!cloudEnabled()) { card.hidden = true; section.hidden = true; return; }
    card.hidden = false; section.hidden = false;
    ["start", "settings"].forEach(function (where) {
      setText("cloud-title-" + where, t("cloudTitle"));
      setText("cloud-benefit-" + where, t("cloudBenefit"));
      setText("cloud-signin-label-" + where, t("cloudSignIn"));
      setText("cloud-status-" + where, cloudStatusText());
      var signin = document.getElementById("cloud-signin-" + where);
      var userRow = document.getElementById("cloud-user-" + where);
      if (signin) signin.hidden = !!cloudUser;
      if (userRow) userRow.hidden = !cloudUser;
      if (cloudUser) {
        setText("cloud-name-" + where, cloudUser.displayName || cloudUser.email || t("cloudSignedIn"));
        var photo = document.getElementById("cloud-photo-" + where);
        if (photo) {
          if (cloudUser.photoURL) { photo.src = cloudUser.photoURL; photo.hidden = false; }
          else { photo.removeAttribute("src"); photo.hidden = true; }
        }
      }
    });
    setText("cloud-signout", t("cloudSignOut"));
    setText("cloud-delete", t("cloudDelete"));
    var signout = document.getElementById("cloud-signout");
    var del = document.getElementById("cloud-delete");
    if (signout) signout.hidden = !cloudUser;
    if (del) del.hidden = !cloudUser;
  }
  var cloudSdkPromise = null;
  function cloudLoadSdk() {
    if (!cloudConfigured()) return Promise.reject(new Error("cloud-not-configured"));
    if (window.firebase && window.firebase.auth && window.firebase.firestore) return Promise.resolve(window.firebase);
    if (cloudSdkPromise) return cloudSdkPromise;
    var base = "https://www.gstatic.com/firebasejs/10.12.2/";
    var files = ["firebase-app-compat.js", "firebase-auth-compat.js", "firebase-firestore-compat.js"];
    cloudSdkPromise = files.reduce(function (chain, file) {
      return chain.then(function () {
        return new Promise(function (resolve, reject) {
          var s = document.createElement("script");
          s.src = base + file; s.async = true;
          s.onload = resolve; s.onerror = function () { reject(new Error("cloud-sdk-load")); };
          document.head.appendChild(s);
        });
      });
    }, Promise.resolve()).then(function () {
      if (!window.firebase.apps.length) window.firebase.initializeApp(window.HAGORA_FIREBASE_CONFIG);
      return window.firebase;
    }).catch(function (err) { cloudSdkPromise = null; throw err; });
    return cloudSdkPromise;
  }
  function cloudEnsureFirebase() {
    return cloudLoadSdk().then(function (firebase) {
      if (!cloudAuth) {
        cloudAuth = firebase.auth();
        cloudDb = firebase.firestore();
        cloudAuth.onAuthStateChanged(function (user) {
          cloudUser = user || null;
          if (!user) { cloudMergedForUid = ""; refreshCloudUI(); return; }
          refreshCloudUI();
          if (cloudMergedForUid !== user.uid) {
            cloudMergedForUid = user.uid;
            cloudInitialSync();
          }
        });
        if (cloudAuth.getRedirectResult) {
          cloudAuth.getRedirectResult().catch(function (err) { cloudWarn("redirect-result", err); cloudSetStatus("cloudSignInError"); });
        }
      }
      return firebase;
    });
  }
  function cloudDocRef() {
    return cloudDb.collection("players").doc(cloudUser.uid);
  }
  function cloudMarkDirty(dirty) {
    try {
      if (dirty) localStorage.setItem("hagora-cloud-dirty", "1");
      else localStorage.removeItem("hagora-cloud-dirty");
    } catch (e) {}
  }
  function cloudWrite(force) {
    if (!cloudConfigured() || !cloudUser || !cloudDb) return Promise.resolve(false);
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      cloudMarkDirty(true); cloudSetStatus("cloudOffline"); return Promise.resolve(false);
    }
    var data = cloudSanitize(cloudCollect());
    var hash = cloudHash(data);
    if (!force && hash === cloudLastHash) return Promise.resolve(true);
    cloudMarkDirty(true);
    return cloudDocRef().set(data, { merge: true }).then(function () {
      cloudLastHash = hash;
      cloudLastSyncAt = Date.now();
      try { localStorage.setItem("hagora-cloud-last-sync", String(cloudLastSyncAt)); } catch (e) {}
      cloudMarkDirty(false);
      cloudSetStatus("cloudSynced", new Date(cloudLastSyncAt).toLocaleTimeString(LANG === "en" ? "en-US" : "ar-EG-u-nu-latn"));
      return true;
    }).catch(function (err) {
      cloudWarn("write", err);
      cloudMarkDirty(true);
      cloudSetStatus(typeof navigator !== "undefined" && navigator.onLine === false ? "cloudOffline" : "cloudError");
      return false;
    });
  }
  function cloudScheduleSync() {
    if (!cloudConfigured() || !cloudUser) return;
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(function () { cloudSyncTimer = null; cloudWrite(false); }, 1500);
  }
  function cloudInitialSync() {
    if (!cloudUser || !cloudDb || cloudBusy) return Promise.resolve(false);
    cloudBusy = true;
    cloudSetStatus("cloudSyncing");
    return cloudDocRef().get().then(function (snap) {
      var cloudData = snap && snap.exists ? snap.data() : null;
      var merged = hagoraMergeProgress(cloudCollect(), cloudData || {});
      cloudApply(merged);
      cloudBusy = false;
      return cloudWrite(true);
    }).catch(function (err) {
      cloudWarn("initial-sync", err);
      cloudBusy = false;
      cloudMarkDirty(true);
      cloudSetStatus(typeof navigator !== "undefined" && navigator.onLine === false ? "cloudOffline" : "cloudError");
      return false;
    });
  }
  function cloudSignIn() {
    if (!cloudEnabled()) return;
    if (!cloudConfigured()) { cloudSetStatus("cloudComingSoon"); return; }
    cloudSetStatus("cloudSyncing");
    cloudEnsureFirebase().then(function (firebase) {
      if (window.Android && typeof Android.googleSignIn === "function") {
        Android.googleSignIn();
        return null;
      }
      var provider = new firebase.auth.GoogleAuthProvider();
      return cloudAuth.signInWithPopup(provider).catch(function (err) {
        var code = err && err.code ? err.code : "";
        if (code === "auth/popup-blocked" ||
            code === "auth/operation-not-supported-in-this-environment" ||
            code === "auth/web-storage-unsupported") {
          return cloudAuth.signInWithRedirect(provider);
        }
        throw err;
      });
    }).catch(function (err) {
      cloudWarn("sign-in", err);
      var code = err && err.code ? err.code : "";
      cloudSetStatus(code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request"
        ? "cloudCancelled" : "cloudSignInError");
    });
  }
  // Native Android bridge callbacks (Credential Manager / One Tap in the app).
  window.__onGoogleIdToken = function (token) {
    if (!cloudEnabled()) return;
    if (!cloudConfigured() || !token) { cloudSetStatus("cloudComingSoon"); return; }
    cloudSetStatus("cloudSyncing");
    cloudEnsureFirebase().then(function (firebase) {
      var credential = firebase.auth.GoogleAuthProvider.credential(token);
      return cloudAuth.signInWithCredential(credential);
    }).catch(function (err) { cloudWarn("credential-sign-in", err); cloudSetStatus("cloudSignInError"); });
  };
  window.__onGoogleSignInError = function (code) {
    if (!cloudEnabled()) return;
    cloudSetStatus(code === "cancelled" || code === "canceled" ? "cloudCancelled" : "cloudSignInError");
  };
  function cloudSignOut() {
    if (!cloudAuth) { cloudUser = null; refreshCloudUI(); return; }
    cloudWrite(false).then(function () { return cloudAuth.signOut(); })
      .then(function () { cloudUser = null; cloudSetStatus(null); refreshCloudUI(); })
      .catch(function (err) { cloudWarn("sign-out", err); cloudSetStatus("cloudError"); });
  }
  function cloudDeleteAccount() {
    if (!cloudUser || !cloudDb) return;
    if (!window.confirm(t("cloudDeleteConfirm"))) return;
    var user = cloudUser;
    cloudSetStatus("cloudSyncing");
    cloudDocRef().delete().then(function () { return user.delete(); })
      .then(function () {
        cloudUser = null; cloudMergedForUid = ""; cloudLastHash = "";
        cloudMarkDirty(false);
        cloudSetStatus("cloudDeleted");
        refreshCloudUI();
      })
      .catch(function (err) {
        cloudWarn("delete-account", err);
        var code = err && err.code ? err.code : "";
        cloudSetStatus(code === "auth/requires-recent-login" ? "cloudReauth" : "cloudError");
      });
  }
  function initCloudSave() {
    refreshCloudUI();
    if (!cloudEnabled()) return; // trial build: no account UI, no sync
    ["start", "settings"].forEach(function (where) {
      var btn = document.getElementById("cloud-signin-" + where);
      if (btn) btn.addEventListener("click", cloudSignIn);
    });
    var signout = document.getElementById("cloud-signout");
    var del = document.getElementById("cloud-delete");
    if (signout) signout.addEventListener("click", cloudSignOut);
    if (del) del.addEventListener("click", cloudDeleteAccount);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cloudWrite(false);
    });
    window.addEventListener("beforeunload", function () {
      if (cloudUser && cloudHash(cloudCollect()) !== cloudLastHash) cloudMarkDirty(true);
      cloudWrite(false);
    });
    window.addEventListener("online", function () {
      var dirty = false;
      try { dirty = localStorage.getItem("hagora-cloud-dirty") === "1"; } catch (e) {}
      if (dirty) cloudWrite(true); else cloudScheduleSync();
    });
    setInterval(function () {
      if (!cloudUser) return;
      if (cloudHash(cloudCollect()) !== cloudLastHash) cloudScheduleSync();
    }, 45000);
    if (cloudConfigured()) {
      cloudEnsureFirebase().catch(function (err) { cloudWarn("init", err); cloudSetStatus("cloudError"); });
    }
  }
  initCloudSave();

  function applyLanguage() {
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === "en" ? "ltr" : "rtl";
    document.title = LANG === "en" ? "Play Hagora World — Free Merge Game for Kids"
      : "العب عالم هجورة — لعبة دمج مجانية للأطفال";
    setText("score-label", t("score")); setText("best-label", t("best"));
    setText("next-label", t("next"));
    [["pause-btn", "pause"], ["open-settings", "settings"], ["exit-btn", "exitHome"]]
      .forEach(function (p) {
        var b = document.getElementById(p[0]);
        b.title = t(p[1]); b.setAttribute("aria-label", t(p[1]));
      });
    ["hammer", "bomb", "swap", "shake", "shrink"].forEach(function (n) {
      var tb = document.getElementById("tool-" + n);
      tb.title = t(n); tb.setAttribute("aria-label", t(n));
    });
    setText("overlay-big", t("gameOver")); setText("new-record", t("newRecord"));
    setText("again", t("playAgain")); setText("share-btn", t("share"));
    setText("overlay-exit", "🏠 " + t("exitHome"));
    setText("pause-title", "⏸️ " + t("pause")); setText("resume", t("resume"));
    setText("pause-restart", t("restart"));
    setText("pause-settings", "⚙️ " + t("settings"));
    setText("pause-exit", "🏠 " + t("exitHome"));
    setText("play", t("play")); setText("daily-btn", t("daily"));
    setText("missions-btn", t("missions")); setText("album-btn", t("album"));
    setText("start-settings", "⚙️ " + t("settings"));
    setText("album-title", t("albumTitle")); setText("close-album", t("done"));
    setText("themes-title", t("stages")); setText("start-stage", t("startPlay"));
    setText("close-themes", t("back"));
    setText("daily-title", t("dailyTitle"));
    document.getElementById("daily-intro").innerHTML = t("dailyIntro");
    setText("daily-start", t("startChallenge")); setText("daily-cancel", t("back"));
    setText("missions-title", t("missionsTitle")); setText("close-missions", t("done"));
    setText("confirm-title", t("confirmTitle")); setText("confirm-text", t("confirmText"));
    setText("cancel-exit", t("keepPlaying")); setText("confirm-exit", t("yesExit"));
    setText("settings-title", "⚙️ " + t("settings"));
    setText("set-sfx-label", t("sfx")); setText("set-music-label", t("music"));
    setText("set-tilt-label", t("tilt")); setText("tilt-enable", t("tiltEnable"));
    setText("set-vibrate-label", t("vibrate")); setText("lang-label", t("language"));
    setText("close-settings", t("done"));
    document.querySelectorAll(".credit").forEach(function (el) { el.innerHTML = t("credit"); });
    document.getElementById("evolution").title = t("evolution");
    document.getElementById("lang-ar").classList.toggle("active", LANG === "ar");
    document.getElementById("lang-en").classList.toggle("active", LANG === "en");
    if (tiltStatusKey) tiltStatus.textContent = t(tiltStatusKey);
    updateScoreLabel();
    refreshStartScreen();
    refreshCloudUI();
    refreshFeedbackText();
    renderThemes();
    renderAlbum();
    renderMissions();
    refreshDailyScreen();
    renderEvolution();
    lastBarKey = ""; updateBar();
    fitCanvas();
  }
  document.getElementById("lang-ar").addEventListener("click", function () {
    if (LANG === "ar") return;
    LANG = "ar"; settings.lang = "ar"; saveSettings(); applyLanguage();
  });
  document.getElementById("lang-en").addEventListener("click", function () {
    if (LANG === "en") return;
    LANG = "en"; settings.lang = "en"; saveSettings(); applyLanguage();
  });

  fitCanvas();
  start();
  applyLanguage();
  requestAnimationFrame(frame);

