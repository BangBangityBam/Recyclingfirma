const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export {RollupGate} from './rollup-gate';
 export {roadArt,roadSurface,roadBands} from './road-art';
 export {buildCampus,campusAmbient} from './campus-art';
 export {districts} from './campus';
 export * as T from 'three';
 export {World} from 'cannon-es';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const draws=[],ctx=new Proxy({fillRect(...a){draws.push(a)},createRadialGradient(){return {addColorStop(){}}}}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>{o[k]=v;return true}});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {T,World,RollupGate,roadSurface,roadBands,roadArt,buildCampus,campusAmbient,districts}=api.exports;
const {Scene,Group,Mesh,BoxGeometry,MeshLambertMaterial,Box3,Vector3,Raycaster}=T;
const cube=new BoxGeometry(1,1,1),mat=new MeshLambertMaterial({color:0x337c75});
const box=(root,x,y,z,w,h,d)=>{const m=new Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);return m;};
const scene=new Scene(),door=box(scene,10.35,2.65,6.85,.32,5.3,5.2),shutter=new RollupGate(door);
for(const t of [0,.1,.25,.5,.8,.99,1]){
 shutter.pose(t);scene.updateMatrixWorld(true);
 assert(Math.abs(door.position.y+door.scale.y/2-5.3)<.001,'rollup never passes through lintel');
 assert.equal(door.visible,t<1);
 const bottom=door.position.y-door.scale.y/2;
 for(const seam of shutter.slats)if(seam.visible&&door.visible){
  const bounds=new Box3().setFromObject(seam,true);assert(bounds.min.y>=bottom-.001&&bounds.max.y<=5.3+.001,'lamella stays on shutter');
 }
 const expected=t===0?0xd65b44:t===1?0x51df9d:0xffca45;
 assert.equal(shutter.beacon.material.color.getHex(),expected);
}
shutter.pose(0);assert.equal(door.scale.y,5.3);assert.equal(door.position.y,2.65);
const groups=[new Group(),new Group(),new Group()];scene.add(...groups);
const floors=[box(groups[0],17.35,-.2,6.59,14.07,.4,9.08),box(groups[1],36,-.2,6.6,24.25,.4,8.82),box(groups[2],60.55,-.2,7.66,25.13,.4,10.98)];
roadArt(floors,[],groups,false);
for(let j=0;j<2;j++)assert(Math.abs(floors[j].position.x+floors[j].scale.x/2-(floors[j+1].position.x-floors[j+1].scale.x/2))<.0001,'visual floor seam meets without overlapping');
for(const [i,floor] of floors.entries()){
 const s=roadSurface(floor,i),band=roadBands(s),patch=groups[i].getObjectByName('Fahrbahn');
 const bounds=new Box3().setFromObject(patch,true);
 assert(Math.abs((bounds.min.z+bounds.max.z)/2-6.85)<1e-6,'actual shared gate center');
 assert(bounds.max.y<.002,'road lies under loading-zone paint');
 assert(band.lo>=s.z&&band.hi<=s.z+s.d);
 for(const mark of groups[i].children.filter(o=>o.name==='Randlinie'||o.name==='Fahrbahnrand')){
  const b=new Box3().setFromObject(mark,true);assert(b.max.y<.002);assert(b.min.z>=s.z&&b.max.z<=s.z+s.d);
 }
}
const wg=[new Group(),new Group(),new Group()];scene.add(...wg);
const wf=floors.map((m,i)=>box(wg[i],...m.position.toArray(),...m.scale.toArray()));
const vehicle=new Group();roadArt(wf,[vehicle],wg,true);
for(const f of wf){assert.equal(f.material.length,6);assert(f.material[2].map);assert(f.material.filter(m=>m.map).length===1,'texture top only');}
assert(vehicle.children[0].position.y<.02,'shadow is close to ground');
const campusScene=new Scene(),large=[new Group(),new Group(),new Group()],world=new World();campusScene.add(...large);buildCampus(large,world,true);campusScene.updateMatrixWorld(true);
assert(!campusScene.getObjectByName('Geländefahnen · C'),'decorative pennants removed');
for(const [i,group] of large.entries()){
 const pipes=[];group.traverse(o=>{if(o.name==='Abluftleitung · '+String.fromCharCode(65+i))pipes.push(o);});
 assert.equal(pipes.length,4,'four thick service ducts in each sector');
 for(const p of pipes){
  const b=new Box3().setFromObject(p,true);assert(b.min.y>11.5&&b.max.z-b.min.z>20);
  assert(world.bodies.some(body=>body.position.distanceTo(new T.Vector3(...p.position.toArray()))<1e-5),'pipe has elevated solid collision');
 }
}
const industrial=large[2];
function hit(x,y,z,side){
 const ray=new Raycaster(new Vector3(x,y,z+side*7),new Vector3(0,0,-side),0,4);
 const nearest=ray.intersectObject(industrial,true)[0];assert(nearest,[x,y,z,side]);
 return (nearest.point.z-z)*side;
}
for(const id of [1,2]){
 const a=districts[2].islands[id],X=a.x+7,Z=a.z+5;
 for(const side of [-1,1]){
  for(const u of [-4.35,0,4.35]){
   const shutter=hit(X+u,1.60,Z,side),jamb=hit(X+u+1.68,1.60,Z,side);
   assert(shutter>4.45&&shutter<4.8&&jamb-shutter>.25,'C door recess '+shutter+','+jamb);
  }
  for(const u of [-5.12,-2.56,0,2.56,5.12]){
   const glass=hit(X+u,4.12,Z,side),frame=hit(X+u+1.05,4.12,Z,side);
   assert(glass>4.45&&glass<4.99&&frame-glass>.12,'C clerestory recess '+glass+','+frame);
  }
 }
}
const simple=[new Group(),new Group(),new Group()],simpleWorld=new World();
buildCampus(simple,simpleWorld,false);
const shapes=w=>w.bodies.map(b=>({pos:b.position.toArray(),half:b.shapes.map(s=>s.halfExtents.toArray())}));
assert.deepEqual(shapes(world),shapes(simpleWorld),'industrial building collision identical');
console.log('PASS: three road centers, flush fallback paint, top-only textures, grounded shadows; retracting shutters with slats and status; real elevated utility pipes replacing flags; six industrial doors per building and recessed windows both faces, identical colliders');
