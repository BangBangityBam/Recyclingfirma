global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild');
const m={exports:{}};new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './park-terminal-art';export * from './empire-campus';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(m,require);
const A=m.exports,T=A.T;
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
const labels=new Map();const sign=(p,label,x,y,z,w,h)=>{if(p.name.startsWith('Bedienterminal')){labels.set(p.name,{label,x,y,z,w,h});}};
const panels=[A.PARK_OFFICE,A.PARK_RESEARCH,A.PARK_STOCKROOM,A.PARK_RECEIPT,A.PARK_STORAGE,A.PARK_SORT,A.PARK_PLASTIC,A.PARK_WRECK,A.PARK_WOOD,...Object.values(A.PARK_PLANTS).map(p=>p.panel),A.PARK_WORKSHOP,A.PARK_SERVICE_PANEL,A.PARK_FLEET_PANEL];
const familyCount={office:2,freight:3,workshop:3,processing:10};
for(const webgl of [true,false]){
 labels.clear();const root=new T.Group(),solid=(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)});
 A.buildEmpireCampus(root,box,solid,sign,webgl);
 const groups=root.children.filter(g=>g.name.startsWith('Bedienterminal'));assert.equal(groups.length,panels.length);assert.equal(labels.size,panels.length);
 const counts={};
 for(const g of groups){
  const p=panels.find(p=>p.x===g.position.x&&p.z===g.position.z);assert(p,g.name);counts[g.userData.terminalFamily]=(counts[g.userData.terminalFamily]||0)+1;
  const b=new T.Box3().setFromObject(g,true);assert(b.min.y>=-.0001&&b.max.y<=p.h+.001,g.name+' height');assert(b.min.x>=p.x-p.w/2-.001&&b.max.x<=p.x+p.w/2+.001,g.name+' width');assert(b.min.z>=p.z-p.d/2-.001&&b.max.z<=p.z+p.d/2+.001,g.name+' depth');
  const face=g.children.find(m=>m.name.startsWith('Funktionskennzeichen'));assert(face?.isMesh);assert.equal(face.position.z,.249);assert.deepEqual(face.scale.toArray(),[.40,.71,1]);assert.equal(face.geometry.parameters.width,1);assert.equal(face.geometry.parameters.height,1);assert.equal(labels.get(g.name).z,.201);assert.equal(labels.get(g.name).y,1.44);
 }
 assert.deepEqual(counts,familyCount);
}
const draws=[];global.document={createElement:()=>({getContext:()=>({set fillStyle(v){this.color=v;},fillRect(...r){draws.push([this.color,...r]);},save(){},restore(){},translate(){},rotate(){},beginPath(){draws.push(['begin']);},arc(...a){draws.push(['arc',...a]);},fill(){draws.push(['fill',this.color]);},moveTo(...a){draws.push(['move',...a]);},lineTo(...a){draws.push(['line',...a]);},quadraticCurveTo(...a){draws.push(['curve',...a]);},closePath(){},stroke(){draws.push(['stroke']);}})})};
const graphics=new Set();
for(const label of ['AUFTRÄGE','WARENANNAHME','FUHRPARK','SORTIERZENTRUM','GLASRECYCLING','KUNSTSTOFF','AUTOVERWERTUNG','HOLZVERWERTUNG','ELEKTROSCHROTT / BATTERIEN','BAUSCHUTTRECYCLING','REIFEN / GUMMI','SONDERMÜLL / GEFAHRSTOFFE','BIOMÜLL / KOMPOST / BIOGAS']){
 const root=new T.Group();draws.length=0;const g=A.parkTerminalArt(root,box,sign,A.PARK_OFFICE,label);const face=g.children.find(m=>m.name.startsWith('Funktionskennzeichen'));assert(face.material.map?.isCanvasTexture&&face.userData.display);assert.equal(face.userData.display.width,160);assert(draws.length>=14);graphics.add(JSON.stringify(draws));
}
assert.equal(graphics.size,13);
console.log('PASS 18 actual control cabinets, original interaction/nameplate anchors and collision envelope, 13 distinct static pictograms readable in both render paths');
