// Two actual new customer districts: manual collection with the complete
// western/eastern ring drive, delegated return, independent custody and save.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,tickRoadFleet,dispatchFleet,CUSTOMER_SITES,ROAD_DEPOT,ROAD_DISPATCH,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--customer-ring-game';
const branch=String.raw`
 if(process.argv[2]==='--customer-ring-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime,f=g.roadFleet;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;g.empire.setAutomation(false);};quiet();
  function findOffer(pred){for(let i=0;i<10;i++){const offer=g.empire.offers.find(pred);if(offer)return offer;for(const p of [...g.empire.offers])g.empire.reject(p.id);g.empire.tick(60);g.empire.tick(15);}throw Error('could not find new customer offer');}
  const farmer=findOffer(o=>o.site==='farm'&&o.vehicle==='van');assert(farmer.distanceKm>1);
  const cash=g.save.cash;g.pos.set(g.ROAD_DISPATCH.x+1.2,0,g.ROAD_DISPATCH.z);r.face(g.ROAD_DISPATCH.x,1.36,g.ROAD_DISPATCH.z);r.byId('action').onclick();
  const flatten=e=>[e,...(e.children??[]).flatMap(flatten)];
  const buttons=label=>flatten(r.byId('customerJobs')).filter(e=>e.tag==='button'&&e.textContent===label);
  const index=g.empire.offers.findIndex(o=>o.id===farmer.id);buttons('Selbst fahren')[index].onclick();assert.equal(g.empire.active.id,farmer.id);r.byId('jobBack').onclick();r.flushLock();
  function enter(){const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.6)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.6)+Math.cos(p.yaw)*f.spec.seatZ);assert(g.toggleRoadDrive()&&f.driving);}
  function drive(px,pz){let count=0;while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<16000){const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);}assert(count<16000,'ring waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);}
  function side(){const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.8),0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.8));}
  enter();drive(245,16);drive(253,7.5);drive(265,7.5);drive(943,7.5);drive(950,14.5);drive(950,193);drive(957,200);drive(1053,200);drive(1060,207);drive(1060,265);assert(g.toggleRoadDrive()&&!f.driving);side();
  assert(g.roadCargoAction());assert.equal(f.phase,'loading');r.tick(300);assert.equal(f.cargo.jobId,farmer.id);assert.equal(f.cargo.kind,'organics');
  assert.equal(g.save.cash,cash);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();
  assert.equal(f.cargo.jobId,farmer.id);assert(Math.hypot(f.pose.x-1060,f.pose.z-265)<5);assert.equal(g.empire.active.phase,'loaded');
  enter();drive(1060,207);drive(1067,200);drive(1363,200);drive(1370,193);drive(1370,14.5);drive(1363,7.5);drive(257,7.5);drive(245,15.5);drive(245,23);assert(g.toggleRoadDrive()&&!f.driving);side();
  assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);assert.equal(g.save.cash,cash+farmer.reward);assert.equal(g.warehouse.balance('bio').inbound,farmer.amount);assert.equal(g.empire.active,null);
  const trade=findOffer(o=>o.site==='tradepark'&&o.vehicle==='van');const reward=g.empire.driverNetReward(trade.id);
  g.pos.set(g.ROAD_DISPATCH.x+1.2,0,g.ROAD_DISPATCH.z);r.face(g.ROAD_DISPATCH.x,1.36,g.ROAD_DISPATCH.z);r.byId('action').onclick();const driverButton=buttons('Fahrer losschicken')[g.empire.offers.findIndex(o=>o.id===trade.id)];assert(driverButton&&!driverButton.disabled);driverButton.onclick();r.byId('jobBack').onclick();
  assert.equal(g.empire.driverJob.site,'tradepark');g.pos.set(0,0,0);const duration=g.empire.driverJob.duration;const time=g.state().now,remaining=g.empire.driverJob.remaining;r.tick(2,2000);const elapsed=g.state().now-time;assert(elapsed>1);assert(Math.abs(remaining-g.empire.driverJob.remaining-elapsed)<.01,'driver follows active time at 0.5 FPS');r.byId('pauseButton').onclick();const paused=g.empire.driverJob.remaining;r.tick(2,2000);assert.equal(g.empire.driverJob.remaining,paused);r.byId('resume').onclick();r.flushLock();let steps=0,region=false;
  while(g.empire.driverJob.remaining>duration/2&&steps++<Math.ceil(duration)+1){g.tickRoadFleet(0,1,0,0);assert(!g.dispatchFleet.blocked,'new route blocked at '+g.dispatchFleet.model.position.toArray());if(g.dispatchFleet.model.position.z>140)region=true;}
  assert(region,'driver traversed new southern road');g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();
  steps=0;while(g.empire.driverJob&&steps++<Math.ceil(duration)+1){g.tickRoadFleet(0,1,0,0);if(g.empire.driverJob)assert(!g.dispatchFleet.blocked,'new return blocked '+g.dispatchFleet.model.position.toArray());}
  assert(!g.empire.driverJob);assert.equal(g.warehouse.balance('electronics').inbound,trade.amount);assert.equal(g.save.cash,cash+farmer.reward+reward);g.persist();
  console.log('PASS true manual farm pickup via western road, eastern ring return and loaded restart; new tradepark delegated physical trip, reload, 0.5 FPS/pause, exact reward and separate materials');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
