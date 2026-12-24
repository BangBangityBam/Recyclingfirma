const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:
  "export * from './atmosphere'; export * from './campus'; export * from './campus-art'; export * from './campus-storage'; export * from './hall'; export * from './hall-art'; export * as T from 'three'; export {World} from 'cannon-es';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:(_t,k)=>k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {Atmosphere,T,World,HALL,CHUTE,CHUTE_CEILING,DAY_SECONDS,buildCampus,buildCompactStorage,storageFootprints,compactStorageFootprints,campusSpace,hallFloor}=api.exports;
const scene=new T.Scene(),groups=[new T.Group(),new T.Group(),new T.Group()],hemi=new T.HemisphereLight(),sun=new T.DirectionalLight();
scene.background=new T.Color(0x83b9d1);scene.add(...groups,hemi,sun);
buildCampus(groups,new World(),true);buildCompactStorage(groups,true);
const atmosphere=new Atmosphere(scene,null,hemi,sun,groups,true),camera=new T.PerspectiveCamera();
scene.updateMatrixWorld(true);
const almost=(a,b,eps=1e-5)=>Math.abs(a-b)<eps;
const floors=groups.map(g=>g.children.find(o=>o.getObjectByName?.('Bodenplan · '+['A','B','C'][groups.indexOf(g)]))).map((g,i)=>g.getObjectByName('Bodenplan · '+['A','B','C'][i]));
for(const f of floors)assert(f.material.isMeshLambertMaterial,'yard textured floor must receive real floodlight and ambient lighting');
assert(hallFloor(scene,true).material.isMeshLambertMaterial,'concrete receives hall light');
// Every LED has a physical pair of continuous ceiling supports, in both
// renderers, while the existing light pool and source positions stay fixed.
const fallbackScene=new T.Scene(),fg=[new T.Group(),new T.Group(),new T.Group()],fh=new T.HemisphereLight(),fsun=new T.DirectionalLight();fallbackScene.add(...fg,fh,fsun);
const fallbackAtmosphere=new Atmosphere(fallbackScene,null,fh,fsun,fg,false);
function supports(a,world,webgl){
 world.updateMatrixWorld(true);
 const mount=world.getObjectByName('Hallenlicht · Deckenaufhängung');assert(mount);
 const parts=[];
 for(const m of mount.children){if(m.isInstancedMesh){assert(webgl&&mount.children.length===1);for(let i=0;i<m.count;i++){
  const mat=new T.Matrix4();m.getMatrixAt(i,mat);const pos=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3();mat.decompose(pos,q,size);parts.push({pos,size});
 }}else{assert(!webgl&&!m.matrixAutoUpdate&&!m.matrixWorldAutoUpdate);parts.push({pos:m.position,size:m.scale});}}
 assert.equal(parts.length,96);assert.equal(a.lamps.filter(l=>l.area===0).length,24);
 for(const p of parts)assert(Math.abs(p.pos.x-CHUTE.x)>p.size.x/2+CHUTE_CEILING.halfX||Math.abs(p.pos.z-CHUTE.z)>p.size.z/2+CHUTE_CEILING.halfZ,'LED mount crosses actual shaft');
 for(const l of a.lamps.filter(l=>l.area===0))for(const side of [-1,1]){
  const x=l.parent.position.x,z=l.parent.position.z+side*.96;
  const rod=parts.find(p=>almost(p.pos.x,x)&&almost(p.pos.z,z)&&almost(p.size.x,.055));
  const plate=parts.find(p=>almost(p.pos.x,x)&&almost(p.pos.z,z)&&almost(p.size.x,.19));
  assert(rod&&plate,'LED fixture is floating');
  assert(almost(rod.pos.y-rod.size.y/2,l.parent.position.y+.05));
  assert(almost(rod.pos.y+rod.size.y/2,plate.pos.y-plate.size.y/2));
  assert(almost(plate.pos.y+plate.size.y/2,HALL.height));
 }
}
supports(atmosphere,scene,true);supports(fallbackAtmosphere,fallbackScene,false);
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
// Real nearby rain is one bounded world-space geometry buffer. Wet
// concrete uses a separate damp halo rather than only shiny puddles.
const rainTime=900+590,cloudSky=new T.Color(0x83b9d1),weatherView=new T.PerspectiveCamera(64,16/9,.09,90);
weatherView.position.set(40,1.66,-20);weatherView.lookAt(40,1.1,-30);weatherView.updateMatrixWorld(true);
const rainUpdate=(a,t)=>a.update(t,weatherView,cloudSky,{},[true,true,true],()=>{});
fallbackScene.background=new T.Color(0x83b9d1);rainUpdate(atmosphere,rainTime);rainUpdate(fallbackAtmosphere,rainTime);
const rain=scene.getObjectByName('Lokale Regenstreifen');assert(rain.visible&&rain.geometry.drawRange.count>400&&rain.geometry.drawRange.count<=720);assert(atmosphere.wetPatches.length===3&&atmosphere.wetPatches.every(p=>p.visible&&p.isInstancedMesh&&p.material.opacity>.2));
assert(fallbackAtmosphere.wetPatches.length===fallbackAtmosphere.puddles.length);
let strokes=0;const recorder={save(){},restore(){},beginPath(){},moveTo(){},lineTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));strokes++;},stroke(){}};fallbackAtmosphere.paintRain(recorder,1280,720,weatherView);assert(strokes>10,'actual projected near rain appears in software renderer');
const rainBefore=rain.geometry.getAttribute('position').array.slice(0,rain.geometry.drawRange.count*3);weatherView.position.x+=.02;weatherView.updateMatrixWorld(true);rainUpdate(atmosphere,rainTime);const after=rain.geometry.getAttribute('position').array;let stable=0;for(let i=0;i<rainBefore.length;i+=6)if(rainBefore[i]===after[i]&&rainBefore[i+2]===after[i+2])stable++;assert(stable>100,'visible rain does not slide along with camera');
weatherView.position.set(-10,1.66,0);rainUpdate(atmosphere,rainTime);assert(!rain.visible&&rain.geometry.drawRange.count===0,'no drops in starter hall');
weatherView.position.set(40,1.66,-20);rainUpdate(atmosphere,900+675);assert(!rain.visible&&atmosphere.wetPatches.every(p=>p.visible&&p.material.opacity>0&&p.material.opacity<.30));rainUpdate(atmosphere,900+820);assert(atmosphere.wetPatches.every(p=>!p.visible));
console.log('PASS near world-space rain, grounded damp patches, indoor exclusion, camera-stable drops, lingering and drying');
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
console.log('PASS: real WebGL light-reactive textured floors, 96 grounded LED mount components, grounded roof mounts and unclipped masts, 16 non-overlapping puddle sectors, no puddles beneath props, continuous cloud cycle and stable six-light fade transitions');
