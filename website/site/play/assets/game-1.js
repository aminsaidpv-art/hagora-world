
  var THEME_SETS = {
    "theme-sea": [
      { name: "صدفة", emoji: "🐚", color: "#ffd6e7", dark: "#e598b8" , scale: 0.92 },
      { name: "جمبري", animal: true, emoji: "🦐", color: "#ffa8a8", dark: "#fa5252" , scale: 1.18 },
      { name: "سلطعون", animal: true, emoji: "🦀", color: "#ff8787", dark: "#e03131" , scale: 0.95 },
      { name: "سمكة", animal: true, emoji: "🐠", color: "#ffd43b", dark: "#f08c00" },
      { name: "سمكة منتفخة", animal: true, emoji: "🐡", color: "#ffe066", dark: "#fab005" },
      { name: "أخطبوط", animal: true, emoji: "🐙", color: "#da77f2", dark: "#9c36b5" , scale: 1.15 },
      { name: "حبار", animal: true, emoji: "🦑", color: "#f783ac", dark: "#d6336c" },
      { name: "سلحفاة", animal: true, emoji: "🐢", color: "#69db7c", dark: "#2b8a3e" },
      { name: "قرش", animal: true, emoji: "🦈", color: "#a5d8ff", dark: "#1971c2" , scale: 1.05 },
      { name: "دولفين", animal: true, emoji: "🐬", color: "#74c0fc", dark: "#1864ab" },
      { name: "حوت", animal: true, emoji: "🐳", color: "#4dabf7", dark: "#0b4f8a" }
    ],
    "theme-desert": [
      { name: "تمرة", emoji: "🟤", custom: "date", color: "#d8a05a", dark: "#8a5a2b" },
      { name: "عقرب", animal: true, emoji: "🦂", color: "#e8b04b", dark: "#b07d2b" },
      { name: "سحلية", animal: true, emoji: "🦎", color: "#a9e34b", dark: "#5c940d" },
      { name: "ثعبان", animal: true, emoji: "🐍", color: "#69db7c", dark: "#2b8a3e" },
      { name: "صبار صغير", emoji: "🌵", color: "#51cf66", dark: "#2f9e44" },
      { name: "نخلة", emoji: "🌴", color: "#8ce99a", dark: "#2b8a3e" },
      { name: "جمل", animal: true, emoji: "🐪", color: "#ffd8a8", dark: "#d9480f" },
      { name: "شمس", emoji: "☀️", color: "#ffe066", dark: "#f08c00" , scale: 0.95 },
      { name: "خيمة", emoji: "⛺", color: "#f0c297", dark: "#a9713f" },
      { name: "واحة", emoji: "🏝️", color: "#99e9f2", dark: "#1098ad" , scale: 0.95 },
      { name: "هرم", emoji: "⛰️", custom: "pyramid", color: "#ffe3b3", dark: "#e8a13a" , scale: 1.05 }
    ],
    "theme-night": [
      { name: "نجمة صغيرة", emoji: "⭐", color: "#ffe066", dark: "#f08c00" },
      { name: "هلال", emoji: "🌙", color: "#d0bfff", dark: "#7048e8" },
      { name: "قمر كامل", emoji: "🌕", color: "#fff3bf", dark: "#e8b04b" },
      { name: "رائد فضاء", animal: true, emoji: "👨‍🚀", color: "#e7f5ff", dark: "#1971c2" , scale: 1.05 },
      { name: "طبق طائر", emoji: "🛸", color: "#c3fae8", dark: "#0ca678" },
      { name: "صاروخ", emoji: "🚀", color: "#ffc9c9", dark: "#e03131" , scale: 1.1 },
      { name: "كوكب صغير", emoji: "🪐", color: "#e5dbff", dark: "#845ef7", custom: "planet" , scale: 0.95 },
      { name: "كوكب الأرض", emoji: "🌍", color: "#a5d8ff", dark: "#1864ab" },
      { name: "زحل", emoji: "🪐", color: "#ffe8cc", dark: "#d9480f" },
      { name: "الشمس", emoji: "🌞", color: "#ffd43b", dark: "#e8590c" },
      { name: "مجرة", emoji: "🌌", color: "#b197fc", dark: "#5f3dc4" , scale: 1.05 }
    ],
    "theme-snow": [
      { name: "ندفة تلج", emoji: "❄️", color: "#e7f5ff", dark: "#74c0fc" },
      { name: "بومة", animal: true, emoji: "🦉", color: "#d8b48f", dark: "#8a5a2b" },
      { name: "بطريق", animal: true, emoji: "🐧", color: "#dee2e6", dark: "#495057" },
      { name: "فقمة", animal: true, emoji: "🦭", color: "#ced4da", dark: "#868e96" },
      { name: "رنة", animal: true, emoji: "🦌", color: "#e6ccb2", dark: "#9c6644" },
      { name: "دب قطبي", animal: true, emoji: "🐻‍❄️", color: "#ffffff", dark: "#90a4ae" },
      { name: "رجل التلج", animal: true, emoji: "☃️", color: "#ffffff", dark: "#74c0fc" , scale: 1.05 },
      { name: "بيت إسكيمو", emoji: "🧊", color: "#e7f5ff", dark: "#74c0fc" },
      { name: "جبل تلج", emoji: "🏔️", color: "#dbe4ff", dark: "#748ffc" , scale: 1.05 },
      { name: "بابا نويل", animal: true, emoji: "🎅", color: "#ffe3e3", dark: "#c92a2a" },
      { name: "زلاجة بابا نويل", emoji: "🛷", color: "#ffc9c9", dark: "#e03131" }
    ],
    "theme-candy": [
      { name: "بونبوني", emoji: "🍬", color: "#ffc2d4", dark: "#d6336c" },
      { name: "مصاصة", emoji: "🍭", color: "#f783ac", dark: "#a61e4d" },
      { name: "كوكيز", emoji: "🍪", color: "#e6ccb2", dark: "#9c6644" },
      { name: "آيس كريم", emoji: "🍦", color: "#fff3bf", dark: "#f08c00" },
      { name: "شوكولاتة", emoji: "🍫", color: "#b08968", dark: "#5f370e" },
      { name: "كب كيك", emoji: "🧁", color: "#ffd6e7", dark: "#e598b8" },
      { name: "بان كيك", emoji: "🥞", color: "#ffe3b3", dark: "#d9480f" },
      { name: "كيكة فراولة", emoji: "🍰", color: "#ffd6e7", dark: "#c2255c" },
      { name: "كريم كراميل", emoji: "🍮", color: "#ffe8cc", dark: "#e8590c" },
      { name: "تورتة", emoji: "🎂", color: "#ffc9c9", dark: "#e03131" },
      { name: "تاج الحلويات", emoji: "👑", color: "#ffe066", dark: "#f08c00" }
    ],
    "theme-farm": [
      { name: "عباد الشمس", emoji: "🌻", color: "#ffe066", dark: "#e8590c" },
      { name: "بيضة", emoji: "🥚", color: "#fff8e7", dark: "#e8b04b" },
      { name: "كتكوت", animal: true, emoji: "🐣", color: "#ffe066", dark: "#f08c00" },
      { name: "بطة", animal: true, emoji: "🦆", color: "#b2f2bb", dark: "#2b8a3e" },
      { name: "أرنب", animal: true, emoji: "🐇", color: "#e9ecef", dark: "#868e96" },
      { name: "ماعز", animal: true, emoji: "🐐", color: "#e6ccb2", dark: "#9c6644" },
      { name: "خروف", animal: true, emoji: "🐑", color: "#f8f9fa", dark: "#495057" },
      { name: "حمار", animal: true, emoji: "🫏", color: "#ffc2d4", dark: "#d6336c" },
      { name: "بقرة", animal: true, emoji: "🐄", color: "#f1f3f5", dark: "#343a40" },
      { name: "حصان", animal: true, emoji: "🐎", color: "#ffd8a8", dark: "#d9480f" },
      { name: "جرار", emoji: "🚜", color: "#b2f2bb", dark: "#2b8a3e" }
    ],
    "theme-jungle": [
      { name: "دودة", emoji: "🐛", color: "#b2f2bb", dark: "#2b8a3e" },
      { name: "فراشة", emoji: "🦋", color: "#a5d8ff", dark: "#1971c2" },
      { name: "ضفدع", animal: true, emoji: "🐸", color: "#8ce99a", dark: "#2f9e44" },
      { name: "ببغاء", animal: true, emoji: "🦜", color: "#69db7c", dark: "#087f5b" },
      { name: "قرد", animal: true, emoji: "🐒", color: "#e6ccb2", dark: "#9c6644" },
      { name: "حمار وحشي", animal: true, emoji: "🦓", color: "#f1f3f5", dark: "#343a40" },
      { name: "زرافة", animal: true, emoji: "🦒", color: "#ffe066", dark: "#e8590c" },
      { name: "فرس النهر", animal: true, emoji: "🦛", color: "#d0bfff", dark: "#7048e8" },
      { name: "فيل", animal: true, emoji: "🐘", color: "#ced4da", dark: "#868e96" },
      { name: "نمر", animal: true, emoji: "🐅", color: "#ffc078", dark: "#d9480f" },
      { name: "أسد", animal: true, emoji: "🦁", color: "#ffd43b", dark: "#e8590c" }
    ]
  };
  function currentSet() {
    return THEME_SETS[currentTheme] || null;
  }
  function setItem(i) {
    var set = currentSet();
    return set ? set[i] : { name: FRUITS[i].name, emoji: FRUITS[i].icon };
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
      ctx.globalAlpha = 0.3;
      ctx.font = "24px serif"; ctx.textAlign = "center";
      for (var fi = 0; fi < 3; fi++) {
        var fx = ((nowSec * (16 + fi * 7) + fi * 170) % (W + 90)) - 45;
        ctx.fillText(fi % 2 ? "🐟" : "🐠", fx, 150 + fi * 190 + Math.sin(nowSec * 2 + fi * 2) * 9);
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
      ctx.globalAlpha = 0.4;
      ctx.font = "30px serif"; ctx.textAlign = "center";
      ctx.fillText("🌵", 34, H - 26);
      ctx.fillText("🌴", W - 34, H - 26);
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
        ctx.font = "18px serif"; ctx.textAlign = "center";
        ctx.fillText("⭐", shx, shy + 6);
      }
    } else if (theme === "theme-snow") {
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(50, H + 34, 250, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 106, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.font = "20px serif"; ctx.textAlign = "center";
      for (var sn = 0; sn < 26; sn++) {
        var snx = (sn * 67 + nowSec * (10 + sn % 5 * 4)) % W;
        var sny = (sn * 131 + nowSec * (26 + sn % 4 * 9)) % Math.max(H, 200);
        ctx.globalAlpha = 0.35 + (sn % 3) * 0.2;
        ctx.fillText("❄️", snx, sny);
      }
      ctx.globalAlpha = 0.45; ctx.font = "30px serif";
      ctx.fillText("🌲", 32, H - 24); ctx.fillText("🌲", W - 32, H - 24);
    } else if (theme === "theme-candy") {
      ctx.globalAlpha = 0.16; ctx.fillStyle = "#f783ac";
      ctx.beginPath(); ctx.ellipse(50 + Math.sin(nowSec * 0.6) * 10, H + 34, 250, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 106, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.font = "24px serif"; ctx.textAlign = "center";
      for (var cd = 0; cd < 5; cd++) {
        var cdx = ((nowSec * (12 + cd * 4) + cd * 110) % (W + 60)) - 30;
        var cdy = 100 + cd * 120 + Math.sin(nowSec * 1.7 + cd * 2) * 15;
        ctx.globalAlpha = 0.4;
        ctx.fillText(cd % 2 ? "🍬" : "🍭", cdx, cdy);
      }
      ctx.globalAlpha = 0.45; ctx.font = "30px serif";
      ctx.fillText("🧁", 32, H - 24); ctx.fillText("🍩", W - 32, H - 24);
    } else if (theme === "theme-farm") {
      ctx.globalAlpha = 0.5; ctx.fillStyle = "#ffd43b";
      ctx.beginPath(); ctx.arc(56, 72, 27 + Math.sin(nowSec * 1.5) * 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.18; ctx.fillStyle = "#94d82d";
      ctx.beginPath(); ctx.ellipse(50 + Math.sin(nowSec * 0.45) * 10, H + 34, 250, 88, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 106, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.font = "22px serif"; ctx.textAlign = "center"; ctx.globalAlpha = 0.45;
      for (var fm = 0; fm < 4; fm++) {
        var fmx = ((nowSec * (11 + fm * 5) + fm * 140) % (W + 60)) - 30;
        ctx.fillText(fm % 2 ? "🌾" : "🦋", fmx, 110 + fm * 130 + Math.sin(nowSec * 1.9 + fm * 2) * 14);
      }
      ctx.font = "30px serif";
      ctx.fillText("🌻", 32, H - 24); ctx.fillText("🌻", W - 32, H - 24);
    } else if (theme === "theme-jungle") {
      ctx.globalAlpha = 0.2; ctx.fillStyle = "#2b8a3e";
      ctx.beginPath(); ctx.ellipse(40 + Math.sin(nowSec * 0.5) * 8, H + 34, 250, 92, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 40, H + 50, 290, 108, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.font = "24px serif"; ctx.textAlign = "center";
      for (var jg = 0; jg < 5; jg++) {
        var jgx = ((nowSec * (10 + jg * 4) + jg * 105) % (W + 60)) - 30;
        ctx.globalAlpha = 0.42;
        ctx.fillText(jg % 2 ? "🍃" : "🦋", jgx, 95 + jg * 118 + Math.sin(nowSec * 1.8 + jg * 2.1) * 15);
      }
      ctx.globalAlpha = 0.5; ctx.font = "34px serif";
      ctx.fillText("🌴", 34, H - 24); ctx.fillText("🌿", W - 34, H - 24);
    } else {
      ctx.globalAlpha = 0.14;
      ctx.fillStyle = "#51cf66";
      ctx.beginPath(); ctx.ellipse(40 + Math.sin(nowSec * 0.5) * 10, H + 36, 240, 86, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W - 30, H + 52, 280, 104, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.font = "26px serif"; ctx.textAlign = "center";
      ctx.font = "20px serif";
      for (var lf = 0; lf < 4; lf++) {
        var lx = ((nowSec * (13 + lf * 5) + lf * 130) % (W + 60)) - 30;
        var ly = 90 + lf * 130 + Math.sin(nowSec * 1.8 + lf * 2.2) * 16;
        ctx.fillText(lf % 2 ? "🍃" : "🌸", lx, ly);
      }
      ctx.font = "26px serif";
      ctx.fillText("🌿", 30 + Math.sin(nowSec * 1.4) * 3, H - 22);
      ctx.fillText("🌸", W - 30 + Math.cos(nowSec * 1.2) * 3, H - 22 + Math.sin(nowSec * 1.7) * 2);
    }
    ctx.restore();
  }
  // ---- custom-drawn themed shapes with integrated animated faces -------
  function shapeEyes(b, expr, seed, dx, dy, spread) {
    var lookX = Math.sin(nowSec * 0.9 + seed) * b.r * 0.05;
    var lookY = Math.cos(nowSec * 1.3 + seed) * b.r * 0.035;
    if (expr === "fear") lookY = -b.r * 0.06;
    var blinkCycle = (nowSec + seed * 1.7) % 3.1;
    var open = blinkCycle < 0.13 ? 0.12 : 1;
    if (expr === "bored" || expr === "dead") open = 0.1;
    if (expr === "hearts") open = 0.6;
    [-1, 1].forEach(function (side) {
      var ex = dx + side * spread, ey = dy;
      if (expr === "dead") {
        ctx.strokeStyle = "#26221f"; ctx.lineWidth = Math.max(2, b.r * 0.06); ctx.lineCap = "round";
        var s = b.r * 0.09;
        ctx.beginPath();
        ctx.moveTo(ex - s, ey - s); ctx.lineTo(ex + s, ey + s);
        ctx.moveTo(ex + s, ey - s); ctx.lineTo(ex - s, ey + s);
        ctx.stroke();
        return;
      }
      ctx.beginPath();
      ctx.ellipse(ex, ey, b.r * 0.11, b.r * 0.14 * open, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff"; ctx.fill();
      if (open > 0.3) {
        ctx.beginPath(); ctx.arc(ex + lookX, ey + lookY, b.r * 0.062, 0, Math.PI * 2);
        ctx.fillStyle = "#26221f"; ctx.fill();
        ctx.beginPath(); ctx.arc(ex + lookX + b.r * 0.022, ey + lookY - b.r * 0.028, b.r * 0.022, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff"; ctx.fill();
      }
    });
    // mouth
    ctx.strokeStyle = "#7a3b2e"; ctx.lineWidth = Math.max(2, b.r * 0.05); ctx.lineCap = "round";
    ctx.beginPath();
    if (expr === "happy" || expr === "hearts") ctx.arc(dx, dy + b.r * 0.16, b.r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI);
    else if (expr === "fear") ctx.arc(dx, dy + b.r * 0.34, b.r * 0.09, 1.15 * Math.PI, 1.85 * Math.PI);
    else if (expr === "dead") { ctx.moveTo(dx - b.r * 0.1, dy + b.r * 0.28); ctx.lineTo(dx + b.r * 0.1, dy + b.r * 0.28); }
    else ctx.arc(dx, dy + b.r * 0.14, b.r * 0.11, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    // blush
    ctx.fillStyle = "rgba(255,120,150,.5)";
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.ellipse(dx + side * spread * 1.55, dy + b.r * 0.16, b.r * 0.11, b.r * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  function roundBody(b, color, dark, squashY) {
    var g = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.15, 0, 0, b.r);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.28, color); g.addColorStop(1, dark);
    ctx.beginPath();
    ctx.ellipse(0, 0, b.r * 0.96, b.r * (squashY || 0.96), 0, 0, Math.PI * 2);
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = dark; ctx.stroke();
  }
  function drawCustomShape(f, b, expr, seed) {
    var r = b.r, name = f.name;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    switch (name) {
      case "صدفة": {
        roundBody(b, "#ffe3ec", "#e598b8");
        ctx.strokeStyle = "rgba(214,120,160,.7)"; ctx.lineWidth = Math.max(2, r * 0.06);
        for (var i = -2; i <= 2; i++) {
          ctx.beginPath(); ctx.moveTo(i * r * 0.34, r * 0.78);
          ctx.quadraticCurveTo(i * r * 0.5, 0, i * r * 0.22, -r * 0.8); ctx.stroke();
        }
        shapeEyes(b, expr, seed, 0, -r * 0.05, r * 0.3);
        break;
      }
      case "سلطعون": {
        ctx.strokeStyle = "#e03131"; ctx.lineWidth = Math.max(3, r * 0.11);
        [-1, 1].forEach(function (s) {
          for (var leg = 0; leg < 3; leg++) {
            ctx.beginPath();
            ctx.moveTo(s * r * 0.75, r * (0.25 + leg * 0.22));
            ctx.lineTo(s * r * 1.05, r * (0.45 + leg * 0.24)); ctx.stroke();
          }
          ctx.beginPath(); ctx.arc(s * r * 0.92, -r * 0.52, r * 0.3, 0, Math.PI * 2);
          ctx.fillStyle = "#fa5252"; ctx.fill(); ctx.strokeStyle = "#c92a2a"; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(s * r * 0.92, -r * 0.52);
          ctx.lineTo(s * r * 1.12, -r * 0.78); ctx.stroke();
        });
        roundBody(b, "#ff8787", "#e03131", 0.82);
        shapeEyes(b, expr, seed, 0, -r * 0.28, r * 0.3);
        break;
      }
      case "جمبري": {
        ctx.strokeStyle = "#f76707"; ctx.lineWidth = Math.max(3, r * 0.1);
        for (var a = 0; a < 3; a++) {
          ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.55);
          ctx.quadraticCurveTo(-r * 1.05, -r * (0.75 + a * 0.18), -r * 1.15, -r * (0.3 + a * 0.3)); ctx.stroke();
        }
        roundBody(b, "#ffa8a8", "#f76707");
        ctx.strokeStyle = "rgba(217,72,15,.65)"; ctx.lineWidth = Math.max(2, r * 0.07);
        [-0.45, 0, 0.45].forEach(function (off) {
          ctx.beginPath(); ctx.arc(off * r, 0, r * 0.72, -0.9, 0.9); ctx.stroke();
        });
        ctx.beginPath();
        ctx.moveTo(r * 0.82, r * 0.35); ctx.lineTo(r * 1.18, r * 0.05); ctx.lineTo(r * 1.18, r * 0.68); ctx.closePath();
        ctx.fillStyle = "#fd7e14"; ctx.fill();
        shapeEyes(b, expr, seed, -r * 0.3, -r * 0.18, r * 0.26);
        break;
      }
      case "سمكة": case "قرش": case "دولفين": case "حوت": {
        var cols = { "سمكة": ["#ffe066", "#fab005"], "قرش": ["#a5d8ff", "#1971c2"], "دولفين": ["#74c0fc", "#1864ab"], "حوت": ["#4dabf7", "#0b4f8a"] }[name];
        ctx.beginPath();
        ctx.moveTo(r * 0.78, 0); ctx.lineTo(r * 1.2, -r * 0.55); ctx.lineTo(r * 1.2, r * 0.55); ctx.closePath();
        ctx.fillStyle = cols[1]; ctx.fill();
        roundBody(b, cols[0], cols[1], 0.88);
        if (name === "سمكة") {
          ctx.strokeStyle = "rgba(16,152,173,.8)"; ctx.lineWidth = Math.max(3, r * 0.12);
          [-0.25, 0.18].forEach(function (off) {
            ctx.beginPath(); ctx.arc(off * r, 0, r * 0.66, -1, 1); ctx.stroke();
          });
        }
        ctx.beginPath(); ctx.ellipse(r * 0.05, r * 0.42, r * 0.34, r * 0.16, 0.5, 0, Math.PI * 2);
        ctx.fillStyle = cols[1]; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
        if (name === "حوت") {
          ctx.strokeStyle = "#a5d8ff"; ctx.lineWidth = Math.max(2.5, r * 0.07);
          [-0.35, 0, 0.35].forEach(function (off) {
            ctx.beginPath(); ctx.moveTo(0, -r * 0.9);
            ctx.quadraticCurveTo(off * r, -r * 1.3, off * r * 1.5, -r * 1.05); ctx.stroke();
          });
        }
        shapeEyes(b, expr, seed, -r * 0.38, -r * 0.16, r * 0.24);
        break;
      }
      case "أخطبوط": case "حبار": {
        var oc = name === "أخطبوط" ? ["#ffa8c5", "#e64980"] : ["#f783ac", "#c2255c"];
        ctx.strokeStyle = oc[1]; ctx.lineWidth = Math.max(4, r * 0.16);
        for (var t = -3; t <= 3; t++) {
          var swayT = Math.sin(nowSec * 3.4 + seed + t) * r * 0.09;
          ctx.beginPath();
          ctx.moveTo(t * r * 0.24, r * 0.62);
          ctx.quadraticCurveTo(t * r * 0.3 + swayT, r * 0.95, t * r * 0.34 + swayT * 1.6, r * 1.08);
          ctx.stroke();
        }
        roundBody(b, oc[0], oc[1], 1.0);
        shapeEyes(b, expr, seed, 0, -r * 0.12, r * 0.32);
        break;
      }
      case "سمكة منتفخة": {
        ctx.strokeStyle = "#e8a13a"; ctx.lineWidth = Math.max(3, r * 0.09);
        for (var sp = 0; sp < 14; sp++) {
          var ang = sp / 14 * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r * 0.88, Math.sin(ang) * r * 0.88);
          ctx.lineTo(Math.cos(ang) * r * 1.14, Math.sin(ang) * r * 1.14); ctx.stroke();
        }
        roundBody(b, "#ffe8b3", "#e8a13a");
        shapeEyes(b, expr, seed, 0, -r * 0.14, r * 0.3);
        break;
      }
      case "سلحفاة": {
        [-1, 1].forEach(function (s) {
          ctx.beginPath(); ctx.ellipse(s * r * 0.92, r * 0.55, r * 0.3, r * 0.17, s * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = "#69db7c"; ctx.fill();
        });
        roundBody(b, "#8ce99a", "#2b8a3e", 0.92);
        ctx.strokeStyle = "rgba(43,138,62,.7)"; ctx.lineWidth = Math.max(2, r * 0.06);
        ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.58, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r * 0.58, r * 0.12); ctx.lineTo(r * 0.58, r * 0.12); ctx.stroke();
        shapeEyes(b, expr, seed, 0, -r * 0.42, r * 0.28);
        break;
      }
      case "عقرب": {
        ctx.strokeStyle = "#b07d2b"; ctx.lineWidth = Math.max(3.5, r * 0.13);
        ctx.beginPath();
        ctx.moveTo(r * 0.55, r * 0.35);
        ctx.quadraticCurveTo(r * 1.25, -r * 0.25, r * 0.82, -r * 0.95); ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.78, -r * 1.02, r * 0.17, 0, Math.PI * 2);
        ctx.fillStyle = "#e8b04b"; ctx.fill();
        [-1, 1].forEach(function (s) {
          ctx.beginPath(); ctx.arc(s * r * 0.95, -r * 0.42, r * 0.26, 0, Math.PI * 2);
          ctx.fillStyle = "#e8b04b"; ctx.fill(); ctx.strokeStyle = "#b07d2b"; ctx.lineWidth = 2; ctx.stroke();
        });
        roundBody(b, "#f3c96b", "#b07d2b", 0.86);
        shapeEyes(b, expr, seed, 0, -r * 0.2, r * 0.28);
        break;
      }
      case "سحلية": case "ثعبان": {
        var sc = name === "سحلية" ? ["#a9e34b", "#5c940d"] : ["#69db7c", "#2b8a3e"];
        ctx.strokeStyle = sc[1]; ctx.lineWidth = Math.max(4, r * 0.15);
        ctx.beginPath();
        ctx.moveTo(r * 0.72, r * 0.55);
        ctx.quadraticCurveTo(r * 1.3, r * 0.85, r * 1.05, r * 0.25 + Math.sin(nowSec * 3 + seed) * r * 0.1);
        ctx.stroke();
        if (name === "ثعبان") {
          ctx.strokeStyle = "#e03131"; ctx.lineWidth = Math.max(2, r * 0.05);
          var tongue = (nowSec + seed) % 2.4 < 0.35 ? 1 : 0.25;
          ctx.beginPath(); ctx.moveTo(-r * 0.88, r * 0.18);
          ctx.lineTo(-r * (0.88 + 0.34 * tongue), r * 0.18); ctx.stroke();
        }
        roundBody(b, sc[0], sc[1], 0.9);
        ctx.fillStyle = "rgba(255,255,255,.35)";
        [[-0.35, 0.4], [0.3, 0.5], [0.05, -0.55]].forEach(function (p) {
          ctx.beginPath(); ctx.arc(p[0] * r, p[1] * r, r * 0.13, 0, Math.PI * 2); ctx.fill();
        });
        shapeEyes(b, expr, seed, -r * 0.22, -r * 0.22, r * 0.27);
        break;
      }
      case "صبار صغير": {
        ctx.fillStyle = "#37b24d"; ctx.strokeStyle = "#2b8a3e"; ctx.lineWidth = 2;
        [-1, 1].forEach(function (s) {
          ctx.beginPath();
          ctx.ellipse(s * r * 0.82, -r * 0.12, r * 0.24, r * 0.46, 0, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        });
        roundBody(b, "#51cf66", "#2b8a3e", 1.02);
        ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = Math.max(2, r * 0.05);
        [-0.45, 0, 0.45].forEach(function (off) {
          ctx.beginPath(); ctx.moveTo(off * r, -r * 0.8); ctx.lineTo(off * r, r * 0.8); ctx.stroke();
        });
        ctx.font = Math.round(r * 0.5) + "px serif"; ctx.textAlign = "center";
        ctx.fillText("🌸", 0, -r * 0.98);
        shapeEyes(b, expr, seed, 0, -r * 0.08, r * 0.3);
        break;
      }
      case "جمل": case "خيمة": {
        var humps = name === "جمل" ? [0.05] : [-0.34, 0.36];
        humps.forEach(function (off) {
          ctx.beginPath(); ctx.arc(off * r, -r * 0.78, r * 0.36, Math.PI, 0);
          ctx.fillStyle = "#e8a13a"; ctx.fill();
        });
        roundBody(b, "#ffd8a8", "#d9480f", 0.9);
        ctx.beginPath(); ctx.ellipse(-r * 0.72, r * 0.28, r * 0.34, r * 0.24, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#ffe3c2"; ctx.fill();
        shapeEyes(b, expr, seed, -r * 0.3, -r * 0.3, r * 0.26);
        break;
      }
      case "نخلة": {
        ctx.strokeStyle = "#a9743a"; ctx.lineWidth = Math.max(6, r * 0.3);
        ctx.beginPath(); ctx.moveTo(0, r * 0.95);
        ctx.quadraticCurveTo(r * 0.14, r * 0.2, 0, -r * 0.42); ctx.stroke();
        ctx.strokeStyle = "#2b8a3e"; ctx.lineWidth = Math.max(4, r * 0.15);
        for (var lf = 0; lf < 6; lf++) {
          var la = Math.PI * (0.08 + lf * 0.17);
          var swayL = Math.sin(nowSec * 1.8 + seed + lf) * r * 0.05;
          ctx.beginPath(); ctx.moveTo(0, -r * 0.42);
          ctx.quadraticCurveTo(Math.cos(la) * r * 0.85, -r * 0.42 - Math.sin(la) * r * 0.62,
            Math.cos(la) * r * 1.18 + swayL, -r * 0.42 - Math.sin(la) * r * 0.3);
          ctx.stroke();
        }
        shapeEyes(b, expr, seed, 0, r * 0.28, r * 0.27);
        break;
      }
      case "واحة": {
        ctx.beginPath(); ctx.ellipse(0, r * 0.42, r * 0.98, r * 0.52, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#66d9e8"; ctx.fill();
        ctx.strokeStyle = "#1098ad"; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = Math.round(r * 1.05) + "px serif"; ctx.textAlign = "center";
        ctx.fillText("🌴", -r * 0.42, -r * 0.42);
        shapeEyes(b, expr, seed, r * 0.3, r * 0.3, r * 0.26);
        break;
      }
      case "شمس": case "الشمس": {
        ctx.strokeStyle = "#f08c00"; ctx.lineWidth = Math.max(4, r * 0.13);
        for (var ray = 0; ray < 8; ray++) {
          var ra = ray / 8 * Math.PI * 2 + nowSec * 0.25;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ra) * r * 0.95, Math.sin(ra) * r * 0.95);
          ctx.lineTo(Math.cos(ra) * r * 1.2, Math.sin(ra) * r * 1.2); ctx.stroke();
        }
        roundBody(b, "#ffe066", "#f08c00");
        shapeEyes(b, expr, seed, 0, -r * 0.12, r * 0.3);
        break;
      }
      case "نجمة صغيرة": {
        ctx.beginPath();
        for (var st = 0; st < 10; st++) {
          var sa = -Math.PI / 2 + st * Math.PI / 5;
          var sr = st % 2 === 0 ? r * 1.05 : r * 0.52;
          var sx = Math.cos(sa) * sr, sy = Math.sin(sa) * sr;
          if (st === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        var sg = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
        sg.addColorStop(0, "#fff3bf"); sg.addColorStop(1, "#fab005");
        ctx.fillStyle = sg; ctx.fill();
        ctx.strokeStyle = "#f08c00"; ctx.lineWidth = 2; ctx.stroke();
        shapeEyes(b, expr, seed, 0, -r * 0.05, r * 0.26);
        break;
      }
      case "هلال": {
        ctx.strokeStyle = "rgba(151,117,250,.75)"; ctx.lineWidth = Math.max(4, r * 0.16);
        [-0.3, 0, 0.3].forEach(function (off) {
          ctx.beginPath(); ctx.moveTo(r * 0.45, off * r - r * 0.3);
          ctx.lineTo(r * 1.25, off * r - r * 0.85); ctx.stroke();
        });
        roundBody(b, "#d0bfff", "#7048e8");
        shapeEyes(b, expr, seed, -r * 0.12, -r * 0.1, r * 0.28);
        break;
      }
      case "قمر كامل": {
        ctx.beginPath(); ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
        ctx.fillStyle = "#fff3bf"; ctx.fill();
        ctx.strokeStyle = "#e8b04b"; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(r * 0.48, -r * 0.22, r * 0.8, 0, Math.PI * 2);
        ctx.save(); ctx.globalCompositeOperation = "destination-out";
        ctx.fill(); ctx.restore();
        shapeEyes(b, expr, seed, -r * 0.42, -r * 0.05, r * 0.2);
        break;
      }
      case "كوكب صغير": case "زحل": case "كوكب الأرض": {
        var pc = name === "كوكب الأرض" ? ["#a5d8ff", "#1864ab"] : ["#e5dbff", "#845ef7"];
        roundBody(b, pc[0], pc[1]);
        if (name === "كوكب الأرض") {
          ctx.fillStyle = "#51cf66";
          [[-0.4, -0.3, 0.34], [0.35, 0.25, 0.4], [-0.1, 0.55, 0.26]].forEach(function (p) {
            ctx.beginPath(); ctx.ellipse(p[0] * r, p[1] * r, p[2] * r, p[2] * r * 0.72, 0.4, 0, Math.PI * 2); ctx.fill();
          });
        }
        ctx.beginPath(); ctx.ellipse(0, r * 0.22, r * 1.28, r * 0.34, -0.18, 0, Math.PI * 2);
        ctx.strokeStyle = name === "زحل" ? "#e8a13a" : "#b197fc";
        ctx.lineWidth = Math.max(4, r * 0.14); ctx.stroke();
        shapeEyes(b, expr, seed, 0, -r * 0.22, r * 0.28);
        break;
      }
      case "صاروخ": {
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.12);
        ctx.quadraticCurveTo(r * 0.72, -r * 0.45, r * 0.6, r * 0.62);
        ctx.lineTo(-r * 0.6, r * 0.62);
        ctx.quadraticCurveTo(-r * 0.72, -r * 0.45, 0, -r * 1.12);
        var rg = ctx.createLinearGradient(-r, 0, r, 0);
        rg.addColorStop(0, "#ffffff"); rg.addColorStop(1, "#ffc9c9");
        ctx.fillStyle = rg; ctx.fill();
        ctx.strokeStyle = "#e03131"; ctx.lineWidth = 2; ctx.stroke();
        [-1, 1].forEach(function (s) {
          ctx.beginPath();
          ctx.moveTo(s * r * 0.58, r * 0.25); ctx.lineTo(s * r * 1.02, r * 0.85); ctx.lineTo(s * r * 0.55, r * 0.85);
          ctx.closePath(); ctx.fillStyle = "#fa5252"; ctx.fill();
        });
        var flame = 0.75 + Math.sin(nowSec * 14 + seed) * 0.22;
        ctx.beginPath();
        ctx.moveTo(-r * 0.3, r * 0.68); ctx.lineTo(0, r * (0.68 + 0.5 * flame)); ctx.lineTo(r * 0.3, r * 0.68);
        ctx.closePath(); ctx.fillStyle = "#fd7e14"; ctx.fill();
        shapeEyes(b, expr, seed, 0, -r * 0.28, r * 0.26);
        break;
      }
      case "رائد فضاء": {
        roundBody(b, "#ffffff", "#adb5bd");
        ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * 0.66, r * 0.58, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#ffe3c2"; ctx.fill();
        ctx.strokeStyle = "#868e96"; ctx.lineWidth = Math.max(2.5, r * 0.07); ctx.stroke();
        shapeEyes(b, expr, seed, 0, -r * 0.18, r * 0.27);
        break;
      }
      case "طبق طائر": {
        ctx.beginPath(); ctx.ellipse(0, -r * 0.34, r * 0.55, r * 0.48, 0, Math.PI, 0);
        ctx.fillStyle = "rgba(165,216,255,.85)"; ctx.fill();
        ctx.strokeStyle = "#1098ad"; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, r * 0.28, r * 1.08, r * 0.46, 0, 0, Math.PI * 2);
        var ug = ctx.createLinearGradient(0, -r * 0.2, 0, r * 0.75);
        ug.addColorStop(0, "#c3fae8"); ug.addColorStop(1, "#0ca678");
        ctx.fillStyle = ug; ctx.fill(); ctx.stroke();
        for (var li = -2; li <= 2; li++) {
          var lit = Math.sin(nowSec * 6 + li * 1.6 + seed) > 0;
          ctx.beginPath(); ctx.arc(li * r * 0.38, r * 0.42, r * 0.09, 0, Math.PI * 2);
          ctx.fillStyle = lit ? "#ffe066" : "#fff3bf"; ctx.fill();
        }
        shapeEyes(b, expr, seed, 0, -r * 0.42, r * 0.24);
        break;
      }
      case "مجرة": {
        ctx.save();
        ctx.rotate(nowSec * 0.35 + seed);
        for (var arm = 0; arm < 3; arm++) {
          ctx.save(); ctx.rotate(arm * Math.PI * 2 / 3);
          ctx.beginPath();
          ctx.ellipse(r * 0.5, 0, r * 0.62, r * 0.24, 0.5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(151,117,250,.55)"; ctx.fill();
          ctx.restore();
        }
        ctx.restore();
        roundBody(b, "#d0bfff", "#5f3dc4", 0.72);
        shapeEyes(b, expr, seed, 0, -r * 0.08, r * 0.28);
        break;
      }
      default: {
        ctx.font = Math.round(r * 1.95) + "px serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(f.emoji, 0, r * 0.05);
        if (!f.animal) drawFace(b);
      }
    }
  }
  // each themed shape moves with its own personality (the drawing itself
  // is untouched; life comes from how it moves and reacts)
  function shapePersonality(f, b, seed, expr) {
    var t = nowSec, r = b.r;
    switch (f.name) {
      case "سلطعون": ctx.translate(Math.sin(t * 2.2 + seed) * r * 0.22, -Math.abs(Math.sin(t * 4.4 + seed)) * r * 0.05); ctx.rotate(Math.sin(t * 2.2 + seed) * 0.06); break;
      case "أخطبوط": case "حبار":
        ctx.translate(0, -Math.abs(Math.sin(t * 3.2 + seed)) * r * 0.14);
        ctx.scale(1 + Math.sin(t * 3.2 + seed) * 0.07, 1 - Math.sin(t * 3.2 + seed) * 0.07);
        ctx.transform(1, Math.sin(t * 2.6 + seed) * 0.05, 0, 1, 0, 0); break;
      case "سمكة": case "قرش": case "دولفين":
        ctx.translate(Math.sin(t * 2.8 + seed) * r * 0.12, Math.sin(t * 3.6 + seed) * r * 0.05);
        ctx.rotate(Math.sin(t * 2.8 + seed) * 0.08); break;
      case "حوت":
        ctx.translate(0, Math.sin(t * 1.6 + seed) * r * 0.06);
        if ((t + seed) % 4 < 0.7) {
          ctx.font = Math.round(r * 0.5) + "px serif"; ctx.textAlign = "center";
          ctx.fillText("💦", 0, -r * 1.15 - ((t + seed) % 4) * r * 0.25);
        } break;
      case "جمبري": ctx.rotate(Math.sin(t * 5 + seed) * 0.07); break;
      case "سمكة منتفخة": { var pu = 1 + Math.sin(t * 2.4 + seed) * 0.06; ctx.scale(pu, pu); } break;
      case "سلحفاة": ctx.translate(Math.sin(t * 0.9 + seed) * r * 0.05, 0); break;
      case "صدفة": ctx.rotate(Math.sin(t * 1.4 + seed) * 0.05); break;
      case "عقرب": ctx.rotate(Math.sin(t * 3.8 + seed) * 0.09); break;
      case "سحلية": ctx.translate(Math.sin(t * 4.4 + seed) * r * 0.07, 0); break;
      case "ثعبان": ctx.rotate(Math.sin(t * 3 + seed) * 0.13); ctx.transform(1, 0, Math.sin(t * 3.4 + seed) * 0.08, 1, 0, 0); break;
      case "جمل": case "خيمة":
        ctx.translate(0, Math.abs(Math.sin(t * 2.6 + seed)) * r * 0.05);
        ctx.rotate(Math.sin(t * 2.6 + seed) * 0.06); break;
      case "صبار صغير": ctx.rotate(Math.sin(t * 1.8 + seed) * 0.05); break;
      case "نخلة": ctx.rotate(Math.sin(t * 1.5 + seed) * 0.07); break;
      case "واحة": { var rip = 1 + Math.sin(t * 2 + seed) * 0.03; ctx.scale(rip, 1); } break;
      case "شمس": case "الشمس": { var pu2 = 1 + Math.sin(t * 2.2 + seed) * 0.05; ctx.scale(pu2, pu2); } break;
      case "نجمة صغيرة": { var tw = 1 + Math.sin(t * 4 + seed) * 0.09; ctx.scale(tw, tw); ctx.rotate(Math.sin(t * 2 + seed) * 0.1); } break;
      case "هلال": ctx.translate(Math.sin(t * 6 + seed) * r * 0.05, Math.cos(t * 6 + seed) * r * 0.05); break;
      case "قمر كامل": ctx.rotate(Math.sin(t * 1.2 + seed) * 0.08); break;
      case "كوكب صغير": case "زحل": case "كوكب الأرض": ctx.rotate(Math.sin(t * 0.8 + seed) * 0.07); break;
      case "صاروخ": ctx.translate((Math.random() - 0.5) * r * 0.05, Math.sin(t * 7 + seed) * r * 0.04); break;
      case "رائد فضاء":
        ctx.translate(0, Math.sin(t * 1.7 + seed) * r * 0.1);
        ctx.rotate(Math.sin(t * 1.1 + seed) * 0.12); break;
      case "طبق طائر": ctx.translate(Math.sin(t * 2 + seed) * r * 0.1, Math.sin(t * 3.4 + seed) * r * 0.07); break;
      case "مجرة": ctx.rotate(Math.sin(t * 0.6 + seed) * 0.16); break;
      case "بطريق": ctx.rotate(Math.sin(t * 5.2 + seed) * 0.18); ctx.translate(Math.sin(t * 2.6 + seed) * r * 0.1, -Math.abs(Math.sin(t * 5.2 + seed)) * r * 0.09); break;
      case "أرنب قطبي": case "أرنب": ctx.translate(0, -Math.abs(Math.sin(t * 3.4 + seed)) * r * 0.13); break;
      case "فقمة": ctx.rotate(Math.sin(t * 2.2 + seed) * 0.1); ctx.translate(Math.sin(t * 2.2 + seed) * r * 0.08, 0); break;
      case "بومة": ctx.rotate(Math.sin(t * 1.6 + seed) * 0.14); break;
      case "ثعلب قطبي": case "نمر": ctx.translate(Math.sin(t * 3 + seed) * r * 0.09, -Math.abs(Math.sin(t * 3.8 + seed)) * r * 0.05); break;
      case "رنة": case "حصان": case "حمار وحشي": ctx.translate(0, Math.abs(Math.sin(t * 3.2 + seed)) * r * 0.06); ctx.rotate(Math.sin(t * 3.2 + seed) * 0.05); break;
      case "دب قطبي": case "فرس النهر": case "فيل": ctx.translate(Math.sin(t * 1.4 + seed) * r * 0.05, Math.sin(t * 1.8 + seed) * r * 0.03); break;
      case "رجل التلج": ctx.rotate(Math.sin(t * 1.8 + seed) * 0.07); break;
      case "زلاجة بابا نويل": ctx.translate(Math.sin(t * 2.4 + seed) * r * 0.14, Math.sin(t * 3.2 + seed) * r * 0.07); ctx.rotate(Math.sin(t * 2.4 + seed) * 0.09); break;
      case "بابا نويل": ctx.translate(0, -Math.abs(Math.sin(t * 2.6 + seed)) * r * 0.09); ctx.rotate(Math.sin(t * 2.6 + seed) * 0.07); { var ho = 1 + Math.max(0, Math.sin(t * 2.6 + seed)) * 0.04; ctx.scale(ho, ho); } break;
      case "ندفة تلج": ctx.rotate(t * 0.35 + seed); { var tw2 = 1 + Math.sin(t * 3.6 + seed) * 0.07; ctx.scale(tw2, tw2); } break;
      case "جبل تلج": case "بيت إسكيمو": ctx.rotate(Math.sin(t * 0.9 + seed) * 0.03); break;
      case "بونبوني": ctx.rotate(Math.sin(t * 3 + seed) * 0.2); ctx.translate(0, -Math.abs(Math.sin(t * 3 + seed)) * r * 0.08); break;
      case "مصاصة": ctx.rotate(Math.sin(t * 2.2 + seed) * 0.16); { var lp = 1 + Math.sin(t * 3.4 + seed) * 0.05; ctx.scale(lp, lp); } break;
      case "كب كيك": case "بان كيك": case "كيكة فراولة": case "تورتة": { var sq = Math.sin(t * 3 + seed) * 0.045; ctx.scale(1 + sq, 1 - sq); } break;
      case "آيس كريم": ctx.rotate(Math.sin(t * 2 + seed) * 0.09); break;
      case "كوكيز": case "شوكولاتة": case "كريم كراميل": ctx.rotate(Math.sin(t * 2.3 + seed) * 0.07); break;
      case "تاج الحلويات": { var gl = 1 + Math.sin(t * 2.4 + seed) * 0.055; ctx.scale(gl, gl); ctx.rotate(Math.sin(t * 1.6 + seed) * 0.06); } break;
      case "بيضة": ctx.rotate(Math.sin(t * 2.8 + seed) * 0.11); break;
      case "كتكوت": ctx.translate(0, -Math.abs(Math.sin(t * 5.6 + seed)) * r * 0.14); ctx.rotate(Math.sin(t * 5.6 + seed) * 0.12); break;
      case "بطة": ctx.rotate(Math.sin(t * 5 + seed) * 0.17); ctx.translate(Math.sin(t * 2.5 + seed) * r * 0.08, -Math.abs(Math.sin(t * 5 + seed)) * r * 0.05); break;
      case "خروف": case "ماعز": ctx.translate(0, -Math.abs(Math.sin(t * 2.8 + seed)) * r * 0.07); break;
      case "حمار": ctx.rotate(Math.sin(t * 3.6 + seed) * 0.09); break;
      case "بقرة": ctx.rotate(Math.sin(t * 1.7 + seed) * 0.06); ctx.translate(0, Math.sin(t * 2.1 + seed) * r * 0.03); break;
      case "جرار": ctx.translate((Math.random() - 0.5) * r * 0.04, Math.abs(Math.sin(t * 6 + seed)) * r * 0.03); break;
      case "عباد الشمس": ctx.rotate(Math.sin(t * 1.6 + seed) * 0.1); break;
      case "دودة": ctx.rotate(Math.sin(t * 2.1 + seed) * 0.18); ctx.translate(Math.sin(t * 1.7 + seed) * r * 0.07, Math.sin(t * 2.4 + seed) * r * 0.05); break;
      case "فراشة": ctx.translate(Math.sin(t * 3.4 + seed) * r * 0.16, Math.sin(t * 5 + seed) * r * 0.14); { var fl = 1 + Math.sin(t * 11 + seed) * 0.09; ctx.scale(fl, 1); } ctx.rotate(Math.sin(t * 3.4 + seed) * 0.12); break;
      case "ضفدع": { var hop = Math.pow(Math.abs(Math.sin(t * 2.2 + seed)), 2); ctx.translate(0, -hop * r * 0.24); ctx.scale(1 + hop * 0.05, 1 - hop * 0.05); } break;
      case "قرد": ctx.rotate(Math.sin(t * 3.8 + seed) * 0.2); ctx.translate(Math.sin(t * 3.8 + seed) * r * 0.12, -Math.abs(Math.sin(t * 3.8 + seed)) * r * 0.12); break;
      case "ببغاء": ctx.rotate(Math.sin(t * 3.8 + seed) * 0.11); ctx.translate(0, -Math.abs(Math.sin(t * 3.8 + seed)) * r * 0.06); break;
      case "زرافة": ctx.rotate(Math.sin(t * 1.5 + seed) * 0.07); break;
      case "أسد": { var roar = Math.max(0, Math.sin(t * 1.4 + seed)); ctx.translate(0, -roar * r * 0.05); var rs = 1 + roar * roar * 0.06; ctx.scale(rs, rs); ctx.rotate(Math.sin(t * 1.3 + seed) * 0.05); } break;
    }
    // excitement: a same-shape neighbour nearby, or falling toward one
    var excited = false;
    if (typeof balls !== "undefined" && balls) {
      for (var i = 0; i < balls.length; i++) {
        var o = balls[i];
        if (o === b || o.level !== b.level || o.dead) continue;
        var dx = o.x - b.x, dy = o.y - b.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < (b.r + o.r) * 1.45) { excited = true; break; }
        if (b.vy > 170 && dy > 0 && Math.abs(dx) < b.r * 1.3 && dy < 300) { excited = true; break; }
      }
    }
    if (excited && expr !== "dead") {
      ctx.translate(Math.sin(t * 16 + seed) * r * 0.045, -Math.abs(Math.sin(t * 10 + seed)) * r * 0.07);
      ctx.rotate(Math.sin(t * 13 + seed) * 0.07);
    }
    // giggle hop when touched
    if (b.giggleUntil && t < b.giggleUntil) {
      var gp = 1 - (b.giggleUntil - t) / 0.55;
      ctx.translate(0, -Math.sin(gp * Math.PI) * r * 0.3);
      ctx.rotate(Math.sin(gp * Math.PI * 4) * 0.14);
    }
  }
  // eyelid blink on each animal's OWN eyes, positions tuned per drawing
  var ANIMAL_EYES = {
    "سلطعون": { lid: "#e03131", eyes: [[-0.17, -0.58, 0.1], [0.17, -0.58, 0.1]] },
    "جمبري": { lid: "#f76707", eyes: [[-0.38, -0.28, 0.1]] },
    "سمكة": { lid: "#fab005", eyes: [[-0.46, -0.12, 0.11]] },
    "أخطبوط": { lid: "#e64980", eyes: [[-0.26, 0.02, 0.12], [0.26, 0.02, 0.12]] },
    "سمكة منتفخة": { lid: "#e8a13a", eyes: [[-0.34, -0.18, 0.11], [0.34, -0.18, 0.11]] },
    "حبار": { lid: "#c2255c", eyes: [[-0.3, 0.08, 0.12], [0.3, 0.08, 0.12]] },
    "سلحفاة": { lid: "#2b8a3e", eyes: [[-0.56, -0.36, 0.1]] },
    "قرش": { lid: "#1971c2", eyes: [[-0.52, -0.16, 0.1]] },
    "دولفين": { lid: "#1864ab", eyes: [[-0.46, -0.22, 0.1]] },
    "حوت": { lid: "#0b4f8a", eyes: [[-0.46, 0.02, 0.11]] },
    "عقرب": { lid: "#b07d2b", eyes: [[-0.16, -0.42, 0.09], [0.16, -0.42, 0.09]] },
    "سحلية": { lid: "#5c940d", eyes: [[-0.42, -0.32, 0.1]] },
    "ثعبان": { lid: "#2b8a3e", eyes: [[-0.36, -0.36, 0.11]] },
    "جمل": { lid: "#d9480f", eyes: [[-0.56, -0.46, 0.1]] },
    "جمل بسنامين": { lid: "#d9480f", eyes: [[-0.56, -0.46, 0.1]] },
    "رائد فضاء": { lid: "#ffe3c2", eyes: [[-0.22, -0.12, 0.1], [0.22, -0.12, 0.1]] }
  };
  function animalBlink(f, b, seed, expr) {
    var spec = ANIMAL_EYES[f.name];
    if (!spec) return;
    var cycle = (nowSec + seed * 1.7) % 2.9;
    var closing = 0;
    if (cycle < 0.16) closing = Math.sin(cycle / 0.16 * Math.PI);
    if (expr === "bored") closing = Math.max(closing, 0.75 + Math.sin(nowSec * 1.5 + seed) * 0.2);
    if (expr === "happy" || expr === "hearts") closing = Math.max(closing, 0.55);
    if (closing <= 0.05) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, closing + 0.15);
    ctx.fillStyle = spec.lid;
    spec.eyes.forEach(function (e) {
      ctx.beginPath();
      ctx.ellipse(e[0] * b.r, e[1] * b.r, e[2] * b.r * 1.25, e[2] * b.r * 1.35 * closing, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }
  // animal sprites (Noto Emoji artwork, Apache-2.0) with the animal's OWN
  // eyes shifted/blinked per character, so eyes really move
  var ANIMAL_SPRITES = {"سلطعون": {"base": "assets/sprites/00-base.webp", "left": "assets/sprites/00-left.webp", "right": "assets/sprites/00-right.webp", "up": "assets/sprites/00-up.webp", "blink": "assets/sprites/00-blink.webp", "happy": "assets/sprites/00-happy.webp", "bored": "assets/sprites/00-bored.webp", "fear": "assets/sprites/00-fear.webp", "dead": "assets/sprites/00-dead.webp"}, "جمبري": {"base": "assets/sprites/01-base.webp", "left": "assets/sprites/01-left.webp", "right": "assets/sprites/01-right.webp", "up": "assets/sprites/01-up.webp", "blink": "assets/sprites/01-blink.webp", "happy": "assets/sprites/01-happy.webp", "bored": "assets/sprites/01-bored.webp", "fear": "assets/sprites/01-fear.webp", "dead": "assets/sprites/01-dead.webp"}, "سمكة": {"base": "assets/sprites/02-base.webp", "left": "assets/sprites/02-left.webp", "right": "assets/sprites/02-right.webp", "up": "assets/sprites/02-up.webp", "blink": "assets/sprites/02-blink.webp", "happy": "assets/sprites/02-happy.webp", "bored": "assets/sprites/02-bored.webp", "fear": "assets/sprites/02-fear.webp", "dead": "assets/sprites/02-dead.webp"}, "أخطبوط": {"base": "assets/sprites/03-base.webp", "left": "assets/sprites/03-left.webp", "right": "assets/sprites/03-right.webp", "up": "assets/sprites/03-up.webp", "blink": "assets/sprites/03-blink.webp", "happy": "assets/sprites/03-happy.webp", "bored": "assets/sprites/03-bored.webp", "fear": "assets/sprites/03-fear.webp", "dead": "assets/sprites/03-dead.webp"}, "سمكة منتفخة": {"base": "assets/sprites/04-base.webp", "left": "assets/sprites/04-left.webp", "right": "assets/sprites/04-right.webp", "up": "assets/sprites/04-up.webp", "blink": "assets/sprites/04-blink.webp", "happy": "assets/sprites/04-happy.webp", "bored": "assets/sprites/04-bored.webp", "fear": "assets/sprites/04-fear.webp", "dead": "assets/sprites/04-dead.webp"}, "حبار": {"base": "assets/sprites/05-base.webp", "left": "assets/sprites/05-left.webp", "right": "assets/sprites/05-right.webp", "up": "assets/sprites/05-up.webp", "blink": "assets/sprites/05-blink.webp", "happy": "assets/sprites/05-happy.webp", "bored": "assets/sprites/05-bored.webp", "fear": "assets/sprites/05-fear.webp", "dead": "assets/sprites/05-dead.webp"}, "سلحفاة": {"base": "assets/sprites/06-base.webp", "left": "assets/sprites/06-left.webp", "right": "assets/sprites/06-right.webp", "up": "assets/sprites/06-up.webp", "blink": "assets/sprites/06-blink.webp", "happy": "assets/sprites/06-happy.webp", "bored": "assets/sprites/06-bored.webp", "fear": "assets/sprites/06-fear.webp", "dead": "assets/sprites/06-dead.webp"}, "قرش": {"base": "assets/sprites/07-base.webp", "left": "assets/sprites/07-left.webp", "right": "assets/sprites/07-right.webp", "up": "assets/sprites/07-up.webp", "blink": "assets/sprites/07-blink.webp", "happy": "assets/sprites/07-happy.webp", "bored": "assets/sprites/07-bored.webp", "fear": "assets/sprites/07-fear.webp", "dead": "assets/sprites/07-dead.webp"}, "دولفين": {"base": "assets/sprites/08-base.webp", "left": "assets/sprites/08-left.webp", "right": "assets/sprites/08-right.webp", "up": "assets/sprites/08-up.webp", "blink": "assets/sprites/08-blink.webp", "happy": "assets/sprites/08-happy.webp", "bored": "assets/sprites/08-bored.webp", "fear": "assets/sprites/08-fear.webp", "dead": "assets/sprites/08-dead.webp"}, "حوت": {"base": "assets/sprites/09-base.webp", "left": "assets/sprites/09-left.webp", "right": "assets/sprites/09-right.webp", "up": "assets/sprites/09-up.webp", "blink": "assets/sprites/09-blink.webp", "happy": "assets/sprites/09-happy.webp", "bored": "assets/sprites/09-bored.webp", "fear": "assets/sprites/09-fear.webp", "dead": "assets/sprites/09-dead.webp"}, "عقرب": {"base": "assets/sprites/10-base.webp", "left": "assets/sprites/10-left.webp", "right": "assets/sprites/10-right.webp", "up": "assets/sprites/10-up.webp", "blink": "assets/sprites/10-blink.webp", "happy": "assets/sprites/10-happy.webp", "bored": "assets/sprites/10-bored.webp", "fear": "assets/sprites/10-fear.webp", "dead": "assets/sprites/10-dead.webp"}, "سحلية": {"base": "assets/sprites/11-base.webp", "left": "assets/sprites/11-left.webp", "right": "assets/sprites/11-right.webp", "up": "assets/sprites/11-up.webp", "blink": "assets/sprites/11-blink.webp", "happy": "assets/sprites/11-happy.webp", "bored": "assets/sprites/11-bored.webp", "fear": "assets/sprites/11-fear.webp", "dead": "assets/sprites/11-dead.webp"}, "ثعبان": {"base": "assets/sprites/12-base.webp", "left": "assets/sprites/12-left.webp", "right": "assets/sprites/12-right.webp", "up": "assets/sprites/12-up.webp", "blink": "assets/sprites/12-blink.webp", "happy": "assets/sprites/12-happy.webp", "bored": "assets/sprites/12-bored.webp", "fear": "assets/sprites/12-fear.webp", "dead": "assets/sprites/12-dead.webp"}, "جمل": {"base": "assets/sprites/13-base.webp", "left": "assets/sprites/13-left.webp", "right": "assets/sprites/13-right.webp", "up": "assets/sprites/13-up.webp", "blink": "assets/sprites/13-blink.webp", "happy": "assets/sprites/13-happy.webp", "bored": "assets/sprites/13-bored.webp", "fear": "assets/sprites/13-fear.webp", "dead": "assets/sprites/13-dead.webp"}, "رائد فضاء": {"base": "assets/sprites/14-base.webp", "left": "assets/sprites/14-left.webp", "right": "assets/sprites/14-right.webp", "up": "assets/sprites/14-up.webp", "blink": "assets/sprites/14-blink.webp", "happy": "assets/sprites/14-happy.webp", "bored": "assets/sprites/14-bored.webp", "fear": "assets/sprites/14-fear.webp", "dead": "assets/sprites/14-dead.webp"}, "صدفة": {"base": "assets/sprites/15-base.webp", "left": "assets/sprites/15-left.webp", "right": "assets/sprites/15-right.webp", "up": "assets/sprites/15-up.webp", "blink": "assets/sprites/15-blink.webp", "happy": "assets/sprites/15-happy.webp", "bored": "assets/sprites/15-bored.webp", "fear": "assets/sprites/15-fear.webp", "dead": "assets/sprites/15-dead.webp"}, "صبار صغير": {"base": "assets/sprites/16-base.webp", "left": "assets/sprites/16-left.webp", "right": "assets/sprites/16-right.webp", "up": "assets/sprites/16-up.webp", "blink": "assets/sprites/16-blink.webp", "happy": "assets/sprites/16-happy.webp", "bored": "assets/sprites/16-bored.webp", "fear": "assets/sprites/16-fear.webp", "dead": "assets/sprites/16-dead.webp"}, "نخلة": {"base": "assets/sprites/17-base.webp", "left": "assets/sprites/17-left.webp", "right": "assets/sprites/17-right.webp", "up": "assets/sprites/17-up.webp", "blink": "assets/sprites/17-blink.webp", "happy": "assets/sprites/17-happy.webp", "bored": "assets/sprites/17-bored.webp", "fear": "assets/sprites/17-fear.webp", "dead": "assets/sprites/17-dead.webp"}, "واحة": {"base": "assets/sprites/18-base.webp", "left": "assets/sprites/18-left.webp", "right": "assets/sprites/18-right.webp", "up": "assets/sprites/18-up.webp", "blink": "assets/sprites/18-blink.webp", "happy": "assets/sprites/18-happy.webp", "bored": "assets/sprites/18-bored.webp", "fear": "assets/sprites/18-fear.webp", "dead": "assets/sprites/18-dead.webp"}, "شمس": {"base": "assets/sprites/19-base.webp", "left": "assets/sprites/19-left.webp", "right": "assets/sprites/19-right.webp", "up": "assets/sprites/19-up.webp", "blink": "assets/sprites/19-blink.webp", "happy": "assets/sprites/19-happy.webp", "bored": "assets/sprites/19-bored.webp", "fear": "assets/sprites/19-fear.webp", "dead": "assets/sprites/19-dead.webp"}, "الشمس": {"base": "assets/sprites/20-base.webp", "left": "assets/sprites/20-left.webp", "right": "assets/sprites/20-right.webp", "up": "assets/sprites/20-up.webp", "blink": "assets/sprites/20-blink.webp", "happy": "assets/sprites/20-happy.webp", "bored": "assets/sprites/20-bored.webp", "fear": "assets/sprites/20-fear.webp", "dead": "assets/sprites/20-dead.webp"}, "نجمة صغيرة": {"base": "assets/sprites/21-base.webp", "left": "assets/sprites/21-left.webp", "right": "assets/sprites/21-right.webp", "up": "assets/sprites/21-up.webp", "blink": "assets/sprites/21-blink.webp", "happy": "assets/sprites/21-happy.webp", "bored": "assets/sprites/21-bored.webp", "fear": "assets/sprites/21-fear.webp", "dead": "assets/sprites/21-dead.webp"}, "صاروخ": {"base": "assets/sprites/22-base.webp", "left": "assets/sprites/22-left.webp", "right": "assets/sprites/22-right.webp", "up": "assets/sprites/22-up.webp", "blink": "assets/sprites/22-blink.webp", "happy": "assets/sprites/22-happy.webp", "bored": "assets/sprites/22-bored.webp", "fear": "assets/sprites/22-fear.webp", "dead": "assets/sprites/22-dead.webp"}, "طبق طائر": {"base": "assets/sprites/23-base.webp", "left": "assets/sprites/23-left.webp", "right": "assets/sprites/23-right.webp", "up": "assets/sprites/23-up.webp", "blink": "assets/sprites/23-blink.webp", "happy": "assets/sprites/23-happy.webp", "bored": "assets/sprites/23-bored.webp", "fear": "assets/sprites/23-fear.webp", "dead": "assets/sprites/23-dead.webp"}, "كوكب الأرض": {"base": "assets/sprites/24-base.webp", "left": "assets/sprites/24-left.webp", "right": "assets/sprites/24-right.webp", "up": "assets/sprites/24-up.webp", "blink": "assets/sprites/24-blink.webp", "happy": "assets/sprites/24-happy.webp", "bored": "assets/sprites/24-bored.webp", "fear": "assets/sprites/24-fear.webp", "dead": "assets/sprites/24-dead.webp"}, "زحل": {"base": "assets/sprites/25-base.webp", "left": "assets/sprites/25-left.webp", "right": "assets/sprites/25-right.webp", "up": "assets/sprites/25-up.webp", "blink": "assets/sprites/25-blink.webp", "happy": "assets/sprites/25-happy.webp", "bored": "assets/sprites/25-bored.webp", "fear": "assets/sprites/25-fear.webp", "dead": "assets/sprites/25-dead.webp"}, "مجرة": {"base": "assets/sprites/26-base.webp", "left": "assets/sprites/26-left.webp", "right": "assets/sprites/26-right.webp", "up": "assets/sprites/26-up.webp", "blink": "assets/sprites/26-blink.webp", "happy": "assets/sprites/26-happy.webp", "bored": "assets/sprites/26-bored.webp", "fear": "assets/sprites/26-fear.webp", "dead": "assets/sprites/26-dead.webp"}, "ندفة تلج": {"base": "assets/sprites/27-base.webp", "left": "assets/sprites/27-left.webp", "right": "assets/sprites/27-right.webp", "up": "assets/sprites/27-up.webp", "blink": "assets/sprites/27-blink.webp", "happy": "assets/sprites/27-happy.webp", "bored": "assets/sprites/27-bored.webp", "fear": "assets/sprites/27-fear.webp", "dead": "assets/sprites/27-dead.webp"}, "بطريق": {"base": "assets/sprites/28-base.webp", "left": "assets/sprites/28-left.webp", "right": "assets/sprites/28-right.webp", "up": "assets/sprites/28-up.webp", "blink": "assets/sprites/28-blink.webp", "happy": "assets/sprites/28-happy.webp", "bored": "assets/sprites/28-bored.webp", "fear": "assets/sprites/28-fear.webp", "dead": "assets/sprites/28-dead.webp"}, "فقمة": {"base": "assets/sprites/29-base.webp", "left": "assets/sprites/29-left.webp", "right": "assets/sprites/29-right.webp", "up": "assets/sprites/29-up.webp", "blink": "assets/sprites/29-blink.webp", "happy": "assets/sprites/29-happy.webp", "bored": "assets/sprites/29-bored.webp", "fear": "assets/sprites/29-fear.webp", "dead": "assets/sprites/29-dead.webp"}, "بومة": {"base": "assets/sprites/30-base.webp", "left": "assets/sprites/30-left.webp", "right": "assets/sprites/30-right.webp", "up": "assets/sprites/30-up.webp", "blink": "assets/sprites/30-blink.webp", "happy": "assets/sprites/30-happy.webp", "bored": "assets/sprites/30-bored.webp", "fear": "assets/sprites/30-fear.webp", "dead": "assets/sprites/30-dead.webp"}, "رنة": {"base": "assets/sprites/31-base.webp", "left": "assets/sprites/31-left.webp", "right": "assets/sprites/31-right.webp", "up": "assets/sprites/31-up.webp", "blink": "assets/sprites/31-blink.webp", "happy": "assets/sprites/31-happy.webp", "bored": "assets/sprites/31-bored.webp", "fear": "assets/sprites/31-fear.webp", "dead": "assets/sprites/31-dead.webp"}, "جبل تلج": {"base": "assets/sprites/32-base.webp", "left": "assets/sprites/32-left.webp", "right": "assets/sprites/32-right.webp", "up": "assets/sprites/32-up.webp", "blink": "assets/sprites/32-blink.webp", "happy": "assets/sprites/32-happy.webp", "bored": "assets/sprites/32-bored.webp", "fear": "assets/sprites/32-fear.webp", "dead": "assets/sprites/32-dead.webp"}, "رجل التلج": {"base": "assets/sprites/33-base.webp", "left": "assets/sprites/33-left.webp", "right": "assets/sprites/33-right.webp", "up": "assets/sprites/33-up.webp", "blink": "assets/sprites/33-blink.webp", "happy": "assets/sprites/33-happy.webp", "bored": "assets/sprites/33-bored.webp", "fear": "assets/sprites/33-fear.webp", "dead": "assets/sprites/33-dead.webp"}, "بونبوني": {"base": "assets/sprites/34-base.webp", "left": "assets/sprites/34-left.webp", "right": "assets/sprites/34-right.webp", "up": "assets/sprites/34-up.webp", "blink": "assets/sprites/34-blink.webp", "happy": "assets/sprites/34-happy.webp", "bored": "assets/sprites/34-bored.webp", "fear": "assets/sprites/34-fear.webp", "dead": "assets/sprites/34-dead.webp"}, "مصاصة": {"base": "assets/sprites/35-base.webp", "left": "assets/sprites/35-left.webp", "right": "assets/sprites/35-right.webp", "up": "assets/sprites/35-up.webp", "blink": "assets/sprites/35-blink.webp", "happy": "assets/sprites/35-happy.webp", "bored": "assets/sprites/35-bored.webp", "fear": "assets/sprites/35-fear.webp", "dead": "assets/sprites/35-dead.webp"}, "كب كيك": {"base": "assets/sprites/36-base.webp", "left": "assets/sprites/36-left.webp", "right": "assets/sprites/36-right.webp", "up": "assets/sprites/36-up.webp", "blink": "assets/sprites/36-blink.webp", "happy": "assets/sprites/36-happy.webp", "bored": "assets/sprites/36-bored.webp", "fear": "assets/sprites/36-fear.webp", "dead": "assets/sprites/36-dead.webp"}, "بان كيك": {"base": "assets/sprites/37-base.webp", "left": "assets/sprites/37-left.webp", "right": "assets/sprites/37-right.webp", "up": "assets/sprites/37-up.webp", "blink": "assets/sprites/37-blink.webp", "happy": "assets/sprites/37-happy.webp", "bored": "assets/sprites/37-bored.webp", "fear": "assets/sprites/37-fear.webp", "dead": "assets/sprites/37-dead.webp"}, "آيس كريم": {"base": "assets/sprites/38-base.webp", "left": "assets/sprites/38-left.webp", "right": "assets/sprites/38-right.webp", "up": "assets/sprites/38-up.webp", "blink": "assets/sprites/38-blink.webp", "happy": "assets/sprites/38-happy.webp", "bored": "assets/sprites/38-bored.webp", "fear": "assets/sprites/38-fear.webp", "dead": "assets/sprites/38-dead.webp"}, "كوكيز": {"base": "assets/sprites/39-base.webp", "left": "assets/sprites/39-left.webp", "right": "assets/sprites/39-right.webp", "up": "assets/sprites/39-up.webp", "blink": "assets/sprites/39-blink.webp", "happy": "assets/sprites/39-happy.webp", "bored": "assets/sprites/39-bored.webp", "fear": "assets/sprites/39-fear.webp", "dead": "assets/sprites/39-dead.webp"}, "شوكولاتة": {"base": "assets/sprites/40-base.webp", "left": "assets/sprites/40-left.webp", "right": "assets/sprites/40-right.webp", "up": "assets/sprites/40-up.webp", "blink": "assets/sprites/40-blink.webp", "happy": "assets/sprites/40-happy.webp", "bored": "assets/sprites/40-bored.webp", "fear": "assets/sprites/40-fear.webp", "dead": "assets/sprites/40-dead.webp"}, "تورتة": {"base": "assets/sprites/41-base.webp", "left": "assets/sprites/41-left.webp", "right": "assets/sprites/41-right.webp", "up": "assets/sprites/41-up.webp", "blink": "assets/sprites/41-blink.webp", "happy": "assets/sprites/41-happy.webp", "bored": "assets/sprites/41-bored.webp", "fear": "assets/sprites/41-fear.webp", "dead": "assets/sprites/41-dead.webp"}, "كريم كراميل": {"base": "assets/sprites/42-base.webp", "left": "assets/sprites/42-left.webp", "right": "assets/sprites/42-right.webp", "up": "assets/sprites/42-up.webp", "blink": "assets/sprites/42-blink.webp", "happy": "assets/sprites/42-happy.webp", "bored": "assets/sprites/42-bored.webp", "fear": "assets/sprites/42-fear.webp", "dead": "assets/sprites/42-dead.webp"}, "كيكة فراولة": {"base": "assets/sprites/43-base.webp", "left": "assets/sprites/43-left.webp", "right": "assets/sprites/43-right.webp", "up": "assets/sprites/43-up.webp", "blink": "assets/sprites/43-blink.webp", "happy": "assets/sprites/43-happy.webp", "bored": "assets/sprites/43-bored.webp", "fear": "assets/sprites/43-fear.webp", "dead": "assets/sprites/43-dead.webp"}, "تاج الحلويات": {"base": "assets/sprites/44-base.webp", "left": "assets/sprites/44-left.webp", "right": "assets/sprites/44-right.webp", "up": "assets/sprites/44-up.webp", "blink": "assets/sprites/44-blink.webp", "happy": "assets/sprites/44-happy.webp", "bored": "assets/sprites/44-bored.webp", "fear": "assets/sprites/44-fear.webp", "dead": "assets/sprites/44-dead.webp"}, "بيضة": {"base": "assets/sprites/45-base.webp", "left": "assets/sprites/45-left.webp", "right": "assets/sprites/45-right.webp", "up": "assets/sprites/45-up.webp", "blink": "assets/sprites/45-blink.webp", "happy": "assets/sprites/45-happy.webp", "bored": "assets/sprites/45-bored.webp", "fear": "assets/sprites/45-fear.webp", "dead": "assets/sprites/45-dead.webp"}, "كتكوت": {"base": "assets/sprites/46-base.webp", "left": "assets/sprites/46-left.webp", "right": "assets/sprites/46-right.webp", "up": "assets/sprites/46-up.webp", "blink": "assets/sprites/46-blink.webp", "happy": "assets/sprites/46-happy.webp", "bored": "assets/sprites/46-bored.webp", "fear": "assets/sprites/46-fear.webp", "dead": "assets/sprites/46-dead.webp"}, "بطة": {"base": "assets/sprites/47-base.webp", "left": "assets/sprites/47-left.webp", "right": "assets/sprites/47-right.webp", "up": "assets/sprites/47-up.webp", "blink": "assets/sprites/47-blink.webp", "happy": "assets/sprites/47-happy.webp", "bored": "assets/sprites/47-bored.webp", "fear": "assets/sprites/47-fear.webp", "dead": "assets/sprites/47-dead.webp"}, "أرنب": {"base": "assets/sprites/48-base.webp", "left": "assets/sprites/48-left.webp", "right": "assets/sprites/48-right.webp", "up": "assets/sprites/48-up.webp", "blink": "assets/sprites/48-blink.webp", "happy": "assets/sprites/48-happy.webp", "bored": "assets/sprites/48-bored.webp", "fear": "assets/sprites/48-fear.webp", "dead": "assets/sprites/48-dead.webp"}, "خروف": {"base": "assets/sprites/49-base.webp", "left": "assets/sprites/49-left.webp", "right": "assets/sprites/49-right.webp", "up": "assets/sprites/49-up.webp", "blink": "assets/sprites/49-blink.webp", "happy": "assets/sprites/49-happy.webp", "bored": "assets/sprites/49-bored.webp", "fear": "assets/sprites/49-fear.webp", "dead": "assets/sprites/49-dead.webp"}, "ماعز": {"base": "assets/sprites/50-base.webp", "left": "assets/sprites/50-left.webp", "right": "assets/sprites/50-right.webp", "up": "assets/sprites/50-up.webp", "blink": "assets/sprites/50-blink.webp", "happy": "assets/sprites/50-happy.webp", "bored": "assets/sprites/50-bored.webp", "fear": "assets/sprites/50-fear.webp", "dead": "assets/sprites/50-dead.webp"}, "بقرة": {"base": "assets/sprites/51-base.webp", "left": "assets/sprites/51-left.webp", "right": "assets/sprites/51-right.webp", "up": "assets/sprites/51-up.webp", "blink": "assets/sprites/51-blink.webp", "happy": "assets/sprites/51-happy.webp", "bored": "assets/sprites/51-bored.webp", "fear": "assets/sprites/51-fear.webp", "dead": "assets/sprites/51-dead.webp"}, "حصان": {"base": "assets/sprites/52-base.webp", "left": "assets/sprites/52-left.webp", "right": "assets/sprites/52-right.webp", "up": "assets/sprites/52-up.webp", "blink": "assets/sprites/52-blink.webp", "happy": "assets/sprites/52-happy.webp", "bored": "assets/sprites/52-bored.webp", "fear": "assets/sprites/52-fear.webp", "dead": "assets/sprites/52-dead.webp"}, "جرار": {"base": "assets/sprites/53-base.webp", "left": "assets/sprites/53-left.webp", "right": "assets/sprites/53-right.webp", "up": "assets/sprites/53-up.webp", "blink": "assets/sprites/53-blink.webp", "happy": "assets/sprites/53-happy.webp", "bored": "assets/sprites/53-bored.webp", "fear": "assets/sprites/53-fear.webp", "dead": "assets/sprites/53-dead.webp"}, "عباد الشمس": {"base": "assets/sprites/54-base.webp", "left": "assets/sprites/54-left.webp", "right": "assets/sprites/54-right.webp", "up": "assets/sprites/54-up.webp", "blink": "assets/sprites/54-blink.webp", "happy": "assets/sprites/54-happy.webp", "bored": "assets/sprites/54-bored.webp", "fear": "assets/sprites/54-fear.webp", "dead": "assets/sprites/54-dead.webp"}, "دودة": {"base": "assets/sprites/55-base.webp", "left": "assets/sprites/55-left.webp", "right": "assets/sprites/55-right.webp", "up": "assets/sprites/55-up.webp", "blink": "assets/sprites/55-blink.webp", "happy": "assets/sprites/55-happy.webp", "bored": "assets/sprites/55-bored.webp", "fear": "assets/sprites/55-fear.webp", "dead": "assets/sprites/55-dead.webp"}, "فراشة": {"base": "assets/sprites/56-base.webp", "left": "assets/sprites/56-left.webp", "right": "assets/sprites/56-right.webp", "up": "assets/sprites/56-up.webp", "blink": "assets/sprites/56-blink.webp", "happy": "assets/sprites/56-happy.webp", "bored": "assets/sprites/56-bored.webp", "fear": "assets/sprites/56-fear.webp", "dead": "assets/sprites/56-dead.webp"}, "ضفدع": {"base": "assets/sprites/57-base.webp", "left": "assets/sprites/57-left.webp", "right": "assets/sprites/57-right.webp", "up": "assets/sprites/57-up.webp", "blink": "assets/sprites/57-blink.webp", "happy": "assets/sprites/57-happy.webp", "bored": "assets/sprites/57-bored.webp", "fear": "assets/sprites/57-fear.webp", "dead": "assets/sprites/57-dead.webp"}, "قرد": {"base": "assets/sprites/58-base.webp", "left": "assets/sprites/58-left.webp", "right": "assets/sprites/58-right.webp", "up": "assets/sprites/58-up.webp", "blink": "assets/sprites/58-blink.webp", "happy": "assets/sprites/58-happy.webp", "bored": "assets/sprites/58-bored.webp", "fear": "assets/sprites/58-fear.webp", "dead": "assets/sprites/58-dead.webp"}, "ببغاء": {"base": "assets/sprites/59-base.webp", "left": "assets/sprites/59-left.webp", "right": "assets/sprites/59-right.webp", "up": "assets/sprites/59-up.webp", "blink": "assets/sprites/59-blink.webp", "happy": "assets/sprites/59-happy.webp", "bored": "assets/sprites/59-bored.webp", "fear": "assets/sprites/59-fear.webp", "dead": "assets/sprites/59-dead.webp"}, "حمار وحشي": {"base": "assets/sprites/60-base.webp", "left": "assets/sprites/60-left.webp", "right": "assets/sprites/60-right.webp", "up": "assets/sprites/60-up.webp", "blink": "assets/sprites/60-blink.webp", "happy": "assets/sprites/60-happy.webp", "bored": "assets/sprites/60-bored.webp", "fear": "assets/sprites/60-fear.webp", "dead": "assets/sprites/60-dead.webp"}, "زرافة": {"base": "assets/sprites/61-base.webp", "left": "assets/sprites/61-left.webp", "right": "assets/sprites/61-right.webp", "up": "assets/sprites/61-up.webp", "blink": "assets/sprites/61-blink.webp", "happy": "assets/sprites/61-happy.webp", "bored": "assets/sprites/61-bored.webp", "fear": "assets/sprites/61-fear.webp", "dead": "assets/sprites/61-dead.webp"}, "فرس النهر": {"base": "assets/sprites/62-base.webp", "left": "assets/sprites/62-left.webp", "right": "assets/sprites/62-right.webp", "up": "assets/sprites/62-up.webp", "blink": "assets/sprites/62-blink.webp", "happy": "assets/sprites/62-happy.webp", "bored": "assets/sprites/62-bored.webp", "fear": "assets/sprites/62-fear.webp", "dead": "assets/sprites/62-dead.webp"}, "نمر": {"base": "assets/sprites/63-base.webp", "left": "assets/sprites/63-left.webp", "right": "assets/sprites/63-right.webp", "up": "assets/sprites/63-up.webp", "blink": "assets/sprites/63-blink.webp", "happy": "assets/sprites/63-happy.webp", "bored": "assets/sprites/63-bored.webp", "fear": "assets/sprites/63-fear.webp", "dead": "assets/sprites/63-dead.webp"}, "فيل": {"base": "assets/sprites/64-base.webp", "left": "assets/sprites/64-left.webp", "right": "assets/sprites/64-right.webp", "up": "assets/sprites/64-up.webp", "blink": "assets/sprites/64-blink.webp", "happy": "assets/sprites/64-happy.webp", "bored": "assets/sprites/64-bored.webp", "fear": "assets/sprites/64-fear.webp", "dead": "assets/sprites/64-dead.webp"}, "أسد": {"base": "assets/sprites/65-base.webp", "left": "assets/sprites/65-left.webp", "right": "assets/sprites/65-right.webp", "up": "assets/sprites/65-up.webp", "blink": "assets/sprites/65-blink.webp", "happy": "assets/sprites/65-happy.webp", "bored": "assets/sprites/65-bored.webp", "fear": "assets/sprites/65-fear.webp", "dead": "assets/sprites/65-dead.webp"}, "زلاجة بابا نويل": {"base": "assets/sprites/66-base.webp", "left": "assets/sprites/66-left.webp", "right": "assets/sprites/66-right.webp", "up": "assets/sprites/66-up.webp", "blink": "assets/sprites/66-blink.webp", "happy": "assets/sprites/66-happy.webp", "bored": "assets/sprites/66-bored.webp", "fear": "assets/sprites/66-fear.webp", "dead": "assets/sprites/66-dead.webp"}, "بابا نويل": {"base": "assets/sprites/67-base.webp", "left": "assets/sprites/67-left.webp", "right": "assets/sprites/67-right.webp", "up": "assets/sprites/67-up.webp", "blink": "assets/sprites/67-blink.webp", "happy": "assets/sprites/67-happy.webp", "bored": "assets/sprites/67-bored.webp", "fear": "assets/sprites/67-fear.webp", "dead": "assets/sprites/67-dead.webp"}, "بيت إسكيمو": {"base": "assets/sprites/68-base.webp", "left": "assets/sprites/68-left.webp", "right": "assets/sprites/68-right.webp", "up": "assets/sprites/68-up.webp", "blink": "assets/sprites/68-blink.webp", "happy": "assets/sprites/68-happy.webp", "bored": "assets/sprites/68-bored.webp", "fear": "assets/sprites/68-fear.webp", "dead": "assets/sprites/68-dead.webp"}, "تمرة": {"base": "assets/sprites/69-base.webp", "left": "assets/sprites/69-left.webp", "right": "assets/sprites/69-right.webp", "up": "assets/sprites/69-up.webp", "blink": "assets/sprites/69-blink.webp", "happy": "assets/sprites/69-happy.webp", "bored": "assets/sprites/69-bored.webp", "fear": "assets/sprites/69-fear.webp", "dead": "assets/sprites/69-dead.webp"}, "هرم": {"base": "assets/sprites/70-base.webp", "left": "assets/sprites/70-left.webp", "right": "assets/sprites/70-right.webp", "up": "assets/sprites/70-up.webp", "blink": "assets/sprites/70-blink.webp", "happy": "assets/sprites/70-happy.webp", "bored": "assets/sprites/70-bored.webp", "fear": "assets/sprites/70-fear.webp", "dead": "assets/sprites/70-dead.webp"}, "كوكب صغير": {"base": "assets/sprites/71-base.webp", "left": "assets/sprites/71-left.webp", "right": "assets/sprites/71-right.webp", "up": "assets/sprites/71-up.webp", "blink": "assets/sprites/71-blink.webp", "happy": "assets/sprites/71-happy.webp", "bored": "assets/sprites/71-bored.webp", "fear": "assets/sprites/71-fear.webp", "dead": "assets/sprites/71-dead.webp"}, "كرز": {"base": "assets/sprites/72-base.webp", "left": "assets/sprites/72-left.webp", "right": "assets/sprites/72-right.webp", "up": "assets/sprites/72-up.webp", "blink": "assets/sprites/72-blink.webp", "happy": "assets/sprites/72-happy.webp", "bored": "assets/sprites/72-bored.webp", "fear": "assets/sprites/72-fear.webp", "dead": "assets/sprites/72-dead.webp"}, "فراولة": {"base": "assets/sprites/73-base.webp", "left": "assets/sprites/73-left.webp", "right": "assets/sprites/73-right.webp", "up": "assets/sprites/73-up.webp", "blink": "assets/sprites/73-blink.webp", "happy": "assets/sprites/73-happy.webp", "bored": "assets/sprites/73-bored.webp", "fear": "assets/sprites/73-fear.webp", "dead": "assets/sprites/73-dead.webp"}, "عنب": {"base": "assets/sprites/74-base.webp", "left": "assets/sprites/74-left.webp", "right": "assets/sprites/74-right.webp", "up": "assets/sprites/74-up.webp", "blink": "assets/sprites/74-blink.webp", "happy": "assets/sprites/74-happy.webp", "bored": "assets/sprites/74-bored.webp", "fear": "assets/sprites/74-fear.webp", "dead": "assets/sprites/74-dead.webp"}, "يوسفي": {"base": "assets/sprites/75-base.webp", "left": "assets/sprites/75-left.webp", "right": "assets/sprites/75-right.webp", "up": "assets/sprites/75-up.webp", "blink": "assets/sprites/75-blink.webp", "happy": "assets/sprites/75-happy.webp", "bored": "assets/sprites/75-bored.webp", "fear": "assets/sprites/75-fear.webp", "dead": "assets/sprites/75-dead.webp"}, "كاكا": {"base": "assets/sprites/76-base.webp", "left": "assets/sprites/76-left.webp", "right": "assets/sprites/76-right.webp", "up": "assets/sprites/76-up.webp", "blink": "assets/sprites/76-blink.webp", "happy": "assets/sprites/76-happy.webp", "bored": "assets/sprites/76-bored.webp", "fear": "assets/sprites/76-fear.webp", "dead": "assets/sprites/76-dead.webp"}, "تفاح": {"base": "assets/sprites/77-base.webp", "left": "assets/sprites/77-left.webp", "right": "assets/sprites/77-right.webp", "up": "assets/sprites/77-up.webp", "blink": "assets/sprites/77-blink.webp", "happy": "assets/sprites/77-happy.webp", "bored": "assets/sprites/77-bored.webp", "fear": "assets/sprites/77-fear.webp", "dead": "assets/sprites/77-dead.webp"}, "كمثرى": {"base": "assets/sprites/78-base.webp", "left": "assets/sprites/78-left.webp", "right": "assets/sprites/78-right.webp", "up": "assets/sprites/78-up.webp", "blink": "assets/sprites/78-blink.webp", "happy": "assets/sprites/78-happy.webp", "bored": "assets/sprites/78-bored.webp", "fear": "assets/sprites/78-fear.webp", "dead": "assets/sprites/78-dead.webp"}, "خوخ": {"base": "assets/sprites/79-base.webp", "left": "assets/sprites/79-left.webp", "right": "assets/sprites/79-right.webp", "up": "assets/sprites/79-up.webp", "blink": "assets/sprites/79-blink.webp", "happy": "assets/sprites/79-happy.webp", "bored": "assets/sprites/79-bored.webp", "fear": "assets/sprites/79-fear.webp", "dead": "assets/sprites/79-dead.webp"}, "أناناس": {"base": "assets/sprites/80-base.webp", "left": "assets/sprites/80-left.webp", "right": "assets/sprites/80-right.webp", "up": "assets/sprites/80-up.webp", "blink": "assets/sprites/80-blink.webp", "happy": "assets/sprites/80-happy.webp", "bored": "assets/sprites/80-bored.webp", "fear": "assets/sprites/80-fear.webp", "dead": "assets/sprites/80-dead.webp"}, "شمام": {"base": "assets/sprites/81-base.webp", "left": "assets/sprites/81-left.webp", "right": "assets/sprites/81-right.webp", "up": "assets/sprites/81-up.webp", "blink": "assets/sprites/81-blink.webp", "happy": "assets/sprites/81-happy.webp", "bored": "assets/sprites/81-bored.webp", "fear": "assets/sprites/81-fear.webp", "dead": "assets/sprites/81-dead.webp"}, "بطيخ": {"base": "assets/sprites/82-base.webp", "left": "assets/sprites/82-left.webp", "right": "assets/sprites/82-right.webp", "up": "assets/sprites/82-up.webp", "blink": "assets/sprites/82-blink.webp", "happy": "assets/sprites/82-happy.webp", "bored": "assets/sprites/82-bored.webp", "fear": "assets/sprites/82-fear.webp", "dead": "assets/sprites/82-dead.webp"}, "هلال": {"base": "assets/sprites/83-base.webp", "left": "assets/sprites/83-left.webp", "right": "assets/sprites/83-right.webp", "up": "assets/sprites/83-up.webp", "blink": "assets/sprites/83-blink.webp", "happy": "assets/sprites/83-happy.webp", "bored": "assets/sprites/83-bored.webp", "fear": "assets/sprites/83-fear.webp", "dead": "assets/sprites/83-dead.webp"}, "قمر كامل": {"base": "assets/sprites/84-base.webp", "left": "assets/sprites/84-left.webp", "right": "assets/sprites/84-right.webp", "up": "assets/sprites/84-up.webp", "blink": "assets/sprites/84-blink.webp", "happy": "assets/sprites/84-happy.webp", "bored": "assets/sprites/84-bored.webp", "fear": "assets/sprites/84-fear.webp", "dead": "assets/sprites/84-dead.webp"}, "حمار": {"base": "assets/sprites/85-base.webp", "left": "assets/sprites/85-left.webp", "right": "assets/sprites/85-right.webp", "up": "assets/sprites/85-up.webp", "blink": "assets/sprites/85-blink.webp", "happy": "assets/sprites/85-happy.webp", "bored": "assets/sprites/85-bored.webp", "fear": "assets/sprites/85-fear.webp", "dead": "assets/sprites/85-dead.webp"}, "خيمة": {"base": "assets/sprites/86-base.webp", "left": "assets/sprites/86-left.webp", "right": "assets/sprites/86-right.webp", "up": "assets/sprites/86-up.webp", "blink": "assets/sprites/86-blink.webp", "happy": "assets/sprites/86-happy.webp", "bored": "assets/sprites/86-bored.webp", "fear": "assets/sprites/86-fear.webp", "dead": "assets/sprites/86-dead.webp"}, "دب قطبي": {"base": "assets/sprites/87-base.webp", "left": "assets/sprites/87-left.webp", "right": "assets/sprites/87-right.webp", "up": "assets/sprites/87-up.webp", "blink": "assets/sprites/87-blink.webp", "happy": "assets/sprites/87-happy.webp", "bored": "assets/sprites/87-bored.webp", "fear": "assets/sprites/87-fear.webp", "dead": "assets/sprites/87-dead.webp"}};
