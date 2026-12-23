const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,warehouseMode,PARK_PLANTS,PARK_RECEIPT,PARK_DROP,PARK_STORAGE,PARK_STORAGE_BAY,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,CUSTOMER_SITES,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-hazardous-game';
const branch=String.raw`
 if(process.argv[2]==='--park-hazardous-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;};quiet();
  for(let i=0;i<4;i++){for(const o of g.empire.offers)g.empire.reject(o.id);g.empire.tick(60);g.empire.tick(15);}
  const offer=g.empire.offers.find(o=>o.vehicle==='truck'&&o.material==='hazardous');assert(offer);
  const site=g.CUSTOMER_SITES.find(s=>s.id===offer.site),bay=g.PARK_PLANTS.hazardous.bay;
  assert(g.empire.accept(offer.id,'truck'));let f=g.roadFleet;assert(f.restore({type:'truck',x:site.x,z:site.z,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();
  g.pos.set(site.x+2.3,0,site.z);assert(g.roadCargoAction());r.tick(300);assert.equal(f.cargo.kind,'sealed');
  const wrong=g.PARK_PLANTS.electronics.bay;assert(f.restore({...f.serialize(),x:wrong.x,z:wrong.z,yaw:0},g.roadStrict));g.fitObstacles();g.pos.set(wrong.x+2.3,0,wrong.z);assert(g.roadCargoAction());assert.equal(f.phase,'idle');assert.equal(f.cargo.kind,'sealed');
  assert(f.restore({...f.serialize(),x:bay.x,z:bay.z,yaw:0},g.roadStrict));g.fitObstacles();
  g.pos.set(bay.x+2.3,0,bay.z);const cash=g.save.cash;assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);
  assert.equal(g.save.cash,cash+offer.reward);assert.equal(g.warehouse.plant('hazardous').queue,8);assert.equal(g.warehouse.balance('hazardous').inbound,0);
  for(const m of [...g.PARK_PLANTS.hazardous.machines,...g.PARK_PLANTS.hazardous.racks])assert(!g.obstacles.allows(m.x,m.z,.2));

  // Generate two real electronic residue batches, then load only from
  // the electronics bay through its own UI, with no added fee.
  assert(g.warehouse.receive({id:'customer-941',material:'electronics',amount:2},'driver'));assert(g.warehouse.stagePlant('electronics',2));
  for(let i=0;i<2;i++){assert(g.warehouse.startPlantFirst('electronics'));r.tick(5,2000);}
  assert.equal(g.warehouse.residueHeld('electronics'),2);
  const start=g.PARK_PLANTS.electronics.bay;assert(f.restore({type:'truck',x:start.x,z:start.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();
  function open(m){const panel=g.PARK_PLANTS[m].panel;g.pos.set(panel.x,0,panel.z+2);r.face(panel.x,1.44,panel.z);assert.equal(g.warehouseMode(),m);r.byId('action').onclick();}
  function button(name){return r.byId('parkWarehouse').children.find(e=>e.tag==='button'&&e.textContent.includes(name));}
  open('electronics');const prep=button('Versiegelten Transport vorbereiten');assert(prep&&!prep.disabled&&prep.textContent.includes('2 Gebinde'));prep.onclick();r.byId('jobBack').onclick();
  g.pos.set(start.x+2.3,0,start.z);assert(g.roadCargoAction());assert.equal(f.phase,'loading');assert.equal(g.warehouse.residueHeld('electronics'),2);assert.equal(g.warehouse.balance('hazardous').total,8);
  // Mid-load save rewinds the tentative reservation; source is untouched.
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(f.cargo,null);assert.equal(g.warehouse.shipment,null);assert.equal(g.warehouse.residueHeld('electronics'),2);
  open('electronics');button('Versiegelten Transport vorbereiten').onclick();r.byId('jobBack').onclick();g.pos.set(start.x+2.3,0,start.z);assert(g.roadCargoAction());r.tick(300);
  assert.equal(f.cargo.kind,'sealed');assert.equal(g.warehouse.shipment.route,'electronics-hazardous');assert.equal(g.warehouse.residueHeld('electronics'),0);assert.equal(g.warehouse.balance('hazardous').transit,2);assert.equal(g.warehouse.balance('hazardous').total,10);
  assert(g.roadCargoAction());assert.equal(f.phase,'idle'); // wrong bay cannot unload
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(f.cargo.kind,'sealed');assert.equal(g.warehouse.balance('hazardous').transit,2);
  const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.60)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.60)+Math.cos(p.yaw)*f.spec.seatZ);
  assert(g.toggleRoadDrive()&&f.driving);
  function driveTo(px,pz){let count=0;while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<15000){const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);}assert(count<15000,'sealed route '+[px,pz]+' stuck '+JSON.stringify(f.pose));for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);}
  driveTo(start.x,-308);driveTo(595,-308);driveTo(588,-301);driveTo(588,-239);driveTo(581,-232);driveTo(bay.x+7,-232);driveTo(bay.x,-239);driveTo(bay.x,bay.z);
  assert(g.toggleRoadDrive()&&!f.driving);const pose=f.pose;g.pos.set(pose.x+Math.cos(pose.yaw)*2.4,0,pose.z-Math.sin(pose.yaw)*2.4);
  assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);assert.equal(g.warehouse.plant('hazardous').queue,10);assert.equal(g.save.cash,cash+offer.reward);
  assert.equal(g.warehouse.plant('electronics').residueInternalOut,2);
  open('hazardous');button('Gebinde und Annahmedokument prüfen').onclick();assert.equal(g.warehouse.plant('hazardous').firstLeft,6);
  r.tick(180);assert.equal(g.warehouse.plant('hazardous').firstLeft,6);r.byId('jobBack').onclick();r.tick(180);g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();r.tick(240);
  assert.equal(g.warehouse.plant('hazardous').raw,1);open('hazardous');button('Entsorgungsauftrag registrieren').onclick();r.byId('jobBack').onclick();r.tick(180);g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();r.tick(360);
  assert.equal(g.warehouse.plant('hazardous').products,1);open('hazardous');button('Geprüftes Gebinde an Entsorgung übergeben').onclick();assert(button('Geprüftes Gebinde an Entsorgung übergeben').disabled);assert.equal(g.save.cash,cash+offer.reward);assert.equal(g.warehouse.plant('hazardous').sold,1);g.persist();
  // Genuine V102.13 fixture with finite tire steel and old electronics
  // pickup already in progress. Source credit and destination remain valid.
  const legacy=JSON.parse(store.get(key)),w=legacy.parkWarehouse;
  for(const k of ['inbound','stored','released','total','sorting'])w[k]=w[k].slice(0,10);
  delete w.plants.hazardous;w.recent=w.recent.filter(e=>e.material!=='hazardous');w.plants.electronics.residueSent=0;delete w.plants.electronics.residueInternalOut;w.plants.electronics.residueJob={amount:1,left:3};
  w.total[9]=1;w.released[9]=1;w.plants.tires.raw=2;w.plants.tires.metalSent=0;
  const raw=JSON.stringify(legacy),migration=new Map([[key,raw]]);r=await boot(migration,()=>.43,'?playtest=1',true);g=r.runtime;quiet();
  assert.equal(g.warehouse.residueHeld('electronics'),2);assert.equal(g.warehouse.plant('electronics').residueJob.left,3);assert.equal(g.warehouse.metalHeld('tires'),1);g.persist();assert.equal(migration.get(key+'-v102.13-hazardous-backup'),raw);
  assert.equal(g.warehouse.transferAmount('hazardous','truck','electronics-hazardous'),0);r.tick(2,2000);assert.equal(g.warehouse.residueHeld('electronics'),1);assert.equal(g.warehouse.transferAmount('hazardous','truck','electronics-hazardous'),1);
  assert(g.warehouse.receive({id:'customer-999',material:'hazardous',amount:1},'driver'));assert(g.warehouse.stagePlant('hazardous',1));assert(g.warehouse.startPlantFirst('hazardous'));r.tick(3,2000);assert.equal(g.warehouse.plant('hazardous').raw,1);assert.equal(g.warehouse.plant('hazardous').queue,0);
  console.log('PASS sealed customer pickup, wrong-bay protection, actual 13→17 truck route, interrupted loading, finite custody, documentation/handover without double payout, nonempty previous save and 0.5 FPS');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
