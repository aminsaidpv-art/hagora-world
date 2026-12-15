      ageInvalid: "اكتب سنًا صحيحًا بين 3 و99، أو اتركه فارغًا.",
      lockedAvatar: "هذا الشكل لم يُفتح بعد. صل إليه في اللعب لتختاره صورة.",
      rewardGiftTitle: "مكافأة تسجيل الدخول",
      rewardGiftSub: "شكرًا لتسجيل دخولك! اضغط لاستلام 500 عملة + مطرقة.",
      rewardDone: function (coins, tool, overflow) {
        return "وصلتك المكافأة! أُضيفت " + coins + " عملة" +
          (tool ? " ومطرقة" : overflow ? " (المطرقة ممتلئة، فأخذت عملات بدلًا منها)" : "") +
          " إلى رصيدك."; },
      loading: "جارٍ تحميل الأصدقاء…", edit: "تعديل الاسم والسن والنوع" },
    en: { setupTitle: "Create your profile",
      setupSub: "Choose your name and picture so friends see you on the leaderboard",
      name: "Name", namePh: "Write your name here", age: "Age", agePh: "Example: 9",
      gender: "Gender", boy: "Boy", girl: "Girl", chooseAvatar: "Choose your picture",
      avatarNote: "Every shape you reach in the game unlocks as a picture",
      startPlay: "Start playing", or: "or", skip: "Skip for now",
      rewardTitle: "Sign-in reward: 500 coins + a tool",
      rewardSub: "Claimed once at your first Google sign-in",
      rewardClaimed: "Google sign-in reward: claimed",
      rewardClaimedSub: "500 coins + a tool",
      profileTitle: "My Profile", createProfile: "Create your profile",
      priv: function (age, gender) {
        return (age ? "Age: " + age + (gender ? "  •  " + gender : "") + "<br>" : "") +
          "Age and gender are private, never shown to other players"; },
      picture: "My picture", gameShape: "Game shape",
      googlePhoto: "Google photo",
      changePicture: "Change your picture — shapes you reached are unlocked",
      newTag: "New", bestScore: "Best score", biggestShape: "Biggest shape",
      stagesOpen: "Stages open", friends: "My friends",
      friendsEntrySub: "See friends' results and add a friend by player number",
      save: "Save", saved: "Your profile was saved", copied: "Player number copied!",
      copyHint: "Tap your player number to copy it",
      numberPending: "Your number is saved on this device and will be fixed to your account when you sign in",
      friendsTitle: "My friends", friendsSub: "Your friends' results in Hagora World",
      addFriend: "Add a friend by player number", add: "Add",
      addHint: "The player number is in every player's profile",
      emptyFriends: "No friends yet. Add a friend by player number to see their result here.",
      you: "You", remove: "Remove friend",
      inviteTitle: "Invite a friend and both win",
      inviteSub: "Your invite code is in Settings: you both get 3000 coins",
      guestFriends: "Sign in with Google to add friends and see their results.",
      trialNote: "In the trial your profile is local only, with no friends or sign-in reward.",
      invalidNumber: "That player number is not valid. Write it like this: HG-123456",
      selfFriend: "That is your own number!", alreadyFriend: "That friend is already added.",
      friendFull: "Your friends list is full.", friendNotFound: "No player found with that number.",
      friendAdded: "Friend added!", friendRemoved: "Friend removed.",
      unavailable: "This feature is not available right now; please try again later. Your local profile still works.",
      ageInvalid: "Write a valid age between 3 and 99, or leave it empty.",
      lockedAvatar: "That shape is not unlocked yet. Reach it in the game to choose it.",
      rewardGiftTitle: "Sign-in reward",
      rewardGiftSub: "Thanks for signing in! Tap to claim 500 coins + a hammer.",
      rewardDone: function (coins, tool, overflow) {
        return "Reward received! " + coins + " coins" +
          (tool ? " and a hammer were" : overflow ? " were (hammer full, coins instead)" : " were") +
          " added to your balance."; },
      loading: "Loading friends…", edit: "Edit name, age and gender" },
    fr: { setupTitle: "Crée ton profil",
      setupSub: "Choisis ton nom et ta photo pour que tes amis te voient au classement",
      name: "Nom", namePh: "Écris ton nom ici", age: "Âge", agePh: "Exemple : 9",
      gender: "Genre", boy: "Garçon", girl: "Fille", chooseAvatar: "Choisis ta photo",
      avatarNote: "Chaque forme atteinte dans le jeu se débloque comme photo",
      startPlay: "Commencer à jouer", or: "ou", skip: "Passer pour l'instant",
      rewardTitle: "Récompense de connexion : 500 pièces + un outil",
      rewardSub: "À recevoir une fois à ta première connexion Google",
      rewardClaimed: "Récompense Google : reçue",
      rewardClaimedSub: "500 pièces + un outil",
      profileTitle: "Mon profil", createProfile: "Crée ton profil",
      priv: function (age, gender) {
        return (age ? "Âge : " + age + (gender ? "  •  " + gender : "") + "<br>" : "") +
          "L'âge et le genre sont privés, jamais montrés aux autres joueurs"; },
      picture: "Ma photo", gameShape: "Forme du jeu",
      googlePhoto: "Photo Google",
      changePicture: "Change ta photo — les formes atteintes sont débloquées",
      newTag: "Nouveau", bestScore: "Meilleur score", biggestShape: "Plus grande forme",
      stagesOpen: "Niveaux ouverts", friends: "Mes amis",
      friendsEntrySub: "Vois les résultats de tes amis et ajoute un ami par numéro de joueur",
      save: "Enregistrer", saved: "Ton profil est enregistré", copied: "Numéro de joueur copié !",
      copyHint: "Touche ton numéro de joueur pour le copier",
      numberPending: "Ton numéro est gardé sur cet appareil et sera lié à ton compte à la connexion",
      friendsTitle: "Mes amis", friendsSub: "Les résultats de tes amis dans Hagora World",
      addFriend: "Ajoute un ami par numéro de joueur", add: "Ajouter",
      addHint: "Le numéro de joueur est dans le profil de chaque joueur",
      emptyFriends: "Pas encore d'amis. Ajoute un ami par numéro de joueur pour voir son résultat ici.",
      you: "Toi", remove: "Retirer l'ami",
      inviteTitle: "Invite un ami et gagnez tous les deux",
      inviteSub: "Ton code d'invitation est dans les réglages : 3000 pièces chacun",
      guestFriends: "Connecte-toi avec Google pour ajouter des amis et voir leurs résultats.",
      trialNote: "Dans la démo, ton profil est local seulement, sans amis ni récompense de connexion.",
      invalidNumber: "Ce numéro de joueur n'est pas valide. Écris-le ainsi : HG-123456",
      selfFriend: "C'est ton propre numéro !", alreadyFriend: "Cet ami est déjà ajouté.",
      friendFull: "Ta liste d'amis est pleine.", friendNotFound: "Aucun joueur avec ce numéro.",
      friendAdded: "Ami ajouté !", friendRemoved: "Ami retiré.",
      unavailable: "Cette fonction n'est pas disponible pour le moment ; réessaie plus tard. Ton profil local fonctionne toujours.",
      ageInvalid: "Écris un âge valide entre 3 et 99, ou laisse le champ vide.",
      lockedAvatar: "Cette forme n'est pas encore débloquée. Atteins-la dans le jeu pour la choisir.",
      rewardGiftTitle: "Récompense de connexion",
      rewardGiftSub: "Merci pour ta connexion ! Touche pour recevoir 500 pièces + un marteau.",
      rewardDone: function (coins, tool, overflow) {
        return "Récompense reçue ! " + coins + " pièces" +
          (tool ? " et un marteau ont été ajoutés" : overflow ? " ajoutées (marteau plein, pièces à la place)" : " ajoutées") +
          " à ton solde."; },
      loading: "Chargement des amis…", edit: "Modifier le nom, l'âge et le genre" },
    de: { setupTitle: "Erstelle dein Profil",
      setupSub: "Wähle Name und Bild, damit Freunde dich auf der Bestenliste sehen",
      name: "Name", namePh: "Schreib deinen Namen hier", age: "Alter", agePh: "Beispiel: 9",
      gender: "Geschlecht", boy: "Junge", girl: "Mädchen", chooseAvatar: "Wähle dein Bild",
      avatarNote: "Jede erreichte Form im Spiel wird als Bild freigeschaltet",
      startPlay: "Spielen starten", or: "oder", skip: "Jetzt überspringen",
      rewardTitle: "Anmelde-Belohnung: 500 Münzen + ein Werkzeug",
      rewardSub: "Einmal bei deiner ersten Google-Anmeldung",
      rewardClaimed: "Google-Belohnung: abgeholt",
      rewardClaimedSub: "500 Münzen + ein Werkzeug",
      profileTitle: "Mein Profil", createProfile: "Profil erstellen",
      priv: function (age, gender) {
        return (age ? "Alter: " + age + (gender ? "  •  " + gender : "") + "<br>" : "") +
          "Alter und Geschlecht sind privat und werden anderen Spielern nie gezeigt"; },
      picture: "Mein Bild", gameShape: "Spielfigur",
      googlePhoto: "Google-Foto",
      changePicture: "Ändere dein Bild — erreichte Formen sind frei",
      newTag: "Neu", bestScore: "Beste Punktzahl", biggestShape: "Größte Form",
      stagesOpen: "Offene Welten", friends: "Meine Freunde",
      friendsEntrySub: "Sieh die Ergebnisse deiner Freunde und füge einen Freund per Spielernummer hinzu",
      save: "Speichern", saved: "Dein Profil wurde gespeichert", copied: "Spielernummer kopiert!",
      copyHint: "Tippe auf deine Spielernummer, um sie zu kopieren",
      numberPending: "Deine Nummer ist auf diesem Gerät gespeichert und wird bei der Anmeldung mit deinem Konto verbunden",
      friendsTitle: "Meine Freunde", friendsSub: "Die Ergebnisse deiner Freunde in Hagora World",
      addFriend: "Freund per Spielernummer hinzufügen", add: "Hinzufügen",
      addHint: "Die Spielernummer steht im Profil jedes Spielers",
      emptyFriends: "Noch keine Freunde. Füge einen Freund per Spielernummer hinzu, um sein Ergebnis hier zu sehen.",
      you: "Du", remove: "Freund entfernen",
      inviteTitle: "Lade einen Freund ein und gewinnt beide",
      inviteSub: "Dein Einladungscode ist in den Einstellungen: beide bekommen 3000 Münzen",
      guestFriends: "Melde dich mit Google an, um Freunde hinzuzufügen und ihre Ergebnisse zu sehen.",
      trialNote: "In der Testversion ist dein Profil nur lokal, ohne Freunde oder Anmelde-Belohnung.",
      invalidNumber: "Diese Spielernummer ist ungültig. Schreib sie so: HG-123456",
      selfFriend: "Das ist deine eigene Nummer!", alreadyFriend: "Dieser Freund ist schon hinzugefügt.",
      friendFull: "Deine Freundesliste ist voll.", friendNotFound: "Kein Spieler mit dieser Nummer gefunden.",
      friendAdded: "Freund hinzugefügt!", friendRemoved: "Freund entfernt.",
      unavailable: "Diese Funktion ist gerade nicht verfügbar; versuch es später noch einmal. Dein lokales Profil funktioniert weiter.",
      ageInvalid: "Schreib ein gültiges Alter zwischen 3 und 99 oder lass es leer.",
      lockedAvatar: "Diese Form ist noch nicht frei. Erreiche sie im Spiel, um sie zu wählen.",
      rewardGiftTitle: "Anmelde-Belohnung",
      rewardGiftSub: "Danke fürs Anmelden! Tippe, um 500 Münzen + einen Hammer abzuholen.",
      rewardDone: function (coins, tool, overflow) {
        return "Belohnung erhalten! " + coins + " Münzen" +
          (tool ? " und ein Hammer wurden" : overflow ? " wurden (Hammer voll, Münzen stattdessen)" : " wurden") +
          " deinem Guthaben hinzugefügt."; },
      loading: "Freunde werden geladen…", edit: "Name, Alter und Geschlecht ändern" },
    tr: { setupTitle: "Profilini oluştur",
      setupSub: "Arkadaşların seni liderlik tablosunda görsün diye adını ve resmini seç",
      name: "Ad", namePh: "Adını buraya yaz", age: "Yaş", agePh: "Örnek: 9",
      gender: "Cinsiyet", boy: "Erkek", girl: "Kız", chooseAvatar: "Resmini seç",
      avatarNote: "Oyunda ulaştığın her şekil resim olarak açılır",
      startPlay: "Oynamaya başla", or: "veya", skip: "Şimdilik geç",
      rewardTitle: "Giriş ödülü: 500 para + bir araç",
      rewardSub: "İlk Google girişinde bir kez alınır",
      rewardClaimed: "Google giriş ödülü: alındı",
      rewardClaimedSub: "500 para + bir araç",
      profileTitle: "Profilim", createProfile: "Profilini oluştur",
      priv: function (age, gender) {
        return (age ? "Yaş: " + age + (gender ? "  •  " + gender : "") + "<br>" : "") +
          "Yaş ve cinsiyet özeldir, diğer oyunculara asla gösterilmez"; },
      picture: "Resmim", gameShape: "Oyun şekli",
      googlePhoto: "Google fotoğrafı",
      changePicture: "Resmini değiştir — ulaştığın şekiller açık",
      newTag: "Yeni", bestScore: "En iyi puan", biggestShape: "En büyük şekil",
      stagesOpen: "Açık bölümler", friends: "Arkadaşlarım",
      friendsEntrySub: "Arkadaşlarının sonuçlarını gör ve oyuncu numarasıyla arkadaş ekle",
      save: "Kaydet", saved: "Profilin kaydedildi", copied: "Oyuncu numarası kopyalandı!",
      copyHint: "Kopyalamak için oyuncu numarana dokun",
      numberPending: "Numaran bu cihazda kayıtlı; giriş yaptığında hesabına bağlanacak",
      friendsTitle: "Arkadaşlarım", friendsSub: "Arkadaşlarının Hagora World sonuçları",
      addFriend: "Oyuncu numarasıyla arkadaş ekle", add: "Ekle",
      addHint: "Oyuncu numarası her oyuncunun profilindedir",
      emptyFriends: "Henüz arkadaş yok. Sonucunu burada görmek için oyuncu numarasıyla arkadaş ekle.",
      you: "Sen", remove: "Arkadaşı kaldır",
      inviteTitle: "Bir arkadaşını davet et, ikiniz de kazanın",
      inviteSub: "Davet kodun Ayarlarda: ikiniz de 3000 para alırsınız",
      guestFriends: "Arkadaş eklemek ve sonuçlarını görmek için Google ile giriş yap.",
      trialNote: "Deneme sürümünde profilin yalnızca yereldir; arkadaş ve giriş ödülü yoktur.",
      invalidNumber: "Bu oyuncu numarası geçerli değil. Şöyle yaz: HG-123456",
      selfFriend: "Bu senin kendi numaran!", alreadyFriend: "Bu arkadaş zaten ekli.",
      friendFull: "Arkadaş listen dolu.", friendNotFound: "Bu numaraya sahip oyuncu bulunamadı.",
      friendAdded: "Arkadaş eklendi!", friendRemoved: "Arkadaş kaldırıldı.",
      unavailable: "Bu özellik şu anda kullanılamıyor; lütfen daha sonra tekrar dene. Yerel profilin çalışmaya devam eder.",
      ageInvalid: "3 ile 99 arasında geçerli bir yaş yaz veya boş bırak.",
      lockedAvatar: "Bu şekil henüz açılmadı. Seçmek için oyunda ona ulaş.",
      rewardGiftTitle: "Giriş ödülü",
      rewardGiftSub: "Giriş yaptığın için teşekkürler! 500 para + bir çekiç almak için dokun.",
      rewardDone: function (coins, tool, overflow) {
        return "Ödül alındı! Bakiyene " + coins + " para" +
          (tool ? " ve bir çekiç" : overflow ? " (çekiç dolu, onun yerine para)" : "") +
          " eklendi."; },
      loading: "Arkadaşlar yükleniyor…", edit: "Adı, yaşı ve cinsiyeti düzenle" }
  };
  function profileText() { return PROFILE_TEXT[LANG] || PROFILE_TEXT.ar; }
  var profileDraft = null; // {name,age,gender,avatar,kind,slug}
  var profileNewSet = [];
  var profileSetupShown = false;
  var profileCloudMsg = "";
  var profileFriendsCache = {};
  var profileNumberBusy = false;
  var profileToastTimer = null;
  function profileModalOpen() {
    return ["profile-setup-screen", "profile-screen", "friends-screen"]
      .some(function (id) {
        var el = document.getElementById(id);
        return el && !el.classList.contains("hidden");
      });
  }
  function showProfileToast(text) {
    var el = document.getElementById("profile-toast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    if (profileToastTimer) clearTimeout(profileToastTimer);
    profileToastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }
  function profileAvatarSrc(avatarId) {
    var p = hagoraAvatarParse(avatarId) || hagoraAvatarParse("garden:0");
    var name = stageItem(p.stageId, p.level).name;
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[name]) {
      return ANIMAL_SPRITES[name].base;
    }
    return START_ICONS.watermelon;
  }
  function profileDisplayName() {
    if (stats.profile && stats.profile.name) return stats.profile.name;
    if (typeof cloudUser !== "undefined" && cloudUser &&
        cloudUser.displayName) return cloudUser.displayName;
    return "";
  }
  function profileBestScore() {
    return Math.max(clampInt(best, 0, LB_SCORE_CAP, 0),
      stats.bestScoreRun || 0);
  }
  function profileMaxLevel() {
    var m = 0;
    STAGE_IDS.forEach(function (id) {
      m = Math.max(m, stats.stageMax[id] || 0);
    });
    return m;
  }
  function profilePublicInput() {
    var p = stats.profile;
    return { uid: typeof cloudUser !== "undefined" && cloudUser
        ? cloudUser.uid : "",
      name: profileDisplayName() || t("lbPlayer"),
      avatarKind: p.avatarKind, avatar: p.avatar,
      photo: typeof cloudUser !== "undefined" && cloudUser
        ? (cloudUser.photoURL || "") : "",
      best: profileBestScore(), maxLevel: profileMaxLevel(),
      updatedAt: Date.now() };
  }
  function genderSvg(gender) {
    if (gender === "girl") {
      return '<svg viewBox="0 0 48 48" aria-hidden="true">' +
        '<path d="M10 26c-2-12 5-20 14-20s16 8 14 20c-1 6-4 9-6 9V20H16v15c-2 0-5-3-6-9z" fill="#7a4a21"/>' +
        '<circle cx="24" cy="26" r="12" fill="#ffd9b3"/>' +
        '<path d="M12 24c1-8 6-12 12-12s11 4 12 12c-4-5-8-7-12-7s-8 2-12 7z" fill="#7a4a21"/>' +
        '<path d="M24 8l-7-4c-2 3-2 6 0 8l7-2 7 2c2-2 2-5 0-8z" fill="#ff7aa8"/>' +
        '<circle cx="19" cy="27" r="1.8" fill="#4a3208"/><circle cx="29" cy="27" r="1.8" fill="#4a3208"/>' +
        '<path d="M20 33c2.5 2 5.5 2 8 0" fill="none" stroke="#b35a3c" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="15.5" cy="31.5" r="2.4" fill="#ffb3c2"/><circle cx="32.5" cy="31.5" r="2.4" fill="#ffb3c2"/></svg>';
    }
    return '<svg viewBox="0 0 48 48" aria-hidden="true">' +
      '<circle cx="24" cy="26" r="13" fill="#ffd9b3"/>' +
      '<path d="M11 25c0-9 6-15 13-15s13 6 13 15c-3-6-7-9-13-9s-10 3-13 9z" fill="#4a3220"/>' +
      '<circle cx="19" cy="27" r="1.8" fill="#4a3208"/><circle cx="29" cy="27" r="1.8" fill="#4a3208"/>' +
      '<path d="M20 33c2.5 2 5.5 2 8 0" fill="none" stroke="#b35a3c" stroke-width="2.2" stroke-linecap="round"/>' +
      '<circle cx="15.5" cy="31.5" r="2.4" fill="#ffb3c2"/><circle cx="32.5" cy="31.5" r="2.4" fill="#ffb3c2"/></svg>';
  }
  function renderGenderButtons(hostId, selected, onPick) {
    var host = document.getElementById(hostId);
    if (!host) return;
    var pt = profileText();
    host.innerHTML = ["boy", "girl"].map(function (g) {
      return '<button type="button" class="prof-gbtn' +
        (selected === g ? " sel" : "") + '" data-gender="' + g +
        '" aria-pressed="' + (selected === g) + '">' + genderSvg(g) +
        "<div>" + escHtml(pt[g]) + "</div></button>";
    }).join("");
    host.querySelectorAll("[data-gender]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        onPick(btn.getAttribute("data-gender"));
      });
    });
  }
  function renderAvatarPicker(tabsId, gridId) {
    var pt = profileText();
    var tabs = document.getElementById(tabsId);
    var grid = document.getElementById(gridId);
    if (!tabs || !grid || !profileDraft) return;
    tabs.innerHTML = PROFILE_AVATAR_STAGES.map(function (stage) {
      return '<button type="button" class="prof-tab' +
        (profileDraft.slug === stage.slug ? " active" : "") +
        '" data-prof-stage="' + stage.slug + '">' +
        escHtml(stageName(stage.id).trim()) + "</button>";
    }).join("");
    tabs.querySelectorAll("[data-prof-stage]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        profileDraft.slug = btn.getAttribute("data-prof-stage");
        renderAvatarPicker(tabsId, gridId);
      });
    });
    var slug = profileDraft.slug;
    var stageId = "";
    PROFILE_AVATAR_STAGES.forEach(function (s) {
      if (s.slug === slug) stageId = s.id;
    });
    var html = "";
    for (var level = 0; level <= MAX_LEVEL; level++) {
      var id = slug + ":" + level;
      var unlocked = hagoraAvatarUnlocked(stats, id, TRIAL_ALL_UNLOCKED);
      var name = shapeName(stageItem(stageId, level).name);
      html += '<button type="button" class="prof-av' +
        (profileDraft.avatar === id ? " sel" : "") +
        (unlocked ? "" : " locked") + '" data-prof-avatar="' + id +
        '" aria-label="' + escHtml(name) + '" title="' + escHtml(name) + '">' +
        (profileNewSet.indexOf(id) >= 0
          ? '<span class="prof-newtag">' + escHtml(pt.newTag) + "</span>" : "") +
        '<img src="' + profileAvatarSrc(id) + '" alt="">' +
        (unlocked ? "" : '<img class="prof-lock" src="' + UI_ICONS.lock +
          '" alt="" aria-hidden="true">') + "</button>";
    }
    grid.innerHTML = html;
    grid.querySelectorAll("[data-prof-avatar]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-prof-avatar");
        if (!hagoraAvatarUnlocked(stats, id, TRIAL_ALL_UNLOCKED)) {
          profileStatus(profileText().lockedAvatar, false,
            tabsId === "prof-setup-tabs" ? "prof-setup-status" : "prof-status");
          return;
        }
        profileDraft.avatar = id;
        profileDraft.kind = "shape";
        renderAvatarPicker(tabsId, gridId);
        if (tabsId === "prof-tabs") renderProfileHead();
      });
    });
  }
  function profileStatus(text, good, id) {
    var el = document.getElementById(id || "prof-status");
    if (!el) return;
    el.textContent = text || "";
    el.classList.toggle("good", !!good);
  }
  function ensureGuestNumber() {
    if (!stats.profile.number) {
      stats.profile.number = hagoraGuestPlayerNumber(Math.random());
      saveStats();
    }
  }
  function refreshProfileChip() {
    var chip = document.getElementById("account-chip");
    if (!chip || typeof stats === "undefined" || !stats) return;
    var pt = profileText();
    chip.hidden = false; // profile entry for everyone (guest/trial too)
    var signedIn = typeof cloudUser !== "undefined" && !!cloudUser;
    // Account name stays on top when signed in (v8.1); otherwise the
    // profile name, or the create-profile invitation after a skip.
    var chipName = signedIn
      ? (cloudUser.displayName || stats.profile.name || t("cloudSignedIn"))
      : (stats.profile.name || pt.createProfile);
    setText("account-chip-name", chipName);
    setText("account-chip-sub-text", pt.profileTitle);
    chip.setAttribute("aria-label", chipName + " — " + pt.profileTitle);
    chip.title = pt.profileTitle;
    var photo = document.getElementById("account-chip-photo");
    var initial = document.getElementById("account-chip-initial");
    var fallback = chip.querySelector(".account-fallback");
    var avatarWrap = chip.querySelector(".account-avatar");
    var dot = document.getElementById("profile-dot");
    if (!dot && avatarWrap) {
      dot = document.createElement("span");
      dot.id = "profile-dot"; dot.hidden = true;
      avatarWrap.appendChild(dot);
    }
    if (dot) dot.hidden = hagoraNewAvatars(stats, TRIAL_ALL_UNLOCKED)
      .length === 0;
    if (!photo || !initial) return;
    var p = stats.profile;
    var useGoogle = signedIn && cloudUser.photoURL &&
      (p.avatarKind === "google" || !p.setupDone && !p.name);
    var skippedGuest = !signedIn && !p.name;
    photo.hidden = false; initial.hidden = true;
    if (fallback) fallback.hidden = true;
    if (useGoogle) {
      photo.src = cloudUser.photoURL;
      photo.classList.remove("prof-shape");
    } else if (skippedGuest && p.skipped) {
      photo.src = logoSrcForLang();
      photo.classList.add("prof-shape");
    } else {
      photo.src = profileAvatarSrc(p.avatar);
      photo.classList.add("prof-shape");
    }
  }
  function profileDraftFromStats() {
    var p = stats.profile;
    var parsed = hagoraAvatarParse(p.avatar) ||
      hagoraAvatarParse("garden:0");
    return { name: p.name ||
        (typeof cloudUser !== "undefined" && cloudUser
          ? (cloudUser.displayName || "") : ""),
      age: p.age || "", gender: p.gender, avatar: p.avatar,
      kind: p.avatarKind, slug: parsed.slug };
  }
  function markPickerViewed() {
    profileNewSet = hagoraNewAvatars(stats, TRIAL_ALL_UNLOCKED);
    var before = JSON.stringify(stats.profile.seenAvatars);
    stats = hagoraProfileMarkAvatarsSeen(stats, TRIAL_ALL_UNLOCKED);
    if (JSON.stringify(stats.profile.seenAvatars) !== before) {
      saveStats();
      if (typeof cloudScheduleSync === "function") cloudScheduleSync();
    }
    refreshProfileChip();
  }
  function renderProfileSetup() {
    var pt = profileText();
    setText("prof-setup-title", pt.setupTitle);
    setText("prof-setup-sub", pt.setupSub);
    setText("prof-setup-name-label", pt.name);
    setText("prof-setup-age-label", pt.age);
    setText("prof-setup-gender-label", pt.gender);
    setText("prof-setup-avatar-label", pt.chooseAvatar);
    setText("prof-setup-avatar-note", pt.avatarNote);
    setText("prof-setup-start", pt.startPlay);
    setText("prof-setup-or", pt.or);
    setText("prof-setup-skip", pt.skip);
    var name = document.getElementById("prof-setup-name");
    var age = document.getElementById("prof-setup-age");
    if (name) { name.placeholder = pt.namePh; name.value = profileDraft.name; }
    if (age) { age.placeholder = pt.agePh; age.value = profileDraft.age; }
    var logo = document.getElementById("prof-setup-logo");
    if (logo) logo.src = logoSrcForLang();
    renderGenderButtons("prof-setup-gender", profileDraft.gender,
      function (g) {
        readDraftInputs("prof-setup-");
        profileDraft.gender = profileDraft.gender === g ? "" : g;
        renderProfileSetup();
      });
    renderAvatarPicker("prof-setup-tabs", "prof-setup-grid");
    var signedIn = typeof cloudUser !== "undefined" && !!cloudUser;
    var reward = document.getElementById("prof-setup-reward");
    var google = document.getElementById("prof-setup-google");
    var orEl = document.getElementById("prof-setup-or");
    var claimed = stats.googleReward && stats.googleReward.claimed;
    if (reward) reward.hidden = TRIAL_ALL_UNLOCKED;
    if (google) google.hidden = TRIAL_ALL_UNLOCKED || signedIn;
    if (orEl) orEl.hidden = TRIAL_ALL_UNLOCKED;
    setText("prof-setup-reward-title",
      claimed ? pt.rewardClaimed : pt.rewardTitle);
    setText("prof-setup-reward-sub",
      claimed ? pt.rewardClaimedSub : pt.rewardSub);
    var rimg = document.getElementById("prof-setup-reward-img");
    if (rimg) rimg.src = COIN_ICON;
    setText("prof-setup-google-label", t("cloudSignIn"));
  }
  function openProfileSetup() {
    profileDraft = profileDraftFromStats();
    if (typeof cloudUser !== "undefined" && cloudUser &&
        cloudUser.photoURL && !stats.profile.name) {
      profileDraft.kind = "google"; // prefill Google name/photo
    }
    markPickerViewed();
    document.getElementById("profile-setup-screen")
      .classList.remove("hidden");
    renderProfileSetup();
  }
  function closeProfileSetup() {
    document.getElementById("profile-setup-screen")
      .classList.add("hidden");
    refreshProfileChip();
    setTimeout(function () {
      if (typeof maybeShowLoginReward === "function") {
        maybeShowLoginReward();
      }
      maybeShowGoogleReward();
      if (typeof maybeShowDodoGift === "function") maybeShowDodoGift();
    }, 350);
  }
  var profileSetupRetries = 0;
  function maybeShowProfileSetup() {
    if (profileSetupShown || profileModalOpen()) return;
    if (!hagoraProfileShouldShowSetup(stats)) return;
    if (profileSetupRetries < 40) {
      profileSetupRetries++;
      setTimeout(maybeShowProfileSetup, 700);
    }
    var loading = document.getElementById("loading-screen");
    if (loading && !loading.classList.contains("done")) return;
    var start = document.getElementById("start-screen");
    if (!start || start.classList.contains("hidden")) return;
    if (window.__hagoraUpdateBlocking &&
        window.__hagoraUpdateBlocking()) return; // never over the blocker
    var login = document.getElementById("login-screen");
    if (login && !login.classList.contains("hidden")) return;
    var gift = document.getElementById("gift-screen");
    if (gift && !gift.classList.contains("hidden")) return;
    profileSetupShown = true;
    openProfileSetup();
  }
  function readDraftInputs(prefix) {
    if (!profileDraft) profileDraft = profileDraftFromStats();
    var name = document.getElementById(prefix + "name" +
      (prefix === "prof-" ? "-input" : ""));
    var age = document.getElementById(prefix + "age" +
      (prefix === "prof-" ? "-input" : ""));
    if (name) profileDraft.name = name.value;
    if (age) profileDraft.age = age.value;
  }
  function saveProfileDraft(statusId) {
    if (!profileDraft) profileDraft = profileDraftFromStats();
    var pt = profileText();
    var signedIn = typeof cloudUser !== "undefined" && !!cloudUser;
    var result = hagoraProfileSave(stats, {
      name: profileDraft.name, age: profileDraft.age,
      gender: profileDraft.gender, avatar: profileDraft.avatar,
      avatarKind: profileDraft.kind
    }, { trial: TRIAL_ALL_UNLOCKED,
         hasGooglePhoto: signedIn && !!cloudUser.photoURL });
    if (!result.ok) {
      profileStatus(result.reason === "age" ? pt.ageInvalid
        : pt.lockedAvatar, false, statusId);
      return false;
    }
    stats = result.stats;
    ensureGuestNumber();
    saveStats();
    if (typeof cloudScheduleSync === "function") cloudScheduleSync();
    refreshProfileChip();
    publishPublicProfile();
    if (typeof maybeSubmitLeaderboard === "function") {
      maybeSubmitLeaderboard();
    }
    return true;
  }
  function renderProfileHead() {
    var pt = profileText();
    var p = stats.profile;
    var signedIn = typeof cloudUser !== "undefined" && !!cloudUser;
    setText("prof-title", pt.profileTitle);
    setText("prof-name", profileDraft.name || profileDisplayName() ||
      pt.createProfile);
    var num = document.getElementById("prof-number");
    if (num) {
      num.textContent = p.number || "HG-······";
      num.title = pt.copyHint;
      num.setAttribute("aria-label", (p.number || "") + " — " + pt.copyHint);
    }
    var genderLabel = profileDraft.gender ? pt[profileDraft.gender] : "";
    var priv = document.getElementById("prof-priv");
    if (priv) priv.innerHTML = pt.priv(profileDraft.age || 0, genderLabel) +
      (p.numberClaimed || TRIAL_ALL_UNLOCKED ? ""
        : "<br>" + escHtml(pt.numberPending));
    var img = document.getElementById("prof-bigav-img");
    if (img) {
      if (profileDraft.kind === "google" && signedIn &&
          cloudUser.photoURL) {
        img.src = cloudUser.photoURL; img.classList.add("prof-photo");
      } else {
        img.src = profileAvatarSrc(profileDraft.avatar);
        img.classList.remove("prof-photo");
      }
    }
    var shapeBtn = document.getElementById("prof-kind-shape");
    var googleBtn = document.getElementById("prof-kind-google");
    if (shapeBtn) shapeBtn.classList.toggle("sel",
      profileDraft.kind !== "google");
    if (googleBtn) {
      googleBtn.classList.toggle("sel", profileDraft.kind === "google");
      googleBtn.disabled = !signedIn || !cloudUser.photoURL;
    }
    var shapeImg = document.getElementById("prof-kind-shape-img");
    if (shapeImg) shapeImg.src = profileAvatarSrc(profileDraft.avatar);
    var gIcon = document.getElementById("prof-kind-google-icon");
    if (gIcon) {
      gIcon.innerHTML = signedIn && cloudUser.photoURL
        ? '<img class="prof-photo" src="' + escHtml(cloudUser.photoURL) +
          '" alt="" referrerpolicy="no-referrer">'
        : '<svg width="32" height="32" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.6 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>';
    }
  }
  function renderProfile() {
    var pt = profileText();
    if (!profileDraft) profileDraft = profileDraftFromStats();
    renderProfileHead();
    setText("prof-name-label", pt.name);
    setText("prof-age-label", pt.age);
    setText("prof-gender-label", pt.gender);
    setText("prof-picture-label", pt.picture);
    setText("prof-kind-shape-label", pt.gameShape);
    setText("prof-kind-google-label", pt.googlePhoto);
    setText("prof-change-label", pt.changePicture);
    setText("prof-stat-best-label", pt.bestScore);
    setText("prof-stat-biggest-label", pt.biggestShape);
    setText("prof-stat-stages-label", pt.stagesOpen);
    setText("prof-friends-label", pt.friends);
    setText("prof-friends-sub", pt.friendsEntrySub);
    setText("prof-save", pt.save);
    var editBtn = document.getElementById("prof-edit-btn");
    if (editBtn) editBtn.setAttribute("aria-label", pt.edit);
    var name = document.getElementById("prof-name-input");
    var age = document.getElementById("prof-age-input");
    if (name) { name.placeholder = pt.namePh; name.value = profileDraft.name; }
    if (age) { age.placeholder = pt.agePh; age.value = profileDraft.age; }
    renderGenderButtons("prof-gender", profileDraft.gender, function (g) {
      readDraftInputs("prof-");
      profileDraft.gender = profileDraft.gender === g ? "" : g;
      renderProfile();
    });
    renderAvatarPicker("prof-tabs", "prof-grid");
    setText("prof-stat-best", fmtNum(profileBestScore()));
    var biggest = document.getElementById("prof-stat-biggest");
    if (biggest) biggest.innerHTML = '<img src="' +
      profileAvatarSrc("garden:" + profileMaxLevel()) + '" alt="">';
    var open = 0;
    STAGE_IDS.forEach(function (_, idx) {
      if (TRIAL_ALL_UNLOCKED || stageUnlocked(idx)) open++;
    });
    setText("prof-stat-stages", fmtNum(open) + " / " + fmtNum(8));
    var stagesEl = document.getElementById("prof-stat-stages");
    if (stagesEl) stagesEl.dir = "ltr";
    var fimg = document.getElementById("prof-friends-img");
    if (fimg) fimg.src = START_ICONS.friend;
    setText("prof-friends-arrow",
      document.documentElement.dir === "rtl" ? "‹" : "›");
    var signedIn = typeof cloudUser !== "undefined" && !!cloudUser;
    var claimed = stats.googleReward && stats.googleReward.claimed;
    var reward = document.getElementById("prof-reward");
    if (reward) reward.hidden = TRIAL_ALL_UNLOCKED;
    setText("prof-reward-title", claimed ? pt.rewardClaimed
      : pt.rewardTitle);
    setText("prof-reward-sub", claimed ? pt.rewardClaimedSub
      : signedIn ? pt.rewardSub : pt.rewardSub + " — " + t("cloudSignIn"));
    var rimg = document.getElementById("prof-reward-img");
    if (rimg) rimg.src = COIN_ICON;
    if (profileCloudMsg) profileStatus(profileCloudMsg, false);
  }
  function openProfile() {
    ensureGuestNumber();
    profileDraft = profileDraftFromStats();
    markPickerViewed();
    document.getElementById("profile-screen").classList.remove("hidden");
    renderProfile();
    ensurePlayerNumber();
  }
  function closeProfile() {
    document.getElementById("profile-screen").classList.add("hidden");
    refreshProfileChip();
  }
  function copyPlayerNumber() {
    var number = stats.profile.number;
    if (!number) return;
    var pt = profileText();
    function done() { showProfileToast(pt.copied); }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = number;
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        try { ta.setSelectionRange(0, number.length); } catch (e2) {}
        var ok = document.execCommand && document.execCommand("copy");
        ta.remove();
        if (ok) { done(); return; }
      } catch (e) {}
      showProfileToast(number);
    }
    // Android native bridge first (WebView clipboard is unreliable),
    // then the async clipboard API, then a textarea fallback.
    if (window.Android && typeof Android.copyText === "function") {
      try { Android.copyText(number); done(); return; } catch (e) {}
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(number).then(done, fallback);
    } else fallback();
  }
  // ---- player number claim + public profile (Firestore) -------------
  function profileFirestoreReady() {
    return !TRIAL_ALL_UNLOCKED &&
      typeof cloudUser !== "undefined" && !!cloudUser &&
      typeof cloudDb !== "undefined" && !!cloudDb &&
      !(typeof cloudDeleting !== "undefined" && cloudDeleting);
  }
  function publishPublicProfile() {
    if (!profileFirestoreReady() || !stats.profile.numberClaimed ||
        !stats.profile.number) return Promise.resolve(false);
    var number = stats.profile.number;
    var payload = hagoraPublicProfilePayload(profilePublicInput());
    return cloudDb.collection("playerNumbers").doc(number).set(payload)
      .then(function () { profileCloudMsg = ""; return true; })
      .catch(function (err) {
        cloudWarn("public-profile", err);
        profileCloudMsg = profileText().unavailable;
        if (profileModalOpen()) renderProfile();
        return false;
      });
  }
  function claimPlayerNumberCandidate(number) {
    var uid = cloudUser.uid;
    var ref = cloudDb.collection("playerNumbers").doc(number);
    var payload = hagoraPublicProfilePayload(profilePublicInput());
    return cloudDb.runTransaction(function (tx) {
      return tx.get(ref).then(function (snap) {
        if (snap && snap.exists) {
          var data = snap.data() || {};
          if (data.uid !== uid) {
            var err = new Error("number-collision");
            err.code = "number-collision";
            throw err;
          }
        }
        tx.set(ref, payload);
        return number;
      });
    });
  }
  function ensurePlayerNumber() {
    if (!profileFirestoreReady() || profileNumberBusy) {
      return Promise.resolve(false);
    }
    if (stats.profile.numberClaimed && stats.profile.number) {
      return publishPublicProfile();
    }
    profileNumberBusy = true;
    var uid = cloudUser.uid;
    // Guest number first: it stays the player's number if claimable;
    // only a collision moves them to a uid-derived candidate.
    var candidates = [];
    if (stats.profile.number) candidates.push(stats.profile.number);
    for (var attempt = 0; attempt < 10; attempt++) {
      var c = hagoraPlayerNumberForUid(uid, attempt);
      if (candidates.indexOf(c) < 0) candidates.push(c);
    }
    function tryNext(i) {
      if (i >= candidates.length) {
        profileNumberBusy = false;
        profileCloudMsg = profileText().unavailable;
        return Promise.resolve(false);
      }
      return claimPlayerNumberCandidate(candidates[i])
        .then(function (number) {
          profileNumberBusy = false;
          if (!cloudUser || cloudUser.uid !== uid) return false;
          var changed = stats.profile.number !== number ||
            !stats.profile.numberClaimed;
          stats.profile.number = number;
          stats.profile.numberClaimed = true;
          saveStats();
          profileCloudMsg = "";
          refreshProfileChip();
          if (profileModalOpen()) renderProfile();
          if (changed) {
            if (typeof cloudScheduleSync === "function") {
              cloudScheduleSync();
            }
            if (typeof maybeSubmitLeaderboard === "function") {
              maybeSubmitLeaderboard();
            }
          }
          return true;
        })
        .catch(function (err) {
          if (err && err.code === "number-collision") {
            return tryNext(i + 1);
          }
          // Rules not published yet / offline: local profile keeps
          // working, friendly message, retry on next open/sign-in.
          profileNumberBusy = false;
          cloudWarn("player-number", err);
          profileCloudMsg = profileText().unavailable;
          if (profileModalOpen()) renderProfile();
          return false;
        });
    }
    return tryNext(0);
  }
  function maybeShowGoogleReward() {
    if (TRIAL_ALL_UNLOCKED || profileModalOpen()) return;
    if (typeof cloudUser === "undefined" || !cloudUser) return;
    if (stats.googleReward && stats.googleReward.claimed) return;
    var start = document.getElementById("start-screen");
    if (!start || start.classList.contains("hidden")) return;
    if (window.__hagoraUpdateBlocking &&
        window.__hagoraUpdateBlocking()) return;
    var login = document.getElementById("login-screen");
    if (login && !login.classList.contains("hidden")) return;
    var gift = document.getElementById("gift-screen");
    if (gift && !gift.classList.contains("hidden")) return;
    if (typeof openGiftWindow === "function") {
      openGiftWindow({ kind: "googleReward" });
    }
  }
  function profileOnSignedIn() {
    ensureGuestNumber();
    refreshProfileChip();
    ensurePlayerNumber().then(function () {
      maybeShowProfileSetup();
      if (!profileModalOpen()) maybeShowGoogleReward();
      if (!document.getElementById("friends-screen")
            .classList.contains("hidden")) renderFriends(true);
    });
  }
  // ---- friends -------------------------------------------------------
  function friendsStatus(text, good) {
    profileStatus(text, good, "friends-status");
  }
  function friendRowHtml(entry, own) {
    var pt = profileText();
    var avatar = entry.avatarKind === "google" && entry.photo
      ? '<img class="prof-photo" src="' + escHtml(entry.photo) +
        '" alt="" referrerpolicy="no-referrer" onerror="this.style.display=\'none\'">'
      : '<img src="' + profileAvatarSrc(entry.avatar) + '" alt="">';
    return '<div class="prof-frow"><span class="prof-pa">' + avatar +
      '</span><span style="min-width:0"><span class="prof-fn" style="display:block">' +
      escHtml(entry.name) + (own ? " (" + escHtml(pt.you) + ")" : "") +
      '</span><span class="prof-fid">' + escHtml(entry.number) +
      '</span></span><span class="prof-fs"><b>' + fmtNum(entry.best) +
      "</b><span>" + escHtml(pt.bestScore) + '</span></span>' +
      '<span class="prof-fs"><img src="' +
      profileAvatarSrc("garden:" + entry.maxLevel) + '" alt=""><span style="display:block">' +
      escHtml(pt.biggestShape) + "</span></span>" +
      (own ? "" : '<button type="button" class="prof-remove" data-remove-friend="' +
        escHtml(entry.number) + '" aria-label="' + escHtml(pt.remove) +
        '"><img src="' + UI_ICONS.close + '" alt=""></button>') + "</div>";
  }
  function renderFriends(fetchFresh) {
    var pt = profileText();
    setText("friends-title", pt.friendsTitle);
    setText("friends-sub", pt.friendsSub);
    setText("friends-add-label", pt.addFriend);
    setText("friends-add", pt.add);
    setText("friends-add-hint", pt.addHint);
    setText("friends-invite-title", pt.inviteTitle);
    setText("friends-invite-sub", pt.inviteSub);
    var inviteImg = document.getElementById("friends-invite-img");
    if (inviteImg) inviteImg.src = UI_ICONS.gift;
    var list = document.getElementById("friends-list");
    if (!list) return;
    var ownPayload = hagoraPublicProfilePayload(profilePublicInput());
    var own = { uid: ownPayload.uid,
      name: profileDisplayName() || t("lbPlayer"),
      avatarKind: ownPayload.avatarKind, avatar: ownPayload.avatar,
      photo: ownPayload.photo, best: ownPayload.best,
      maxLevel: ownPayload.maxLevel, updatedAt: ownPayload.updatedAt,
      number: stats.profile.number };
    var numbers = hagoraProfileFriendNumbers(stats.profile);
    if (TRIAL_ALL_UNLOCKED) {
      list.innerHTML = '<div class="prof-empty"><img src="' +
        START_ICONS.friend + '" alt="">' + escHtml(pt.trialNote) + "</div>";
      return;
    }
    var signedIn = typeof cloudUser !== "undefined" && !!cloudUser;
    if (!signedIn) {
      list.innerHTML = friendRowHtml(own, true) +
        '<div class="prof-empty">' + escHtml(pt.guestFriends) + "</div>";
      return;
    }
    var entries = [own];
    var missing = [];
    numbers.forEach(function (n) {
      var cached = profileFriendsCache[n];
      if (cached && cached.entry) entries.push(cached.entry);
      else if (!cached || fetchFresh) missing.push(n);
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
    list.querySelectorAll("[data-remove-friend]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var result = hagoraFriendSet(stats,
          btn.getAttribute("data-remove-friend"), false);
        if (result.ok) {
          stats = result.stats; saveStats();
          if (typeof cloudScheduleSync === "function") {
            cloudScheduleSync();
          }
          friendsStatus(pt.friendRemoved, true);
          renderFriends(false);
        }
      });
    });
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
        if (!document.getElementById("friends-screen")
              .classList.contains("hidden")) renderFriends(false);
      });
    }
  }
  function openFriends() {
    document.getElementById("friends-screen").classList.remove("hidden");
    friendsStatus("", true);
    renderFriends(true);
    ensurePlayerNumber();
  }
  function closeFriends() {
    document.getElementById("friends-screen").classList.add("hidden");
  }
  function addFriend() {
    var pt = profileText();
    var input = document.getElementById("friends-input");
    var check = hagoraFriendAddCheck(stats.profile,
      input ? input.value : "", stats.profile.number);
    if (!check.ok) {
      friendsStatus(check.reason === "self" ? pt.selfFriend
        : check.reason === "already" ? pt.alreadyFriend
        : check.reason === "full" ? pt.friendFull
        : pt.invalidNumber, false);
      return;
    }
    if (TRIAL_ALL_UNLOCKED) { friendsStatus(pt.trialNote, false); return; }
    if (typeof cloudUser === "undefined" || !cloudUser) {
      friendsStatus(pt.guestFriends, false);
      return;
    }
    if (!profileFirestoreReady()) {
      friendsStatus(pt.unavailable, false);
      return;
    }
    friendsStatus(pt.loading, true);
    cloudDb.collection("playerNumbers").doc(check.number).get()
      .then(function (snap) {
        if (!snap || !snap.exists) {
          friendsStatus(pt.friendNotFound, false);
          return;
        }
        var entry = sanitizePublicProfile(snap.data(), check.number);
        if (!entry) { friendsStatus(pt.friendNotFound, false); return; }
        if (entry.uid === cloudUser.uid) {
          friendsStatus(pt.selfFriend, false);
          return;
        }
        var result = hagoraFriendSet(stats, check.number, true);
        stats = result.stats; saveStats();
        if (typeof cloudScheduleSync === "function") cloudScheduleSync();
        profileFriendsCache[check.number] = { at: Date.now(), entry: entry };
        if (input) input.value = "";
        friendsStatus(pt.friendAdded, true);
        renderFriends(false);
      })
      .catch(function (err) {
        cloudWarn("friend-add", err);
        friendsStatus(pt.unavailable, false);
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
    if (!document.getElementById("friends-screen")
          .classList.contains("hidden")) renderFriends(false);
  }
  function initProfile() {
    // Baseline for the red dot: shapes reached before v8.2 are seen.
    stats = hagoraProfileEnsureSeenBaseline(stats, TRIAL_ALL_UNLOCKED);
    ensureGuestNumber();
    saveStats();
    document.querySelectorAll(
      "#profile-screen img[data-v78-close-icon]," +
      "#friends-screen img[data-v78-close-icon]").forEach(function (img) {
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
    var friendsEntry = document.getElementById("prof-friends-entry");
    if (friendsEntry) friendsEntry.addEventListener("click", function () {
      closeProfile(); openFriends();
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
    var closeF = document.getElementById("close-friends");
    if (closeF) closeF.addEventListener("click", closeFriends);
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
