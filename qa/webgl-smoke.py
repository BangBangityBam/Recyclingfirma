"""Actual shipped WebGL on Chromium with software GL, not an RTX/phone benchmark.
All assets and saves are isolated to the synthetic fixture origin.
"""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
import hashlib
import json
import os
import re
import shutil

root=Path('dist').resolve()
def serve(route):
    file=(root/(urlsplit(route.request.url).path.strip('/') or 'index.html')).resolve()
    if not file.is_relative_to(root) or not file.is_file():return route.fulfill(status=404)
    return route.fulfill(path=file)

with sync_playwright() as pw:
    chromium=pw.chromium.launch(executable_path=None if os.getenv('PLAYWRIGHT_USE_MANAGED') else shutil.which('chromium'),
      args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling'])
    page=chromium.new_page(viewport={'width':1024,'height':768})
    page.route('https://fixture.test/**',serve)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('https://fixture.test/?playtest=1',wait_until='domcontentloaded',timeout=120000)
    page.locator('#start').click(timeout=120000)
    page.locator('#overlay').wait_for(state='hidden',timeout=120000)
    # Never confuse successful Canvas fallback with real WebGL acceptance.
    meta=page.evaluate("""()=>{const c=document.querySelector('#view canvas');
      const gl=c?.getContext('webgl2');if(!gl)return {renderer:null};
      const ext=gl.getExtension('WEBGL_debug_renderer_info');
      return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),width:c.width,height:c.height,lost:gl.isContextLost()}}""")
    assert meta.get('renderer') and not meta['lost'],meta
    print('WebGL renderer',meta,flush=True)
    hall=page.screenshot(timeout=120000)
    # The normal walking camera now uses the same V control as vehicle views.
    # Compare only rendered pixels (not the changing button caption), and return
    # to first person before the unchanged district/weather smoke checks.
    walking_canvas=page.locator('#view canvas').first
    first_person=walking_canvas.screenshot(timeout=120000)
    for caption in ('Von hinten','Orbit'):
        page.keyboard.press('V')
        expect(page.locator('#vehicleCamera')).to_contain_text(caption,timeout=120000)
        page.wait_for_timeout(400)
        exterior=walking_canvas.screenshot(timeout=120000)
        assert hashlib.sha256(exterior).digest()!=hashlib.sha256(first_person).digest(),caption
        assert page.evaluate("()=>{const gl=document.querySelector('#view canvas')?.getContext('webgl2');return !!gl&&!gl.isContextLost()}")
    page.keyboard.press('V')
    expect(page.locator('#vehicleCamera')).to_contain_text('Ich-Perspektive',timeout=120000)
    print('PASS actual on-foot first-person, chase, orbit and return in WebGL',flush=True)
    # Real built hotbar path (all upgrades enabled in the isolated playtest).
    page.keyboard.press('4')
    expect(page.locator('#hint')).to_contain_text('Staubsauger Metall · 0/1000',timeout=120000)
    for material in ('Karton','Papier','Kunststoff','Metall'):
        page.keyboard.press('R')
        expect(page.locator('#hint')).to_contain_text('Staubsauger '+material+' · 0/1000',timeout=120000)
    page.keyboard.press('4')
    print('PASS actual WebGL inventory selection and four vacuum material modes',flush=True)
    page.keyboard.press('F4');page.locator('#playtestQA').wait_for(state='visible',timeout=120000)
    option=page.locator('#qaTeleportTarget option').filter(has_text='A1 ·').first
    page.locator('#qaTeleportTarget').select_option(value=option.get_attribute('value'))
    page.get_by_role('button',name='Ansehen',exact=True).click()
    assert 'Teleport · A1' in page.locator('#playtestQA').inner_text()
    page.get_by_role('button',name='Fertig · F4',exact=True).click()
    page.locator('#playtestQA').wait_for(state='hidden',timeout=120000)
    page.locator('#siteMap').wait_for(state='visible',timeout=120000)
    assert 'NICHT GESPEICHERT' in page.locator('#playtestBadge').inner_text()
    district=page.screenshot(timeout=120000)
    assert hashlib.sha256(hall).digest()!=hashlib.sha256(district).digest()
    page.keyboard.press('F3')
    diag=page.get_by_label('Playtest Leistungsdiagnose')
    diag.wait_for(state='visible',timeout=120000)
    # F3 initially shows 'Sammle Messwerte …'; wait for the real
    # asynchronous frame sample, not merely the appearance of the panel.
    expect(diag).to_contain_text('GPU:',timeout=120000)
    expect(diag).to_contain_text(re.compile(r'FPS aktuell / Ø / 1% low: [0-9]'),timeout=120000)
    text=diag.inner_text()
    assert 'SwiftShader' in text and 'WebGL' in text,text
    print('WebGL diagnostic (software, no hardware claims):',text,flush=True)
    assert not errors,errors
    # Exercise the actual wet-ground shader and rain draw buffer in Chromium.
    # SwiftShader frame timings are only diagnostic; the deterministic budget
    # regression independently verifies the number of extra scene submissions.
    shader_errors=[]
    page.on('console',lambda m: shader_errors.append(m.text) if m.type=='error' and ('Shader Error' in m.text or 'GL_INVALID' in m.text) else None)
    page.keyboard.press('F3')
    dry=page.screenshot(timeout=120000)
    def force_weather(kind):
        page.keyboard.press('F4')
        page.locator('#playtestQA').wait_for(state='visible',timeout=120000)
        page.locator('#qaWeather').select_option(kind)
        page.get_by_role('button',name='Fertig · F4',exact=True).click()
        page.locator('#playtestQA').wait_for(state='hidden',timeout=120000)
        page.wait_for_timeout(1200)
        assert page.evaluate("()=>{const gl=document.querySelector('#view canvas')?.getContext('webgl2');return !!gl&&!gl.isContextLost()}")
        return page.screenshot(timeout=120000)
    rain=force_weather('rain')
    storm=force_weather('storm')
    assert hashlib.sha256(rain).digest()!=hashlib.sha256(dry).digest()
    assert hashlib.sha256(storm).digest()!=hashlib.sha256(rain).digest()
    force_weather('clear')
    assert not errors and not shader_errors,(errors,shader_errors)
    print('PASS actual WebGL rain, thunder and dry recovery; no shader errors or context loss',flush=True)
    page.close()

    # A4 at the actual pedestrian eye height; load only a synthetic saved
    # position so rendering the new heap never touches owner progression.
    stock=chromium.new_page(viewport={'width':1024,'height':768})
    stock.route('https://fixture.test/**',serve)
    stock_errors=[];stock.on('pageerror',lambda e:stock_errors.append(str(e)))
    seed=dict(cash=50,productionLayout=dict(depot=True,bulk=True,industry=True),rampLayout=[True]*9,
              shift=dict(v=1,items=[],player=[72.8,-21.2,0],cart=[6.25,4.1,0],utility=[40,27,0]))
    stock.add_init_script(script='localStorage.setItem("recyclinghalle-playtest-01",'+repr(json.dumps(seed))+');')
    stock.goto('https://fixture.test/?playtest=1',wait_until='domcontentloaded',timeout=120000)
    stock.locator('#start').click(timeout=120000)
    stock.locator('#overlay').wait_for(state='hidden',timeout=120000)
    stock.locator('#siteMap').wait_for(state='visible',timeout=120000)
    assert 'A' in stock.locator('#district').inner_text()
    assert stock.evaluate("()=>{const gl=document.querySelector('#view canvas')?.getContext('webgl2');return !!gl&&!gl.isContextLost()}")
    view=stock.screenshot(timeout=120000);assert hashlib.sha256(view).digest() not in (hashlib.sha256(hall).digest(),hashlib.sha256(district).digest())
    stock.keyboard.press('F3');stock_diag=stock.get_by_label('Playtest Leistungsdiagnose')
    stock_diag.wait_for(state='visible',timeout=120000)
    expect(stock_diag).to_contain_text('GPU:',timeout=120000)
    expect(stock_diag).to_contain_text(re.compile(r'FPS aktuell / Ø / 1% low: [0-9]'),timeout=120000)
    print('A4 stockyard real renderer (software measurements only):',stock_diag.inner_text(),flush=True)
    assert not stock_errors,stock_errors
    chromium.close()
print('PASS actual WebGL startup, hall, district teleport, minimap, diagnostics and seeded A4 stockyard')
