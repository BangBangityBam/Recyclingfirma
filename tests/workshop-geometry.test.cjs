const assert=require('node:assert/strict');
const esbuild=require('esbuild');
const code=esbuild.buildSync({stdin:{contents:`
 export * from './campus-art';
 export {Scene,Group,Box3,Vector3} from 'three';
 export {World} from 'cannon-es';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
const api={exports:{}};new Function('module','require',code)(api,require);
const {buildCampus,workMotion,Scene,Group,Box3,Vector3,World}=api.exports;
const scene=new Scene(),groups=Array.from({length:3},()=>new Group());
scene.add(...groups);buildCampus(groups,new World(),true);
const labels=['GIESSEREI','PAPIERMÜHLE','MONTAGE','MOTORENWERK'];
for(const [i,label] of labels.entries()){
 const obj=scene.getObjectByName('Werkstück · '+label);assert(obj,'product mesh '+label);
 assert(!obj.visible);
 const motion=workMotion[i];assert.equal(typeof motion,'function');
 for(const progress of [.01,.25,.50,.75,1]){
  motion(progress,0);assert(obj.visible);
  const b=new Box3().setFromObject(obj,true);
  assert(Math.abs(b.min.y-1.335)<.001,label+' product floating above rollers: '+b.min.y);
 }
 motion(0,0);assert(!obj.visible);
 motion(0,1);assert(obj.visible);
 assert(Math.abs(new Box3().setFromObject(obj,true).min.y-1.335)<.001);
}
console.log('PASS: all four WebGL-mode Werk product animations sit on roller surface, including stored output');
