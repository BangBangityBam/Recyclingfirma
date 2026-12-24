const assert=require('node:assert/strict');
const esbuild=require('esbuild');
const code=esbuild.buildSync({stdin:{contents:`
 export * from './campus-art';
 export * from './wind-park';
 export {TERRAIN} from './landscape';
 export {Scene,Group,Box3,Vector3,Matrix4} from 'three';
 export {World} from 'cannon-es';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const api={exports:{}};new Function('module','require',code)(api,require);
const {buildCampus,workMotion,windPark,TERRAIN,Scene,Group,Box3,Vector3,Matrix4,World}=api.exports;
const scene=new Scene(),groups=Array.from({length:3},()=>new Group());
scene.add(...groups);buildCampus(groups,new World(),true);
const labels=['GIESSEREI','PAPIERMÜHLE','MONTAGE','MOTORENWERK'];
for(const [i,label] of labels.entries()){
 const obj=scene.getObjectByName('Werkstück · '+label);assert(obj,'product mesh '+label);
 assert(!obj.visible);
 const motion=workMotion[i];assert.equal(typeof motion,'function');
 const rolls=scene.getObjectByName('Werkrollen · '+label),lamp=scene.getObjectByName('Werkstatus · '+label);
 assert.equal(rolls.count,25);assert(rolls.geometry.type==='CylinderGeometry');
 const a=new Matrix4(),b=new Matrix4();rolls.getMatrixAt(0,a);motion(.2,0);rolls.getMatrixAt(0,b);assert.notDeepEqual(a.elements,b.elements);assert.equal(lamp.material.color.getHex(),0xffb512);
 motion(0,0);rolls.getMatrixAt(0,a);assert.notDeepEqual(a.elements,b.elements,'finish remaining travel');assert.equal(lamp.material.color.getHex(),0x596776);
 motion(0,0);rolls.getMatrixAt(0,b);assert.deepEqual(a.elements,b.elements,'idle rollers stay still');
 motion(0,1,true);assert(obj.visible);assert.equal(lamp.material.color.getHex(),0xffb512,'new batch active at exact zero');
 const start=obj.position.x,head=scene.getObjectByName('Werkzeugstation · '+i).getObjectByName('Beweglicher Werkzeugeinsatz'),up=head.position.y;
 motion(.5,1,true);assert(Math.abs(obj.position.x-start)>2.99);assert(head.position.y<up-.75);
 scene.updateMatrixWorld(true);
 assert(new Box3().setFromObject(head,true).min.y>new Box3().setFromObject(obj,true).max.y,'tool never clips product');
 // Real physical pressing: the conveyor stops and the lowered platen
 // follows the workpiece throughout compression, not a hovering tool.
 motion(.40,1,true);const raw=new Box3().setFromObject(obj,true),rawX=obj.position.x;rolls.getMatrixAt(0,a);
 for(const progress of [.40,.44,.50,.56,.62]){
  motion(progress,1,true);scene.updateMatrixWorld(true);const part=new Box3().setFromObject(obj,true),ram=new Box3().setFromObject(head,true);rolls.getMatrixAt(0,b);
  assert(Math.abs(ram.min.y-part.max.y-.001)<.0001,'ram really contacts material');
  assert.equal(obj.position.x,rawX);assert.deepEqual(a.elements,b.elements,'conveyor stops during pressing');
  assert(Math.abs(part.min.y-1.335)<.001);
 }
 const final=new Box3().setFromObject(obj,true);if(i<=1){assert(final.max.y<raw.max.y-.15,'raw material compressed');assert(Math.abs(final.max.x-raw.max.x)<.001&&Math.abs(final.max.z-raw.max.z)<.001);}else assert(Math.abs(final.max.y-raw.max.y)<.001,'assembly does not crush product');
 motion(.74,1,true);assert.equal(head.position.y,up);motion(.9,1,true);assert(Math.abs(obj.position.x-rawX)>1.7,'product travels to output only when ram retracted');
 motion(.95,0,true);rolls.getMatrixAt(0,a);motion(0,1,true);rolls.getMatrixAt(0,b);
 assert.notDeepEqual(a.elements,b.elements,'immediate automatic restart completes prior roller travel');
 assert.equal(obj.position.x,start,'new batch resets to input');assert.equal(head.position.y,up);
 for(const progress of [.01,.25,.50,.75,1]){
  motion(progress,0);assert(obj.visible);
  const b=new Box3().setFromObject(obj,true);
  assert(Math.abs(b.min.y-1.335)<.001,label+' product floating above rollers: '+b.min.y);
 }
 motion(0,0);assert(!obj.visible);
 motion(0,1);assert(obj.visible);
 assert(Math.abs(new Box3().setFromObject(obj,true).min.y-1.335)<.001);
}
const fallback=new Scene(),fg=Array.from({length:3},()=>new Group());fallback.add(...fg);buildCampus(fg,new World(),false);
for(const [i,label] of labels.entries()){
 const product=fallback.getObjectByName('Werkstück · '+label);assert(product,'fallback has no working product');workMotion[i](.32,0);assert(product.visible);
 const b=new Box3().setFromObject(product,true);assert(Math.abs(b.min.y-1.335)<.001);
}
let count=0;fallback.traverse(o=>{if(o.name==='Antriebsrolle'){assert(o.geometry.index&&o.geometry.getAttribute('color')&&o.userData.fallbackMaterial);count++;}});assert.equal(count,100);
const frozen=[];fallback.traverse(o=>{if(o.userData.staticCampusFrozen){assert.equal(o.matrixAutoUpdate,false);assert.equal(o.matrixWorldAutoUpdate,false);frozen.push({o,mat:o.matrixWorld.elements.slice()});}});
assert(frozen.length>900,'fixed campus shell and stockyard remain static');
const moving=fallback.getObjectByName('Werkstück · GIESSEREI');
assert(moving.matrixAutoUpdate&&moving.matrixWorldAutoUpdate);
workMotion[0](.15,0,true);fallback.updateMatrixWorld(true);const x=moving.getWorldPosition(new Vector3()).x;
workMotion[0](.95,0,true);fallback.updateMatrixWorld(true);assert(Math.abs(moving.getWorldPosition(new Vector3()).x-x)>3);
for(const {o,mat} of frozen)assert.deepEqual(o.matrixWorld.elements,mat,'static campus geometry moved during a working production animation');
console.log('PASS '+frozen.length+' cached static transforms retain position while actual product animates');

console.log('PASS: all four WebGL and fallback Werk product animations sit on rollers; moving instance matrices, idle state and physical status lamp verified');

const turbines=new Group();scene.add(turbines);const tick=windPark(turbines);
assert.equal(turbines.children.length,3);
for(const [i,mast] of turbines.children.entries()){
 const rotor=mast.children[0];
 assert(mast.geometry&&rotor.geometry,'merged geometry built without attribute mismatch');
 const base=new Box3().setFromObject(mast,true);assert(Math.abs(base.min.y-TERRAIN.top)<.001);
 const radius=rotor.geometry.getAttribute('position');let r=0;
 for(let j=0;j<radius.count;j++)r=Math.max(r,Math.hypot(radius.getY(j),radius.getZ(j)));
 assert(r>10&&r<10.5);assert(22>2*r,'neighbor rotor clearance');
 assert.equal(rotor.geometry.attributes.position.count,rotor.geometry.attributes.color.count);
 assert(!mast.visible);
}
tick(1,.1);assert(turbines.children[0].visible);assert(!turbines.children[1].visible);const rotation=turbines.children[0].children[0].rotation.x;
tick(1,0);assert.equal(turbines.children[0].children[0].rotation.x,rotation);
tick(3,.1);assert(turbines.children.every(t=>t.visible));assert.notEqual(turbines.children[0].children[0].rotation.x,rotation);
tick(3,NaN);assert(turbines.children.every(t=>Number.isFinite(t.children[0].rotation.x)));
tick(0,.1);assert(turbines.children.every(t=>!t.visible));
console.log('PASS: aerodynamic wind rotors, shared geometry, ground contact, neighbor clearance, unlock visibility and paused animation');

const canvasTurbines=new Group(),canvasTick=windPark(canvasTurbines,false);scene.add(canvasTurbines);canvasTick(3,.1);
for(const mast of canvasTurbines.children){
 const rotor=mast.children[0];for(const mesh of [mast,rotor]){assert(mesh.geometry.index);assert(mesh.userData.fallbackMaterial);assert(mesh.userData.lowPolySilhouette);assert(mesh.geometry.index.count===mesh.geometry.attributes.position.count);}
 assert(Math.abs(new Box3().setFromObject(mast,true).min.y-TERRAIN.top)<.001);
 assert(mast.visible);
}
canvasTick(0,.1);assert(canvasTurbines.children.every(t=>!t.visible));
console.log('PASS: Canvas wind park uses real indexed silhouettes; grounded footings in both renderers');
