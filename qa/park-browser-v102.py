"""Actual built game, isolated Chromium contexts, no personal browser data.
Run: python qa/park-browser-v102.py dist /tmp/reportdir
"""
import argparse,json,re,sys, time
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('dist',type=Path);parser.add_argument('out',type=Path);parser.add_argument('--browser',type=Path);args=parser.parse_args()
dist=args.dist.resolve();out=args.out;out.mkdir(parents=True,exist_ok=True)
url='https://recycling-fixture.test/v102-layout/'
def serve(route):
    relative=urlsplit(route.request.url).path.removeprefix('/v102-layout/').lstrip('/') or 'index.html'
    path=(dist/relative).resolve()
    if not path.is_relative_to(dist) or not path.is_file(): route.fulfill(status=404);return
    route.fulfill(path=path)
with sync_playwright() as p:
    binary=args.browser or Path(p.chromium.executable_path)
    if not binary.is_file(): raise SystemExit(f'Chromium unavailable: {binary}. Install Playwright Chromium or supply --browser.')
    browser=p.chromium.launch(executable_path=str(binary),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-timer-throttling'])
    ctx=browser.new_context(viewport={'width':1920,'height':1080},device_scale_factor=1,accept_downloads=True)
    page=ctx.new_page();page.route('https://recycling-fixture.test/**',serve)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    requests=[];page.on('response',lambda r:requests.append((r.status,r.url)) if r.status>=400 else None)
    key='recyclinghalle-01-v102-layout';testkey='recyclinghalle-playtest-01-v102-layout'
    def start(u):
        page.goto(u,wait_until='domcontentloaded',timeout=120000)
        page.locator('#start').click(timeout=120000);page.locator('#overlay').wait_for(state='hidden',timeout=120000)
        page.wait_for_timeout(3500)
        return page.locator('#gameTitle').inner_text()
    normal_title=start(url)
    normal=page.evaluate('(k)=>localStorage.getItem(k)',key)
    assert normal, 'normal save was not created'
    n=json.loads(normal);assert n['industry']==0 and n['yard']==0
    assert not page.locator('#playtestQALaunch').count()
    page.keyboard.press('F3');assert page.get_by_label('Playtest Leistungsdiagnose').count()==0
    page.screenshot(path=str(out/'normal-starthalle.png'),timeout=120000)
    page.keyboard.press('m');page.locator('#yardPlan').wait_for(state='visible');assert page.locator('#planTabs').is_hidden();page.locator('#closePlan').click()
    test_title=start(url+'?playtest=1')
    test=page.evaluate('(k)=>localStorage.getItem(k)',testkey);assert test
    assert json.loads(test)['industry']==1
    assert page.evaluate('(k)=>localStorage.getItem(k)',key)==normal,'normal save altered'
    page.keyboard.press('F3');panel=page.get_by_label('Playtest Leistungsdiagnose');panel.wait_for(state='visible',timeout=20000);page.wait_for_timeout(1200)
    diag=panel.inner_text();assert 'FPS' in diag and 'GPU:' in diag
    with page.expect_download(timeout=20000) as download_info: page.keyboard.press('Shift+F3')
    download_info.value.save_as(str(out/'f3-report.json'))
    page.keyboard.press('F3');page.keyboard.press('m');page.locator('#planParkTab').click()
    park=page.locator('#empireParkMap');park.wait_for(state='visible',timeout=20000)
    maptext=park.inner_text();assert maptext.count('(aktiv)')==21 and '(Ausbau)' not in maptext,maptext
    park.screenshot(path=str(out/'hofplan-21.png'),timeout=120000)
    page.locator('#closePlan').click()
    # QA changes must not overwrite the saved test session.
    snapshot=page.evaluate('(k)=>localStorage.getItem(k)',testkey)
    page.keyboard.press('F4');qa=page.locator('#playtestQA');qa.wait_for(state='visible',timeout=20000)
    sel=page.locator('#qaTeleportTarget')
    options=sel.locator('option').all_text_contents();targets=[x for x in options if re.match(r'Park \d+ · ',x) and 'Lagerfracht-Bucht' not in x]
    assert len(targets)==21,targets
    visits=[]
    for label in targets:
        sel.select_option(label=label);qa.get_by_role('button',name='Ansehen',exact=True).click();page.wait_for_timeout(160)
        assert ('Teleport · '+label) in qa.inner_text(),label
        visits.append(label)
        if re.match(r'Park (2|11|17|18|20) ·',label):
            page.screenshot(path=str(out/f'{label.split()[1]}-besuch.png'),timeout=120000)
    page.keyboard.press('F4');qa.wait_for(state='hidden',timeout=20000)
    page.wait_for_timeout(2500)
    assert page.evaluate('(k)=>localStorage.getItem(k)',testkey)==snapshot,'QA unexpectedly changed test save'
    assert page.evaluate('(k)=>localStorage.getItem(k)',key)==normal,'normal save altered by QA'
    page.reload(wait_until='domcontentloaded',timeout=120000);page.locator('#start').click(timeout=120000);page.locator('#overlay').wait_for(state='hidden',timeout=120000)
    assert page.evaluate('(k)=>JSON.parse(localStorage.getItem(k)).industry',testkey)==1
    assert not errors,errors
    print(json.dumps({'normal_title':normal_title,'playtest_title':test_title,'active_plots':21,'actual_qa_targets':visits,'normal_separate_save':True,'qa_save_unchanged':True,'playtest_reloaded':True,'f3':diag,'pageerrors':errors,'failed_requests':requests},ensure_ascii=False),flush=True)
    browser.close()
