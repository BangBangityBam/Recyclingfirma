// Opt-in live game geometry sweep (no visual/synthetic replacement).
// From repo root: node tests/customer-runtime.test.cjs
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');
const marker=" if(process.argv[2]==='--walking-contact'){";
let source=fs.readFileSync(file,'utf8');
if(!source.includes(marker))throw Error('game harness marker changed');
if(!source.includes('globalThis.inspect = {'))throw Error('game inspect marker changed');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {customersWorld,CUSTOMER_FOOTPRINTS,roadFleet,fitObstacles,');
process.argv[2]='--customer-runtime';
const branch=String.raw`
 if(process.argv[2]==='--customer-runtime'){
  releaseAudio();releaseLateSound();const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;run.tick(2);
  assert(g.save.industry&&g.customersWorld.parent.visible);
  // Remove the deliberately parked road truck from the empty-depot geometry oracle.
  g.roadFleet.model.visible=false;g.fitObstacles();
  const P=g.P,Q=new P.RaycastResult();
  const check=(x,z,m=1.15)=>{assert(g.yardInside(x,z,true,m,true,true),'yardInside '+[x,z]);assert(g.obstacles.allows(x,z,m),'actual collision '+[x,z]);Q.reset();assert(g.phys.raycastClosest(new P.Vec3(x,4,z),new P.Vec3(x,-1,z),{},Q),'floor '+[x,z]);assert(Math.abs(Q.hitPointWorld.y)<.07,'unexpected collider '+[x,z,Q.hitPointWorld.y]);};
  for(let x=236.1;x<=253.9;x+=1)for(let z=15.1;z<=30.9;z+=1)check(x,z,.1);
  for(let z=7.5;z<=23;z+=.25)check(245,z,1.3);
  for(let x=212.5;x<=1370;x+=.5)check(x,7.5,1.3);
  for(const [x,z] of [[400,-65],[620,95],[810,-95],[1000,82],[1180,7.5],[1300,95]]){
   for(let p=Math.min(z,7.5);p<=Math.max(z,7.5);p+=.5)check(x,p,1.3);
  }
  for(const x of [950,1370])for(let z=7.5;z<=200;z+=.5)check(x,z,1.3);
  for(let x=950;x<=1370;x+=.5)check(x,200,1.3);
  for(const [x,z] of [[1060,265],[1230,145]])for(let p=Math.min(z,200);p<=Math.max(z,200);p+=.5)check(x,p,1.3);
  for(const b of g.CUSTOMER_FOOTPRINTS){assert(!g.obstacles.allows(b.x,b.z,.12),'walk-through building');Q.reset();assert(g.phys.raycastClosest(new P.Vec3(b.x,12,b.z),new P.Vec3(b.x,-1,b.z),{},Q));assert(Math.abs(Q.hitPointWorld.y-b.h)<.01,'wrong building height');}
  // Actual game stepping across the existing gate and outside road.
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.pos.set(219.8,0,7.5);
  run.face(250,1.66,7.5);g.keys.add('KeyW');run.tick(120);g.keys.delete('KeyW');
  assert(g.pos.x>224&&Math.abs(g.pos.z-7.5)<.3,'actual game walking gate '+g.pos.toArray());
  console.log('PASS actual game road/yard/depot collision+floor sweep incl. buildings, open east gate and WASD walk '+g.pos.toArray());return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;
probe._compile(source.replace(marker,branch+marker),file);
