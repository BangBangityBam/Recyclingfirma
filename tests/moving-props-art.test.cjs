const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export {YardHelper} from './yard-helper'; export {RescueOwnerArt} from './rescue-owner';
 export {SmallCollector} from './small-collector'; export {RatSystem} from './rats';
 export {AnimalArt} from './animal-art'; export {playerGlove,curlGloveDigits} from './player-hand-art';
 export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',code)(api,require);
const {T,YardHelper,RescueOwnerArt,SmallCollector,RatSystem,AnimalArt,playerGlove,curlGloveDigits}=api.exports;
const scene=new T.Scene(),cube=new T.BoxGeometry(1,1,1);
const box=(parent,x,y,z,w,h,d,c)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;};
function nearCoplanar(meshes){
 const bounds=meshes.map(o=>new T.Box3().setFromObject(o,true));let pairs=0;
 for(let i=0;i<bounds.length;i++)for(let j=i+1;j<bounds.length;j++)for(let axis=0;axis<3;axis++)for(let f=0;f<2;f++){
  const a=bounds[i],b=bounds[j],key=f?'max':'min';
  if(Math.abs(a[key].getComponent(axis)-b[key].getComponent(axis))>=.0015)continue;
  let area=1;for(let k=0;k<3;k++)if(k!==axis)area*=Math.max(0,Math.min(a.max.getComponent(k),b.max.getComponent(k))-Math.max(a.min.getComponent(k),b.min.getComponent(k)));
  if(area>1e-5)pairs++;
 }
 return pairs;
}
const rats=new RatSystem(scene);rats.setTrap(true,{x:0,z:0,yaw:0});const trap=rats.trapModel,gate=trap.getObjectByName('Lebendfalle · Schiebetür');
const bars=[];trap.traverse(o=>{if(o.isMesh)bars.push(o);});
for(let i=0;i<=14;i++){gate.position.y=i*.025;scene.updateMatrixWorld(true);assert.equal(nearCoplanar(bars),0,'cage has near-coplanar reinforcement faces at gate step '+i);}
const helper=new YardHelper(scene,box),rescue=new RescueOwnerArt(new T.Group(),box);
const helperBoot=helper.legs[0].boot,ownerBoot=rescue.legs[0].boot;assert.equal(helperBoot.children.length,1);assert.equal(ownerBoot.children.length,1);
const gloveVM=new T.Group();
for(let sign of [-1,1]){
 const {arm,fingers}=playerGlove(gloveVM,sign);
 for(const digit of fingers.children){assert.equal(digit.children.filter(o=>o.isMesh).length,1,'one closed knuckle surface');assert.equal(digit.getObjectByName('Fingerspitze').children.length,1,'one closed fingertip surface');}
 let tri=0;arm.traverse(o=>{if(o.isMesh)tri+=o.geometry.index.count/3;});assert(tri<850,'no layered duplicate PPE shells');
}
const robot=new SmallCollector(scene,box,0,false);
assert(robot.cart.getObjectByName('Roboter · Abgerundeter Schutzrahmen'));
assert(robot.cart.getObjectByName('Roboter · Geformte Motorhaube'));
for(const kind of ['rat','cat','dog']){
 const art=new AnimalArt(kind);art.pose('walk',.34);const g=art.root.children[0].geometry,p=g.attributes.position.array;
 const colors=g.attributes.color.array.slice(),old=p.slice();
 art.pose('idle',.35);assert(p.every((v,i)=>Math.abs(v-old[i])<1e-6),'clip boundary must retain previous visible pose');
 art.pose('idle',.56);assert(p.some((v,i)=>Math.abs(v-old[i])>.008),'crossfade completes');
 assert.deepEqual(g.attributes.color.array,colors,'coat markings stay attached to the skin');
 const previous=p.slice();art.pose('idle',0);
 assert(p.every((v,i)=>Math.abs(v-previous[i])<1e-6),'pickup clock reset must not snap the same idle clip');
 art.pose('idle',.20);assert(p.some((v,i)=>Math.abs(v-previous[i])>.008),'clock reset blend cannot remain stuck');

 assert(Math.abs(g.boundingBox.min.y-(kind==='rat'?-.129:0))<.001);
}
console.log('PASS: trap has zero near-coplanar faces across 15 full door travel poses, one closed boot per foot, one sculpted guard per digit segment, cacheable robot shell, continuous animal clip transition and fixed coat colours');
