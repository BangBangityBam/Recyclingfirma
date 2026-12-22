"""Test the roof outlet in Chromium. The release files stay unchanged."""
from pathlib import Path
from urllib.parse import urlsplit
import sys
import shutil
import subprocess
from playwright.sync_api import sync_playwright

# The fixture runs a fixed number of simulation frames between input events.
bundle = subprocess.check_output(['node', '-e', r"""
const fs=require('fs');
const source=fs.readFileSync('src/game.ts','utf8').replace('requestAnimationFrame(frame);const frameSeconds',
 'if(!globalThis.stopClock)requestAnimationFrame(frame);const frameSeconds').replace('s.roof=true;',`
  if(Math.hypot(s.body.position.x-CHUTE.x,s.body.position.z-CHUTE.z)>.51||s.body.position.y<5.2)throw Error("launch outside chute");
  window.launches=(window.launches||0)+1;s.roof=true;`);
const fixture=`
import {OBB} from 'three/examples/jsm/math/OBB.js';
let checks=0,clips=0,high=0,frames=0;
function measure(){
 frames++;
 const live=items.filter(s=>!s.gone&&s.roof&&s.mode==='loose');
 const boxes=live.map(({body:b})=>{
  const q=new T.Quaternion().copy(b.quaternion);
  return new OBB(new T.Vector3().copy(b.shapeOffsets[0]).applyQuaternion(q).add(b.position),
   new T.Vector3().copy(b.shapes[0].halfExtents).addScalar(-.0001),
   new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)));
 });
 for(let i=0;i<live.length;i++)for(let j=0;j<i;j++){
  if(boxes[i].center.distanceToSquared(boxes[j].center)>2)continue;
  checks++;
  if(boxes[i].intersectsOBB(boxes[j])){clips++;if(Math.min(boxes[i].center.y,boxes[j].center.y)>4)high++;}
 }
}

globalThis.testRig={
  begin(capacity=false,wide=false){
   if(wide)save.chuteUpgrade=1;
   renderer.render=()=>{};
   // Isolate the stock count from periodic rat theft during the long run.
   if(capacity)rats.update=()=>{};
   orderShipment();
  },
  step(n,ms=20,audit=false){
   renderer.render=()=>{};while(n-->0){frame(prev+ms);if(audit)measure()}
   persist();
   return [chutePending,bulkPile.total+liveStock(),items.filter(s=>!s.gone&&s.roof).length,
    Math.max(...bulkPile.pieces.map(p=>p.y+p.shape.up)),window.launches||0,...(audit?[checks,clips,high,frames]:[])];
  }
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
    capacity='--capacity' in sys.argv
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--enable-unsafe-swiftshader' if capacity else '--disable-webgl'])

    page=browser.new_page()
    page.route('https://fixture.test/**',serve)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    if '--contacts' in sys.argv:
        page.goto('https://fixture.test/')
        page.locator('#start').click()
        page.locator('#overlay').wait_for(state='hidden')
        page.evaluate('async()=>{window.stopClock=true;await new Promise(requestAnimationFrame)}')
        page.evaluate("wide=>{let seed=135;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);testRig.begin(true,wide)}", "--wide" in sys.argv)
        for j in range(10):
            data=page.evaluate('testRig.step(100,20,true)')
        print('pending stock active peak launches pairs overlaps high frames',data,errors[:1])
        assert data[0]==0 and data[1]==4500 and data[4]==500 and data[5]>0 and data[6]==0 and not errors
        print('PASS: independent OBB test of airborne delivery parts')
        browser.close()
        sys.exit(0)
    if capacity:
        page.goto('https://fixture.test/')
        page.locator('#start').click()
        page.locator('#overlay').wait_for(state='hidden')
        page.evaluate('async()=>{window.stopClock=true;await new Promise(requestAnimationFrame)}')
        for order in range(1,13):
            page.evaluate('wide=>testRig.begin(true,wide)', '--wide' in sys.argv)
            pending,stock,active,peak,launches=page.evaluate('testRig.step(640,34)')
            print(order,stock,active,round(peak,3),launches,errors[:1],flush=True)
            assert not pending and not errors and launches==500*order
            assert stock==4000+launches and peak<5.25
        print('PASS: 12 deliveries, 10000 parts and clear chute')
        browser.close()
        sys.exit(0)
    launches=0
    for i in range(2):
        page.goto('https://fixture.test/')
        page.locator('#start').click()
        page.locator('#overlay').wait_for(state='hidden')
        page.evaluate('async()=>{window.stopClock=true;await new Promise(requestAnimationFrame)}')
        if not i: page.evaluate('wide=>testRig.begin(false,wide)', '--wide' in sys.argv)
        for j in range(2 if not i else 8):
            data=page.evaluate('testRig.step(100)')
            print('remaining, stock, active, peak, launches',data,flush=True)
            assert data[1]==4500-data[0]
        launches+=data[4]
    assert launches==500 and not data[0] and not errors,(launches,errors)
    print('PASS: 500 physical launches across reload')
    browser.close()
