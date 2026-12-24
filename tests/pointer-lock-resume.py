"""Exercise actual V100.2 game entry/modal handlers; mock lock requires a trusted gesture.
The fixture only positions the player at the real terminal and exposes state.
"""
from pathlib import Path
from urllib.parse import urlsplit
import os, shutil, subprocess
from playwright.sync_api import sync_playwright

bundle=subprocess.check_output(['node','-e',r"""
const fs=require('fs');
const s=fs.readFileSync('src/game.ts','utf8');
const fixture=`
globalThis.pointerTest={
 aim(){const t=terminals[0],dir=V(0,0,1).applyQuaternion(t.face.getWorldQuaternion(new T.Quaternion()));pos.copy(t.center).addScaledVector(dir,1.55);pos.y=0;camera.position.copy(pos).add(V(0,1.66,0));camera.lookAt(t.center);camera.updateMatrixWorld();hud();return aimTerminal()===t;},
 yaw(){return yaw;},
 phase(){return terminalView.phase;},
 player(){return pos.toArray();},
 paused(){return paused();}
};`;
process.stdout.write(require('esbuild').buildSync({stdin:{contents:s+fixture,loader:'ts',resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true}).outputFiles[0].contents);
"""])
def serve(route):
    name=urlsplit(route.request.url).path.strip('/') or 'index.html'
    if name=='game.js':
        return route.fulfill(body=bundle,content_type='application/javascript')
    root=Path('dist').resolve(); path=(root/name).resolve()
    if not path.is_relative_to(root) or not path.is_file():return route.fulfill(status=404)
    return route.fulfill(path=path)
script="""(()=>{
 let locked=null;window.lockCalls=[];window.denyNextLock=false;
 Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>locked});
 HTMLElement.prototype.requestPointerLock=function(){
  window.lockCalls.push({active:navigator.userActivation.isActive,element:this.id,open:[...document.querySelectorAll('dialog[open]')].map(e=>e.id)});
  if(window.denyNextLock){window.denyNextLock=false;return Promise.reject(new Error('denied fixture'));}
  if(!navigator.userActivation.isActive)return Promise.reject(new Error('no activation'));
  locked=this;setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);return Promise.resolve();
 };
 document.exitPointerLock=function(){if(locked){locked=null;setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);}}
})()"""
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=None if os.getenv('PLAYWRIGHT_USE_MANAGED') else shutil.which('chromium'),args=['--disable-webgl'])
 for touch in [False,True]:
  p=browser.new_page(viewport={'width':940,'height':580},has_touch=touch)
  p.add_init_script(script);p.route('https://fixture.test/**',serve);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('https://fixture.test/?playtest=1'+('&touch=1' if touch else ''))
  p.set_default_timeout(30000)
  click=lambda sel:p.locator(sel).tap() if touch else p.locator(sel).click()
  calls=lambda:p.evaluate('lockCalls.length')
  def verify_unlock():
   assert p.evaluate('document.pointerLockElement===null')
  def verify_resume(old):
   if touch: assert calls()==0
   else:
    assert calls()==old+1,(old,p.evaluate('lockCalls'))
    assert p.evaluate('document.pointerLockElement.id')=='view'
    assert p.evaluate('lockCalls.at(-1).active && lockCalls.at(-1).open.length===0')
    before=p.evaluate('pointerTest.yaw()')
    p.evaluate("dispatchEvent(new MouseEvent('mousemove',{movementX:25,movementY:0}))")
    assert p.evaluate('pointerTest.yaw()')!=before
   assert not p.evaluate('pointerTest.paused()')
   assert (p.locator('#view').evaluate('(e)=>getComputedStyle(e).cursor')=='none')== (not touch)
  # Main menu child close must not lock.
  click('.settingsOpen:visible');click('#settingsBack')
  assert calls()==0
  click('#start');p.locator('#overlay').wait_for(state='hidden')
  assert calls()==(0 if touch else 1)
  assert p.evaluate('pointerTest.aim()')
  if touch: click('#action')
  else:p.keyboard.press('u')
  p.locator('#shop').wait_for(state='visible');verify_unlock();old=calls()
  player=p.evaluate('pointerTest.player()');p.wait_for_function('pointerTest.phase()==="focused"')
  assert p.locator('#shop').get_attribute('data-diegetic')=='yes'
  assert p.locator('#shop').evaluate('(e)=>getComputedStyle(e).opacity')=='1'
  click('#close');verify_resume(old)
  p.wait_for_function('pointerTest.phase()==="idle"');assert p.evaluate('pointerTest.player()')==player
  # Nested pause/settings: child modal closes without capturing mouse.
  click('#pauseButton');verify_unlock();old=calls()
  click('#pause .settingsOpen')
  click('#settingsBack');assert calls()==old
  assert p.locator('#pause').is_visible()
  click('#resume');verify_resume(old)
  # Q and H child flow; closure must restore only after all overlays gone.
  if touch:click('#quickMenuButton')
  else:p.keyboard.press('q')
  verify_unlock();old=calls()
  click('#quickAchievements');assert calls()==old
  click('#achievementBack');verify_resume(old)
  # Map and works buttons.
  for op,cl in [('#planButton','#closePlan'),('#workButton','#workClose')]:
   click(op);verify_unlock();old=calls();click(cl);verify_resume(old)
  # Real Chromium CSS must hide the pointer even if native capture is refused.
  if not touch:
   p.keyboard.press('i');verify_unlock();p.evaluate('window.denyNextLock=true')
   p.keyboard.press('i');assert not p.evaluate('pointerTest.paused()')
   assert p.evaluate('document.pointerLockElement===null')
   assert p.locator('#view').evaluate('(e)=>getComputedStyle(e).cursor')=='none'
   before=p.evaluate('pointerTest.yaw()');p.mouse.move(380,260);p.mouse.move(420,260)
   assert p.evaluate('pointerTest.yaw()')!=before
  # Escape cancel is handled synchronously where browser grants key activation.
  if not touch:
   p.keyboard.press('q');old=calls()
   p.keyboard.press('Escape');verify_resume(old)
  assert not errors,errors
  print('PASS', 'touch' if touch else 'desktop', 'upgrade, nested dialogs, Q achievements, map, works, mouse look, Escape',flush=True)
  p.close()
 browser.close()
