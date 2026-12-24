// Keep search and handoff checks independent of a particular saved map.
const assert=require('node:assert/strict');
const T=require('three');
const src=require('esbuild').buildSync({entryPoints:['src/pet-rescue.ts'],bundle:true,external:['three'],platform:'node',format:'cjs',write:false}).outputFiles[0].text;
const out={exports:{}};
new Function('module','require',src)(out,require);
const cam=new T.PerspectiveCamera(),scene=new T.Scene();
const geom=new T.BoxGeometry(1,1,1),model=(parent,x,y,z,w,h,d,c)=>{const obj=new T.Mesh(geom,new T.MeshLambertMaterial({color:c}));obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj;};
let border=Infinity,seed=1234;
const old=Math.random;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const pets=new out.exports.PetRescue(scene,model,cam,x=>x<=border);
const tick=()=>pets.update(1/60,()=>{},true);
const starts=new Set(),kinds=new Set();
for(let trial=0;trial<50;trial++){
 cam.position.set(0,1.66,44);border=Infinity;
 pets.timer=0;tick();
 assert(pets.active&&pets.owner.visible&&pets.root.visible);
 const start=pets.owner.position.clone();
 starts.add(start.toArray().join());kinds.add(pets.kind);
 assert(start.distanceTo(pets.root.position)>1);
 border=start.x+.13;
 pets.pickup();assert.equal(pets.root.parent,cam);
 let walked=0;
 for(let i=0;i<600;i++){
  const prev=pets.owner.position.clone();tick();
  const distance=prev.distanceTo(pets.owner.position);
  assert(distance<=.62/60+1e-8);
  walked+=distance;
  assert(pets.owner.position.x<=border);
  assert(pets.owner.position.distanceTo(start)<=4);
 }
 assert(walked>1);
 const end=pets.owner.position.clone();
 cam.position.copy(end).add(new T.Vector3(0,1.66,1.3));
 for(let i=0;i<120;i++)tick();
 assert(pets.owner.position.equals(end));
 const dir=pets.target.clone().sub(cam.position).normalize();
 assert(pets.canRescue(cam.position,dir));
 assert(!pets.canRescue(cam.position,dir.negate()));
 if(trial%5===0){pets.remaining=.001;tick();}
 else {const reward=pets.reward;assert.equal(pets.rescue(),reward);assert(pets.owner.visible&&pets.owner.getObjectByName('Sprechblase · Danke').visible);pets.update(2.3,()=>{},true);}
 assert.equal(pets.rescue(),0);
 assert(!pets.active&&!pets.owner.visible&&!pets.root.visible);
 assert.equal(pets.root.parent,scene);
}
Math.random=old;
assert.equal(kinds.size,2);assert(starts.size>5);assert.equal(pets.rescued,40);
console.log('PASS: 50 searches, walking speed, barrier, stop near player, 40 returns, 10 timeouts, distinct starts',starts.size);
