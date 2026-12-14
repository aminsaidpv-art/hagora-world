var SPRITE_BOOST = {"سلطعون": 1.16, "جمبري": 1.18, "سمكة": 1.027, "أخطبوط": 1.0, "سمكة منتفخة": 1.028, "حبار": 1.046, "سلحفاة": 1.098, "قرش": 1.145, "دولفين": 1.103, "حوت": 1.08, "عقرب": 1.038, "سحلية": 1.02, "ثعبان": 1.031, "جمل": 1.135, "رائد فضاء": 1.18, "صدفة": 1.18, "صبار صغير": 1.046, "نخلة": 1.085, "واحة": 1.003, "شمس": 1.007, "الشمس": 1.007, "نجمة صغيرة": 1.02, "صاروخ": 1.043, "طبق طائر": 1.18, "كوكب الأرض": 1.025, "زحل": 1.18, "مجرة": 1.09, "ندفة تلج": 1.053, "بطريق": 1.106, "فقمة": 1.053, "بومة": 1.081, "رنة": 1.18, "جبل تلج": 1.135, "رجل التلج": 1.084, "بونبوني": 1.18, "مصاصة": 1.18, "كب كيك": 1.116, "بان كيك": 1.067, "آيس كريم": 1.18, "كوكيز": 1.01, "شوكولاتة": 1.165, "تورتة": 1.013, "كريم كراميل": 1.18, "كيكة فراولة": 1.007, "تاج الحلويات": 1.107, "بيضة": 1.112, "كتكوت": 1.155, "بطة": 1.135, "أرنب": 1.18, "خروف": 1.038, "ماعز": 1.09, "بقرة": 1.073, "حصان": 1.18, "جرار": 1.035, "عباد الشمس": 1.103, "دودة": 1.18, "فراشة": 1.081, "ضفدع": 1.053, "قرد": 1.106, "ببغاء": 1.18, "حمار وحشي": 1.18, "زرافة": 1.18, "فرس النهر": 1.155, "نمر": 1.135, "فيل": 1.065, "أسد": 1.075, "زلاجة بابا نويل": 1.135, "بابا نويل": 1.18, "بيت إسكيمو": 1.18, "تمرة": 1.18, "هرم": 1.103, "كوكب صغير": 1.003, "كرز": 1.035, "فراولة": 1.107, "عنب": 1.09, "يوسفي": 1.0, "كاكا": 1.003, "تفاح": 1.013, "كمثرى": 1.121, "خوخ": 1.038, "أناناس": 1.18, "شمام": 1.069, "بطيخ": 1.027, "هلال": 1.057, "قمر كامل": 1.035, "حمار": 1.135, "خيمة": 1.075, "دب قطبي": 1.16};
function spriteBoost(nm) { return (typeof SPRITE_BOOST !== "undefined" && SPRITE_BOOST[nm]) || 1; }
function chainSprites(names) {
  return names.map(function (nm, i) {
    var g = (0.62 + i * 0.038).toFixed(3);
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[nm])
      return '<img class="chain-sprite" src="' + ANIMAL_SPRITES[nm].base +
        '" alt="" style="--s:' + spriteBoost(nm) + ';--g:' + g + '">';
    return nm;
  }).join("");
}
var SPRITE_NORM = {"سلطعون": {"base": [1.0, 0.0, 0.0], "left": [1.009, 0.0, -0.0063], "right": [1.0229, 0.0, -0.0031], "up": [1.0277, 0.0, 0.0001], "blink": [1.0229, 0.0, -0.0031], "happy": [1.0, 0.0, 0.0], "bored": [1.0045, 0.0, -0.0031], "fear": [1.0135, 0.0, -0.0031], "dead": [1.009, 0.0, 0.0]}, "جمبري": {"base": [1.0, 0.0, 0.0], "left": [1.0403, 0.0001, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9815, -0.0031, 0.0], "blink": [0.9876, -0.0, 0.0], "happy": [0.9815, -0.0031, 0.0], "bored": [0.9876, -0.0, 0.0], "fear": [0.9876, -0.0, 0.0], "dead": [0.9815, -0.0031, 0.0]}, "سمكة": {"base": [1.0, 0.0, 0.0], "left": [1.0215, 0.0, 0.0], "right": [1.029, 0.0, 0.0], "up": [0.9965, 0.0031, 0.0], "blink": [0.9931, 0.0, 0.0], "happy": [0.9864, 0.0, 0.0], "bored": [0.9931, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [0.9864, 0.0, 0.0]}, "أخطبوط": {"base": [1.0, 0.0, 0.0], "left": [0.8855, 0.0, 0.0028], "right": [0.889, 0.0, 0.0], "up": [0.889, 0.0, 0.0], "blink": [0.889, 0.0, 0.0], "happy": [0.8821, 0.0, 0.0], "bored": [0.8821, 0.0, 0.0], "fear": [0.889, 0.0, 0.0], "dead": [0.8855, 0.0, -0.0028]}, "سمكة منتفخة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [0.9929, 0.0, 0.0], "up": [0.9929, 0.0, 0.0], "blink": [0.9929, 0.0, 0.0], "happy": [0.9929, 0.0, 0.0], "bored": [0.9929, 0.0, 0.0], "fear": [0.986, 0.0, 0.0], "dead": [0.9929, 0.0, 0.0]}, "حبار": {"base": [1.0, 0.0, 0.0], "left": [1.0036, 0.0031, 0.0], "right": [1.011, 0.0031, 0.0], "up": [0.9929, 0.0062, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [0.9964, 0.0031, 0.0], "bored": [0.9964, 0.0031, 0.0], "fear": [1.0, 0.0063, 0.0], "dead": [0.9964, 0.0031, 0.0]}, "سلحفاة": {"base": [1.0, 0.0, 0.0], "left": [1.008, 0.0, 0.0], "right": [0.9922, 0.0, 0.0], "up": [1.008, 0.0, 0.0], "blink": [1.0163, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.008, 0.0, 0.0], "fear": [1.0163, 0.0, 0.0], "dead": [1.0121, 0.0, 0.0032]}, "قرش": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.0031, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, -0.0031, 0.0], "blink": [1.0, -0.0031, 0.0], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, -0.0031, 0.0], "fear": [1.0, -0.0031, 0.0], "dead": [1.0, -0.0031, 0.0]}, "دولفين": {"base": [1.0, 0.0, 0.0], "left": [1.0612, 0.0002, 0.0], "right": [1.0, -0.0063, 0.0], "up": [1.004, -0.0031, 0.0], "blink": [1.004, -0.0031, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0081, 0.0, 0.0], "fear": [1.0081, 0.0, 0.0], "dead": [1.004, -0.0031, 0.0]}, "حوت": {"base": [1.0, 0.0, 0.0], "left": [1.0555, -0.0031, 0.0], "right": [1.012, -0.0031, 0.0], "up": [1.004, -0.0031, 0.0], "blink": [0.9961, -0.0031, 0.0], "happy": [1.0, -0.0063, 0.0], "bored": [0.9961, -0.0031, 0.0], "fear": [0.9961, -0.0031, 0.0], "dead": [0.9961, -0.0031, 0.0]}, "عقرب": {"base": [1.0, 0.0, 0.0], "left": [0.9959, -0.0031, 0.0], "right": [0.9761, -0.0031, 0.0], "up": [0.9965, -0.0031, 0.0], "blink": [0.993, -0.0, 0.0], "happy": [0.9965, -0.0031, 0.0], "bored": [0.9965, -0.0031, 0.0], "fear": [0.9965, -0.0031, 0.0], "dead": [0.9965, -0.0031, 0.0]}, "سحلية": {"base": [1.0, 0.0, 0.0], "left": [0.9801, 0.0, 0.0], "right": [0.9932, 0.0, 0.0], "up": [0.9932, 0.0, 0.0], "blink": [0.9932, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9899, 0.0031, 0.0], "fear": [0.9801, 0.0, 0.0], "dead": [0.9866, 0.0, 0.0]}, "ثعبان": {"base": [1.0, 0.0, 0.0], "left": [1.0071, 0.0, 0.0], "right": [1.0107, -0.0031, 0.0], "up": [0.9965, -0.0031, 0.0], "blink": [0.9965, -0.0031, 0.0], "happy": [0.9897, -0.0031, 0.0], "bored": [0.9965, -0.0031, 0.0], "fear": [0.9965, -0.0031, 0.0], "dead": [0.9897, -0.0031, 0.0]}, "جمل": {"base": [1.0, 0.0, 0.0], "left": [1.0756, 0.0, 0.0], "right": [1.031, 0.0032, 0.0], "up": [0.9916, 0.0, 0.0], "blink": [0.9916, 0.0, 0.0], "happy": [0.9916, 0.0, 0.0], "bored": [0.9916, 0.0, 0.0], "fear": [0.9958, 0.0031, 0.0], "dead": [0.9916, 0.0, 0.0]}, "رائد فضاء": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9905, 0.0, 0.0], "happy": [0.9905, 0.0, 0.0], "bored": [0.9952, 0.0031, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "صدفة": {"base": [1.0, 0.0, 0.0], "left": [1.0202, 0.0, 0.0], "right": [1.0049, 0.0031, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9951, 0.0031, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9903, 0.0, 0.0], "fear": [1.01, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "صبار صغير": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.0031, 0.0], "right": [1.0, -0.0031, 0.0], "up": [1.0137, 0.0, 0.0], "blink": [1.0, -0.0031, 0.0], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0278, -0.0031, 0.0]}, "نخلة": {"base": [1.0, 0.0, 0.0], "left": [0.9961, -0.0031, 0.0], "right": [0.9886, -0.0031, 0.0], "up": [0.9775, -0.0001, 0.0], "blink": [0.9812, -0.0031, 0.0], "happy": [0.9961, -0.0031, 0.0], "bored": [0.9812, -0.0031, 0.0], "fear": [0.9812, -0.0031, 0.0], "dead": [0.9775, -0.0001, 0.0]}, "واحة": {"base": [1.0, 0.0, 0.0], "left": [1.0104, 0.0, -0.0031], "right": [1.0104, 0.0, -0.0031], "up": [1.0104, 0.0, -0.0031], "blink": [1.0104, 0.0, -0.0031], "happy": [1.0104, 0.0, -0.0031], "bored": [1.0104, 0.0, -0.0031], "fear": [1.0104, 0.0, -0.0031], "dead": [1.0069, 0.0, 0.0]}, "شمس": {"base": [1.0, 0.0, 0.0], "left": [1.0067, 0.0, 0.0], "right": [1.0067, 0.0, 0.0], "up": [1.0136, 0.0, 0.0], "blink": [1.0136, 0.0, 0.0], "happy": [1.0136, 0.0, 0.0], "bored": [1.0136, 0.0, 0.0], "fear": [1.0102, 0.0, 0.0032], "dead": [1.0067, 0.0, 0.0]}, "الشمس": {"base": [1.0, 0.0, 0.0], "left": [0.9934, 0.0, 0.0], "right": [1.0067, 0.0, 0.0], "up": [1.0067, 0.0, 0.0], "blink": [1.0067, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0067, 0.0, 0.0], "fear": [1.0034, 0.0, 0.0031], "dead": [1.0067, 0.0, 0.0]}, "نجمة صغيرة": {"base": [1.0, 0.0, 0.0], "left": [0.9932, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.014, 0.0, 0.0], "blink": [1.0069, 0.0, 0.0], "happy": [1.014, 0.0, 0.0], "bored": [1.0104, 0.0, 0.0032], "fear": [1.0069, 0.0, 0.0], "dead": [1.0104, 0.0, 0.0032]}, "صاروخ": {"base": [1.0, 0.0, 0.0], "left": [0.9927, 0.0, 0.0], "right": [0.9927, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9963, -0.0031, 0.0], "dead": [0.9963, 0.0031, 0.0]}, "طبق طائر": {"base": [1.0, 0.0, 0.0], "left": [1.0157, 0.0, 0.0032], "right": [1.0104, 0.0, 0.0], "up": [1.0104, 0.0, 0.0], "blink": [1.0157, 0.0, -0.0032], "happy": [1.0211, 0.0, 0.0], "bored": [1.0104, 0.0, 0.0], "fear": [1.0051, 0.0, 0.0031], "dead": [1.0157, 0.0, 0.0032]}, "كوكب الأرض": {"base": [1.0, 0.0, 0.0], "left": [0.9861, 0.0, -0.0], "right": [0.9827, 0.0, -0.0031], "up": [0.9861, 0.0, -0.0], "blink": [0.9827, 0.0, -0.0031], "happy": [0.9827, 0.0, -0.0031], "bored": [0.9827, 0.0, -0.0031], "fear": [0.9895, 0.0, -0.0031], "dead": [0.9827, 0.0, -0.0031]}, "زحل": {"base": [1.0, 0.0, 0.0], "left": [1.0106, 0.0, 0.0], "right": [1.0215, 0.0, 0.0], "up": [1.0215, 0.0, 0.0], "blink": [1.0106, 0.0, 0.0], "happy": [1.0106, 0.0, 0.0], "bored": [1.0106, 0.0, 0.0], "fear": [1.0106, 0.0, 0.0], "dead": [1.0106, 0.0, 0.0]}, "مجرة": {"base": [1.0, 0.0, 0.0], "left": [1.0039, 0.0, 0.0031], "right": [0.9774, 0.0, 0.0], "up": [1.0039, 0.0, 0.0031], "blink": [1.0079, 0.0, 0.0], "happy": [1.0243, 0.0, 0.0], "bored": [1.0079, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0039, 0.0, 0.0031]}, "ندفة تلج": {"base": [1.0, 0.0, 0.0], "left": [0.9857, -0.0, 0.0], "right": [0.9857, -0.0, 0.0], "up": [0.9928, -0.0, 0.0], "blink": [0.9857, -0.0, 0.0], "happy": [0.9857, -0.0, 0.0], "bored": [0.9892, -0.0031, 0.0], "fear": [0.9857, -0.0, 0.0], "dead": [0.9857, -0.0, 0.0]}, "بطريق": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.0031, 0.0], "right": [0.9932, -0.0031, -0.0031], "up": [0.9932, -0.0031, -0.0031], "blink": [1.0, -0.0031, 0.0], "happy": [0.9865, -0.0031, -0.0062], "bored": [1.0657, -0.0065, -0.0029], "fear": [0.9865, -0.0155, -0.0062], "dead": [1.0, -0.075, 0.0]}, "فقمة": {"base": [1.0, 0.0, 0.0], "left": [1.0324, -0.0031, 0.0], "right": [1.0134, 0.0, 0.0], "up": [1.0171, -0.0031, 0.0], "blink": [0.9964, -0.0031, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0037, -0.0031, 0.0], "fear": [1.0037, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "بومة": {"base": [1.0, 0.0, 0.0], "left": [0.9887, 0.0031, 0.0], "right": [0.9962, 0.0031, 0.0], "up": [0.9924, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9962, 0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "رنة": {"base": [1.0, 0.0, 0.0], "left": [0.9905, 0.0, 0.0], "right": [1.0198, 0.0, 0.0], "up": [0.9952, 0.0031, 0.0], "blink": [0.9952, 0.0031, 0.0], "happy": [0.9952, -0.0031, 0.0], "bored": [0.9952, 0.0031, 0.0], "fear": [0.9859, 0.0031, 0.0], "dead": [0.9859, 0.0031, 0.0]}, "جبل تلج": {"base": [1.0, 0.0, 0.0], "left": [1.0138, -0.0064, 0.0063], "right": [0.9932, 0.0031, 0.0], "up": [1.0, 0.0, 0.0063], "blink": [1.0208, -0.0096, 0.0031], "happy": [1.0, 0.0, 0.0063], "bored": [1.0138, 0.0126, 0.0063], "fear": [1.0138, -0.0064, 0.0031], "dead": [1.0, 0.0, 0.0031]}, "رجل التلج": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0031, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "بونبوني": {"base": [1.0, 0.0, 0.0], "left": [1.023, 0.0, 0.0], "right": [1.0171, 0.0, 0.0032], "up": [1.0113, 0.0, 0.0], "blink": [1.0351, 0.0, 0.0], "happy": [1.023, 0.0, 0.0], "bored": [1.023, 0.0, 0.0], "fear": [1.0171, 0.0, 0.0032], "dead": [1.0171, 0.0, 0.0032]}, "مصاصة": {"base": [1.0, 0.0, 0.0], "left": [0.9865, -0.0031, 0.0], "right": [0.9865, -0.0031, 0.0], "up": [0.991, -0.0, 0.0], "blink": [0.9865, -0.0031, 0.0], "happy": [0.9865, -0.0031, 0.0], "bored": [0.9865, -0.0031, 0.0], "fear": [0.9821, -0.0001, 0.0], "dead": [0.9821, -0.0001, 0.0]}, "كب كيك": {"base": [1.0, 0.0, 0.0], "left": [0.9919, 0.0, 0.0], "right": [0.9879, 0.0031, 0.0], "up": [0.9919, 0.0, 0.0], "blink": [0.9879, 0.0031, 0.0], "happy": [0.9959, 0.0031, 0.0], "bored": [0.9959, -0.0031, 0.0], "fear": [0.9879, -0.0031, 0.0], "dead": [0.984, 0.0, 0.0]}, "بان كيك": {"base": [1.0, 0.0, 0.0], "left": [1.0023, 0.0, 0.0], "right": [1.0357, 0.0, 0.0], "up": [1.0551, -0.0099, 0.0], "blink": [0.9944, 0.0, 0.0], "happy": [0.9906, 0.0, 0.0031], "bored": [1.0103, 0.0, 0.0], "fear": [0.9944, 0.0, 0.0], "dead": [0.9944, 0.0, 0.0]}, "آيس كريم": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0051, 0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "كوكيز": {"base": [1.0, 0.0, 0.0], "left": [1.0102, 0.0, -0.0031], "right": [1.0068, 0.0, 0.0], "up": [1.0102, 0.0, -0.0031], "blink": [1.0034, 0.0, -0.0031], "happy": [1.0102, 0.0, -0.0031], "bored": [1.0034, 0.0, -0.0031], "fear": [1.0068, 0.0, 0.0], "dead": [1.0102, 0.0, -0.0031]}, "شوكولاتة": {"base": [1.0, 0.0, 0.0], "left": [1.0045, 0.0031, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9956, 0.0031, 0.0], "blink": [0.9826, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9956, 0.0031, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.009, 0.0, 0.0]}, "تورتة": {"base": [1.0, 0.0, 0.0], "left": [0.9933, 0.0, 0.0], "right": [1.0138, 0.0, 0.0], "up": [1.047, 0.0, -0.0033], "blink": [1.0282, 0.0, 0.0], "happy": [1.0138, 0.0, 0.0], "bored": [1.0, 0.0, 0.0063], "fear": [1.0509, 0.0, 0.0], "dead": [1.0209, 0.0, 0.0]}, "كريم كراميل": {"base": [1.0, 0.0, 0.0], "left": [1.0047, 0.0, -0.0031], "right": [1.0095, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0378, -0.0032, -0.0031], "happy": [1.0192, 0.0, 0.0001], "bored": [1.0, 0.0, 0.0], "fear": [0.9954, 0.0, -0.0031], "dead": [1.0143, 0.0, -0.0031]}, "كيكة فراولة": {"base": [1.0, 0.0, 0.0], "left": [1.0102, 0.0032, 0.0], "right": [1.0067, 0.0, 0.0], "up": [1.0067, 0.0, 0.0], "blink": [1.0136, 0.0, 0.0], "happy": [0.9934, 0.0, 0.0], "bored": [1.0067, 0.0, 0.0], "fear": [1.0102, 0.0032, 0.0], "dead": [0.9934, 0.0, 0.0]}, "تاج الحلويات": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0041, 0.0, 0.0031], "up": [0.996, 0.0, 0.0031], "blink": [1.0041, 0.0, 0.0031], "happy": [0.996, 0.0, 0.0031], "bored": [0.992, 0.0, 0.0], "fear": [1.0082, 0.0, 0.0], "dead": [0.996, 0.0, 0.0031]}, "بيضة": {"base": [1.0, 0.0, 0.0], "left": [1.0082, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0041, -0.0031, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [0.996, -0.0031, 0.0], "bored": [1.0082, 0.0, 0.0], "fear": [0.996, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "كتكوت": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0031, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0031, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0068, 0.0031, 0.0031]}, "بطة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9958, 0.0031, 0.0], "happy": [0.9958, 0.0031, 0.0], "bored": [0.9916, 0.0, 0.0], "fear": [1.0043, 0.0031, 0.0], "dead": [0.9916, 0.0, 0.0]}, "أرنب": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0031, 0.0], "up": [1.0, -0.0969, 0.0], "blink": [1.0, -0.0438, 0.0], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, -0.0031, 0.0], "fear": [1.0, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "خروف": {"base": [1.0, 0.0, 0.0], "left": [1.0258, -0.0031, 0.0], "right": [1.0108, -0.0031, 0.0], "up": [0.9965, -0.0031, 0.0], "blink": [1.0072, 0.0, 0.0], "happy": [0.9895, -0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.022, -0.0063, 0.0], "dead": [1.0, 0.0, 0.0]}, "ماعز": {"base": [1.0, 0.0, 0.0], "left": [1.0278, -0.0031, 0.0], "right": [1.0, -0.0031, 0.0], "up": [1.0068, -0.0031, 0.0031], "blink": [1.0, -0.0031, 0.0], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, -0.0031, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "بقرة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0155, 0.0, 0.0], "up": [0.9925, 0.0, 0.0], "blink": [0.9852, 0.0, 0.0], "happy": [0.9888, -0.0031, 0.0], "bored": [0.9852, 0.0, 0.0], "fear": [0.9925, 0.0, 0.0], "dead": [0.9888, 0.0031, 0.0]}, "حصان": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [0.9948, -0.0031, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.039, -0.0031, 0.0], "bored": [1.039, -0.0031, 0.0], "fear": [0.9948, -0.0031, 0.0], "dead": [1.045, 0.0001, 0.0]}, "جرار": {"base": [1.0, 0.0, 0.0], "left": [0.993, 0.0, 0.0], "right": [0.9862, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9896, 0.0031, 0.0], "happy": [0.993, 0.0, 0.0], "bored": [0.993, 0.0, 0.0], "fear": [0.993, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "عباد الشمس": {"base": [1.0, 0.0, 0.0], "left": [0.996, -0.0031, 0.0], "right": [0.996, -0.0031, 0.0], "up": [0.9882, -0.0031, 0.0], "blink": [0.996, -0.0031, 0.0], "happy": [0.9921, -0.0, 0.0], "bored": [0.9921, -0.0, 0.0], "fear": [0.9882, -0.0031, 0.0], "dead": [0.9882, -0.0031, 0.0]}, "دودة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9931, 0.0031, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "فراشة": {"base": [1.0, 0.0, 0.0], "left": [0.985, 0.0, 0.0], "right": [0.985, 0.0, 0.0], "up": [0.985, 0.0, 0.0], "blink": [0.9777, 0.0, 0.0], "happy": [0.985, 0.0, 0.0], "bored": [0.985, 0.0, 0.0], "fear": [0.9777, 0.0, 0.0], "dead": [0.9777, 0.0, 0.0]}, "ضفدع": {"base": [1.0, 0.0, 0.0], "left": [0.9964, -0.0031, 0.0], "right": [0.9964, -0.0031, 0.0], "up": [0.9892, -0.0031, 0.0], "blink": [0.9964, -0.0031, 0.0], "happy": [1.0037, -0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [0.9928, -0.0, 0.0]}, "قرد": {"base": [1.0, 0.0, 0.0], "left": [0.9827, -0.0031, 0.0], "right": [0.9787, -0.0001, 0.0], "up": [0.9868, -0.0, 0.0], "blink": [0.9868, -0.0, 0.0], "happy": [0.9909, -0.0031, 0.0], "bored": [0.9447, -0.0031, 0.0], "fear": [0.9868, -0.0, 0.0], "dead": [0.9868, -0.0, 0.0]}, "ببغاء": {"base": [1.0, 0.0, 0.0], "left": [1.0202, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9856, 0.0031, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9856, 0.0031, 0.0], "dead": [0.9903, 0.0, 0.0]}, "حمار وحشي": {"base": [1.0, 0.0, 0.0], "left": [1.0, -0.0031, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, -0.0031, 0.0], "blink": [1.0882, 0.0139, 0.0272], "happy": [1.0, -0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, -0.0031, 0.0]}, "زرافة": {"base": [1.0, 0.0, 0.0], "left": [0.9794, 0.0, 0.0], "right": [1.0773, -0.0034, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0108, 0.0, 0.0], "happy": [0.9844, 0.0031, 0.0], "bored": [0.9121, 0.0029, 0.0], "fear": [0.9373, 0.0029, 0.0], "dead": [0.9844, 0.0031, 0.0]}, "فرس النهر": {"base": [1.0, 0.0, 0.0], "left": [0.9913, 0.0, 0.0], "right": [0.9913, 0.0, 0.0], "up": [0.9913, 0.0, 0.0], "blink": [0.9913, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9913, 0.0, 0.0], "fear": [0.9913, 0.0, 0.0], "dead": [0.9913, 0.0, 0.0]}, "نمر": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [0.9916, 0.0, 0.0], "up": [0.9916, 0.0, 0.0], "blink": [0.9455, 0.0, 0.0], "happy": [0.9835, 0.0, 0.0], "bored": [0.9084, 0.0028, 0.0], "fear": [0.9875, 0.0031, 0.0], "dead": [0.9875, 0.0031, 0.0]}, "فيل": {"base": [1.0, 0.0, 0.0], "left": [1.0075, 0.0, 0.0], "right": [1.0114, 0.0, 0.0032], "up": [1.0114, 0.0, 0.0032], "blink": [1.0075, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0075, 0.0, 0.0], "fear": [1.0038, 0.0, 0.0031], "dead": [1.0075, 0.0, 0.0]}, "أسد": {"base": [1.0, 0.0, 0.0], "left": [0.9717, 0.0, 0.0], "right": [0.9868, 0.0, 0.0], "up": [0.9868, 0.0, 0.0], "blink": [0.9868, 0.0, 0.0], "happy": [0.9868, 0.0, 0.0], "bored": [0.9791, 0.0, 0.0], "fear": [0.9791, 0.0, 0.0], "dead": [0.9868, 0.0, 0.0]}, "زلاجة بابا نويل": {"base": [1.0, 0.0, 0.0], "left": [1.0219, 0.0, 0.0032], "right": [1.0174, 0.0, 0.0], "up": [1.0174, 0.0, 0.0], "blink": [1.0174, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0086, 0.0, 0.0], "fear": [1.0086, 0.0, 0.0], "dead": [1.0264, 0.0, 0.0]}, "بابا نويل": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0594, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, -0.0031, 0.0], "blink": [1.0, 0.0031, 0.0], "happy": [1.0, 0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0031, 0.0]}, "بيت إسكيمو": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [0.9953, 0.0, -0.0031], "up": [0.9953, 0.0, -0.0031], "blink": [1.0048, 0.0, -0.0031], "happy": [1.0048, 0.0, -0.0031], "bored": [1.0048, 0.0, -0.0031], "fear": [1.0, 0.0, 0.0], "dead": [1.0048, 0.0, -0.0031]}, "تمرة": {"base": [1.0, 0.0, 0.0], "left": [1.0102, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9901, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "هرم": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0344, -0.0031], "right": [1.0, 0.0344, -0.0094], "up": [1.0, 0.0188, -0.0062], "blink": [1.0, 0.0, -0.0031], "happy": [1.0, 0.0, 0.0], "bored": [1.0, -0.0031, -0.0062], "fear": [1.0, 0.0125, -0.0031], "dead": [1.0, 0.0, -0.0031]}, "كوكب صغير": {"base": [1.0, 0.0, 0.0], "left": [0.9967, -0.0031, 0.0], "right": [0.9967, -0.0031, 0.0], "up": [1.0, -0.0031, 0.0031], "blink": [1.0236, -0.0031, 0.0], "happy": [1.0236, -0.0031, 0.0], "bored": [1.0236, -0.0031, 0.0], "fear": [0.9967, -0.0031, 0.0], "dead": [1.0, -0.0031, 0.0031]}, "كرز": {"base": [1.0, 0.0, 0.0], "left": [1.0107, 0.0, 0.0032], "right": [1.0107, 0.0, 0.0032], "up": [1.0181, 0.0, 0.0032], "blink": [1.0218, 0.0, 0.0], "happy": [1.0181, 0.0, 0.0032], "bored": [1.0071, 0.0, 0.0], "fear": [1.0035, 0.0, 0.0031], "dead": [1.0218, 0.0, 0.0]}, "فراولة": {"base": [1.0, 0.0, 0.0], "left": [1.0123, 0.0032, 0.0], "right": [1.0123, 0.0032, 0.0], "up": [0.996, 0.0031, 0.0], "blink": [0.9881, 0.0031, 0.0], "happy": [0.996, 0.0031, 0.0], "bored": [0.9881, 0.0031, 0.0], "fear": [0.996, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "عنب": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9885, 0.0031, 0.0], "blink": [0.9774, 0.0, 0.0], "happy": [0.9847, 0.0, 0.0], "bored": [0.9847, 0.0, 0.0], "fear": [0.9885, 0.0031, 0.0], "dead": [0.9923, 0.0, 0.0]}, "يوسفي": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0066, 0.0, 0.0], "up": [1.0066, 0.0, 0.0], "blink": [1.0134, 0.0, 0.0], "happy": [1.01, 0.0, 0.0032], "bored": [1.0134, 0.0, 0.0], "fear": [1.0134, 0.0, 0.0], "dead": [1.0033, 0.0, -0.0031]}, "كاكا": {"base": [1.0, 0.0, 0.0], "left": [0.9967, -0.0031, 0.0], "right": [1.0033, -0.0031, 0.0], "up": [0.9967, -0.0031, 0.0], "blink": [0.9967, -0.0031, 0.0], "happy": [0.9967, -0.0031, 0.0], "bored": [0.9967, -0.0031, 0.0], "fear": [0.9967, -0.0031, 0.0], "dead": [1.0033, -0.0031, 0.0]}, "تفاح": {"base": [1.0, 0.0, 0.0], "left": [1.0173, 0.0032, 0.0], "right": [1.0245, 0.0032, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9868, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0068, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "كمثرى": {"base": [1.0, 0.0, 0.0], "left": [1.0126, -0.0031, 0.0], "right": [1.0126, -0.0031, 0.0], "up": [0.9918, -0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0126, -0.0031, 0.0], "bored": [1.0042, -0.0031, 0.0], "fear": [1.0042, -0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "خوخ": {"base": [1.0, 0.0, 0.0], "left": [0.9895, -0.0031, 0.0], "right": [0.9794, -0.0001, 0.0], "up": [0.9761, -0.0031, 0.0], "blink": [0.9761, -0.0031, 0.0], "happy": [0.9794, -0.0001, 0.0], "bored": [0.9827, -0.0031, 0.0], "fear": [0.9827, -0.0031, 0.0], "dead": [0.9827, -0.0031, 0.0]}, "أناناس": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [0.9903, 0.0, 0.0], "blink": [0.9951, 0.0031, 0.0], "happy": [0.9951, 0.0031, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [0.9903, 0.0, 0.0], "dead": [0.9951, 0.0031, 0.0]}, "شمام": {"base": [1.0, 0.0, 0.0], "left": [0.9712, -0.0001, 0.0], "right": [0.9817, -0.0031, 0.0], "up": [0.9817, -0.0031, 0.0], "blink": [0.9817, -0.0031, 0.0], "happy": [0.9712, -0.0001, 0.0], "bored": [0.9889, -0.0031, 0.0], "fear": [0.9853, -0.0, 0.0], "dead": [0.9817, -0.0031, 0.0]}, "بطيخ": {"base": [1.0, 0.0, 0.0], "left": [1.0328, -0.0032, 0.0], "right": [1.0328, 0.0032, 0.0], "up": [1.029, 0.0, 0.0], "blink": [1.0178, -0.0032, 0.0], "happy": [1.029, 0.0, 0.0], "bored": [1.0252, 0.0032, 0.0], "fear": [1.0142, 0.0, 0.0], "dead": [1.0352, 0.0, 0.0]}, "هلال": {"base": [1.0, 0.0, 0.0], "left": [0.9927, 0.0, 0.0], "right": [1.0037, 0.0031, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [0.9963, 0.0031, 0.0], "fear": [0.9963, 0.0031, 0.0], "dead": [1.0, 0.0, 0.0]}, "قمر كامل": {"base": [1.0, 0.0, 0.0], "left": [0.9896, 0.0031, 0.0], "right": [0.993, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [0.9896, 0.0031, 0.0], "happy": [0.993, 0.0, 0.0], "bored": [0.993, 0.0, 0.0], "fear": [0.993, 0.0, 0.0], "dead": [0.9896, 0.0031, 0.0]}, "حمار": {"base": [1.0, 0.0, 0.0], "left": [0.9916, 0.0, 0.0], "right": [0.9916, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [0.9916, 0.0, 0.0], "bored": [0.9916, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [0.9916, 0.0, 0.0]}, "خيمة": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0, 0.0, 0.0], "bored": [1.0, 0.0, 0.0], "fear": [1.0, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}, "دب قطبي": {"base": [1.0, 0.0, 0.0], "left": [1.0, 0.0, 0.0], "right": [1.0, 0.0, 0.0], "up": [1.0, 0.0, 0.0], "blink": [1.0, 0.0, 0.0], "happy": [1.0046, 0.0031, 0.0], "bored": [1.0046, 0.0031, 0.0], "fear": [1.0092, 0.0, 0.0], "dead": [1.0, 0.0, 0.0]}};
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
    var blinkCycle = (nowSec + seed * 2.7) % 5.1;
    if (expr === "dead") v = set["dead"] ? "dead" : "fear";
    else if (expr === "happy" || expr === "hearts") v = "happy";
    else if (expr === "bored") v = set["bored"] ? "bored" : "blink";
    else if (blinkCycle < 0.13) v = "blink";
    else if (expr === "fear") v = set["fear"] ? "fear" : "up";
    else {
      var look = Math.floor((nowSec + seed * 2.3) / 2.6) % 4;
      v = ["base", "left", "base", "right"][look];
      if (b.vy > 220) v = "up";
    }
    var img = spriteImg(f.name, v);
    if (img && img.complete && img.naturalWidth) { b._sprVariant = v; return img; }
    return null;
  }
  function drawFruit(b) {
    var set = currentSet();
    var f = set ? set[b.level] : FRUITS[b.level];
    var squash = 1 + (b.pop || 0) * 0.18;
    ctx.save();
    ctx.translate(b.x, b.y);
    if (b.angle) ctx.rotate(b.angle);
    ctx.scale(squash, 2 - squash > 0 ? 1 / squash : 1);
    // Arms only during the piece's first drop from the top (latched
    // per body in drop/stepPhysics) — never velocity-triggered, so
    // settled fruit never regrows arms on the slightest movement.
    if (!set && !b.isPreview && b.arms && !b.dead) drawArms(b, f);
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
          ctx.translate(Math.sin(nowSec * 31 + seed) * 1.6, Math.cos(nowSec * 27 + seed) * 1.6);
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
        ctx.scale(1 + squashA, 1 - squashA);
      }
      var spr = animalSprite(f, b, seed, expr);
      var drewSprite = false;
      if (spr) {
        var ss = b.r * 2.08 * (f.scale || 1);
        var nm = (typeof SPRITE_NORM !== "undefined" && SPRITE_NORM[f.name] && SPRITE_NORM[f.name][b._sprVariant]) || [1,0,0];
        var ds = ss * nm[0];
        ctx.drawImage(spr, -ds / 2 + ss * nm[1], -ds / 2 + ss * nm[2], ds, ds);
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
        var fg = ctx.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.15,
          0, 0, b.r);
        fg.addColorStop(0, "#ffffff");
        fg.addColorStop(0.25, f.color);
        fg.addColorStop(1, f.dark);
        ctx.beginPath(); ctx.arc(0, 0, b.r * 0.96, 0, Math.PI * 2);
        ctx.fillStyle = fg; ctx.fill();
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
          drawSparkle(-b.r * 0.8,
            -b.r * 0.75 + Math.sin(nowSec * 6 + seed) * 3, b.r * 0.24);
          drawSparkle(b.r * 0.82,
            -b.r * 0.55 + Math.cos(nowSec * 6 + seed) * 3, b.r * 0.2);
        }
        if (expr === "fear") {
          drawDroplet(b.r * 0.85,
            -b.r * 0.7 + Math.abs(Math.sin(nowSec * 7 + seed)) * 5,
            b.r * 0.2);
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
      var fnm = (typeof SPRITE_NORM !== "undefined" && SPRITE_NORM[f.name] && SPRITE_NORM[f.name][b._sprVariant]) || [1,0,0];
      var fds = fss * fnm[0];
      ctx.drawImage(fspr, -fds / 2 + fss * fnm[1], -fds / 2 + fss * fnm[2], fds, fds);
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
    if (typeof window.__nativeTilt === "number" && isFinite(window.__nativeTilt)) {
      tiltTarget = Math.max(-300, Math.min(300, window.__nativeTilt));
    }
    if (!isFinite(tiltTarget)) tiltTarget = 0;
    if (!isFinite(TILT_X)) TILT_X = 0;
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
          if (!friendMode && combo > stats.bestCombo) { stats.bestCombo = combo; saveStats(); }
          if (combo > runBestCombo) runBestCombo = combo;
          var comboCoinAt = [3, 5, 8].indexOf(combo);
          if (comboCoinAt >= 0 && !(comboCoinMask & (1 << comboCoinAt))) {
            comboCoinMask |= (1 << comboCoinAt);
            awardCoins(COIN_RATES.combo[combo], m.x, m.y - 34);
          }
          if (combo === 6 || m.level === 9) earnTool();
          if (!friendMode && m.level === MAX_LEVEL && !m.popped) { stats.watermelons++; saveStats(); }
          if (dailyMode && !over && m.level >= dailyGoalLevel) scheduleDailyEnd(true, 350);
          if (!friendMode && m.level === 7) { stats.peachCount++; }
          if (!friendMode && !m.popped) {
            stats.fruitCounts[m.level] = Math.min(1000000, (stats.fruitCounts[m.level] || 0) + 1);
            var am = albumFor(currentTheme).made;
            am[m.level] = Math.min(1000000, (am[m.level] || 0) + 1);
          }
          // stageMax drives stage unlocking: a challenge in a locked
          // stage must never raise it (no side unlocks).
          var prevStageMax = stats.stageMax[currentTheme] || 0;
          if (!friendMode && m.level > prevStageMax) {
            stats.stageMax[currentTheme] = m.level;
            if (m.level >= 5) awardCoins(m.level * 2, m.x, m.y - 34);
          }
          if (m.level === MAX_LEVEL && !m.popped) {
            awardCoins(COIN_RATES.biggestShape, m.x, m.y - 52);
          }
          var bonus = combo > 1 ? (combo - 1) * 5 : 0;
          score += m.points + bonus;
          if (!friendMode) {
            if (score > stats.bestScoreRun) stats.bestScoreRun = score;
            saveStats();
          }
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
            comboBanner = { text: "Yaaay!", bonus: bonus, until: nowSec + 1.6, born: nowSec };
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
      if (!friendMode && score > best) { best = score; storeSet("suika-best", String(best)); }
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
      if (dangerTimer > 1.5 && dailyMode && !dailyGoalReached) {
        endChallenge(false);
      } else if (dangerTimer > 1.5 && friendMode) {
        endFriendChallenge();
      } else if (dangerTimer > 1.5 && !dailyMode) {
        over = true;
        stats.games++;
        if (score > stats.bestScoreRun) stats.bestScoreRun = score;
        recordStageRun(); awardRunEndCoins();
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
        setIconText("again", "play", t("playAgain"));
        document.getElementById("new-record").classList.toggle(
          "hidden", !(score > bestAtRunStart && score > 0));
        lastEndState = { type: "gameover", score: score, best: best, maxLevel: maxLevelReached,
          combo: runBestCombo, coins: runCoins, stage: currentTheme };
        document.getElementById("overlay-text").textContent =
          t("overText")(score, best, "", shapeName(setItem(maxLevelReached).name)) +
          (runCoins > 0 ? "\n" + t("coinsEarned")(runCoins) : "");
        overlay.classList.add("show");
        applyMusic();
        if (window.__hagoraOnRunFinished) window.__hagoraOnRunFinished();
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
      var aw = 11 + strength * 9;
      ctx.translate(dir * strength * 46, 0);
      ctx.beginPath();
      ctx.moveTo(dir * aw, 0);
      ctx.lineTo(-dir * aw * 0.7, -aw * 0.75);
      ctx.lineTo(-dir * aw * 0.7, aw * 0.75);
      ctx.closePath(); ctx.fill();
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
      var bannerSize = 40;
      ctx.font = "900 " + bannerSize + "px Tahoma, Arial";
      while (bannerSize > 16 &&
             ctx.measureText(comboBanner.text).width * scale > W - 24) {
        bannerSize -= 2;
        ctx.font = "900 " + bannerSize + "px Tahoma, Arial";
      }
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
      ctx.textAlign = "center";
      // Wrap + shrink long texts (daily goal sentence) to the board.
      var size = 20;
      ctx.font = "800 " + size + "px Tahoma, Arial";
      var words = String(p.text).split(" ");
      var lines = [], cur = "";
      words.forEach(function (w) {
        var trial = cur ? cur + " " + w : w;
        if (ctx.measureText(trial).width > W - 28 && cur) {
          lines.push(cur); cur = w;
        } else cur = trial;
      });
      if (cur) lines.push(cur);
      while (size > 13 && lines.some(function (ln) {
        return ctx.measureText(ln).width > W - 28;
      })) {
        size -= 1;
        ctx.font = "800 " + size + "px Tahoma, Arial";
      }
      lines.forEach(function (ln, li) {
        ctx.fillText(ln, W / 2, p.y + li * (size + 5));
      });
      ctx.globalAlpha = 1;
    });
  }

  function pointerX(e) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !isFinite(e.clientX)) return aimX;
    var x = (e.clientX - rect.left) / rect.width * W;
    return isFinite(x) ? Math.max(0, Math.min(W, x)) : aimX;
  }
  function pointerY(e) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.height || !isFinite(e.clientY)) return 0;
    var y = (e.clientY - rect.top) / rect.height * H;
    return isFinite(y) ? y : 0;
  }
  var activePointerId = null;
  canvas.addEventListener("pointermove", function (e) {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    aimX = pointerX(e);
    if (!playing || paused || over || toolMode) return;
    var py = pointerY(e);
    for (var i = 0; i < balls.length; i++) {
      var b = balls[i];
      var dx = b.x - aimX, dy = b.y - py;
      if (dx * dx + dy * dy < b.r * b.r && (!b.giggleUntil || nowSec > b.giggleUntil + 0.8)) {
        b.giggleUntil = nowSec + 0.55;
        giggle(700 + b.level * 60, 0.12);
        particles.push({ x: b.x, y: b.y - b.r, vx: (Math.random() - 0.5) * 40, vy: -70, life: 0.8, color: "#ff5d8f" });
        break;
      }
    }
  });
  function releasePointer(e) {
    if (e.pointerId !== activePointerId) return false;
    activePointerId = null;
    try {
      if (canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    } catch (err) {}
    return true;
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (activePointerId !== null) return;
    activePointerId = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    ensureAudio(); aimX = pointerX(e);
  });
  canvas.addEventListener("pointercancel", releasePointer);
  canvas.addEventListener("lostpointercapture", function (e) {
    if (e.pointerId === activePointerId) activePointerId = null;
  });
  canvas.addEventListener("pointerup", function (e) {
    if (!releasePointer(e)) return;
    aimX = pointerX(e);
    if (toolMode && playing && !paused && !over) {
      useToolAt(aimX, pointerY(e));
      return;
    }
    drop();
  });
  document.addEventListener("keydown", function (e) {
    if (!playing || paused || over) return;
    // Never steal keys from buttons/inputs: Space must activate the
    // focused control, arrows must move sliders.
    var target = e.target;
    if (target && target.closest &&
        target.closest("button, input, textarea, select, [contenteditable]")) return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "ArrowLeft" || k === "a") { e.preventDefault(); aimX = Math.max(0, aimX - 18); }
    else if (k === "ArrowRight" || k === "d") { e.preventDefault(); aimX = Math.min(W, aimX + 18); }
    else if (k === " " || k === "ArrowDown" || k === "Enter") {
      e.preventDefault();
      if (e.repeat) return; // holding the key must not auto-drop
      ensureAudio();
      drop();
    }
  });
  // ---- phone tilt: gentle nudge in the tilt direction -----------------
  var tiltBtn = document.getElementById("tilt-enable");
  var tiltStatus = document.getElementById("tilt-status");
  var tiltNeutral = null, tiltTarget = 0, tiltOn = false, tiltListening = false;
  function onOrientation(e) {
    if (!e || !isFinite(e.gamma)) return;
    if (tiltNeutral === null) tiltNeutral = e.gamma; // calibrate to how you hold it now
    var delta = e.gamma - tiltNeutral;
    if (Math.abs(delta) < 3) delta = 0;               // dead zone
    delta = Math.max(-28, Math.min(28, delta));
    tiltTarget = (delta / 28) * 300;                  // gentle, not a shove
  }
  function enableTilt() {
    function listen() {
      if (!tiltListening) {
        window.addEventListener("deviceorientation", onOrientation);
        tiltListening = true;
      }
      tiltOn = true;
      tiltStatusKey = "tiltOn"; tiltStatus.textContent = t("tiltOn");
    }
    if (typeof window.__nativeTilt === "number" && isFinite(window.__nativeTilt)) {
      tiltStatusKey = "tiltNative"; tiltStatus.textContent = t("tiltNative");
      tiltOn = true;
    } else if (typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission().then(function (res) {
        if (res === "granted") listen();
        else { tiltStatusKey = "tiltDenied"; tiltStatus.textContent = t("tiltDenied"); }
      }).catch(function () { tiltStatusKey = "tiltBlocked"; tiltStatus.textContent = t("tiltBlocked"); });
    } else if (typeof DeviceOrientationEvent !== "undefined") {
      listen();
    } else {
      tiltStatusKey = "tiltUnavailable"; tiltStatus.textContent = t("tiltUnavailable");
    }
  }
  tiltBtn.addEventListener("click", function () {
    if (tiltOn) { // recalibrate neutral to current hold
      tiltNeutral = null;
      tiltTarget = 0;
    } else {
      enableTilt();
    }
  });
  // Restore tilt after a reload when the platform needs no permission
  // prompt; where it does (iOS), ask on the first user gesture instead
  // of silently staying off.
  if (settings.tilt) {
    if (typeof window.__nativeTilt === "number" ||
        typeof DeviceOrientationEvent === "undefined" ||
        typeof DeviceOrientationEvent.requestPermission !== "function") {
      enableTilt();
    } else {
      document.addEventListener("pointerdown", function restoreTilt() {
        document.removeEventListener("pointerdown", restoreTilt);
        if (settings.tilt && !tiltOn) enableTilt();
      });
    }
  }

  document.getElementById("again").addEventListener("click", function () {
    paused = false;
    if (friendMode) friendIndex = 0; // retry: identical drop sequence
    else if (dailyMode) resetDailyChallenge();
    document.querySelector("#overlay .big").textContent = t("gameOver");
    setIconText("again", "play", t("playAgain"));
    start();
    updateScoreLabel();
    applyMusic();
  });
  window.addEventListener("resize", fitCanvas);

  // ---- start screen + settings wiring ----------------------------------
  var startScreen = document.getElementById("start-screen");
  var settingsScreen = document.getElementById("settings-screen");
  var confirmScreen = document.getElementById("confirm-screen");
  function spriteTag(name, size) {
    if (typeof ANIMAL_SPRITES !== "undefined" && ANIMAL_SPRITES[name])
      return '<img src="' + ANIMAL_SPRITES[name].base + '" alt="" style="width:' + size + 'px;height:' + size + 'px">';
    return "";
  }
  function refreshStartScreen() {
    var _hn = document.getElementById("start-header-name");
    if (_hn) _hn.textContent = t("title");
    refreshStartLogo();
    var _playBtn = document.getElementById("play");
    if (_playBtn) _playBtn.setAttribute("aria-label", t("play"));
    var _playWord = document.getElementById("play-word-img");
    if (_playWord && _playWord.src !== PLAY_WORD_SRC)
      _playWord.src = PLAY_WORD_SRC;
    renderShapeGrid();
    if (typeof renderLoginReward === "function") renderLoginReward();
    setStartLabel("album-btn", t("album"));
    refreshShopTile();
    setStartLabel("feedback-open", t("feedbackTileShort"));
    var lbBtn = document.getElementById("leaderboard-btn");
    if (lbBtn) { setStartLabel("leaderboard-btn", t("lbTile")); lbBtn.hidden = TRIAL_ALL_UNLOCKED; }
    document.getElementById("start-best").textContent =
      best > 0 ? t("bestScore")(best) : "";
    document.getElementById("start-best-row").hidden = !(best > 0);
    document.getElementById("start-stats").innerHTML =
      '<div class="mini-stats">' +
      '<div class="mini-stat"><b>' + fmtNum(stats.games) + '</b><span>' + t("gamesShort") + "</span></div>" +
      '<div class="mini-stat"><b>×' + fmtNum(Math.max(stats.bestCombo, 1)) + '</b><span>' + t("comboShort") + "</span></div>" +
      '<div class="mini-stat"><b>' + t("timesShort")(stats.watermelons) + '</b><span>' + t("biggestShort") + "</span></div></div>";
    var history = loadHistory();
    document.getElementById("start-history").innerHTML = history.length
      ? '<div class="history-chips"><span class="history-label"><img class="start-icon" src="' + START_ICONS.history + '" alt="">' + t("lastRuns").replace("<br>", "") + "</span>" + history.map(function (h) {
          var hs = THEME_SETS[h.theme || ""];
          var spr = spriteTag(hs ? hs[h.maxLevel].name : FRUITS[h.maxLevel].name, 19);
          return '<span class="history-chip">' + (spr || '<img src="' + START_ICONS.watermelon + '" alt="">') + t("points")(h.score) + "</span>";
        }).join("") + "</div>"
      : "";
    setStartLabel("daily-btn", t("daily"));
    var _coinNum = document.getElementById("start-coin-num");
    if (_coinNum) _coinNum.textContent = fmtNum(coinBalance());
    var _coinPill = document.getElementById("start-coin-pill");
    if (_coinPill) _coinPill.setAttribute("aria-label", t("shop"));
    var _dailyBtn = document.getElementById("daily-btn");
    if (_dailyBtn && typeof dailyDoneDate === "function")
      _dailyBtn.classList.toggle("claimable",
        dailyDoneDate() !== localDateStr());
    var friendBtn = document.getElementById("friend-btn");
    if (friendBtn) {
      setStartLabel("friend-btn", t("friendTile"));
      friendBtn.classList.toggle("has-run",
        !!(typeof loadFriendRun === "function" && loadFriendRun()));
    }
    var run = loadRun();
    var canContinue = !!(run && (run.balls.length || run.score > 0 || run.dailyMode));
    document.getElementById("continue-btn").classList.toggle("hidden", !canContinue);
    if (canContinue) {
      var _cont = CONTINUE_TEXT[LANG] || CONTINUE_TEXT.ar;
      setStartLabel("continue-btn", _cont.label);
      var _contScore = document.getElementById("continue-score");
      if (_contScore) _contScore.textContent = _cont.score(run.score);
      document.getElementById("continue-btn")
        .setAttribute("aria-label", t("continueRun")(run.score));
    }
  }
