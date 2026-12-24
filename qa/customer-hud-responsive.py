"""Real browser dynamic HUD acceptance with isolated synthetic saves and genuine inputs."""
from pathlib import Path
from urllib.parse import urlsplit
import os
import json
import shutil
from playwright.sync_api import sync_playwright

root=Path('dist').resolve()
KEY='recyclinghalle-playtest-01'
def serve(route):
    name=urlsplit(route.request.url).path.strip('/') or 'index.html'
    file=(root/name).resolve()
    if not file.is_relative_to(root) or not file.is_file(): return route.fulfill(status=404)
    route.fulfill(path=file)

def overlap(a,b):
    if not a or not b: return False
    return min(a['x']+a['width'],b['x']+b['width'])-max(a['x'],b['x'])>1 and min(a['y']+a['height'],b['y']+b['height'])-max(a['y'],b['y'])>1

def fixture(player):
    return dict(cash=50, utility=1, yard=1, depot=1, depotPress=1, job=5,
                productionLayout=dict(depot=True,bulk=True,industry=True),rampLayout=[True]*9,
                shift=dict(v=1,items=[['utility',0,40,1,27],['utility',5,40,1,27]],
                           player=player,cart=[6.25,4.1,0],utility=[40,27,0]),trackedAchievement=6,
                endgame=dict(v=1,roadLicense=True,vehicles=['van','tow','flatbed','truck'],satellite=True,driver=True,secondDriver=True,autoRoute=True,automationEnabled=False,manualCompleted=7,manualRevenue=1000,autoCompleted=0,autoRevenue=0,autoRemaining=180,refreshRemaining=75,driverCompleted=5,driverRevenue=800,serial=8,cursor=8,active=dict(serial=1,template=24,phase='accepted'),driverJob=dict(serial=2,template=22,remaining=100),secondDriverJob=dict(serial=3,template=1,remaining=40),driverQueue=[dict(serial=4,template=25),dict(serial=5,template=20),dict(serial=6,template=9)],offers=[dict(serial=7,template=0),dict(serial=8,template=11)]))

def open_seeded(browser,w,h,touch,player):
    page=browser.new_page(viewport={'width':w,'height':h},has_touch=touch)
    page.route('https://fixture.test/**',serve)
    # Synthetic browser-local fixture only: never read/write owner saves.
    page.add_init_script(script='localStorage.setItem('+repr(KEY)+','+repr(json.dumps(fixture(player)))+');')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto('https://fixture.test/?playtest=1'+('&touch=1' if touch else ''))
    page.locator('#start').wait_for(state='visible',timeout=120000)
    (page.locator('#start').tap() if touch else page.locator('#start').click())
    page.locator('#overlay').wait_for(state='hidden')
    return page,errors

def click(page,sel,touch,key=None):
    if not touch and key: page.keyboard.press(key)
    elif touch: page.locator(sel).tap()
    else: page.locator(sel).click()

def bounding(page,sel):
    node=page.locator(sel)
    return node.bounding_box() if node.count() and node.is_visible() else None

def dynamic_bounds(page,w,h,state):
    selectors=['#hud','#cross','#quickControls','#toolHotbar','#stick','#commands','#playtestQALaunch','#playtestFPSLaunch','#siteMap','#vehicleCamera']
    boxes={sel:bounding(page,sel) for sel in selectors}
    print(state,w,h,boxes,flush=True)
    for sel,b in boxes.items():
        if b:
            assert b['x']>=-1 and b['y']>=-1 and b['x']+b['width']<=w+1 and b['y']+b['height']<=h+1,(state,w,h,sel,b)
    # Vehicle camera is a child of quickControls, not an independent layer.
    for a in selectors[:-1]:
        for b in selectors[:-1]:
            if a==b: continue
            assert not overlap(boxes[a],boxes[b]),(state,w,h,a,b,boxes[a],boxes[b])

def wait_label(page,sel,value):
    page.wait_for_function('([sel,value])=>document.querySelector(sel).textContent===value',arg=[sel,value])

def push_forward(page,touch):
    if not touch:
        page.keyboard.down('KeyW');page.wait_for_timeout(450);page.keyboard.up('KeyW')
    else:
        # Use genuine touch events, including pointer capture and release.
        b=bounding(page,'#stick');assert b
        cdp=page.context.new_cdp_session(page)
        x=b['x']+b['width']/2;y=b['y']+b['height']*.18
        cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y,'id':0}]})
        page.wait_for_timeout(450)
        cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        cdp.detach()
    page.wait_for_timeout(1000)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=None if os.getenv('PLAYWRIGHT_USE_MANAGED') else shutil.which('chromium'),args=['--disable-webgl','--no-sandbox'])
    for w,h,touch in [(844,390,True),(568,320,True),(390,844,True),(320,568,True),(1024,768,False)]:
        p,errors=open_seeded(browser,w,h,touch,[165,7,0])
        for sel in ['#driverHud','#customerHud','#trackedAchievement','#siteMap']:
            p.locator(sel).wait_for(state='visible',timeout=30000)
        assert 'Fahrer 2' in p.locator('#driverHud').inner_text()
        assert '3 vorgemerkt' in p.locator('#driverHud').inner_text()
        assert 'Kundenauftrag' in p.locator('#customerHud').inner_text()
        assert 'Meisterschicht' in p.locator('#trackedAchievement').inner_text()
        print('actual long HUD',w,h,p.locator('#driverHud').inner_text(),p.locator('#customerHud').inner_text(),flush=True)
        dynamic_bounds(p,w,h,'walking two drivers + 3 queue + customer + tracked achievement')
        if touch and ((w<=460 and h>w) or (w<=620 and h<w and h<=420)):
            details=p.locator('#hudDetails')
            assert details.is_visible()
            assert not p.locator('#pileHud').is_visible()
            details.tap()
            assert p.locator('#hud').get_attribute('data-expanded')=='true'
            assert p.locator('#pileHud').is_visible()
            dynamic_bounds(p,w,h,'expanded long customer HUD')
            # A long scrollable panel must still leave its sticky collapse
            # button tappable, while the actual driver/contract data survives.
            assert p.locator('#hud').evaluate('(e)=>e.scrollHeight>=e.clientHeight')
            details.tap()
            assert p.locator('#hud').get_attribute('data-expanded')!='true'
            assert p.locator('#driverHud').is_visible() and p.locator('#customerHud').is_visible()
            dynamic_bounds(p,w,h,'collapsed long customer HUD')
        assert not errors,errors
        p.close()
        # Separate fixture at the actual dispatch board, not QA teleport, to
        # check the complete real order panel and exit/navigation.
        p,errors=open_seeded(browser,w,h,touch,[235.7,23,1.5707963267948966])
        wait_label(p,'#action','Aufträge')
        click(p,'#action',touch,'KeyE')
        menu=p.locator('#jobMenu');menu.wait_for(state='visible')
        assert p.locator('#customerJobs').is_visible()
        assert 'Fahrer' in menu.inner_text()
        print('actual customer panel',w,h,bounding(p,'#jobMenu'),flush=True)
        b=bounding(p,'#jobMenu');assert b['x']>=-1 and b['y']>=-1 and b['x']+b['width']<=w+1 and b['y']+b['height']<=h+1
        # The bottom control must remain reachable through native scrolling.
        back=p.locator('#jobBack');back.scroll_into_view_if_needed()
        back.tap() if touch else back.click()
        menu.wait_for(state='hidden')
        assert not errors,errors
        p.close()
    browser.close()
    print('PASS actual customer/driver/achievement HUD and real order panel',flush=True)
