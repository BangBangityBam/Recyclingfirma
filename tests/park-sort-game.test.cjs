const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,warehouseMode,PARK_STORAGE,PARK_SORT,PARK_STORAGE_BAY,PARK_SORT_BAY,PARK_SORT_MACHINE,PARK_TRANSFER_ID,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-sort-game';
const branch=String.raw`
 if(process.argv[2]==='--park-sort-game'){
  releaseAudio();releaseLateSound();const store=new Map();
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;};quiet();
  // Seed the custody ledger using the same receipt input as the existing
  // end-to-end paid customer/driver tests; all transport actions below are real.
  assert(g.warehouse.receive({id:'customer-400',material:'mixed',amount:6},'manual'));
  assert.equal(g.warehouse.store('mixed',6),6);
  const start=g.PARK_STORAGE_BAY,goal=g.PARK_SORT_BAY;
  assert(g.roadFleet.restore({type:'van',x:start.x,z:start.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();
  const prepare=()=>{const p=g.PARK_STORAGE;g.pos.set(p.x,0,p.z+2);r.face(p.x,1.44,p.z);assert.equal(g.warehouseMode(),'storage');r.byId('action').onclick();assert(r.byId('jobMenu').open);
   const row=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent==='Mischschrott');
   const button=row.children.find(e=>e.textContent.includes('Transport vorbereiten'));assert(button&&!button.disabled);button.onclick();r.byId('jobBack').onclick();r.flushLock();
   g.pos.set(start.x+2,0,start.z);assert(g.roadCargoAction());assert.equal(g.roadFleet.phase,'loading');};
  prepare();r.tick(60);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();
  assert.equal(g.roadFleet.cargo,null);assert.equal(g.warehouse.balance('mixed').stored,6);
  assert.equal(g.warehouse.shipment,null);prepare();r.tick(300);
  assert.equal(g.roadFleet.cargo.jobId,g.PARK_TRANSFER_ID);assert.equal(g.warehouse.shipment.loaded,true);assert.equal(g.warehouse.balance('mixed').stored,0);
  // Persist a loaded vehicle, then restore its physical model and custody.
  g.persist();r=await boot(store,()=>.44,'?playtest=1',true);g=r.runtime;quiet();
  const f=g.roadFleet,p=f.pose;assert.equal(f.cargo.jobId,g.PARK_TRANSFER_ID);
  g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.60)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.60)+Math.cos(p.yaw)*f.spec.seatZ);
  assert(g.toggleRoadDrive()&&f.driving);
  function driveTo(px,pz){
   let count=0;
   while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<15000){
    const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));
    f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);
   }
   assert(count<15000,'park waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));
   for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);
  }
  driveTo(start.x,-384);driveTo(goal.x-7,-384);driveTo(goal.x,-390);driveTo(goal.x,goal.z);
  assert(Math.hypot(goal.x-f.pose.x,goal.z-f.pose.z)<4);assert(g.toggleRoadDrive()&&!f.driving);
  const pose=f.pose;g.pos.set(pose.x+Math.cos(pose.yaw)*2,0,pose.z-Math.sin(pose.yaw)*2);
  assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(60);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();
  assert.equal(g.roadFleet.cargo.jobId,g.PARK_TRANSFER_ID);assert.equal(g.warehouse.balance('mixed').sorting,0);
  const q=g.roadFleet.pose;g.pos.set(q.x+Math.cos(q.yaw)*2,0,q.z-Math.sin(q.yaw)*2);
  assert(g.roadCargoAction());assert.equal(g.roadFleet.phase,'unloading');r.tick(300);
  assert.equal(g.roadFleet.cargo,null);assert.equal(g.warehouse.balance('mixed').sorting,6);assert(!g.warehouse.shipment);
  assert(!g.obstacles.allows(g.PARK_SORT_MACHINE.x,g.PARK_SORT_MACHINE.z,.2));
  const panel=g.PARK_SORT;g.pos.set(panel.x,0,panel.z+2);r.face(panel.x,1.44,panel.z);assert.equal(g.warehouseMode(),'sorting');r.byId('action').onclick();assert(r.byId('jobMenu').open);
  const row=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent==='Mischschrott');
  const stock=g.works.stock.slice(0,3),money=g.save.cash;assert(!row.children[2].disabled);row.children[2].onclick();assert(g.warehouse.cycle);
  const remaining=g.warehouse.cycle.remaining;r.tick(300);assert.equal(g.warehouse.cycle.remaining,remaining);
  r.byId('jobBack').onclick();r.flushLock();r.tick(120);assert(g.warehouse.cycle.remaining<remaining);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert(g.warehouse.cycle&&g.warehouse.cycle.remaining<remaining);r.tick(240);
  assert(!g.warehouse.cycle);assert.equal(g.warehouse.balance('mixed').released,6);assert.equal(g.warehouse.balance('mixed').sorting,0);
  assert.deepEqual(Array.from(g.works.stock.slice(0,3)),Array.from([stock[0]+4,stock[1]+2,stock[2]]));assert.equal(g.save.cash,money);
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;r.tick(300);assert.equal(g.warehouse.balance('mixed').released,6);assert.deepEqual(Array.from(g.works.stock.slice(0,3)),Array.from([stock[0]+4,stock[1]+2,stock[2]]));
  console.log('PASS live game: physical bay loading, road drive from 06 to 07, interrupted load/unload and cycle reload, pause, accurate inventory and no extra cash');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
