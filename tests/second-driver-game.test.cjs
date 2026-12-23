// Existing first-driver controls plus a separately parked and simulated second fleet.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,empire,roadFleet,dispatchFleet,dispatchFleet2,tickRoadFleet,renderCustomerJobs,ROAD_DISPATCH,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--second-driver-game';
const branch=String.raw`
 if(process.argv[2]==='--second-driver-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;g.empire.setAutomation(false);};quiet();
  assert(g.empire.secondDriver);assert(!g.dispatchFleet2.model.visible);const cash=g.save.cash;
  const texts=()=>{g.renderCustomerJobs();const flat=el=>[el.textContent,...(el.children??[]).flatMap(flat)];return flat(r.byId('customerJobs'));};
  assert(texts().includes('Fahrer 1: frei · Fahrer 2: frei'));
  const [manual,a,b,c]=g.empire.offers;assert(g.empire.accept(manual.id,manual.vehicle));assert.notEqual(a.site,b.site);
  assert(g.empire.enqueue(a.id));assert(g.empire.enqueue(b.id));assert(g.empire.enqueue(c.id));
  // Block the second berth while allowing the first driver to leave.
  g.pos.set(330,0,34);g.fitObstacles();g.tickRoadFleet(0,1,0,0);assert.equal(g.empire.driverJob.id,a.id);assert(!g.empire.secondDriverJob);assert.equal(g.empire.nextQueued.id,b.id);assert(texts().includes('Vormerkung wartet auf freie Abfahrt am Depot.'));
  g.pos.set(0,0,0);g.fitObstacles();g.tickRoadFleet(0,1,0,0);assert.equal(g.empire.secondDriverJob.id,b.id);assert(g.dispatchFleet.model.visible&&g.dispatchFleet2.model.visible);
  assert.equal(g.empire.nextQueued.id,c.id);assert(texts().includes('Fahrer 1: auf Tour · Fahrer 2: auf Tour'));assert(g.dispatchFleet.model.position.distanceTo(g.dispatchFleet2.model.position)>10);
  const ar=g.empire.driverJob.remaining,br=g.empire.secondDriverJob.remaining;
  r.byId('pauseButton').onclick();r.tick(2,2000);assert.equal(g.empire.driverJob.remaining,ar);assert.equal(g.empire.secondDriverJob.remaining,br);r.byId('resume').onclick();r.flushLock();
  for(let i=0;i<20;i++)g.tickRoadFleet(0,.25,0,0);assert(g.empire.driverJob.remaining<ar&&g.empire.secondDriverJob.remaining<br);
  const saved=g.empire.snapshot();g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();g.pos.set(0,0,0);
  assert.equal(g.empire.driverJob.remaining,saved.driverJob.remaining);assert.equal(g.empire.secondDriverJob.remaining,saved.secondDriverJob.remaining);assert.equal(g.empire.nextQueued.id,c.id);assert(g.dispatchFleet.model.visible&&g.dispatchFleet2.model.visible);
  let steps=0;
  while((g.empire.driverJob||g.empire.secondDriverJob||g.empire.nextQueued)&&steps++<4500)g.tickRoadFleet(0,.25,0,0);
  assert.equal(g.empire.driverCompleted,3,JSON.stringify({steps,a:g.empire.driverJob,b:g.empire.secondDriverJob,queue:g.empire.driverQueue,apos:g.dispatchFleet.model.position,bpos:g.dispatchFleet2.model.position}));
  const net=[a,b,c].reduce((sum,x)=>sum+Math.floor(x.reward*.6),0);
  assert.equal(g.empire.driverRevenue,net);assert.equal(g.save.cash,cash+net);assert.equal(g.empire.active.id,manual.id);
  for(const material of new Set([a,b,c].map(x=>x.material)))assert.equal(g.warehouse.balance(material).inbound,[a,b,c].filter(x=>x.material===material).reduce((sum,x)=>sum+x.amount,0));
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert.equal(g.empire.driverCompleted,3);g.tickRoadFleet(0,1,0,0);assert.equal(g.save.cash,cash+net);
  const legacy=JSON.parse(store.get(key));delete legacy.endgame.secondDriver;delete legacy.endgame.secondDriverJob;const raw=JSON.stringify(legacy),migrated=new Map([[key,raw]]);r=await boot(migrated,()=>.43,'?playtest=1',true);r.runtime.persist();assert.equal(migrated.get(key+'-v102.22-fleet-backup'),raw);assert.equal(r.runtime.empire.driverCompleted,3);assert.equal(r.runtime.save.cash,cash+net);
  console.log('PASS second actual depot, blocked start, two simultaneous routes, pause, restore, three unique paid and received loads, independent manual order');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
