const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:
  "export * from './atmosphere'; export * from './campus'; export * from './campus-art'; export * from './campus-storage'; export * from './hall'; export * from './hall-art'; export * as T from 'three'; export {World} from 'cannon-es';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:(_t,k)=>k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {Atmosphere,T,World,HALL,DAY_SECONDS,buildCampus,buildCompactStorage,storageFootprints,compactStorageFootprints,campusSpace,hallFloor}=api.exports;
const scene=new T.Scene(),groups=[new T.Group(),new T.Group(),new T.Group()],hemi=new T.HemisphereLight(),sun=new T.DirectionalLight();
scene.background=new T.Color(0x83b9d1);scene.add(...groups,hemi,sun);
buildCampus(groups,new World(),true);buildCompactStorage(groups,true);
const atmosphere=new Atmosphere(scene,null,hemi,sun,groups,true),camera=new T.PerspectiveCamera();
scene.updateMatrixWorld(true);
const almost=(a,b,eps=1e-5)=>Math.abs(a-b)<eps;
const floors=groups.map(g=>g.children.find(o=>o.getObjectByName?.('Bodenplan · '+['A','B','C'][groups.indexOf(g)]))).map((g,i)=>g.getObjectByName('Bodenplan · '+['A','B','C'][i]));
for(const f of floors)assert(f.material.isMeshLambertMaterial,'yard textured floor must receive real floodlight and ambient lighting');
assert(hallFloor(scene,true).material.isMeshLambertMaterial,'concrete receives hall light');
for(const l of atmosphere.lamps){
 if(!l.area)continue;
 const p=l.parent.position;
 assert(!(p.x>=HALL.minX-.24&&p.x<=HALL.maxX+.24&&p.z>=HALL.minZ-.24&&p.z<=HALL.maxZ+.24),'floodlight intrudes into the hall wall');
 if(p.y===0)for(const f of compactStorageFootprints)assert(Math.abs(f.x-p.x)>f.w/2+.215||Math.abs(f.z-p.z)>f.d/2+.215,'mast base penetrates stored material');
 const [base,shaft,crossbar]=l.parent.children;
 const b=new T.Box3().setFromObject(base,true),s=new T.Box3().setFromObject(shaft,true),c=new T.Box3().setFromObject(crossbar,true);
 assert(almost(b.max.y,s.min.y),'pole rests on pad without coincident underside');
 assert(!almost(s.min.z,c.min.z)&&!almost(s.max.z,c.max.z),'crossbar cannot z-fight with pole');
}
assert(atmosphere.puddles.length>12);
const a=atmosphere.puddles[0].geometry.getAttribute('position');
assert.equal(a.count,48,'one triangle per 16 sectors; no double-painted sector');
const read=i=>new T.Vector3().fromBufferAttribute(a,i);
for(let i=0;i<16;i++)assert(read(i*3+2).distanceTo(read(((i+1)%16)*3+1))<1e-6,'fan closes exactly without overlapping or open radial edges');
for(const p of atmosphere.puddles.filter(m=>m.name==='Regenpfütze')){
 assert(campusSpace(p.position.x,p.position.z,p.scale.x,true,true,true)===true);
 for(const f of [...storageFootprints,...compactStorageFootprints])assert(Math.abs(f.x-p.position.x)>=f.w/2+p.scale.x||Math.abs(f.z-p.position.z)>=f.d/2+p.scale.x,'puddle below solid storage');
}
const sky=new T.Color(0x83b9d1),levels={hallLights:0,yardLights:2,depotLights:2,industryLights:2};
function update(t,x,z){camera.position.set(x,1.66,z);atmosphere.update(t,camera,sky,levels,[true,true,true],()=>{});}
update(DAY_SECONDS*8-.001,150,7);
const end=atmosphere.cloudModels[0].position.clone();update(0,150,7);assert(end.distanceTo(atmosphere.cloudModels[0].position)<.001,'clouds must not teleport at the lunar cycle boundary');
update(525,148,8);for(let i=0;i<80;i++)update(525+(i+1)/60,148,8);
let last=atmosphere.pool.map(p=>({v:p.position.clone(),i:p.intensity}));assert(last.some(p=>p.i>5));
let moved=0;
for(let j=1;j<180;j++){
 update(527+j/60,193,30);
 const next=atmosphere.pool.map(p=>({v:p.position.clone(),i:p.intensity}));
 for(let i=0;i<next.length;i++)if(next[i].v.distanceTo(last[i].v)>.01){
  assert(last[i].i<.2,'bright point light jumps across the scene instead of fading');moved++;
 }
 last=next;
}
assert(moved>0,'lighting must eventually follow camera to new zone');assert.equal(atmosphere.pool.length,6);
console.log('PASS: real WebGL light-reactive textured floors, grounded roof mounts and unclipped masts, 16 non-overlapping puddle sectors, no puddles beneath props, continuous cloud cycle and stable six-light fade transitions');
