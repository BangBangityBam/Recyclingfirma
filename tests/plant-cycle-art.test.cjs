global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild');const mod={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * from './park-plants';export * from './plant-cycle-art';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod,require);
const A=mod.exports,T=A.T,box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
for(const webgl of [true,false]){
 const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},webgl);
 for(const [name,m] of [['autoverwertung',A.PARK_WRECK_MACHINE],['holz 0',A.PARK_WOOD_MACHINES[0]],['holz 1',A.PARK_WOOD_MACHINES[1]]]){const g=root.getObjectByName('Betriebsanzeige · '+name),b=new T.Box3().setFromObject(g,true);assert(g&&b.min.x>=m.x-m.w/2&&b.max.x<=m.x+m.w/2&&b.max.z<=m.z+m.d/2&&b.min.z>=m.z-m.d/2&&b.max.y<=m.h+.001);}
 A.parkWreckMotion(1,.4,true);A.parkWoodMotion(1,.4,2,.4,1);for(const name of ['autoverwertung','holz 0','holz 1'])assert(root.getObjectByName('Betriebsanzeige · '+name).userData.running);
 A.parkWreckMotion(1,0,false);A.parkWoodMotion(1,-1,2,-1,1);for(const name of ['autoverwertung','holz 0','holz 1'])assert(!root.getObjectByName('Betriebsanzeige · '+name).userData.running);
 for(const kind of A.plantMaterials){
  const groups=[0,1].map(i=>root.getObjectByName('Betriebsanzeige · '+kind+' '+i));assert(groups.every(Boolean));
  for(const i of [0,1]){const g=groups[i],m=A.PARK_PLANTS[kind].machines[i],b=new T.Box3().setFromObject(g,true);assert(b.min.x>=m.x-m.w/2&&b.max.x<=m.x+m.w/2&&b.min.z>=m.z-m.d/2&&b.max.z<=m.z+m.d/2&&b.max.y<=m.h+.001);assert(b.min.y<=3.375&&b.max.y<=3.5);assert.equal(g.children.filter(o=>o.name.startsWith('Betriebslinse')).length,2);}
  for(const [p,q] of [[-1,-1],[0,-1],[.48,.2],[-1,.9],[-1,-1]]){
   A.parkPlantMotion[kind](3,p,3,q,2,0,0,0,false);
   for(const [i,progress] of [p,q].entries()){const g=groups[i];assert.equal(g.userData.running,progress>=0);for(const m of g.children.filter(o=>o.name.startsWith('Betriebslinse'))){assert.equal(m.material.color.getHex(),progress>=0?A.PLANT_RUNNING:A.PLANT_IDLE);assert.equal(!!m.userData.emissiveFixture,progress>=0);}}
  }
 }
}
console.log('PASS 15 park stage indicators, 120 checked state transitions in both render paths, no new bounds or light objects');
