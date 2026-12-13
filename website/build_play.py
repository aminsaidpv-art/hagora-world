#!/usr/bin/env python3
"""Build web-playable «عالم هجورة» at site/play/ from merge-game/index.html.
Externalizes embedded base64 (sprites -> WebP, music/SFX -> mp3 files)
so no file exceeds Cloudflare Pages' 25MB limit. Reproducible."""
import base64, hashlib, io, json, os, re, shutil
from PIL import Image

SRC = '/home/hatch/workspace/merge-game/index.html'
OUT = '/home/hatch/workspace/hagora-website/site/play'
ASSETS = os.path.join(OUT, 'assets')

html = open(SRC, encoding='utf-8').read()
if os.path.isdir(OUT):
    shutil.rmtree(OUT)
os.makedirs(os.path.join(ASSETS, 'sprites'))
os.makedirs(os.path.join(ASSETS, 'sfx'))

def rep(old, new, count=1):
    global html
    assert html.count(old) == count, (html.count(old), old[:100])
    html = html.replace(old, new, count)

# --- music ---
m = re.search(r'<script>var MUSIC_B64 = "([A-Za-z0-9+/=]+)";</script>', html)
assert m, 'music not found'
music_data = base64.b64decode(m.group(1))
os.makedirs(os.path.join(ASSETS, 'music'), exist_ok=True)
nchunks = 0
for i in range(0, len(music_data), 60000):
    open(os.path.join(ASSETS, 'music', f'{nchunks:02d}.bin'), 'wb').write(music_data[i:i+60000])
    nchunks += 1
html = html[:m.start()] + f'<script>var MUSIC_CHUNKS = {nchunks};</script>' + html[m.end():]
rep('''  var music = null;
  function ensureMusic() {
    if (!music && typeof MUSIC_B64 !== "undefined") {
      music = new Audio("data:audio/mpeg;base64," + MUSIC_B64);
      music.loop = true;
      music.preservesPitch = false; // let pitch rise with tempo when tense
      music.webkitPreservesPitch = false;
    }
    return music;
  }''',
    '''  var music = null;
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
  }''')

# --- SFX ---
m = re.search(r'var SFX_B64 = \{([^}]*)\};', html)
assert m, 'sfx not found'
sfx = dict(re.findall(r'(\w+): "([A-Za-z0-9+/=]+)"', m.group(1)))
for key, b64 in sfx.items():
    open(os.path.join(ASSETS, 'sfx', key + '.mp3'), 'wb').write(base64.b64decode(b64))
urls = ', '.join(f'{k}: "assets/sfx/{k}.mp3"' for k in sfx)
html = html[:m.start()] + f'var SFX_URLS = {{ {urls} }};' + html[m.end():]
rep('''    if (sfxPending[key] || typeof SFX_B64 === "undefined" || !SFX_B64[key]) return;
    sfxPending[key] = true;
    try {
      var bin = atob(SFX_B64[key]);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      audioCtx.decodeAudioData(bytes.buffer, function (buf) {
        sfxBuffers[key] = buf; delete sfxPending[key];
        if (done) done(buf);
      }, function () { delete sfxPending[key]; });
    } catch (e) { delete sfxPending[key]; }''',
    '''    if (sfxPending[key] || typeof SFX_URLS === "undefined" || !SFX_URLS[key]) return;
    sfxPending[key] = true;
    fetch(SFX_URLS[key]).then(function (r) { return r.arrayBuffer(); })
      .then(function (buf) { return audioCtx.decodeAudioData(buf); })
      .then(function (buf) {
        sfxBuffers[key] = buf; delete sfxPending[key];
        if (done) done(buf);
      }).catch(function () { delete sfxPending[key]; });''')
rep('''    if (!audioCtx || typeof SFX_B64 === "undefined") return;
    Object.keys(SFX_B64).forEach(function (key) { decodeStageSample(key); });''',
    '''    if (!audioCtx || typeof SFX_URLS === "undefined") return;
    Object.keys(SFX_URLS).forEach(function (key) { decodeStageSample(key); });''')

# --- start planet image ---
m = re.search(r'(<img id="start-planet" src=")data:image/png;base64,([A-Za-z0-9+/=]+)(")', html)
assert m, 'planet not found'
im = Image.open(io.BytesIO(base64.b64decode(m.group(2)))).convert('RGBA')
im.thumbnail((512, 512))
im.save(os.path.join(ASSETS, 'planet.webp'), 'WEBP', quality=88)
html = html[:m.start()] + m.group(1) + 'assets/planet.webp' + m.group(3) + html[m.end():]

