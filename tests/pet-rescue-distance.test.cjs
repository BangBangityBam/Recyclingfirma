const assert=require('node:assert/strict'),esbuild=require('esbuild'),T=require('three');
const mod={exports:{}};new Function('module','exports','require',esbuild.buildSync({entryPoints:['src/pet-rescue.ts'],bundle:true,external:['three'],platform:'node',format:'cjs',write:false}).outputFiles[0].text)(mod,mod.exports,require);
const {PetRescue,rescueDistance,rescueReward}=mod.exports,geom=new T.BoxGeometry(1,1,1);
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(geom,new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
let seed=2075,cross=0;const old=Math.random;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const rewards=new Set();
for(let areas=1;areas<=4;areas++)for(let trial=0;trial<28;trial++){
 const world=new T.Scene(),camera=new T.PerspectiveCamera(),pet=new PetRescue(world,box,camera,()=>true);pet.timer=0;pet.update(.03,()=>{},areas);assert(pet.active);
 const snap=pet.snapshot(),reward=pet.reward;assert(snap.area<areas&&snap.ownerArea<areas);assert(pet.distance>=6&&pet.distance<=150);assert.equal(reward,rescueReward(pet.kind,pet.distance));rewards.add(reward);cross+=snap.area!==snap.ownerArea?1:0;
 pet.pickup();pet.owner.position.x+=.12;pet.update(.06,()=>{},areas);assert.equal(pet.reward,reward,'wandering and carry path cannot increase reward');
 const restored=new PetRescue(new T.Scene(),box,new T.PerspectiveCamera(),()=>true);restored.restore(pet.snapshot(),areas);assert(restored.active&&restored.carrying);assert.equal(restored.reward,reward);assert.equal(restored.rescue(),reward);assert.equal(restored.rescue(),0);
 if(areas>1){const locked={...snap,ownerArea:areas};const denied=new PetRescue(new T.Scene(),box,new T.PerspectiveCamera(),()=>true);denied.restore(locked,areas);assert(!denied.active);}
}
assert(cross>36&&rewards.size>15,'varied routes and larger rewards');
const pet=new PetRescue(new T.Scene(),box,new T.PerspectiveCamera(),()=>true);pet.timer=0;pet.update(.03,()=>{},4);
const cam=pet.camera,events=[],cue=(kind,at,radius)=>events.push({kind,at:at.clone(),radius});
cam.position.copy(pet.root.position).add(new T.Vector3(0,1.5,0));pet.petCueTime=0;pet.whistleTime=1e3;pet.update(.03,()=>{},4,cue);
assert.equal(events.length,1);assert(['cat','dog'].includes(events[0].kind)&&events[0].radius===12);assert(events[0].at.distanceTo(pet.root.position)<.4);
const away=pet.owner.position.clone().sub(pet.root.position).setY(0).normalize();cam.position.copy(pet.owner.position).addScaledVector(away,21);cam.position.y=1.5;events.length=0;pet.petCueTime=0;pet.whistleTime=0;pet.update(.03,()=>{},4,cue);
assert.equal(events.length,1);assert(events[0].kind==='whistle'&&events[0].radius===32&&events[0].at.distanceTo(pet.owner.position)<1.8);
cam.position.set(1000,3,1000);events.length=0;pet.petCueTime=0;pet.whistleTime=0;pet.update(.03,()=>{},4,cue);assert.equal(events.length,0,'out of range silent');
Math.random=old;console.log('PASS 112 unlocked-area randomized rescues, '+cross+' cross-department routes, '+rewards.size+' distinct rewards; proximity-only pet/longer whistle cue positions; no replay or distance exploit');
