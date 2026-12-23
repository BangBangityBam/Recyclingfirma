// Real customer intake at the satellite, isolated custody, then vehicle travel
// to plot 05 using the actual steering integrator and collision callbacks.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,warehouseMode,SATELLITE_PANEL,SATELLITE_RACKS,PARK_DROP,PARK_RECEIPT,CUSTOMER_SITES,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--satellite-game';
const branch=String.raw`
 if(process.argv[2]==='--satellite-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime,f=g.roadFleet;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;g.empire.setAutomation(false);};quiet();
  const offer=g.empire.offers.find(o=>o.vehicle==='van'&&o.material==='mixed'),site=g.CUSTOMER_SITES.find(s=>s.id===offer.site),remote=g.CUSTOMER_SITES.find(s=>s.id==='satellite');
  const cash=g.save.cash;assert(g.empire.accept(offer.id,'van'));assert(f.restore({type:'van',x:site.x,z:site.z,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();
  const side=()=>{const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.8),0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.8));};
  side();assert(g.roadCargoAction());r.tick(300);assert.equal(f.cargo.jobId,offer.id);
  // Site arrival fixture, as used by specialist customer tests.
  assert(f.restore({...f.serialize(),x:remote.x,z:remote.z,yaw:0},g.roadStrict));g.fitObstacles();side();assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);
  assert.equal(g.save.cash,cash+offer.reward);assert.equal(g.warehouse.satelliteStock('mixed'),offer.amount);assert.equal(g.warehouse.balance('mixed').inbound,0);assert.equal(f.cargo,null);
  const choose=()=>{const panel=g.SATELLITE_PANEL;g.pos.set(panel.x,0,panel.z+1.4);r.face(panel.x,1.34,panel.z);assert.equal(g.warehouseMode(),'satellite');r.byId('action').onclick();assert(r.byId('jobMenu').open);const row=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent==='Mischschrott');assert(row);const b=row.children.find(e=>e.tag==='button');assert(b&&!b.disabled);b.onclick();r.byId('jobBack').onclick();r.flushLock();};
  for(const b of [g.SATELLITE_PANEL,...g.SATELLITE_RACKS])assert(!g.obstacles.allows(b.x,b.z,.2),'visible rack/console blocks walking');
  choose();side();assert(g.roadCargoAction());assert.equal(f.phase,'loading');g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(g.warehouse.satelliteStock('mixed'),offer.amount);assert.equal(f.cargo,null);
  choose();side();assert(g.roadCargoAction());r.tick(300);assert.equal(f.cargo.jobId,'park-internal-sort');assert.equal(g.warehouse.shipment.route,'satellite-receipt');assert.equal(g.warehouse.satelliteStock('mixed'),0);
  assert(g.roadCargoAction());assert.equal(f.phase,'idle','wrong delivery bay must not unload');g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(f.cargo.jobId,'park-internal-sort');assert.equal(g.warehouse.balance('mixed').transit,offer.amount);
  const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.6)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.6)+Math.cos(p.yaw)*f.spec.seatZ);assert(g.toggleRoadDrive()&&f.driving);
  function drive(px,pz){let count=0;while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<16000){const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);}assert(count<16000,'satellite waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);}
  const d=g.PARK_DROP;drive(1300,14.5);drive(1293,7.5);drive(315,7.5);drive(308,.5);drive(308,-377);drive(315,-384);drive(d.x-7,-384);drive(d.x,-390);drive(d.x,d.z);
  assert(g.toggleRoadDrive()&&!f.driving);side();assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);assert.equal(f.cargo,null);assert.equal(g.warehouse.balance('mixed').inbound,offer.amount);assert.equal(g.warehouse.balance('mixed').total,offer.amount);assert.equal(g.warehouse.satelliteUsed,0);assert.equal(g.save.cash,cash+offer.reward);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;assert.equal(g.warehouse.balance('mixed').inbound,offer.amount);assert.equal(g.save.cash,cash+offer.reward);assert(!g.warehouse.shipment);
  const old=JSON.parse(store.get(key));delete old.parkWarehouse.satellite;const raw=JSON.stringify(old);const migrated=new Map([[key,raw]]);r=await boot(migrated,()=>.43,'?playtest=1',true);r.runtime.persist();assert.equal(migrated.get(key+'-v102.18-satellite-backup'),raw);assert.equal(r.runtime.warehouse.balance('mixed').inbound,offer.amount);
  // A full remote site may not swallow an active customer contract or its fee.
  const blocked=await boot(new Map(),()=>.43,'?playtest=1',true);g=blocked.runtime;f=g.roadFleet;quiet();
  for(let i=500;i<503;i++)assert(g.warehouse.receive({id:'customer-'+i,material:'metal',amount:24},'manual','satellite'));
  const next=g.empire.offers.find(o=>o.vehicle==='van');assert(g.empire.accept(next.id,'van'));
  const pickup=g.CUSTOMER_SITES.find(s=>s.id===next.site);assert(f.restore({type:'van',x:pickup.x,z:pickup.z,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();side();assert(g.roadCargoAction());blocked.tick(300);
  assert(f.restore({...f.serialize(),x:remote.x,z:remote.z,yaw:0},g.roadStrict));g.fitObstacles();side();const before=g.save.cash;assert(g.roadCargoAction());assert.equal(f.phase,'idle');assert.equal(g.empire.active.phase,'loaded');assert.equal(f.cargo.jobId,next.id);assert.equal(g.save.cash,before);assert.equal(g.warehouse.satelliteUsed,72);
  assert(f.restore({...f.serialize(),x:d.x,z:d.z,yaw:0},g.roadStrict));g.fitObstacles();side();assert(g.roadCargoAction());assert.equal(f.phase,'unloading');blocked.tick(300);assert.equal(g.empire.active,null);assert.equal(g.save.cash,before+next.reward);assert.equal(g.warehouse.satelliteUsed,72);assert.equal(g.warehouse.balance(next.material).inbound,next.amount);
  console.log('PASS full site prevents unload and payment; factory alternative remains available');
  console.log('PASS actual satellite intake and paid customer contract, real panel, physical racks, loading and loaded saves, cross-region drive to 05, no double payment, correct custody, old save migration');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
