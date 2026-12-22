from playwright.sync_api import sync_playwright
from pathlib import Path
import shutil, subprocess, tempfile, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial

# Expose fixtures only in a temporary copy. Keep the release bundle untouched.
with tempfile.TemporaryDirectory() as root, sync_playwright() as pw:
 shutil.copytree('dist', root, dirs_exist_ok=True)
 subprocess.run(['node','-e',r"""const fs=require('node:fs');
const code=fs.readFileSync('src/game.ts','utf8')+`
Object.assign(globalThis,{qa:{
 benchTarget,carried,lines,padStock,builtBelts,beltBuffers,storeBuffered,aimHand,takeInHand,
 deposit,depositPaper,phys,hud,renderer,scene,utility,cart,save,spawn,docks,load,paperLine,
 stationTarget,held:()=>held,
 face:(x,z,tx,ty,tz)=>{pos.set(x,0,z);yaw=Math.atan2(x-tx,z-tz);pitch=Math.atan2(ty-1.66,Math.hypot(x-tx,z-tz));},
 pose:()=>[pos.x,pos.z,yaw,pitch],
}});`;
require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()+'/src',loader:'ts'},bundle:true,minify:true,platform:'browser',outfile:process.argv[1]});""",str(Path(root)/'game.js')],check=True)
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
 for touch in [False,True]:
  p=b.new_page(viewport=dict(width=844,height=440),has_touch=touch)
  err=[]
  p.on('pageerror',lambda e:err.append(str(e)))
  p.set_default_timeout(60000)
  p.goto(f'http://127.0.0.1:{server.server_port}/?playtest=1'+('&touch=1' if touch else ''))
  p.locator('#start').click()
  p.locator('#overlay').wait_for(state='hidden')
  ev=p.evaluate
  ev("""()=>{
   qa.renderer.render=()=>{};
   Object.assign(qa.save,{auto:0,cartonAutoOn:0,collectorOn:0,helperTask:0,yardLines:0});
   window.fixture=(k,h)=>{let s=qa.spawn(k,1,1,.4);qa.takeInHand(s,true,h);return s};
   window.focusAt=(x,y,z,d=1.65)=>qa.face(x,z+d,x,y,z);
   window.resetTest=()=>{for(const s of qa.held()){s.gone=true;qa.phys.removeBody(s.body);qa.scene.remove(s.mesh)}qa.held().length=0};
   window.waitFrame=async(n=3)=>{while(n--)await new Promise(requestAnimationFrame);qa.hud()};
   window.logCase=()=>[qa.stationTarget(),qa.held().map(s=>[s.kind,s.hand]),testObj.mode,qa.pose().slice(0,2),qa.aimHand()?.kind];
  }""")
  def frames(n=3):ev('n=>waitFrame(n)',n)
  def click(h):
   if touch:p.locator('#rightHand' if h else '#leftHand').tap()
   else:p.mouse.click(422,220,button='right' if h else 'left')
   frames()
  def verify(exp):
   assert not err,err
   assert ev(exp),(exp,ev("logCase()"))
  def init(k,h):
   ev('a=>{resetTest();window.testObj=fixture(...a);window.other=fixture(0,1-a[1]);}',[k,h])
  cases=[('press','[0,.9,-6.2,2.1]',5,'inbin'),('paper','[-4.3,.77,-5.95,2]',0,'inbin'),('depot','[31.8,1,9.75,-2]',5,'depotPress'),('fiber','[70.75,.82,3.54,1.8]',6,'industryFiber'),('plastic','[70.5,.82,11.32,-1.8]',5,'industryPlastic'),('belt','[4.56,.88,-8.68,2]',0,'belt'),('cart','[...qa.cart.handle.toArray(),1.9]',5,'cart'),('vehicle','[...qa.utility.point().toArray(),2.65]',0,'utility')]
  for i in range(9):
   cases.append(('ABC'[i//3]+str(i%3+1),f'[qa.docks[{i}].x,.08,qa.docks[{i}].z]',[5,0,6,5,0,6,5,0,5][i],'loose'))
  cases.append(('buffer','[3.2,.06,4.8]',5,'buffer'))
  ev('qa.builtBelts.add([2,3,0,2]);true')
  for name,pt,k,mode in cases:
   for h in [0,1]:
    try:
     init(k,h)
     ev('focusAt(...'+pt+')');frames()
     click(h)
     verify(f'testObj.mode==="{mode}" && qa.carried({1-h})===other && qa.held().length===1')
     if name in ('press','paper','depot','fiber','plastic'):
      verify("document.getElementById('focusLabel').textContent.includes('Fehlwurf')")
     if mode=='loose':verify(f'qa.padStock(qa.lines[{(ord(name[0])-65)*3+int(name[1])-1}]).includes(testObj)')
     if mode=='belt':ev('focusAt(...testObj.mesh.position.toArray(),1.75)');frames()
     if mode=='buffer':ev('focusAt(...testObj.mesh.position.toArray(),1.5)');frames()
     click(h)
     verify(f'qa.carried({h})===testObj&&qa.carried({1-h})===other&&qa.held().length===2')
     print('PASS',touch,name,h,flush=True)
    except Exception as e:
     print('FAIL',touch,name,h,str(e)[:290],flush=True)
     raise
  for h in [0,1]:
   init(0,h)
   ev("focusAt(...qa.benchTarget.toArray(),1.6)");frames()
   click(h)
   verify(f'testObj.gone&&qa.held().length===1&&qa.carried({1-h})===other')
   print("PASS",touch,"bench",h,flush=True)
  init(5,1);click(1)
  verify("!testObj.gone&&qa.carried(1)===testObj")
  print("PASS",touch,"bench reject",flush=True)
  ev("""()=>{window.cell=qa.builtBelts.at(3.2,4.8);window.batch=[];
  for(const k of [0,1,5,0]){
   let piece=qa.spawn(k,3.2,4.8,.4);qa.storeBuffered(cell,piece);batch.push(piece)
  }
  focusAt(3.2,.62,4.8,1.6)}""");frames(6)
  verify("new Set(batch.map(s=>s.mesh.position.toArray().join('/'))).size===4")
  click(1);verify("qa.carried(1)===testObj&&qa.beltBuffers.get(cell).queue.length===4")
  ev("resetTest(); focusAt(...batch[2].mesh.position.toArray(),1.6)");frames()
  click(1);verify("qa.carried(1)===batch[2]&&qa.beltBuffers.get(cell).queue.length===3")
  print("PASS",touch,"full buffer exact slot",flush=True)
  ev("""()=>{for(let i=0;i<3;i++)qa.depositPaper(qa.spawn(5,-4.3,-4,.6));focusAt(-4.3,.77,-5.95,2)}""")
  frames(26)
  init(0,0);click(0);verify("qa.carried(0)===testObj&&qa.paperLine.load.length===3")
  ev('resetTest()')
  if touch:p.locator('#action').tap()
  else:p.keyboard.press('e')
  frames(2);verify("qa.paperLine.running")
  click(0);verify("!qa.held().length&&qa.paperLine.load.length===3")
  print("PASS",touch,"full and busy paper",flush=True)
  ev("""()=>{for(let i=0;i<15;i++)qa.deposit(qa.spawn(0,0,-4,.6));focusAt(0,.9,-6.2,2)}""")
  frames(25)
  init(5,1);click(1);verify("qa.carried(1)===testObj&&qa.load.length===15")
  print("PASS",touch,"full press",flush=True)
  print('DONE',touch,err,flush=True)
  p.close()
 b.close()
 server.shutdown()
 server.server_close()
