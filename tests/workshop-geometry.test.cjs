const assert=require('node:assert/strict');
const esbuild=require('esbuild');
const code=esbuild.buildSync({stdin:{contents:`
 export * from './campus-art';
 export {Scene,Group,Box3,Vector3,Matrix4} from 'three';
 export {World} from 'cannon-es';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const api={exports:{}};new Function('module','require',code)(api,require);
const {buildCampus,workMotion,Scene,Group,Box3,Vector3,Matrix4,World}=api.exports;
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
 motion(0,0);rolls.getMatrixAt(0,a);assert.deepEqual(a.elements,b.elements);assert.equal(lamp.material.color.getHex(),0x596776);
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
console.log('PASS: all four WebGL and fallback Werk product animations sit on rollers; moving instance matrices, idle state and physical status lamp verified');
