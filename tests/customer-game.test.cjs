// Exact game entry: customer jobs, vehicle movement/loading, save and payout.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');
const marker=" if(process.argv[2]==='--walking-contact'){";
let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {empire,roadFleet,autoFleet,roadSpace,roadStrict,roadCargoAction,tickRoadFleet,toggleRoadDrive,roadSelect,ROAD_DEPOT,ROAD_DISPATCH,CUSTOMER_SITES,customerSiteAt,');
process.argv[2]='--customer-game';
const branch=String.raw`
 if(process.argv[2]==='--customer-game'){
  releaseAudio();releaseLateSound();
  const old=JSON.stringify({cash:123}),oldStore=new Map([['recyclinghalle-01',old]]);
  const normal=await boot(oldStore,()=>.43,'',true),n=normal.runtime;assert(!n.empire.roadLicense&&!n.roadFleet.model.visible);
  assert(!n.empire.purchase('roadLicense',1e6,false));n.persist();assert.equal(oldStore.get('recyclinghalle-01-v100.26-backup'),old);assert.equal(n.save.cash,123);assert(!n.yardInside(400,-65,false,.25,false,false));
  const storage=new Map(),run=await boot(storage,()=>.43,'?playtest=1',true);let g=run.runtime;
  assert(g.empire.roadLicense&&g.roadFleet.model.visible);
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=100000;
  const walkToDispatch=()=>g.pos.set(g.ROAD_DISPATCH.x+1.2,0,g.ROAD_DISPATCH.z);
  walkToDispatch();g.showJobBoard();assert(run.byId('jobMenu').open);assert(run.byId('jobs').children.length>=10);
  const recurse=e=>[e,...(e.children??[]).flatMap(recurse)];
  const getButton=label=>recurse(run.byId('customerJobs')).find(x=>x.tag==='button'&&x.textContent===label&&!x.disabled);
  const first=g.empire.offers.find(o=>o.vehicle==='van');assert(first);
  // Reject an offer from the actual UI, not merely from the data class.
  const other=g.empire.offers.find(o=>o.id!==first.id);assert(other);
  const beforeCount=g.empire.offers.length;
  const reject=recurse(run.byId('customerJobs')).filter(x=>x.tag==='button'&&x.textContent==='Ablehnen');
  assert(reject.length>=2);reject[g.empire.offers.findIndex(o=>o.id===other.id)].onclick();
  assert.equal(g.empire.offers.length,beforeCount-1);assert(!g.empire.offers.some(o=>o.id===other.id));
  const accept=recurse(run.byId('customerJobs')).filter(x=>x.tag==='button'&&x.textContent==='Selbst fahren');
  assert(accept.length>0);accept[g.empire.offers.findIndex(o=>o.id===first.id)].onclick();
  assert.equal(g.empire.active.id,first.id);
  run.byId('jobBack').onclick();
  assert(!run.byId('jobMenu').open);
  // Actual enter/drive/exit via the game control hook.
  const atCab=()=>{const f=g.roadFleet,p=f.pose;
   g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.60)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.60)+Math.cos(p.yaw)*f.spec.seatZ);};
  atCab();assert(g.toggleRoadDrive()&&g.roadFleet.driving);
  const start=g.roadFleet.pose;g.keys.add('KeyW');run.tick(60);g.keys.clear();run.tick(60);
  assert(Math.hypot(g.roadFleet.pose.x-start.x,g.roadFleet.pose.z-start.z)>.5);assert(g.roadFleet.speed<.1);
  assert(g.toggleRoadDrive()&&!g.roadFleet.driving);
  const site=g.CUSTOMER_SITES.find(s=>s.id===first.site);
  // Drive real geometry with the actual RoadFleet integrator and exact game
  // collision callback. This is deterministic input, not a gameplay teleport.
  function driveTo(px,pz){
    const f=g.roadFleet;let count=0;
    while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<15000){
     const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));
     const steer=Math.max(-1,Math.min(1,-error*2.4));
     const throttle=Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed);
     f.update(.1,throttle,steer,g.roadSpace);
    }
    console.log('route',px,pz,JSON.stringify(f.pose),count);assert(count<15000,'drive waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));
    for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);
  }
  atCab();assert(g.toggleRoadDrive()&&g.roadFleet.driving);
  driveTo(245,16);driveTo(253,7.5);driveTo(265,7.5);if(site.z!==7.5){driveTo(site.x-7,7.5);driveTo(site.x,7.5+Math.sign(site.z-7.5)*7);driveTo(site.x,site.z);}else driveTo(site.x,site.z);
  assert(Math.hypot(g.roadFleet.pose.x-site.x,g.roadFleet.pose.z-site.z)<8);
  assert(g.toggleRoadDrive()&&!g.roadFleet.driving);assert(g.roadCargoAction());assert.equal(g.roadFleet.phase,'loading');
  const cashBefore=g.save.cash;run.tick(300);assert.equal(g.roadFleet.phase,'idle');assert.equal(g.empire.active.phase,'loaded');assert.equal(g.roadFleet.cargo.jobId,first.id);assert.equal(g.save.cash,cashBefore);
  g.persist();
  const re=await boot(storage,()=>.44,'?playtest=1',true);g=re.runtime;
  assert.equal(g.empire.active.phase,'loaded');assert.equal(g.roadFleet.cargo.jobId,first.id);assert(Math.hypot(g.roadFleet.pose.x-site.x,g.roadFleet.pose.z-site.z)<8);
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=100000;
  atCab();assert(g.toggleRoadDrive()&&g.roadFleet.driving);
  if(site.z!==7.5){driveTo(site.x,7.5+Math.sign(site.z-7.5)*7);driveTo(site.x-7,7.5);}driveTo(257,7.5);driveTo(245,15.5);driveTo(245,23);
  assert(g.toggleRoadDrive()&&!g.roadFleet.driving);assert(g.roadCargoAction());assert.equal(g.roadFleet.phase,'unloading');
  const pre=g.save.cash;re.tick(300);assert.equal(g.roadFleet.cargo,null);assert.equal(g.empire.active,null);assert.equal(g.save.cash,pre+first.reward);
  g.persist();assert(!g.empire.deliverAtFactory('van'));assert.equal(g.save.cash,pre+first.reward);
  const final=await boot(storage,()=>.45,'?playtest=1',true);assert.equal(final.runtime.empire.manualCompleted,1);assert.equal(final.runtime.save.cash,pre+first.reward);assert.equal(final.runtime.roadFleet.cargo,null);
  // Automation pays only from its simulated timer, separate from manual job.
  g=final.runtime;assert(g.empire.setAutomation(true));const autoCash=g.save.cash;
  const autoStart=g.autoFleet.model.position.clone(),stand=g.pos.clone();
  g.pos.copy(autoStart);g.tickRoadFleet(0,1,0,0);assert(g.autoFleet.blocked);assert.equal(g.empire.autoRemaining,180);assert.equal(g.save.cash,autoCash);
  g.pos.copy(stand);
  for(let i=0;i<90;i++)g.tickRoadFleet(0,1,0,0);
  assert.equal(g.empire.autoRemaining,90);const mid=g.autoFleet.model.position.clone();assert(mid.distanceTo(autoStart)>20);g.persist();
  const autoReload=await boot(storage,()=>.45,'?playtest=1',true);g=autoReload.runtime;
  assert.equal(g.empire.autoRemaining,90);assert(g.autoFleet.model.position.distanceTo(mid)<.001);
  for(let i=0;i<90;i++)g.tickRoadFleet(0,1,0,0);
  assert(g.autoFleet.model.position.distanceTo(autoStart)<.01,'full loop returns to berth');
  assert.equal(g.empire.autoCompleted,1);assert.equal(g.save.cash,autoCash+42);
  console.log('PASS actual customer board, reject, accept, gate/road driving out and back, loading, reload with cargo, exact one-time reward, separate automation and normal save');
  return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
