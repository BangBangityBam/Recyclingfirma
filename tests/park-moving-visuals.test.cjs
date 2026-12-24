global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild');
const src=esbuild.buildSync({stdin:{contents:`export * from './empire-campus';export * from './park-plants';export * from './park-detail';export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;const mod={exports:{}};new Function('module','require',src)(mod,require);const A=mod.exports,{T}=A;
const root=new T.Group(),cube=new T.BoxGeometry(1,1,1),box=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;};
A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},true);
function overlap(a,b){return Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)>.006&&Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y)>.006&&Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)>.006;}
let checks=0;
for(let k=0;k<=40;k++){
 const t=k/40;A.parkSortMotion(1,t,true);A.parkPlasticMotion(t,t,1,1);A.parkWoodMotion(1,t,1,t,1);
 for(const m of A.plantMaterials)A.parkPlantMotion[m](1,t,1,t,1,1,1,1,true);
 root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.name.startsWith('Bewegte Fracht'))return;const cargo=new T.Box3().setFromObject(o,true);for(const m of o.parent.children){
  if(!m.name.startsWith('Portalstütze')&&!m.name.startsWith('Bewegter Presskopf')&&!m.name.startsWith('Trichterseite')&&!m.name.startsWith('Kenney '))continue;
  assert(!overlap(cargo,new T.Box3().setFromObject(m)),o.name+' intersects '+m.name+' at '+t+' '+JSON.stringify([cargo.min.toArray(),cargo.max.toArray()]));checks++;
 }});
}
console.log('PASS '+checks+' moving cargo / press-head / gantry / hopper / fixed attachment intersections checked across active processing');

// The slow fallback previously recomposed every fixed facade/trim matrix
// even when the park was not visible. Freeze the real groups and verify
// that moving machine cargo and heads still update their WORLD matrices.
const fallback=new T.Group();A.buildEmpireCampus(fallback,box,(x,y,z,w,h,d,c)=>({mesh:box(fallback,x,y,z,w,h,d,c)}),()=>{},false);
fallback.updateMatrixWorld(true);const fixed=[],moving=[];
fallback.traverse(o=>{if(o.userData.fixedWorldDetail)o.traverse(part=>{if(part.isMesh)fixed.push([part,part.matrixWorld.clone()]);});if(o.name.startsWith('Bewegte Fracht'))moving.push(o);});
assert(fixed.length>6000&&moving.length>10);
A.freezeFixedParkDetails(fallback);
for(const [o,world] of fixed){assert(o.userData.fixedParkDetail&&!o.matrixAutoUpdate&&!o.matrixWorldAutoUpdate);assert(o.matrixWorld.equals(world));}
A.parkSortMotion(1,0,true);A.parkPlasticMotion(0,0,1,1);A.parkWoodMotion(1,0,1,0,1);for(const material of A.plantMaterials)A.parkPlantMotion[material](1,0,1,0,1,1,1,1,true);
fallback.updateMatrixWorld(true);const before=moving.map(o=>o.matrixWorld.clone());
A.parkSortMotion(1,.73,true);A.parkPlasticMotion(.73,.73,1,1);A.parkWoodMotion(1,.73,1,.73,1);for(const material of A.plantMaterials)A.parkPlantMotion[material](1,.73,1,.73,1,1,1,1,true);
fallback.updateMatrixWorld(true);for(const [i,o] of moving.entries()){assert(o.matrixAutoUpdate&&o.matrixWorldAutoUpdate&&!o.userData.fixedParkDetail);assert(!o.matrixWorld.equals(before[i]),o.name+' did not move');}for(const [o,world] of fixed)assert(o.matrixWorld.equals(world));
console.log('PASS '+fixed.length+' immutable park meshes and '+moving.length+' independent animated cargo world matrices after Canvas freeze');
