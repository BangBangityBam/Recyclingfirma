const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,shuttle,shuttleFleet,SHUTTLE_BERTH,PARK_RECEIPT,PARK_DROP,PARK_STORAGE_BAY,tickRoadFleet,roadFleet,roadStrict,empire,renderJobBoard,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-shuttle-game';
const branch=String.raw`
 if(process.argv[2]==='--park-shuttle-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;g.empire.setAutomation(false);};quiet();
  const cash=g.save.cash,berth=g.SHUTTLE_BERTH,source=g.PARK_DROP,goal=g.PARK_STORAGE_BAY;
  assert(g.shuttle.owned&&!g.shuttle.enabled&&!g.shuttle.job);
  assert(g.warehouse.receive({id:'customer-801',material:'metal',amount:10},'driver'));
  g.pos.set(g.PARK_RECEIPT.x,0,g.PARK_RECEIPT.z+1.5);r.face(g.PARK_RECEIPT.x,1.4,g.PARK_RECEIPT.z);
  r.byId('action').onclick();assert(r.byId('jobMenu').open);
  const flat=e=>[e,...(e.children??[]).flatMap(flat)];const buttons=()=>flat(r.byId('parkWarehouse')).filter(e=>e.tag==='button');
  const start=buttons().find(b=>b.textContent==='Werksfahrer starten');assert(start&&!start.disabled);start.onclick();assert(g.shuttle.enabled);assert(!g.shuttle.job);
  g.pos.set(berth.x,0,berth.z);r.byId('jobBack').onclick();r.flushLock();
  // Occupied berth prevents spawning or starting.
  g.pos.set(berth.x,0,berth.z);g.tickRoadFleet(0,1,0,0);assert(!g.shuttle.job);
  g.pos.set(0,0,0);g.tickRoadFleet(0,1,0,0);assert(g.shuttle.job&&g.shuttleFleet.model.visible);assert.equal(g.shuttle.job.leg,0);
  assert.equal(g.warehouse.balance('metal').inbound,10);assert(!g.warehouse.shuttleCargo);
  // Occupied receiving bay prevents actual arrival, no early reservation.
  g.pos.set(source.x,0,source.z);for(let i=0;i<50;i++)g.tickRoadFleet(0,.5,0,0);
  assert(g.shuttleFleet.blocked);assert.equal(g.shuttle.job.leg,0);assert.equal(g.warehouse.balance('metal').inbound,10);assert(!g.warehouse.shipment);
  g.pos.set(0,0,0);g.persist();const elapsed=g.shuttle.job.elapsed;
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert.equal(g.shuttle.job.elapsed,elapsed);
  r.byId('pauseButton').onclick();r.tick(3,2000);assert.equal(g.shuttle.job.elapsed,elapsed);r.byId('resume').onclick();r.flushLock();
  let steps=0;while(!g.warehouse.shuttleCargo&&steps++<100)g.tickRoadFleet(0,.5,0,0);
  assert(g.warehouse.shuttleCargo);assert(!g.warehouse.transferCargo);assert.equal(g.warehouse.shipment.owner,'shuttle');assert.equal(g.shuttle.job.leg,1);
  const loaded=g.warehouse.shipment.amount;assert.equal(loaded,6);assert.equal(g.warehouse.balance('metal').inbound,4);assert.equal(g.warehouse.balance('metal').transit,6);
  // Same manual warehouse API cannot claim the autonomous van's cargo.
  assert(!g.warehouse.reserveTransfer('metal','van','receipt-storage'));assert(!g.warehouse.completeUnloading(g.warehouse.shuttleCargo));
  g.shuttle.setEnabled(false);g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();
  assert(g.warehouse.shuttleCargo&&!g.roadFleet.cargo);assert.equal(g.shuttle.job.leg,1);assert(!g.shuttle.enabled);
  g.pos.set(goal.x,0,goal.z);for(let i=0;i<90;i++)g.tickRoadFleet(0,.5,0,0);
  assert(g.shuttleFleet.blocked&&g.warehouse.shuttleCargo);assert.equal(g.warehouse.balance('metal').stored,0);
  g.pos.set(0,0,0);steps=0;while(g.shuttle.job&&steps++<200)g.tickRoadFleet(0,.5,0,0);
  assert(!g.shuttle.job);assert.equal(g.shuttle.tours,1);assert.equal(g.shuttle.units,6);assert.equal(g.warehouse.balance('metal').stored,6);assert.equal(g.warehouse.balance('metal').inbound,4);
  assert.equal(g.warehouse.balance('metal').total,10);assert.equal(g.save.cash,cash);assert(!g.warehouse.shipment);
  assert(Math.hypot(g.shuttleFleet.model.position.x-berth.x,g.shuttleFleet.model.position.z-berth.z)<.0001);
  // A real manual reservation takes precedence, even when automatic is enabled.
  const manual=g.warehouse.reserveTransfer('metal','van','receipt-storage');assert(manual);g.shuttle.setEnabled(true);g.tickRoadFleet(0,2,0,0);assert(!g.shuttle.job);assert(g.warehouse.cancelLoading());
  g.tickRoadFleet(0,2,0,0);assert(g.shuttle.job);
  // 0.5 FPS active time still advances the shuttle, and stopping while
  // en route causes an empty return rather than an unrequested new load.
  g.shuttle.setEnabled(false);steps=0;while(g.shuttle.job&&steps++<100)g.tickRoadFleet(0,2,0,0);
  assert(!g.shuttle.job);assert.equal(g.shuttle.tours,1);assert.equal(g.warehouse.balance('metal').inbound,4);
  g.persist();const legacy=JSON.parse(store.get(key));delete legacy.parkShuttle;const old=JSON.stringify(legacy),migrated=new Map([[key,old]]);
  r=await boot(migrated,()=>.43,'?playtest=1',true);g=r.runtime;g.persist();assert.equal(migrated.get(key+'-v102.24-shuttle-backup'),old);assert.equal(g.warehouse.balance('metal').stored,6);
  console.log('PASS actual shuttle UI, physical closed route, blocked source/destination, no early cargo, paused, reload with real custody, no duplicate manual transfer, stop, 0.5FPS, conserved inventory and old exact backup');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
