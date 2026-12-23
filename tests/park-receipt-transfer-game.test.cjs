const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,warehouseMode,PARK_RECEIPT,PARK_DROP,PARK_STORAGE,PARK_SORT,PARK_STORAGE_BAY,PARK_SORT_BAY,PARK_SORT_MACHINE,PARK_TRANSFER_ID,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-receipt-transfer-game';

const branch=String.raw`
 if(process.argv[2]==='--park-receipt-transfer-game'){
  releaseAudio();releaseLateSound();const store=new Map();
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
  assert(g.warehouse.receive({id:'customer-401',material:'metal',amount:6},'driver'));
  const start=g.PARK_DROP,goal=g.PARK_STORAGE_BAY,receipt=g.PARK_RECEIPT;
  const f=g.roadFleet;assert(f.restore({type:'van',x:start.x,z:start.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();
  g.pos.set(receipt.x,0,receipt.z+2);r.face(receipt.x,1.44,receipt.z);assert.equal(g.warehouseMode(),'receipt');r.byId('action').onclick();
  const row=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent==='Metallschrott');
  const button=row.children.find(e=>e.textContent.includes('Transport vorbereiten'));assert(button&&!button.disabled);button.onclick();r.byId('jobBack').onclick();r.flushLock();
  g.pos.set(start.x+2,0,start.z);assert(g.roadCargoAction());assert.equal(f.phase,'loading');r.tick(300);
  assert.equal(f.cargo.jobId,g.PARK_TRANSFER_ID);assert.equal(g.warehouse.shipment.route,'receipt-storage');
  const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.60)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.60)+Math.cos(p.yaw)*f.spec.seatZ);
  assert(g.toggleRoadDrive()&&f.driving);
  function driveTo(px,pz){
   let count=0;while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<15000){
    const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));
    f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);
   }assert(count<15000,'park waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));
   for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);
  }
  driveTo(start.x,-384);driveTo(goal.x-7,-384);driveTo(goal.x,-390);driveTo(goal.x,goal.z);
  assert(g.toggleRoadDrive()&&!f.driving);const pose=f.pose;g.pos.set(pose.x+Math.cos(pose.yaw)*2,0,pose.z-Math.sin(pose.yaw)*2);
  const cash=g.save.cash;assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);
  assert.equal(f.cargo,null);assert.equal(g.warehouse.balance('metal').stored,6);assert.equal(g.warehouse.balance('metal').inbound,0);assert.equal(g.warehouse.balance('metal').total,6);assert.equal(g.save.cash,cash);
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;assert.equal(g.warehouse.balance('metal').stored,6);assert(!g.warehouse.shipment);
  console.log('PASS physical receipt 05 to warehouse 06: actual load, road drive, unloading, no duplicate payout, stable save');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
