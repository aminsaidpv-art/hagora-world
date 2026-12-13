#!/usr/bin/env python3
import json, os
ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ROOT, 'site')
stages = json.load(open(os.path.join(ROOT, 'stages.json'), encoding='utf-8'))

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
:root{--ink:#4a3208;--muted:#7a5c2e;--cream:#fff6e0;--card:#fffdf6;--green:#2b9e4b;--orange:#f76707}
body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;background:linear-gradient(180deg,#bfe8ff 0,#fff6e0 340px,#fff6e0 100%);color:var(--ink);line-height:1.7}
a{color:#1864ab}
.wrap{max-width:1120px;margin:0 auto;padding:0 16px}
header{position:sticky;top:0;z-index:10;background:rgba(255,246,224,.94);backdrop-filter:blur(6px);border-bottom:3px solid #ffd43b}
.nav{display:flex;align-items:center;gap:12px;padding:10px 0;flex-wrap:wrap}
.nav img{width:44px;height:44px;border-radius:12px}
.nav .brand{font-weight:900;font-size:1.25rem}
.nav nav{display:flex;gap:6px;flex-wrap:wrap;margin-inline-start:auto}
.nav nav a{text-decoration:none;color:var(--ink);font-weight:700;padding:8px 12px;border-radius:999px;background:#fff3bf;min-height:44px;display:inline-flex;align-items:center}
.lang-toggle{display:flex;background:#ffe8cc;border-radius:999px;padding:3px}
.lang-toggle button{border:0;background:transparent;font:inherit;font-weight:800;padding:8px 16px;border-radius:999px;cursor:pointer;min-height:44px;color:var(--ink)}
.lang-toggle button.active{background:var(--orange);color:#fff}
.hero{text-align:center;padding:44px 0 20px}
.hero .icon{width:170px;height:170px;border-radius:38px;box-shadow:0 14px 34px rgba(90,58,20,.25)}
.hero h1{font-size:clamp(2.4rem,7vw,4rem);font-weight:900;margin-top:14px}
.hero .tag{font-size:clamp(1.05rem,3vw,1.35rem);color:var(--muted);font-weight:700;max-width:640px;margin:8px auto}
.hero-shapes{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:18px 0}
.hero-shapes img{width:clamp(72px,15vw,128px);height:auto;animation:float 3.2s ease-in-out infinite}
.hero-shapes img:nth-child(2n){animation-delay:.5s}.hero-shapes img:nth-child(3n){animation-delay:1s}
@keyframes float{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-14px) rotate(2deg)}}
@media (prefers-reduced-motion:reduce){.hero-shapes img{animation:none}}
.cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:16px 0 8px}
.btn{display:inline-flex;align-items:center;gap:8px;font-weight:900;font-size:1.1rem;padding:14px 30px;border-radius:999px;text-decoration:none;min-height:56px;border:0}
.btn-play{background:linear-gradient(180deg,#51cf66,#2b9e4b);color:#fff;box-shadow:0 6px 0 #1e7a38}
.btn-dl{background:#fff;color:var(--ink);border:3px solid #ffd43b}
.btn-install{background:linear-gradient(180deg,#ffa94d,#f76707);color:#fff;box-shadow:0 6px 0 #c24e02;cursor:pointer;font-family:inherit}
.ios-help{max-width:520px;margin:10px auto 0;background:#fff3bf;border:3px solid #ffd43b;border-radius:18px;padding:12px 16px;font-weight:800}
.badge{background:#ffe066;color:#7a4a00;font-size:.78rem;font-weight:900;padding:2px 10px;border-radius:999px}
section{padding:38px 0 8px;scroll-margin-top:90px}
@media (max-width:640px){header{position:static}section{scroll-margin-top:10px}.nav{gap:8px}.nav nav{flex-wrap:nowrap;overflow-x:auto;max-width:100%}.nav nav a{padding:6px 10px;min-height:40px;white-space:nowrap}.nav img{width:36px;height:36px}.hero .icon{width:130px;height:130px}.hero{padding-top:22px}}
h2{font-size:clamp(1.6rem,4.5vw,2.2rem);font-weight:900;text-align:center;margin-bottom:6px}
.sub{text-align:center;color:var(--muted);font-weight:700;margin-bottom:22px}
.stages{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.stage{background:var(--card);border-radius:24px;padding:18px;border-top:10px solid var(--c);box-shadow:0 6px 18px rgba(90,58,20,.10)}
.stage h3{font-size:1.25rem;font-weight:900}
.stage .goal{color:var(--muted);font-weight:700;font-size:.95rem;margin-bottom:10px}
.chain{display:flex;flex-wrap:wrap;gap:4px;align-items:flex-end}
.chain figure{width:24%;text-align:center}
.chain img{width:100%;height:auto}
.chain figcaption{font-size:.62rem;font-weight:700;color:var(--muted);line-height:1.25;overflow-wrap:anywhere}
.filters{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:18px}
.filters button{font:inherit;font-weight:800;border:3px solid #ffd43b;background:#fff;color:var(--ink);padding:9px 18px;border-radius:999px;cursor:pointer;min-height:48px}
.filters button.active{background:var(--orange);border-color:var(--orange);color:#fff}
.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px}
.gitem{background:var(--card);border-radius:18px;padding:10px 6px;text-align:center;box-shadow:0 4px 12px rgba(90,58,20,.08)}
.gitem img{width:84px;height:84px;object-fit:contain}
.gitem .nm{font-weight:800;font-size:.92rem}
.gitem .st{font-size:.75rem;color:var(--muted);font-weight:700}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.step{background:var(--card);border-radius:24px;padding:22px;text-align:center;box-shadow:0 6px 18px rgba(90,58,20,.10)}
.step img{width:110px;height:110px;object-fit:contain}
.step .num{display:inline-block;background:var(--orange);color:#fff;font-weight:900;width:36px;height:36px;line-height:36px;border-radius:50%;font-size:1.1rem}
.step h3{font-weight:900;margin:8px 0 4px}
.feats{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}
.feat{background:var(--card);border-radius:24px;padding:20px;box-shadow:0 6px 18px rgba(90,58,20,.10)}
.feat .em{font-size:2rem}
.feat h3{font-weight:900;margin:4px 0}
.panel{background:#e7f5ff;border:3px solid #a5d8ff;border-radius:24px;padding:24px}
.panel ul{margin-inline-start:22px;font-weight:700}
.changelog{background:var(--card);border-radius:24px;padding:22px;box-shadow:0 6px 18px rgba(90,58,20,.10)}
.dl-panel{background:var(--card);border:3px solid #ffd43b;border-radius:24px;padding:26px 22px;text-align:center;box-shadow:0 6px 18px rgba(90,58,20,.10)}
.dl-panel .btn{margin:6px 0 14px}
.dl-panel ul{margin-inline-start:22px;text-align:start;font-weight:700;max-width:640px;margin-inline:auto}
.changelog ul{margin-inline-start:22px}
footer{margin-top:44px;background:#4a3208;color:#ffe8cc;padding:28px 0;text-align:center}
footer a{color:#ffd43b;font-weight:800}
.privacy{max-width:760px;margin:0 auto;padding:34px 16px 10px}
.privacy h1{font-size:2rem;font-weight:900;margin-bottom:14px}
.privacy h2{text-align:start;font-size:1.25rem;margin:20px 0 4px}
"""

STR = {
 "ar": {
  "title":"عالم هجورة — لعبة دمج ممتعة للأطفال",
  "desc":"عالم هجورة: لعبة دمج مبهجة للأطفال في ثماني مراحل و88 شكلًا لطيفًا. أسقط العناصر وادمج المتشابه حتى تصنع أكبر شكل!",
  "brand":"عالم هجورة","navStages":"المراحل","navGallery":"الأشكال","navHow":"طريقة اللعب","navFeatures":"المزايا","navParents":"للأهل",
  "tag":"لعبة دمج مبهجة للأطفال: أسقط العناصر، وادمج المتشابه منها، واصنع أكبر شكل في كل مرحلة!",
  "play":"العب الآن","download":"تنزيل للأندرويد","soon":"قريبًا",
  "soonNote":"العب الآن مجانًا في المتصفح على الهاتف والحاسوب، أو ثبّت اللعبة على جهازك لتعمل دون اتصال، أو نزّل تطبيق الأندرويد.",
  "install":"ثبّت اللعبة",
  "stagesH":"ثماني مراحل، ثمانية عوالم","stagesSub":"كل مرحلة لها أشكالها الخاصة، من الأصغر إلى الأكبر. هل تستطيع الوصول إلى الشكل الأكبر في كل مرحلة؟",
  "stageWord":"المرحلة","goal":"الهدف:",
  "galleryH":"معرض الأشكال","gallerySub":"88 شكلًا لطيفًا بوجوه متحركة تعبّر وتضحك وتخاف!",
  "all":"كل المراحل",
  "howH":"طريقة اللعب","howSub":"ثلاث خطوات بسيطة، ومتعة كبيرة!",
  "step1":"أسقط","step1t":"حرّك الشكل يمينًا ويسارًا ثم أسقطه في المكان المناسب.",
  "step2":"ادمج","step2t":"عندما يلمس شكلان متشابهان بعضهما يندمجان ويصنعان شكلًا أكبر.",
  "step3":"اصنع الأكبر","step3t":"تابع الدمج حتى تصنع أكبر شكل في المرحلة، واحذر أن تتجاوز الأشكال خط الخطر!",
  "featH":"مزايا اللعبة","featSub":"أدوات وتحديات ومفاجآت في كل جولة",
  "f1":"أدوات مساعدة","f1t":"مطرقة وقنبلة وتبديل وهزّ وتصغير وتراجع، تكسبها بإنجازاتك.",
  "f2":"تحدي اليوم","f2t":"هدف جديد كل يوم بعدد محدود من الإسقاطات وجائزة عند الفوز.",
  "f3":"مهام وإنجازات","f3t":"أكمل المهام واجمع الأدوات وافتح المراحل واحدة تلو الأخرى.",
  "f4":"ألبوم المجموعات","f4t":"اجمع الأشكال الثمانية والثمانين كلها واعرف كم مرة صنعت كل شكل في كل مرحلة.",
  "f5":"لغتان","f5t":"العربية الفصحى والإنجليزية، بتنسيق كامل في كل لغة.",
  "f6":"أصوات وموسيقى","f6t":"أصوات حقيقية مبهجة لكل مرحلة وموسيقى مرحة ترافق اللعب.",
  "f7":"تثبيت ودون اتصال","f7t":"ثبّت اللعبة على شاشتك الرئيسية والعب في أي وقت، حتى دون اتصال بالإنترنت.",
  "parentsH":"للأهل","parentsSub":"لعبة آمنة ومبهجة لأطفالكم",
  "p1":"دون إعلانات ودون مشتريات داخل اللعبة.",
  "p2":"لا تُجمع بيانات شخصية، وتقدم اللعب يُحفظ على الجهاز فقط.",
  "p3":"تنمّي التخطيط والملاحظة عند الأطفال بطريقة مرحة.",
  "p4":"وجوه متحركة وأصوات لطيفة تجعل كل شكل شخصية محببة.",
  "changeH":"ما الجديد؟","changeSub":"آخر إصدار: 5.7",
  "c1":"شاشة مراحل مضغوطة ومنسقة دون تمرير.",
  "c2":"كل نصوص اللعبة بالعربية الفصحى.",
  "c3":"زر تغيير لغة في الإعدادات مع إنجليزية كاملة.",
  "c4":"إطلاق الموقع واللعب من المتصفح على الهاتف والحاسوب.",
  "c5":"تثبيت اللعبة على الجهاز واللعب دون اتصال.",
  "c6":"تنزيل تطبيق الأندرويد مباشرة من الموقع.",
  "dlH":"تنزيل تطبيق الأندرويد","dlSub":"الإصدار 5.7 — نحو 26 ميغابايت — يعمل على أندرويد 7 فأحدث",
  "dlBtn":"نزّل التطبيق الآن",
  "dl1":"ثبّت النسخة الجديدة فوق النسخة السابقة، وسيُحفظ تقدمك وإعداداتك.",
  "dl2":"إذا طلب الهاتف السماح بالتثبيت من هذا المصدر، فعّل السماح ثم تابع التثبيت.",
  "dl3":"التنزيل مجاني، ودون إعلانات أو مشتريات داخل اللعبة.",
  "feedbackH":"ملاحظاتكم تهمنا","feedbackT":"وسيلة إرسال الملاحظات قادمة قريبًا إلى هذا الموقع. شكرًا لاهتمامكم!",
  "privacy":"سياسة الخصوصية","music":"الموسيقى: «Monkeys Spinning Monkeys» — Kevin MacLeod، مرخصة بموجب CC BY 4.0",
  "rights":"عالم هجورة — لعبة دمج للأطفال"
 },
 "en": {
  "title":"Hagora World — A Fun Merge Game for Kids",
  "desc":"Hagora World: a cheerful merge game for kids with 8 stages and 88 cute shapes. Drop items and merge matching ones to make the biggest shape!",
  "brand":"Hagora World","navStages":"Stages","navGallery":"Shapes","navHow":"How to play","navFeatures":"Features","navParents":"For parents",
  "tag":"A cheerful merge game for kids: drop items, merge matching ones, and make the biggest shape in every stage!",
  "play":"Play now","download":"Download for Android","soon":"Coming soon",
  "soonNote":"Play now for free in your browser on your phone or laptop, install the game on your device to play offline, or download the Android app.",
  "install":"Install the game",
  "stagesH":"Eight stages, eight worlds","stagesSub":"Every stage has its own shapes, from smallest to biggest. Can you reach the biggest shape in each one?",
  "stageWord":"Stage","goal":"Goal:",
  "galleryH":"Shape gallery","gallerySub":"88 cute shapes with animated faces that smile, laugh and get scared!",
  "all":"All",
  "howH":"How to play","howSub":"Three simple steps, lots of fun!",
  "step1":"Drop","step1t":"Move the shape left and right, then drop it in the right spot.",
  "step2":"Merge","step2t":"When two matching shapes touch, they merge into a bigger shape.",
  "step3":"Make the biggest","step3t":"Keep merging until you make the stage's biggest shape — and don't let shapes cross the danger line!",
  "featH":"Game features","featSub":"Tools, challenges and surprises in every run",
  "f1":"Helper tools","f1t":"Hammer, bomb, swap, shake, shrink and undo — earn them with your achievements.",
  "f2":"Daily challenge","f2t":"A new goal every day with limited drops and a prize when you win.",
  "f3":"Missions & achievements","f3t":"Complete missions, collect tools and unlock stages one by one.",
  "f4":"Collection album","f4t":"Collect all 88 shapes and see how many times you made each one in every stage.",
  "f5":"Two languages","f5t":"Modern Standard Arabic and English, fully formatted in each language.",
  "f6":"Sounds & music","f6t":"Real cheerful sounds for every stage and playful music while you play.",
  "f7":"Install & play offline","f7t":"Install the game on your home screen and play anytime, even without an internet connection.",
  "parentsH":"For parents","parentsSub":"A safe, cheerful game for your children",
  "p1":"No ads and no in-game purchases.",
  "p2":"No personal data is collected; game progress is saved only on the device.",
  "p3":"Builds planning and observation skills in a playful way.",
  "p4":"Animated faces and gentle sounds make every shape a lovable character.",
  "changeH":"What's new?","changeSub":"Latest version: 5.7",
  "c1":"Compact, well-formatted stage screen with no scrolling.",
  "c2":"All game text in Modern Standard Arabic.",
  "c3":"Language toggle in Settings with complete English.",
  "c4":"Website launch and browser play on your phone or laptop.",
  "c5":"Install the game on your device and play offline.",
  "c6":"Download the Android app directly from the website.",
  "dlH":"Download the Android app","dlSub":"Version 5.7 — about 26 MB — works on Android 7 and newer",
  "dlBtn":"Download the app now",
  "dl1":"Install the new version over the previous one and your progress and settings will be kept.",
  "dl2":"If your phone asks to allow installs from this source, allow it and continue installing.",
  "dl3":"The download is free, with no ads or in-game purchases.",
  "feedbackH":"We value your feedback","feedbackT":"A way to send feedback is coming soon to this website. Thank you!",
  "privacy":"Privacy policy","music":"Music: “Monkeys Spinning Monkeys” — Kevin MacLeod, licensed under CC BY 4.0",
  "rights":"Hagora World — a merge game for kids"
 }
}

JS = """
const STAGES = __STAGES__;
const STR = __STR__;
let lang = localStorage.getItem('hagora-lang') === 'en' ? 'en' : 'ar';
let filter = 'all';
function t(k){ return STR[lang][k]; }
function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
function render(){
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  document.title = t('title');
  document.querySelector('meta[name=description]').setAttribute('content', t('desc'));
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.getElementById('lang-ar').classList.toggle('active', lang==='ar');
  document.getElementById('lang-en').classList.toggle('active', lang==='en');
  // stages
  document.getElementById('stages').innerHTML = STAGES.map((st,i)=>{
    const goal = st.shapes[10];
    const chain = st.shapes.map(sh =>
      `<figure><img src="${sh.img}" alt="${esc(sh[lang])}" loading="lazy" width="256" height="256"><figcaption>${esc(sh[lang])}</figcaption></figure>`).join('');
    return `<article class="stage" style="--c:${st.color}"><h3>${st.emoji} ${t('stageWord')} ${i+1}: ${esc(st[lang])}</h3>
      <p class="goal">${t('goal')} ${esc(goal[lang])} ${goal.emoji}</p><div class="chain">${chain}</div></article>`;
  }).join('');
  // filters
  const fb = [{id:'all',label:t('all')}].concat(STAGES.map(st=>({id:st.id,label:st.emoji+' '+st[lang]})));
  document.getElementById('filters').innerHTML = fb.map(f =>
    `<button type="button" data-filter="${f.id}" class="${filter===f.id?'active':''}">${esc(f.label)}</button>`).join('');
  document.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', ()=>{ filter=b.dataset.filter; render(); }));
  // gallery
  let items = [];
  STAGES.forEach(st => { if(filter==='all'||filter===st.id) st.shapes.forEach(sh => items.push({sh, st})); });
  document.getElementById('gallery').innerHTML = items.map(({sh,st}) =>
    `<div class="gitem"><img src="${sh.img}" alt="${esc(sh[lang])}" loading="lazy" width="256" height="256">
     <div class="nm">${esc(sh[lang])}</div><div class="st">${st.emoji} ${esc(st[lang])}</div></div>`).join('');
}
document.getElementById('lang-ar').addEventListener('click', ()=>{ lang='ar'; localStorage.setItem('hagora-lang','ar'); render(); });
document.getElementById('lang-en').addEventListener('click', ()=>{ lang='en'; localStorage.setItem('hagora-lang','en'); render(); });
render();
"""

hero_imgs = ''.join(
  f'<img src="img/shapes/{n:02d}.webp" alt="" width="256" height="256">' for n in [11,22,33,44,55,66,77,88])

index = f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{STR['ar']['title']}</title>
<meta name="description" content="{STR['ar']['desc']}">
<meta property="og:type" content="website">
<meta property="og:title" content="عالم هجورة — Hagora World">
<meta property="og:description" content="{STR['ar']['desc']}">
<meta property="og:url" content="https://hagora-world.pages.dev/">
<meta property="og:image" content="https://hagora-world.pages.dev/img/og.jpg">
<link rel="canonical" href="https://hagora-world.pages.dev/">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Hagora World — عالم هجورة">
<meta name="twitter:description" content="{STR['en']['desc']}">
<meta name="twitter:image" content="https://hagora-world.pages.dev/img/og.jpg">
<link rel="icon" href="favicon.png" type="image/png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#fff3d6">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="عالم هجورة">
<style>{CSS}</style>
</head>
<body>
<header><div class="wrap nav">
<img src="img/icon-192.png" alt="">
<span class="brand" data-i18n="brand"></span>
<nav>
<a href="#stages-sec" data-i18n="navStages"></a>
<a href="#gallery-sec" data-i18n="navGallery"></a>
<a href="#how-sec" data-i18n="navHow"></a>
<a href="#features-sec" data-i18n="navFeatures"></a>
<a href="#parents-sec" data-i18n="navParents"></a>
</nav>
<div class="lang-toggle" role="group" aria-label="Language">
<button type="button" id="lang-ar">العربية</button>
<button type="button" id="lang-en">English</button>
</div>
</div></header>

<main class="wrap">
<div class="hero">
<img class="icon" src="img/icon-512.jpg" alt="عالم هجورة — Hagora World" width="512" height="512">
<h1 data-i18n="brand"></h1>
<p class="tag" data-i18n="tag"></p>
<div class="hero-shapes">{hero_imgs}</div>
<div class="cta">
<a class="btn btn-play" href="play/">▶ <span data-i18n="play"></span></a>
<button type="button" class="btn btn-install" data-install-btn hidden>📲 <span data-i18n="install"></span></button>
<a class="btn btn-dl" href="https://github.com/aminsaidpv-art/hagora-world/releases/download/v5.7/hagora-world-v5.7.apk">⬇ <span data-i18n="download"></span> <span class="badge">v5.7</span></a>
</div>
<p class="ios-help" data-ios-help hidden></p>
<p class="sub" data-i18n="soonNote"></p>
</div>

<section id="stages-sec">
<h2 data-i18n="stagesH"></h2><p class="sub" data-i18n="stagesSub"></p>
<div class="stages" id="stages"></div>
</section>

<section id="gallery-sec">
<h2 data-i18n="galleryH"></h2><p class="sub" data-i18n="gallerySub"></p>
<div class="filters" id="filters"></div>
<div class="gallery" id="gallery"></div>
</section>

<section id="how-sec">
<h2 data-i18n="howH"></h2><p class="sub" data-i18n="howSub"></p>
<div class="steps">
<div class="step"><span class="num">1</span><br><img src="img/shapes/01.webp" alt="" loading="lazy"><h3 data-i18n="step1"></h3><p data-i18n="step1t"></p></div>
<div class="step"><span class="num">2</span><br><img src="img/shapes/03.webp" alt="" loading="lazy"><h3 data-i18n="step2"></h3><p data-i18n="step2t"></p></div>
<div class="step"><span class="num">3</span><br><img src="img/shapes/11.webp" alt="" loading="lazy"><h3 data-i18n="step3"></h3><p data-i18n="step3t"></p></div>
</div>
</section>

<section id="features-sec">
<h2 data-i18n="featH"></h2><p class="sub" data-i18n="featSub"></p>
<div class="feats">
<div class="feat"><div class="em">🛠️</div><h3 data-i18n="f1"></h3><p data-i18n="f1t"></p></div>
<div class="feat"><div class="em">📅</div><h3 data-i18n="f2"></h3><p data-i18n="f2t"></p></div>
<div class="feat"><div class="em">🎯</div><h3 data-i18n="f3"></h3><p data-i18n="f3t"></p></div>
<div class="feat"><div class="em">📖</div><h3 data-i18n="f4"></h3><p data-i18n="f4t"></p></div>
<div class="feat"><div class="em">🌐</div><h3 data-i18n="f5"></h3><p data-i18n="f5t"></p></div>
<div class="feat"><div class="em">🎵</div><h3 data-i18n="f6"></h3><p data-i18n="f6t"></p></div>
<div class="feat"><div class="em">📲</div><h3 data-i18n="f7"></h3><p data-i18n="f7t"></p></div>
</div>
</section>

<section id="parents-sec">
<h2 data-i18n="parentsH"></h2><p class="sub" data-i18n="parentsSub"></p>
<div class="panel"><ul>
<li data-i18n="p1"></li><li data-i18n="p2"></li><li data-i18n="p3"></li><li data-i18n="p4"></li>
</ul></div>
</section>

<section id="download-sec">
<h2 data-i18n="dlH"></h2><p class="sub" data-i18n="dlSub"></p>
<div class="dl-panel">
<a class="btn btn-play" href="https://github.com/aminsaidpv-art/hagora-world/releases/download/v5.7/hagora-world-v5.7.apk">⬇ <span data-i18n="dlBtn"></span> <span class="badge">v5.7</span></a>
<ul><li data-i18n="dl1"></li><li data-i18n="dl2"></li><li data-i18n="dl3"></li></ul>
</div>
</section>

<section>
<h2 data-i18n="changeH"></h2><p class="sub" data-i18n="changeSub"></p>
<div class="changelog"><ul>
<li data-i18n="c1"></li><li data-i18n="c2"></li><li data-i18n="c3"></li><li data-i18n="c4"></li><li data-i18n="c5"></li><li data-i18n="c6"></li>
</ul></div>
</section>

<section>
<h2 data-i18n="feedbackH"></h2><p class="sub" data-i18n="feedbackT"></p>
</section>
</main>

<footer><div class="wrap">
<p data-i18n="rights"></p>
<p><a href="privacy" data-i18n="privacy"></a></p>
<p data-i18n="music"></p>
</div></footer>
<script>{JS.replace('__STAGES__', json.dumps(stages, ensure_ascii=False)).replace('__STR__', json.dumps(STR, ensure_ascii=False))}</script>
<script src="pwa.js" defer></script>
</body>
</html>
"""

privacy = f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>سياسة الخصوصية — عالم هجورة | Privacy Policy — Hagora World</title>
<meta name="description" content="سياسة خصوصية لعبة عالم هجورة. Privacy policy of the Hagora World game.">
<link rel="icon" href="favicon.png" type="image/png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#fff3d6">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="عالم هجورة">
<style>{CSS}</style>
</head>
<body>
<header><div class="wrap nav">
<img src="img/icon-192.png" alt="">
<span class="brand" id="brand"></span>
<nav><a href="./" id="home"></a></nav>
<div class="lang-toggle" role="group" aria-label="Language">
<button type="button" id="lang-ar">العربية</button>
<button type="button" id="lang-en">English</button>
</div>
</div></header>
<main class="privacy" id="content"></main>
<footer><div class="wrap"><p id="music"></p></div></footer>
<script>
const P = {{
 ar: {{brand:'عالم هجورة', home:'الصفحة الرئيسية', music:'الموسيقى: «Monkeys Spinning Monkeys» — Kevin MacLeod، مرخصة بموجب CC BY 4.0',
  html:`<h1>سياسة الخصوصية</h1>
  <p>آخر تحديث: 13 ديسمبر 2026</p>
  <h2>ما البيانات التي نجمعها؟</h2>
  <p>لا تجمع لعبة «عالم هجورة» أي بيانات شخصية، ولا تطلب إنشاء حساب، ولا تعرض إعلانات.</p>
  <h2>أين يُحفظ تقدم اللعب؟</h2>
  <p>يُحفظ تقدم اللعب والإعدادات على جهازك فقط، ولا يُرسل إلى أي خادم. حذف اللعبة أو مسح بياناتها يحذف هذا التقدم.</p>
  <h2>هذا الموقع</h2>
  <p>يحفظ الموقع اختيار اللغة وتقدم اللعب في متصفحك فقط، ولا يستخدم ملفات تعريف ارتباط للتتبع أو الإعلانات. ويستضيف الموقعَ مزودُ الاستضافة Cloudflare، الذي قد يعالج سجلات طلبات تقنية معتادة مثل عنوان IP لأغراض الأمان والتشغيل.</p>
  <h2>الأطفال</h2>
  <p>اللعبة مصممة للأطفال، ولا تجمع عنهم أي معلومات.</p>
  <h2>التغييرات</h2>
  <p>إذا تغيرت هذه السياسة، سنحدّث هذه الصفحة وتاريخ آخر تحديث.</p>`}},
 en: {{brand:'Hagora World', home:'Home', music:'Music: “Monkeys Spinning Monkeys” — Kevin MacLeod, licensed under CC BY 4.0',
  html:`<h1>Privacy Policy</h1>
  <p>Last updated: December 13, 2026</p>
  <h2>What data do we collect?</h2>
  <p>The Hagora World game does not collect any personal data, does not require an account, and shows no ads.</p>
  <h2>Where is game progress saved?</h2>
  <p>Game progress and settings are saved only on your device and are never sent to a server. Deleting the game or clearing its data removes this progress.</p>
  <h2>This website</h2>
  <p>The website saves your language choice and game progress in your browser only. It uses no tracking or advertising cookies. The site is hosted by Cloudflare, which may process standard technical request logs such as IP addresses for security and operation.</p>
  <h2>Children</h2>
  <p>The game is designed for children and collects no information about them.</p>
  <h2>Changes</h2>
  <p>If this policy changes, we will update this page and the last-updated date.</p>`}}
}};
let lang = localStorage.getItem('hagora-lang') === 'en' ? 'en' : 'ar';
function render(){{
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  document.getElementById('brand').textContent = P[lang].brand;
  document.getElementById('home').textContent = P[lang].home;
  document.getElementById('music').textContent = P[lang].music;
  document.getElementById('content').innerHTML = P[lang].html;
  document.getElementById('lang-ar').classList.toggle('active', lang==='ar');
  document.getElementById('lang-en').classList.toggle('active', lang==='en');
}}
document.getElementById('lang-ar').addEventListener('click', ()=>{{ lang='ar'; localStorage.setItem('hagora-lang','ar'); render(); }});
document.getElementById('lang-en').addEventListener('click', ()=>{{ lang='en'; localStorage.setItem('hagora-lang','en'); render(); }});
render();
</script>
<script src="pwa.js" defer></script>
</body>
</html>
"""

import re as _re
def _fill(m):
    return m.group(1) + STR['ar'].get(m.group(2), '') + m.group(3)
index = _re.sub(r'(<[^>]*data-i18n="(\w+)"[^>]*>)(</)', lambda m: m.group(1)+STR['ar'].get(m.group(2),'')+m.group(3), index)
os.makedirs(SITE, exist_ok=True)
open(os.path.join(SITE, 'index.html'), 'w', encoding='utf-8').write(index)
open(os.path.join(SITE, 'privacy.html'), 'w', encoding='utf-8').write(privacy)
open(os.path.join(SITE, 'robots.txt'), 'w').write("User-agent: *\nAllow: /\nSitemap: https://hagora-world.pages.dev/sitemap.xml\n")
open(os.path.join(SITE, 'sitemap.xml'), 'w').write(
"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://hagora-world.pages.dev/</loc></url>
  <url><loc>https://hagora-world.pages.dev/play/</loc></url>
  <url><loc>https://hagora-world.pages.dev/privacy</loc></url>
</urlset>
""")
open(os.path.join(SITE, '404.html'), 'w', encoding='utf-8').write('''<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>الصفحة غير موجودة — عالم هجورة</title><link rel="icon" href="/favicon.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="theme-color" content="#fff3d6"><link rel="apple-touch-icon" href="/img/apple-touch-icon.png"></head><body style="font-family:Tahoma,Arial,sans-serif;background:#fff6e0;color:#4a3208;text-align:center;padding:60px 20px"><h1>🍉 الصفحة غير موجودة</h1><p>Page not found</p><p><a href="/" style="font-weight:900;color:#1864ab">العودة إلى الصفحة الرئيسية — Back home</a></p><p><a href="/play/" style="font-weight:900;color:#2b9e4b">العب الآن — Play now</a></p></body></html>''')
print('site built', len(index), len(privacy))
