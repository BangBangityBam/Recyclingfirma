"""Actual Chromium DOM lifecycle integration. Visibility is simulated in an
isolated fixture; deterministic game regression proves exact 250 ms timing.
"""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
import json
import os
import re
import shutil
root=Path('dist').resolve()
def serve(route):
    f=(root/(urlsplit(route.request.url).path.strip('/') or 'index.html')).resolve()
    if not f.is_relative_to(root) or not f.is_file(): return route.fulfill(status=404)
    route.fulfill(path=f)

def hidden(page,state):
    page.evaluate("""state=>{
      if(state)Object.defineProperty(document,'hidden',{configurable:true,value:true});
      else delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    }""",state)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=None if os.getenv('PLAYWRIGHT_USE_MANAGED') else shutil.which('chromium'),args=['--disable-webgl','--no-sandbox'])
    p=browser.new_page(viewport={'width':1024,'height':768},accept_downloads=True)
    p.route('https://fixture.test/**',serve)
    errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto('https://fixture.test/?playtest=1')
    p.locator('#start').click(timeout=120000)
    p.locator('#overlay').wait_for(state='hidden')
    p.keyboard.press('F3')
    diag=p.get_by_label('Playtest Leistungsdiagnose')
    expect(diag).to_contain_text(re.compile(r'FPS aktuell / Ø / 1% low: [0-9]'),timeout=120000)
    hidden(p,True)
    expect(diag).to_contain_text('Sammle neue Messwerte nach Unterbrechung',timeout=5000)
    p.wait_for_timeout(5000)
    hidden(p,False)
    expect(diag).to_contain_text(re.compile(r'FPS aktuell / Ø / 1% low: [0-9]'),timeout=120000)
    with p.expect_download(timeout=15000) as info:
        p.keyboard.press('Shift+F3')
    data=json.loads(info.value.path().read_text())
    assert data['state']=='active' and data['timing']['samples']>0,data
    assert data['timing']['worstMs']<5000,'5 second synthetic hidden interval leaked into actual F3 JSON'
    print('actual F3 export after synthetic five-second hidden interval:',data['timing'],flush=True)
    p.keyboard.press('F3');p.keyboard.press('F4')
    panel=p.locator('#playtestQA');panel.wait_for(state='visible')
    panel.get_by_role('button',name='Benchmark starten',exact=True).click()
    expect(panel).to_contain_text('Benchmark Halle',timeout=15000)
    hidden(p,True)
    expect(panel).to_contain_text('Benchmark nach Unterbrechung neu gestartet',timeout=5000)
    p.wait_for_timeout(500)
    hidden(p,False)
    expect(panel).to_contain_text(re.compile(r'Benchmark Halle · (?:[1-9]|[1-4][0-9])/300'),timeout=15000)
    panel.get_by_role('button',name='Abbrechen',exact=True).click()
    panel.get_by_role('button',name='Fertig · F4',exact=True).click()
    panel.wait_for(state='hidden')
    assert not errors,errors
    browser.close()
print('PASS actual Chromium F3 report and F4 warmup restart on synthetic visibility lifecycle')
