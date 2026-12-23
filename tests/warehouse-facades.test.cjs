const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export * from './campus-art';
 export * from './campus';
 export {Scene,Group,Vector3,Raycaster} from 'three';
 export {World} from 'cannon-es';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {buildCampus,districts,Scene,Group,Vector3,Raycaster,World}=api.exports;
function create(webgl){
 const scene=new Scene(),groups=[new Group(),new Group(),new Group()],world=new World();
 scene.add(...groups);buildCampus(groups,world,webgl);scene.updateMatrixWorld(true);
 return {scene,groups,world};
}
const full=create(true),simple=create(false);
const bodies=w=>w.bodies.map(b=>({
 position:b.position.toArray(),half:b.shapes.map(s=>s.halfExtents.toArray())
}));
assert.deepEqual(bodies(full.world),bodies(simple.world),'visual detail must not change any collision body');
const group=full.groups[1],hit=(x,y,z,side)=>{
 const ray=new Raycaster(new Vector3(x,y,z+side*7),new Vector3(0,0,-side),0,4);
 const nearest=ray.intersectObject(group,true)[0];
 assert(nearest,[x,y,z,side]);
 return (nearest.point.z-z)*side;
};
for(const id of [1,2]){
 const a=districts[1].islands[id],X=a.x+7,Z=a.z+5;
 for(const side of [-1,1]){
  const labels=[];group.traverse(m=>{
   if(m.name==='Beschriftung · B'+(id+1)+' '+(id===1?'BALLENPRESSE':'SORTIERBAND')&&Math.sign(m.position.z-Z)===side&&Math.abs(m.position.x-X)<.001)labels.push(m);
  });
  assert.equal(labels.length,1,'clear front-facing label on both sides');
  for(const u of [-4.35,0,4.35]){
   const shutter=hit(X+u,2.02,Z,side),jamb=hit(X+u+1.71,2.02,Z,side);
   assert(shutter<4.77&&shutter>4.45,'door should sit visibly inside a recess '+shutter);
   assert(jamb-shutter>.26,'shutter and jamb cannot be coplanar');
  }
  for(const u of [-5.12,-2.56,0,2.56,5.12]){
   const window=hit(X+u,6.47,Z,side),frame=hit(X+u+1.09,6.47,Z,side);
   assert(window<4.98&&window>4.47,'window glass/kit behind façade '+window);
   assert(frame-window>.12,'window is not visually recessed');
  }
 }
}
let windows=full.scene.getObjectByName('Kenney Factory Kit / structure-window-wide · Fassade'),guards=full.scene.getObjectByName('Kenney Factory Kit / structure-yellow-high · Fassade');
assert(windows?.isInstancedMesh&&windows.count===20);
assert(guards?.isInstancedMesh&&guards.count===24);
assert.equal(simple.scene.getObjectByName(windows.name),undefined);
console.log('PASS: 12 closed recessed loading doors, 20 recessed window bays, signs on both warehouse fronts, two instanced CC0 detail batches, identical collision bodies');
