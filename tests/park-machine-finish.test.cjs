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
// Audit actual rendered rectangular faces, not the overlapping nominal
// boxes inside a merged batch. Include the original machine body pieces
// because the trim batch's duplicate-face removal cannot see its siblings.
function boxFaces(mat){
 const b=unit.clone().applyMatrix4(mat),lo=b.min.toArray(),hi=b.max.toArray(),f=[];
 for(let k=0;k<3;k++){const u=(k+1)%3,v=(k+2)%3;for(const side of [-1,1])f.push({k,side,z:side<0?lo[k]:hi[k],u0:lo[u],u1:hi[u],v0:lo[v],v1:hi[v]});}
 return f;
}
function fragmentFaces(m){
 const p=m.geometry.getAttribute('position'),n=m.geometry.getAttribute('normal'),f=[];
 for(let j=0;j<p.count;j+=4){
  const a=new T.Vector3().fromBufferAttribute(n,j).toArray(),k=a.findIndex(x=>Math.abs(x)>.9999);assert(k>=0);
  const u=(k+1)%3,v=(k+2)%3,pts=Array.from({length:4},(_,i)=>new T.Vector3().fromBufferAttribute(p,j+i).applyMatrix4(m.matrixWorld).toArray()),us=pts.map(p=>p[u]),vs=pts.map(p=>p[v]);
  f.push({k,side:a[k],z:pts[0][k],u0:Math.min(...us),u1:Math.max(...us),v0:Math.min(...vs),v1:Math.max(...vs)});
 }
 return f;
}
function nearCoplanar(a,b){return a.k===b.k&&a.side===b.side&&Math.abs(a.z-b.z)<.002&&Math.min(a.u1,b.u1)-Math.max(a.u0,b.u0)>.005&&Math.min(a.v1,b.v1)-Math.max(a.v0,b.v0)>.005;}
function verifyNoFlicker(g){
 const trim=[],body=[];let tests=0;
 for(const m of g.children){
  if(m.isInstancedMesh){const mat=new T.Matrix4();for(let i=0;i<m.count;i++){m.getMatrixAt(i,mat);trim.push(...boxFaces(mat.clone().premultiply(m.matrixWorld)));}}
  else if(m.userData.nominalBoxes)trim.push(...fragmentFaces(m));
 }
 for(const m of g.parent.children){
  if(m===g||!m.visible||!m.isMesh||m.geometry.type!=='BoxGeometry'||m.rotation.x||m.rotation.y||m.rotation.z)continue;
  body.push(...boxFaces(m.matrixWorld));
 }
 for(let i=0;i<trim.length;i++){
  for(let j=i+1;j<trim.length;j++){assert(!nearCoplanar(trim[i],trim[j]),g.name+' near-coplanar trim faces');tests++;}
  for(const b of body){assert(!nearCoplanar(trim[i],b),g.name+' near-coplanar original body / trim faces');tests++;}
 }
 return tests;
}
function verifyRollerFaces(g){
 const p=g.getAttribute('position'),n=g.getAttribute('normal');
 const read=i=>new T.Vector3().fromBufferAttribute(p,i);let caps=0,sides=0;
 for(let i=0;i<p.count;i+=4){
  const a=read(i),b=read(i+1),c=read(i+2),d=read(i+3),normal=new T.Vector3().fromBufferAttribute(n,i),ab=b.clone().sub(a),ac=c.clone().sub(a);
  const cross=ab.clone().cross(ac);assert(cross.lengthSq()>1e-9);assert(normal.dot(cross)>0);
  if(Math.abs(normal.y)>.999){assert(a.distanceTo(d)<1e-8,'end-cap triangle encoding must repeat the first point');caps++;}
  else{assert(c.clone().sub(a).cross(d.clone().sub(a)).lengthSq()>1e-9);assert(normal.dot(new T.Vector3(a.x,0,a.z))>0);sides++;}
  for(const q of [a,b,c,d]){assert(Math.abs(q.y)<=.500001);assert(Math.hypot(q.x,q.z)<=.500001);}
 }
 assert.equal(caps,24);assert.equal(sides,36);
}
let checks=0,renders=[],faceChecks=0;

for(const webgl of [true,false]){
 const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},webgl);
 root.updateMatrixWorld(true);
 const entries=[];root.traverse(o=>{if(o.name.startsWith('Anlagendetails')&&o.isGroup){const p=pieces(o);assert(p.length>=50);entries.push([o,p]);}});
 assert.equal(entries.length,21);if(webgl)for(const [g] of entries)faceChecks+=verifyNoFlicker(g);
 const rollerMeshes=[];root.traverse(o=>{if(o.name==='Stahlrollen · Förderband'||o.name==='Stahlrolle · Förderband')rollerMeshes.push(o);});
 assert.equal(rollerMeshes.length,webgl?21:244);
 verifyRollerFaces(rollerMeshes[0].geometry);for(const r of rollerMeshes){assert(r.geometry.getAttribute('color'));assert(r.geometry.index);assert(r.material.vertexColors);if(!webgl){assert(r.userData.fallbackMaterial);assert(r.userData.stableFaces);assert.equal(r.geometry.attributes.position.count%4,0);}}
 for(let k=0;k<=40;k++){
  const t=k/40;A.parkSortMotion(1,t,true);A.parkPlasticMotion(t,t,1,1);A.parkWoodMotion(1,t,1,t,1);
  for(const m of A.plantMaterials)A.parkPlantMotion[m](1,t,1,t,1,1,1,1,true);
  root.updateMatrixWorld(true);
  for(const [g,parts] of entries)for(const o of g.parent.children){
   if(!o.name.startsWith('Bewegte Fracht')&&!o.name.startsWith('Bewegter Presskopf'))continue;
   if(!o.visible)continue;
   const b=new T.Box3().setFromObject(o,true);for(const a of parts){assert(!overlap(a,b),g.name+' intersects '+o.name+' at '+t+' '+JSON.stringify([a.min.toArray(),a.max.toArray(),b.min.toArray(),b.max.toArray()]));checks++;}
  }
 }
 renders.push([webgl,entries.length,rollerMeshes.length]);
}
console.log('PASS actual machine trims and steel roller geometry in both rendering paths',JSON.stringify(renders),checks+' individual moving-cargo/press-head comparisons; '+faceChecks+' rendered trim/body face-pair checks without near-coplanar overlap; roller quadrilateral/cap winding and envelope valid');
