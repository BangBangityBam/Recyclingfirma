global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild');
const src=esbuild.buildSync({stdin:{contents:`export * from './empire-campus';export * from './park-detail';export * from './park-plants';export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const mod={exports:{}};new Function('module','require',src)(mod,require);const A=mod.exports,{T}=A;
const cube=new T.BoxGeometry(1,1,1),unit=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5));
const box=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;};
function overlap(a,b){return Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x)>.006&&Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y)>.006&&Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z)>.006;}
function pieces(g){const out=[];for(const m of g.children){
 if(m.isInstancedMesh){const mat=new T.Matrix4();for(let i=0;i<m.count;i++){m.getMatrixAt(i,mat);out.push(unit.clone().applyMatrix4(mat).applyMatrix4(g.matrixWorld));}}
 else if(m.userData.nominalBoxes)for(const mat of m.userData.nominalBoxes)out.push(unit.clone().applyMatrix4(mat).applyMatrix4(g.matrixWorld));
 else if(m.visible)out.push(new T.Box3().setFromObject(m));
 }return out;}
let checks=0,renders=[];
for(const webgl of [true,false]){
 const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},webgl);
 root.updateMatrixWorld(true);
 const entries=[];root.traverse(o=>{if(o.name.startsWith('Anlagendetails')&&o.isGroup){const p=pieces(o);assert(p.length>=50);entries.push([o,p]);}});
 assert.equal(entries.length,21);
 const rollerMeshes=[];root.traverse(o=>{if(o.name==='Stahlrollen · Förderband'||o.name==='Stahlrolle · Förderband')rollerMeshes.push(o);});
 assert.equal(rollerMeshes.length,webgl?19:204);
 for(const r of rollerMeshes){assert(r.geometry.getAttribute('color'));assert(r.geometry.index);assert(r.material.vertexColors);if(!webgl){assert(r.userData.fallbackMaterial);assert(r.userData.stableFaces);assert.equal(r.geometry.attributes.position.count%4,0);}}
 for(let k=0;k<=40;k++){
  const t=k/40;A.parkSortMotion(1,t,true);A.parkPlasticMotion(t,t,1,1);A.parkWoodMotion(1,t,1,t,1);
  for(const m of A.plantMaterials)A.parkPlantMotion[m](1,t,1,t,1,1,1,1,true);
  root.updateMatrixWorld(true);
  for(const [g,parts] of entries)for(const o of g.parent.children){
   if(!o.name.startsWith('Bewegte Fracht')&&!o.name.startsWith('Bewegter Presskopf'))continue;
   if(!o.visible)continue;
   const b=new T.Box3().setFromObject(o);for(const a of parts){assert(!overlap(a,b),g.name+' intersects '+o.name+' at '+t+' '+JSON.stringify([a.min.toArray(),a.max.toArray(),b.min.toArray(),b.max.toArray()]));checks++;}
  }
 }
 renders.push([webgl,entries.length,rollerMeshes.length]);
}
console.log('PASS actual machine trims and steel roller geometry in both rendering paths',JSON.stringify(renders),checks+' individual moving-cargo/press-head comparisons');
