const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}};
const source=esbuild.buildSync({stdin:{contents:`
 export * from './street-finish';export * from './tree-art';export * from './landscape';
 export * from './customer-world';export * from './empire-campus';export * from './campus-art';export * from './road-art';
 export * as T from 'three';export {World} from 'cannon-es';
`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({},{get:(_,p)=>p==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',source)(api,require);const A=api.exports,{T,World}=A;
const cube=new T.BoxGeometry(1,1,1),box=(parent,x,y,z,w,h,d,color)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color}));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;};
const main={x:0,z:0,w:100,d:12},branch={x:43,z:-40,w:12,d:40},gap=A.streetGaps(main,[main,branch]),marks=A.streetPaint(main,gap);
assert.equal(gap.negative.length,1);assert.equal(gap.positive.length,0);
assert(marks.some(m=>m.z>10&&m.x<43&&m.x+m.w>55),'opposite lane edge must be intact');
assert(!marks.some(m=>m.z<7&&m.x<55&&m.x+m.w>43),'no stripe crosses the turn');
const tuple=b=>[b.min.x,b.max.x,b.min.z,b.max.z];
const overlap=(a,b)=>Math.min(a[1],b[1])-Math.max(a[0],b[0])>1e-5&&Math.min(a[3],b[3])-Math.max(a[2],b[2])>1e-5;
// Reproduce the old green strip across the Anlieferhof feeder. No part
// of any surviving decoration can occupy any existing pavement footprint.
const old=[{x:10.3,z:-3.285,w:13.8,d:5.45},{x:24.05,z:11.065,w:23.9,d:5.35}];
const parts=old.flatMap(r=>A.clipVerge(r));assert(parts.length>0);
const bounds=r=>[r.x,r.x+r.w,r.z,r.z+r.d];
for(const p of parts)for(const road of A.LEGACY_PAVEMENT)assert(!overlap(bounds(p),bounds(road)),'verge paints across driveway');
assert(!parts.some(p=>p.x<=18&&p.x+p.w>=18&&p.z<=-1&&p.z+p.d>=-1),'A entrance still green');
let treesCompared;
for(const webgl of [true,false]){
 const scene=new T.Scene(),customer=new T.Group(),park=new T.Group(),groups=[new T.Group(),new T.Group(),new T.Group()];
 scene.add(customer,park,...groups);const land=A.landscape(scene,webgl);
 A.buildCustomerWorld(customer,box,undefined,webgl);A.buildEmpireCampus(park,box,(...args)=>({mesh:box(park,...args)}),()=>{},webgl);
 const w=new World();A.buildCampus(groups,w,webgl);
 const floors=[box(groups[0],17.35,-.2,6.59,14.07,.4,9.08,0),box(groups[1],36,-.2,6.6,24.25,.4,8.82,0),box(groups[2],60.55,-.2,7.66,25.13,.4,10.98,0)];
 A.roadArt(floors,[],groups,webgl);scene.updateMatrixWorld(true);
 const ground=new T.Box3().setFromObject(land);
 for(const [x,z] of [[-150,-200],[240,-460],[730,-230],[310,-120],[400,-65],[1370,200],[1320,265],[1440,300]])assert(ground.containsPoint(new T.Vector3(x,A.TERRAIN.top-.05,z)),'terrain at '+[x,z]);
 // Actual mark mesh triangles; compare all rectangular marks visually,
 // not just the generated plan. Every one lies above its own road.
 let rects=[],shoulderRects=[],terrainRects=[],spines=0,roadMeshes=0,shoulders=0,trees=[];
 scene.traverse(o=>{
  if(o.isMesh&&o.userData.terrain){const b=new T.Box3().setFromObject(o);terrainRects.push(tuple(b));}
  if(o.userData.spinePaint){spines++;assert(o.userData.groundPaint.length>=3);}
  if(o.userData.roadPaint){
   roadMeshes++;assert(o.material.polygonOffset&&o.material.polygonOffsetFactor<0);
   const p=o.geometry.attributes.position;assert.equal(p.count%4,0);
   for(let i=0;i<p.count;i+=4){const b=new T.Box3();for(let j=0;j<4;j++)b.expandByPoint(new T.Vector3().fromBufferAttribute(p,i+j).applyMatrix4(o.matrixWorld));assert(b.max.y<.01&&b.min.y>0);rects.push(tuple(b));}
   if(!webgl)assert.equal(o.userData.groundPaint.length,p.count/4);
  }
  if(o.userData.streetShoulder){shoulders++;const b=new T.Box3().setFromObject(o);assert(b.max.y<0&&b.min.y>=A.TERRAIN.top-.001);const v=o.geometry.attributes.position;for(let i=0;i<v.count;i+=4){const q=new T.Box3();for(let j=0;j<4;j++)q.expandByPoint(new T.Vector3().fromBufferAttribute(v,i+j));shoulderRects.push(tuple(q));}const n=o.geometry.attributes.normal;for(let j=0;j<n.count;j++)assert(n.getY(j)>0,'slope must face the sky');}
  if(o.userData.treePositions){
   const b=new T.Box3().setFromObject(o);assert(Math.abs(b.min.y-A.TERRAIN.top)<1e-5,'trunk must rest on terrain');
   for(const t of o.userData.treePositions){assert(A.safeVergeTree(t.x,t.z,t.radius));if(t.x>=221)for(const dx of [-t.radius,0,t.radius])for(const dz of [-t.radius,0,t.radius])assert.equal(A.outsideSpace(t.x+dx,t.z+dz,0),false);trees.push(t);}
  }
 });
 assert(roadMeshes>35&&shoulders>10&&trees.length>30);
 assert.equal(spines,webgl?0:3);
 for(let i=0;i<terrainRects.length;i++)for(let j=0;j<i;j++)assert(!overlap(terrainRects[i],terrainRects[j]),'overlapping terrain tiles');
 assert(webgl?terrainRects.length===1:terrainRects.length>100);
 for(let i=0;i<rects.length;i++)for(let j=0;j<i;j++)assert(!overlap(rects[i],rects[j]),'two road paint surfaces overlap');
 for(let i=0;i<trees.length;i++)for(let j=0;j<i;j++)assert(Math.hypot(trees[i].x-trees[j].x,trees[i].z-trees[j].z)>=trees[i].radius+trees[j].radius-.01,'overlapping trees');
 for(let i=0;i<shoulderRects.length;i++)for(let j=0;j<i;j++)assert(!overlap(shoulderRects[i],shoulderRects[j]),"crossed shoulder slopes");
 if(webgl)treesCompared=trees;else assert.deepEqual(trees,treesCompared);
 console.log(webgl?'WebGL':'Canvas',roadMeshes,'paint batches',rects.length,'nonoverlapping markings',shoulders,'graded shoulder meshes',trees.length,'grounded trees');
}
