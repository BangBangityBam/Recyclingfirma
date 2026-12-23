"""Measure the exact built web game through Chromium on an isolated local fixture.
Usage: python qa/browser-performance.py /path/to/dist [--seconds=12] [--browser=PATH] [--software]
No browser/account saves are used. Software-renderer measurements are not Windows benchmarks.
"""
import json, math, statistics, shutil, sys
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
dist=Path(sys.argv[1]).resolve()
duration=int(next((x.split('=')[1] for x in sys.argv[2:] if x.startswith('--seconds=')),12))
def serve(route):
    path=(dist/(urlsplit(route.request.url).path.lstrip('/') or 'index.html')).resolve()
    if not path.is_relative_to(dist) or not path.is_file():
        route.fulfill(status=404); return
    route.fulfill(path=path)
with sync_playwright() as pw:
    browser_path=next((x.split('=',1)[1] for x in sys.argv[2:] if x.startswith('--browser=')),None)
    browser=pw.chromium.launch(executable_path=browser_path or shutil.which('chromium') or None,args=(['--enable-unsafe-swiftshader','--use-angle=swiftshader'] if '--software' in sys.argv else [])+['--disable-background-timer-throttling','--disable-renderer-backgrounding'])
    for reduced in (False,True):
        ctx=browser.new_context(viewport={'width':1920,'height':1080},device_scale_factor=1)
        page=ctx.new_page()
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.route('https://recycling-fixture.test/**',serve)
        page.add_init_script('''window.__qaFrames = [];window.__qaActive=false;let prev;function capture(t){if(window.__qaActive&&prev!==undefined)window.__qaFrames.push(t-prev);prev=t;requestAnimationFrame(capture)}requestAnimationFrame(capture);''')
        if reduced:
            page.add_init_script("""localStorage.setItem('recyclinghalle-settings-01',JSON.stringify({volume:0,music:0,sensitivity:100,bob:true,lowRes:true}))""")
        page.goto('https://recycling-fixture.test/?playtest=1',wait_until='domcontentloaded',timeout=120000)
        page.locator('#start').click(timeout=120000)
        page.locator('#overlay').wait_for(state='hidden',timeout=120000)
        page.wait_for_timeout(3500)
        meta=page.evaluate('''()=>{const c=document.querySelector('#view canvas');let gl;try{gl=c.getContext('webgl2')||c.getContext('webgl')}catch{}let gpu=gl?.getParameter(gl.RENDERER);const ext=gl?.getExtension('WEBGL_debug_renderer_info');if(ext)gpu=gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);return{width:c.width,height:c.height,renderer:gpu??'Canvas or unavailable',title:document.querySelector('#gameTitle')?.textContent,stock:document.querySelector('#hud')?.innerText?.match(/Teile am Boden[^\\n]*/)?.[0]??null}}''')
        page.evaluate('window.__qaFrames=[];window.__qaActive=true')
        page.wait_for_timeout(duration*1000)
        f=page.evaluate('window.__qaActive=false;window.__qaFrames.slice(1)')
        if not f: raise RuntimeError('No animation frames')
        p=sorted(f)
        count=max(1,math.ceil(len(p)*.01))
        result={**meta,'reduced':reduced,'frames':len(f),'measured_seconds':sum(f)/1000,'avg_fps':1000/statistics.mean(f),'p95_ms':p[math.ceil(.95*len(p))-1],'p99_ms':p[math.ceil(.99*len(p))-1],'one_percent_low_fps':1000/statistics.mean(p[-count:]),'errors':errors}
        print(json.dumps(result,ensure_ascii=False),flush=True)
        ctx.close()
    browser.close()
