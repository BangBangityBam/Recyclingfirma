import * as T from 'three';
import type {QAWeather} from './playtest-qa';
import {HALL,roofLightZ} from './hall';
import {paintCanvasHorizon,paintCanvasRidges} from './horizon';
import {sectors,districts,campusSpace} from './campus';
import {storageFootprints,compactStorageFootprints} from './campus-storage';
import {WetReflections,WATER_Y} from './wet-reflections';
import {PARK_PLOTS,PARK_BUILDINGS,parkBlocked} from './empire-campus';
import {CUSTOMER_FOOTPRINTS} from './customer-world';

export const DAY_SECONDS=900;
const TAU=Math.PI*2, CYCLE=DAY_SECONDS*8,RAIN_DROPS=360;
const smooth=T.MathUtils.smoothstep;
export type Lighting={hallLights?:number;yardLights?:number;depotLights?:number;industryLights?:number};
type Lamp={pos:T.Vector3;area:number;lens:T.MeshBasicMaterial;parent:T.Object3D};
export type RemoteLamp={parent:T.Object3D;x:number;z:number;baseY:number;front:number;height?:number};
type Weather={rain:number;wet:number;storm:boolean;lightning:number;thunder:number;day:number;hour:number;moon:number;daylight:number;sunHeight:number};
// Deterministic forecast: one short shower on most days, only one in three accompanied by thunder.
// It is indexed by saved simulation time rather than real time or frame count.
export function climate(elapsed:number):Weather{
 const t=((elapsed%CYCLE)+CYCLE)%CYCLE,day=Math.floor(t/DAY_SECONDS),phase=t%DAY_SECONDS;
 const hour=(10+phase/DAY_SECONDS*24)%24, sunHeight=Math.sin((hour-6)/24*TAU);
 const start=[375,550,270,615,135,515,310,660][day],duration=[49,67,38,54,62,46,58,43][day];
 const p=phase-start, rain=smooth(p,0,7)*(1-smooth(p,duration-10,duration)), wet=smooth(p,0,15)*(1-smooth(p,duration,duration+180));
 const storm=day%3===1&&p>=0&&p<duration, strike=storm?Math.min(Math.abs(p-19),Math.abs(p-44)):200;
 const lightning=storm?Math.max(0,1-strike/.19)*.56:0;
 const thunder=storm&&((p>=20.4&&p<20.65)||(p>=45.4&&p<45.65))?day*2+(p<30?1:2):0;
 return {rain,wet,storm,lightning,thunder,day,hour,moon:(1-Math.cos(day/8*TAU))/2,daylight:smooth(sunHeight,-.13,.24),sunHeight};
}
const rand=(n:number)=>{const a=Math.sin(n*79.319+2.17)*43758.5453;return a-Math.floor(a);};
const RAIN_SPAN=14,RAIN_ROOFS=[...PARK_BUILDINGS,...CUSTOMER_FOOTPRINTS];
const rainSeeds=Array.from({length:RAIN_DROPS},(_,i)=>({x:rand(i*23+3)*RAIN_SPAN,z:rand(i*43+19)*RAIN_SPAN,y:rand(i*11+19)*8,speed:9+rand(i+44)*4,length:.28+rand(i+81)*.31}));
const wrapRain=(n:number,range:number)=>((n%range)+range)%range;
const colorNight=new T.Color(0x14233c),colorRain=new T.Color(0x737f8d),colorStorm=new T.Color(0x303a4b),colorDawn=new T.Color(0xe5a67f),colorWhite=new T.Color(0xffffff),warmSun=new T.Color(0xffb56a),cloudNight=new T.Color(0x32425c),cloudRain=new T.Color(0x747e89),lampWhite=new T.Color(0xffffff);
const skyDir=(az:number,el:number,r=1)=>new T.Vector3(Math.cos(az)*Math.cos(el)*r,Math.sin(el)*r,Math.sin(az)*Math.cos(el)*r);
function hallAt(x:number,z:number){return x>=HALL.minX&&x<HALL.maxX&&z>=HALL.minZ&&z<=HALL.maxZ;}
function zoneAt(x:number,z:number){if(hallAt(x,z))return 0;for(let i=0;i<sectors.length;i++){const s=sectors[i];for(const r of [s.lot,s.road])if(x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)return i+1;}return x<27?1:x<49?2:3;}
const keys=['hallLights','yardLights','depotLights','industryLights'] as const;
const temp=new T.Vector3();
export class Atmosphere{
 weather=climate(0);elapsed=0;
 readonly sky=new T.Group();readonly cloudModels:T.Group[]=[];
 readonly lamps:Lamp[]=[];
 private lightOwners:(Lamp|undefined)[]=[];private previousElapsed:number|undefined;private previousOverride:QAWeather='auto';
 readonly pool:T.PointLight[]=[];
 readonly puddles:T.Mesh[]=[];
 readonly wetPatches:T.Mesh[]=[];
 private readonly rainPosition=new Float32Array(RAIN_DROPS*6);
 private rainCount=0;
 private rainRoofX=Infinity;private rainRoofZ=Infinity;private rainRoofs:typeof RAIN_ROOFS=[];
 readonly reflection:WetReflections|null;
 private floodLevel=0;
 private readonly cloudMaterial=new T.MeshBasicMaterial({color:0xe7eef5,depthWrite:false,depthTest:false});
 private readonly cloudShadow=new T.MeshBasicMaterial({color:0xc4d3dc,depthWrite:false,depthTest:false});
 private readonly sunDisk=new T.Mesh(new T.SphereGeometry(1.5,24,12),new T.MeshBasicMaterial({color:0xffecd3,depthWrite:false,depthTest:false}));
 private readonly moonDisk:T.Mesh;private readonly moonCanvas:HTMLCanvasElement;private readonly moonTexture:T.CanvasTexture;
 private readonly bolt=new T.Group();private readonly boltPoints:T.Vector3[]=[];private readonly lines:T.LineSegments;private readonly rainMat=new T.LineBasicMaterial({color:0xd0e4f0,transparent:true,opacity:.68,depthWrite:false});
 private readonly wetMat=new T.MeshBasicMaterial({color:0x36454d,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 private readonly puddleMat=new T.MeshBasicMaterial({color:0x607a88,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 private lightStrengths=[1,1,1,1];private access=[true,false,false,false];private lastMoon=-1;private lastThunder=0;
 private localBrightness=1;private outside=false;private view=new T.Vector3();private readonly skyColor=new T.Color();private readonly daylightColor=new T.Color();
 constructor(private scene:T.Scene,private dome:T.Mesh|null,private hemisphere:T.HemisphereLight,private sun:T.DirectionalLight,groups:T.Group[],private webgl:boolean,remote:readonly RemoteLamp[]=[]){
  this.reflection=webgl?new WetReflections():null;
  this.sky.name='Atmosphäre · wandernde Wolken und Gestirne';scene.add(this.sky);this.sky.visible=webgl;
  const cloudGeo=new T.IcosahedronGeometry(1,2);
  for(let i=0;i<12;i++){
   const root=new T.Group();root.name='Wandelwolke '+(i+1);this.sky.add(root);this.cloudModels.push(root);
   for(let j=0;j<6;j++){
    const lobe=new T.Mesh(cloudGeo,j<2?this.cloudShadow:this.cloudMaterial);
    const h=.65+rand(i*23+j*8)*.68, x=(j-2.5)*1.25;
    lobe.position.set(x,(j<2?-.50:.27)+Math.sin(j*1.25)*.55,Math.sin(j*2)*.43);
    lobe.scale.set(2.5*h,1.18*h,1.45*h);lobe.renderOrder=-990+(j<2?0:1);root.add(lobe);
   }
   root.scale.setScalar(.65+rand(i*12+71));
  }
  this.bolt.name='Gewitterblitz';this.bolt.visible=false;this.sky.add(this.bolt);
  const boltMaterial=new T.MeshBasicMaterial({color:0xdcefff,depthTest:false,depthWrite:false});
  for(let i=0;i<10;i++)this.boltPoints.push(new T.Vector3((rand(i*19+19)-.5)*3.3,22-i*2.15,-43));
  for(let i=1;i<this.boltPoints.length;i++){
   const a=this.boltPoints[i-1],b=this.boltPoints[i],v=b.clone().sub(a);
   const m=new T.Mesh(new T.CylinderGeometry(.065,.095,v.length(),5),boltMaterial);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.renderOrder=-980;this.bolt.add(m);
  }
  this.sunDisk.renderOrder=-995;this.sky.add(this.sunDisk);
  this.moonCanvas=document.createElement('canvas');this.moonCanvas.width=this.moonCanvas.height=96;this.moonTexture=new T.CanvasTexture(this.moonCanvas);this.moonTexture.colorSpace=T.SRGBColorSpace;
  this.moonDisk=new T.Mesh(new T.PlaneGeometry(3.8,3.8),new T.MeshBasicMaterial({map:this.moonTexture,transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide}));this.moonDisk.renderOrder=-995;this.sky.add(this.moonDisk);
  const boxGeo=new T.BoxGeometry(),poleMat=new T.MeshLambertMaterial({color:0x53636b}),housing=new T.MeshLambertMaterial({color:0x2c3640}),rim=new T.MeshLambertMaterial({color:0x87939a});
  function box(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,material:T.Material){const m=new T.Mesh(boxGeo,material);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;}
  // Hall strips are suspended from the real roof, not floating below
  // it. Their light sources, lens paint and proximity pool are unchanged.
  // Mounting components share a single WebGL batch (no 96 extra calls).
  const mounts=new T.Group();mounts.name='Hallenlicht · Deckenaufhängung';scene.add(mounts);
  const mountMatrices:T.Matrix4[]=[];
  const mount=(x:number,y:number,z:number,w:number,h:number,d:number)=>{
   if(webgl)mountMatrices.push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
   else box(mounts,x,y,z,w,h,d,poleMat).name='Hallenlicht · Montage';
  };
  for(const z0 of [-20,-12,-4,4,12,20])for(const x of [-28,-17,-5,6]){
   const z=roofLightZ(x,z0), root=new T.Group();root.name='Hallenlicht · LED';root.position.set(x,6.55,z);scene.add(root);
   box(root,0,0,0,.21,.10,2.7,housing);const lens=new T.MeshBasicMaterial({color:0xe8f5ff});box(root,0,-.066,0,.162,.034,2.55,lens).userData.emissiveFixture=true;
   for(const side of [-1,1]){
    const Z=z+side*.96;
    const rodBottom=6.60,plateBottom=HALL.height-.07;
    mount(x,(rodBottom+plateBottom)/2,Z,.055,plateBottom-rodBottom,.055);
    mount(x,HALL.height-.035,Z,.19,.07,.24);
   }
   this.lamps.push({pos:new T.Vector3(x,6.32,z),area:0,lens,parent:root});
  }
  if(webgl){
   const batch=new T.InstancedMesh(boxGeo,poleMat,mountMatrices.length);batch.name='Hallenlicht · Montageinstanzen';
   mountMatrices.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));batch.computeBoundingSphere();mounts.add(batch);
  }else{mounts.updateWorldMatrix(true,true);mounts.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});}
  function flood(this:Atmosphere,parent:T.Object3D,x:number,z:number,area:number,inward:number,height=8.3,baseY=0,front=0){
   const root=new T.Group();root.name='Flutlichtmast '+area;root.position.set(x,baseY,z);parent.add(root);const shaft=height-baseY;
   box(root,0,.19,0,.43,.38,.43,poleMat);box(root,0,(shaft+.38)*.5,0,.15,shaft-.38,.15,poleMat);box(root,0,shaft-.05,0,1.16,.13,.21,poleMat);
   const lens=new T.MeshBasicMaterial({color:0x6d7b85});for(const side of [-1,1]){
    const head=new T.Group();head.position.set(side*.39,shaft-.16,(front||inward)*.10);head.rotation.z=side*.15;head.rotation.x=(front||inward)*.42;root.add(head);
    box(head,0,0,0,.64,.25,.42,housing);
    // Recessed two-bank LED lens, protective border and cooling fins.
    box(head,0,-.137,0,.59,.020,.37,rim);
    for(const bank of [-1,1])box(head,bank*.138,-.157,0,.245,.025,.29,lens).userData.emissiveFixture=true;
    for(const fin of [-.20,0,.20])box(head,fin,.147,0,.035,.039,.32,rim);
   }
   // Anchor plates and access hatches remain entirely within the existing mast footprint.
   for(const dx of [-.15,.15])for(const dz of [-.15,.15])box(root,dx,.402,dz,.062,.044,.062,rim);
   box(root,0,.67,.085,.105,.25,.020,housing);
   this.lamps.push({pos:new T.Vector3(x+inward*2,height-.45,z+front*3),area,lens,parent:root});
  }
  for(let i=0;i<sectors.length;i++){
   const {lot}=sectors[i],root=groups[i];for(const zf of [.16,.37,.63,.84]){
    const westX=lot.x-.65,westZ=lot.z+lot.d*zf;
    if(i!==2&&!(westX>HALL.minX-.5&&westX<HALL.maxX+.5&&westZ>HALL.minZ-.6&&westZ<HALL.maxZ+.6))flood.call(this,root,westX,westZ,i+1,1);
    flood.call(this,root,lot.x+lot.w+.65,lot.z+lot.d*zf,i+1,-1);
   }
   // Roof-margin masts are mounted inside existing inaccessible industrial islands.
   // This covers the central yards without adding obstructions in their traffic lanes.
   for(const [j,a] of districts[i].islands.entries()){if(j===3)continue;const roof=(i===0&&j<2)||(i>0&&j===0)?6.665:[3.8,8.5,5.1][i]+.15;flood.call(this,root,a.x+.35,a.z+.35,i+1,j%2?1:-1,13.4,roof);}
  }
  // On the old spine, masts remain entirely behind the fence.
  for(const [a,b,z,area] of [[14,22,11.55,1],[29.3,46.4,12.8,2],[52,66.8,13.65,3]])for(const x of [a,b])flood.call(this,groups[area-1],x,z,area,0);
  // New industrial park and remote customer buildings use roof-mounted
  // masts on existing blocked structures, not obstacles in the loading bays.
  // The existing six pooled local point lights are sufficient everywhere.
  for(const l of remote)flood.call(this,l.parent,l.x,l.z,3,0,l.height??l.baseY+2.05,l.baseY,l.front);
  if(webgl)for(let i=0;i<6;i++){const l=new T.PointLight(0xffffff,0,28,1.7);l.name='Dynamische Nahbereichsbeleuchtung';scene.add(l);this.pool.push(l);}
  // A closed radial fan shares its last vertex with its first. The old
  // 17-triangle fan painted its first sector twice, making a dark seam.
  const pg=new T.BufferGeometry(),verts:number[]=[];
  const ring=Array.from({length:16},(_,i)=>{const a=i/16*TAU,r=.83+rand(i+891)*.22;return [Math.cos(a)*r,0,Math.sin(a)*r];});
  for(let i=0;i<ring.length;i++)verts.push(0,0,0,...ring[i],...ring[(i+1)%ring.length]);
  pg.setAttribute('position',new T.Float32BufferAttribute(verts,3));this.puddleMat.side=T.DoubleSide;
  for(let i=0;i<sectors.length;i++){
   const {lot}=sectors[i];let placed=0;
   for(let j=0;j<80&&placed<9;j++){
    const x=lot.x+8+(lot.w-16)*rand(i*81+j*4),z=lot.z+8+(lot.d-16)*rand(i*73+j*4+2),r=1.4+rand(j+30)*1.7;
    if(campusSpace(x,z,r+.2,true,true,true)!==true||[...storageFootprints,...compactStorageFootprints].some(p=>Math.abs(p.x-x)<p.w/2+r&&Math.abs(p.z-z)<p.d/2+r)||this.puddles.some(p=>Math.hypot(x-p.position.x,z-p.position.z)<r+p.scale.x+.25))continue;
    const m=new T.Mesh(pg,this.reflection?.material??this.puddleMat);m.name='Regenpfütze';m.userData.groundPuddle=true;m.position.set(x,WATER_Y,z);m.scale.set(r,1,.55+rand(j+52)*.82);m.rotation.y=rand(i*91+j)*TAU;m.visible=false;groups[i].add(m);this.puddles.push(m);placed++;
   }
  }
  for(const [x,z,area] of [[14,6.6,1],[20,8.8,1],[29,5.8,2],[42,8.5,2],[53,5.9,3],[65,8.5,3]]){const m=new T.Mesh(pg,this.reflection?.material??this.puddleMat);m.name='Regenpfütze · Zufahrt';m.userData.groundPuddle=true;m.position.set(x,WATER_Y,z);m.scale.set(1.2,1,.61);m.visible=false;groups[area-1].add(m);this.puddles.push(m);}
  // A pair of irregular shallow puddles on every industrial plot apron,
  // away from solid equipment, planting strips and vehicle parking stalls.
  for(const p of PARK_PLOTS){
   if(p.status==='parking')continue;
   for(const side of [-1,1]){
    for(let t=0;t<5;t++){
     const x=p.apron.x+p.apron.w*(side<0?.23:.77)+(rand(p.id*93+t)*2-1)*3,
      z=p.apron.z+p.apron.d*(.56+t*.075),r=1.9+rand(p.id*7+t)*.65;
     if(parkBlocked(x,z,r+1.2))continue;
     const m=new T.Mesh(pg,this.reflection?.material??this.puddleMat);m.name='Regenpfütze · Industriepark';m.userData.groundPuddle=true;m.position.set(x,WATER_Y,z);m.scale.set(r,1,r*.47);m.rotation.y=rand(p.id*23+side)*TAU;m.visible=false;groups[2].add(m);this.puddles.push(m);break;
    }
   }
  }
  // Damp concrete is broader than standing water. One instanced batch
  // per unlocked outdoor section in WebGL; the software painter uses the
  // same irregular polygon and its own low-cost flat damp-ground pass.
  for(const parent of groups){
   const local=this.puddles.filter(p=>p.parent===parent);
   if(webgl){const batch=new T.InstancedMesh(pg,this.wetMat,local.length);batch.name='Nasser Beton · Flecken';local.forEach((p,i)=>{const matrix=new T.Matrix4().compose(new T.Vector3(p.position.x,.024,p.position.z),p.quaternion,new T.Vector3(p.scale.x*1.46,1,p.scale.z*1.60));batch.setMatrixAt(i,matrix);});batch.computeBoundingSphere();batch.visible=false;parent.add(batch);this.wetPatches.push(batch);}
   else for(const p of local){const m=new T.Mesh(pg,this.wetMat);m.name='Nasser Beton · Fleck';m.position.copy(p.position);m.position.y=.024;m.quaternion.copy(p.quaternion);m.scale.set(p.scale.x*1.46,1,p.scale.z*1.60);m.userData.groundWet=true;m.visible=false;parent.add(m);this.wetPatches.push(m);}
  }
  // A single local dynamic buffer renders all world-space falling drops.
  const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(this.rainPosition,3).setUsage(T.DynamicDrawUsage));this.lines=new T.LineSegments(rainGeo,this.rainMat);this.lines.frustumCulled=false;this.lines.visible=false;this.lines.name='Lokale Regenstreifen';scene.add(this.lines);
  scene.userData.atmosphere=this;
 }
 update(elapsed:number,view:T.PerspectiveCamera,baseSky:T.Color,levels:Lighting,unlocks:boolean[],onThunder:()=>void,override:QAWeather='auto'){
  this.elapsed=elapsed;const w=this.weather=climate(elapsed);
  if(override!=='auto'){w.rain=override==='clear'?0:1;w.wet=w.rain;w.storm=override==='storm';w.lightning=0;w.thunder=0;}
this.view.copy(view.position);this.outside=!hallAt(view.position.x,view.position.z);this.access=[true,...unlocks];
  this.lightStrengths=keys.map(k=>1+.46*T.MathUtils.clamp(Number(levels[k])||0,0,2));
  // Weather cover is separate from astronomical daylight. Rain dims the
  // sun mildly; thunderclouds suppress most daylight, even at noon.
  const stormCover=w.storm?w.rain:0,effectiveDay=w.daylight*(1-.38*w.rain-.45*stormCover);
  this.skyColor.copy(colorNight).lerp(baseSky,w.daylight).lerp(colorRain,w.rain*.65*w.daylight).lerp(colorStorm,stormCover*.78*w.daylight);
  if(w.daylight>.04&&w.daylight<.9)this.skyColor.lerp(colorDawn,(1-w.daylight)*.26*(1-w.rain));this.skyColor.lerp(colorWhite,w.lightning*.35);
  (this.scene.background as T.Color).copy(this.skyColor);if(this.dome){(this.dome.material as T.MeshBasicMaterial).color.setRGB(.23+.77*effectiveDay,.27+.73*effectiveDay,.43+.57*effectiveDay).lerp(colorRain,w.rain*.25*w.daylight).lerp(colorStorm,stormCover*.61*w.daylight);this.dome.visible=true;this.dome.position.copy(view.position);}
  const angle=(w.hour-6)/24*TAU,sun=skyDir(0,0,1).set(Math.cos(angle),Math.sin(angle),-.28).normalize(),moon=sun.clone().negate();
  this.sun.position.copy(sun).multiplyScalar(20);this.sun.color.set(0xffedca).lerp(warmSun,1-smooth(w.sunHeight,0,.5));this.sun.intensity=2*w.daylight*(1-.65*w.rain-.29*stormCover)+w.lightning*.65;
  const nightBase=.32+.23*w.moon, hallBoost=this.outside?0:Math.max(.9,1.18*this.lightStrengths[0]);this.hemisphere.intensity=Math.max(hallBoost,nightBase+(2.31-nightBase)*effectiveDay)+w.lightning*.35;this.hemisphere.color.set(0xc9dcff).lerp(colorWhite,effectiveDay);
  this.sky.position.copy(view.position);this.sunDisk.position.copy(sun).multiplyScalar(54);this.sunDisk.visible=w.sunHeight>-.06&&w.rain<.75;
  this.moonDisk.position.copy(moon).multiplyScalar(54);this.moonDisk.lookAt(temp.copy(view.position));this.moonDisk.visible=w.sunHeight<.1&&w.day%8!==0&&w.rain<.8;this.bolt.visible=w.lightning>.10;this.bolt.rotation.y=w.day*1.62+(elapsed%DAY_SECONDS>575?Math.PI*.44:0);
  if(this.lastMoon!==w.day){this.lastMoon=w.day;const ctx=this.moonCanvas.getContext('2d')!;ctx.clearRect(0,0,96,96);ctx.save();ctx.beginPath();ctx.arc(48,48,43,0,TAU);ctx.clip();ctx.fillStyle='#293945';ctx.fillRect(0,0,96,96);ctx.fillStyle='#eee9ce';for(let y=5;y<91;y++){const width=Math.sqrt(Math.max(0,43**2-(y-48)**2)),edge=width*Math.cos(w.day/8*TAU);if(w.day<=4)ctx.fillRect(48+edge,y,width-edge,1);else ctx.fillRect(48-width,y,width-edge,1);}ctx.restore();this.moonTexture.needsUpdate=true;}
  for(const [i,cloud] of this.cloudModels.entries()){
   const az=i*TAU/12+elapsed*(2*TAU/CYCLE),el=.19+rand(i*13+12)*.48;cloud.position.copy(skyDir(az,el,46));cloud.rotation.y=-az+Math.PI/2;
  }
  this.cloudMaterial.color.set(0xecefe9).lerp(cloudNight,1-w.daylight).lerp(cloudRain,w.rain*.65*w.daylight).lerp(colorStorm,stormCover*.72);this.cloudShadow.color.copy(this.cloudMaterial.color).multiplyScalar(.78);
  const lampOn=this.floodLevel=Math.max(1-smooth(effectiveDay,.18,.58),stormCover), local=this.lamps.filter(l=>this.access[l.area]&&(l.area===0?!this.outside:this.outside)).map(l=>({l,d:l.pos.distanceToSquared(view.position)})).filter(x=>x.d<70**2) .sort((a,b)=>(a.d-(this.lightOwners.includes(a.l)?36:0))-(b.d-(this.lightOwners.includes(b.l)?36:0)));
  for(const l of this.lamps){const on=l.area===0?1:lampOn; l.lens.color.set(0x57616d).lerp(lampWhite,on);}
  // The six real lights are re-used with stable ownership. Switching the
  // nearest set used to teleport a luminous point light while walking.
  // Fade old lights to zero before relocation, then fade the new source up.
  const dt=this.previousElapsed===undefined||override!==this.previousOverride?1:Math.min(.04,Math.max(0,(elapsed-this.previousElapsed+CYCLE)%CYCLE));this.previousElapsed=elapsed;this.previousOverride=override;
  const desired=local.slice(0,this.pool.length).map(x=>x.l);
  for(let i=0;i<this.pool.length;i++){
   const p=this.pool[i],old=this.lightOwners[i];
   if(old&&!desired.includes(old)){
    p.intensity=T.MathUtils.lerp(p.intensity,0,Math.min(1,dt*12));
    if(p.intensity>.06)continue;this.lightOwners[i]=undefined;p.intensity=0;
   }
   if(!this.lightOwners[i]){
    const next=desired.find(l=>!this.lightOwners.includes(l));if(!next){p.intensity=0;continue;}
    this.lightOwners[i]=next;p.position.copy(next.pos);p.distance=next.area===0?21:42;
   }
   const l=this.lightOwners[i]!,target=(l.area===0?7:lampOn*35)*this.lightStrengths[l.area];
   p.intensity=T.MathUtils.lerp(p.intensity,target,Math.min(1,dt*7));
  }
  const localLamp=local.length?1-smooth(Math.sqrt(local[0].d),14,42):0;
  this.localBrightness=T.MathUtils.clamp((this.outside?.28+.72*effectiveDay+lampOn*.13*localLamp*this.lightStrengths[zoneAt(view.position.x,view.position.z)]:.62+.27*effectiveDay+.10*this.lightStrengths[0])+w.lightning*.24,.30,1.08);
  this.puddleMat.opacity=w.wet*.68;this.reflection?.update(w.wet,w.rain,elapsed,this.skyColor);for(const m of this.puddles)m.visible=w.wet>.02;
  this.wetMat.opacity=w.wet*.30;for(const m of this.wetPatches)m.visible=w.wet>.02;
  const raining=this.outside&&w.rain>.02;this.lines.visible=this.webgl&&raining;this.rainMat.opacity=w.rain*.68;
  this.rainCount=0;
  if(raining){
   const a=this.lines.geometry.getAttribute('position') as T.BufferAttribute,span=RAIN_SPAN;
   if(Math.abs(view.position.x-this.rainRoofX)>2||Math.abs(view.position.z-this.rainRoofZ)>2){
    this.rainRoofX=view.position.x;this.rainRoofZ=view.position.z;
    this.rainRoofs=RAIN_ROOFS.filter(o=>Math.abs(this.rainRoofX-o.x)<span+2+o.w/2&&Math.abs(this.rainRoofZ-o.z)<span+2+o.d/2);
   }
   const roofs=this.rainRoofs,count=Math.round(70+(RAIN_DROPS-70)*w.rain),baseY=Math.max(0,view.position.y-4);
   for(let i=0;i<count;i++){
    // Periodically wrap at the far edge of the local volume; walking
    // does not drag already visible rain along with the camera.
    const seed=rainSeeds[i],x=view.position.x+wrapRain(seed.x-view.position.x+span/2,span)-span/2,z=view.position.z+wrapRain(seed.z-view.position.z+span/2,span)-span/2;
    const y=wrapRain(seed.y-elapsed*seed.speed,8)+baseY;
    if(hallAt(x,z)||roofs.some(o=>Math.abs(x-o.x)<o.w/2&&Math.abs(z-o.z)<o.d/2&&y<o.h+.05))continue;
    const j=this.rainCount++*2;a.setXYZ(j,x,y,z);a.setXYZ(j+1,x-.075,y+seed.length,z+.025);
   }
   a.needsUpdate=true;
  }
  this.lines.geometry.setDrawRange(0,this.rainCount*2);
  if(w.thunder&&w.thunder!==this.lastThunder){this.lastThunder=w.thunder;onThunder();}if(!w.thunder)this.lastThunder=0;
 }
 get floodlightLevel(){return this.floodLevel;}
 renderReflections(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,now=performance.now(),reduced=false){const rain=this.lines.visible;this.lines.visible=false;try{return this.reflection?.render(renderer,this.scene,camera,this.puddles,now,reduced||!this.outside)??false;}finally{this.lines.visible=rain;}}
 get brightness(){return this.localBrightness;}
 lightStrength(area:number){return this.lightStrengths[area]??1;}
 // Canvas fallback paints celestial bodies without creating hundreds of triangles.
 paintSky(c:CanvasRenderingContext2D,view:T.PerspectiveCamera,width:number,height:number,zoom:number){
  const w=this.weather;paintCanvasHorizon(c,view,width,height,zoom,this.skyColor,w.daylight,w.rain,w.storm);
  const project=(v:T.Vector3)=>{const p=temp.copy(v).applyMatrix4(view.matrixWorldInverse);return p.z<-2?{x:width*.5+zoom*p.x/-p.z,y:height*.5-zoom*p.y/-p.z,s:zoom/-p.z}:null;};
  const dot=(obj:T.Object3D,r:number,color:string)=>{const p=project(obj.position.clone().add(this.sky.position));if(!p)return;c.fillStyle=color;c.beginPath();c.arc(p.x,p.y,p.s*r,0,TAU);c.fill();};
  if(this.sunDisk.visible)dot(this.sunDisk,1.5,'#fff0d6');if(this.moonDisk.visible){const p=project(this.moonDisk.position.clone().add(this.sky.position));if(p)c.drawImage(this.moonCanvas,p.x-1.9*p.s,p.y-1.9*p.s,3.8*p.s,3.8*p.s);}
  if(this.bolt.visible){c.beginPath();let started=false;for(const b of this.boltPoints){const p=project(b.clone().applyAxisAngle(new T.Vector3(0,1,0),this.bolt.rotation.y).add(this.sky.position));if(!p)continue;if(!started){c.moveTo(p.x,p.y);started=true;}else c.lineTo(p.x,p.y);}c.strokeStyle='#dcefff';c.lineWidth=2;c.stroke();}
  for(const cloud of this.cloudModels)for(const [j,lobe] of cloud.children.entries()){
   const world=lobe.position.clone().multiply(cloud.scale).applyQuaternion(cloud.quaternion).add(cloud.position).add(this.sky.position),p=project(world);if(!p)continue;
   const rx=lobe.scale.x*cloud.scale.x*p.s,ry=lobe.scale.y*cloud.scale.y*p.s;if(p.x+rx<0||p.x-rx>width||p.y+ry<0||p.y-ry>height)continue;
   c.fillStyle=(j<2?this.cloudShadow:this.cloudMaterial).color.getStyle();c.beginPath();c.ellipse(p.x,p.y,rx,ry,0,0,TAU);c.fill();
  }
  paintCanvasRidges(c,view,width,height,zoom,this.skyColor,w.daylight,w.rain,w.storm);
 }
 paintRain(c:CanvasRenderingContext2D,w:number,h:number,view:T.PerspectiveCamera){
  if(!this.outside||!this.rainCount)return;
  const a=new T.Vector3(),b=new T.Vector3();c.save();c.strokeStyle='rgba(198,224,243,'+(.62*this.weather.rain)+')';c.lineWidth=1.12;c.beginPath();
  for(let i=0;i<this.rainCount;i++){
   a.fromArray(this.rainPosition,i*6).project(view);b.fromArray(this.rainPosition,i*6+3).project(view);
   if(a.z< -1||a.z>1||b.z< -1||b.z>1||Math.max(a.x,b.x)<-1||Math.min(a.x,b.x)>1||Math.max(a.y,b.y)<-1||Math.min(a.y,b.y)>1)continue;
   c.moveTo((a.x+1)*w/2,(1-a.y)*h/2);c.lineTo((b.x+1)*w/2,(1-b.y)*h/2);
  }c.stroke();c.restore();
 }
}
