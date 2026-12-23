const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export {AnimalArt} from './animal-art';export {RatSystem} from './rats';export {PetRescue} from './pet-rescue';export * as T from 'three';
`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',code)(api,require);
const {AnimalArt,RatSystem,PetRescue,T}=api.exports;
const {Group,Scene,Vector3,Mesh,BoxGeometry,MeshLambertMaterial,Box3}=T;
function box(parent,x,y,z,w,h,d,color){const m=new Mesh(new BoxGeometry(w,h,d),new MeshLambertMaterial({color}));m.position.set(x,y,z);parent.add(m);return m;}
for(const kind of ['rat','cat','dog']){
 const model=new AnimalArt(kind);assert.equal(model.root.children.length,0,'lazy geometry before first use');
 model.pose('walk',0);const mesh=model.root.children[0],g=mesh.geometry,positions=g.attributes.position;
 const old=positions.array.slice();assert(g.index.count>2000&&g.index.count<13000,'actual detailed indexed model');
 const color=g.attributes.color;assert(color.count===positions.count);assert(new Set(color.array).size>2);
 let varied=0;
 for(let step=1;step<=20;step++){
  model.pose('walk',step/30);
  const min=g.boundingBox.min.y,max=g.boundingBox.max.y;
  assert(Math.abs(min-(kind==='rat'?-.129:0))<.002&&max<(kind==='rat'?.25:.7),'feet bounded '+kind+': '+min+' '+max);
  if(old.some((v,i)=>Math.abs(v-positions.array[i])>.015))varied++;
 }
 assert(varied>12,'actual animated geometry '+kind);
 if(kind==='rat'){model.pose('run',.10);const fast=positions.array.slice();model.pose('run',.20);assert(fast.some((v,i)=>Math.abs(v-positions.array[i])>.02));}
 model.pose('idle',0);const idle=positions.array.slice();model.pose('idle',0);assert.deepEqual(positions.array,idle);
 model.dispose();assert.equal(model.root.children.length,0);model.pose('walk',0);assert.equal(model.root.children.length,1);
}
const scene=new Scene(),rats=new RatSystem(scene);
rats.setTrap(true);rats.timer=0;let looted=false,caught=0;
function tick(frames){for(let i=0;i<frames;i++)rats.update(1/60,looted?[]:[{id:7,x:-6.2,z:7.1}],()=>{looted=true;return true;},()=>{},()=>{},()=>{caught++;},()=>{});}
tick(1);const r=rats.rats[0];assert(r.art.root.position.y<0,'vent emergence');
for(let i=0;i<300&&!caught;i++)tick(1);assert.equal(caught,1);assert.equal(rats.rats.length,0);
const gate=rats.trapModel.getObjectByName('Lebendfalle · Schiebetür');
tick(12);assert(gate.position.y<.01,'trap visibly closes');tick(60);assert(Math.abs(gate.position.y-.35)<1e-6,'trap resets without extra reward');assert.equal(caught,1);
for(const random of [.05,.75]){
 const old=Math.random;Math.random=()=>random;
 const cam=new Group(),pets=new PetRescue(scene,box,cam,()=>true);pets.timer=0;pets.update(.05,()=>{});
 assert(pets.active);const idx=pets.kind==='Katze'?0:1;
 assert(pets.petModels[idx].visible&&!pets.petModels[1-idx].visible);
 const model=pets.animals[idx],walk=model.root.children[0].geometry.attributes.position.array.slice();
 pets.update(.4,()=>{});assert(walk.some((v,i)=>Math.abs(v-model.root.children[0].geometry.attributes.position.array[i])>.015));
 const snap=pets.snapshot();assert(snap&&!snap.carrying);pets.pickup();assert.equal(pets.root.parent,cam);assert.equal(pets.root.scale.x,.68);
 pets.update(.2,()=>{});assert(model.root.children.length===1);const carried=pets.snapshot();
 const restored=new PetRescue(scene,box,cam,()=>true);restored.restore(carried,false);assert(restored.carrying);assert.equal(restored.rescue(),pets.reward);
 assert.equal(restored.rescue(),0);assert.equal(pets.rescue(),pets.reward);assert.equal(model.root.children.length,0);Math.random=old;
}
console.log('PASS: three CC0 meshes, real interpolated walk/run/idle, floor bounds, lazy allocation and disposal, trap animation and one reward, cat/dog pickup, carry and reload');
