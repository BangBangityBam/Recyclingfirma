const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export * from './campus-art';
 export * from './campus';
 export {Scene,Group,Box3,Vector3,Matrix4,Raycaster,Quaternion} from 'three';
 export {World} from 'cannon-es';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {buildCampus,districts,Scene,Group,Box3,Vector3,Matrix4,Quaternion,Raycaster,World}=api.exports;
const near=(a,b)=>Math.abs(a-b)<.002;
function world(webgl){
 const scene=new Scene(),groups=Array.from({length:3},()=>new Group()),phys=new World();
 scene.add(...groups);buildCampus(groups,phys,webgl);scene.updateMatrixWorld(true);
 return {scene,groups,phys};
}
function meshes(group){
 const out=[];
 group.traverse(o=>{
  if(!o.isMesh)return;
  if(o.userData.nominalBoxes){
   for(const mat of o.userData.nominalBoxes){const pos=new Vector3(),q=new Quaternion(),scale=new Vector3();mat.decompose(pos,q,scale);out.push({pos,scale,type:'BoxGeometry',quat:q,mesh:o});}
  }else if(o.isInstancedMesh){
   const mat=new Matrix4(),pos=new Vector3(),q=new Quaternion(),scale=new Vector3();
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,mat);mat.decompose(pos,q,scale);
    out.push({pos:pos.clone(),scale:scale.clone(),type:o.geometry.type,quat:q.clone(),mesh:o});
   }
  }else out.push({pos:o.position.clone(),scale:o.scale.clone(),type:o.geometry.type,mesh:o});
 });
 return out;
}
let result=world(true);
// Decorative flagpoles were replaced by grounded utility pipe risers.
for(let area=0;area<3;area++){
 const {s}=districts[area],cols=[],ducts=[];
 result.groups[area].traverse(o=>{if(o.name==='Fallrohr · '+s.code)cols.push(o);if(o.name==='Abluftleitung · '+s.code)ducts.push(o);});
 assert.equal(cols.length,8);assert.equal(ducts.length,4);
 for(const p of cols){const b=new Box3().setFromObject(p,true);assert(near(b.min.y,0));assert(b.max.y>12);}
 for(const p of ducts){const b=new Box3().setFromObject(p,true);assert(b.min.y>12);}
}
// Check the actual finished geometry at x offsets where the old rectangular
// fillers did not reach underneath either slope. Ray comes from outside
// front or rear and must intersect the new face.
for(let id of [1,2]){
 const a=districts[1].islands[id],cx=a.x+a.w/2,cz=a.z+a.d/2;
 const gable=result.scene.getObjectByName('B'+(id+1)+' · Giebel');assert(gable);
 for(const dx of [-5.5,-4.6,0,4.6,5.5])for(const side of [-1,1]){
  const ray=new Raycaster(new Vector3(cx+dx,8.65,cz+side*8),new Vector3(0,0,-side),0,16);
  const hit=ray.intersectObject(gable,false);
  assert(hit.length,'roof gable gap '+[id,dx,side]);
  assert(near(Math.abs(hit[0].point.z-cz),5.09));
 }
}
// Every visible industrial service bridge support must also exist in fallback.
// In particular the right endpoint lands on the lower 5.1 m C hall.
for(const webgl of [true,false]){
 const r=webgl?result:world(false);
 const {s}=districts[2],{x,z,w,d}=s.lot;const midX=x+w*.5,midZ=z+d*.30,span=w*.4-13;
 const m=meshes(r.groups[2]);
 for(const side of [-1,1]){
  const p=m.find(p=>p.type==='BoxGeometry'&&near(p.pos.x,midX+side*(span/2-.22))&&near(p.pos.y,5.77)&&near(p.pos.z,midZ)&&near(p.scale.x,.68)&&near(p.scale.y,3));
  assert(p,'bridge support missing '+webgl+' '+side);
  const b=p.pos.y-p.scale.y/2,top=p.pos.y+p.scale.y/2;
  assert(b<=5.1&&top>=7-.53,'support spans roof to bridge');
 }
}
// Stockyard crates contact the foundation and neighboring stacked crates.
for(const area of [1,2]){
 const a=districts[area].islands[3],X=a.x+7,Z=a.z+5;
 const m=meshes(result.groups[area]);
 const stack=m.filter(p=>near(p.pos.x,X)&&near(p.pos.z,Z)&&near(p.scale.x,2.47)&&near(p.scale.y,1.19)).sort((a,b)=>a.pos.y-b.pos.y);
 assert(stack.length>=2);
 assert(near(stack[0].pos.y-stack[0].scale.y/2,2.56));
 for(let k=1;k<stack.length;k++)assert(near(stack[k].pos.y-stack[k].scale.y/2,stack[k-1].pos.y+stack[k-1].scale.y/2));
}
const a=districts[0].islands[3],X=a.x+7,Z=a.z+5;
function actualStockyard(result){
 const root=result.groups[0].getObjectByName('A4 · Schrottlager · Mischschrott');assert(root);
 const sphere=root.userData.staticDetailSphere;assert(sphere&&root.userData.staticDetailDistance>=80);
 const bins=new Map(),pieces=[],pipeBounds=[];let triangles=0,scrap=0,gpuMeshes=0;
 result.groups[0].traverse(o=>{if(o.name==='Fallrohr · A')pipeBounds.push(new Box3().setFromObject(o,true));});
 root.traverse(o=>{
  if(!o.isMesh||!o.userData.stockyardPieces)return;
  const definitions=o.userData.stockyardPieces,vertices=o.geometry.getAttribute('position');
  assert.equal(definitions.length,o.isInstancedMesh?o.count:1);
  if(o.isInstancedMesh)gpuMeshes++;
  triangles+=(o.geometry.index.count/3)*definitions.length;
  definitions.forEach((def,i)=>{
   const matrix=new Matrix4();if(o.isInstancedMesh){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld);}else matrix.copy(o.matrixWorld);
   const box=new Box3();for(let k=0;k<vertices.count;k++)box.expandByPoint(new Vector3().fromBufferAttribute(vertices,k).applyMatrix4(matrix));
   assert(box.min.x>X-7&&box.max.x<X+7&&box.min.z>Z-5&&box.max.z<Z+5,'stockyard piece escaped solid island');
   assert(pipeBounds.every(pipe=>!box.intersectsBox(pipe)),'stockyard scrap intersects actual riser');
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])assert(sphere.containsPoint(new Vector3(x,y,z)),'whole-heap culling sphere clips geometry');
   if(def.kind>=3)scrap++;
   const row={...def,box};pieces.push(row);if(!bins.has(def.bin))bins.set(def.bin,[]);bins.get(def.bin).push(row);
  });
 });
 assert.equal(pieces.length,146,'decorative scrap count retained');
 assert(bins.size>=50&&bins.size<54,'clear slots around actual pipes');assert.equal(scrap,18,'actual six recognizable material types on heap');
 assert.equal(new Set(pieces.filter(p=>p.kind>=3).map(p=>p.kind)).size,6);
 assert(triangles<12500,'bounded stockyard detail budget '+triangles);
 if(gpuMeshes)assert(gpuMeshes<=9,'stockyard uses one draw call per geometry');
 for(const stack of bins.values()){
  stack.sort((a,b)=>a.layer-b.layer);let top=2.56;
  for(const p of stack){assert(near(p.box.min.y,top),'floating stockyard chunk');top=p.box.max.y;}
 }
 for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){
  const p=pieces[i],q=pieces[j];if(p.bin===q.bin)continue;
  assert(!p.box.intersectsBox(q.box),'stockyard pieces overlap neighboring columns');
 }
 return {triangles,pieces:pieces.map(p=>[p.kind,p.bin,p.layer,...p.box.min.toArray(),...p.box.max.toArray()]).sort((p,q)=>p[1]-q[1]||p[2]-q[2])};
}
const fallback=world(false);
for(const view of [result,fallback]){
 for(const [area,idx] of [[0,0],[0,1],[1,0],[2,0]]){
  const a=districts[area].islands[idx],x=a.x+7,z=a.z+5,f=area===1?-1:1;
  const p=meshes(view.groups[area]),at=(x,y,z,w,h,d)=>p.find(o=>near(o.pos.x,x)&&near(o.pos.y,y)&&near(o.pos.z,z)&&near(o.scale.x,w)&&near(o.scale.y,h)&&near(o.scale.z,d));
  const roof=at(x,6.56,z,14.58,.21,10.53),plinth=at(x,6.99,z+f*1.2,6,.77,2);
  assert(roof&&plinth,'factory roof advertisement support exists in both renderers');assert(plinth.pos.y-plinth.scale.y/2<=roof.pos.y+roof.scale.y/2);
  for(const side of [-1,1]){
   const riser=at(x+side*5.39,7.4,z-f*2.9,1.42,2,1.48);assert(riser,'chimney plinth missing');assert(riser.pos.y-riser.scale.y/2<=roof.pos.y+roof.scale.y/2);
  }
  if(area===0&&idx===0){
   const blue=[at(x-1.5,8.135,z+1.2,2.88,1.52,1.8),at(x+1.5,8.135,z+1.2,2.88,1.52,1.8),at(x,9.655,z+1.2,2.88,1.52,1.8)];
   assert(blue.every(Boolean));assert(near(blue[0].pos.y-blue[0].scale.y/2,plinth.pos.y+plinth.scale.y/2));assert(near(blue[2].pos.y-blue[2].scale.y/2,blue[0].pos.y+blue[0].scale.y/2));
  }
 }
 const a=districts[0].islands[2],x=a.x+7,z=a.z+5,p=meshes(view.groups[0]);
 const containers=p.filter(o=>near(o.scale.x,4.14)&&near(o.scale.y,2.64)&&near(o.scale.z,9.6)&&near(o.pos.z,z)&&Math.abs(o.pos.x-x)<5);
 assert(containers.length>=3);
 for(const x0 of [x-4.26,x,x+4.26]){
  let top=3.95;for(const item of containers.filter(o=>near(o.pos.x,x0)).sort((a,b)=>a.pos.y-b.pos.y)){assert(near(item.pos.y-item.scale.y/2,top),'floating rooftop container');top=item.pos.y+item.scale.y/2;}
 }
 for(let id of [1,2]){
  const a=districts[1].islands[id],cx=a.x+7,cz=a.z+5,gable=view.scene.getObjectByName('B'+(id+1)+' · Giebel');assert(gable);
  for(const dx of [-5.5,-4.6,0,4.6,5.5])for(const side of [-1,1]){
   const ray=new Raycaster(new Vector3(cx+dx,8.65,cz+side*8),new Vector3(0,0,-side),0,16);
   assert(ray.intersectObject(gable,false).length,'fallback gable must close actual roof');
  }
 }
}
const web=actualStockyard(result),canvas=actualStockyard(fallback);
assert.equal(web.triangles,canvas.triangles);
for(let i=0;i<web.pieces.length;i++)for(let j=0;j<web.pieces[i].length;j++)assert(Math.abs(web.pieces[i][j]-canvas.pieces[i][j])<.0001,'renderer geometry differs');
console.log('PASS: grounded roof product displays, chimney bases, containers and both B gables in both renderers; C bridge supports, no crate gaps; 146 supported stockyard pieces, 18 recognizable scrap models, no overlaps, '+web.triangles+' triangles, identical Canvas/WebGL geometry');
// The fallback's old generic shutter boxes were not marked essential and
// were silently omitted. All five legacy warehouses now show actual bay
// panels, with both faces inside the already-existing solid hull.
let doors=0,frames=0,segments=0;
for(const [area,id] of [[0,2],[1,1],[1,2],[2,1],[2,2]]){
 const a=districts[area].islands[id],inLot=o=>{const v=o.getWorldPosition(new Vector3());return v.x>=a.x-.001&&v.x<=a.x+a.w+.001&&v.z>=a.z-.001&&v.z<=a.z+a.d+.001;};
 const all=[];fallback.groups[area].traverse(o=>{if(o.isMesh&&o.visible&&o.name.startsWith('Hallenfront ·')&&inLot(o))all.push(o);});
 const named=n=>all.filter(o=>o.name==='Hallenfront · '+n);
 assert.equal(named('Rolltor').length,12);assert.equal(named('feste Torzarge').length,12);assert.equal(named('Grundsegment').length,10);doors+=6;frames+=6;segments+=10;
 for(const o of all){const b=new Box3().setFromObject(o,true);assert(b.min.x>=a.x-.002&&b.max.x<=a.x+a.w+.002&&b.min.z>=a.z-.002&&b.max.z<=a.z+a.d+.002,o.name+' detail protrudes beyond collision footprint');}
 const body=(r)=>r.phys.bodies.find(b=>near(b.position.x,a.x+a.w/2)&&near(b.position.z,a.z+a.d/2)&&b.position.y>0);
 const A=body(result),B=body(fallback);assert(A&&B);assert.deepEqual(A.position.toArray(),B.position.toArray());assert.deepEqual(A.shapes[0].halfExtents.toArray(),B.shapes[0].halfExtents.toArray());
}
console.log('PASS fallback legacy facades: '+doors+' actual doors, '+frames+' frames and '+segments+' wall segments inside unchanged five Cannon warehouse bodies');

let grouped=0;for(const area of fallback.groups){area.traverse(g=>{if(!g.userData.staticCampusFacade)return;grouped++;assert(g.children.length>60);const sphere=g.userData.staticDetailSphere.clone().applyMatrix4(g.matrixWorld);for(const o of g.children){const b=new Box3().setFromObject(o,true);for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])assert(sphere.containsPoint(new Vector3(x,y,z))||sphere.center.distanceTo(new Vector3(x,y,z))<sphere.radius+1e-4,'warehouse group frustum sphere clips geometry');}assert(g.userData.staticDetailDistance>=85);});}assert.equal(grouped,5);console.log('PASS five complete conservative warehouse culling groups, no member can be clipped from its group bounds');
