from playwright.sync_api import sync_playwright
import os
base='file:///home/hatch/workspace/hagora-website/site/'
shots='/home/hatch/workspace/hagora-website/shots/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/home/hatch/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome', args=['--no-sandbox'])
    for lang in ['ar','en']:
        for name,w,h in [('desktop',1280,900),('mobile',390,844)]:
            ctx=b.new_context(viewport={'width':w,'height':h})
            pg=ctx.new_page()
            pg.goto(base+'index.html')
            pg.evaluate(f"localStorage.setItem('hagora-lang','{lang}')")
            pg.reload(); pg.wait_for_timeout(1200)
            overflow=pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            print(lang,name,'overflow',overflow,'title',pg.title())
            pg.screenshot(path=f'{shots}{lang}-{name}.png')
            pg.screenshot(path=f'{shots}{lang}-{name}-full.png',full_page=True)
            ctx.close()
    b.close()
print(os.listdir(shots))
