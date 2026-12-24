const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export * from './hall-art';export * from './hall';export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:(_t,key)=>key==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {T,HALL,CHUTE,hallFloor,hallFloorPlan,hallWindows,hallVentilation,hallCeilingRibs,fitHall}=api.exports;
const cube=new T.BoxGeometry(),materials=new Map(),box=(p,x,y,z,w,h,d,c)=>{if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));const m=new T.Mesh(cube,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;};
const plan=hallFloorPlan();assert(plan.length<110&&plan.length>85);assert.equal(plan.filter(m=>/^#[0-9a-f]{8}$/.test(m.paint)).length,35);assert.equal(plan[0].paint,'#b2b3ad');
for(const webgl of [false,true]){
 const scene=new T.Scene(),floor=hallFloor(scene,webgl),windows=hallWindows(scene,box,webgl,6.85,4.25,9.45);
 const duct=hallVentilation(scene,box,webgl),ribs=hallCeilingRibs(scene,box,webgl),structure=fitHall(scene,webgl);scene.updateMatrixWorld(true);
 if(!webgl)for(const fixed of [floor,windows,duct,ribs,structure])fixed.traverse(o=>{assert.equal(o.matrixAutoUpdate,false);assert.equal(o.matrixWorldAutoUpdate,false);});
 assert.equal(floor.position.y,.001);if(!webgl)assert.equal(floor.userData.groundPaint.length,plan.length);
 // Render actual supported two-sided signs in both backends, plus real
 // upper/lower roof chords. No extra physics or body positions were added.
 const members=[],panels=structure.children.filter(m=>m.name.startsWith('Fester Wegweiser'));
 for(const m of structure.children.filter(m=>m.name.startsWith('Hallenstahl'))){
  if(m.isInstancedMesh){for(let i=0;i<m.count;i++){const matrix=new T.Matrix4();m.getMatrixAt(i,matrix);const pos=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3();matrix.decompose(pos,q,scale);members.push({pos,scale,matrix});}}
  else members.push({pos:m.position,scale:m.scale,matrix:m.matrix});
 }
 assert(members.length>145);assert.equal(panels.length,4);
 for(const panel of panels){
  assert(panel.material.map);assert.equal(panel.geometry.parameters.width,1);assert.equal(panel.geometry.parameters.height,1);assert(Math.abs(panel.scale.x-3.14)<.001&&Math.abs(panel.scale.y-.88)<.001);if(!webgl)assert(panel.userData.display,'Canvas physical sign has no readable texture');
  const z=panel.position.z-(Math.abs(panel.rotation.y)<.1?.09:-.09);
  for(const dx of [-1.18,1.18]){
   const rod=members.find(m=>Math.abs(m.pos.x-panel.position.x-dx)<.001&&Math.abs(m.pos.z-z)<.001&&Math.abs(m.scale.x-.052)<.001);
   assert(rod,'physical sign has no hanging rod');assert(Math.abs(rod.pos.y-rod.scale.y/2-4.405)<.001);assert(Math.abs(rod.pos.y+rod.scale.y/2-(HALL.height-.06))<.001);
   const plate=members.find(m=>Math.abs(m.pos.x-rod.pos.x)<.001&&Math.abs(m.pos.z-rod.pos.z)<.001&&Math.abs(m.scale.y-.06)<.001);
   assert(plate&&Math.abs(plate.pos.y+plate.scale.y/2-HALL.height)<.001);
  }
 }
 for(let z=-20;z<=20;z+=8){
  const bottom=members.filter(m=>Math.abs(m.pos.z-z)<.001&&Math.abs(m.pos.y-6.18)<.001);
  assert(bottom.length,'lower truss chords missing');
  for(const m of bottom)assert(m.pos.x-m.scale.x/2>=HALL.minX+.159&&m.pos.x+m.scale.x/2<=HALL.maxX-.159);
 }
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
 for(const m of members){const bb=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)).applyMatrix4(m.matrix);assert(!bb.intersectsBox(opening),'structural member intrudes into chute');}
 console.log('Hall',webgl?'WebGL geometry':'Canvas geometry',glass,'clear glass panes;',meshCount,'duct meshes/instance batches');
}
console.log('PASS: same single concrete slab, real open window rays on all four walls, clear roof shaft, protected player headroom, transparent panes, supported two-sided signs and complete roof trusses');
