const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,warehouseMode,PARK_PLANTS,PARK_RECEIPT,PARK_DROP,PARK_STORAGE,PARK_STORAGE_BAY,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,CUSTOMER_SITES,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-glass-game';
const branch=String.raw`
 if(process.argv[2]==='--park-glass-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;};quiet();
  for(let i=0;i<3;i++){for(const o of g.empire.offers)g.empire.reject(o.id);g.empire.tick(60);g.empire.tick(15);}
  const offer=g.empire.offers.find(o=>o.vehicle==='truck'&&o.material==='glass');assert(offer);
  const site=g.CUSTOMER_SITES.find(s=>s.id===offer.site),bay=g.PARK_PLANTS.glass.bay;
  assert(g.empire.accept(offer.id,'truck'));let f=g.roadFleet;assert(f.restore({type:'truck',x:site.x,z:site.z,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();
  g.pos.set(site.x+2.3,0,site.z);assert(g.roadCargoAction());r.tick(300);assert.equal(f.cargo.kind,'boxes');
  assert(f.restore({...f.serialize(),x:bay.x,z:bay.z,yaw:0},g.roadStrict));g.fitObstacles();
  g.pos.set(bay.x+2.3,0,bay.z);const cash=g.save.cash;assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);
  assert.equal(g.save.cash,cash+offer.reward);assert.equal(g.warehouse.plant('glass').queue,12);assert.equal(g.warehouse.balance('glass').inbound,0);
  for(const m of [...g.PARK_PLANTS.glass.machines,...g.PARK_PLANTS.glass.racks])assert(!g.obstacles.allows(m.x,m.z,.2));
  // A separately booked customer receipt in stock is physically loaded
  // and driven from storage 06 to the new plot 11 with the same truck.
  assert(g.warehouse.receive({id:'customer-941',material:'glass',amount:12},'driver'));assert.equal(g.warehouse.store('glass',12),12);
  const start=g.PARK_STORAGE_BAY;assert(f.restore({type:'truck',x:start.x,z:start.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();
  const storage=g.PARK_STORAGE;g.pos.set(storage.x,0,storage.z+2);r.face(storage.x,1.44,storage.z);r.byId('action').onclick();
  const row=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent==='Altglas');
  const prep=row.children.find(e=>e.textContent.includes('Transport vorbereiten'));assert(prep&&!prep.disabled&&prep.textContent.includes('6 Einheiten'));prep.onclick();r.byId('jobBack').onclick();
  g.pos.set(start.x+2.3,0,start.z);assert(g.roadCargoAction());assert.equal(f.phase,'loading');r.tick(300);
  assert.equal(f.cargo.kind,'boxes');assert.equal(g.warehouse.shipment.route,'storage-glass');
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(f.cargo.kind,'boxes');assert.equal(g.warehouse.plantFree('glass'),0);
  const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.60)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.60)+Math.cos(p.yaw)*f.spec.seatZ);
  assert(g.toggleRoadDrive()&&f.driving);
  function driveTo(px,pz){let count=0;
   while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<15000){
    const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));
    f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);
   }assert(count<15000,'glass waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));
   for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);
  }
  driveTo(start.x,-384);driveTo(595,-384);driveTo(588,-377);driveTo(588,-315);driveTo(581,-308);driveTo(bay.x+7,-308);driveTo(bay.x,-315);driveTo(bay.x,bay.z);
  assert(g.toggleRoadDrive()&&!f.driving);const pose=f.pose;g.pos.set(pose.x+Math.cos(pose.yaw)*2.4,0,pose.z-Math.sin(pose.yaw)*2.4);
  assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);assert.equal(g.warehouse.plant('glass').queue,18);assert.equal(g.save.cash,cash+offer.reward);
  const panel=g.PARK_PLANTS.glass.panel;
  function open(){g.pos.set(panel.x,0,panel.z+2);r.face(panel.x,1.44,panel.z);assert.equal(g.warehouseMode(),'glass');r.byId('action').onclick();}
  function button(name){return r.byId('parkWarehouse').children.find(e=>e.tag==='button'&&e.textContent.includes(name));}
  open();const metal=g.works.stock[0],b=button('Altglas sortieren und brechen');assert(b&&!b.disabled);b.onclick();assert.equal(g.warehouse.plant('glass').firstLeft,7);
  r.tick(180);assert.equal(g.warehouse.plant('glass').firstLeft,7);r.byId('jobBack').onclick();r.tick(240);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert(g.warehouse.plant('glass').firstLeft>0&&g.warehouse.plant('glass').firstLeft<7);r.tick(300);
  assert.equal(g.warehouse.plant('glass').queue,17);assert.equal(g.warehouse.plant('glass').raw,2);assert.equal(g.works.stock[0],metal);
  open();button('Recyclingglas herstellen').onclick();assert.equal(g.warehouse.plant('glass').secondLeft,9);r.byId('jobBack').onclick();r.tick(180);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();r.tick(390);assert.equal(g.warehouse.plant('glass').products,1);
  open();button('1 Recyclingglas verkaufen').onclick();assert.equal(g.save.cash,cash+offer.reward+22);assert(button('1 Recyclingglas verkaufen').disabled);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;r.tick(250);assert.equal(g.save.cash,cash+offer.reward+22);assert.equal(g.warehouse.plant('glass').sold,1);assert.equal(g.warehouse.balance('glass').total,24);
  // Exact six-column legacy v102.9 data and previously saved wood stock.
  const legacy=JSON.parse(store.get(key)),w=legacy.parkWarehouse;
  for(const k of ['inbound','stored','released','total','sorting'])w[k]=w[k].slice(0,6);
  delete w.plants;w.recent=w.recent.filter(e=>e.material!=='glass');w.inbound[5]=8;w.total[5]=8;
  const raw=JSON.stringify(legacy),migration=new Map([[key,raw]]);
  r=await boot(migration,()=>.43,'?playtest=1',true);g=r.runtime;quiet();
  assert.equal(g.warehouse.balance('bulk').inbound,8);g.persist();assert.equal(migration.get(key+'-v102.9-plant-backup'),raw);
  assert(g.warehouse.receive({id:'customer-999',material:'glass',amount:6},'driver'));
  assert(g.warehouse.stagePlant('glass',6));assert(g.warehouse.startPlantFirst('glass'));
  r.tick(3,2000);assert(g.warehouse.plant('glass').firstLeft>.99&&g.warehouse.plant('glass').firstLeft<1.01);r.tick(1,2000);assert.equal(g.warehouse.plant('glass').queue,5);assert.equal(g.warehouse.plant('glass').raw,2);
  console.log('PASS glass customer pickup, physical internal truck route, bounded queue, real plant controls, pause/reload, one-time payouts, six-column migration and 0.5 FPS');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
