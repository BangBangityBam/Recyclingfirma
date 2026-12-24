const assert=require('node:assert/strict'),esbuild=require('esbuild');const api={exports:{}};
const code=esbuild.buildSync({stdin:{contents:`export * from './paper-line';export * from './roof-feed-art';export * from './industrial-control';export * from './conveyor-build';export * from './machine-motion';export * from './round-motion';export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};new Function('module','require',code)(api,require);
const {T,PaperLine,RoofFeedArt,IndustrialControl,ConveyorBuild,rollerGeometry}=api.exports;
const box=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m;};
const s=new T.Scene();const groups=[new PaperLine(s,new T.Vector3(0,.77,0),box).root,new RoofFeedArt(s,box).root,new IndustrialControl(s,0,0,box,'AUTO',true).root];
const belts=new ConveyorBuild(s,box);belts.add([0,0,0]);belts.add([1,0,0,1]);belts.add([2,0,0,2]);groups.push(...belts.root.children);
s.updateMatrixWorld(true);
let checked=0;
for(const g of groups){
 // Compare only outward-facing axis-aligned surfaces of visible box
 // geometry. Coplanar overlaps (including <2 mm separation) are
 // especially unstable at hall distances in a 16-bit depth buffer.
 const parts=[];g.traverseVisible(m=>{
  if(m.isMesh&&m.geometry.type==='BoxGeometry'&&Math.hypot(m.rotation.x,m.rotation.y,m.rotation.z)<1e-8&&Math.hypot(m.parent.rotation.x,m.parent.rotation.y,m.parent.rotation.z)<1e-8)
   parts.push({m,b:new T.Box3().setFromObject(m,true)});
 });
 for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){
  const {m:a,b:A}=parts[i],{m:b,b:B}=parts[j];
  for(const k of ['x','y','z'])for(const side of ['min','max']){
   const clash=Math.abs(A[side][k]-B[side][k])<.002&&['x','y','z'].filter(x=>x!==k).every(x=>Math.min(A.max[x],B.max[x])-Math.max(A.min[x],B.min[x])>.005);
   assert(!clash,(g.name||'Conveyor module')+': '+(a.name||a.material.color.getHexString())+' / '+(b.name||b.material.color.getHexString())+' '+k+' '+side);checked++;
  }
 }
}
const p=rollerGeometry.getAttribute('position'),n=rollerGeometry.getAttribute('normal');
assert.equal(rollerGeometry.index.count,144,'roller triangles remain at the original 48');
assert.equal(p.count,144);let sides=0,caps=0;for(let i=0;i<p.count;i+=4){
 const v=j=>new T.Vector3().fromBufferAttribute(p,i+j),a=v(0),b=v(1),c=v(2),d=v(3),normal=new T.Vector3().fromBufferAttribute(n,i);
 assert(normal.dot(b.clone().sub(a).cross(c.clone().sub(a)))>0,'roller face winding');
 for(const e of [a,b,c,d]){assert(Math.abs(e.z)<=.500001);assert(Math.hypot(e.x,e.y)<=.500001);}
 if(Math.abs(normal.z)>.999){assert(a.distanceTo(d)<1e-8);caps++;}
 else{assert(c.clone().sub(a).cross(d.clone().sub(a)).dot(normal)>0);assert(normal.dot(new T.Vector3(a.x,a.y,0))>0);sides++;}
}
assert.equal(sides,12);assert.equal(caps,24);
groups[0].traverse(o=>{if(o.name==='Antriebsrolle')assert(o.userData.stableFaces);});
console.log('PASS: legacy hopper, carton press, control panel and straight/branch/buffer conveyors; '+checked+' surface comparisons; stable shared 12-sided roller with unchanged triangle count and contact radius');
