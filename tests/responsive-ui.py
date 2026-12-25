"""Real browser UI geometry at phone/desktop CSS viewports; not device FPS."""
from pathlib import Path
from urllib.parse import urlsplit
import os
import shutil
from playwright.sync_api import sync_playwright

root=Path('dist').resolve()
def serve(route):
    name=urlsplit(route.request.url).path.strip('/') or 'index.html'
    file=(root/name).resolve()
    if not file.is_relative_to(root) or not file.is_file(): return route.fulfill(status=404)
    route.fulfill(path=file)

def overlap(a,b):
    if not a or not b: return False
    return min(a['x']+a['width'],b['x']+b['width'])-max(a['x'],b['x'])>1 and min(a['y']+a['height'],b['y']+b['height'])-max(a['y'],b['y'])>1

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=None if os.getenv('PLAYWRIGHT_USE_MANAGED') else shutil.which('chromium'),args=['--disable-webgl','--no-sandbox'])
    for w,h,touch in [(844,390,True),(568,320,True),(390,844,True),(320,568,True),(1024,768,False)]:
        p=browser.new_page(viewport={'width':w,'height':h},has_touch=touch)
        p.route('https://fixture.test/**',serve)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto('https://fixture.test/?playtest=1'+('&touch=1' if touch else ''))
        p.locator('#start').wait_for(state='visible',timeout=120000)
        box=lambda sel:p.locator(sel).bounding_box() if p.locator(sel).count() and p.locator(sel).is_visible() else None
        click=lambda sel:p.locator(sel).tap() if touch else p.locator(sel).click()
        def dialog_check(opener,dialog,closer):
            (p.keyboard.press(opener[4:]) if opener.startswith('key:') else click(opener));p.locator(dialog).wait_for(state='visible')
            b=box(dialog);assert b and b['x']>=-1 and b['y']>=-1 and b['x']+b['width']<=w+1 and b['y']+b['height']<=h+1,(w,h,dialog,b)
            click(closer);p.locator(dialog).wait_for(state='hidden')
        start=box('#start')
        assert start['y']>=0 and start['y']+start['height']<=h,(w,h,start)
        if touch: assert not p.locator('#playtestFPSLaunch').is_visible(),(w,h,'FPS overlaps menu')
        p.screenshot(path=f'../ui37-verified-menu-{w}.png')
        dialog_check('#overlay .settingsOpen','#settings','#settingsBack')
        assert p.locator('#overlay').is_visible()
        click('#start')
        p.locator('#overlay').wait_for(state='hidden')
        p.wait_for_timeout(500)
        b={sel:box(sel) for sel in ['#hud','#cross','#quickControls','#toolHotbar','#stick','#commands','#playtestQALaunch','#playtestFPSLaunch']}
        print(w,h,b,flush=True)
        for a,c in [('#hud','#cross'),('#hud','#quickControls'),('#hud','#toolHotbar'),('#quickControls','#playtestQALaunch'),('#quickControls','#playtestFPSLaunch'),('#stick','#toolHotbar'),('#commands','#toolHotbar')]:
            assert not overlap(b[a],b[c]),(w,h,a,c,b[a],b[c])
        for qa in ['#playtestQALaunch','#playtestFPSLaunch']:
            for other in ['#hud','#cross','#toolHotbar','#stick','#commands']:
                assert not overlap(b[qa],b[other]),(w,h,qa,other,b[qa],b[other])
        assert not overlap(b['#playtestQALaunch'],b['#playtestFPSLaunch']),(w,h,'QA buttons overlap')
        if touch and w<=460 and w<h:
            assert p.locator('#hudDetails').is_visible()
            click('#hudDetails')
            assert p.locator('#hud').get_attribute('data-expanded')=='true'
            click('#hudDetails')
            assert p.locator('#hud').get_attribute('data-expanded')!='true'
        p.screenshot(path=f'../ui37-verified-hud-{w}.png')
        dialog_check('#quickMenuButton' if touch else 'key:KeyQ','#quickMenu','#quickClose')
        dialog_check('#planButton' if touch else 'key:KeyM','#yardPlan','#closePlan')
        dialog_check('.ti-open' if touch else 'key:KeyI','#inventoryDialog','.ti-close')
        # A district shows a minimap; verify that real QA navigation
        # preserves the no-save warning without covering gameplay controls.
        click('#playtestQALaunch') if touch else p.keyboard.press('F4')
        p.locator('#playtestQA').wait_for(state='visible')
        option=p.locator('#qaTeleportTarget option').filter(has_text='A1 ·').first
        p.locator('#qaTeleportTarget').select_option(value=option.get_attribute('value'))
        p.get_by_role('button',name='Ansehen',exact=True).click()
        assert 'Teleport · A1' in p.locator('#playtestQA').inner_text()
        p.get_by_role('button',name='Fertig · F4',exact=True).click()
        p.locator('#playtestQA').wait_for(state='hidden')
        p.locator('#siteMap').wait_for(state='visible',timeout=30000)
        assert 'NICHT GESPEICHERT' in p.locator('#playtestBadge').inner_text()
        outside={sel:box(sel) for sel in ['#hud','#cross','#quickControls','#toolHotbar','#stick','#commands','#playtestQALaunch','#playtestFPSLaunch','#siteMap']}
        print('district',w,h,outside,flush=True)
        for a in ['#siteMap','#playtestQALaunch','#playtestFPSLaunch']:
            for c in ['#hud','#cross','#quickControls','#toolHotbar','#stick','#commands','#playtestQALaunch','#playtestFPSLaunch']:
                if a!=c: assert not overlap(outside[a],outside[c]),(w,h,a,c,outside[a],outside[c])
        if touch:
            # The new equipped vacuum must not add a duplicate material row
            # or push the passive minimap under the touch action grid/hotbar.
            vacuum=p.get_by_role('button',name='Platz 4: Staubsauger-Gun',exact=True)
            vacuum.tap()
            p.locator('#vacuumMaterial').wait_for(state='visible')
            assert not p.locator('#drop').is_visible()
            p.wait_for_timeout(150)
            equipped={sel:box(sel) for sel in outside}
            for a in ['#siteMap','#playtestQALaunch','#playtestFPSLaunch']:
                for c in ['#hud','#cross','#quickControls','#toolHotbar','#stick','#commands','#playtestQALaunch','#playtestFPSLaunch']:
                    if a!=c: assert not overlap(equipped[a],equipped[c]),('vacuum',w,h,a,c,equipped[a],equipped[c])
            assert not overlap(equipped['#commands'],equipped['#toolHotbar'])
            p.get_by_role('button',name='Platz 4: Staubsauger-Gun, ausgewählt',exact=True).tap()
            p.locator('#vacuumMaterial').wait_for(state='hidden')
            assert p.locator('#drop').is_visible()
        p.screenshot(path=f'../ui37-verified-district-{w}.png')
        assert not errors,errors
        p.close()
    browser.close()
print('PASS responsive menu, HUD, touch controls, settings, overview, map and inventory dialogs')
