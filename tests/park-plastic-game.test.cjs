const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {parkPlastic,warehouseMode,PARK_PLASTIC,PARK_PLASTIC_MACHINES,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-plastic-game';
const branch=String.raw`
 if(process.argv[2]==='--park-plastic-game'){
  releaseAudio();releaseLateSound();const store=new Map();
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;};quiet();
  g.works.recover('plastic',6);const before=g.works.stock[2],cash=g.save.cash;
  for(const m of g.PARK_PLASTIC_MACHINES){assert(!g.obstacles.allows(m.x,m.z,.1));assert(g.phys.bodies.some(p=>Math.abs(p.position.x-m.x)<.001&&Math.abs(p.position.z-m.z)<.001));}
  const open=()=>{const panel=g.PARK_PLASTIC;g.pos.set(panel.x,0,panel.z+2);r.face(panel.x,1.44,panel.z);assert.equal(g.warehouseMode(),'plastic');r.byId('action').onclick();assert(r.byId('jobMenu').open);};
  const btn=(txt)=>r.byId('parkWarehouse').children.filter(e=>e.tag==='article').flatMap(e=>e.children).find(e=>e.textContent===txt);
  const close=()=>{r.byId('jobBack').onclick();r.flushLock();};
  open();const granulate=btn('Granulat herstellen');assert(!granulate.disabled);granulate.onclick();assert.equal(g.works.stock[2],before-3);
  const t=g.parkPlastic.remaining('granulate');r.tick(120);assert.equal(g.parkPlastic.remaining('granulate'),t);close();r.tick(180);g.persist();
  r=await boot(store,()=>.44,'?playtest=1',true);g=r.runtime;quiet();assert(g.parkPlastic.remaining('granulate')>0);r.tick(240);
  assert.equal(g.parkPlastic.granulate,1);open();btn('Granulat herstellen').onclick();close();r.tick(365);assert.equal(g.parkPlastic.granulate,2);assert.equal(g.works.stock[2],before-6);
  open();assert(!btn('Behälter formen').disabled);btn('Behälter formen').onclick();assert.equal(g.parkPlastic.granulate,0);close();r.tick(490);
  assert.equal(g.parkPlastic.crates,1);open();btn('1 verkaufen · $32').onclick();assert.equal(g.parkPlastic.crates,0);assert.equal(g.save.cash,cash+32);close();g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;assert.equal(g.save.cash,cash+32);assert.equal(g.parkPlastic.crates,0);open();assert(btn('1 verkaufen · $32').disabled);
  console.log('PASS actual park 09 UI: two physical machines, real raw stock consumed, 6/8 s cycles, pause/reload, crate sale and no duplicate money');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
