global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild');
const src=esbuild.buildSync({stdin:{contents:`export * from './empire-campus';export * from './park-plants';export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;const mod={exports:{}};new Function('module','require',src)(mod,require);const A=mod.exports,{T}=A;
const root=new T.Group(),cube=new T.BoxGeometry(1,1,1),box=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;};
A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},true);
function overlap(a,b){return Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)>.006&&Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y)>.006&&Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)>.006;}
let checks=0;
for(let k=0;k<=40;k++){
 const t=k/40;A.parkSortMotion(1,t,true);A.parkPlasticMotion(t,t,1,1);A.parkWoodMotion(1,t,1,t,1);
 for(const m of A.plantMaterials)A.parkPlantMotion[m](1,t,1,t,1,1,1,1,true);
 root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.name.startsWith('Bewegte Fracht'))return;const cargo=new T.Box3().setFromObject(o);for(const m of o.parent.children){
  if(!m.name.startsWith('Portalstütze')&&!m.name.startsWith('Bewegter Presskopf')&&!m.name.startsWith('Trichterseite')&&!m.name.startsWith('Kenney '))continue;
  assert(!overlap(cargo,new T.Box3().setFromObject(m)),o.name+' intersects '+m.name+' at '+t+' '+JSON.stringify([cargo.min.toArray(),cargo.max.toArray()]));checks++;
 }});
}
console.log('PASS '+checks+' moving cargo / press-head / gantry / hopper / fixed attachment intersections checked across active processing');
