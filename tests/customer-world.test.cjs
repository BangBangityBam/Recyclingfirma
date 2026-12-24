const assert=require('node:assert/strict'),esbuild=require('esbuild');
const source=esbuild.buildSync({stdin:{contents:`
 export * from './customer-world';
 export * from './customer-network';
 export * from './road-fleet';
 export * from './obstacles';
 export * from './station-nameplate';
 export * from './landscape';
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

// The previous second depot plate had no support, and roadside plate
// surfaces were inside their pole. Check actual meshes in local/world space.
global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const signs=new T.Group(),records=A.CUSTOMER_ROAD_SIGNS;assert.equal(records.length,12);
for(const [i,s] of records.entries()){const m=A.mountedNameplate(signs,box,s.name,s.x,s.z,s.base,s.y,s.w,s.h,s.yaw);signs.updateMatrixWorld(true);const post=new T.Box3().setFromObject(m.post),board=new T.Box3().setFromObject(m.backing);assert(Math.abs(post.min.y-s.base)<1e-6);assert(Math.abs(post.max.y-board.min.y)<1e-6);assert.equal(m.group.children.length,4);const front=m.front.getWorldPosition(new T.Vector3()),back=m.rear.getWorldPosition(new T.Vector3()),norm=new T.Vector3(0,0,1).applyQuaternion(m.front.getWorldQuaternion(new T.Quaternion()));assert(front.clone().sub(back).dot(norm)>.085);assert(new T.Vector3(0,0,1).applyQuaternion(m.rear.getWorldQuaternion(new T.Quaternion())).dot(norm)<-.999);
 if(i>=2&&i<10){const site=CUSTOMER_SITES[i-2];assert(board.min.z>=site.roadZ+6.35-1e-6||board.max.z<=site.roadZ-6.35+1e-6,s.name+' board protrudes into lane');assert(board.max.x<=site.x-6.35,s.name+' post near driveway');}
 if(i>=10){const x=[CUSTOMER_RING.west,CUSTOMER_RING.east][i-10];assert(board.min.x>=x+6.35);assert(Math.abs(norm.z)>.999);}
 if(s.base===0){assert(A.CUSTOMER_SIGN_POSTS.some(p=>p.x===s.x&&p.z===s.z&&Math.abs(p.h-post.max.y)<1e-6));assert.equal(A.outsideSpace(s.x,s.z),false);floorAt(s.x,s.z);}else{assert.equal(s.base,A.TERRAIN.top);assert.equal(A.outsideSpace(s.x,s.z),false);}
}
console.log('PASS 12 rigid supported signs standing on the correct surface, both faces outside backing, road/driveway clearance and paved-post collision footprints');

// The two actual automated berths must have identical markings, with
// the longest/widest supported truck inside and open front/rear clearance.
const depotSets=[[A.DRIVER_DEPOT_LOT,A.DRIVER_BERTH],[A.DRIVER_DEPOT_2_LOT,A.DRIVER_BERTH_2]];
for(const [lot,berth] of depotSets){const marks=A.driverDepotPaint(lot,berth);assert(marks.length>20);for(const [i,m] of marks.entries()){assert(m.w>0&&m.d>0&&m.x>=lot.x&&m.z>=lot.z&&m.x+m.w<=lot.x+lot.w+1e-6&&m.z+m.d<=lot.z+lot.d+1e-6);for(const n of marks.slice(i+1)){assert(Math.min(m.x+m.w,n.x+n.w)-Math.max(m.x,n.x)<1e-6||Math.min(m.z+m.d,n.z+n.d)-Math.max(m.z,n.z)<1e-6,'coplanar paint overlap '+JSON.stringify([m,n]));}}
 const truck=A.ROAD_VEHICLES.truck,edges=marks.filter(m=>m.w>8&&m.d<.2);assert.equal(edges.length,2);assert(edges.every(m=>Math.abs(m.z+m.d/2-berth.z)>truck.width/2+.4&&m.w>truck.depth+.8));for(const end of [-4.35,4.35]){const x=berth.x+end;assert(!marks.some(m=>m.x<x&&m.x+m.w>x&&m.z<berth.z&&m.z+m.d>berth.z),'closed truck bay');}
}
console.log('PASS both real driver berths have matching unobstructed flat parking guidance, valid bounds and no coplanar paint overlap');

// Reachable board collision is elevated: walking below the board is
// allowed, jumping or driving a tall vehicle through it is not.
const signPhysics=new P.World(),signObstacles=new A.Obstacles(signPhysics);
for(const p of A.CUSTOMER_SIGN_POSTS)signObstacles.add(p.x,p.z,p.w,p.d,p.h);
for(const b of A.CUSTOMER_SIGN_BOARDS)signObstacles.add(b.x,b.z,b.w,b.d,b.h,undefined,true,false,b.h,0,b.bottom);
assert.equal(A.CUSTOMER_SIGN_BOARDS.length,A.CUSTOMER_SIGN_POSTS.length);assert(A.CUSTOMER_SIGN_BOARDS.length>=2);
for(const b of A.CUSTOMER_SIGN_BOARDS){const sideX=b.w>b.d?b.x+b.w*.29:b.x,sideZ=b.w>b.d?b.z:b.z+b.d*.29;assert(signObstacles.allowsAtHeight(sideX,sideZ,.20,0,1.78,.18),'walking below board blocked');assert(!signObstacles.allowsAtHeight(sideX,sideZ,.20,.65,2.43,.18),'jump through board');assert(!signObstacles.allowsAtHeight(b.x,b.z,.20,0,1.78,.18),'post walked through');const ray=new P.RaycastResult(),hit=signPhysics.raycastClosest(new P.Vec3(sideX,4,sideZ),new P.Vec3(sideX,0,sideZ),{},ray);assert(hit&&Math.abs(ray.hitPointWorld.y-(b.bottom+b.h))<1e-6);assert(!signObstacles.allows(sideX,sideZ,.10),'vehicle points penetrate board');}
console.log('PASS real raised board colliders, ground-level walking below board, jump/vehicle blocking, precise top surface and solid mast');
