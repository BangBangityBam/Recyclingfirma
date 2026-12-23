"""Test the station upgrades and item selection in Chromium. The release files stay unchanged."""
from pathlib import Path
from urllib.parse import urlsplit
import shutil
import subprocess
from playwright.sync_api import sync_playwright

# The fixture runs a fixed number of simulation frames between input events.
bundle = subprocess.check_output(['node', '-e', r"""
const fs=require('fs');
const source=fs.readFileSync('src/game.ts','utf8').replace('requestAnimationFrame(frame);const frameSeconds',
 'if(!globalThis.stopClock)requestAnimationFrame(frame);const frameSeconds');
const fixture=`
renderer.render=()=>{};
globalThis.qa100={
 state:()=>({slots:toolInventory.slots,selected:toolInventory.selectedSlot,trap:rats.trapPlacement,tablet:tabletHeld,magnet:tool,tracked:trackedAchievement}),
 face(x,z,tx,ty,tz){pos.set(x,0,z);camera.position.copy(pos).add(V(0,1.66,0));camera.lookAt(tx,ty,tz);camera.updateMatrixWorld();hud();},
 spot(){for(let z=-4;z<9;z+=.5)for(let x=-8;x<9;x+=.5)if(trapFloor(x,z)&&trapFloor(x,z+1.25))return [x,z];return null;}
};`;
process.stdout.write(require('esbuild').buildSync({stdin:{contents:source+fixture,
 loader:'ts',resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true}).outputFiles[0].contents);
"""])

def serve(route):
    name = urlsplit(route.request.url).path.lstrip('/') or 'index.html'
    if name == 'game.js':
        return route.fulfill(body=bundle, content_type='application/javascript')
    root = Path('dist').resolve()
    path = (root / name).resolve()
    if not path.is_relative_to(root) or not path.is_file():
        return route.fulfill(status=404)
    route.fulfill(path=path)


with sync_playwright() as pw:
    for touch in [False,True]:
        browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'] if touch else ['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        page=browser.new_page(viewport={'width':1100 if not touch else 844,'height':740 if not touch else 440},has_touch=touch)
        errors=[]
        page.on('pageerror',lambda e: (print(str(e),flush=True),errors.append(str(e))))
        page.route('https://fixture.test/**',serve)
        def start():
            page.goto('https://fixture.test/?playtest=1'+('&touch=1' if touch else ''))
            page.locator('#start').click()
            page.locator('#overlay').wait_for(state='hidden')
            page.evaluate('async()=>{window.stopClock=true;await new Promise(requestAnimationFrame)}')
        def state(): return page.evaluate('qa100.state()')
        def click(selector):
            target=page.locator(selector)
            target.tap() if touch else target.click()
        def select(slot):
            if touch: click('.ti-slot:nth-child('+str(slot)+')')
            else: page.keyboard.press(str(slot))
        def action():
            if touch: click('#action')
            else: page.keyboard.press('e')
        start()
        original=state()['slots']; print('initial',original,flush=True)
        assert set(filter(None,original))=={'magnet','trap','tablet'}
        assert page.locator('.ti-slot').count()==5
        if touch: click('.ti-open')
        else: page.keyboard.press('i')
        assert page.locator('#inventoryDialog').is_visible()
        if touch:
            click('.ti-edit-slot:nth-child(1)');click('.ti-edit-slot:nth-child(5)')
        else:
            page.locator('.ti-edit-slot').nth(0).drag_to(page.locator('.ti-edit-slot').nth(4))
        expected=original[:];expected[0],expected[4]=expected[4],expected[0]
        assert state()['slots']==expected,state()
        if not touch: page.screenshot(path='/tmp/v100-inventory.png')
        click('.ti-close')
        magnet=expected.index('magnet')+1;tablet=expected.index('tablet')+1;trap=expected.index('trap')+1
        select(magnet);assert state()['magnet']
        select(tablet);assert state()['tablet'] and not state()['magnet']
        action();assert page.locator('#tabletOverview').is_visible()
        assert page.locator('.tabletMachineRow').count()>=7
        assert page.locator('#tabletOverview button').count()==1
        assert 'Metallpresse' in page.locator('#tabletMachineList').inner_text()
        assert not page.locator('#shop').is_visible()
        click('#tabletOverviewClose');select(tablet)
        if touch: click('#quickMenuButton')
        else: page.keyboard.press('q')
        assert page.locator('#quickMenu').is_visible()
        click('#quickAchievements');assert page.locator('#achievements').is_visible()
        nodes=page.locator('.am-node');assert nodes.count()==7
        if not touch: nodes.first.hover()
        else: nodes.first.tap()
        assert page.locator('.am-goal').inner_text()
        if not touch: nodes.first.click()
        tracked=state()['tracked'];assert tracked is not None
        if not touch: page.screenshot(path='/tmp/v100-achievements.png')
        click('#achievementBack')
        assert page.locator('#trackedAchievement').is_visible()
        spot=page.evaluate('qa100.spot()');assert spot
        x,z=spot
        page.evaluate('([x,z])=>qa100.face(x,z+1.25,x,.23,z)',spot)
        select(trap);action();placed=state()['trap'];assert placed,state()
        assert abs(placed['x']-x)<.01 and abs(placed['z']-z)<.01
        start()
        assert state()['slots']==expected and state()['tracked']==tracked and state()['trap'],state()
        placed=state()['trap']
        page.evaluate('t=>qa100.face(t.x,t.z+1.25,t.x,.23,t.z)',placed)
        select(trap);action();assert state()['trap'] is None,state()
        assert state()['slots']==expected
        assert not errors,errors
        print('PASS', 'touch' if touch else 'desktop', 'inventory reorder, equipped magnet/tablet, read-only overview, graph tracking, trap placement and reload',flush=True)
        browser.close()
