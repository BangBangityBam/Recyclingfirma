"""Actual shipped WebGL on Chromium with software GL, not an RTX/phone benchmark.
All assets and saves are isolated to the synthetic fixture origin.
"""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
import hashlib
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
    chromium.close()
print('PASS actual WebGL startup, hall, district teleport, minimap and diagnostics')
