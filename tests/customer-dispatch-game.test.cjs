// Actual Auftragstafel, real physical route, blocked wait, mid-route reload
// and independent manual plus delegated customer contracts.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,empire,roadFleet,dispatchFleet,tickRoadFleet,ROAD_DEPOT,ROAD_DISPATCH,DRIVER_DEPOT,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--customer-dispatch-game';
const branch=String.raw`
 if(process.argv[2]==='--customer-dispatch-game'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.42,'?playtest=1',true);let g=run.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
  g.pos.set(g.ROAD_DISPATCH.x+1.2,0,g.ROAD_DISPATCH.z);run.face(g.ROAD_DISPATCH.x,1.36,g.ROAD_DISPATCH.z);run.byId('action').onclick();
  assert(run.byId('jobMenu').open);
  const flatten=e=>[e,...(e.children??[]).flatMap(flatten)];
  const buttons=label=>flatten(run.byId('customerJobs')).filter(e=>e.tag==='button'&&e.textContent===label);
  const manual=g.empire.offers[0];buttons('Selbst fahren')[0].onclick();assert.equal(g.empire.active.id,manual.id);
  const offer=g.empire.offers[0],net=g.empire.driverNetReward(offer.id);
  assert(net>0&&net<offer.reward);const dispatch=buttons('Fahrer losschicken')[0];assert(!dispatch.disabled);dispatch.onclick();
  assert.equal(g.empire.active.id,manual.id);assert.equal(g.empire.driverJob.id,offer.id);assert(g.dispatchFleet.model.visible);
  assert(!g.empire.offers.some(o=>o.id===offer.id));assert(!g.empire.canDispatch(g.empire.offers[0].id));
  run.byId('jobBack').onclick();g.pos.set(12,0,6.85);
  const initial=g.empire.driverJob.remaining,initialPose=g.dispatchFleet.model.position.clone();
  // Player directly obstructs departure: no time or payment.
  const oldPosition=g.pos.clone();g.pos.copy(initialPose);const cash=g.save.cash;
  g.tickRoadFleet(0,1,0,0);assert(g.dispatchFleet.blocked);assert.equal(g.empire.driverJob.remaining,initial);assert.equal(g.save.cash,cash);
  g.pos.copy(oldPosition);
  let steps=0;while(g.empire.driverJob.remaining>initial/2&&steps++<Math.ceil(initial)+1){g.tickRoadFleet(0,1,0,0);assert(!g.dispatchFleet.blocked,'unexpected physical blockage during unobstructed route');}
  assert(steps<Math.ceil(initial)+1);assert(g.dispatchFleet.model.position.distanceTo(initialPose)>30);
  const beforeReload=g.empire.driverJob.remaining,where=g.dispatchFleet.model.position.clone();
  g.persist();const re=await boot(store,()=>.45,'?playtest=1',true);g=re.runtime;
  assert.equal(g.empire.active.id,manual.id);assert.equal(g.empire.driverJob.id,offer.id);
  assert.equal(g.empire.driverJob.remaining,beforeReload);assert(g.dispatchFleet.model.position.distanceTo(where)<.00001);
  assert.equal(g.save.cash,cash);
  steps=0;while(g.empire.driverJob&&steps++<Math.ceil(initial)+1){g.tickRoadFleet(0,1,0,0);if(g.empire.driverJob)assert(!g.dispatchFleet.blocked,'unexpected blockage after reload');}
  assert(!g.empire.driverJob);assert.equal(g.empire.active.id,manual.id);assert.equal(g.empire.driverCompleted,1);
  assert.equal(g.warehouse.balance(offer.material).inbound,offer.amount);assert.equal(g.empire.driverRevenue,net);assert.equal(g.save.cash,cash+net);assert(!g.dispatchFleet.model.visible);
  g.persist();const after=await boot(store,()=>.45,'?playtest=1',true);assert.equal(after.runtime.save.cash,cash+net);assert.equal(after.runtime.empire.tickDriver(60,true),0);assert.equal(after.runtime.warehouse.balance(offer.material).total,offer.amount);
  // Both paid routes use the same north loading bay at the logistics
  // yard. A dispatch must wait for an existing scheduled trip to complete.
  const shared=await boot(new Map(),()=>.43,'?playtest=1',true);g=shared.runtime;
  g.pos.set(12,0,6.85);assert(g.empire.setAutomation(true));
  for(let i=0;i<90;i++)g.tickRoadFleet(0,1,0,0);
  assert.equal(g.empire.autoRemaining,90);
  const logistics=g.empire.offers.find(o=>o.site==='logistics');assert(logistics);
  g.pos.set(g.ROAD_DISPATCH.x+1.2,0,g.ROAD_DISPATCH.z);shared.face(g.ROAD_DISPATCH.x,1.36,g.ROAD_DISPATCH.z);shared.byId('action').onclick();
  const choices=flatten(shared.byId('customerJobs')).filter(e=>e.tag==='button'&&e.textContent==='Fahrer losschicken');
  choices[g.empire.offers.findIndex(o=>o.id===logistics.id)].onclick();assert.equal(g.empire.driverJob.site,'logistics');
  shared.byId('jobBack').onclick();g.pos.set(12,0,6.85);
  const wait=g.empire.driverJob.remaining,park=g.dispatchFleet.model.position.clone(),lineBefore=g.empire.autoRemaining;
  g.tickRoadFleet(0,1,0,0);assert.equal(g.empire.driverJob.remaining,wait);assert(Math.abs(g.empire.autoRemaining-(lineBefore-1))<1e-6);assert(g.dispatchFleet.model.position.distanceTo(park)<.0001);
  for(let k=0;k<Math.ceil(lineBefore-1);k++)g.tickRoadFleet(0,1,0,0);
  assert.equal(g.empire.autoCompleted,1);assert(g.empire.driverJob.remaining<wait);
  const lineTimer=g.empire.autoRemaining;g.tickRoadFleet(0,1,0,0);assert.equal(g.empire.autoRemaining,lineTimer,'scheduled truck waits at berth');
  console.log('PASS shared logistics bay reserved to avoid two automated vehicles blocking each other');
  console.log('PASS manual + driver Auftragstafel independently, actual vehicle at berth, blocked departure, traversed route, mid-trip reload without jump, exact reduced payout, no replay');
  return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
