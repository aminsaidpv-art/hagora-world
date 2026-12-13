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
var SPRITE_BOOST = {"سلطعون": 1.16, "جمبري": 1.18, "سمكة": 1.027, "أخطبوط": 1.0, "سمكة منتفخة": 1.028, "حبار": 1.046, "سلحفاة": 1.098, "قرش": 1.145, "دولفين": 1.103, "حوت": 1.08, "عقرب": 1.038, "سحلية": 1.02, "ثعبان": 1.031, "جمل": 1.135, "رائد فضاء": 1.18, "صدفة": 1.18, "صبار صغير": 1.046, "نخلة": 1.085, "واحة": 1.003, "شمس": 1.007, "الشمس": 1.007, "نجمة صغيرة": 1.02, "صاروخ": 1.043, "طبق طائر": 1.18, "كوكب الأرض": 1.025, "زحل": 1.18, "مجرة": 1.09, "ندفة تلج": 1.053, "بطريق": 1.106, "فقمة": 1.053, "بومة": 1.081, "رنة": 1.18, "جبل تلج": 1.135, "رجل التلج": 1.084, "بونبوني": 1.18, "مصاصة": 1.18, "كب كيك": 1.116, "بان كيك": 1.067, "آيس كريم": 1.18, "كوكيز": 1.01, "شوكولاتة": 1.165, "تورتة": 1.013, "كريم كراميل": 1.18, "كيكة فراولة": 1.007, "تاج الحلويات": 1.107, "بيضة": 1.112, "كتكوت": 1.155, "بطة": 1.135, "أرنب": 1.18, "خروف": 1.038, "ماعز": 1.09, "بقرة": 1.073, "حصان": 1.18, "جرار": 1.035, "عباد الشمس": 1.103, "دودة": 1.18, "فراشة": 1.081, "ضفدع": 1.053, "قرد": 1.106, "ببغاء": 1.18, "حمار وحشي": 1.18, "زرافة": 1.18, "فرس النهر": 1.155, "نمر": 1.135, "فيل": 1.065, "أسد": 1.075, "زلاجة بابا نويل": 1.135, "بابا نويل": 1.18, "بيت إسكيمو": 1.18, "تمرة": 1.18, "هرم": 1.103, "كوكب صغير": 1.003, "كرز": 1.035, "فراولة": 1.107, "عنب": 1.09, "يوسفي": 1.0, "كاكا": 1.003, "تفاح": 1.013, "كمثرى": 1.121, "خوخ": 1.038, "أناناس": 1.18, "شمام": 1.069, "بطيخ": 1.027, "هلال": 1.057, "قمر كامل": 1.035, "حمار": 1.135, "خيمة": 1.075, "دب قطبي": 1.16};
function spriteBoost(nm) { return (typeof SPRITE_BOOST !== "undefined" && SPRITE_BOOST[nm]) || 1; }
function chainSprites(names) {
  var arrow = (typeof LANG !== "undefined" && LANG === "en") ? "\u2192" : "\u2190";
  return names.map(function (nm, i) {
    var g = (0.62 + i * 0.038).toFixed(3);
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[nm])
      return '<img class="chain-sprite" src="' + ANIMAL_SPRITES[nm].base +
        '" alt="" style="--s:' + spriteBoost(nm) + ';--g:' + g + '">';
    return nm;
  }).join(arrow);
}
  var spriteImgs = {};
  function spriteImg(name, v) {
    if (!spriteImgs[name]) spriteImgs[name] = {};
    if (!spriteImgs[name][v]) {
      var img = new Image();
      img.src = ANIMAL_SPRITES[name][v];
      spriteImgs[name][v] = img;
      // preload other expressions only once a non-base variant is used
      // (gameplay), not for the base-art preload of all 88 shapes
      if (v !== "base") Object.keys(ANIMAL_SPRITES[name]).forEach(function (ov) {
        if (!spriteImgs[name][ov]) {
          var o = new Image(); o.src = ANIMAL_SPRITES[name][ov];
          spriteImgs[name][ov] = o;
        }
      });
    }
    return spriteImgs[name][v];
  }
  // preload base art for every shape (album/evolution/start screens)
  Object.keys(ANIMAL_SPRITES).forEach(function (name) { spriteImg(name, "base"); });
  function animalSprite(f, b, seed, expr) {
    var set = ANIMAL_SPRITES[f.name];
    if (!set) return null;
    var v = "base";
    var blinkCycle = (nowSec + seed * 2.7) % 4.3;
    if (expr === "dead") v = set["dead"] ? "dead" : "fear";
    else if (expr === "happy" || expr === "hearts") v = "happy";
    else if (expr === "bored") v = set["bored"] ? "bored" : "blink";
    else if (blinkCycle < 0.13) v = "blink";
    else if (expr === "fear") v = set["fear"] ? "fear" : "up";
    else {
      var look = Math.floor((nowSec + seed * 2.3) / 1.6) % 4;
      v = ["base", "left", "base", "right"][look];
      if (b.vy > 220) v = "up";
    }
    var img = spriteImg(f.name, v);
    return img && img.complete && img.naturalWidth ? img : null;
  }
  function drawFruit(b) {
    var set = currentSet();
    var f = set ? set[b.level] : FRUITS[b.level];
    var squash = 1 + (b.pop || 0) * 0.18;
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.angle) ctx.rotate(b.angle);
    ctx.scale(squash, 2 - squash > 0 ? 1 / squash : 1);
    // arms appear only while falling, not all the time
    if (!set && !b.isPreview && b.vy > 150 && !b.dead) drawArms(b, f);
    if (set) {
      // the drawing itself, round and full-size: no circle around it.
      // Animals keep their own features and animate as a whole per mood;
      // non-animal shapes get the animated face.
      var expr = expressionOf(b);
      var seed = ((b.id || 0) * 1.37) % 6.28;
      if (expr !== "dead") shapePersonality(f, b, seed, expr);
      if (f.animal) {
        // lively whole-body animation so the animal's own features move:
        // sway + bob + squash-stretch, stronger per mood
        var sway = Math.sin(nowSec * 2.6 + seed) * 0.07;
        var bob = Math.sin(nowSec * 3.4 + seed) * b.r * 0.045;
        var squashA = Math.sin(nowSec * 4.2 + seed) * 0.055;
        if (expr === "fear") {
          ctx.translate((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5);
          sway *= 2.2;
        }
        if (expr === "happy") {
          bob = -Math.abs(Math.sin(nowSec * 9 + seed)) * b.r * 0.22;
          squashA = Math.sin(nowSec * 9 + seed) * 0.12;
          sway = Math.sin(nowSec * 9 + seed) * 0.1;
        }
        if (expr === "hearts") { bob = Math.sin(nowSec * 5 + seed) * b.r * 0.08; sway *= 1.8; }
        if (expr === "bored") { sway = Math.sin(nowSec * 1.2 + seed) * 0.12; bob *= 0.4; squashA *= 0.5; }
        if (expr === "lonely") sway = Math.sin(nowSec * 4.5 + seed) * 0.16;
        if (expr === "dead") { sway = 0; bob = 0; squashA = 0; }
        ctx.translate(0, bob);
        ctx.rotate(sway);
        // periodic blink: a quick vertical squash so the face itself moves
        var blinkCycle = (nowSec + seed * 1.7) % 3.1;
        var blink = blinkCycle < 0.13 ? Math.sin(blinkCycle / 0.13 * Math.PI) * 0.16 : 0;
        ctx.scale(1 + squashA + blink * 0.4, 1 - squashA - blink);
      }
      // soft ground shadow for depth
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = "#3a2a1a";
      ctx.beginPath();
      ctx.ellipse(b.r * 0.08, b.r * 0.92, b.r * 0.78, b.r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      var spr = animalSprite(f, b, seed, expr);
      var drewSprite = false;
      if (spr) {
        var ss = b.r * 2.08 * (f.scale || 1);
        ctx.drawImage(spr, -ss / 2, -ss / 2, ss, ss);
        drewSprite = true;
      } else if (f.custom === "date") {
        // a real date: brown oval with wrinkle lines and a little stem
        var dg = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.4, b.r * 0.15, 0, 0, b.r);
        dg.addColorStop(0, "#c47b3a"); dg.addColorStop(0.55, "#8a4b1f"); dg.addColorStop(1, "#5e2f10");
        ctx.beginPath(); ctx.ellipse(0, 0, b.r * 0.82, b.r * 0.98, 0, 0, Math.PI * 2);
        ctx.fillStyle = dg; ctx.fill();
        ctx.strokeStyle = "rgba(62,32,10,.65)"; ctx.lineWidth = Math.max(1.4, b.r * 0.06);
        for (var wl = -2; wl <= 2; wl++) {
          ctx.beginPath();
          ctx.moveTo(wl * b.r * 0.3, -b.r * 0.72);
          ctx.quadraticCurveTo(wl * b.r * 0.38, 0, wl * b.r * 0.3, b.r * 0.72);
          ctx.stroke();
        }
        ctx.strokeStyle = "#7a4a21"; ctx.lineWidth = Math.max(2, b.r * 0.09);
        ctx.beginPath(); ctx.moveTo(0, -b.r * 0.95); ctx.lineTo(b.r * 0.16, -b.r * 1.12); ctx.stroke();
      } else if (f.custom === "pyramid") {
        // a sandy pyramid: two shaded faces with stone courses
        var pw = b.r * 1.02, ph = b.r * 0.95;
        ctx.beginPath();
        ctx.moveTo(0, -ph); ctx.lineTo(-pw, ph); ctx.lineTo(0, ph); ctx.closePath();
        ctx.fillStyle = "#e8c07a"; ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -ph); ctx.lineTo(pw, ph); ctx.lineTo(0, ph); ctx.closePath();
        ctx.fillStyle = "#c9974f"; ctx.fill();
        ctx.strokeStyle = "rgba(122,84,32,.55)";
        ctx.lineWidth = Math.max(1.2, b.r * 0.045);
        for (var row = 1; row <= 4; row++) {
          var ry = -ph + (2 * ph) * row / 5;
          var half = pw * row / 5;
          ctx.beginPath(); ctx.moveTo(-half, ry); ctx.lineTo(half, ry); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(0, -ph); ctx.lineTo(0, ph); ctx.stroke();
      } else if (f.custom === "planet") {
        // a cute little planet: violet sphere, soft spots, thin ring
        ctx.save();
        ctx.rotate(-0.32);
        ctx.beginPath(); ctx.ellipse(0, b.r * 0.18, b.r * 1.18, b.r * 0.34, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(209,196,255,.85)"; ctx.lineWidth = Math.max(3, b.r * 0.13); ctx.stroke();
        ctx.restore();
        var pg = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.15, 0, 0, b.r);
        pg.addColorStop(0, "#f3e8ff"); pg.addColorStop(0.45, "#b197fc"); pg.addColorStop(1, "#7048e8");
        ctx.beginPath(); ctx.arc(0, 0, b.r * 0.92, 0, Math.PI * 2);
        ctx.fillStyle = pg; ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.35)";
        [[-0.42, 0.32, 0.2], [0.38, -0.42, 0.16], [0.52, 0.42, 0.13]].forEach(function (p) {
          ctx.beginPath(); ctx.ellipse(p[0] * b.r, p[1] * b.r, p[2] * b.r, p[2] * b.r * 0.7, 0.4, 0, Math.PI * 2); ctx.fill();
        });
        ctx.save();
        ctx.rotate(-0.32);
        ctx.beginPath(); ctx.ellipse(0, b.r * 0.18, b.r * 1.18, b.r * 0.34, 0, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.strokeStyle = "#d0bfff"; ctx.lineWidth = Math.max(3, b.r * 0.13); ctx.stroke();
        ctx.restore();
      } else {
        ctx.font = Math.round(b.r * 1.95) + "px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(f.emoji, 0, b.r * 0.05);
      }
      // glossy highlight so the shape reads round and alive, not flat
      // (fallback art only: over a sprite it would draw a visible disc)
      if (!drewSprite) {
      ctx.save();
      var gloss = ctx.createRadialGradient(-b.r * 0.38, -b.r * 0.45, 2, -b.r * 0.38, -b.r * 0.45, b.r * 0.85);
      gloss.addColorStop(0, "rgba(255,255,255,.5)");
      gloss.addColorStop(0.55, "rgba(255,255,255,.12)");
      gloss.addColorStop(1, "rgba(255,255,255,0)");
      ctx.beginPath();
      ctx.arc(0, 0, b.r * 0.96, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = gloss;
      ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);
      var shade = ctx.createLinearGradient(0, b.r * 0.25, 0, b.r);
      shade.addColorStop(0, "rgba(0,0,0,0)");
      shade.addColorStop(1, "rgba(0,0,0,.16)");
      ctx.fillStyle = shade;
      ctx.fillRect(-b.r, -b.r, b.r * 2, b.r * 2);
      ctx.restore();
      }
      if (f.animal) {
        if (expr === "hearts") {
          ctx.fillStyle = "#ff5d8f";
          drawHeart(-b.r * 0.75, -b.r * 0.85 + Math.sin(nowSec * 4 + seed) * 3, b.r * 0.16);
          drawHeart(b.r * 0.78, -b.r * 0.7 + Math.cos(nowSec * 4 + seed) * 3, b.r * 0.13);
        }
        if (expr === "happy") {
          ctx.font = Math.round(b.r * 0.42) + "px serif";
          ctx.textAlign = "center";
          ctx.fillText("✨", -b.r * 0.8, -b.r * 0.75 + Math.sin(nowSec * 6 + seed) * 3);
          ctx.fillText("✨", b.r * 0.82, -b.r * 0.55 + Math.cos(nowSec * 6 + seed) * 3);
        }
        if (expr === "fear") {
          ctx.font = Math.round(b.r * 0.4) + "px serif";
          ctx.textAlign = "center";
          ctx.fillText("💦", b.r * 0.85, -b.r * 0.7 + Math.abs(Math.sin(nowSec * 7 + seed)) * 5);
        }
        if (expr === "bored") {
          ctx.fillStyle = "rgba(90,90,160,.85)";
          ctx.font = "bold " + Math.round(b.r * 0.5) + "px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Z", b.r * 0.72, -b.r * 0.78 + Math.sin(nowSec * 2 + seed) * 3);
        }
      } else if (!f.animal && !drewSprite) {
        drawFace(b);
      }
      ctx.restore();
      return;
    }
    // fruit sprite 3d: same generated style, size fills the ball
    var fspr = animalSprite(f, b, ((b.id || 0) * 1.37) % 6.28, expressionOf(b));
    if (fspr) {
      var fss = b.r * 2.08;
      ctx.drawImage(fspr, -fss / 2, -fss / 2, fss, fss);
      ctx.restore();
      return;
    }
    var grad = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.15, 0, 0, b.r);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.25, f.color);
    grad.addColorStop(1, f.dark);
    ctx.beginPath();
    ctx.arc(0, 0, b.r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = f.dark;
    ctx.stroke();
    // watermelon stripes / pineapple crosshatch
    if (b.level === MAX_LEVEL || b.level === 8) {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = b.level === MAX_LEVEL ? "rgba(27,94,32,.55)" : "rgba(184,115,0,.45)";
      ctx.lineWidth = Math.max(3, b.r * 0.09);
      for (var s = -2; s <= 2; s++) {
        ctx.beginPath();
        ctx.moveTo(s * b.r * 0.42, -b.r);
        ctx.quadraticCurveTo(s * b.r * 0.62, 0, s * b.r * 0.42, b.r);
        ctx.stroke();
      }
      ctx.restore();
    }
    // stem + leaf
    if (b.level !== 2) {
      ctx.strokeStyle = "#7a4a21";
      ctx.lineWidth = Math.max(2, b.r * 0.07);
      ctx.beginPath();
      ctx.moveTo(0, -b.r + 2);
      ctx.quadraticCurveTo(2, -b.r - b.r * 0.18, b.r * 0.18, -b.r - b.r * 0.24);
      ctx.stroke();
      ctx.fillStyle = "#37b24d";
      ctx.beginPath();
      ctx.ellipse(b.r * 0.3, -b.r - b.r * 0.16, b.r * 0.22, b.r * 0.11, -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawFace(b);
    ctx.restore();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!lastTime) lastTime = now;
    var dt = Math.min((now - lastTime) / 1000, 0.033);
    lastTime = now;
    var gameDt = (playing && paused) ? 0 : dt;
    nowSec += gameDt;
    // native app bridge (APK) feeds tilt directly, bypassing browser sensors
    if (typeof window.__nativeTilt === "number") tiltTarget = window.__nativeTilt;
    var effectiveTilt = settings.tilt ? tiltTarget * settings.tiltSens : 0;
    TILT_X += (effectiveTilt - TILT_X) * Math.min(1, dt * 5); // smooth the nudge
    if (cooldown > 0) cooldown -= gameDt;
    updateMusicTension(dt);

    if (playing && !paused && !over) {
      if (nowSec - (frame.lastSave || 0) > 2) { frame.lastSave = nowSec; saveRun(); }
      var sub = 3;
      for (var s = 0; s < sub; s++) {
        var events = [];
        var merges = stepPhysics(balls, dt / sub, events);
        events.forEach(function (ev) {
          if (ev.type === "land" && nowSec - (frame.lastLand || 0) > 0.09) {
            frame.lastLand = nowSec;
            landSound(ev.level, ev.strength);
          }
        });
        merges.forEach(function (m) {
          // COMBO: merges chained within 1.4s of each other
          combo = (nowSec - lastMergeAt < 1.4) ? combo + 1 : 1;
          lastMergeAt = nowSec;
          if (combo > stats.bestCombo) { stats.bestCombo = combo; saveStats(); }
          if (combo === 6 || m.level === 9) earnTool();
          if (m.level === MAX_LEVEL && !m.popped) { stats.watermelons++; saveStats(); }
          if (dailyMode && !over && m.level >= dailyGoalLevel) scheduleDailyEnd(true, 350);
          if (m.level === 7) { stats.peachCount++; }
          stats.fruitCounts[m.level] = (stats.fruitCounts[m.level] || 0) + 1;
          var am = albumFor(currentTheme).made; am[m.level] = (am[m.level] || 0) + 1;
          if (m.level > (stats.stageMax[currentTheme] || 0)) stats.stageMax[currentTheme] = m.level;
          var bonus = combo > 1 ? (combo - 1) * 5 : 0;
          score += m.points + bonus;
          if (score > stats.bestScoreRun) stats.bestScoreRun = score;
          saveStats();
          checkMissions();
          if (combo >= 2) {
            comboBanner = { text: t("combo")(combo), bonus: bonus, until: nowSec + 1.4, born: nowSec };
            comboSound(combo);
          }
          if (m.popped) watermelonPopSound(); else { mergeSound(m.level); bigShapeSound(m.level); }
          if (m.level === MAX_LEVEL && !m.popped) {
            comboBanner = { text: t("reachedBiggest"), bonus: 0, until: nowSec + 2.2, born: nowSec };
            yaaySound(); vibrate(120);
            for (var bp = 0; bp < 60; bp++) {
              var bang = Math.random() * Math.PI * 2, bsp = 110 + Math.random() * 300;
              particles.push({ x: m.x, y: m.y, vx: Math.cos(bang) * bsp, vy: Math.sin(bang) * bsp - 170, life: 1.4, color: ["#ffd43b", "#ff5d8f", "#4dabf7", "#51cf66"][bp % 4] });
            }
          }
          if (m.level > maxLevelReached) { maxLevelReached = m.level; renderEvolution(); }
          if (m.popped || combo >= 3) vibrate(70);
          else if (m.level >= 5) vibrate(30);
          // YAAY moments: big combo, big fruit, score milestone
          if (combo >= 3 || m.level >= 7 || score >= nextMilestone) {
            if (score >= nextMilestone) nextMilestone += 300;
            comboBanner = { text: "Yaaay! 🎉", bonus: bonus, until: nowSec + 1.6, born: nowSec };
            yaaySound();
            for (var cp = 0; cp < 36; cp++) {
              var cang = Math.random() * Math.PI * 2, csp = 90 + Math.random() * 240;
              particles.push({ x: m.x, y: m.y, vx: Math.cos(cang) * csp, vy: Math.sin(cang) * csp - 140, life: 1.1, color: FRUITS[Math.floor(Math.random() * 11)].color });
            }
          }
          // expressions: big new fruit is happy; neighbours in the busy
          // area get heart eyes and count as "touched" (not lonely)
          balls.forEach(function (b) {
            var dist = Math.hypot(b.x - m.x, b.y - m.y);
            if (dist < 190) {
              b.lastTouched = nowSec;
              if (dist > 4) b.heartsUntil = nowSec + 2;
            }
            if (!m.popped && b.level === m.level && dist < 4 && m.level >= 4) {
              b.happyUntil = nowSec + 2.5;
              b.heartsUntil = 0;
            }
          });
          popups.push({ x: m.x, y: m.y - 10, text: "+" + m.points, life: 1 });
          for (var p = 0; p < 14; p++) {
            var ang = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 160;
            particles.push({ x: m.x, y: m.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60, life: 0.7, color: FRUITS[m.level].color });
          }
        });
      }
      if (score > best) { best = score; storeSet("suika-best", String(best)); }
      updateBar();
      // danger line check (grace decay instead of instant reset, so a
      // jittering pile above the line still ends the game)
      var danger = isDanger(balls);
      dangerTimer = danger
        ? dangerTimer + dt
        : Math.max(0, dangerTimer - dt * 2);
      if (danger && nowSec - (frame.lastBeep || 0) > 0.45) {
        frame.lastBeep = nowSec;
        dangerBeep();
      }
      // ambient expression sounds, throttled so they stay cute not noisy
      if (nowSec - (frame.lastAmbient || 0) > 4) {
        var lonely = balls.some(function (b) { return expressionOf(b) === "lonely"; });
        var bored = balls.some(function (b) { return expressionOf(b) === "bored"; });
        if (lonely) { frame.lastAmbient = nowSec; winkSound(); }
        else if (bored) { frame.lastAmbient = nowSec; yawnSound(); }
      }
      if (dangerTimer > 1.5 && dailyMode) {
        endChallenge(false);
      } else if (dangerTimer > 1.5) {
        over = true;
        stats.games++;
        if (score > stats.bestScoreRun) stats.bestScoreRun = score;
        saveStats();
        checkMissions();
        recordHistory();
        clearRun();
        // the fruit that crossed the line dies: X eyes + tongue out
        balls.forEach(function (b) {
          if ((b.y - b.r) < LINE_Y) b.dead = true;
        });
        gameOverSound();
        vibrate([120, 60, 120]);
        document.querySelector("#overlay .big").textContent = t("gameOver");
        document.getElementById("again").textContent = t("playAgain");
        document.getElementById("new-record").classList.toggle(
          "hidden", !(score > bestAtRunStart && score > 0));
        document.getElementById("overlay-text").textContent =
          t("overText")(score, best, setItem(maxLevelReached).emoji, shapeName(setItem(maxLevelReached).name));
        overlay.classList.add("show");
        applyMusic();
      }
    }

    // draw
    ctx.clearRect(0, 0, W, H);
    drawThemeBackground();
    ctx.strokeStyle = dangerTimer > 0 ? "#e03131" : "rgba(224,49,49,.45)";
    ctx.lineWidth = dangerTimer > 0 ? 3 : 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.moveTo(6, LINE_Y); ctx.lineTo(W - 6, LINE_Y); ctx.stroke();
    ctx.setLineDash([]);

    if (playing && !over && cooldown <= 0) {
      var r = FRUITS[current].r;
      var x = Math.max(r, Math.min(W - r, aimX));
      ctx.strokeStyle = "rgba(138,90,43,.4)";
      ctx.setLineDash([4, 7]);
      ctx.beginPath(); ctx.moveTo(x, 58 + r); ctx.lineTo(x, H - 6); ctx.stroke();
      ctx.setLineDash([]);
      drawFruit({ level: current, x: x, y: 58, r: r, pop: 0, isPreview: true, id: 0 });
    }

    balls.forEach(drawFruit);

    // danger warning: pulsing red vignette + countdown
    if (playing && !over && dangerTimer > 0.05) {
      var pulse = 0.35 + 0.3 * Math.sin(nowSec * 10);
      var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.72);
      vg.addColorStop(0, "rgba(224,49,49,0)");
      vg.addColorStop(1, "rgba(224,49,49," + pulse + ")");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#e03131";
      ctx.font = "900 54px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText(String(Math.max(1, Math.ceil(1.5 - dangerTimer))), W / 2, 92);
    }
    // tool aiming hint
    if (toolMode && playing && !over) {
      ctx.fillStyle = "rgba(91,58,30,.92)";
      ctx.font = "800 21px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText(toolMode === "hammer" ? t("hammerHint") : t("bombHint"), W / 2, 92);
    }

    // tilt indicator: little arrow showing the nudge direction/strength
    if (Math.abs(TILT_X) > 25) {
      var dir = TILT_X > 0 ? 1 : -1;
      var strength = Math.min(Math.abs(TILT_X) / 300, 1);
      ctx.save();
      ctx.translate(W / 2, H - 22);
      ctx.globalAlpha = 0.35 + strength * 0.5;
      ctx.fillStyle = "#8a5a2b";
      ctx.font = "900 " + (18 + strength * 14) + "px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText(dir > 0 ? "➜" : "⬅", dir * strength * 46, 6);
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    particles = particles.filter(function (p) { return p.life > 0; });
    particles.forEach(function (p) {
      p.life -= gameDt; p.x += p.vx * gameDt; p.y += p.vy * gameDt; p.vy += 500 * gameDt;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.color;
      if (p.heart) drawHeart(p.x, p.y, 7);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    });
    // falling styles per colour: 0 = arms up, 1 = spins, 2 = blows kisses
    balls.forEach(function (b) {
      var style = b.level % 3;
      if (style === 1 && b.vy > 150 && !b.dead) b.angle += gameDt * 7;
      else if (b.angle) {
        var target = Math.round(b.angle / (Math.PI * 2)) * Math.PI * 2;
        b.angle += (target - b.angle) * Math.min(1, gameDt * 6);
      }
      if (style === 2 && b.vy > 170 && !b.dead && Math.random() < gameDt * 5) {
        particles.push({ x: b.x + b.r * 0.3, y: b.y + b.r * 0.25, vx: 26, vy: -46, life: 0.9, color: "#ff5d8f", heart: true });
      }
    });

    // combo / yaay banner
    if (comboBanner && nowSec < comboBanner.until) {
      var age = nowSec - comboBanner.born;
      var scale = age < 0.18 ? 0.5 + (age / 0.18) * 0.7 : 1.2 - Math.min((age - 0.18) * 0.35, 0.2);
      ctx.save();
      ctx.translate(W / 2, 190);
      ctx.scale(scale, scale);
      ctx.globalAlpha = Math.min(1, (comboBanner.until - nowSec) / 0.35);
      ctx.font = "900 40px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#8a5a2b";
      ctx.strokeText(comboBanner.text, 0, 0);
      ctx.fillStyle = "#ffd43b";
      ctx.fillText(comboBanner.text, 0, 0);
      if (comboBanner.bonus > 0) {
        ctx.font = "800 20px Tahoma, Arial";
        ctx.fillStyle = "#fff";
        ctx.strokeText("+" + fmtNum(comboBanner.bonus) + " " + t("bonus"), 0, 32);
        ctx.fillText("+" + fmtNum(comboBanner.bonus) + " " + t("bonus"), 0, 32);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    popups = popups.filter(function (p) { return p.life > 0; });
    popups.forEach(function (p) {
      p.life -= gameDt; p.y -= 42 * gameDt;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = "#8a5a2b";
      ctx.font = "800 20px Tahoma, Arial";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
    });
  }
