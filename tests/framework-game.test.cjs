// Actual UI and single-delivery completion hooks: mixed manual and driver
// deliveries, interrupted loaded/driver saves, and one final framework bonus.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {frameworks,warehouse,empire,roadFleet,roadStrict,roadCargoAction,tickRoadFleet,dispatchFleet,CUSTOMER_SITES,ROAD_DEPOT,ROAD_DISPATCH,PARK_DROP,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--framework-game';
const branch=String.raw`
 if(process.argv[2]==='--framework-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime,f=g.roadFleet;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;g.empire.setAutomation(false);};quiet();
  const flatten=e=>[e,...(e.children??[]).flatMap(flatten)];
  const buttons=label=>flatten(r.byId('customerJobs')).filter(e=>e.tag==='button'&&e.textContent===label);
  const board=()=>{g.pos.set(g.ROAD_DISPATCH.x+1.2,0,g.ROAD_DISPATCH.z);r.face(g.ROAD_DISPATCH.x,1.36,g.ROAD_DISPATCH.z);r.byId('action').onclick();assert(r.byId('jobMenu').open);};
  const close=()=>{r.byId('jobBack').onclick();r.flushLock();};
  const cash=g.save.cash;board();buttons('Großaufträge')[0].onclick();
  const card=flatten(r.byId('customerJobs')).find(el=>el.tag==='article'&&flatten(el).some(x=>x.textContent==='Südring · Gewerbepartner'));
  assert(card);const acceptFramework=flatten(card).find(x=>x.tag==='button'&&x.textContent==='Großauftrag annehmen');assert(acceptFramework&&!acceptFramework.disabled);acceptFramework.onclick();
  assert.equal(g.frameworks.active,'south');assert.equal(g.frameworks.revenue,0);buttons('Kundenaufträge')[0].onclick();close();
  function findOffer(pred){for(let i=0;i<10;i++){const offer=g.empire.offers.find(pred);if(offer)return offer;for(const p of [...g.empire.offers])g.empire.reject(p.id);g.empire.tick(60);g.empire.tick(15);}throw Error('could not find framework offer');}
  const farm=findOffer(o=>o.site==='farm'&&o.vehicle==='truck');assert.equal(farm.amount,16);
  function accept(offer){board();buttons('Kundenaufträge')[0].onclick();const index=g.empire.offers.findIndex(o=>o.id===offer.id);const b=buttons('Selbst fahren')[index];assert(b&&!b.disabled);b.onclick();assert.equal(g.empire.active.id,offer.id);close();}
  function side(){const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.8),0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.8));}
  function load(offer){const site=g.CUSTOMER_SITES.find(s=>s.id===offer.site);assert(f.restore({type:offer.vehicle,x:site.x,z:site.z,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();side();assert(g.roadCargoAction());assert.equal(f.phase,'loading');r.tick(300);assert.equal(f.cargo.jobId,offer.id);}
  function returnAt(site){assert(f.restore({...f.serialize(),x:site.x,z:site.z,yaw:0},g.roadStrict));g.fitObstacles();side();assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);assert.equal(f.cargo,null);}
  // Arrival fixtures exercise actual delivery completion; full new road
  // steering and collision are covered by customer-ring-game.
  accept(farm);load(farm);assert.equal(g.frameworks.done('south',0),0);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(g.frameworks.active,'south');assert.equal(g.frameworks.done('south',0),0);assert(f.cargo);
  returnAt(g.CUSTOMER_SITES.find(s=>s.id==='satellite'));assert.equal(g.frameworks.done('south',0),16);assert.equal(g.warehouse.satelliteStock('bio'),16);assert.equal(g.save.cash,cash+farm.reward);
  // Pause and resume actual framework UI; accepted quantities are retained.
  board();buttons('Großaufträge')[0].onclick();buttons('Vertrag pausieren')[0].onclick();assert.equal(g.frameworks.active,null);assert.equal(g.frameworks.done('south',0),16);buttons('Vertrag fortsetzen')[0].onclick();assert.equal(g.frameworks.active,'south');buttons('Kundenaufträge')[0].onclick();close();
  const elec=findOffer(o=>o.site==='tradepark'&&o.material==='electronics');const net=g.empire.driverNetReward(elec.id);
  board();const driver=buttons('Fahrer losschicken')[g.empire.offers.findIndex(o=>o.id===elec.id)];assert(driver&&!driver.disabled);driver.onclick();close();assert.equal(g.empire.driverJob.id,elec.id);g.pos.set(0,0,0);const dur=g.empire.driverJob.duration;
  let steps=0;while(g.empire.driverJob.remaining>dur/2&&steps++<Math.ceil(dur)+1){g.tickRoadFleet(0,1,0,0);assert(!g.dispatchFleet.blocked);}
  assert.equal(g.frameworks.done('south',1),0);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert(g.empire.driverJob);assert.equal(g.frameworks.done('south',0),16);
  steps=0;while(g.empire.driverJob&&steps++<Math.ceil(dur)+1){g.tickRoadFleet(0,1,0,0);if(g.empire.driverJob)assert(!g.dispatchFleet.blocked);}
  assert(!g.empire.driverJob);assert.equal(g.frameworks.done('south',1),8);assert.equal(g.warehouse.balance('electronics').inbound,8);assert.equal(g.save.cash,cash+farm.reward+net);assert.equal(g.frameworks.revenue,0);
  const bulk=findOffer(o=>o.site==='tradepark'&&o.material==='bulk');accept(bulk);load(bulk);assert.equal(g.frameworks.done('south',2),0);returnAt(g.PARK_DROP);
  assert.equal(g.frameworks.done('south',2),8);assert(g.frameworks.completed('south'));assert.equal(g.frameworks.revenue,90);assert.equal(g.save.cash,cash+farm.reward+net+bulk.reward+90);assert.equal(g.empire.manualRevenue,farm.reward+bulk.reward);assert.equal(g.empire.driverRevenue,net);
  g.persist();let saved=store.get(key);r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(g.frameworks.revenue,90);assert.equal(g.save.cash,cash+farm.reward+net+bulk.reward+90);assert(!g.frameworks.active);
  board();buttons('Großaufträge')[0].onclick();assert(flatten(r.byId('customerJobs')).some(el=>el.textContent==='Erledigt · $90'));close();assert(!g.frameworks.select('south',{satellite:true,vehicles:['van','truck']}));
  // Migration preserves all old progress and cash, without granting historical credits.
  const old=JSON.parse(saved);delete old.frameworkContracts;const raw=JSON.stringify(old),migration=new Map([[key,raw]]);r=await boot(migration,()=>.43,'?playtest=1',true);r.runtime.persist();assert.equal(migration.get(key+'-v102.20-framework-backup'),raw);assert.equal(r.runtime.frameworks.revenue,0);assert.equal(r.runtime.warehouse.balance('electronics').inbound,8);assert.equal(r.runtime.save.cash,old.cash);
  console.log('PASS actual Großaufträge UI, paid manual satellite and driver receipts, pause/resume, actual driver route, reload during cargo and transit, one final bonus, old balance and migration');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
