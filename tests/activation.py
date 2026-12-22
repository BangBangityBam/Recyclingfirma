"""Test the visible handles in Chromium. The release files stay unchanged."""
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
globalThis.testRig={
  height:()=>pos.y,
  step(n){while(n-->0)frame(prev+20);hud()},
  aim(i){
    const grip=controls[i].getObjectByName('Schalthebel').localToWorld(V(0,.49,0));
    const dir=V(0,0,1).applyQuaternion(controls[i].getWorldQuaternion(new T.Quaternion()));
    pos.set(grip.x+dir.x*1.6,0,grip.z+dir.z*1.6);
    camera.position.copy(pos).add(V(0,1.66,0));
    yaw=Math.atan2(dir.x,dir.z);
    pitch=Math.atan2(grip.y-1.66,1.6);
    camera.rotation.set(pitch,yaw,0,'YXZ');
    return controls.indexOf(gripAimed());
  },
  setup(){
    renderer.render=()=>{};
    Object.assign(save,{auto:0,cartonAutoOn:0,collectorOn:0,helperTask:0,yardLines:0});
    deposit(spawn(0,0,-4));
    depositPaper(spawn(5,-4,-4));
    this.step(20);
  },
  state(){return [cycle>0,paperLine.running,load.length,paperLine.load.length,held.length,
    movingHandles.size,save.cash]}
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
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--disable-webgl'])
    for touch in [False, True]:
        page = browser.new_page(viewport={'width':844,'height':440},has_touch=touch)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://fixture.test/**', serve)
        page.goto('https://fixture.test/?playtest=1'+('&touch=1' if touch else ''))
        page.locator('#start').click()
        page.locator('#overlay').wait_for(state='hidden')
        ev = page.evaluate
        ev('async()=>{window.stopClock=true;await new Promise(requestAnimationFrame);testRig.setup()}')
        def jump():
            if touch:
                page.locator('#jump').tap()
            else:
                page.keyboard.press('Space')
        jump()
        ev('testRig.step(17)')
        assert ev('testRig.height()') > .8
        if not touch:
            jump()
        ev('testRig.step(23)')
        assert ev('testRig.height()') == 0
        hits = ev('()=>Array.from({length:15},(_,i)=>testRig.aim(i))')
        assert hits == list(range(15)), hits
        for i in [0, 1]:
            ev('i=>{testRig.aim(i);testRig.step(2)}',i)
            cash = ev('testRig.state()[6]')
            if touch:
                page.locator('#rightHand').tap()
            else:
                page.mouse.click(422,220)
            state = ev('testRig.state()')
            assert state[i] and state[i+2]==1 and state[4]==0 and state[5]>0, state
            ev('testRig.step(160)')
            state = ev('testRig.state()')
            assert not state[i] and not state[i+2] and not state[5] and state[6]>cash, state
        assert not errors, errors
        print('PASS', 'touch' if touch else 'mouse', '15 grip targets, metal press, partial paper load, payout')
        page.close()
    browser.close()
