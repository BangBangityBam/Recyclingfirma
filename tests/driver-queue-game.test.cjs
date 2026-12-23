// Actual dispatch UI, queued job reservations, blocker, reload and two
// physically executed successive tours on the verified street network.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,empire,roadFleet,dispatchFleet,tickRoadFleet,renderCustomerJobs,ROAD_DISPATCH,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--driver-queue-game';
const branch=String.raw`
 if(process.argv[2]==='--driver-queue-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;g.empire.setAutomation(false);g.empire.state.secondDriver=false;};quiet();
  const flatten=e=>[e,...(e.children??[]).flatMap(flatten)];
  const buttons=label=>flatten(r.byId('customerJobs')).filter(e=>e.tag==='button'&&e.textContent===label);
  const board=()=>{g.pos.set(g.ROAD_DISPATCH.x+1.2,0,g.ROAD_DISPATCH.z);r.face(g.ROAD_DISPATCH.x,1.36,g.ROAD_DISPATCH.z);r.byId('action').onclick();assert(r.byId('jobMenu').open);};
  const close=()=>{r.byId('jobBack').onclick();r.flushLock();};
  const cash=g.save.cash;board();const manual=g.empire.offers[0];buttons('Selbst fahren')[0].onclick();assert.equal(g.empire.active.id,manual.id);
  const [a,b,c]=g.empire.offers;
  for(const job of [a,b,c]){const index=g.empire.offers.findIndex(x=>x.id===job.id);assert(!buttons('Für Fahrer vormerken')[index].disabled);buttons('Für Fahrer vormerken')[index].onclick();}
  assert.deepEqual(Array.from(g.empire.driverQueue,x=>x.id),[a.id,b.id,c.id]);assert(!g.empire.driverJob);assert(flatten(r.byId('customerJobs')).some(el=>el.textContent==='3 / 3 vorgemerkt'));
  // Cancelling the middle queued item must not cancel either other order.
  buttons('Vormerkung entfernen')[1].onclick();assert.deepEqual(Array.from(g.empire.driverQueue,x=>x.id),[a.id,c.id]);assert(!g.empire.offers.some(x=>x.id===b.id));
  g.empire.tick(60);g.empire.tick(15);assert(g.empire.offers.length);g.renderCustomerJobs();const extra=g.empire.offers[0];buttons('Für Fahrer vormerken')[0].onclick();assert.equal(g.empire.driverQueue.length,3);assert(buttons('Für Fahrer vormerken').every(x=>x.disabled));buttons('Vormerkung entfernen')[2].onclick();assert(!g.empire.offers.some(x=>x.id===extra.id));g.pos.set(279,0,34);close();
  // Occupy the real driver berth before simulation is advanced.
  g.pos.set(279,0,34);g.fitObstacles();g.tickRoadFleet(0,1,0,0);assert(!g.empire.driverJob,'driver must wait at blocked depot');assert.equal(g.empire.driverQueue.length,2);assert.equal(g.save.cash,cash);assert.equal(g.empire.active.id,manual.id);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert.equal(g.empire.active.id,manual.id);assert.deepEqual(Array.from(g.empire.driverQueue,x=>x.id),[a.id,c.id]);assert(!g.empire.driverJob);
  g.pos.set(0,0,0);r.byId('pauseButton').onclick();r.tick(2,2000);assert(!g.empire.driverJob,'must not auto-start while paused');r.byId('resume').onclick();r.flushLock();
  g.tickRoadFleet(0,1,0,0);assert.equal(g.empire.driverJob.id,a.id);assert.equal(g.empire.nextQueued.id,c.id);assert.equal(g.save.cash,cash);
  // At 0.5FPS an existing driver progresses in active time, never paused time.
  const rem=g.empire.driverJob.remaining,now=g.state().now;r.tick(2,2000);
  assert(Math.abs(rem-g.empire.driverJob.remaining-(g.state().now-now))<.01);
  r.byId('pauseButton').onclick();const paused=g.empire.driverJob.remaining;r.tick(3,2000);assert.equal(g.empire.driverJob.remaining,paused);r.byId('resume').onclick();r.flushLock();
  const duration=g.empire.driverJob.duration,netA=g.empire.driverJob.netReward;let steps=0;
  while(g.empire.driverJob.remaining>duration/2&&steps++<Math.ceil(duration)+2){g.tickRoadFleet(0,1,0,0);assert(!g.dispatchFleet.blocked);}
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert.equal(g.empire.driverJob.id,a.id);assert.equal(g.empire.nextQueued.id,c.id);
  steps=0;while(g.empire.driverCompleted===0&&steps++<Math.ceil(duration)+2){g.tickRoadFleet(0,1,0,0);if(g.empire.driverJob?.id===a.id)assert(!g.dispatchFleet.blocked);}
  assert.equal(g.empire.driverCompleted,1);assert.equal(g.warehouse.balance(a.material).inbound,a.amount);assert.equal(g.save.cash,cash+netA);assert.equal(g.empire.driverJob.id,c.id);assert.equal(g.empire.driverQueue.length,0);
  const netC=g.empire.driverJob.netReward,durC=g.empire.driverJob.duration;
  steps=0;while(g.empire.driverJob&&steps++<Math.ceil(durC)+2){g.tickRoadFleet(0,1,0,0);if(g.empire.driverJob)assert(!g.dispatchFleet.blocked);}
  assert(!g.empire.driverJob);assert.equal(g.empire.driverCompleted,2);assert.equal(g.empire.driverRevenue,netA+netC);assert.equal(g.save.cash,cash+netA+netC);
  assert.equal(g.warehouse.balance(c.material).inbound,c.amount+(a.material===c.material?a.amount:0));assert.equal(g.empire.active.id,manual.id);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert(!g.empire.driverJob&&!g.empire.driverQueue.length);assert.equal(g.save.cash,cash+netA+netC);assert.equal(g.empire.active.id,manual.id);g.tickRoadFleet(0,2,0,0);assert.equal(g.save.cash,cash+netA+netC);
  const old=JSON.parse(store.get(key));delete old.endgame.driverQueue;const raw=JSON.stringify(old),migration=new Map([[key,raw]]);r=await boot(migration,()=>.43,'?playtest=1',true);r.runtime.persist();assert.equal(migration.get(key+'-v102.21-dispatch-backup'),raw);assert.equal(r.runtime.empire.driverCompleted,2);assert.equal(r.runtime.save.cash,old.cash);assert.equal(r.runtime.empire.driverQueue.length,0);
  console.log('PASS real queue UI, reservation capacity/cancel, blocked depot, normal pause and 0.5 FPS, saved FIFO and active job, two real driver tours with exact unique payouts plus independent manual contract; old save migration');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
