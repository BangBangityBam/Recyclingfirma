const assert=require('node:assert/strict'),esbuild=require('esbuild');
const source=esbuild.buildSync({stdin:{contents:`
 export * from './customer-world';
 export * from './yard';
 export * from './campus';
 export * from './campus-storage';
 export * as T from 'three';
 export * as P from 'cannon-es';`,
 resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const moduleApi={exports:{}};new Function('module','require',source)(moduleApi,require);
const A=moduleApi.exports,{CUSTOMER_SITES,CUSTOMER_RING,FACTORY_EXIT,ROAD_DEPOT,CUSTOMER_FOOTPRINTS,customerSiteAt,outsideDistanceKm,outsideSpace,yardInside,buildCustomerWorld,storageZones,T,P}=A;
assert.equal(CUSTOMER_SITES.length,8);
assert.deepEqual(CUSTOMER_SITES.map(s=>s.id),['residential','supermarket','construction','workshop','logistics','satellite','farm','tradepark']);
const group=new T.Group(),world=new P.World({gravity:new P.Vec3(0,-9.81,0)});
const box=(parent,x,y,z,w,h,d,color)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));m.position.set(x,y,z);parent.add(m);return m;};
const solid=(x,y,z,w,h,d,color)=>{const body=new P.Body({mass:0,position:new P.Vec3(x,y,z)});body.addShape(new P.Box(new P.Vec3(w/2,h/2,d/2)));world.addBody(body);return {mesh:box(group,x,y,z,w,h,d,color)};};
buildCustomerWorld(group,box,solid);
const rayResult=new P.RaycastResult();
function floorAt(x,z){
 rayResult.reset();assert(world.raycastClosest(new P.Vec3(x,4,z),new P.Vec3(x,-2,z),{},rayResult),'no floor '+[x,z]);
 assert(Math.abs(rayResult.hitPointWorld.y)<.002,'wrong floor height '+[x,z,rayResult.hitPointWorld.y]);
}
for(const s of CUSTOMER_SITES){
 assert.equal(customerSiteAt(s.x,s.z).id,s.id);
 const ring=s.roadZ!==FACTORY_EXIT.z;
 const dist=Math.abs(ROAD_DEPOT.z-FACTORY_EXIT.z)+(ring?Math.abs(CUSTOMER_RING.west-ROAD_DEPOT.x)+Math.abs(CUSTOMER_RING.z-FACTORY_EXIT.z)+Math.abs(s.x-CUSTOMER_RING.west)+Math.abs(s.z-s.roadZ):Math.abs(s.x-ROAD_DEPOT.x)+Math.abs(s.z-FACTORY_EXIT.z));
 assert.equal(outsideDistanceKm(s.id),dist/1000);
 // Full route is passable at centreline and supported by a physical floor.
 for(let x=221;x<=(ring?CUSTOMER_RING.west:s.x);x+=.5){
  for(const m of [0,.45,2,3])assert.equal(yardInside(x,7.5,true,m,true,true),true,'spine '+[s.id,x,m]);
  if(x>221)floorAt(x,7.5);
 }
 if(ring){for(let z=FACTORY_EXIT.z;z<=CUSTOMER_RING.z;z+=.5){for(const m of [0,.45,2,3])assert(yardInside(CUSTOMER_RING.west,z,true,m,true,true),'ring connector');floorAt(CUSTOMER_RING.west,z);}for(let x=CUSTOMER_RING.west;x<=s.x;x+=.5){for(const m of [0,.45,2,3])assert(yardInside(x,CUSTOMER_RING.z,true,m,true,true),'ring road');floorAt(x,CUSTOMER_RING.z);}}
 for(let z=Math.min(s.z,s.roadZ);z<=Math.max(s.z,s.roadZ);z+=.5){
  for(const m of [0,.45,2,3])assert.equal(yardInside(s.x,z,true,m,true,true),true,'approach '+[s.id,z,m]);
  floorAt(s.x,z);
 }
 for(const p of [[s.x,s.z],[s.x,s.z+3],[s.x+4,s.z-3],[s.x-4,s.z]]){
  assert(outsideSpace(...p,1.3));floorAt(...p);
 }
 for(const b of s.buildings)assert.equal(outsideSpace(b.x,b.z),false,'building no-drive');
 assert.equal(yardInside(s.x,s.z,true,0,true,false),false,'industry lock');
 assert.equal(yardInside(s.x,s.z,false,0,true,true),false,'yard lock');
}
for(let x=ROAD_DEPOT.x-ROAD_DEPOT.w/2;x<=ROAD_DEPOT.x+ROAD_DEPOT.w/2;x+=.5)
 for(let z=ROAD_DEPOT.z-ROAD_DEPOT.d/2;z<=ROAD_DEPOT.z+ROAD_DEPOT.d/2;z+=.5)
  assert(yardInside(x,z,true,.2,true,true),'depot '+[x,z]);
for(const b of storageZones.filter(s=>s.sector.key==='industry'))assert(Math.abs(b.x-ROAD_DEPOT.x)>=(b.w+ROAD_DEPOT.w)/2||Math.abs(b.z-ROAD_DEPOT.z)>=(b.d+ROAD_DEPOT.d)/2,'storage in road depot: '+b.id);
for(let x=220;x<=ROAD_DEPOT.x;x+=.25)assert(yardInside(x,7.5,true,2,true,true),'exit crossing '+x);
for(let z=7.5;z<=ROAD_DEPOT.z;z+=.25){assert(yardInside(ROAD_DEPOT.x,z,true,2,true,true),'depot lane '+z);floorAt(ROAD_DEPOT.x,z);}
assert.equal(yardInside(221,25,true,0,true,true),false);
assert.equal(outsideSpace(300,30),false);assert.equal(outsideSpace(300,-30),false);
assert.equal(outsideSpace(200,7.5),null);
assert.equal(outsideSpace(1310,7.5),true);assert.equal(outsideSpace(1390,7.5),false);
for(let z=FACTORY_EXIT.z;z<=CUSTOMER_RING.z;z+=.5){assert(outsideSpace(CUSTOMER_RING.east,z,3));floorAt(CUSTOMER_RING.east,z);}
for(let x=CUSTOMER_RING.west;x<=CUSTOMER_RING.east;x+=.5){assert(outsideSpace(x,CUSTOMER_RING.z,3));floorAt(x,CUSTOMER_RING.z);}
const ball=new P.Body({mass:1,position:new P.Vec3(1300,1.5,95)});ball.addShape(new P.Sphere(.2));world.addBody(ball);
for(let i=0;i<180;i++)world.step(1/60);
assert(ball.position.y>.19&&ball.position.y<.25,'loose scrap falls through distant site floor');
console.log('PASS: 8 customer routes + closed road ring (centreline distances, 0–3m margin), locked gates, depot pad, building bounds and actual Cannon support at every route; loose scrap lands at 1.3km site.');
