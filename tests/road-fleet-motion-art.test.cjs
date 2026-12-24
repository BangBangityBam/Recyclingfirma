const assert=require('node:assert/strict'),esbuild=require('esbuild'),T=require('three');
const bundled=esbuild.buildSync({entryPoints:['src/road-fleet.ts'],bundle:true,format:'cjs',platform:'node',external:['three'],write:false}).outputFiles[0].text;
const m={exports:{}};new Function('module','exports','require','atob',bundled)(m,m.exports,require,atob);
const {RoadFleet,ROAD_VEHICLES}=m.exports;
const yes=()=>true;
let checked=0;
for(const [type,kind] of [['van','boxes'],['van','tires'],['van','organics'],['tow','wreck'],['flatbed','car'],['truck','boxes'],['truck','bulk'],['truck','rubble'],['truck','sealed'],['truck','organics'],['truck','tires']]){
 const f=new RoadFleet(new T.Scene(),{x:0,z:0,yaw:0});f.select(type,yes);const save=f.serialize();
 assert(f.startLoad({jobId:'check',kind,vehicle:type},yes));
 const s=f.spec,rear=s.bedZ+s.deckDepth/2,end=rear+s.reach;
 const surface=z=>s.bedY*Math.max(0,Math.min(1,(end-z)/s.reach));
 const verify=()=>{
  const group=f.model.children.at(-1);
  f.model.updateMatrixWorld(true);
  const inverse=f.model.matrixWorld.clone().invert(),temp=new T.Matrix4(),v=new T.Vector3();
  group.traverse(o=>{
   if(!o.isMesh)return;temp.multiplyMatrices(inverse,o.matrixWorld);
   const pos=o.geometry.getAttribute('position'),points=[];
   for(let j=0;j<pos.count;j++){
    v.fromBufferAttribute(pos,j).applyMatrix4(temp);points.push([v.y,v.z]);
    assert(v.y>=surface(v.z)-.00006,type+'/'+kind+' cargo penetrates ramp surface at '+JSON.stringify(v.toArray()));
    checked++;
   }
   // Sample actual edges across the deck/ramp hinge, where a pure
   // vertex test alone can miss an intersection of two sloping planes.
   const edge=(a,b)=>{for(const at of [rear,end]){
    const [ya,za]=points[a],[yb,zb]=points[b];if(at<=Math.min(za,zb)||at>=Math.max(za,zb))continue;
    const y=ya+(yb-ya)*(at-za)/(zb-za);assert(y>=surface(at)-.00006,type+'/'+kind+' cargo edge crosses support at '+at);checked++;
   }};
   const count=o.geometry.index?.count??pos.count;
   for(let j=0;j+2<count;j+=3){const a=o.geometry.index?o.geometry.index.getX(j):j,b=o.geometry.index?o.geometry.index.getX(j+1):j+1,c=o.geometry.index?o.geometry.index.getX(j+2):j+2;edge(a,b);edge(b,c);edge(c,a);}
  });
 };
 for(let i=0;i<121;i++){verify();f.advanceCargo(.04);}
 assert.equal(f.takeCompleted().action,'loaded');
 assert.equal(f.model.children.at(-1).position.y,s.bedY,'cargo fully settles on bed');
 assert(f.startUnload('check',yes));
 for(let i=0;i<120;i++){if(f.cargo)verify();f.advanceCargo(.04);}
 // Float addition may leave one extra terminal tick.
 f.advanceCargo(.04);assert.equal(f.takeCompleted().action,'unloaded');assert.deepEqual(f.serialize(),save);
}
// Actual bin geometry must remain fully enclosed under all rock yaw
// angles. Canvas gets explicit per-container role/normal annotations
// because average whole-face depth is not a z-buffer.
{
 const truck=new RoadFleet(new T.Scene(),{x:0,z:0,yaw:0});assert(truck.select('truck',yes));assert(truck.startLoad({jobId:'bin',kind:'rubble',vehicle:'truck'},yes));
 const cargo=truck.model.children.at(-1);cargo.position.set(0,0,0);cargo.rotation.set(0,0,0);cargo.updateMatrixWorld(true);
 const walls=cargo.children.filter(m=>m.userData.cargoBinRole==='wall'),rocks=cargo.children.filter(m=>m.userData.cargoBinRole==='contents');
 assert(cargo.userData.fleetCargoContainer&&walls.length===4&&rocks.length===18);
 for(const rock of rocks){const b=new T.Box3().setFromObject(rock,true);assert(b.min.x>=-.87-.00001&&b.max.x<=.87+.00001&&b.min.z>=-1.12-.00001&&b.max.z<=1.12+.00001&&b.min.y>=.24-.00001&&b.max.y<=.96+.00001,'rock breaks physical bin envelope');}
 for(let i=0;i<rocks.length;i++)for(let j=i+1;j<rocks.length;j++){const a=new T.Box3().setFromObject(rocks[i],true),b=new T.Box3().setFromObject(rocks[j],true);assert(Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)<=1e-6||Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y)<=1e-6||Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)<=1e-6,'rock solids intersect');}
 for(let i=0;i<9;i++)assert(Math.abs(new T.Box3().setFromObject(rocks[i],true).max.y-new T.Box3().setFromObject(rocks[i+9],true).min.y)<1e-6,'upper rubble floats above lower layer');
 for(const wall of walls){const b=new T.Box3().setFromObject(wall,true);assert(Math.abs(b.min.y-.24)<1e-6&&Math.abs(b.max.y-.96)<1e-6);assert(wall.userData.fleetCargoWallNormal.length===3);}
 for(let i=0;i<walls.length;i++)for(let j=i+1;j<walls.length;j++){const a=new T.Box3().setFromObject(walls[i],true),b=new T.Box3().setFromObject(walls[j],true);assert(Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)<=1e-6||Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)<=1e-6,'walls overlap at corner');}
}
// Direct geometry raycasts: the van's real curved CC0 body is much
// narrower than its bounding box. Mirrors and handle must contact it.
const f=new RoadFleet(new T.Scene(),{x:0,z:0,yaw:0});f.model.updateMatrixWorld(true);let body,batch,rootBatch;
f.model.traverse(o=>{if(o.name.includes('modellierte CC0 Kabine'))body=o;if(o.name.startsWith('Fahrzeug · Glas'))batch=o;if(o.name.startsWith('Fahrzeugrahmen'))rootBatch=o;});
for(const p of batch.userData.fleetParts.filter(p=>p.name==='Kabinentür · Griff'||p.name==='Spiegelarm')){
 const [x,y,z]=p.position,side=Math.sign(x);
 const hit=new T.Raycaster(new T.Vector3(side*2,y,z),new T.Vector3(-side,0,0)).intersectObject(body,true)[0];
 assert(hit&&Math.abs(x)-p.size[0]/2<=Math.abs(hit.point.x)+.001,'van trim detached: '+p.name);
}
const fascia=batch.userData.fleetParts.find(p=>p.name==='Lieferwagen · Scheinwerferträger');
for(const p of batch.userData.fleetParts.filter(p=>p.name==='Scheinwerfer · Rahmen'))assert(p.position[2]+p.size[2]/2>=fascia.position[2]-fascia.size[2]/2-.001,'light detached from fascia');
const plate=batch.userData.fleetParts.find(p=>p.name==='Kennzeichenhalter'),bumper=rootBatch.userData.fleetParts.find(p=>p.name==='Frontstoßfänger');assert(plate.position[2]+plate.size[2]/2>=bumper.position[2]-bumper.size[2]/2-.001,'plate detached from bumper');
let wheelSamples=0;
for(const [type,s] of Object.entries(ROAD_VEHICLES)){
 assert(f.select(type,yes,{x:0,z:0,yaw:0}));
 const wheels=[];f.model.traverse(o=>{if(o.name.includes('car-wheel-'))wheels.push(o);});
 assert.equal(wheels.length,type==='truck'?6:4);
 for(let i=0;i<36;i++)for(const steer of [-.35,0,.35]){
  for(const wheel of wheels){wheel.parent.rotation.x=2*Math.PI*i/36;wheel.parent.parent.rotation.y=steer;}
  f.model.updateMatrixWorld(true);
  for(const wheel of wheels){
   const b=new T.Box3().setFromObject(wheel,true);assert(b.min.y>=-.025&&b.min.y<=.035,'wheel spins through road or floats '+type+' '+b.min.y);wheelSamples++;
  }
 }
}
console.log('PASS '+checked+' moving cargo vertex/edge contacts across all 11 vehicle/material pairings (load/unload); van hardware mounts, '+wheelSamples+' spinning/steering wheel poses, save states unchanged.');
