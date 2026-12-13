#!/usr/bin/env python3
"""Phase 3 PWA tests: manifest, SW, offline play, install UI, iOS fallback."""
from playwright.sync_api import sync_playwright
import os, threading, http.server, json
SITE = '/home/hatch/workspace/hagora-website/site'
os.chdir(SITE)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def translate_path(self, path):
        p = super().translate_path(path)
        clean = path.split('?')[0]
        if clean in ('/privacy', '/offline'):
            return os.path.join(SITE, clean[1:] + '.html')
        return p
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8766), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
shots = '/home/hatch/workspace/hagora-website/shots/'
errors = []
CHROME = '/home/hatch/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome'

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])

    # --- main flow: SW registers, precaches, offline play ---
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True)
    pg = ctx.new_page()
    pg.on('console', lambda m: errors.append(m.type + ': ' + m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    pg.goto('http://127.0.0.1:8766/play/')
    pg.wait_for_timeout(3000)
    sw = pg.evaluate("""async () => {
      const reg = await navigator.serviceWorker.getRegistration('/');
      const keys = await caches.keys();
      let counts = {};
      for (const k of keys) counts[k] = (await (await caches.open(k)).keys()).length;
      return {scope: reg && reg.scope, state: reg && reg.active && reg.active.state,
              controller: !!navigator.serviceWorker.controller, counts};
    }""")
    print('SW', sw)
    man = pg.evaluate("""async () => {
      const r = await fetch('/manifest.webmanifest');
      return {status: r.status, type: r.headers.get('content-type'), body: await r.json()};
    }""")
    print('MANIFEST', man['status'], man['type'], man['body']['name'],
          man['body']['start_url'], man['body']['display'],
          [i['sizes'] + '/' + i['purpose'] for i in man['body']['icons']])
    # play online first (caches expressions/sfx/music at runtime)
    pg.click('#play'); pg.wait_for_timeout(600); pg.click('#start-stage')
    pg.wait_for_timeout(2500)
    for i in range(4):
        pg.keyboard.press('ArrowLeft' if i % 2 else 'ArrowRight')
        pg.keyboard.press(' '); pg.wait_for_timeout(700)
    music_on = pg.evaluate("""() => { const a = document.querySelector('audio');
      return a ? {paused: a.paused, t: a.currentTime} : 'no-audio-el'; }""")
    print('MUSIC online (element may be JS-only):', music_on)
    runtime = pg.evaluate("""async () => {
      const c = await caches.open('hagora-runtime-v1');
      const ks = await c.keys();
      const kinds = {};
      ks.forEach(r => { const u = new URL(r.url).pathname;
        const k = u.includes('/music/') ? 'music' : u.includes('/sfx/') ? 'sfx'
          : u.includes('/sprites/') ? 'sprites' : 'other';
        kinds[k] = (kinds[k] || 0) + 1; });
      return kinds;
    }""")
    print('RUNTIME CACHE', runtime)

    # --- offline reload + play ---
    ctx.set_offline(True)
    pg.reload(); pg.wait_for_timeout(2500)
    print('OFFLINE title', pg.title(),
          'start visible', pg.evaluate("!document.getElementById('start-screen').classList.contains('hidden')"))
    pg.click('#play'); pg.wait_for_timeout(600); pg.click('#start-stage')
    pg.wait_for_timeout(1500)
    for i in range(6):
        pg.keyboard.press('ArrowRight' if i % 2 else 'ArrowLeft')
        pg.keyboard.press(' '); pg.wait_for_timeout(700)
    pg.wait_for_timeout(1500)
    print('OFFLINE score', pg.evaluate("document.getElementById('score').textContent"))
    pg.screenshot(path=shots + 'pwa-offline-game.png')
    # offline homepage + unknown path fallback
    pg.goto('http://127.0.0.1:8766/'); pg.wait_for_timeout(1200)
    print('OFFLINE home title', pg.title())
    ctx.set_offline(False)
    ctx.close()

    # --- install UI: fake beforeinstallprompt, ar/en, mobile/desktop ---
    for lang, w, h, name in [('ar', 390, 844, 'mobile'), ('en', 1280, 800, 'desktop'),
                             ('ar', 360, 640, 'small')]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=(name != 'desktop'))
        pg = ctx.new_page()
        pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
        pg.goto('http://127.0.0.1:8766/')
        pg.evaluate(f"localStorage.setItem('hagora-lang','{lang}')")
        pg.reload(); pg.wait_for_timeout(1500)
        pg.evaluate("""() => {
          const e = new Event('beforeinstallprompt');
          e.prompt = () => { window.__prompted = true; };
          e.userChoice = Promise.resolve({outcome: 'accepted'});
          window.dispatchEvent(e);
        }""")
        pg.wait_for_timeout(400)
        btn = pg.evaluate("""() => { const b = document.querySelector('[data-install-btn]');
          return {hidden: b.hidden, text: b.textContent}; }""")
        print('INSTALL home', lang, name, btn)
        pg.screenshot(path=f'{shots}pwa-install-home-{lang}-{name}.png')
        pg.click('[data-install-btn]'); pg.wait_for_timeout(400)
        print('  prompted', pg.evaluate("!!window.__prompted"),
              'hidden after choice', pg.evaluate("document.querySelector('[data-install-btn]').hidden"))
        # play page start screen with install button visible
        pg.goto('http://127.0.0.1:8766/play/'); pg.wait_for_timeout(1800)
        pg.evaluate("""() => {
          const e = new Event('beforeinstallprompt');
          e.prompt = () => {}; e.userChoice = Promise.resolve({outcome:'dismissed'});
          window.dispatchEvent(e);
        }""")
        pg.wait_for_timeout(400)
        print('INSTALL play', lang, name, pg.evaluate(
            "() => { const b=document.getElementById('install-btn');"
            " return {hidden:b.hidden, text:b.textContent,"
            " overflow: document.documentElement.scrollWidth-document.documentElement.clientWidth}; }"))
        pg.screenshot(path=f'{shots}pwa-install-play-{lang}-{name}.png')
        ctx.close()

    # --- iOS fallback ---
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True,
                        user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) '
                                   'AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 '
                                   'Mobile/15E148 Safari/604.1')
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    pg.goto('http://127.0.0.1:8766/'); pg.wait_for_timeout(1500)
    print('IOS btn', pg.evaluate(
        "() => { const b=document.querySelector('[data-install-btn]');"
        " return {hidden:b.hidden, text:b.textContent}; }"))
    pg.click('[data-install-btn]'); pg.wait_for_timeout(300)
    print('IOS help', pg.evaluate(
        "() => { const el=document.querySelector('[data-ios-help]');"
        " return {hidden:el.hidden, text:el.textContent}; }"))
    pg.screenshot(path=shots + 'pwa-install-ios.png')
    ctx.close()
    b.close()
print('ERRORS', errors[:10], len(errors))
