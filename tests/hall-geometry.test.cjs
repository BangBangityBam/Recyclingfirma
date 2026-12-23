const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export * from './hall-art';export * from './hall';export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:(_t,key)=>key==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {T,HALL,CHUTE,hallFloor,hallFloorPlan,hallWindows,hallVentilation,hallCeilingRibs}=api.exports;
const cube=new T.BoxGeometry(),materials=new Map(),box=(p,x,y,z,w,h,d,c)=>{if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));const m=new T.Mesh(cube,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;};
const plan=hallFloorPlan();assert(plan.length<70&&plan.length>30);assert.equal(plan[0].paint,'#b2b3ad');
for(const webgl of [false,true]){
 const scene=new T.Scene(),floor=hallFloor(scene,webgl),windows=hallWindows(scene,box,webgl,6.85,4.25,9.45);
 const duct=hallVentilation(scene,box,webgl),ribs=hallCeilingRibs(scene,box,webgl);scene.updateMatrixWorld(true);
 assert.equal(floor.position.y,.001);if(!webgl)assert.equal(floor.userData.groundPaint.length,plan.length);
 let glass=0;windows.traverse(o=>{if(o.name==='Hallenglas · durchsichtig'){glass++;assert(o.material.transparent&&o.material.opacity<.2&&!o.material.depthWrite);}});
 assert.equal(glass,webgl?23:0);
 const ray=(p,d)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,2).intersectObject(windows,true);
 for(const side of [-1,1]){
  for(const x of [-29,-22,-15,-8,-1,6]){
   const z=side*(Math.abs(HALL.minZ)-.8),hits=ray([x+.55,4.5,z],[0,0,side]);assert(hits.every(h=>h.object.material.transparent),'opaque window at '+x+' '+side);
   assert(ray([x+.55,1.0,z],[0,0,side]).some(h=>!h.object.material.transparent),'wall has hole at ground');
  }
 }
 for(const z of [-20,-12,-4,4,12,20])assert(ray([HALL.minX+.8,4.5,z+.55],[-1,0,0]).every(h=>h.object.material.transparent));
 for(const z of [-20,-12,-4,12.5,20])assert(ray([HALL.maxX-.8,4.5,z+.55],[1,0,0]).every(h=>h.object.material.transparent));
 const bb=new T.Box3().setFromObject(duct,true);assert(bb.min.y>5.20&&bb.max.y<=7.27);
 const meshCount=duct.children.filter(o=>o.isMesh).length;if(webgl){
  // The actual game shares box geometry/material, unlike this mock.
  assert(duct.children.some(o=>o.isInstancedMesh));assert(meshCount<24);
 }
 const opening=new T.Box3(new T.Vector3(CHUTE.x-1.88,5.4,CHUTE.z-1.62),new T.Vector3(CHUTE.x+1.88,7.25,CHUTE.z+1.62));
 // Check actual individually generated fallback pipes and ribs.
 if(!webgl)for(const root of [duct,ribs])root.traverse(o=>{if(o.isMesh)assert(!new T.Box3().setFromObject(o,true).intersectsBox(opening),'duct/rib intrudes into shaft');});
 console.log('Hall',webgl?'WebGL geometry':'Canvas geometry',glass,'clear glass panes;',meshCount,'duct meshes/instance batches');
}
console.log('PASS: same single concrete slab, real open window rays on all four walls, clear roof shaft, protected player headroom and transparent panes');
