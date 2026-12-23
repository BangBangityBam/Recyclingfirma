const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,warehouseMode,PARK_WRECK,PARK_WRECK_BAY,PARK_WRECK_MACHINE,PARK_RECEIPT,PARK_DROP,empire,roadFleet,roadStrict,roadSpace,roadCargoAction,toggleRoadDrive,CUSTOMER_SITES,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-dismantle-game';
const branch=String.raw`
 if(process.argv[2]==='--park-dismantle-game'){
  releaseAudio();releaseLateSound();const store=new Map();
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;};quiet();
  const offer=g.empire.offers.find(o=>o.vehicle==='tow'&&o.material==='wreck');assert(offer);
  const site=g.CUSTOMER_SITES.find(s=>s.id===offer.site),bay=g.PARK_WRECK_BAY;
  assert(g.empire.accept(offer.id,'tow'));let f=g.roadFleet;assert(f.restore({type:'tow',x:site.x,z:site.z,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();
  g.pos.set(site.x+2,0,site.z);assert(g.roadCargoAction());r.tick(300);assert.equal(f.cargo.kind,'wreck');
  // Physical customer loading and actual game return logic at the new
  // destination; the previous tests cover driving the public-road legs.
  assert(f.restore({...f.serialize(),x:bay.x,z:bay.z,yaw:0},g.roadStrict));g.fitObstacles();
  g.pos.set(bay.x+2,0,bay.z);const cash=g.save.cash;assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);
  assert.equal(g.save.cash,cash+offer.reward);assert.equal(g.warehouse.dismantling,1);assert.equal(g.warehouse.balance('wreck').inbound,0);
  assert(!g.obstacles.allows(g.PARK_WRECK_MACHINE.x,g.PARK_WRECK_MACHINE.z,.2));
  // A second vehicle in the receiving buffer goes physically through
  // the two perpendicular yard streets in the specialised tow vehicle.
  assert(g.warehouse.receive({id:'customer-940',material:'wreck',amount:1},'driver'));
  const start=g.PARK_DROP;assert(f.restore({type:'tow',x:start.x,z:start.z,yaw:Math.PI,cargo:null},g.roadStrict));g.fitObstacles();
  const receipt=g.PARK_RECEIPT;g.pos.set(receipt.x,0,receipt.z+2);r.face(receipt.x,1.44,receipt.z);r.byId('action').onclick();
  const row=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent==='Altfahrzeuge');
  const prep=row.children.find(e=>e.textContent.includes('Transport vorbereiten'));assert(prep&&!prep.disabled);prep.onclick();r.byId('jobBack').onclick();
  g.pos.set(start.x+2,0,start.z);assert(g.roadCargoAction());assert.equal(f.phase,'loading');r.tick(300);
  assert.equal(f.cargo.kind,'wreck');assert.equal(g.warehouse.shipment.route,'receipt-dismantle');
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;quiet();assert.equal(f.cargo.kind,'wreck');
  const p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.60)+Math.sin(p.yaw)*f.spec.seatZ,0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.60)+Math.cos(p.yaw)*f.spec.seatZ);
  assert(g.toggleRoadDrive()&&f.driving);
  function driveTo(px,pz){let count=0;
   while(Math.hypot(px-f.pose.x,pz-f.pose.z)>1.6&&count++<15000){
    const p=f.pose,dist=Math.hypot(px-p.x,pz-p.z),target=Math.atan2(p.x-px,p.z-pz),error=Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw));
    f.update(.1,Math.min(dist/5,Math.abs(error)>.55?.28:.78)*({van:9.7,tow:8.2,flatbed:7.7,truck:7}[f.type]/f.spec.maxSpeed),Math.max(-1,Math.min(1,-error*2.4)),g.roadSpace);
   }assert(count<15000,'wreck waypoint '+[px,pz]+' stuck '+JSON.stringify(f.pose));
   for(let k=0;k<50&&Math.abs(f.speed)>.08;k++)f.update(.1,0,0,g.roadSpace);
  }
  driveTo(start.x,-384);driveTo(581,-384);driveTo(588,-377);driveTo(588,-315);driveTo(581,-308);driveTo(bay.x+7,-308);driveTo(bay.x,-315);driveTo(bay.x,bay.z);
  assert(g.toggleRoadDrive()&&!f.driving);const pose=f.pose;g.pos.set(pose.x+Math.cos(pose.yaw)*2,0,pose.z-Math.sin(pose.yaw)*2);
  assert(g.roadCargoAction());assert.equal(f.phase,'unloading');r.tick(300);assert.equal(g.warehouse.dismantling,2);assert.equal(g.save.cash,cash+offer.reward);
  const panel=g.PARK_WRECK;g.pos.set(panel.x,0,panel.z+2);r.face(panel.x,1.44,panel.z);assert.equal(g.warehouseMode(),'dismantle');r.byId('action').onclick();
  const button=r.byId('parkWarehouse').children.find(e=>e.textContent==='Altfahrzeug demontieren');assert(button&&!button.disabled);
  const metals=g.works.stock[0],plastic=g.works.stock[2];button.onclick();assert.equal(g.warehouse.dismantleLeft,10);
  r.tick(180);assert.equal(g.warehouse.dismantleLeft,10);r.byId('jobBack').onclick();r.tick(300);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert(g.warehouse.dismantleLeft>0&&g.warehouse.dismantleLeft<10);r.tick(360);
  assert.equal(g.warehouse.balance('wreck').released,1);assert.equal(g.warehouse.dismantling,1);assert.equal(g.works.stock[0],metals+12);assert.equal(g.works.stock[2],plastic+4);assert.equal(g.save.cash,cash+offer.reward);
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;r.tick(600);assert.equal(g.warehouse.balance('wreck').released,1);assert.equal(g.warehouse.dismantling,1);
  console.log('PASS direct customer wreck at plot 12, actual specialised internal tow route across two streets, paid once, functioning demontage UI and exact outputs after paused/reloaded cycle');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
