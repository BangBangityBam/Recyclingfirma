const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export {buildCampusStorage,storageFootprints,storageZones} from './campus-storage';
 export {districts,sectors} from './campus';
 export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {buildCampusStorage,storageFootprints,storageZones,districts,sectors,T}=api.exports;
assert.equal(storageZones.length,33);
const isOverlap=(a,b,margin=0)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+margin&&Math.abs(a.z-b.z)<(a.d+b.d)/2+margin;
const geometryBoxes=[];
for(const webgl of [false,true]){
 storageFootprints.length=0;
 const scene=new T.Scene();
 for(const s of sectors){
  const parent=new T.Group();scene.add(parent);
  const root=buildCampusStorage(parent,s,webgl);
  const zones=storageZones.filter(z=>z.sector===s);
  assert.equal(zones.length,11);
  assert(root.children.filter(o=>o.name.includes(s.code+'-S')).length===zones.length);
  const inst=[];root.traverse(o=>{if(o.isInstancedMesh)inst.push(o);});
  if(webgl)assert(inst.length>=5&&inst.length<120,'static details batched by district');
  else assert.equal(inst.length,0,'fallback cannot render instance geometry');
 }
 scene.updateMatrixWorld(true);
 assert(storageFootprints.length>=36&&storageFootprints.length<265);
 for(const f of storageFootprints){
  const z=storageZones.find(z=>f.id.startsWith(z.id+'-'));assert(z);
  assert(f.w>0&&f.d>0&&f.height>.2);
  assert(Math.abs(f.x-z.x)+f.w/2<=z.w/2+.002,'stock exceeds chosen strip width: '+f.id);
  assert(Math.abs(f.z-z.z)+f.d/2<=z.d/2+.002,'stock exceeds chosen strip length: '+f.id);
  const {x,z:zz,w,d}=f.sector.lot;
  for(const v of [.09,.5,.91]){
   assert(Math.abs(f.x-(x+w*v))>=3.55+f.w/2+.10,'stock obstructs road X: '+f.id);
   assert(Math.abs(f.z-(zz+d*v))>=3.55+f.d/2+.10,'stock obstructs road Z: '+f.id);
  }
  const district=districts.find(o=>o.s===f.sector);
  for(const d of district.docks){
   assert(!isOverlap(f,{x:d.x,z:d.z,w:d.relocated?8.2:13,d:d.relocated?6.9:12},d.relocated?.35:1),'stock obstructs dock apron '+f.id+' '+d.label);
   if(d.relocated){const end=d.roadZ+Math.sign(d.z-d.roadZ)*3.55;assert(!isOverlap(f,{x:d.x,z:(d.z+end)/2,w:5.4,d:Math.abs(d.z-end)},.35),'stock obstructs access lane '+f.id+' '+d.label);}
  }
  for(const r of district.islands)assert(!isOverlap(f,{x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,d:r.d},1),'stock too close to building '+f.id);
  for(const r of district.edges)assert(!isOverlap(f,{x:r.x+r.w/2,z:r.z+r.d/2,w:r.w,d:r.d},.18),'stock crosses perimeter '+f.id);
 }
 for(let i=0;i<storageFootprints.length;i++)for(let j=0;j<i;j++)
  assert(!isOverlap(storageFootprints[i],storageFootprints[j],-.002),'solid units overlap '+storageFootprints[i].id+' '+storageFootprints[j].id);
 const snapshot=storageFootprints.map(f=>[f.id,f.x,f.z,f.w,f.d,f.height]);
 if(webgl)assert.deepEqual(snapshot,geometryBoxes,'fallback and WebGL collision geometry must match');
 else geometryBoxes.push(...snapshot);
}
console.log('PASS: 33 organized service strips, exact separate collision footprints, clear 7.1 m roads, protected docks/turns, building and perimeter clearance, identical WebGL/Canvas geometry, batched static meshes');
