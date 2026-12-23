const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,warehouseMode,PARK_PLANTS,PARK_RECEIPT,PARK_DROP,PARK_STORAGE,PARK_STORAGE_BAY,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,CUSTOMER_SITES,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-rubble-game';
const branch=String.raw`
 if(process.argv[2]==='--park-rubble-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;};quiet();
  for(let i=0;i<4;i++){for(const o of g.empire.offers)g.empire.reject(o.id);g.empire.tick(60);g.empire.tick(15);}
  const offer=g.empire.offers.find(o=>o.vehicle==='truck'&&o.material==='rubble');assert(offer);
  const site=g.CUSTOMER_SITES.find(s=>s.id===offer.site),bay=g.PARK_PLANTS.rubble.bay;
  assert(g.empire.accept(offer.id,'truck'));let f=g.roadFleet;assert(f.restore({type:'truck',x:site.x,z:site.z,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();
  g.pos.set(site.x+2.3,0,site.z);assert(g.roadCargoAction());r.tick(300);assert.equal(f.cargo.kind,'rubble');
  assert(f.restore({...f.serialize(),x:bay.x,z:bay.z,yaw:0},g.roadStrict));g.fitObstacles();
  g.pos.set(bay.x+2.3,0,bay.z);const cash=g.save.cash;assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);
  assert.equal(g.save.cash,cash+offer.reward);assert.equal(g.warehouse.plant('rubble').queue,6);assert.equal(g.warehouse.balance('rubble').inbound,0);
  for(const m of [...g.PARK_PLANTS.rubble.machines,...g.PARK_PLANTS.rubble.racks])assert(!g.obstacles.allows(m.x,m.z,.2));
  // A separately booked customer receipt in stock is physically loaded
  // and driven from storage 06 to the new plot 15 with the same truck.
  assert(g.warehouse.receive({id:'customer-941',material:'rubble',amount:12},'driver'));assert.equal(g.warehouse.store('rubble',12),12);
  const start=g.PARK_STORAGE_BAY;assert(f.restore({type:'truck',x:start.x,z:start.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();
  const storage=g.PARK_STORAGE;g.pos.set(storage.x,0,storage.z+2);r.face(storage.x,1.44,storage.z);r.byId('action').onclick();
  const row=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent==='Bauschutt');
  const prep=row.children.find(e=>e.textContent.includes('Transport vorbereiten'));assert(prep&&!prep.disabled&&prep.textContent.includes('6 Einheiten'));prep.onclick();r.byId('jobBack').onclick();
  g.pos.set(start.x+2.3,0,start.z);assert(g.roadCargoAction());assert.equal(f.phase,'loading');r.tick(300);
  assert.equal(f.cargo.kind,'rubble');assert.equal(g.warehouse.shipment.route,'storage-rubble');
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(f.cargo.kind,'rubble');assert.equal(g.warehouse.plantFree('rubble'),0);
  const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.60)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.60)+Math.cos(p.yaw)*f.spec.seatZ);
  assert(g.toggleRoadDrive()&&f.driving);
  function driveTo(px,pz){let count=0;
   while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<15000){
    const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));
    f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);
   }assert(count<15000,'rubble waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));
   for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);
  }
  driveTo(start.x,-384);driveTo(595,-384);driveTo(588,-377);driveTo(588,-239);driveTo(581,-232);driveTo(bay.x+7,-232);driveTo(bay.x,-239);driveTo(bay.x,bay.z);
  assert(g.toggleRoadDrive()&&!f.driving);const pose=f.pose;g.pos.set(pose.x+Math.cos(pose.yaw)*2.4,0,pose.z-Math.sin(pose.yaw)*2.4);
  assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);assert.equal(g.warehouse.plant('rubble').queue,12);assert.equal(g.save.cash,cash+offer.reward);
  const panel=g.PARK_PLANTS.rubble.panel;
  function open(){g.pos.set(panel.x,0,panel.z+2);r.face(panel.x,1.44,panel.z);assert.equal(g.warehouseMode(),'rubble');r.byId('action').onclick();}
  function button(name){return r.byId('parkWarehouse').children.find(e=>e.tag==='button'&&e.textContent.includes(name));}
  open();const metal=g.works.stock[0],b=button('Bauschutt brechen und sieben');assert(b&&!b.disabled);b.onclick();assert.equal(g.warehouse.plant('rubble').firstLeft,11);
  r.tick(180);assert.equal(g.warehouse.plant('rubble').firstLeft,11);r.byId('jobBack').onclick();r.tick(240);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert(g.warehouse.plant('rubble').firstLeft>0&&g.warehouse.plant('rubble').firstLeft<11);r.tick(480);
  assert.equal(g.warehouse.plant('rubble').queue,11);assert.equal(g.warehouse.plant('rubble').raw,3);assert.equal(g.works.stock[0],metal);
  open();button('Recycling-Baustoff abfüllen').onclick();assert.equal(g.warehouse.plant('rubble').secondLeft,7);r.byId('jobBack').onclick();r.tick(180);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();r.tick(300);assert.equal(g.warehouse.plant('rubble').products,1);
  open();button('1 Recycling-Baustoff verkaufen').onclick();assert.equal(g.save.cash,cash+offer.reward+42);assert(button('1 Recycling-Baustoff verkaufen').disabled);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;r.tick(250);assert.equal(g.save.cash,cash+offer.reward+42);assert.equal(g.warehouse.plant('rubble').sold,1);assert.equal(g.warehouse.balance('rubble').total,18);
  assert.equal(g.warehouse.residueHeld('rubble'),1);assert(!g.obstacles.allows(g.PARK_PLANTS.rubble.residue.x,g.PARK_PLANTS.rubble.residue.z,.2));
  open();button('Mineralische Reststoffe abgeben').onclick();assert.equal(g.warehouse.plant('rubble').residueJob.left,6);r.tick(180);assert.equal(g.warehouse.plant('rubble').residueJob.left,6);r.byId('jobBack').onclick();r.tick(120);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert(g.warehouse.plant('rubble').residueJob.left>0);r.tick(300);assert.equal(g.warehouse.residueHeld('rubble'),0);assert.equal(g.warehouse.plant('rubble').residueSent,1);assert.equal(g.save.cash,cash+offer.reward+42);
  // A genuine eight-column V102.11 state with glass AND electronics
  // inventory, active electronic second stage, and sealed residue.
  const legacy=JSON.parse(store.get(key)),w=legacy.parkWarehouse;
  for(const k of ['inbound','stored','released','total','sorting'])w[k]=w[k].slice(0,8);
  delete w.plants.rubble;w.recent=w.recent.filter(e=>e.material!=='rubble');w.inbound[5]=8;w.total[5]=8;
  w.total[6]=3;w.inbound[6]=1;w.released[6]=1;w.plants.glass.queue=1;w.plants.glass.products=1;
  w.total[7]=3;w.inbound[7]=1;w.released[7]=1;w.plants.electronics.queue=1;w.plants.electronics.secondLeft=5;
  const raw=JSON.stringify(legacy),migration=new Map([[key,raw]]);
  r=await boot(migration,()=>.43,'?playtest=1',true);g=r.runtime;quiet();
  assert.equal(g.warehouse.balance('bulk').inbound,8);assert.equal(g.warehouse.balance('glass').total,3);assert.equal(g.warehouse.plant('glass').products,1);assert.equal(g.warehouse.plant('electronics').secondLeft,5);assert.equal(g.warehouse.residueHeld('electronics'),1);
  g.persist();assert.equal(migration.get(key+'-v102.11-rubble-backup'),raw);
  assert(g.warehouse.receive({id:'customer-999',material:'rubble',amount:6},'driver'));
  assert.equal(g.warehouse.transferAmount('rubble','van','receipt-rubble'),0);
  assert(g.warehouse.stagePlant('rubble',6));assert(g.warehouse.startPlantFirst('rubble'));
  r.tick(5,2000);assert(g.warehouse.plant('rubble').firstLeft>.99&&g.warehouse.plant('rubble').firstLeft<1.01);assert.equal(g.warehouse.plant('electronics').products,1);
  r.tick(1,2000);assert.equal(g.warehouse.plant('rubble').queue,5);assert.equal(g.warehouse.plant('rubble').raw,3);assert.equal(g.warehouse.residueHeld('rubble'),1);assert.equal(g.warehouse.residueHeld('electronics'),1);
  console.log('PASS rubble truck-only pickup and real third-row drive, load/reload, bounded queue, plant stages and residue, one-time payout, nonempty 8-column migration and 0.5 FPS');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
