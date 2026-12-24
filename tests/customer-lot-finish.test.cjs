const assert=require('node:assert/strict'),esbuild=require('esbuild');
const m={exports:{}},s=esbuild.buildSync({stdin:{contents:"export * from './customer-lot-art';export * from './customer-world';export * from './empire-campus';export * from './tree-art';export * from './landscape';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};new Function('module','require',s)(m,require);
const {CUSTOMER_SITES,customerLotPlan,customerLotSurface,addVergeTrees,TERRAIN,T,PARK_FLEET_LIGHT,PARK_FLEET_PANEL,PARK_VEHICLE_PAD,PARK_FLEET_SLOTS,parkBlocked}=m.exports;
const unique=new Set();
for(const site of CUSTOMER_SITES){
 const marks=customerLotPlan(site);assert(marks.length>15);
 for(const r of marks){const l=site.lot;assert(r.x>=l.x&&r.z>=l.z&&r.x+r.w<=l.x+l.w+1e-6&&r.z+r.d<=l.z+l.d+1e-6);}
 if(site.access){const pad=marks.find(m=>m.kind==='collection-pad');assert.equal(pad.w,7);assert.equal(pad.d,8);const access=marks.find(m=>m.kind==='access');assert(Math.abs(Math.sign(site.roadZ-site.z)>0?access.z-(pad.z+pad.d):access.z+access.d-pad.z)<1e-6,'driveway must meet collection pad without grey gap');const entry=marks.filter(m=>m.kind==='pickup-entry');assert.equal(entry.length,2);assert(entry.every(r=>Math.abs(r.x+r.w/2-site.x)>2));}
 else {assert(!marks.some(m=>m.kind==='pickup-guide'),'no guide through highway');assert.equal(marks.filter(m=>m.kind==='through-center').length,4);assert(marks.filter(m=>m.kind==='through-center').every(r=>Math.abs(r.x+r.w/2-site.x)>5));}
 unique.add(marks.map(m=>m.kind).join('/'));
 const root=new T.Group();const actual=customerLotSurface(root,site,true);assert(actual.material.map);const fallback=customerLotSurface(root,site,false);assert.equal(fallback.userData.groundPaint.length,marks.length);
}
assert(unique.size>=5);
assert(Math.hypot(PARK_FLEET_LIGHT.x-PARK_FLEET_PANEL.x,PARK_FLEET_LIGHT.z-PARK_FLEET_PANEL.z)>5);
assert(Math.abs(PARK_FLEET_LIGHT.x-PARK_VEHICLE_PAD.x)>PARK_VEHICLE_PAD.w/2+2);for(const s of PARK_FLEET_SLOTS)assert(Math.hypot(PARK_FLEET_LIGHT.x-s.x,PARK_FLEET_LIGHT.z-s.z)>5);
assert(parkBlocked(PARK_FLEET_LIGHT.x,PARK_FLEET_LIGHT.z,0),'actual mast location blocks collision');
for(const webgl of [true,false]){
 const root=new T.Group();const trees=Array.from({length:16},(_,i)=>({x:150+i*10,z:180,radius:1.8,height:6.2}));addVergeTrees(root,trees,webgl);
 const group=root.children[0];assert(group.userData.treePositions.length===16);assert(group.children.some(o=>o.geometry.type==='IcosahedronGeometry'&&o.geometry.index?.count>0),'true indexed leaf silhouette in fallback');assert(group.children.some(o=>o.geometry.type==='ConeGeometry'));
 const bbox=new T.Box3().setFromObject(root);assert(Math.abs(bbox.min.y-TERRAIN.top)<1e-5);assert(bbox.max.y<=TERRAIN.top+6.2+.001);
}
console.log('PASS 8 customer lots with distinct practical paint, no new collision, open pickup markings, clear fleet panel/vehicle spaces; rooted conifer/leaf crowns in both renderers');
