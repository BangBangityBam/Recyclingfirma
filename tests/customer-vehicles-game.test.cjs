// All three specialist vehicle types are used by actual customer-game logic.
// Positional fixture stages arrival at already geometry-verified remote sites;
// the separate customer-game test drives a complete manual round trip.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {empire,roadFleet,roadStrict,roadCargoAction,roadSelect,ROAD_DEPOT,ROAD_DISPATCH,CUSTOMER_SITES,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--customer-vehicles-game';
const branch=String.raw`
 if(process.argv[2]==='--customer-vehicles-game'){
  releaseAudio();releaseLateSound();
  for(const type of ['tow','flatbed','truck']){
   const storage=new Map();const run=await boot(storage,()=>.42,'?playtest=1',true);let g=run.runtime;
   g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
   g.pos.set(g.ROAD_DISPATCH.x+1.2,0,g.ROAD_DISPATCH.z);assert(g.roadSelect(type),'deploy '+type);
   assert.equal(g.roadFleet.type,type);const offer=g.empire.offers.find(o=>o.vehicle===type);assert(offer);assert(g.empire.accept(offer.id,type));
   const site=g.CUSTOMER_SITES.find(s=>s.id===offer.site);
   const side=()=>{const f=g.roadFleet,p=f.pose;g.pos.set(p.x+Math.cos(p.yaw)*(f.spec.width/2+.8),0,p.z-Math.sin(p.yaw)*(f.spec.width/2+.8));};
   assert(g.roadFleet.restore({type,x:site.x,z:site.z,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();side();
   assert(g.roadCargoAction());assert.equal(g.roadFleet.phase,'loading');
   run.tick(300);assert.equal(g.empire.active.phase,'loaded');assert.equal(g.roadFleet.cargo.kind,type==='tow'?'wreck':type==='flatbed'?'car':'bulk');
   const target=type==='truck'?g.CUSTOMER_SITES.find(s=>s.id==='satellite'):g.ROAD_DEPOT;
   const loaded={...g.roadFleet.serialize(),x:target.x,z:target.z,yaw:0};
   assert(g.roadFleet.restore(loaded,g.roadStrict));g.fitObstacles();
   // Simulate saving from the driving seat at the arrival location.
   g.pos.copy(g.roadFleet.model.position);g.persist();
   const re=await boot(storage,()=>.45,'?playtest=1',true);g=re.runtime;
   assert.equal(g.roadFleet.cargo.jobId,offer.id);assert(Math.abs(g.roadFleet.pose.x-target.x)<1e-5,'specialist pose survives reload for '+type);
   assert(Math.abs(g.pos.x-target.x)>g.roadFleet.spec.width/2,'resume safe outside cab');assert.equal(g.empire.active.phase,'loaded');
   side();assert(g.roadCargoAction());assert.equal(g.roadFleet.phase,'unloading');
   const before=g.save.cash;re.tick(300);assert.equal(g.empire.active,null);assert.equal(g.roadFleet.cargo,null);assert.equal(g.save.cash,before+offer.reward);assert.equal(g.empire.manualCompleted,1);
   g.persist();assert.equal(g.empire.deliverAtFactory(type),0);
   console.log('PASS specialist '+type+' accepted, loaded, restored, unloaded, paid exactly once '+offer.reward+(type==='truck'?' at satellite':' at depot'));
  }
  return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
