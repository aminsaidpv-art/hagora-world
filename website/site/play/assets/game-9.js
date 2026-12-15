      name: profileDisplayName() || t("lbPlayer"),
      avatarKind: ownPayload.avatarKind, avatar: ownPayload.avatar,
      photo: ownPayload.photo, best: ownPayload.best,
      maxLevel: ownPayload.maxLevel, updatedAt: ownPayload.updatedAt,
      number: stats.profile.number };
    if (TRIAL_ALL_UNLOCKED) {
      if (reqHost) reqHost.innerHTML = "";
      if (pendHost) pendHost.innerHTML = "";
      list.innerHTML = '<div class="prof-empty"><img src="' +
        START_ICONS.friend + '" alt="">' + escHtml(pt.trialNote) + "</div>";
      return;
    }
    var signedIn = typeof cloudUser !== "undefined" && !!cloudUser;
    if (!signedIn) {
      if (reqHost) reqHost.innerHTML = "";
      if (pendHost) pendHost.innerHTML = "";
      list.innerHTML = friendRowHtml(own, true) +
        '<div class="prof-empty">' + escHtml(pt.guestFriends) + "</div>";
      return;
    }
    // Mutual accepted friends + legacy one-way local friends (pre-v8.5
    // adds keep showing; removing either deletes both records).
    var lists = friendRequestLists();
    var numbers = hagoraProfileFriendNumbers(stats.profile);
    lists.friends.forEach(function (f) {
      if (numbers.indexOf(f.number) < 0) numbers.push(f.number);
    });
    var wanted = numbers.slice();
    lists.incoming.forEach(function (r) {
      if (wanted.indexOf(r.fromNumber) < 0) wanted.push(r.fromNumber);
    });
    lists.outgoing.forEach(function (r) {
      if (wanted.indexOf(r.toNumber) < 0) wanted.push(r.toNumber);
    });
    var entries = [own];
    var missing = [];
    numbers.forEach(function (n) {
      var cached = profileFriendsCache[n];
      if (cached && cached.entry) entries.push(cached.entry);
      else if (!cached || fetchFresh) missing.push(n);
    });
    wanted.forEach(function (n) {
      if (missing.indexOf(n) < 0 &&
          !(profileFriendsCache[n] && profileFriendsCache[n].entry) &&
          (!profileFriendsCache[n] || fetchFresh)) missing.push(n);
    });
    entries.sort(function (a, b) { return b.best - a.best; });
    var html = entries.map(function (e) {
      return friendRowHtml(e, e.number === own.number);
    }).join("");
    if (!numbers.length) {
      html += '<div class="prof-empty"><img src="' + START_ICONS.friend +
        '" alt="">' + escHtml(pt.emptyFriends) + "</div>";
    } else if (missing.length) {
      html += '<div class="prof-empty">' + escHtml(pt.loading) + "</div>";
    }
    list.innerHTML = html;
    function entryFor(number) {
      var cached = profileFriendsCache[number];
      if (cached && cached.entry) return cached.entry;
      return { name: number, number: number, avatarKind: "shape",
        avatar: "garden:0", photo: "", best: 0, maxLevel: 0 };
    }
    if (reqHost) {
      reqHost.innerHTML = lists.incoming.length
        ? '<div class="prof-card"><div class="prof-sect">' +
          escHtml(pt.requestsTitle) + "</div>" +
          lists.incoming.map(function (r) {
            return friendRequestRowHtml(entryFor(r.fromNumber), r);
          }).join("") + "</div>"
        : "";
    }
    if (pendHost) {
      pendHost.innerHTML = lists.outgoing.length
        ? '<div class="prof-card"><div class="prof-sect">' +
          escHtml(pt.pendingTitle) + "</div>" +
          lists.outgoing.map(function (r) {
            return friendPendingRowHtml(entryFor(r.toNumber), r);
          }).join("") + "</div>"
        : "";
    }
    list.querySelectorAll("[data-remove-friend]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var number = btn.getAttribute("data-remove-friend");
        var result = hagoraFriendSet(stats, number, false);
        if (result.ok) {
          stats = result.stats; saveStats();
          if (typeof cloudScheduleSync === "function") {
            cloudScheduleSync();
          }
        }
        // Remove works for BOTH sides: delete the accepted request doc.
        var accepted = friendRequestLists().friends.filter(function (f) {
          return f.number === number;
        });
        if (accepted.length && profileFirestoreReady()) {
          Promise.all(accepted.map(function (f) {
            return cloudDb.collection("friendRequests")
              .doc(f.requestId).delete().catch(function () { return null; });
          })).then(function () { return fetchFriendRequests(true); })
            .then(function () { renderFriends(false); });
        }
        friendsStatus(pt.friendRemoved, true);
        renderFriends(false);
      });
    });
    if (reqHost) {
      reqHost.querySelectorAll("[data-accept-request]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          friendRequestAction(btn.getAttribute("data-accept-request"),
            "accept");
        });
      });
      reqHost.querySelectorAll("[data-decline-request]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          friendRequestAction(btn.getAttribute("data-decline-request"),
            "decline");
        });
      });
    }
    if (pendHost) {
      pendHost.querySelectorAll("[data-cancel-request]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          friendRequestAction(btn.getAttribute("data-cancel-request"),
            "cancel");
        });
      });
    }
    updateFriendRequestDot();
    if (missing.length && profileFirestoreReady()) {
      Promise.all(missing.map(function (n) {
        return cloudDb.collection("playerNumbers").doc(n).get()
          .then(function (snap) {
            profileFriendsCache[n] = { at: Date.now(),
              entry: snap && snap.exists
                ? sanitizePublicProfile(snap.data(), n) : null };
          })
          .catch(function (err) {
            cloudWarn("friend-fetch", err);
            profileFriendsCache[n] = { at: Date.now(), entry: null };
            friendsStatus(pt.unavailable, false);
          });
      })).then(function () {
        if (!document.getElementById("friend-screen")
              .classList.contains("hidden")) renderFriends(false);
      });
    }
  }
  var friendTab = "friends";
  function setFriendTab(tab) {
    friendTab = tab === "friends" ? "friends" : "challenge";
    var pt = profileText();
    var pf = document.getElementById("friend-panel-friends");
    var pc = document.getElementById("friend-panel-challenge");
    if (pf) pf.hidden = friendTab !== "friends";
    if (pc) pc.hidden = friendTab !== "challenge";
    var bf = document.getElementById("friend-tab-friends");
    var bc = document.getElementById("friend-tab-challenge");
    if (bf) bf.classList.toggle("active", friendTab === "friends");
    if (bc) bc.classList.toggle("active", friendTab === "challenge");
    setText("friend-tab-friends-label", pt.friends);
    setText("friend-tab-challenge-label", pt.tabChallenge);
    var fi = document.getElementById("friend-tab-friends-img");
    if (fi) fi.src = START_ICONS.friend;
    var ci = document.getElementById("friend-tab-challenge-img");
    if (ci) ci.src = START_ICONS.friend;
    var title = document.getElementById("friend-title");
    if (title) title.textContent = friendTab === "friends"
      ? pt.friends : pt.tabChallenge;
    if (friendTab === "friends") {
      friendsStatus("", true);
      renderFriends(true);
      ensurePlayerNumber();
      fetchFriendRequests(true);
    }
  }
  function openFriends() {
    document.getElementById("friend-screen").classList.remove("hidden");
    setFriendTab("friends");
  }
  function closeFriends() {
    document.getElementById("friend-screen").classList.add("hidden");
  }
  function addFriend() {
    var pt = profileText();
    var input = document.getElementById("friends-input");
    var check = hagoraFriendAddCheck(stats.profile,
      input ? input.value : "", stats.profile.number);
    if (!check.ok && check.reason !== "already") {
      friendsStatus(check.reason === "self" ? pt.selfFriend
        : check.reason === "full" ? pt.friendFull
        : pt.invalidNumber, false);
      return;
    }
    if (TRIAL_ALL_UNLOCKED) { friendsStatus(pt.trialNote, false); return; }
    if (typeof cloudUser === "undefined" || !cloudUser) {
      friendsStatus(pt.guestFriends, false);
      return;
    }
    if (!profileFirestoreReady() || !stats.profile.number) {
      friendsStatus(pt.unavailable, false);
      ensurePlayerNumber();
      return;
    }
    friendsStatus(pt.loading, true);
    cloudDb.collection("playerNumbers").doc(check.number).get()
      .then(function (snap) {
        if (!snap || !snap.exists) {
          friendsStatus(pt.friendNotFound, false);
          return null;
        }
        var entry = sanitizePublicProfile(snap.data(), check.number);
        if (!entry) { friendsStatus(pt.friendNotFound, false); return null; }
        if (entry.uid === cloudUser.uid) {
          friendsStatus(pt.selfFriend, false);
          return null;
        }
        profileFriendsCache[check.number] = { at: Date.now(), entry: entry };
        return fetchFriendRequests(true).then(function () {
          var state = hagoraFriendRequestState(friendRequestsCache || [],
            cloudUser.uid, entry.uid);
          var legacy = hagoraProfileFriendNumbers(stats.profile)
            .indexOf(check.number) >= 0;
          if (state === "friends") {
            friendsStatus(pt.alreadyFriend, false);
            return null;
          }
          if (state === "outgoing") {
            friendsStatus(pt.alreadyRequested, false);
            renderFriends(false);
            return null;
          }
          if (state === "incoming") {
            // They already requested me: accepting makes us mutual.
            var incoming = friendRequestLists().incoming.filter(
              function (r) { return r.fromUid === entry.uid; })[0];
            if (input) input.value = "";
            return cloudDb.collection("friendRequests").doc(incoming.id)
              .update({ status: "accepted", updatedAt: Date.now() })
              .then(function () {
                friendsStatus(pt.incomingAccepted, true);
                return fetchFriendRequests(true);
              }).then(function () { renderFriends(true); });
          }
          var lists = friendRequestLists();
          var known = {};
          lists.friends.concat(lists.outgoing).forEach(function (f) {
            known[f.number || f.toNumber] = true;
          });
          hagoraProfileFriendNumbers(stats.profile).forEach(function (n) {
            known[n] = true;
          });
          if (Object.keys(known).length >= PROFILE_FRIENDS_CAP &&
              !legacy) {
            friendsStatus(pt.friendFull, false);
            return null;
          }
          var payload = hagoraFriendRequestPayload({
            fromUid: cloudUser.uid, toUid: entry.uid,
            fromNumber: stats.profile.number, toNumber: check.number,
            status: "pending", now: Date.now() });
          var id = hagoraFriendRequestId(payload.fromUid, payload.toUid);
          return cloudDb.collection("friendRequests").doc(id).set(payload)
            .then(function () {
              if (input) input.value = "";
              friendsStatus(pt.requestSent, true);
              return fetchFriendRequests(true);
            }).then(function () { renderFriends(false); });
        });
      })
      .catch(function (err) {
        cloudWarn("friend-request-send", err);
        friendsStatus(err && err.code === "permission-denied"
          ? pt.alreadyRequested : pt.unavailable, false);
        fetchFriendRequests(true);
      });
  }
  function refreshProfileTexts() {
    refreshProfileChip();
    if (!document.getElementById("profile-setup-screen")
          .classList.contains("hidden") && profileDraft) {
      readDraftInputs("prof-setup-");
      renderProfileSetup();
    }
    if (!document.getElementById("profile-screen")
          .classList.contains("hidden") && profileDraft) {
      readDraftInputs("prof-");
      renderProfile();
    }
    if (!document.getElementById("friend-screen")
          .classList.contains("hidden") && friendTab === "friends") {
      renderFriends(false);
    }
    setFriendTab(friendTab);
  }
  function initProfile() {
    // Baseline for the red dot: shapes reached before v8.2 are seen.
    stats = hagoraProfileEnsureSeenBaseline(stats, TRIAL_ALL_UNLOCKED);
    ensureGuestNumber();
    saveStats();
    document.querySelectorAll(
      "#profile-screen img[data-v78-close-icon]").forEach(function (img) {
        img.src = UI_ICONS.close;
      });
    var start = document.getElementById("prof-setup-start");
    if (start) start.addEventListener("click", function () {
      readDraftInputs("prof-setup-");
      if (saveProfileDraft("prof-setup-status")) {
        showProfileToast(profileText().saved);
        closeProfileSetup();
      }
    });
    var skip = document.getElementById("prof-setup-skip");
    if (skip) skip.addEventListener("click", function () {
      stats = hagoraProfileSkip(stats).stats;
      ensureGuestNumber(); saveStats();
      if (typeof cloudScheduleSync === "function") cloudScheduleSync();
      closeProfileSetup();
    });
    function googleFromSetup() {
      readDraftInputs("prof-setup-");
      if (!saveProfileDraft("prof-setup-status")) return;
      closeProfileSetup();
      if (typeof cloudSignIn === "function") cloudSignIn();
    }
    var google = document.getElementById("prof-setup-google");
    if (google) google.addEventListener("click", googleFromSetup);
    var setupReward = document.getElementById("prof-setup-reward");
    if (setupReward) setupReward.addEventListener("click", function () {
      if (stats.googleReward && stats.googleReward.claimed) return;
      if (typeof cloudUser !== "undefined" && cloudUser) {
        readDraftInputs("prof-setup-");
        if (saveProfileDraft("prof-setup-status")) {
          closeProfileSetup();
          setTimeout(maybeShowGoogleReward, 400);
        }
      } else googleFromSetup();
    });
    var edit = document.getElementById("prof-edit-btn");
    if (edit) edit.addEventListener("click", function () {
      var box = document.getElementById("prof-edit-box");
      if (box) box.hidden = !box.hidden;
    });
    var num = document.getElementById("prof-number");
    if (num) num.addEventListener("click", copyPlayerNumber);
    var kindShape = document.getElementById("prof-kind-shape");
    if (kindShape) kindShape.addEventListener("click", function () {
      profileDraft.kind = "shape"; renderProfileHead();
    });
    var kindGoogle = document.getElementById("prof-kind-google");
    if (kindGoogle) kindGoogle.addEventListener("click", function () {
      if (typeof cloudUser !== "undefined" && cloudUser &&
          cloudUser.photoURL) {
        profileDraft.kind = "google"; renderProfileHead();
      }
    });
    var save = document.getElementById("prof-save");
    if (save) save.addEventListener("click", function () {
      readDraftInputs("prof-");
      if (saveProfileDraft("prof-status")) {
        showProfileToast(profileText().saved);
        closeProfile();
      }
    });
    var closeP = document.getElementById("close-profile");
    if (closeP) closeP.addEventListener("click", closeProfile);
    var profRetry = document.getElementById("prof-retry");
    if (profRetry) profRetry.addEventListener("click", function () {
      profileCloudMsg = "";
      ensurePlayerNumber();
    });
    var reward = document.getElementById("prof-reward");
    if (reward) reward.addEventListener("click", function () {
      if (stats.googleReward && stats.googleReward.claimed) return;
      if (typeof cloudUser !== "undefined" && cloudUser) {
        closeProfile();
        setTimeout(maybeShowGoogleReward, 250);
      } else if (typeof cloudSignIn === "function") {
        closeProfile(); cloudSignIn();
      }
    });
    var tabF = document.getElementById("friend-tab-friends");
    if (tabF) tabF.addEventListener("click", function () {
      setFriendTab("friends");
    });
    var tabC = document.getElementById("friend-tab-challenge");
    if (tabC) tabC.addEventListener("click", function () {
      setFriendTab("challenge");
    });
    var add = document.getElementById("friends-add");
    if (add) add.addEventListener("click", addFriend);
    var finput = document.getElementById("friends-input");
    if (finput) finput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") addFriend();
    });
    var invite = document.getElementById("friends-invite");
    if (invite) invite.addEventListener("click", function () {
      closeFriends();
      if (typeof openSettings === "function") openSettings();
      var section = document.getElementById("referral-setting");
      if (section) requestAnimationFrame(function () {
        try { section.scrollIntoView({ block: "center" }); } catch (e) {}
      });
    });
    refreshProfileChip();
  }
  function refreshTools() {
    ["hammer", "bomb", "swap", "shake", "shrink"].forEach(function (name) {
      var cnt = document.getElementById("count-" + name);
      cnt.textContent = tools[name];
      cnt.classList.toggle("zero", tools[name] <= 0);
      var btn = document.getElementById("tool-" + name);
      btn.classList.toggle("empty", tools[name] <= 0);
      btn.classList.toggle("active", toolMode === name);
    });
    
  }
  function earnTool() {
    // Fixed challenge loadout for both sides: no earned/banked tools.
    if (friendMode) return false;
    var names = TOOL_NAMES.filter(function (n) { return tools[n] < toolCap(); });
    if (!names.length) { if (!dailyMode) addToolBank(1); return false; }
    var name = names[Math.floor(Math.random() * names.length)];
    tools[name]++;
    runEarnedTools[name]++;
    refreshTools();
    popups.push({ x: W / 2, y: 210, text: t("newTool") + t(name), life: 1.4 });
    return true;
  }
  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 220;
      particles.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 80, life: 0.8, color: color });
    }
  }
  function useToolAt(x, y) {
    if (toolMode === "hammer") {
      var target = null, bestDist = 1e9;
      balls.forEach(function (b) {
        if (b.level >= MAX_LEVEL) return; // never waste a hammer on the biggest shape
        var d = Math.hypot(b.x - x, b.y - y);
        if (d < b.r + 14 && d < bestDist) { bestDist = d; target = b; }
      });
      if (!target) return false;
      balls = balls.filter(function (b) { return b !== target; });
      burst(target.x, target.y, FRUITS[target.level].color, 22);
      bubblePop(220, 0.3); vibrate(50);
      consumeTool("hammer");
    } else if (toolMode === "bomb") {
      var radius = 78;
      var destroys = balls.some(function (b) {
        return b.level <= 8 && Math.hypot(b.x - x, b.y - y) < radius;
      });
      if (!destroys) return false; // nothing would be destroyed: keep the bomb
      balls = balls.filter(function (b) {
        var d = Math.hypot(b.x - x, b.y - y);
        if (d < radius && b.level <= 8) { burst(b.x, b.y, FRUITS[b.level].color, 10); return false; }
        if (d < radius + b.r) { // big fruit gets shoved, not destroyed
          var ang = Math.atan2(b.y - y, b.x - x);
          b.vx += Math.cos(ang) * 260; b.vy += Math.sin(ang) * 260 - 120;
        }
        return true;
      });
      burst(x, y, "#ffa94d", 34);
      tone(140, 0.4, "triangle", 0.3, 45);
      vibrate([70, 40, 70]);
      consumeTool("bomb");
    } else {
      return false;
    }
    toolMode = null;
    refreshTools();
    saveRun();
    return true;
  }
  function vibrate(pattern) {
    if (settings.vibrate && navigator.vibrate) navigator.vibrate(pattern);
  }
  function renderEvolution() {
    var set = (typeof currentSet === "function") ? currentSet() : null;
    var icons = FRUITS.map(function (f, i) {
      var nm = set ? set[i].name : f.name;
      if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[nm]) return '<img class="evo-sprite" src="' + ANIMAL_SPRITES[nm].base + '" alt="" style="--s:' + spriteBoost(nm) + ';--g:' + (0.62 + i * 0.038).toFixed(3) + '">';
      return set ? set[i].emoji : f.icon;
    });
    var el = document.getElementById("evolution");
    el.innerHTML = icons.map(function (icon, i) {
      var cls = "evo" + (i <= maxLevelReached ? " reached" : "") + (i === maxLevelReached ? " max" : "");
      return '<span class="' + cls + '">' + icon + "</span>" +
        (i < icons.length - 1 ? '<span class="arrow">›</span>' : "");
    }).join("");
    document.getElementById("pause-evolution").innerHTML = chainSprites(FRUITS.map(function (f, i) { return set ? set[i].name : f.name; }));
  }

  // ---- cartoon sounds, one pitch per fruit colour ---------------------
  // Pentatonic ladder: bigger fruit = higher, happier note.
  var NOTE_RATIOS = [1, 9/8, 5/4, 3/2, 5/3, 2, 9/4, 5/2, 3, 10/3, 4];
  function fruitFreq(level) { return 262 * NOTE_RATIOS[level]; }
  var audioCtx = null;
  // ---- settings (persisted) -------------------------------------------
  var settings = sanitizeSettingsData(safeStoredJSON("suika-settings", null));
  if (!safeStoredJSON("suika-settings", null)) settings.lang = LANG;
  var _qlang = new URLSearchParams(location.search).get("lang");
  if (["ar", "en", "fr", "de", "tr"].indexOf(_qlang) >= 0) settings.lang = _qlang;
  LANG = settings.lang;
  function saveSettings() {
    settings = sanitizeSettingsData(settings);
    LANG = settings.lang;
    settingsUpdatedAt = Date.now();
    storeSet("suika-settings", JSON.stringify(settings));
    storeSet("hagora-settings-updated-at", String(settingsUpdatedAt));
  }
  var soundOn = settings.sfx;
  // ---- background music: "Monkeys Spinning Monkeys" Kevin MacLeod, CC BY 4.0
  var music = null;
  function ensureMusic() {
    if (!music && typeof MUSIC_CHUNKS !== "undefined") {
      music = new Audio();
      music.loop = true;
      music.preload = "auto";
      music.preservesPitch = false; // let pitch rise with tempo when tense
      music.webkitPreservesPitch = false;
      var urls = [];
      for (var i = 0; i < MUSIC_CHUNKS; i++) {
        urls.push("assets/music/" + (i < 10 ? "0" : "") + i + ".bin");
      }
      Promise.all(urls.map(function (u) {
        return fetch(u).then(function (r) {
          if (!r.ok) throw new Error(u + " " + r.status);
          return r.arrayBuffer();
        });
      })).then(function (parts) {
        music.src = URL.createObjectURL(new Blob(parts, { type: "audio/mpeg" }));
        applyMusic();
      }).catch(function () { music = null; });
      // if the blob arrives after the tap that started play, the first
      // play() may be blocked by autoplay policy; retry on next input
      var retry = function () { applyMusic(); };
      document.addEventListener("pointerdown", retry);
      document.addEventListener("keydown", retry);
    }
    return music;
  }
  function applyMusic() {
    var m = ensureMusic();
    if (!m) return;
    m.volume = settings.musicVol;
    if (settings.music && playing && !paused && !over) {
      var p = m.play();
      if (p && p.catch) p.catch(function () { /* needs a tap first */ });
    } else {
      m.pause();
    }
  }
  var musicTension = 0;
  function updateMusicTension(dt) {
    if (!music) return;
    var target = 0;
    if (playing && !paused && !over && balls) {
      var top = 1e9;
      balls.forEach(function (b) {
        if (b.age > 1.2) top = Math.min(top, b.y - b.r);
      });
      if (top < LINE_Y + 110) {
        target = Math.max(target, Math.min(1, (LINE_Y + 110 - top) / 110) * 0.55);
      }
      if (dangerTimer > 0) {
        target = Math.max(target, 0.55 + Math.min(dangerTimer / DANGER_SECONDS, 1) * 0.45);
      }
    }
    musicTension += (target - musicTension) * Math.min(1, dt * 3);
    music.playbackRate = 1 + musicTension * 0.38;
    music.volume = Math.min(1, settings.musicVol * (1 + musicTension * 0.25));
  }
  var masterGain = null;
  function masterDest() {
    if (!audioCtx) return null;
    if (!masterGain) {
      // Master gain + compressor limiter: stacked merge/combo/big-shape
      // sounds can no longer clip past 0 dBFS.
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.9;
      var comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 18;
      comp.ratio.value = 12; comp.attack.value = 0.003;
      comp.release.value = 0.18;
      masterGain.connect(comp); comp.connect(audioCtx.destination);
    }
    return masterGain;
  }
  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { try { audioCtx = new AC(); } catch (e) { audioCtx = null; } }
    }
    if (audioCtx && audioCtx.state !== "running" && audioCtx.state !== "closed") {
      try {
        var p = audioCtx.resume();
        if (p && p.catch) p.catch(function () { /* next gesture retries */ });
      } catch (e) {}
    }
    preloadStageSamples();
  }
  function tone(freq, dur, type, vol, sweepTo, delay) {
    if (!soundOn || !audioCtx) return;
    var t0 = audioCtx.currentTime + (delay || 0);
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (sweepTo) osc.frequency.exponentialRampToValueAtTime(Math.max(sweepTo, 1), t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime((vol || 0.18) * settings.sfxVol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(masterDest());
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  // childish cheerful cartoon voices: xylophone, bubble pops, giggles
  function xylo(freq, vol, delay) {
    tone(freq, 0.35, "sine", vol || 0.18, null, delay);
    tone(freq * 3, 0.12, "sine", (vol || 0.18) * 0.35, null, delay);
  }
  function bubblePop(freq, vol, delay) {
    tone(freq * 0.6, 0.1, "sine", vol || 0.2, freq * 1.8, delay);
  }
  function giggle(base, delay) {
    for (var i = 0; i < 4; i++) {
      tone(base * (1 + i * 0.18), 0.09, "sine", 0.09, base * (1.25 + i * 0.18), (delay || 0) + i * 0.085);
    }
  }
  function dropSound(level) { // cute slide-whistle "whee!"
    var f = fruitFreq(level);
    tone(f * 2.2, 0.22, "sine", 0.07, f * 1.1);
    bubblePop(f * 1.4, 0.1, 0.05);
  }
  function landSound(level, strength) { // springy boing
    var f = fruitFreq(level);
    tone(f * 0.9, 0.14, "triangle", 0.05 + strength * 0.1, f * 0.45);
    tone(f * 0.45, 0.16, "triangle", 0.04 + strength * 0.07, f * 0.75, 0.1);
  }
  // real recorded merge sounds per stage (not synthesized):
  // garden: bubble-wrap pop (CoolGuy198, Freesound, CC0)
  // sea: water plop (junggle, Freesound, CC BY-NC)
  // desert: bottle plopp (Moehre1992, Wikimedia Commons)
  // night: wind chimes (Wikimedia Commons, public domain)
  // snow: sleigh bells hit (Selector, Freesound, CC0)
  // candy: hard candy crunch (clif_creates, Freesound, CC0)
  // farm: same bubble-wrap pop as garden/fruit (Amin 2026-12-15)
  // jungle: monkey calls (Archeos, Freesound, CC0)
  var SFX_URLS = { garden: "assets/sfx/garden.mp3", sea: "assets/sfx/sea.mp3", desert: "assets/sfx/desert.mp3", night: "assets/sfx/night.mp3", snow: "assets/sfx/snow.mp3", candy: "assets/sfx/candy.mp3", jungle: "assets/sfx/jungle.mp3" };
  var sfxBuffers = {}, sfxPending = {};
  function decodeStageSample(key, done) {
    if (sfxBuffers[key]) { if (done) done(sfxBuffers[key]); return; }
    if (!audioCtx || typeof SFX_URLS === "undefined" || !SFX_URLS[key]) return;
    if (sfxPending[key]) { if (done) sfxPending[key].push(done); return; }
    sfxPending[key] = done ? [done] : [];
    function finish(buf) {
      var waiters = sfxPending[key] || [];
      delete sfxPending[key];
      if (buf) {
        sfxBuffers[key] = buf;
        waiters.forEach(function (cb) { try { cb(buf); } catch (e) {} });
      }
    }
    fetch(SFX_URLS[key]).then(function (r) {
        if (!r.ok) throw new Error(SFX_URLS[key] + " " + r.status);
        return r.arrayBuffer();
      }).then(function (buf) { return audioCtx.decodeAudioData(buf); })
      .then(finish).catch(function () { finish(null); });
  }
  function preloadStageSamples() {
    if (!audioCtx || typeof SFX_URLS === "undefined") return;
    Object.keys(SFX_URLS).forEach(function (key) { decodeStageSample(key); });
  }
  // Per-stage gains toward -24 dB active RMS (v7.3 audit; desert
  // re-encoded -2.5dB + DC removal, so its gain restores the target
  // instead of double-attenuating). Peak-checked: no clipping.
  // v8.0 rebalanced on the current samples (eff. active RMS about
  // -25.5..-27.5 dB at defaults, eff. peak below 0 dBFS before the
  // master compressor; desert trimmed of its ~190ms late head and
  // sea/desert limited up in-file, see audit-v80 REPORT).
  var STAGE_SAMPLE_GAIN = { garden: 1.06, sea: 1.85, desert: 1.45,
    night: 1.50, snow: 0.82, candy: 1.40, jungle: 0.75 };
  var lastSampleStartAt = -1;
  function playStageSample(level, rateMul, delaySec) {
    if (!audioCtx || !settings.sfx || settings.sfxVol <= 0) return;
    var key = ({ "theme-sea": "sea", "theme-desert": "desert", "theme-night": "night", "theme-snow": "snow", "theme-candy": "candy", "theme-farm": "garden", "theme-jungle": "jungle" })[currentTheme] || "garden";
    // Throttle: at most one merge sample start per 60ms (chain merges
    // used to stack samples into clipping). Delayed big-shape motif
    // notes are spaced 110ms and pass through.
    var startAt = audioCtx.currentTime + (delaySec || 0);
    if (startAt - lastSampleStartAt < 0.06) return;
    lastSampleStartAt = startAt;
    function start(buf) {
      if (!settings.sfx || settings.sfxVol <= 0) return;
      var src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = (0.82 + level * 0.055) * (rateMul || 1);
      var gain = audioCtx.createGain();
      gain.gain.value = Math.min(1, settings.sfxVol) * 0.9 *
        (STAGE_SAMPLE_GAIN[key] || 1);
      src.connect(gain); gain.connect(masterDest());
      src.start(startAt);
    }
    if (sfxBuffers[key]) { start(sfxBuffers[key]); return; }
    decodeStageSample(key, start);
  }
  function mergeSound(level) { // bubble pop + xylophone note of its colour
    var f = fruitFreq(level);
    playStageSample(level);
    xylo(f * 2, 0.16, 0.04);
    if (level >= 4) giggle(f * 2.2, 0.1);
    if (level >= 7) { xylo(f * 3, 0.14, 0.16); xylo(f * 4, 0.12, 0.24); }
  }
  function bigShapeSound(level) {
    // Each big shape gets its own motif, played with the stage's real
    // recorded sample at different pitches: bigger shape, longer motif.
    if (level < 7) return;
    var patterns = {
      7: [0.72],
      8: [0.78, 1.0],
      9: [0.7, 0.92, 1.14],
      10: [0.62, 0.82, 1.02, 1.28]
    };
    (patterns[level] || []).forEach(function (rate, i) {
      playStageSample(level, rate, 0.08 + i * 0.11);
    });
  }
  function comboSound(n) { // ascending happy notes, one per combo step
    for (var i = 0; i < Math.min(n + 1, 8); i++) {
      xylo(523 * Math.pow(1.122, i), 0.15, i * 0.07);
    }
  }
  var lastYaayAt = 0;
  function yaaySound() {
    // Dedupe: one biggest-shape merge could fire yaay 2-3x in a frame.
    var nowMs = Date.now();
    if (nowMs - lastYaayAt < 350) return;
    lastYaayAt = nowMs;
    // cheerful arpeggio only; no spoken voice (removed at Amin's request)
    [523, 659, 784, 1046].forEach(function (f, i) { xylo(f, 0.17, i * 0.08); });
    giggle(900, 0.3);
  }
  function watermelonPopSound() {
    [0, 4, 7, 10].forEach(function (lv, i) { xylo(fruitFreq(lv) * 2, 0.2, i * 0.09); });
    yaaySound();
  }
  function legendarySound() {
    // Victory fanfare from the stage's own real recorded sample plus
    // a rising arpeggio; no spoken voice.
    [0.62, 0.82, 1.02, 1.28, 1.55].forEach(function (rate, i) {
      playStageSample(MAX_LEVEL, rate, i * 0.13);
    });
    [523, 659, 784, 1046, 1318, 1568].forEach(function (f, i) {
      xylo(f, 0.22, i * 0.11);
    });
    giggle(1100, 0.4);
  }
  function dangerBeep() { tone(990, 0.1, "sine", 0.06, 1180); }
  function gameOverSound() { // sad trombone, but soft and silly
    tone(392, 0.3, "triangle", 0.12, 370);
    tone(370, 0.3, "triangle", 0.12, 349, 0.28);
    tone(349, 0.3, "triangle", 0.12, 330, 0.56);
    tone(330, 0.65, "triangle", 0.13, 208, 0.84);
  }
  function winkSound() { bubblePop(1500, 0.07); }
  function yawnSound() { tone(340, 0.5, "sine", 0.04, 190); }

  function fitCanvas() {
    // Truly responsive: board height adapts to the phone's screen so
    // there is no empty space below, whatever the device.
    var maxW = Math.min(window.innerWidth - 14, 540);
    // reserve room for HUD + evolution only while playing; on the start
    // screen the board (and its overlay) fills the whole phone screen
    var availH = window.innerHeight - (playing ? 160 : 14);
    var scale = Math.min(maxW / W, availH / 560); // fit height too (desktop/short screens)
    var oldH = H;
    H = Math.max(560, Math.min(1020, Math.round(availH / scale)));
    var dpr = window.devicePixelRatio || 1;
    canvas.style.width = (W * scale) + "px";
    canvas.style.height = (H * scale) + "px";
    canvas.width = W * scale * dpr;
    canvas.height = H * scale * dpr;
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    if (balls) balls.forEach(function (b) {
      if (oldH && H !== oldH) b.y = b.y * H / oldH;
      if (b.y > H - b.r) b.y = H - b.r;
      if (b.y < b.r) b.y = b.r;
    });
  }

  function resetDailyChallenge(card) {
    var cards = todaysCards();
    var ch = cards[CHAL_CARDS.indexOf(card)] || cards[1];
    dailyCard = ch.card;
    dailyMode = true;
    dailySeed = ch.seed;
    dailyIndex = 0;
    dailyDateStr = ch.date;
    dailyGoalLevel = ch.level;
    dailyDropsLeft = ch.drops;
    dailyStageId = ch.stageId;
    cancelDailyEnd();
    applyTheme(ch.stageId, { keepTs: true });
    updateScoreLabel();
    return ch;
  }
  function start(keepSavedRun) {
    balls = []; score = 0; over = false; dangerTimer = 0; nowSec = 0;
    combo = 0; lastMergeAt = -10; comboBanner = null; nextMilestone = 300;
    maxLevelReached = 0; bestAtRunStart = best;
    lastEndState = null;
    cancelDailyEnd();
    frame.lastSave = 0; frame.lastBeep = -10;
    frame.lastLand = -10; frame.lastAmbient = 0;
    if (playing && !keepSavedRun && !friendMode) clearRun();
    document.querySelector("#overlay .big").textContent = t("gameOver");
    setIconText("again", "play", t("playAgain"));
    document.getElementById("new-record").classList.add("hidden");
    runBestCombo = 0; runCoins = 0; comboCoinMask = 0;
    if (!keepSavedRun) {
      runId = "r" + Date.now().toString(36) +
        Math.random().toString(36).slice(2, 8);
      runLegendary = 0;
    }
    runEarnedTools = { hammer: 0, bomb: 0, swap: 1, shake: 0, shrink: 0 };
    tools = friendMode
      ? { hammer: 0, bomb: 0, swap: 1, shake: 0, shrink: 0 }
      : { hammer: ownedTools("hammer"), bomb: ownedTools("bomb"),
          swap: 1 + ownedTools("swap"), shake: ownedTools("shake"),
          shrink: ownedTools("shrink") };
    if (playing && !keepSavedRun && !friendMode) {
      var bank = getToolBank();
      while (bank > 0) {
        var pool = ["hammer", "bomb", "shake", "shrink"].filter(function (n) {
          return tools[n] < toolCap();
        });
        if (!pool.length) break; // leftovers stay banked, never over the cap
        var bankedTool = pool[Math.floor(Math.random() * pool.length)];
        tools[bankedTool]++;
        runEarnedTools[bankedTool]++;
        bank--;
      }
      setToolBank(bank);
    }
    toolMode = null;
    musicTension = 0;
    refreshTools();
    renderEvolution();
    particles = []; popups = [];
    current = randomDropLevel();
    next = randomDropLevel();
    aimX = W / 2; cooldown = 0;
    overlay.classList.remove("show");
    updateBar();
  }

  var lastBarKey = "";
  function updateBar() {
    var barKey = score + "|" + best + "|" + next + "|" + currentTheme + "|" + LANG;
    if (barKey === lastBarKey) return;
    lastBarKey = barKey;
    scoreEl.textContent = fmtNum(score);
    bestEl.textContent = fmtNum(best);
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[setItem(next).name]) nextEl.innerHTML = '<img class="next-sprite" src="' + ANIMAL_SPRITES[setItem(next).name].base + '" alt="" style="--s:' + spriteBoost(setItem(next).name) + '">';
  else nextEl.textContent = setItem(next).emoji;
  }

  function drop() {
    if (!playing || paused || over || cooldown > 0) return;
    if (dailyMode && dailyDropsLeft <= 0) return;
    if (current > maxLevelReached) { maxLevelReached = current; renderEvolution(); }
    var r = FRUITS[current].r;
    var x = Math.max(r, Math.min(W - r, aimX));
    var dropped = makeBall(current, x, 58);
    dropped.arms = true; // arms only for this first drop from the top
    dropped.lastTouched = nowSec;
    balls.push(dropped);
    if (!friendMode) {
      stats.dropCounts[current] = Math.min(1000000, (stats.dropCounts[current] || 0) + 1);
      var ad = albumFor(currentTheme).drop; ad[current] = Math.min(1000000, (ad[current] || 0) + 1);
      saveStats();
    }
    dropSound(current);
    current = next;
    next = randomDropLevel();
    cooldown = 0.45;
    updateBar();
    if (dailyMode && !over) {
      dailyDropsLeft--;
      updateScoreLabel();
      if (dailyDropsLeft <= 0) scheduleDailyEnd(false, 2500);
    }
  }

  // ---- animated expressions -------------------------------------------
  // fear (near the danger line) > happy (just merged big) > hearts
  // (busy area) > bored (buried a long time) > lonely (left on a side,
  // winks + eyebrow play) > normal with blinking.
  function expressionRaw(b) {
    if (b.dead) return "dead";
    if (b.age > 1.2 && (b.y - b.r) < LINE_Y + 46) return "fear";
    if (nowSec < (b.happyUntil || 0)) return "happy";
    if (nowSec < (b.heartsUntil || 0)) return "hearts";
    var speed = Math.hypot(b.vx, b.vy);
    if (b.age > 10 && speed < 18) {
      var buried = balls.some(function (o) {
        return o !== b && o.y < b.y - b.r * 0.45 &&
          Math.abs(o.x - b.x) < (o.r + b.r) * 0.72;
      });
      if (buried) return "bored";
    }
    var nearSide = b.x < 78 || b.x > W - 78;
    if (nearSide && b.age > 12 && nowSec - (b.lastTouched || 0) > 12) return "lonely";
    return "normal";
  }

  function expressionOf(b) {
    var raw = expressionRaw(b);
    if (raw === "dead" || b.isPreview) { b._expr = raw; b._exprCand = null; return raw; }
    var cur = b._expr || "normal";
    if (raw === cur) { b._exprCand = null; return cur; }
    // fear enters fast, exits slow; bored/lonely need persistence;
    // others need a short dwell so threshold flicker never shows.
    var need = raw === "fear" ? 0.08 : (cur === "fear" ? 0.55 :
      (raw === "bored" || raw === "lonely" ? 0.9 : 0.35));
    if (b._exprCand !== raw) { b._exprCand = raw; b._exprSince = nowSec; return cur; }
    if (nowSec - (b._exprSince || 0) >= need) {
      b._expr = raw; b._exprCand = null; return raw;
    }
    return cur;
  }

  function drawHeart(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.45);
    ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.5, y - s * 0.2, x, y + s * 0.9);
    ctx.fill();
  }

  function drawStar(x, y, s, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var r = i % 2 === 0 ? s : s * 0.45;
      var a = -Math.PI / 2 + i * Math.PI / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawFace(b) {
    var expr = b.isPreview ? "normal" : expressionOf(b);
    var t = nowSec + (b.id || 0) * 1.37;
    var r = b.r;
    var ex = r * 0.34, ey = -r * 0.08;
    var er = Math.max(2, r * 0.075);
    var ink = "#33241a";
    // tremble when scared
    if (expr === "fear") ctx.translate(Math.sin(nowSec * 40 + b.id) * 1.4, 0);

    // eyebrows
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.6, r * 0.055);
    ctx.lineCap = "round";
    var browY = ey - r * 0.24, liftL = 0, liftR = 0;
    if (expr === "fear") { liftL = liftR = -r * 0.1; }
    if (expr === "bored") { liftL = r * 0.05; liftR = r * 0.05; }
    if (expr === "lonely") {
      // eyebrow play: alternate raising each brow
      var phase = Math.sin(nowSec * 3.2 + b.id);
      liftL = phase > 0 ? -r * 0.13 : 0;
      liftR = phase > 0 ? 0 : -r * 0.13;
    }
    if (expr === "happy" || expr === "hearts") { liftL = liftR = -r * 0.06; }
    ctx.beginPath();
    ctx.moveTo(-ex - r * 0.14, browY + liftL + (expr === "bored" ? r * 0.04 : 0));
    ctx.quadraticCurveTo(-ex, browY + liftL - r * 0.07, -ex + r * 0.14, browY + liftL);
    ctx.moveTo(ex - r * 0.14, browY + liftR);
    ctx.quadraticCurveTo(ex, browY + liftR - r * 0.07, ex + r * 0.14, browY + liftR + (expr === "bored" ? r * 0.04 : 0));
    ctx.stroke();

    // eyes
    ctx.fillStyle = ink;
    var blink = (t % 3.1) < 0.12;
    var wink = expr === "lonely" && (nowSec % 3) < 0.45;
    function dotEye(x) {
      if (blink) {
        ctx.strokeStyle = ink;
        ctx.beginPath(); ctx.moveTo(x - er * 1.4, ey); ctx.lineTo(x + er * 1.4, ey); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(x, ey, er, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (expr === "dead") {
      // X X eyes
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(2.2, r * 0.075);
      [-ex, ex].forEach(function (x) {
        var s = er * 1.9;
        ctx.beginPath();
        ctx.moveTo(x - s, ey - s); ctx.lineTo(x + s, ey + s);
        ctx.moveTo(x + s, ey - s); ctx.lineTo(x - s, ey + s);
        ctx.stroke();
      });
    } else if (expr === "happy") {
      ctx.strokeStyle = ink;
      [-ex, ex].forEach(function (x) {
        ctx.beginPath();
        ctx.arc(x, ey + er * 0.6, er * 1.7, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      });
    } else if (expr === "hearts") {
      ctx.fillStyle = "#e0315b";
      drawHeart(-ex, ey, er * 1.9);
      drawHeart(ex, ey, er * 1.9);
    } else if (expr === "fear") {
      [-ex, ex].forEach(function (x) {
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(x, ey, er * 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, r * 0.035); ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(x, ey - er * 0.7, er * 0.85, 0, Math.PI * 2); ctx.fill();
      });
      // tears / sweat drops falling
      ctx.fillStyle = "rgba(77,171,247,.9)";
      [-1, 1].forEach(function (side) {
        var fall = ((nowSec * 1.4 + b.id * 0.3 + (side > 0 ? 0.5 : 0)) % 1);
        var tx = side * r * 0.72, ty = ey + fall * r * 0.85;
        ctx.beginPath();
        ctx.moveTo(tx, ty - r * 0.12);
        ctx.quadraticCurveTo(tx + r * 0.09, ty + r * 0.05, tx, ty + r * 0.13);
        ctx.quadraticCurveTo(tx - r * 0.09, ty + r * 0.05, tx, ty - r * 0.12);
        ctx.fill();
      });
    } else if (expr === "bored") {
      [-ex, ex].forEach(function (x) {
        ctx.beginPath(); ctx.arc(x, ey + er * 0.4, er, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = ink;
        ctx.beginPath();
        ctx.moveTo(x - er * 1.7, ey - er * 0.5);
        ctx.lineTo(x + er * 1.7, ey - er * 0.5);
        ctx.stroke();
      });
      // floating Zzz
      ctx.fillStyle = "rgba(91,58,30,.75)";
      ctx.font = "800 " + Math.max(11, r * 0.34) + "px Tahoma, Arial";
      ctx.textAlign = "center";
      var bob = Math.sin(nowSec * 1.6 + b.id) * 3;
      ctx.fillText("Z", r * 0.62, -r * 0.55 + bob);
      ctx.font = "800 " + Math.max(8, r * 0.24) + "px Tahoma, Arial";
      ctx.fillText("z", r * 0.85, -r * 0.82 + bob);
    } else if (wink) {
      dotEye(-ex);
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.arc(ex, ey - er * 0.4, er * 1.6, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();
    } else {
      dotEye(-ex); dotEye(ex);
    }

    // mouth
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.6, r * 0.05);
    if (expr === "dead") {
      // mouth line + tongue hanging out, gently swaying
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, r * 0.2);
      ctx.lineTo(r * 0.2, r * 0.2);
      ctx.stroke();
      var sway = Math.sin(nowSec * 2.2 + b.id) * r * 0.04;
      ctx.fillStyle = "#ff8fab";
      ctx.strokeStyle = "#d6336c";
      ctx.lineWidth = Math.max(1.4, r * 0.04);
      ctx.beginPath();
      ctx.moveTo(-r * 0.13 + sway, r * 0.2);
      ctx.lineTo(-r * 0.13 + sway, r * 0.42);
      ctx.quadraticCurveTo(-r * 0.13 + sway, r * 0.58, sway, r * 0.58);
      ctx.quadraticCurveTo(r * 0.13 + sway, r * 0.58, r * 0.13 + sway, r * 0.42);
      ctx.lineTo(r * 0.13 + sway, r * 0.2);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#d6336c";
      ctx.beginPath();
      ctx.moveTo(sway, r * 0.3);
      ctx.lineTo(sway, r * 0.5);
      ctx.stroke();
    } else if (expr === "happy" || expr === "hearts") {
      ctx.fillStyle = "#8a3b2e";
      ctx.beginPath();
      ctx.arc(0, r * 0.1, r * 0.22, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.closePath(); ctx.fill();
    } else if (expr === "fear") {
      ctx.beginPath();
      for (var i = 0; i <= 4; i++) {
        var mx = -r * 0.22 + i * r * 0.11;
        var my = r * 0.24 + (i % 2 ? -r * 0.05 : r * 0.05);
        if (i === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
      }
      ctx.stroke();
    } else if (expr === "bored") {
      ctx.beginPath();
      ctx.moveTo(-r * 0.16, r * 0.26);
      ctx.lineTo(r * 0.16, r * 0.26);
      ctx.stroke();
    } else if (expr === "lonely") {
      ctx.beginPath();
      ctx.arc(r * 0.05, r * 0.1, r * 0.19, 0.1 * Math.PI, 0.75 * Math.PI);
      ctx.stroke();
    } else if (b.level % 3 === 2 && b.vy > 150) {
      // puckered lips while blowing kisses on the way down
      ctx.fillStyle = "#e0315b";
      ctx.beginPath();
      ctx.ellipse(r * 0.16, r * 0.22, r * 0.13, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, r * 0.08, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    // blush (stronger when happy / hearts / lonely)
    var blush = (expr === "happy" || expr === "hearts" || expr === "lonely") ? 0.8 : 0.5;
    if (expr !== "fear" && expr !== "bored" && expr !== "dead") {
      ctx.fillStyle = "rgba(255,120,150," + blush + ")";
      ctx.beginPath(); ctx.ellipse(-r * 0.55, r * 0.14, r * 0.16, r * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(r * 0.55, r * 0.14, r * 0.16, r * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  function drawArms(b, f) {
    // little arms; pose depends on the fruit's falling style
    var style = b.level % 3;
    var falling = b.vy > 150 && !b.dead;
    var t = nowSec * 11 + (b.id || 0);
    ctx.strokeStyle = f.dark;
    ctx.lineWidth = Math.max(3, b.r * 0.13);
    ctx.lineCap = "round";
    [-1, 1].forEach(function (side) {
      var sx = side * b.r * 0.82, sy = b.r * 0.18;
      var hx, hy;
      if (falling && style === 0) {          // arms raised, waving "whee!"
        hx = side * b.r * 1.25 + Math.sin(t + side) * b.r * 0.16;
        hy = -b.r * 1.05;
      } else if (falling && style === 1) {   // arms out while spinning
        hx = side * b.r * 1.45; hy = -b.r * 0.1;
      } else if (falling && style === 2 && side === 1) { // hand to mouth, blowing a kiss
        hx = b.r * 0.34; hy = r0(b) * 0.3;
      } else {                                // relaxed sway
        hx = side * b.r * 1.18;
        hy = b.r * 0.62 + Math.sin(nowSec * 2.4 + (b.id || 0) + side) * b.r * 0.07;
      }
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(side * b.r * 1.12, (sy + hy) / 2, hx, hy);
      ctx.stroke();
      ctx.fillStyle = f.dark;
      ctx.beginPath(); ctx.arc(hx, hy, Math.max(2.6, b.r * 0.13), 0, Math.PI * 2); ctx.fill();
    });
    function r0(bb) { return bb.r; }
  }

  var THEME_SETS = {
    "theme-sea": [
      { name: "صدفة", emoji: "", color: "#ffd6e7", dark: "#e598b8" , scale: 0.92 },
      { name: "جمبري", animal: true, emoji: "", color: "#ffa8a8", dark: "#fa5252" , scale: 1.18 },
      { name: "سلطعون", animal: true, emoji: "", color: "#ff8787", dark: "#e03131" , scale: 0.95 },
      { name: "سمكة", animal: true, emoji: "", color: "#ffd43b", dark: "#f08c00" },
      { name: "سمكة منتفخة", animal: true, emoji: "", color: "#ffe066", dark: "#fab005" },
      { name: "أخطبوط", animal: true, emoji: "", color: "#da77f2", dark: "#9c36b5" , scale: 1.15 },
      { name: "حبار", animal: true, emoji: "", color: "#f783ac", dark: "#d6336c" },
      { name: "سلحفاة", animal: true, emoji: "", color: "#69db7c", dark: "#2b8a3e" },
      { name: "قرش", animal: true, emoji: "", color: "#a5d8ff", dark: "#1971c2" , scale: 1.05 },
      { name: "دولفين", animal: true, emoji: "", color: "#74c0fc", dark: "#1864ab" },
      { name: "حوت", animal: true, emoji: "", color: "#4dabf7", dark: "#0b4f8a" }
    ],
    "theme-desert": [
      { name: "تمرة", emoji: "", custom: "date", color: "#d8a05a", dark: "#8a5a2b" },
      { name: "عقرب", animal: true, emoji: "", color: "#e8b04b", dark: "#b07d2b" },
      { name: "سحلية", animal: true, emoji: "", color: "#a9e34b", dark: "#5c940d" },
      { name: "ثعبان", animal: true, emoji: "", color: "#69db7c", dark: "#2b8a3e" },
      { name: "صبار صغير", emoji: "", color: "#51cf66", dark: "#2f9e44" },
      { name: "نخلة", emoji: "", color: "#8ce99a", dark: "#2b8a3e" },
      { name: "جمل", animal: true, emoji: "", color: "#ffd8a8", dark: "#d9480f" },
      { name: "شمس", emoji: "", color: "#ffe066", dark: "#f08c00" , scale: 0.95 },
      { name: "خيمة", emoji: "", color: "#f0c297", dark: "#a9713f" },
      { name: "واحة", emoji: "", color: "#99e9f2", dark: "#1098ad" , scale: 0.95 },
      { name: "هرم", emoji: "", custom: "pyramid", color: "#ffe3b3", dark: "#e8a13a" , scale: 1.05 }
    ],
    "theme-night": [
      { name: "نجمة صغيرة", emoji: "", color: "#ffe066", dark: "#f08c00" },
      { name: "هلال", emoji: "", color: "#d0bfff", dark: "#7048e8" },
      { name: "قمر كامل", emoji: "", color: "#fff3bf", dark: "#e8b04b" },
      { name: "رائد فضاء", animal: true, emoji: "", color: "#e7f5ff", dark: "#1971c2" , scale: 1.05 },
      { name: "طبق طائر", emoji: "", color: "#c3fae8", dark: "#0ca678" },
      { name: "صاروخ", emoji: "", color: "#ffc9c9", dark: "#e03131" , scale: 1.1 },
      { name: "كوكب صغير", emoji: "", color: "#e5dbff", dark: "#845ef7", custom: "planet" , scale: 0.95 },
      { name: "كوكب الأرض", emoji: "", color: "#a5d8ff", dark: "#1864ab" },
      { name: "زحل", emoji: "", color: "#ffe8cc", dark: "#d9480f" },
      { name: "الشمس", emoji: "", color: "#ffd43b", dark: "#e8590c" },
      { name: "مجرة", emoji: "", color: "#b197fc", dark: "#5f3dc4" , scale: 1.05 }
    ],
    "theme-snow": [
      { name: "ندفة تلج", emoji: "", color: "#e7f5ff", dark: "#74c0fc" },
      { name: "بومة", animal: true, emoji: "", color: "#d8b48f", dark: "#8a5a2b" },
      { name: "بطريق", animal: true, emoji: "", color: "#dee2e6", dark: "#495057" },
      { name: "فقمة", animal: true, emoji: "", color: "#ced4da", dark: "#868e96" },
      { name: "رنة", animal: true, emoji: "", color: "#e6ccb2", dark: "#9c6644" },
      { name: "دب قطبي", animal: true, emoji: "", color: "#ffffff", dark: "#90a4ae" },
      { name: "رجل التلج", animal: true, emoji: "", color: "#ffffff", dark: "#74c0fc" , scale: 1.05 },
      { name: "بيت إسكيمو", emoji: "", color: "#e7f5ff", dark: "#74c0fc" },
      { name: "جبل تلج", emoji: "", color: "#dbe4ff", dark: "#748ffc" , scale: 1.05 },
      { name: "بابا نويل", animal: true, emoji: "", color: "#ffe3e3", dark: "#c92a2a" },
      { name: "زلاجة بابا نويل", emoji: "", color: "#ffc9c9", dark: "#e03131" }
    ],
    "theme-candy": [
      { name: "بونبوني", emoji: "", color: "#ffc2d4", dark: "#d6336c" },
      { name: "مصاصة", emoji: "", color: "#f783ac", dark: "#a61e4d" },
      { name: "كوكيز", emoji: "", color: "#e6ccb2", dark: "#9c6644" },
      { name: "آيس كريم", emoji: "", color: "#fff3bf", dark: "#f08c00" },
      { name: "شوكولاتة", emoji: "", color: "#b08968", dark: "#5f370e" },
      { name: "كب كيك", emoji: "", color: "#ffd6e7", dark: "#e598b8" },
      { name: "بان كيك", emoji: "", color: "#ffe3b3", dark: "#d9480f" },
      { name: "كيكة فراولة", emoji: "", color: "#ffd6e7", dark: "#c2255c" },
      { name: "كريم كراميل", emoji: "", color: "#ffe8cc", dark: "#e8590c" },
      { name: "تورتة", emoji: "", color: "#ffc9c9", dark: "#e03131" },
      { name: "تاج الحلويات", emoji: "", color: "#ffe066", dark: "#f08c00" }
    ],
    "theme-farm": [
      { name: "عباد الشمس", emoji: "", color: "#ffe066", dark: "#e8590c" },
      { name: "بيضة", emoji: "", color: "#fff8e7", dark: "#e8b04b" },
      { name: "كتكوت", animal: true, emoji: "", color: "#ffe066", dark: "#f08c00" },
      { name: "بطة", animal: true, emoji: "", color: "#b2f2bb", dark: "#2b8a3e" },
      { name: "أرنب", animal: true, emoji: "", color: "#e9ecef", dark: "#868e96" },
      { name: "ماعز", animal: true, emoji: "", color: "#e6ccb2", dark: "#9c6644" },
      { name: "خروف", animal: true, emoji: "", color: "#f8f9fa", dark: "#495057" },
      { name: "حمار", animal: true, emoji: "", color: "#ffc2d4", dark: "#d6336c" },
      { name: "بقرة", animal: true, emoji: "", color: "#f1f3f5", dark: "#343a40" },
      { name: "حصان", animal: true, emoji: "", color: "#ffd8a8", dark: "#d9480f" },
      { name: "جرار", emoji: "", color: "#b2f2bb", dark: "#2b8a3e" }
    ],
    "theme-jungle": [
      { name: "دودة", emoji: "", color: "#b2f2bb", dark: "#2b8a3e" },
      { name: "فراشة", emoji: "", color: "#a5d8ff", dark: "#1971c2" },
      { name: "ضفدع", animal: true, emoji: "", color: "#8ce99a", dark: "#2f9e44" },
      { name: "ببغاء", animal: true, emoji: "", color: "#69db7c", dark: "#087f5b" },
      { name: "قرد", animal: true, emoji: "", color: "#e6ccb2", dark: "#9c6644" },
      { name: "حمار وحشي", animal: true, emoji: "", color: "#f1f3f5", dark: "#343a40" },
      { name: "زرافة", animal: true, emoji: "", color: "#ffe066", dark: "#e8590c" },
      { name: "فرس النهر", animal: true, emoji: "", color: "#d0bfff", dark: "#7048e8" },
      { name: "فيل", animal: true, emoji: "", color: "#ced4da", dark: "#868e96" },
      { name: "نمر", animal: true, emoji: "", color: "#ffc078", dark: "#d9480f" },
      { name: "أسد", animal: true, emoji: "", color: "#ffd43b", dark: "#e8590c" }
    ]
  };
  function currentSet() {
    return THEME_SETS[currentTheme] || null;
  }
  function setItem(i) {
    var set = currentSet();
    return set ? set[i] : { name: FRUITS[i].name, emoji: FRUITS[i].icon };
  }
  function decorSprite(name, x, y, size) {
    var set = spriteImgs[name];
    var img = set && set.base;
    if (img && img.complete && img.naturalWidth) {
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    }
  }
  function drawStarPath(x, y, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 ? r * 0.45 : r;
      var px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  function drawSnowflake(x, y, r) {
    ctx.save();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    for (var i = 0; i < 6; i++) {
      var ang = i * Math.PI / 3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * r, y + Math.sin(ang) * r);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawSparkle(x, y, r) {
    ctx.save();
    ctx.fillStyle = "#ffd43b";
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
    ctx.restore();
  }
  function drawDroplet(x, y, r) {
    ctx.save();
    ctx.fillStyle = "#74c0fc";
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.85, y + r * 0.25, x + r * 0.55, y + r * 0.7);
    ctx.quadraticCurveTo(x, y + r * 1.05, x - r * 0.55, y + r * 0.7);
    ctx.quadraticCurveTo(x - r * 0.85, y + r * 0.25, x, y - r);
    ctx.fill();
    ctx.restore();
  }
  function drawThemeBackground() {
    var theme = currentTheme;
    ctx.save();
    if (theme === "theme-sea") {
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = "#1971c2";
      for (var i = 0; i < 5; i++) {
        ctx.beginPath();
        var wy = H - 26 - i * 34 + Math.sin(nowSec * 1.3 + i * 1.4) * 5;
        ctx.moveTo(0, wy);
        var phase = (nowSec * 22 + i * 14) % 40;
        for (var x = -40; x <= W; x += 20) ctx.quadraticCurveTo(x + phase + 10, wy - 12, x + phase + 20, wy);
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 0.35;
      for (var fi = 0; fi < 3; fi++) {
        var fx = ((nowSec * (16 + fi * 7) + fi * 170) % (W + 90)) - 45;
        decorSprite(fi % 2 ? "سمكة" : "جمبري", fx,
          150 + fi * 190 + Math.sin(nowSec * 2 + fi * 2) * 9, 34);
      }
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = "#74c0fc";
      ctx.lineWidth = 2;
      [[40,120,9],[90,300,6],[350,180,8],[320,420,5],[60,520,7],[370,560,10]].forEach(function (bub) {
        var rise = ((nowSec * 14 + bub[1]) % Math.max(H - 80, 120));
        ctx.beginPath(); ctx.arc(bub[0] + Math.sin(nowSec * 2 + bub[1]) * 4, H - 50 - rise, bub[2], 0, Math.PI * 2); ctx.stroke();
      });
    } else if (theme === "theme-desert") {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = "#ffd43b";
      ctx.beginPath(); ctx.arc(W - 58, 74, 30 + Math.sin(nowSec * 1.6) * 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = "#e8a13a";
      ctx.beginPath(); ctx.ellipse(60 + Math.sin(nowSec * 0.35) * 14, H + 30, 260, 90, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 46, 300, 110, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.5;
      decorSprite("صبار صغير", 34, H - 30, 52);
      decorSprite("نخلة", W - 34, H - 30, 52);
    } else if (theme === "theme-night") {
      ctx.fillStyle = "#fff3bf";
      ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.arc(W - 56, 70, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#23234d";
      ctx.beginPath(); ctx.arc(W - 44, 62, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      for (var s = 0; s < 46; s++) {
        var sx = (s * 97) % W, sy = (s * 173) % Math.max(H - 60, 100);
        ctx.globalAlpha = 0.3 + Math.abs(Math.sin(nowSec * 1.8 + s * 1.7)) * 0.65;
        ctx.beginPath(); ctx.arc(sx, sy, s % 3 === 0 ? 2.2 : 1.3, 0, Math.PI * 2); ctx.fill();
      }
      var shootCycle = nowSec % 7;
      if (shootCycle < 0.9) {
        var shx = W - shootCycle * W * 0.85, shy = 60 + shootCycle * 190;
        ctx.globalAlpha = 0.9 - shootCycle;
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(shx, shy); ctx.lineTo(shx + 52, shy - 30); ctx.stroke();
        ctx.fillStyle = "#fff3bf";
        drawStarPath(shx, shy, 9);
      }