# --- sprites: PNG data URIs -> WebP files, URLs in ANIMAL_SPRITES ---
m = re.search(r'var ANIMAL_SPRITES = (\{.*\});\n', html)
assert m, 'sprites not found'
sprites = json.loads(m.group(1))
total = 0
for idx, (name, variants) in enumerate(sprites.items()):
    for variant, uri in variants.items():
        assert uri.startswith('data:image/png;base64,'), (name, variant)
        fname = f'{idx:02d}-{variant}.webp'
        path = os.path.join(ASSETS, 'sprites', fname)
        cache = '/home/hatch/workspace/hagora-website/sprite-cache'
        os.makedirs(cache, exist_ok=True)
        cpath = os.path.join(cache, fname)
        if not os.path.exists(cpath):
            im = Image.open(io.BytesIO(base64.b64decode(uri.split(',', 1)[1]))).convert('RGBA')
            im.save(cpath, 'WEBP', quality=85, method=6)
        shutil.copy(cpath, path)
        total += os.path.getsize(path)
        variants[variant] = 'assets/sprites/' + fname
html = html[:m.start()] + 'var ANIMAL_SPRITES = ' + json.dumps(sprites, ensure_ascii=False) + ';\n' + html[m.end():]
print('sprites', sum(len(v) for v in sprites.values()), 'webp bytes', total)

# --- lazy sprite loading (was: create all 792 Images at once) ---
rep('''  var spriteImgs = {};
  Object.keys(ANIMAL_SPRITES).forEach(function (name) {
    spriteImgs[name] = {};
    Object.keys(ANIMAL_SPRITES[name]).forEach(function (v) {
      var img = new Image();
      img.src = ANIMAL_SPRITES[name][v];
      spriteImgs[name][v] = img;
    });
  });''',
    '''  var spriteImgs = {};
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
  Object.keys(ANIMAL_SPRITES).forEach(function (name) { spriteImg(name, "base"); });''')
rep('''  function animalSprite(f, b, seed, expr) {
    var set = spriteImgs[f.name];''',
    '''  function animalSprite(f, b, seed, expr) {
    var set = ANIMAL_SPRITES[f.name];''')
rep('''    var img = set[v];
    return img && img.complete && img.naturalWidth ? img : null;''',
    '''    var img = spriteImg(f.name, v);
    return img && img.complete && img.naturalWidth ? img : null;''')

# --- keyboard: A/D + Enter too, no page scroll on arrows/space ---
rep('''    if (e.key === "ArrowLeft") aimX = Math.max(0, aimX - 18);
    else if (e.key === "ArrowRight") aimX = Math.min(W, aimX + 18);
    else if (e.key === " " || e.key === "ArrowDown") { e.preventDefault(); drop(); }''',
    '''    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "ArrowLeft" || k === "a") { e.preventDefault(); aimX = Math.max(0, aimX - 18); }
    else if (k === "ArrowRight" || k === "d") { e.preventDefault(); aimX = Math.min(W, aimX + 18); }
    else if (k === " " || k === "ArrowDown" || k === "Enter") { e.preventDefault(); drop(); }''')

# --- web meta: title/description/OG/favicon, home link ---
rep('<title>عالم هجورة</title>',
    '''<title>العب عالم هجورة — لعبة دمج للأطفال</title>
<meta name="description" content="العب عالم هجورة مجانًا في المتصفح: لعبة دمج مبهجة للأطفال في ثماني مراحل و88 شكلًا لطيفًا، بالعربية والإنجليزية.">
<link rel="icon" href="../favicon.png">
<meta property="og:title" content="عالم هجورة — العب الآن">
<meta property="og:description" content="لعبة دمج مبهجة للأطفال في ثماني مراحل و88 شكلًا لطيفًا. العب مجانًا في المتصفح!">
<meta property="og:image" content="https://hagora-world.pages.dev/img/og.jpg">
<meta property="og:url" content="https://hagora-world.pages.dev/play/">
<link rel="manifest" href="../manifest.webmanifest">
<meta name="theme-color" content="#fff3d6">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="عالم هجورة">
<link rel="apple-touch-icon" href="../img/apple-touch-icon.png">''')

# --- PWA install button on start screen (Phase 3) ---
rep('      <div class="stats-card">',
    '''      <button id="install-btn" class="ghost-btn" type="button" data-install-btn hidden
        style="background:linear-gradient(180deg,#ffa94d,#f76707);color:#fff;font-weight:900;padding:10px 22px">📲 ثبّت اللعبة</button>
      <p data-ios-help hidden style="max-width:320px;font-size:13px;font-weight:700;background:#fff3bf;border:2px solid #ffd43b;border-radius:14px;padding:8px 12px"></p>
      <div class="stats-card">''')

# --- audit fixes 2026-12-13 ---
rep('    var scale = maxW / W;',
    '    var scale = Math.min(maxW / W, availH / 560); // fit height too (desktop)')
rep('else tiltStatusKey = "tiltDenied"; tiltStatus.textContent = t("tiltDenied");',
    'else { tiltStatusKey = "tiltDenied"; tiltStatus.textContent = t("tiltDenied"); }')
rep('(locked ? t("notReachedYet") : t("reachedBefore"))',
    '((locked || reachedBefore < i) ? t("notReachedYet") : t("reachedBefore"))')
