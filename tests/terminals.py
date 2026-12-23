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
globalThis.testRig={
  init(){
    tool=false;save.size=0;save.speed=0;save.auto=0;save.cash=500;
    scene.updateMatrixWorld(true);
    return [fullHall,terminals.length,offerings.length];
  },
  aim(i){
    const t=terminals[i],dir=V(0,0,1).applyQuaternion(t.face.getWorldQuaternion(new T.Quaternion()));
    pos.copy(t.center).addScaledVector(dir,1.55);pos.y=0;
    camera.position.copy(pos).add(V(0,1.66,0));
    camera.lookAt(t.center);camera.updateMatrixWorld();hud();
    const ray=new T.Raycaster(camera.position,forward(),.1,t.center.distanceTo(camera.position)-.001),hits=[];
    scene.traverseVisible(m=>{if(m.isMesh&&!m.isInstancedMesh&&m!==t.face&&m.material.opacity>.6)ray.intersectObject(m,false,hits)});
    return [t.name,aimTerminal()===t,Object.keys(t.labels),t.recipe??-1,hits[0]?.object.getWorldPosition(V()).toArray(),yardInside(pos.x,pos.z,true,0,true,true)];
  },
  pile(){
    const p=bulkPile.pieces.reduce((a,b)=>a.y>b.y?a:b);
    pos.set(p.x,p.y,p.z);camera.position.copy(pos).add(V(0,1.25,.15));
    camera.lookAt(p.x,p.drawY,p.z);bulkPile.sync(camera.position,0);updateSelection();
    const part=handFocus().hit?.pile;
    if(!part)return false;
    const source=bulkPile.visiblePiece(part);
    if(!fullHall)return source&&scene.userData.focus===source&&source.userData.piece===part;
    const marks=scene.children.filter(o=>o.visible&&o.material?.opacity===.46);
    return marks.length===1&&marks[0].geometry===source.geometry&&marks[0].matrix.equals(source.matrixWorld);
  },
  pick(){
    pos.set(1,0,-1);camera.position.set(1,1.66,-1);
    const far=spawn(5,1,-3,1.66),near=spawn(5,1,-2,1.66);
    camera.lookAt(far.mesh.position);updateSelection();
    const selected=m=>fullHall?scene.children.some(o=>o.visible&&o.material?.opacity===.46&&o.matrix.equals(m.children[0].matrixWorld)):scene.userData.focus===m;
    const ok=selected(near.mesh)&&!selected(far.mesh);
    useHand(0);updateSelection();
    const next=held.includes(near)&&selected(far.mesh)&&!selected(near.mesh);
    camera.lookAt(1,5,-1);updateSelection();
    return [ok,next,!selected(far.mesh)];
  },
  shopState(){return [save.size,save.cash]}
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
        page = browser.new_page(viewport={'width':844,'height':440},has_touch=touch)
        errors = []
        page.on('pageerror', lambda e: (print(str(e),flush=True), errors.append(str(e))))
        page.route('https://fixture.test/**', serve)
        page.goto('https://fixture.test/?playtest=1'+('&touch=1' if touch else ''))
        page.locator('#start').click()
        page.locator('#overlay').wait_for(state='hidden')
        ev = page.evaluate
        webgl,count,offers=ev('async()=>{window.stopClock=true;await new Promise(requestAnimationFrame);return testRig.init()}')
        assert webgl != touch
        keys=[]
        for i in range(count):
            name,aimed,labels,recipe,block,inside=ev('i=>testRig.aim(i)',i)
            assert not block and inside,(name,block,inside)
            assert aimed,name
            keys+=labels
            if touch: page.locator('#action').tap()
            else: page.keyboard.press('e' if i%2 else 'u')
            if recipe<0:
                assert page.locator('#shopTitle').inner_text()==name,name
                buttons=page.locator('#upgrades .upgrade:visible')
                assert buttons.count()==len(labels),name
                if i==0:
                    assert buttons.locator('strong').all_text_contents()==['Volumen','Tempo','Automatik']
                    buttons.first.tap() if touch else buttons.first.click()
                    assert ev('testRig.shopState()')==[1,488]
                page.locator('#close').click()
            else:
                assert page.locator('#workTitle').inner_text()==name
                assert page.locator('#worksGrid article:visible').count()==int(recipe<4)
                assert page.locator('#park').is_visible()==(recipe==4)
                assert page.locator('#dispatch').is_visible()==(recipe==3)
                page.locator('#workClose').click()
        assert len(set(keys))==offers==len(keys)
        assert ev('testRig.pile()')
        result=ev('testRig.pick()')
        assert all(result),result
        assert not errors,errors
        print('PASS',webgl,touch,count,offers,result,flush=True)
        browser.close()
