from playwright.sync_api import sync_playwright
import os, threading, http.server, functools
os.chdir('/home/hatch/workspace/hagora-website/site')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765), Q)
threading.Thread(target=srv.serve_forever,daemon=True).start()
shots='/home/hatch/workspace/hagora-website/shots/'
errors=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/home/hatch/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for lang in ['ar','en']:
        for name,w,h in [('desktop',1280,800),('mobile',390,844),('small',360,640)]:
            if lang=='en' and name=='small': continue
            ctx=b.new_context(viewport={'width':w,'height':h},has_touch=(name!='desktop'))
            pg=ctx.new_page()
            pg.on('console',lambda m: errors.append(m.type+': '+m.text) if m.type in ('error',) else None)
            pg.on('pageerror',lambda e: errors.append('pageerror: '+str(e)))
            pg.goto('http://127.0.0.1:8765/play/')
            pg.evaluate(f"""() => {{ const s=JSON.parse(localStorage.getItem('suika-settings')||'{{}}'); s.lang='{lang}'; localStorage.setItem('suika-settings',JSON.stringify(s)); }}""")
            pg.reload(); pg.wait_for_timeout(2500)
            ov=pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
            print(lang,name,'overflow',ov,'title',pg.title())
            pg.screenshot(path=f'{shots}play-{lang}-{name}-start.png')
            # start game: click play button
            pg.click('#play'); pg.wait_for_timeout(600); pg.click('#start-stage'); pg.wait_for_timeout(1200)
            # drop several via keyboard space + arrows, and canvas click
            box=pg.evaluate("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()")
            for i in range(6):
                pg.keyboard.press('ArrowLeft' if i%2 else 'ArrowRight')
                pg.keyboard.press(' ')
                pg.wait_for_timeout(700)
            pg.mouse.click(box['x']+box['w']*0.5, box['y']+box['h']*0.4)
            pg.wait_for_timeout(1500)
            score=pg.evaluate("document.querySelector('#score') ? document.querySelector('#score').textContent : '?'")
            print(lang,name,'score-el',score)
            pg.screenshot(path=f'{shots}play-{lang}-{name}-game.png')
            ctx.close()
    b.close()
print('ERRORS',errors[:10],len(errors))