rep("""'<div class="m-prog">' + fmtNum(v) + " / " + fmtNum(m.goal)""",
    """'<div class="m-prog"><span dir="ltr">' + fmtNum(v) + " / " + fmtNum(m.goal) + "</span>\"""")
rep("""navigator.share({ text: text }).catch(function () {});""",
    """navigator.share({ text: text }).catch(function () {
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(text).then(function () {
            var btn = document.getElementById("share-btn");
            var old = btn.textContent; btn.textContent = t("copied");
            setTimeout(function () { btn.textContent = old; }, 1600);
          }).catch(function () {});
      });""")
rep("""popups.push({ x: W / 2, y: 240, text: t("copied"), life: 1.4 });""",
    """var btn2 = document.getElementById("share-btn");
        var old2 = btn2.textContent; btn2.textContent = t("copied");
        setTimeout(function () { btn2.textContent = old2; }, 1600);""")
rep('  #start-chain { font-size: 13px; letter-spacing: 0; max-width: 100%; overflow: hidden; }',
    """  #start-chain { font-size: 13px; letter-spacing: 0; max-width: 100%; overflow: hidden; }
  #evolution { max-width: calc(100vw - 16px); }
  #evolution img { width: 22px; height: 22px; }
  @media (max-width: 400px) {
    #evolution { font-size: 13px; gap: 1px; padding: 4px 6px; }
    #evolution img { width: 18px; height: 18px; }
    #evolution .arrow { font-size: 9px; }
    #start-chain { font-size: 11px; }
  }""")

assert 'data:image' not in html and 'MUSIC_B64' not in html and 'SFX_B64' not in html

# Split CSS/JS into <65KB files (Cloudflare connector upload arg limit;
# also better caching / PWA structure). Top-level script: sequential
# files at balanced-brace line boundaries preserve semantics.
def split_js(code, limit=60000):
    lines = code.splitlines(True)
    chunks, cur, depth = [], '', 0
    i = 0
    # precompute depth after each line with a small scanner
    depths = []
    d = 0; state = None; esc = False
    for line in lines:
        j = 0
        while j < len(line):
            c = line[j]; nxt = line[j+1] if j + 1 < len(line) else ''
            if state == 'line':
                if c == '\n': state = None
            elif state == 'block':
                if c == '*' and nxt == '/': state = None; j += 1
            elif state in ('"', "'", '`'):
                if esc: esc = False
                elif c == '\\': esc = True
                elif c == state: state = None
            else:
                if c == '/' and nxt == '/': state = 'line'; j += 1
                elif c == '/' and nxt == '*': state = 'block'; j += 1
                elif c in ('"', "'", '`'): state = c
                elif c in '({[': d += 1
                elif c in ')}]': d -= 1
            j += 1
        depths.append(d)
    for line, d in zip(lines, depths):
        cur += line
        if len(cur.encode()) > limit and d == 0:
            chunks.append(cur); cur = ''
    if cur: chunks.append(cur)
    return chunks

m = re.search(r'<style>(.*?)</style>', html, re.S)
open(os.path.join(ASSETS, 'game.css'), 'w', encoding='utf-8').write(m.group(1))
css_v = hashlib.md5(m.group(1).encode()).hexdigest()[:8]
html = html[:m.start()] + f'<link rel="stylesheet" href="assets/game.css?v={css_v}">' + html[m.end():]

scripts = list(re.finditer(r'<script>(.*?)</script>', html, re.S))
main = scripts[-1]
code = main.group(1)
# unwrap the browser-only block so top-level splitting preserves scope
assert 'if (typeof document !== "undefined") {' in code
code = code.replace('if (typeof document !== "undefined") {', '', 1)
assert code.rstrip().endswith('}')
code = code.rstrip()[:code.rstrip().rfind('}')] + '\n'
chunks = split_js(code)
tags = ''
for i, ch in enumerate(chunks):
    open(os.path.join(ASSETS, f'game-{i}.js'), 'w', encoding='utf-8').write(ch)
    v = hashlib.md5(ch.encode()).hexdigest()[:8]
    tags += f'<script src="assets/game-{i}.js?v={v}"></script>\n'
html = html[:main.start()] + tags + '<script src="../pwa.js" defer></script>' + chr(10) + html[main.end():]
print('js chunks', [len(c.encode()) for c in chunks])
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)

# cache headers: assets immutable-ish, html fresh (PWA-ready structure)
open('/home/hatch/workspace/hagora-website/site/_headers', 'w').write(
    '/play/assets/*\n  Cache-Control: public, max-age=604800\n'
    '/img/*\n  Cache-Control: public, max-age=604800\n')

sizes = []
for root, _, fs in os.walk(OUT):
    for f in fs:
        p = os.path.join(root, f)
        sizes.append((os.path.getsize(p), os.path.relpath(p, OUT)))
print('play files', len(sizes), 'total MB', round(sum(s for s, _ in sizes) / 1e6, 2),
      'largest', max(sizes))
