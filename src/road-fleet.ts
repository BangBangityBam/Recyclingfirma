import {vehicleContactShade} from './vehicle-contact-shade';
import {roundedFallback} from './round-motion';
import * as T from 'three';
import {kmh,input,smoothSteering,turnDelta,driveSpeed} from './drive-motion';
import {factoryModel} from './factory-art';
import {stableBoxFaces,faceGeometry} from './stable-box-faces';
import {cabHands} from './cab-hands';
export type RoadVehicle='van'|'tow'|'flatbed'|'truck';
export type RoadCargoKind='wreck'|'car'|'boxes'|'bulk'|'rubble'|'tires'|'sealed'|'organics';
export type RoadCargo={jobId:string;kind:RoadCargoKind;vehicle:RoadVehicle};
export type RoadPose={x:number;z:number;yaw:number};
export type RoadAvailable=(x:number,z:number,width:number,depth:number,yaw:number,old:RoadPose)=>boolean;
export type RoadPhase='idle'|'loading'|'unloading';
export type RoadResult={action:'loaded'|'unloaded';cargo:RoadCargo};
export const ROAD_VEHICLES={
 van:{width:1.85,depth:4.45,maxSpeed:kmh(180),seatY:1.43,seatZ:-1.45,bedY:.72,bedZ:.48,deckDepth:2.6,reach:1.5,color:0xcf923d},
 tow:{width:2.08,depth:5.85,maxSpeed:kmh(100),seatY:1.78,seatZ:-2.07,bedY:.89,bedZ:.55,deckDepth:4.48,reach:3.5,color:0x375b6c},
 flatbed:{width:2.30,depth:6.5,maxSpeed:kmh(100),seatY:1.91,seatZ:-2.40,bedY:1.03,bedZ:.50,deckDepth:4.95,reach:3.3,color:0xb76537},
 truck:{width:2.42,depth:7.45,maxSpeed:kmh(100),seatY:2.07,seatZ:-2.75,bedY:1.13,bedZ:.53,deckDepth:5.95,reach:2.1,color:0x6c884b}
} as const;
const keys=Object.keys(ROAD_VEHICLES) as RoadVehicle[];
const kinds:RoadCargoKind[]=['wreck','car','boxes','bulk','rubble','tires','sealed','organics'];
const validType=(value:unknown):value is RoadVehicle=>keys.includes(value as RoadVehicle);
const validCargo=(v:unknown):v is RoadCargo=>{
 if(!v||typeof v!=='object')return false;
 const c=v as RoadCargo;
 return typeof c.jobId==='string'&&c.jobId.length>0&&c.jobId.length<=100&&validType(c.vehicle)&&kinds.includes(c.kind)&&
  (c.kind==='wreck'?c.vehicle==='tow':c.kind==='car'?c.vehicle==='flatbed':(c.kind==='bulk'||c.kind==='rubble'||c.kind==='sealed')?c.vehicle==='truck':c.vehicle==='van'||c.vehicle==='truck');
};
const clamp=(v:number,l:number,h:number)=>Math.min(h,Math.max(l,v));
const normYaw=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
const clamp01=(v:number)=>clamp(v,0,1);
const smooth=(v:number)=>{v=clamp01(v);return v*v*(3-2*v);};
type Wheel={axle:T.Group;tire:T.Group;front:boolean;radius:number};
type Art={group:T.Group;cab:T.Group;exterior:T.Group;roof:T.Mesh;bed:T.Group;ramp:T.Group;cable?:T.Mesh;wheels:Wheel[];steeringWheel:T.Group;speedNeedle:T.Group;poseHands:(active:boolean)=>void};
const MAT=new Map<number,T.MeshLambertMaterial>();
function box(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number){
 let m=MAT.get(c);if(!m){m=new T.MeshLambertMaterial({color:c});MAT.set(c,m);}
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);
 mesh.position.set(x,y,z);mesh.userData.fleetBox=[w,h,d];p.add(mesh);return mesh;
}
// Modelled angular cab body, built from a chamfered cross-section. The
// shorter, taller HGV nose differs recognisably from the CC0 delivery van.
function cabShell(p:T.Object3D,w:number,y0:number,y1:number,z0:number,z1:number,c:number){
 const hw=w/2,hh=y1-y0,b=.085,positions:number[]=[],indices:number[]=[];
 const profile=[[-hw+b,y0], [hw-b,y0], [hw,y0+b], [hw,y1-b], [hw-b,y1],[-hw+b,y1],[-hw,y1-b],[-hw,y0+b]];
 for(const z of [z0,z1])for(const [x,y] of profile)positions.push(x,y,z);
 for(let j=0;j<profile.length;j++){const k=(j+1)%profile.length;indices.push(j,k,k+8,j,k+8,j+8);}
 for(let j=1;j<7;j++){indices.push(0,j+1,j,8,8+j,8+j+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
 let m=MAT.get(c);if(!m){m=new T.MeshLambertMaterial({color:c});MAT.set(c,m);}
 const mesh=new T.Mesh(g,m);mesh.name='Nutzfahrzeug · abgeschrägte Kabine';mesh.userData.architectureSurface=true;mesh.userData.fleetCabDepth=(z0+z1)/2;mesh.userData.fallbackMaterial=m;mesh.userData.lowPolySilhouette=true;mesh.userData.ownedGeometry=true;p.add(mesh);return mesh;
}
function wheel(p:T.Object3D,x:number,z:number,r:number,front:boolean):Wheel{
 const axle=new T.Group(),tire=new T.Group();p.add(axle);axle.position.set(x,r,z);axle.add(tire);
 factoryModel(tire,r>.40?'car-wheel-truck':'car-wheel-pickup',0,-r,0,.23,r*2,r*2,x<0?Math.PI:0,0x272c30);
 return {axle,tire,front,radius:r};
}
const BATCH_MAT=new T.MeshLambertMaterial({vertexColors:true});
function batchRigidBoxes(parent:T.Group,label:string,exclude:readonly T.Object3D[]=[],upright=false){
 const meshes=parent.children.filter(o=>o instanceof T.Mesh&&o.userData.fleetBox&&!exclude.includes(o)) as T.Mesh[];
 if(!meshes.length)return;
 const boxes=meshes.map(m=>({matrix:new T.Matrix4().compose(m.position,m.quaternion,new T.Vector3(...m.userData.fleetBox as [number,number,number])),color:(m.material as T.MeshLambertMaterial).color}));
 const faces=stableBoxFaces(boxes),visible=new Map(faces.all);
 for(const [i,f] of faces.changed)visible.set(i,f);
 const batch=new T.Mesh(faceGeometry(boxes,visible),BATCH_MAT);
 batch.name=label;batch.userData.fallbackMaterial=BATCH_MAT;batch.userData.stableFaces=true;batch.userData.ownedGeometry=true;
 batch.userData.architectureSurface=upright;
 // Names and original component extents are retained for model tests and
 // diagnostics; only authored duplicate coplanar fragments are removed.
 batch.userData.fleetParts=meshes.map((m,i)=>({name:m.name,position:m.position.toArray(),size:m.userData.fleetBox,color:boxes[i].color.getHex()}));
 batch.userData.removedCoincidentArea=faces.removed;
 for(const m of meshes){parent.remove(m);m.geometry.dispose();}
 parent.add(batch);
}
function build(type:RoadVehicle):Art{
 const s=ROAD_VEHICLES[type],group=new T.Group(),cab=new T.Group(),exterior=new T.Group(),bed=new T.Group(),ramp=new T.Group(),wheels:Wheel[]=[];
 group.add(cab,exterior,bed);const w=s.width,d=s.depth,metal=0x4f5e62,dark=0x263337;
 const originalCabLen=type==='van'?1.65:1.70;
 // Cabin now ends before the load compartment/deck. Both the wheel
 // locations and the driving camera position retain their old dimensions.
 const frontZ=-d/2+.055,deckFront=s.bedZ-s.deckDepth/2;
 const rearZ=deckFront-.055,cabLen=rearZ-frontZ,cabZ=(frontZ+rearZ)/2;
 const r=type==='van'?.34:.45;
 box(group,0,r+.16,0,w*.86,.24,d*.91,dark);
 // An actual open footwell rather than a solid block filling the cab.
 // Exterior body and physical vehicle envelope remain exactly the same.
 box(cab,0,s.bedY+.06,cabZ,w*.87,.12,cabLen,0x425559).name='Kabine · unterer Türrahmen';
 box(cab,0,s.bedY+.22,frontZ+.075,w*.81,.32,.15,0x384b50).name='Kabine · vordere Fußraumwand';
 for(const side of [-1,1])box(cab,side*w*.405,s.bedY+.16,cabZ,.075,.15,cabLen-.12,s.color).name='Kabine · seitlicher Fußsteg';
 const roof=s.seatY+.37;
 const roofMesh=box(cab,0,roof,cabZ,w*.86,.11,cabLen,s.color);
 let vanBody:T.Mesh|undefined;
 // The same CC0 Kenney cab family used by the established yard transporter.
 // Keep the interior separate so opaque windows never obstruct cab view.
 if(type==='van'){
  const cabModel=factoryModel(exterior,'car-delivery-cab',0,r-.05,cabZ,w*.9,roof+.055-(r-.05),cabLen,Math.PI,s.color);
  cabModel.material=new T.MeshLambertMaterial({vertexColors:true,color:new T.Color(s.color).lerp(new T.Color(0xffffff),.68)});
  cabModel.name='Straßenfahrzeug · modellierte CC0 Kabine van';cabModel.userData.ownedMaterial=true;vanBody=cabModel;
  // The original tapered delivery model is narrower/recessed at the lights.
  // This attached fascia spans its front and carries the headlamp assemblies.
  box(exterior,0,s.bedY+.15,frontZ+.09,w*.86,.34,.20,0x34454a).name='Lieferwagen · Scheinwerferträger';
 }else{
  // Use a real faceted shell instead of rescaling the same pickup cab
  // into each HGV. Front panes and fascia lie ahead of the shell faces.
  cabShell(exterior,w*.90,r+.045,roof+.035,frontZ,rearZ,s.color);
  const face=frontZ-.013,glassY=roof-.42;
  box(exterior,0,glassY,face,w*.79,.55,.021,0x203941).name='Windschutzscheibe · Dichtung';
  for(const side of [-1,1])box(exterior,side*w*.196,glassY,face-.018,w*.365,.48,.014,0x56808f).name='Windschutzscheibe · Glasfeld';
  box(exterior,0,glassY,face-.029,.027,.52,.006,0x809699).name='Scheibenmittelsteg';
  const grilleY=s.bedY+.16;
  box(exterior,0,grilleY,face,w*.49,.27,.021,0x293d43).name='Kühlergrill';
  for(let k=0;k<4;k++)box(exterior,0,grilleY-.094+k*.063,face-.017,w*.45,.024,.009,0x84969b);
  box(exterior,0,roof+.069,cabZ,w*.74,.060,cabLen*.83,0x687c80).name='Kabine · Dachblende';
  // Flatbed and recovery truck each have its own roof equipment.
  if(type==='tow'){box(exterior,0,roof+.132,cabZ,.81,.066,.20,metal);for(const side of [-1,1])box(exterior,side*.20,roof+.205,cabZ,.32,.08,.18,0xf0ac30).name='Warnbalken';}
  if(type==='flatbed')for(const side of [-1,1])box(exterior,side*w*.26,roof+.106,cabZ-.20,.19,.05,.13,0xe5c46a).name='Dachmarkierung';
  if(type==='truck')box(exterior,0,roof+.14,cabZ+.11,w*.78,.19,cabLen*.60,s.color).name='Lkw · Windabweiser';
 }
 cab.visible=false;
 // Cab view uses an open frame. No solid glass plane obstructs the
 // driver's sight line; dashboard and two seat backs lie below/behind it.
 for(const side of [-1,1]){
  for(const z of [frontZ+.05,rearZ-.05])box(cab,side*w*.40,(roof+s.bedY+.38)/2,z,.10,roof-s.bedY-.38,.10,s.color);
  box(cab,side*w*.43,s.bedY+.44,cabZ,.07,.55,cabLen*.94,s.color);
  const mirrorZ=frontZ+(type==='van'?.70:.25);
  box(cab,side*w*.455,roof-.34,mirrorZ,.12,.16,.16,metal);
  // Distinct metal mirrors, step and marker lamps fit the original
  // width. The glass, door handle and seam project a few centimetres.
  const x=side*w*.45;
  if(type!=='van'){
   box(exterior,x,roof-.46,cabZ,.018,.51,cabLen*.69,0x263d44).name='Seitenscheibe · Dichtung';
   box(exterior,x+side*.012,roof-.46,cabZ,.008,.45,cabLen*.61,0x507786).name='Seitenscheibe';
  }
  // Attach the handle to the actual curved Kenney side (not its AABB).
  let handleX=x+side*.011,armX=side*w*.405,armWidth=w*.166;
  if(vanBody){
   vanBody.updateMatrixWorld(true);
   const raySide=(y:number,z:number)=>new T.Raycaster(new T.Vector3(side*2,y,z),new T.Vector3(-side,0,0)).intersectObject(vanBody!,true)[0]?.point.x;
   const wall=raySide(s.bedY+.54,cabZ+.12);
   if(wall!==undefined)handleX=wall+side*.004;
   const mirrorWall=raySide(roof-.34,mirrorZ);
   if(mirrorWall!==undefined){
    const inner=Math.abs(mirrorWall)-.035,outer=w*.48;armX=side*(inner+outer)/2;armWidth=outer-inner;
   }else{armX=side*w*.385;armWidth=w*.205;}
  }
  box(exterior,handleX,s.bedY+.54,cabZ+.12,.015,.056,.21,0x273e43).name='Kabinentür · Griff';
  box(exterior,armX,roof-.34,mirrorZ,armWidth,.072,.16,metal).name='Spiegelarm';
  box(exterior,side*w*.48,roof-.34,mirrorZ,.060,.21,.12,0x2e4248).name='Spiegelgehäuse';
  box(exterior,side*w*.48,roof-.34,mirrorZ+.066,.050,.16,.009,0x9fb9be).name='Spiegelfläche';
  box(exterior,side*w*.427,r+.24,cabZ,.13,.09,cabLen*.76,0x293d43).name='Kabinentritt';
  box(exterior,side*w*.427,r+.29,cabZ,.13,.01,cabLen*.72,0x85989c);
  const noseY=s.bedY+.15;
  box(exterior,side*w*.32,noseY,frontZ-.013,.35,.24,.021,0x32454b).name='Scheinwerfer · Rahmen';
  box(exterior,side*w*.32,noseY,frontZ-.030,.29,.18,.011,0xf3e6bd).name='Scheinwerfer';
  box(exterior,side*w*.32,noseY-.119,frontZ-.032,.25,.040,.009,0xe1a445).name='Blinker';
  box(group,side*w*.35,s.bedY-.085,d/2-.022,.30,.19,.035,0x273b42).name='Heckleuchte · Rahmen';
  box(group,side*w*.35,s.bedY-.04,d/2-.001,.245,.075,.007,0xb93b2b).name='Heckleuchte · rot';
  box(group,side*w*.35,s.bedY-.138,d/2-.001,.245,.063,.007,0xe9a94b).name='Heckleuchte · Blinker';
  wheels.push(wheel(group,side*w*.42,-d/2+originalCabLen*.58,r,true));
  wheels.push(wheel(group,side*w*.42,d/2-.85,r,false));
  if(type==='truck')wheels.push(wheel(group,side*w*.42,d/2-1.75,r,false));
 }
 // Dashboard sits beneath the visible forward glass opening.
 const dashZ=frontZ+.17,dashY=s.bedY+.44;
 box(cab,0,dashY,dashZ,w*.76,.15,.27,dark).name='Armaturenbrett';
 box(cab,-w*.20,dashY+.09,dashZ+.073,w*.30,.052,.13,0x486066).name='Instrumententräger';
 for(let j=0;j<3;j++)box(cab,-w*.29+j*w*.095,dashY+.123,dashZ+.095,.069,.022,.06,0xb2c0ba).name='Bordinstrument';
 box(cab,w*.22,dashY+.10,dashZ,.24,.034,.065,0xb1c0ba).name='Lüftungsleiste';
 // Fixed mount tilt and independently rotating spoke wheel preserve the
 // original grip centre; the rotation reflects actual smoothed steering.
 const wheelMount=new T.Group(),steeringWheel=new T.Group();wheelMount.position.set(-w*.19,s.seatY-.27,Math.max(s.seatZ-.46,dashZ+.255));wheelMount.rotation.x=-.60;cab.add(wheelMount);wheelMount.add(steeringWheel);steeringWheel.name='Straßenfahrzeug · bewegliches Lenkrad';
 const steering=new T.Mesh(new T.TorusGeometry(.147,.024,6,16),new T.MeshLambertMaterial({color:dark}));
 steering.name='Straßenfahrzeug · runder Lenkradkranz';roundedFallback(steering,true,true);steering.userData.ownedMaterial=true;steeringWheel.add(steering);
 box(steeringWheel,0,0,0,.26,.035,.036,dark).name='Lenkrad · Querstrebe';
 box(steeringWheel,0,-.065,0,.034,.13,.036,dark).name='Lenkrad · untere Speiche';
 box(steeringWheel,0,0,.014,.083,.075,.046,0x56696b).name='Lenkrad · Nabe';
 const poseHands=cabHands(cab,steeringWheel,.147,new T.Vector3(-w*.19,s.seatY,s.seatZ));
 // A real analogue speed instrument below the driver's sightline. The
 // needle stands at zero at rest and is derived from measured speed.
 const gauge=new T.Group();gauge.name='Straßenfahrzeug · Tacho';cab.add(gauge);
 gauge.position.set(-w*.035,dashY+.168,dashZ+.035);gauge.rotation.x=-.52;
 box(cab,-w*.035,dashY+.098,dashZ+.003,.104,.09,.084,0x3d5155).name='Tacho · Halterung';
 const disk=new T.Mesh(new T.CircleGeometry(.092,20),new T.MeshLambertMaterial({color:0x2b4047}));
 disk.name='Tacho · Scheibe';roundedFallback(disk,true,true);disk.userData.ownedMaterial=true;disk.userData.ownedGeometry=true;gauge.add(disk);
 const rim=new T.Mesh(new T.TorusGeometry(.087,.008,5,20),new T.MeshLambertMaterial({color:0x96a7a8}));rim.name='Tacho · Rand';roundedFallback(rim,true,true);rim.userData.ownedMaterial=true;gauge.add(rim);
 for(let j=0;j<7;j++){const a=1.20-j*.40,x=-Math.sin(a)*.072,y=Math.cos(a)*.072;const tick=box(gauge,x,y,.008,.012,.020,.008,0xd4dbd0);tick.rotation.z=a;tick.name='Tacho · Teilstrich';}
 const speedNeedle=new T.Group();speedNeedle.name='Straßenfahrzeug · echte Tachonadel';speedNeedle.rotation.z=1.2;gauge.add(speedNeedle);
 box(speedNeedle,0,.032,.014,.009,.062,.009,0xe4ad56).name='Tacho · Zeiger';
 box(gauge,0,0,.015,.022,.022,.017,0x778d8e).name='Tacho · Nabe';
 // Keep the driver's original camera in place and both seat models
 // within the cab; the hidden back wall prevents cabin/bed overlap.
 const seatZ=Math.min(s.seatZ+.13,rearZ-.21);
 for(const side of [-1,1]){
  box(cab,side*w*.19,s.seatY-.53,seatZ,.43,.15,.34,0x405359).name='Sitzpolster';
  box(cab,side*w*.19,s.seatY-.26,seatZ+.14,.43,.43,.095,0x52686b).name='Rückenlehne';
 }
 box(group,0,s.bedY+.07,-d/2+.041,w*.87,.16,.078,metal).name='Frontstoßfänger';
 box(group,0,s.bedY-.03,d/2-.043,w*.83,.10,.075,metal).name='Heckstoßfänger';
 // Universal front registration inset and rear loading-frame reflector.
 box(exterior,0,s.bedY+.065,-d/2+.001,.29,.09,.012,0xd6deda).name='Kennzeichenhalter';
 bed.position.set(0,s.bedY,s.bedZ);
 box(bed,0,-.065,0,w*.91,.13,s.deckDepth,metal);
 for(const sign of [-1,1])box(bed,sign*w*.435,.02,0,.04,.12,s.deckDepth,0x8f9c97);
 // Real deck rails and restrained wheel guidance along the existing
 // support surface. All new trim is either flush or outside the cargo
 // envelope, and never changes the support calculation.
 if(type==='tow'||type==='flatbed'){
  for(const side of [-1,1]){
   const railX=side*w*.445;
   box(bed,railX,.08,0,.055,.12,s.deckDepth-.16,0x273f47).name='Deck · Seitenprofil';
   for(let j=0;j<4;j++)box(bed,side*w*.474,.047,-s.deckDepth*.37+j*s.deckDepth*.246,.029,.075,.12,0xd9ae4d).name='Deck · Seitenmarkierung';
   for(let j=0;j<3;j++)box(bed,side*w*.395,-.107,-s.deckDepth*.32+j*s.deckDepth*.32,.15,.10,.17,0x657b7d).name='Deck · Zurröse';
  }
  if(type==='flatbed')for(const side of [-1,1])box(bed,side*w*.455,.36,-s.deckDepth/2+.13,.07,.70,.12,0x637b7d).name='Stirnwandpfosten';
 }
 if(type==='van'||type==='truck'){
  const h=type==='van'?1.26:1.70;
  box(bed,0,h*.5,-s.deckDepth/2+.06,w*.89,h,.12,s.color);
  // Visible open load compartment with side panels and a roof.
  for(const side of [-1,1])box(bed,side*w*.45,h*.5,0,.08,h,s.deckDepth,s.color);
  box(bed,0,h,0,w*.92,.10,s.deckDepth,s.color);
  // Cargo-body panel divisions, loading-frame jambs and real reflectors.
  for(const side of [-1,1]){
   const x=side*(w*.45+.043);
   for(const z of [-s.deckDepth*.3,0,s.deckDepth*.3])box(bed,x,h*.52,z,.022,h*.80,.06,metal);
   box(bed,x,.18,0,.026,.13,s.deckDepth*.94,0xd8d1b5);
   box(bed,side*w*.416,h*.5,s.deckDepth/2-.045,.06,h,.08,0xb8c4c3);
   // Recessed exterior panels and horizontal reflective strip distinguish
   // the truck's tall body from the light delivery van.
   const panelZ=s.deckDepth*.19;
   box(bed,x+side*.006,h*.67,panelZ,.028,h*.28,s.deckDepth*.33,type==='truck'?0x4d6951:0x9d733c).name='Aufbau · Kontrastfeld';
   for(let j=0;j<3;j++)box(bed,x+side*.016,.18,s.deckDepth*(-.34+j*.34),.012,.09,s.deckDepth*.12,0xe8bc58).name='Aufbau · Seitenreflektor';
   box(bed,x+side*.005,h*.90,0,.022,.065,s.deckDepth*.94,0x4d6368).name='Aufbau · Dachleiste';
  }
 }
 const back=s.deckDepth/2;
 bed.add(ramp);ramp.position.set(0,0,back);
 const rampLength=Math.hypot(s.bedY,s.reach);
 box(ramp,0,-.045,rampLength/2,w*.89,.09,rampLength,metal);
 for(const side of [-1,1])box(ramp,side*w*.43,.01,rampLength/2,.035,.045,rampLength,0xc3a24d);
 for(let j=1;j<6;j++)box(ramp,0,.015,j*rampLength/6,w*.82,.035,.07,dark);
 // Tow has winch drum and a cable that lengthens as the wreck approaches.
 let cable:T.Mesh|undefined;
 if(type==='tow'){
  box(bed,0,.24,-back+.24,.79,.42,.42,dark);
  const spool=new T.Mesh(new T.CylinderGeometry(.17,.17,.50,12),new T.MeshLambertMaterial({color:0x988e77}));spool.name='Abschleppwinde · runde Seiltrommel';roundedFallback(spool,true,true);spool.userData.ownedMaterial=true;spool.position.set(0,.28,-back+.45);spool.rotation.z=Math.PI/2;bed.add(spool);
  cable=box(group,0,.5,0,.032,1,.032,0x454c48);cable.visible=false;
 }
 // One bounded draw batch per rigid group, rather than dozens of extra
 // draw calls per vehicle. Preserve moving wheel/ramp/winch meshes.
 batchRigidBoxes(cab,'Kabine · Armaturen und Rahmen',[roofMesh]);
 batchRigidBoxes(exterior,'Fahrzeug · Glas, Beleuchtung und Fahrzeugdetails',[],true);
 if(type!=='van')for(const mesh of exterior.children)if(mesh.userData.stableFaces)mesh.userData.fleetCabDepth=cabZ;
 batchRigidBoxes(bed,'Ladeaufbau · Rahmen und Ladekanten');
 batchRigidBoxes(ramp,'Verladerampe · Stahl und Führung');
 batchRigidBoxes(group,'Fahrzeugrahmen · Chassis und Heckleuchten',cable?[cable]:[]);
 vehicleContactShade(group,w,d,wheels.map(w=>w.axle.position));
 return {group,cab,exterior,roof:roofMesh,bed,ramp,cable,wheels,steeringWheel,speedNeedle,poseHands};
}
function cargoArt(kind:RoadCargoKind){
 const group=new T.Group(),black=0x343d40;
 if(kind==='car'||kind==='wreck'){
  const w=1.59,len=3.62,color=kind==='wreck'?0x8c6b4e:0x467f98;
  // Kenney's canonical wreck extends along X and already contains wheels.
  // Rotate into the road deck's Z axis instead of stretching it sideways
  // or drawing a second overlapping wheel set. Original cargo envelope.
  factoryModel(group,'car-wreck-sedan',0,.007,0,len,1.04,w,Math.PI/2,color);
  if(kind==='wreck'){
   box(group,-.28,.63,-1.33,.88,.14,.78,0xa47949).rotation.y=.29;
   box(group,.34,.44,1.62,.86,.19,.35,black).rotation.x=.17;
  }
 }else if(kind==='boxes'){
  for(let i=0;i<6;i++){const x=(i%2-.5)*.65,z=(Math.floor(i/2)-1)*.74;
   box(group,x,.28,z,.61,.56,.69,0xb69568);
   box(group,x,.568,z,.10,.02,.69,0x7c694e);}
 }else if(kind==='organics'){
  box(group,0,.08,0,1.52,.16,2.30,0x7b735c);
  for(let i=0;i<6;i++){const x=(i%2-.5)*.72,z=(Math.floor(i/2)-1)*.71;
   box(group,x,.38,z,.64,.60,.63,0x567648);box(group,x,.71,z,.69,.10,.68,0x34483e);box(group,x,.43,z+.32,.25,.14,.02,0xc2d4ae);
  }
 }else if(kind==='sealed'){
  box(group,0,.10,0,1.84,.20,2.32,0x596b70);
  for(let i=0;i<6;i++){const x=(i%2-.5)*.80,z=(Math.floor(i/2)-1)*.70;
   box(group,x,.46,z,.72,.52,.63,0xc79a48);box(group,x,.76,z,.76,.10,.67,0x555d5d);box(group,x,.53,z+.32,.42,.21,.016,0xf0d27b);
  }
 }else if(kind==='tires'){
  box(group,0,.08,0,1.48,.16,2.30,0x817257);
  const tireColor=0x303634;
  if(!MAT.has(tireColor))MAT.set(tireColor,new T.MeshLambertMaterial({color:tireColor}));
  for(let i=0;i<12;i++){const ring=new T.Mesh(new T.TorusGeometry(.235,.086,8,20),MAT.get(tireColor)!);ring.name='Fracht · Altreifenring';roundedFallback(ring,false,true);ring.rotation.x=Math.PI/2;ring.position.set((i%2-.5)*.72,.25+Math.floor(i/4)*.19,(Math.floor(i/2)%2-.5)*1.18);group.add(ring);}
 }else if(kind==='rubble'){
  // A heavy covered-sided bulk bin rides on the existing truck deck.
  // The deterministic mineral shapes stay within its walls and load envelope.
  group.userData.fleetCargoContainer=true;
  const floor=box(group,0,.12,0,1.98,.24,2.48,0x6a7475);floor.name='Mineralcontainer · Boden';floor.userData.cargoBinRole='floor';
  // Four joined walls sit exactly on the base; end walls fill the span
  // between side walls, without overlapping corner faces.
  for(const side of [-1,1]){
   const long=box(group,side*.93,.60,0,.12,.72,2.48,0x687678),short=box(group,0,.60,side*1.18,1.74,.72,.12,0x687678);
   long.name=short.name='Mineralcontainer · Wand';
   long.userData.cargoBinRole=short.userData.cargoBinRole='wall';
   long.userData.fleetCargoWallNormal=[side,0,0];short.userData.fleetCargoWallNormal=[0,0,side];
  }
  for(let n=0;n<18;n++){
   const x=(n%3-1)*.52,z=(Math.floor(n/3)%3-1)*.66,y=.37+Math.floor(n/9)*.26;
   const rock=box(group,x,y,z,.42,.26,.50,n%3===0?0xa69886:0x878782);
   rock.rotation.y=(n%5-.2)*.05;rock.name='Mineralcontainer · Inhalt';rock.userData.cargoBinRole='contents';
  }
 }else{
  // The bulky pickup is a real sofa, rotated to fit the existing deck.
  factoryModel(group,'furniture-sofa',0,.007,0,2.15,1.46,1.59,Math.PI/2,0x92725a);
 }
 return group;
}
// Exact authored cargo section in the vertical/forward plane. Our old
// fixed +/- .70 m supports were too short for the real 2.48 m bins:
// as they slid onto a ramp, up to 28 cm of their leading edge sank in.
// Cache the real points/edges once per material, with reusable scratch
// buffers. Edges crossing the deck hinge matter just as much as vertices.
type LoadSection={points:number[];edges:number[];front:number;rear:number;y:Float64Array;z:Float64Array};
const LOAD_SECTIONS=new Map<RoadCargoKind,LoadSection>();
function loadSection(kind:RoadCargoKind,group:T.Group):LoadSection{
 let cached=LOAD_SECTIONS.get(kind);if(cached)return cached;
 group.updateMatrixWorld(true);
 const inverse=group.matrixWorld.clone().invert(),points:number[]=[],edges:number[]=[],ids=new Map<string,number>(),pairs=new Set<string>();
 const local=new T.Vector3(),matrix=new T.Matrix4();
 group.traverse(obj=>{
  if(!(obj instanceof T.Mesh))return;
  const geo=obj.geometry,pos=geo.getAttribute('position');if(!pos)return;
  matrix.multiplyMatrices(inverse,obj.matrixWorld);const localIds:number[]=[];
  for(let i=0;i<pos.count;i++){
   local.fromBufferAttribute(pos,i).applyMatrix4(matrix);
   const key=Math.round(local.y*100000)+':'+Math.round(local.z*100000);
   let idx=ids.get(key);if(idx===undefined){idx=points.length/2;ids.set(key,idx);points.push(local.y,local.z);}localIds.push(idx);
  }
  const edge=(a:number,b:number)=>{a=localIds[a];b=localIds[b];if(a===b)return;const key=Math.min(a,b)+':'+Math.max(a,b);if(!pairs.has(key)){pairs.add(key);edges.push(a,b);}};
  const count=geo.index?.count??pos.count;
  for(let j=0;j+2<count;j+=3){const a=geo.index?geo.index.getX(j):j,b=geo.index?geo.index.getX(j+1):j+1,c=geo.index?geo.index.getX(j+2):j+2;edge(a,b);edge(b,c);edge(c,a);}
 });
 let minY=Infinity,front=Infinity,rear=-Infinity;
 for(let i=0;i<points.length;i+=2)minY=Math.min(minY,points[i]);
 for(let i=0;i<points.length;i+=2)if(points[i]<=minY+.07){front=Math.min(front,points[i+1]);rear=Math.max(rear,points[i+1]);}
 cached={points,edges,front,rear,y:new Float64Array(points.length/2),z:new Float64Array(points.length/2)};
 LOAD_SECTIONS.set(kind,cached);return cached;
}
function rampCargoHeight(section:LoadSection,rotation:number,z:number,rear:number,reach:number,bedY:number){
 const end=rear+reach,ca=Math.cos(rotation),si=Math.sin(rotation);
 // Raised guide bars are about 3 cm above the plate. Stay slightly
 // above their surface while still settling exactly onto the flat deck.
 const step=.14,lift=.034;
 const surface=(q:number)=>bedY*clamp01((end-q)/reach)+Math.max(0,Math.min(lift,(q-rear)*lift/step,(end-q)*lift/step));
 let required=-Infinity;
 for(let i=0,j=0;i<section.points.length;i+=2,j++){
  const y=section.points[i],p=section.points[i+1];
  section.y[j]=ca*y-si*p;section.z[j]=z+si*y+ca*p;
  required=Math.max(required,surface(section.z[j])-section.y[j]);
 }
 // A triangle edge can straddle a break in the support plane. Check
 // intersections with each profile kink, not only the endpoints.
 for(let i=0;i<section.edges.length;i+=2){
  const a=section.edges[i],b=section.edges[i+1],az=section.z[a],bz=section.z[b],lo=Math.min(az,bz),hi=Math.max(az,bz);
  if(hi-lo<1e-8)continue;
  for(const at of [rear,rear+step,end-step,end])if(at>lo&&at<hi){
   const t=(at-az)/(bz-az),y=section.y[a]+(section.y[b]-section.y[a])*t;
   required=Math.max(required,surface(at)-y);
  }
 }
 return required;
}
export class RoadFleet{
 readonly model=new T.Group();
 private typeValue:RoadVehicle='van';
 private art:Art;
 private cargoModel?:T.Group;
 private cargoSection?:LoadSection;
 private cargoValue:RoadCargo|null=null;
 private phaseValue:RoadPhase='idle';
 private loadingTime=0;
 private completed:RoadResult|null=null;
 private drivingValue=false;
 private cabView=false;
 speed=0;
 private steering=0;
 constructor(scene:T.Scene,spawn:RoadPose={x:245,z:23,yaw:-Math.PI/2}){
  this.art=build('van');this.model.add(this.art.group);scene.add(this.model);this.setPose(spawn);this.poseCargo(1);
 }
 get type(){return this.typeValue;}
 get spec(){return ROAD_VEHICLES[this.typeValue];}
 setCabView(inCab:boolean){this.cabView=inCab;this.art.cab.visible=inCab;this.art.exterior.visible=!inCab;this.art.roof.visible=!inCab;this.syncCabControls();}
 private syncCabControls(){this.art.steeringWheel.rotation.z=this.steering===0?0:-this.steering*1.4;this.art.speedNeedle.rotation.z=1.2-2.4*T.MathUtils.clamp(Math.abs(this.speed)/this.spec.maxSpeed,0,1);this.art.poseHands(this.cabView&&this.driving);}
 get driving(){return this.drivingValue;}
 get cargo(){return this.cargoValue?{...this.cargoValue}:null;}
 get phase(){return this.phaseValue;}
 get pose():RoadPose{return {x:this.model.position.x,z:this.model.position.z,yaw:this.model.rotation.y};}
 private setPose(p:RoadPose){this.model.position.set(p.x,0,p.z);this.model.rotation.y=normYaw(p.yaw);}
 private validPose(p:RoadPose){return Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(p.yaw)&&Math.abs(p.x)<2000&&Math.abs(p.z)<2000;}
 private replace(type:RoadVehicle){
  if(type===this.type)return;
  this.model.remove(this.art.group);
  this.art.group.traverse(o=>{if(o instanceof T.Mesh){if(!o.userData.fallbackMaterial||o.userData.ownedGeometry)o.geometry.dispose();if(o.userData.ownedMaterial)(o.material as T.Material).dispose();}});
  this.typeValue=type;this.art=build(type);this.model.add(this.art.group);this.setCabView(this.cabView);
 }
 select(type:RoadVehicle,available:RoadAvailable,spawn:RoadPose=this.pose){
  if(!validType(type)||this.driving||this.cargoValue||this.phase!=='idle'||Math.abs(this.speed)>.05||!this.validPose(spawn))return false;
  const s=ROAD_VEHICLES[type];
  if(!available(spawn.x,spawn.z,s.width,s.depth,spawn.yaw,this.pose))return false;
  this.replace(type);this.setPose(spawn);this.poseCargo(1);return true;
 }
 enter(player:{x:number,z:number}){
  const p=this.pose,s=this.spec;
  if(this.driving||this.phase!=='idle'||Math.abs(this.speed)>.10||!Number.isFinite(player.x)||!Number.isFinite(player.z))return false;
  // A door is at the cab, not the rear loading ramp.
  const c=Math.cos(p.yaw),si=Math.sin(p.yaw);
  const dx=player.x-p.x,dz=player.z-p.z;
  const localX=dx*c-dz*si,localZ=dx*si+dz*c;
  if(Math.abs(localX)>s.width/2+1.4||Math.abs(localZ-s.seatZ)>1.85)return false;
  this.drivingValue=true;this.steering=0;this.syncCabControls();return true;
 }
 exit(available:(x:number,z:number)=>boolean){
  if(!this.driving||Math.abs(this.speed)>.1||this.phase!=='idle')return null;
  const p=this.pose,s=this.spec,c=Math.cos(p.yaw),si=Math.sin(p.yaw);
  for(const side of [-1,1])for(const pad of [.55,.85,1.2]){
   const xLocal=side*(s.width/2+pad),zLocal=s.seatZ;
   const x=p.x+xLocal*c+zLocal*si,z=p.z-xLocal*si+zLocal*c;
   if(available(x,z)){this.drivingValue=false;this.steering=0;this.speed=0;this.setCabView(false);return new T.Vector3(x,0,z);}
  }
  return null;
 }
 update(dt:number,throttle:number,steer:number,available:RoadAvailable){
  if(!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(dt,.25);
  if(this.phase!=='idle'){this.speed=0;this.steering=0;this.syncCabControls();this.advanceCargo(dt);return;}
  if(!this.driving){this.speed=0;this.steering=0;this.syncCabControls();return;}
  throttle=input(throttle);steer=input(steer);
  const spec=this.spec,light=this.type==='van',desired=throttle>=0?throttle*spec.maxSpeed:throttle*kmh(light?25:18);
  const before=this.speed;
  this.speed=driveSpeed(before,desired,dt,light?5.4:3.3,light?7.2:6.4,light?10:8);
  this.steering=smoothSteering(this.steering,steer,dt);
  // Subdivide translation and steering, so a long tick cannot tunnel through
  // narrow gates or let the rear swing through a wall during turns.
  const yawDelta=turnDelta(this.steering,this.speed,Math.max(2,spec.depth*.67),dt);
  const distance=this.speed*dt,steps=Math.max(1,Math.ceil(Math.max(Math.abs(distance)/.12,Math.abs(yawDelta)*spec.depth/.12)));
  let accepted=0;
  for(let i=0;i<steps;i++){
   const old=this.pose,yaw=normYaw(old.yaw+yawDelta/steps);
   const mid=old.yaw+normYaw(yaw-old.yaw)*.5,x=old.x-Math.sin(mid)*distance/steps,z=old.z-Math.cos(mid)*distance/steps;
   if(!available(x,z,spec.width,spec.depth,yaw,old)){this.speed=0;break;}
   this.setPose({x,z,yaw});accepted+=distance/steps;
  }
  for(const wheel of this.art.wheels){wheel.axle.rotation.y=wheel.front?-this.steering*.35:0;wheel.tire.rotation.x-=accepted/wheel.radius;}
  this.syncCabControls();
 }
 private clearCargoArt(){
  if(!this.cargoModel)return;
  this.model.remove(this.cargoModel);this.cargoModel.traverse(o=>{if(o instanceof T.Mesh&&(!o.userData.fallbackMaterial||o.userData.ownedGeometry))o.geometry.dispose();});
  this.cargoModel=undefined;this.cargoSection=undefined;
 }
 private renderCargo(c:RoadCargo){this.clearCargoArt();this.cargoValue={...c};this.cargoModel=cargoArt(c.kind);this.cargoSection=loadSection(c.kind,this.cargoModel);this.model.add(this.cargoModel);}
 private checkLoadingSpace(available?:RoadAvailable){
  if(!available)return true;
  const p=this.pose,s=this.spec;
  const extension=s.reach+2.2,c=Math.cos(p.yaw),si=Math.sin(p.yaw);
  // Check the footprint of the actual loading envelope in small steps;
  // the root callback can reject obstacles, invalid roads and boundaries.
  for(let n=.4;n<=extension+.39;n+=.4){
   const e=Math.min(n,extension),x=p.x+si*e/2,z=p.z+c*e/2;
   if(!available(x,z,s.width,s.depth+e,p.yaw,p))return false;
  }
  return true;
 }
 startLoad(cargo:RoadCargo,available?:RoadAvailable){
  if(!validCargo(cargo)||cargo.vehicle!==this.type||this.cargoValue||this.phase!=='idle'||this.completed||Math.abs(this.speed)>.05||this.driving||!this.checkLoadingSpace(available))return false;
  this.renderCargo(cargo);this.phaseValue='loading';this.loadingTime=0;this.poseCargo(0);return true;
 }
 startUnload(jobId:string,available?:RoadAvailable){
  if(!this.cargoValue||this.cargoValue.jobId!==jobId||this.phase!=='idle'||this.completed||Math.abs(this.speed)>.05||this.driving||!this.checkLoadingSpace(available))return false;
  this.phaseValue='unloading';this.loadingTime=0;this.poseCargo(1);return true;
 }
 private poseCargo(progress:number){
  const s=this.spec,b=this.art.bed,ramp=this.art.ramp,car=this.cargoModel,cable=this.art.cable;
  // Load/unload is reversible: ramp lowers first, cargo winches/slides in,
  // then ramp is stowed. Cargo sits on deck before the vehicle can drive.
  const open=progress<.2?smooth(progress/.2):progress>.8?smooth((1-progress)/.2):1;
  const closedAngle=-Math.PI/2,downAngle=Math.atan2(s.bedY,s.reach);
  ramp.rotation.x=closedAngle+(downAngle-closedAngle)*open;
  const compact=Math.min(1,(this.type==='truck'?1.65:this.type==='van'?1.22:1.0)/Math.hypot(s.bedY,s.reach));
  ramp.scale.z=compact+(1-compact)*open;
  const t=smooth((progress-.2)/.6);
  if(car){
   const rear=s.bedZ+s.deckDepth/2,groundZ=rear+s.reach+1.95;
   // Front and rear axles separately sample ramp/deck/ground support.
   // The body tilts only while its wheels are on different heights.
   const z=t>=1?s.bedZ:groundZ+(s.bedZ-groundZ)*t;
   const section=this.cargoSection!;
   const support=(q:number)=>s.bedY*clamp01((rear+s.reach-q)/s.reach);
   const front=support(z+section.front),back=support(z+section.rear),span=Math.max(.1,section.rear-section.front);
   const tilt=Math.atan2(front-back,span);
   const nominal=front+(back-front)*(-section.front/span);
   const actual=t>0&&t<1?Math.max(nominal,rampCargoHeight(section,tilt,z,rear,s.reach,s.bedY)):t===1?s.bedY:0;
   car.position.set(0,actual,z);
   car.rotation.x=tilt;
   if(cable){
    const start=new T.Vector3(0,s.bedY+.28,s.bedZ-s.deckDepth/2+.45);
    const end=new T.Vector3(0,car.position.y+.37,car.position.z-1.25);
    const delta=end.clone().sub(start);
    cable.position.copy(start).addScaledVector(delta,.5);cable.scale.y=Math.max(.01,delta.length());
    cable.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
   }
  }
  // The van and truck have real opaque side walls, roof and a stowed
  // rear ramp. A fully enclosed load is not visible from outside. Keep
  // the model/state, but skip drawing it until the ramp actually opens.
  // Tow and flatbed cargo remains visible at all times.
  if(car)car.visible=!(t===1&&open<.005&&(this.type==='truck'||this.type==='van'));
  if(cable)cable.visible=!!car&&open>.05&&t<.999;
  // Deck stays level; the hinged loading ramp and winch do the work.
  b.rotation.x=0;
 }
 advanceCargo(dt:number){
  if(this.phase==='idle'||!this.cargoValue||!Number.isFinite(dt)||dt<=0)return;
  this.loadingTime=Math.min(4.8,this.loadingTime+Math.min(dt,.25));
  const t=this.loadingTime/4.8;
  this.poseCargo(this.phase==='loading'?t:1-t);
  if(t>=1){
   const cargo={...this.cargoValue},action=this.phase==='loading'?'loaded':'unloaded';
   if(action==='unloaded'){this.clearCargoArt();this.cargoValue=null;}
   this.phaseValue='idle';this.loadingTime=0;this.poseCargo(1);this.completed={action,cargo};
  }
 }
 takeCompleted(){const result=this.completed;this.completed=null;return result;}
 serialize(){
  // Snapshot always describes a stable state: interrupted loading returns to
  // unladen, interrupted unloading restores the previously carried cargo.
  return {type:this.type,...this.pose,cargo:this.phase==='loading'?null:this.cargo};
 }
 restore(value:unknown,available:RoadAvailable){
  if(!value||typeof value!=='object')return false;
  const v=value as {type:RoadVehicle;x:number;z:number;yaw:number;cargo:RoadCargo|null};
  if(!validType(v.type)||!this.validPose(v)||v.cargo!==null&&(!validCargo(v.cargo)||v.cargo.vehicle!==v.type))return false;
  const s=ROAD_VEHICLES[v.type];
  if(!available(v.x,v.z,s.width,s.depth,v.yaw,this.pose))return false;
  this.clearCargoArt();this.cargoValue=null;this.phaseValue='idle';this.completed=null;this.loadingTime=0;this.speed=0;this.steering=0;this.drivingValue=false;this.setCabView(false);
  this.replace(v.type);this.setPose(v);if(v.cargo)this.renderCargo(v.cargo);this.poseCargo(1);return true;
 }
}
