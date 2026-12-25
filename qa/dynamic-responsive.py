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
                           player=player,cart=[6.25,4.1,0],utility=[40,27,0]))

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
        p,errors=open_seeded(browser,w,h,touch,[42.3,26.38,1.5707963267948966])
        wait_label(p,'#action','Einsteigen')
        click(p,'#action',touch,'KeyE')
        p.locator('#vehicleCamera').wait_for(state='visible')
        p.locator('#driveRoute').wait_for(state='visible')
        p.locator('#freightState').wait_for(state='visible')
        p.locator('#siteMap').wait_for(state='visible')
        assert 'Lagerpresse' in p.locator('#routeText').inner_text()
        assert 'Zur Haltezone' in p.locator('#freightState').inner_text()
        for current,next_mode in [('Kabine','Außen'),('Außen','Orbit'),('Orbit','Kabine')]:
            wait_label(p,'#vehicleCamera','Kamera: '+current)
            dynamic_bounds(p,w,h,'vehicle '+current)
            click(p,'#vehicleCamera',touch,'KeyV')
            wait_label(p,'#vehicleCamera','Kamera: '+next_mode)
        push_forward(p,touch)
        click(p,'#action',touch,'KeyE')
        wait_label(p,'#vehicleCamera','Kamera: Ich-Perspektive')
        p.locator('#driveRoute').wait_for(state='hidden')
        # Real movement persisted through the actual exit input.
        saved=p.evaluate('(key)=>JSON.parse(localStorage.getItem(key)).shift',KEY)
        assert abs(saved['utility'][1]-27)>.1,(w,h,saved['utility'])
        assert len([r for r in saved['items'] if r[0]=='utility'])==2
        assert not errors,errors
        p.close()
        p,errors=open_seeded(browser,w,h,touch,[128,-28.12,0])
        wait_label(p,'#action','Kran bedienen')
        click(p,'#action',touch,'KeyE')
        p.locator('#vehicleCamera').wait_for(state='visible')
        wait_label(p,'#tool','Ausleger')
        dynamic_bounds(p,w,h,'crane driving')
        click(p,'#tool',touch,'KeyF')
        wait_label(p,'#tool','Fahren')
        dynamic_bounds(p,w,h,'crane boom')
        click(p,'#vehicleCamera',touch,'KeyV')
        wait_label(p,'#vehicleCamera','Kamera: Außen')
        dynamic_bounds(p,w,h,'crane exterior')
        click(p,'#action',touch,'KeyE')
        wait_label(p,'#vehicleCamera','Kamera: Ich-Perspektive')
        assert not errors,errors
        p.close()
    # A clean normal game must never expose isolated QA controls or start
    # outdoors. Its first 4,000-piece stock is visible in the actual HUD.
    for w,h,touch in [(568,320,True),(320,568,True),(1024,768,False)]:
        p=browser.new_page(viewport={'width':w,'height':h},has_touch=touch)
        p.route('https://fixture.test/**',serve)
        errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto('https://fixture.test/'+('?touch=1' if touch else ''))
        p.locator('#start').wait_for(state='visible',timeout=120000)
        click(p,'#start',touch)
        p.locator('#overlay').wait_for(state='hidden')
        p.wait_for_function("document.querySelector('#pileHud').textContent.includes('4.000')")
        assert not p.locator('#playtestBadge').is_visible()
        assert not p.locator('#playtestQALaunch').is_visible()
        assert not p.locator('#playtestFPSLaunch').is_visible()
        assert not p.locator('#siteMap').is_visible()
        dynamic_bounds(p,w,h,'normal starting hall')
        assert not errors,errors
        p.close()
    browser.close()
print('PASS seeded actual loaded transporter and crane input, cameras, route HUD, movement, save and geometry')
