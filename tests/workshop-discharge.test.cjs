const assert=require('node:assert/strict'),esbuild=require('esbuild');
global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const mod={exports:{}};new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod,require);
const A=mod.exports,T=A.T,geometry=new T.BoxGeometry(1,1,1);
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(geometry,new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
const overlap=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2-1e-6&&Math.abs(a.z-b.z)<(a.d+b.d)/2-1e-6;
let samples=0;
for(const webgl of [false,true]){
 const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},webgl);
 for(const m of A.PARK_MACHINES){
  const spec=A.PARK_OUTPUT_BINS.find(b=>b.recipe===m.recipe),bin=root.getObjectByName('Sammelcontainer · Fertigung '+m.recipe),line=root.getObjectByName('Fertigungslinie '+m.recipe),product=line.children.at(-1),head=line.getObjectByName('Beweglicher Werkzeugeinsatz');
  assert(bin&&head&&product&&spec);assert(A.parkBlocked(spec.x,spec.z,0),'container physical footprint');
  assert(!A.PARK_ROADS.some(r=>overlap(spec,{x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,d:r.d})));assert(![...A.PARK_BUILDINGS,...A.PARK_SERVICE_PROPS,...A.PARK_MACHINES,...A.PARK_PLANT_SOLIDS].some(o=>overlap(o,spec)));
  const walls=bin.children.filter(o=>o.name==='Sammelcontainer · Wand');assert.equal(walls.length,4);
  const stock=bin.children.filter(o=>o.isGroup);assert.equal(stock.length,2);
  const motion=A.parkMotion[m.recipe],roll=line.children.find(o=>o.name==='Stahlrollen · Förderband'||o.name==='Stahlrolle · Förderband');
  const sampleRoll=()=>{if(roll.isInstancedMesh){const t=new T.Matrix4();roll.getMatrixAt(0,t);return t.toArray();}return roll.quaternion.toArray();};
  motion(.18,0,true);const moving=sampleRoll();motion(.40,0,true);const stopped=sampleRoll();assert.notDeepEqual(moving,stopped);
  motion(.58,0,true);assert.deepEqual(sampleRoll(),stopped,'actual park rollers stop with material');motion(.88,0,true);assert.notDeepEqual(sampleRoll(),stopped);
  let initial,finished;
  for(let i=0;i<=100;i++){
   const p=i/100;motion(p,6,true);root.updateMatrixWorld(true);
   const b=new T.Box3().setFromObject(product,true),ram=new T.Box3().setFromObject(head,true);
   if(i===0)initial=b;if(i===100)finished=b;
   assert(!ram.intersectsBox(b),'ram clips transported workpiece at '+p);
   for(const wall of walls)assert(!new T.Box3().setFromObject(wall,true).intersectsBox(b),'output clips real container wall at '+p+' recipe '+m.recipe);
   for(const s of stock)assert(!new T.Box3().setFromObject(s,true).intersectsBox(b),'output overlaps stock in container at '+p+' recipe '+m.recipe);
   for(let a=0;a<stock.length;a++)for(let c=a+1;c<stock.length;c++)assert(!new T.Box3().setFromObject(stock[a],true).intersectsBox(new T.Box3().setFromObject(stock[c],true)),'stored finished goods overlap '+m.recipe+' '+a+' '+c+' '+JSON.stringify([new T.Box3().setFromObject(stock[a],true),new T.Box3().setFromObject(stock[c],true)]));
   if(p>=.41&&p<=.60)assert(Math.abs(ram.min.y-b.max.y-.001)<.0002,'real press contact during dwell');
   samples++;
  }
  assert(finished.min.x>spec.x-spec.w/2+.20&&finished.max.x<spec.x+spec.w/2-.1&&Math.abs(finished.min.y-.18)<.001,'same moving product settles inside actual container');
  if(m.recipe<=1)assert(initial.max.y-initial.min.y>finished.max.y-finished.min.y+.15,'compressed output smaller');
  motion(0,0,false);assert(!product.visible&&!stock.some(s=>s.visible));motion(0,1,false);assert(product.visible&&!stock.some(s=>s.visible));motion(0,3,false);assert.equal(stock.filter(s=>s.visible).length,2);motion(.3,0,true);assert(stock.every(s=>!s.visible));
 }
}
console.log('PASS '+samples+' full-cycle material poses, four collection containers per renderer, belt stops then discharges, stock counts and exact non-road footprint');
