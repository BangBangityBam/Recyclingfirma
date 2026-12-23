const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,warehouseMode,PARK_WOOD,PARK_WOOD_BAY,PARK_WOOD_MACHINES,PARK_WOOD_RACKS,PARK_RECEIPT,PARK_DROP,PARK_STORAGE,PARK_STORAGE_BAY,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,CUSTOMER_SITES,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-wood-game';
const branch=String.raw`
 if(process.argv[2]==='--park-wood-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;};quiet();
  const offer=g.empire.offers.find(o=>o.vehicle==='truck'&&o.material==='bulk');assert(offer);
  const site=g.CUSTOMER_SITES.find(s=>s.id===offer.site),bay=g.PARK_WOOD_BAY;
  assert(g.empire.accept(offer.id,'truck'));let f=g.roadFleet;assert(f.restore({type:'truck',x:site.x,z:site.z,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();
  g.pos.set(site.x+2.3,0,site.z);assert(g.roadCargoAction());r.tick(300);assert.equal(f.cargo.kind,'bulk');
  assert(f.restore({...f.serialize(),x:bay.x,z:bay.z,yaw:0},g.roadStrict));g.fitObstacles();
  g.pos.set(bay.x+2.3,0,bay.z);const cash=g.save.cash;assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);
  assert.equal(g.save.cash,cash+offer.reward);assert.equal(g.warehouse.woodQueue,8);assert.equal(g.warehouse.balance('bulk').inbound,0);
  for(const m of [...g.PARK_WOOD_MACHINES,...g.PARK_WOOD_RACKS])assert(!g.obstacles.allows(m.x,m.z,.2));
  // A separately booked customer receipt in stock is physically loaded
  // and driven from storage 06 to the new plot 14 with the same truck.
  assert(g.warehouse.receive({id:'customer-941',material:'bulk',amount:8},'driver'));assert.equal(g.warehouse.store('bulk',8),8);
  const start=g.PARK_STORAGE_BAY;assert(f.restore({type:'truck',x:start.x,z:start.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();
  const storage=g.PARK_STORAGE;g.pos.set(storage.x,0,storage.z+2);r.face(storage.x,1.44,storage.z);r.byId('action').onclick();
  const row=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent==='Sperrgut');
  const prep=row.children.find(e=>e.textContent.includes('Transport vorbereiten'));assert(prep&&!prep.disabled&&prep.textContent.includes('4 Einheiten'));prep.onclick();r.byId('jobBack').onclick();
  g.pos.set(start.x+2.3,0,start.z);assert(g.roadCargoAction());assert.equal(f.phase,'loading');r.tick(300);
  assert.equal(f.cargo.kind,'bulk');assert.equal(g.warehouse.shipment.route,'storage-wood');
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(f.cargo.kind,'bulk');assert.equal(g.warehouse.woodFree,0);
  const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.60)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.60)+Math.cos(p.yaw)*f.spec.seatZ);
  assert(g.toggleRoadDrive()&&f.driving);
  function driveTo(px,pz){let count=0;
   while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<15000){
    const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));
    f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);
   }assert(count<15000,'wood waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));
   for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);
  }
  driveTo(start.x,-384);driveTo(651,-384);driveTo(658,-377);driveTo(658,-315);driveTo(665,-308);driveTo(bay.x-7,-308);driveTo(bay.x,-315);driveTo(bay.x,bay.z);
  assert(g.toggleRoadDrive()&&!f.driving);const pose=f.pose;g.pos.set(pose.x+Math.cos(pose.yaw)*2.4,0,pose.z-Math.sin(pose.yaw)*2.4);
  assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);assert.equal(g.warehouse.woodQueue,12);assert.equal(g.save.cash,cash+offer.reward);
  const panel=g.PARK_WOOD;
  function open(){g.pos.set(panel.x,0,panel.z+2);r.face(panel.x,1.44,panel.z);assert.equal(g.warehouseMode(),'wood');r.byId('action').onclick();}
  function button(name){return r.byId('parkWarehouse').children.find(e=>e.tag==='button'&&e.textContent.includes(name));}
  open();const metal=g.works.stock[0],b=button('Sperrgut demontieren');assert(b&&!b.disabled);b.onclick();assert.equal(g.warehouse.woodLeft,8);
  r.tick(180);assert.equal(g.warehouse.woodLeft,8);r.byId('jobBack').onclick();r.tick(240);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert(g.warehouse.woodLeft>0&&g.warehouse.woodLeft<8);r.tick(300);
  assert.equal(g.warehouse.woodQueue,11);assert.equal(g.warehouse.woodRaw,2);assert.equal(g.works.stock[0],metal+1);
  open();button('Recyclingplatte herstellen').onclick();assert.equal(g.warehouse.boardLeft,6);r.byId('jobBack').onclick();r.tick(180);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();r.tick(210);assert.equal(g.warehouse.woodBoards,1);
  open();button('1 Platte verkaufen').onclick();assert.equal(g.save.cash,cash+offer.reward+24);assert(button('1 Platte verkaufen').disabled);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;r.tick(250);assert.equal(g.save.cash,cash+offer.reward+24);assert.equal(g.warehouse.woodSold,1);assert.equal(g.warehouse.balance('bulk').total,16);
  // Older v2 receipt with all recent fields but no wood fields must
  // remain intact; run a full 8s demolition at 0.5 FPS.
  const legacy=JSON.parse(store.get(key));
  const legacyW=legacy.parkWarehouse;for(const k of ['woodQueue','woodLeft','woodRaw','boardLeft','woodBoards','woodSold'])delete legacyW[k];
  legacyW.released[5]=0;legacyW.inbound[5]=8;legacyW.stored[5]=8;legacyW.total[5]=16;
  const raw=JSON.stringify(legacy),migration=new Map([[key,raw]]);
  r=await boot(migration,()=>.43,'?playtest=1',true);g=r.runtime;quiet();
  assert.equal(g.warehouse.balance('bulk').total,16);g.persist();assert(migration.get(key+'-v102.8-wood-backup')===raw);
  assert(g.warehouse.stageDeliveredBulk(8));assert(g.warehouse.startWoodDismantle());
  r.tick(3,2000);assert(g.warehouse.woodLeft>1.99&&g.warehouse.woodLeft<2.01);r.tick(1,2000);assert.equal(g.warehouse.woodQueue,7);assert.equal(g.warehouse.woodRaw,2);
  console.log('PASS direct customer bulk, physical internal truck route, bounded queue, real sorting and board controls, pause/reload, one-time payouts and 0.5 FPS');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
