const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--terminal-view-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {terminalView,localUpgrade:()=>localStation,pressVisualHeight,');
const branch=String.raw`
 if(process.argv[2]==='--terminal-view-game'){
  releaseAudio();releaseLateSound();const store=new Map(),r=await boot(store,()=>.43,'',true),g=r.runtime;g.save.cash=1000;r.flushLock();
  g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|'));for(const s of g.items){s.gone=true;s.mesh.visible=false;g.phys.removeBody(s.body);}
  assert(g.aimFirstTerminal());const pos=g.pos.clone(),start=g.camera.position.clone();g.openShop();r.flushLock();
  assert(r.byId('shop').open&&g.terminalView.phase==='in'&&r.byId('shop').style.opacity==='0');assert.equal(r.document.pointerLockElement,null);
  r.tick(12);assert(g.terminalView.camera.position.distanceTo(start)>.1);assert(g.pos.distanceTo(pos)<1e-8);assert(g.terminalView.phase==='in');
  r.tick(18);assert.equal(g.terminalView.phase,'focused');assert.equal(r.byId('shop').style.opacity,'1');
  const center=g.localUpgrade().face.getWorldPosition(new g.T.Vector3());g.terminalView.camera.updateMatrixWorld(true);const projection=center.clone().project(g.terminalView.camera);assert(Math.abs(projection.x)<.02&&Math.abs(projection.y)<.02,'focus on actual screen');
  const price=g.offerings.find(o=>o.key==='size').cost[0],cash=g.save.cash,height=g.pressVisualHeight(),button=r.byId('upgrades').children[g.offerings.findIndex(o=>o.key==='size')];assert(!button.hidden&&!button.disabled);button.onclick();assert.equal(g.save.cash,cash-price);assert(g.pressVisualHeight()>height&&g.terminalView.phase.startsWith('cut'));assert(g.press.scale.y<1);
  r.tick(45);assert(g.pos.distanceTo(pos)<1e-8&&g.terminalView.active);r.tick(100);assert.equal(g.terminalView.phase,'focused');assert(g.press.scale.distanceTo(new g.T.Vector3(1,1,1))<1e-9);assert.equal(g.save.cash,cash-price);
  const old=r.lockCalls.length;r.byId('close').onclick();assert.equal(g.terminalView.phase,'out');assert(!g.paused());assert.equal(r.lockCalls.length,old+1);assert.equal(r.byId('view').style.cursor,'none');
  r.tick(8);const y=g.cameraYaw();r.mouse(25);assert.notEqual(g.cameraYaw(),y);r.tick(25);assert.equal(g.terminalView.phase,'idle');assert(g.pos.distanceTo(pos)<.001);
  assert(g.aimFirstTerminal());g.openShop();r.tick(25);const next=r.byId('upgrades').children[g.offerings.findIndex(o=>o.key==='speed')];assert(!next.disabled&&!next.hidden);next.onclick();assert(g.terminalView.active&&g.press.scale.y<1);r.byId('close').onclick();assert(g.press.scale.distanceTo(new g.T.Vector3(1,1,1))<1e-9,'interruption restores the exact upgraded geometry');r.tick(25);assert(!g.terminalView.active);
  g.persist();const again=await boot(store,()=>.43,'',true);assert.equal(again.runtime.save.size,1);assert.equal(again.runtime.save.speed,1);assert(again.runtime.press.scale.distanceTo(new again.runtime.T.Vector3(1,1,1))<1e-9);assert.equal(again.runtime.terminalView.phase,'idle');
  console.log('PASS actual terminal opens with camera zoom, one purchase/growth cutaway, camera return, immediate lock/cursor, interruption and reload preserve upgraded machine');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
