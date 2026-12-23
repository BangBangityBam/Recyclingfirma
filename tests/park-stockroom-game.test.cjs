const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {stockroom,warehouseMode,PARK_STOCKROOM,PARK_STOCK_RACKS,STOCK_BAYS,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-stockroom-game';
const branch=String.raw`
 if(process.argv[2]==='--park-stockroom-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;g.works.automatic=0;};quiet();
  g.works.recover('metal',12);for(let i=0;i<4;i++){assert(g.works.start(g.save,0));g.works.tick(g.save,4);}assert.equal(g.works.stock[3],4);
  const panel=g.PARK_STOCKROOM,origin=g.STOCK_BAYS[8],bay=g.STOCK_BAYS[20],dest=g.STOCK_BAYS[19],cash=g.save.cash;
  for(const rack of g.PARK_STOCK_RACKS)assert(!g.obstacles.allows(rack.x,rack.z,.2));
  function open(){g.pos.set(panel.x,0,panel.z+2);r.face(panel.x,1.44,panel.z);assert.equal(g.warehouseMode(),'stockroom');r.byId('action').onclick();}
  function choose(good,action){open();const row=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent===good);assert(row);const b=row.children.find(e=>e.tag==='button'&&e.textContent.includes(action));assert(b&&!b.disabled,b?.textContent);b.onclick();r.byId('jobBack').onclick();}
  let f=g.roadFleet;assert(f.restore({type:'truck',x:origin.x,z:origin.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();choose('Barren','Einlagern');
  g.pos.set(origin.x+2.3,0,origin.z);assert(g.roadCargoAction());assert.equal(f.phase,'loading');assert.equal(g.works.stock[3],0);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(g.works.stock[3],4);assert.equal(g.stockroom.shipment,null);assert.equal(f.cargo,null);
  choose('Barren','Einlagern');g.pos.set(origin.x+2.3,0,origin.z);assert(g.roadCargoAction());r.tick(300);assert.equal(g.works.stock[3],0);assert.equal(f.cargo.jobId,'park-stockroom');assert.equal(g.stockroom.shipment.amount,4);assert(g.roadCargoAction());assert.equal(f.phase,'idle');g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(f.cargo.jobId,'park-stockroom');
  function enter(){const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.60)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.60)+Math.cos(p.yaw)*f.spec.seatZ);assert(g.toggleRoadDrive()&&f.driving);}
  function drive(px,pz){let count=0;while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<16000){const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);}assert(count<16000,'stock waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);}
  function exitUnload(){assert(g.toggleRoadDrive()&&!f.driving);const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*2.4,0,p.z-Math.sin(p.yaw)*2.4);assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);assert.equal(f.cargo,null);}
  enter();drive(origin.x,-308);drive(581,-308);drive(588,-301);drive(588,-239);drive(595,-232);drive(bay.x-7,-232);drive(bay.x,-239);drive(bay.x,bay.z);exitUnload();assert.equal(g.stockroom.stock[3],4);assert.equal(g.save.cash,cash);
  // Source storage is the same real position for the reverse transport; reorient the stopped truck in its broad bay.
  assert(f.restore({type:'truck',x:bay.x,z:bay.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();choose('Barren','Zur Fertigung zurück');
  g.pos.set(bay.x+2.3,0,bay.z);assert(g.roadCargoAction());r.tick(300);assert.equal(g.stockroom.stock[3],0);assert.equal(g.works.stock[3],0);
  enter();drive(bay.x,-239);drive(bay.x-7,-232);drive(dest.x+7,-232);drive(dest.x,-239);drive(dest.x,dest.z);exitUnload();assert.equal(g.works.stock[3],4);assert.equal(g.stockroom.used,0);assert.equal(g.save.cash,cash);
  // Genuine produced spares are stored at 20 and then dispatched at 21.
  g.works.recover('paper',6);for(let i=0;i<2;i++){assert(g.works.start(g.save,1));g.works.tick(g.save,4);assert(g.works.start(g.save,2));g.works.tick(g.save,7);}assert.equal(g.works.stock[5],2);
  assert(f.restore({type:'truck',x:dest.x,z:dest.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();choose('Ersatzteilkiste','Einlagern');g.pos.set(dest.x+2.3,0,dest.z);assert(g.roadCargoAction());r.tick(300);
  enter();drive(dest.x,-239);drive(dest.x+7,-232);drive(bay.x-7,-232);drive(bay.x,-239);drive(bay.x,bay.z);exitUnload();assert.equal(g.stockroom.stock[5],2);
  assert(f.restore({type:'truck',x:bay.x,z:bay.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();choose('Ersatzteilkiste','Versand');g.pos.set(bay.x+2.3,0,bay.z);assert(g.roadCargoAction());r.tick(300);
  const shipping=g.STOCK_BAYS[21];enter();drive(bay.x,-239);drive(bay.x+7,-232);drive(shipping.x-7,-232);drive(shipping.x,-239);drive(shipping.x,shipping.z);exitUnload();assert.equal(g.stockroom.stock[5],0);assert.equal(g.works.stock[5],0);assert.equal(g.works.sent[2],2);assert.equal(g.save.cash,cash+68);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert.equal(g.save.cash,cash+68);assert.equal(g.works.sent[2],2);
  // Old V102.16 state without the additional stockroom retains Works stock.
  const old=JSON.parse(store.get(key));delete old.parkStockroom;const raw=JSON.stringify(old),migrate=new Map([[key,raw]]);r=await boot(migrate,()=>.43,'?playtest=1',true);g=r.runtime;assert.equal(g.works.stock[3],2);assert.equal(g.stockroom.used,0);g.persist();assert.equal(migrate.get(key+'-v102.16-stockroom-backup'),raw);
  console.log('PASS actual production, source to warehouse and return, separate dispatch, interrupted/loaded saves, correct bays, genuine proceeds once and old Works preservation');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
