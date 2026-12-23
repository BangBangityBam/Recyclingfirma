const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export * from './campus-art';export * from './campus-storage';export * from './campus';export * from './stable-box-faces';export * as T from 'three';export {World} from 'cannon-es';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};new Function('module','require',code)(api,require);
const {buildCampus,storageFootprints,storageZones,sectors,stableBoxFaces,stableBoxBatch,T,World}=api.exports;
const cube=new T.BoxGeometry();
const box=(x,y,z,w,h,d,color)=>({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(color)});
// A broad colored side partially covered by a second same-plane side must
// leave precisely one geometric surface in the overlapping region.
{
 const boxes=[box(0,0,0,4,2,1,0x123456),box(0,0,.3,1,1,.4,0xffaa33)],r=stableBoxFaces(boxes);
 assert(r.changed.has(0)&&r.removed>.99&&r.removed<1.01);
 const scene=new T.Scene();stableBoxBatch(scene,cube,boxes,'verification');scene.updateMatrixWorld(true);
 const ray=(x)=>new T.Raycaster(new T.Vector3(x,0,2),new T.Vector3(0,0,-1)).intersectObjects(scene.children).filter(h=>Math.abs(h.point.z-.5)<.00001);
 // Avoid the triangle seam: a real duplicate surface must not be hit.
 assert.equal(ray(.13).length,1);assert.equal(ray(1.13).length,1);
}
function rectangles(group){
 const out=[];const face=(points,sign,axis)=>{const v=(axis+2)%3,u=(axis+1)%3,x=points.map(p=>p.getComponent(u)),z=points.map(p=>p.getComponent(v));out.push({axis,sign,at:points[0].getComponent(axis),u0:Math.min(...x),u1:Math.max(...x),v0:Math.min(...z),v1:Math.max(...z)});};
 const boxFaces=(matrix)=>{
  const e=matrix.elements;if([e[1],e[2],e[4],e[6],e[8],e[9]].some(v=>Math.abs(v)>1e-6))return;
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){const u=(axis+1)%3,v=(axis+2)%3,pts=[];for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){const c=[0,0,0];c[axis]=sign*.5;c[u]=a;c[v]=b;pts.push(new T.Vector3(...c).applyMatrix4(matrix));}face(pts,sign,axis);}
 };
 group.traverse(o=>{
  if(!o.isMesh)return;
  if(!o.name.startsWith('Campus · Farbinstanzen')&&!o.name.startsWith('Lagerdetail · Farbinstanzen'))return;
  if(o.isInstancedMesh&&o.geometry.type==='BoxGeometry'){
   for(let i=0;i<o.count;i++){const m=new T.Matrix4();o.getMatrixAt(i,m);boxFaces(m.premultiply(o.matrixWorld));}
  }else if(o.userData.nominalBoxes){
   const p=o.geometry.getAttribute('position'),n=o.geometry.getAttribute('normal');assert.equal(p.count%4,0);
   for(let i=0;i<p.count;i+=4){const vec=new T.Vector3().fromBufferAttribute(n,i),axis=[0,1,2].find(a=>Math.abs(vec.getComponent(a))>.99);assert(axis!==undefined);const pts=[];for(let j=0;j<4;j++)pts.push(new T.Vector3().fromBufferAttribute(p,i+j).applyMatrix4(o.matrixWorld));face(pts,Math.sign(vec.getComponent(axis)),axis);}
  }
 });return out;
}
function conflicts(faces){
 const planes=new Map();let total=0,area=0;
 for(const f of faces){const key=f.axis+':'+f.sign+':'+Math.round(f.at/.001),v=planes.get(key)||[];
  for(const g of v){if(Math.abs(f.at-g.at)>.00025)continue;const u=Math.min(f.u1,g.u1)-Math.max(f.u0,g.u0),d=Math.min(f.v1,g.v1)-Math.max(f.v0,g.v0);if(u>.0002&&d>.0002){total++;area+=u*d;}}
  v.push(f);planes.set(key,v);
 }return {total,area};
}
const scene=new T.Scene(),groups=[new T.Group(),new T.Group(),new T.Group()];scene.add(...groups);buildCampus(groups,new World(),true);scene.updateMatrixWorld(true);
let area=0;
for(const [i,group] of groups.entries()){
 const f=rectangles(group),found=conflicts(f),s=sectors[i];
 assert(f.length>1000);assert.equal(found.total,0,`${s.code} still has ${found.total} real coincident box surfaces, ${found.area} m²`);
 let removed=0;group.traverse(o=>{removed+=o.userData.removedCoincidentArea??0;});assert(removed>20);area+=removed;
 const ground=group.getObjectByName('Bodenplan · '+s.code);assert(ground&&!ground.material.polygonOffset);assert(Math.abs(ground.position.y-.006)<1e-8);
 assert(!group.getObjectByName('Markierte Lagerfläche'),'duplicate raised storage pad remains');
 const storage=storageZones.filter(z=>z.sector===s);assert.equal(storage.length,11);assert(!storage.some(z=>z.id===['A-S3','B-S13','C-S13'][i]));
 console.log(s.code,f.length,'actual surface fragments; overlap',found.total,'removed',removed.toFixed(3),'m²');
}
assert(area>100,'audit removal suspiciously small');
// All stock footprints retain their planned horizontal positions, and the
// actual visible base begins at the single textured plane instead of a pad.
const fallback=new T.Scene(),fg=[new T.Group(),new T.Group(),new T.Group()];fallback.add(...fg);buildCampus(fg,new World(),false);fallback.updateMatrixWorld(true);
for(const z of storageZones){
 const goods=fallback.getObjectByName(z.id+' · Lagergut');assert(goods);const b=new T.Box3().setFromObject(goods,true);assert(Math.abs(b.min.y-.006)<.001,`${z.id}: base ${b.min.y}`);
}
assert(storageFootprints.length>=36);
for(const pass of [groups,fg])for(const group of pass){
 const signs=[];group.traverse(o=>{if(o.name.startsWith('Beschriftung · '))signs.push(o);});
 assert(signs.length>=2,'visible fixed signs absent');
 for(const sign of signs){assert(sign.scale.x>0&&sign.scale.y>0);if(pass===fg)assert(sign.userData.display,'fallback sign has no projected image');}
}
console.log('PASS: same-facing overlap-free real box geometry in three districts, stable floor plate, supported inventory; removed',area.toFixed(3),'m² of duplicate surfaces');
