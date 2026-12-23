import * as T from 'three';
import {kmh,input,smoothSteering,turnDelta,driveSpeed} from './drive-motion';
import {factoryModel} from './factory-art';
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
type Art={group:T.Group;cab:T.Group;exterior:T.Group;roof:T.Mesh;bed:T.Group;ramp:T.Group;cable?:T.Mesh;wheels:Wheel[]};
const MAT=new Map<number,T.MeshLambertMaterial>();
function box(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number){
 let m=MAT.get(c);if(!m){m=new T.MeshLambertMaterial({color:c});MAT.set(c,m);}
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);
 mesh.position.set(x,y,z);p.add(mesh);return mesh;
}
function wheel(p:T.Object3D,x:number,z:number,r:number,front:boolean):Wheel{
 const axle=new T.Group(),tire=new T.Group();p.add(axle);axle.position.set(x,r,z);axle.add(tire);
 factoryModel(tire,r>.40?'car-wheel-truck':'car-wheel-pickup',0,-r,0,.23,r*2,r*2,x<0?Math.PI:0,0x272c30);
 return {axle,tire,front,radius:r};
}
function build(type:RoadVehicle):Art{
 const s=ROAD_VEHICLES[type],group=new T.Group(),cab=new T.Group(),exterior=new T.Group(),bed=new T.Group(),ramp=new T.Group(),wheels:Wheel[]=[];
 group.add(cab,exterior,bed);const w=s.width,d=s.depth,metal=0x4f5e62,dark=0x263337;
 const cabLen=type==='van'?1.65:1.70,cabZ=-d/2+cabLen*.5;
 const r=type==='van'?.34:.45;
 box(group,0,r+.16,0,w*.86,.24,d*.91,dark);
 box(cab,0,s.bedY+.18,cabZ,w*.88,.73,cabLen,s.color);
 const roof=s.seatY+.37;
 const roofMesh=box(cab,0,roof,cabZ,w*.86,.11,cabLen,s.color);
 // The same CC0 Kenney cab family used by the established yard transporter.
 // Keep the interior separate so opaque windows never obstruct cab view.
 const nose=type==='van'?'car-delivery-cab':'car-pickup-cab';
 const cabModel=factoryModel(exterior,nose,0,r-.05,cabZ,w*.9,roof+.055-(r-.05),cabLen*.98,Math.PI,s.color);
 cabModel.material=new T.MeshLambertMaterial({vertexColors:true,color:new T.Color(s.color).lerp(new T.Color(0xffffff),.68)});
 cabModel.name='Straßenfahrzeug · modellierte Kabine '+type;cabModel.userData.ownedMaterial=true;cab.visible=false;
 // Open frame and translucent glass avoid blocked first-person view.
 for(const sign of [-1,1]){
  for(const z of [cabZ-cabLen*.43,cabZ+cabLen*.43])
   box(cab,sign*w*.40,(roof+s.bedY+.38)/2,z,.10,roof-s.bedY-.38,.12,s.color);
  box(cab,sign*w*.43,s.bedY+.44,cabZ,.10,.55,cabLen*.94,s.color);
  box(cab,sign*w*.27,s.bedY+.13,-d/2+.045,.28,.22,.09,0xf4e1b3);
  box(exterior,sign*w*.27,s.bedY+.13,-d/2+.043,.28,.18,.076,0xf4e1b3);
  box(group,sign*w*.34,s.bedY-.10,d/2-.015,.23,.14,.06,0xb13328);
  box(cab,sign*w*.45,roof-.34,cabZ-.42,.13,.16,.23,metal);
  wheels.push(wheel(group,sign*w*.42,-d/2+cabLen*.58,r,true));
  wheels.push(wheel(group,sign*w*.42,d/2-.85,r,false));
  if(type==='truck')wheels.push(wheel(group,sign*w*.42,d/2-1.75,r,false));
 }
 box(cab,0,s.bedY+.42,cabZ-cabLen*.28,w*.70,.13,.33,dark);
 const steering=new T.Mesh(new T.TorusGeometry(.147,.024,6,16),new T.MeshLambertMaterial({color:dark}));
 steering.position.set(-w*.19,s.seatY-.27,s.seatZ-.46);steering.rotation.x=-.60;cab.add(steering);
 box(cab,0,s.seatY-.5,s.seatZ+.25,.48,.18,.52,0x3f4b4e);
 box(group,0,s.bedY+.1,-d/2+.035,w*.86,.19,.07,metal);
 box(exterior,0,s.bedY+.38,-d/2+.041,w*.47,.19,.052,dark);
 for(let i=-2;i<=2;i++)box(exterior,i*w*.079,s.bedY+.38,-d/2+.011,.032,.14,.011,0x9cacaa);
 bed.position.set(0,s.bedY,s.bedZ);
 box(bed,0,-.065,0,w*.91,.13,s.deckDepth,metal);
 for(const sign of [-1,1])box(bed,sign*w*.42,.02,0,.06,.12,s.deckDepth,0x8f9c97);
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
  }
 }
 const back=s.deckDepth/2;
 bed.add(ramp);ramp.position.set(0,0,back);
 const rampLength=Math.hypot(s.bedY,s.reach);
 box(ramp,0,-.045,rampLength/2,w*.83,.09,rampLength,metal);
 for(const side of [-1,1])box(ramp,side*w*.38,.01,rampLength/2,.055,.045,rampLength,0xc3a24d);
 for(let j=1;j<6;j++)box(ramp,0,.015,j*rampLength/6,w*.82,.035,.07,dark);
 // Tow has winch drum and a cable that lengthens as the wreck approaches.
 let cable:T.Mesh|undefined;
 if(type==='tow'){
  box(bed,0,.24,-back+.24,.79,.42,.42,dark);
  const spool=new T.Mesh(new T.CylinderGeometry(.17,.17,.50,12),new T.MeshLambertMaterial({color:0x988e77}));spool.position.set(0,.28,-back+.45);spool.rotation.z=Math.PI/2;bed.add(spool);
  cable=box(group,0,.5,0,.032,1,.032,0x454c48);cable.visible=false;
 }
 return {group,cab,exterior,roof:roofMesh,bed,ramp,cable,wheels};
}
function cargoArt(kind:RoadCargoKind){
 const group=new T.Group(),black=0x343d40;
 if(kind==='car'||kind==='wreck'){
  const w=1.59,len=3.62,color=kind==='wreck'?0x8c6b4e:0x467f98;
  factoryModel(group,'car-wreck-sedan',0,.12,0,w,.98,len,Math.PI,color);
  // The wheel datum stays identical to the loading ramp's support model.
  for(const side of [-1,1])for(const z of [-1.12,1.12])wheel(group,side*.74,z,.31,false);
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
  for(let i=0;i<12;i++){const ring=new T.Mesh(new T.TorusGeometry(.235,.086,8,20),MAT.get(tireColor)!);ring.rotation.x=Math.PI/2;ring.position.set((i%2-.5)*.72,.25+Math.floor(i/4)*.19,(Math.floor(i/2)%2-.5)*1.18);group.add(ring);}
 }else if(kind==='rubble'){
  // A heavy covered-sided bulk bin rides on the existing truck deck.
  // The deterministic mineral shapes stay within its walls and load envelope.
  box(group,0,.12,0,1.94,.24,2.48,0x6a7475);
  for(const side of [-1,1]){box(group,side*.93,.54,0,.12,.84,2.48,0x687678);box(group,0,.54,side*1.18,1.82,.84,.12,0x687678);}
  for(let n=0;n<18;n++){const x=(n%3-1)*.52,z=(Math.floor(n/3)%3-1)*.66,y=.35+Math.floor(n/9)*.29;box(group,x,y,z,.46,.26,.53,n%3===0?0xa69886:0x878782).rotation.y=(n%5-.2)*.11;}
 }else{
  box(group,0,.39,0,1.72,.70,2.27,0x92725a);
  box(group,0,.88,-.83,1.72,.94,.55,0xa1866c);
  for(const sign of [-1,1])box(group,sign*.79,.66,.18,.25,.79,1.57,0x9a7c65);
  box(group,0,.82,1.58,1.65,1.63,.48,0xb28f65);
 }
 return group;
}
export class RoadFleet{
 readonly model=new T.Group();
 private typeValue:RoadVehicle='van';
 private art:Art;
 private cargoModel?:T.Group;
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
 setCabView(inCab:boolean){this.cabView=inCab;this.art.cab.visible=inCab;this.art.exterior.visible=!inCab;this.art.roof.visible=!inCab;}
 get driving(){return this.drivingValue;}
 get cargo(){return this.cargoValue?{...this.cargoValue}:null;}
 get phase(){return this.phaseValue;}
 get pose():RoadPose{return {x:this.model.position.x,z:this.model.position.z,yaw:this.model.rotation.y};}
 private setPose(p:RoadPose){this.model.position.set(p.x,0,p.z);this.model.rotation.y=normYaw(p.yaw);}
 private validPose(p:RoadPose){return Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(p.yaw)&&Math.abs(p.x)<2000&&Math.abs(p.z)<2000;}
 private replace(type:RoadVehicle){
  if(type===this.type)return;
  this.model.remove(this.art.group);
  this.art.group.traverse(o=>{if(o instanceof T.Mesh){if(!o.userData.fallbackMaterial)o.geometry.dispose();if(o.userData.ownedMaterial)(o.material as T.Material).dispose();}});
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
  this.drivingValue=true;this.steering=0;return true;
 }
 exit(available:(x:number,z:number)=>boolean){
  if(!this.driving||Math.abs(this.speed)>.1||this.phase!=='idle')return null;
  const p=this.pose,s=this.spec,c=Math.cos(p.yaw),si=Math.sin(p.yaw);
  for(const side of [-1,1])for(const pad of [.55,.85,1.2]){
   const xLocal=side*(s.width/2+pad),zLocal=s.seatZ;
   const x=p.x+xLocal*c+zLocal*si,z=p.z-xLocal*si+zLocal*c;
   if(available(x,z)){this.drivingValue=false;this.steering=0;this.setCabView(false);this.speed=0;return new T.Vector3(x,0,z);}
  }
  return null;
 }
 update(dt:number,throttle:number,steer:number,available:RoadAvailable){
  if(!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(dt,.25);
  if(this.phase!=='idle'){this.speed=0;this.steering=0;this.advanceCargo(dt);return;}
  if(!this.driving){this.speed=0;this.steering=0;return;}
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
 }
 private clearCargoArt(){
  if(!this.cargoModel)return;
  this.model.remove(this.cargoModel);this.cargoModel.traverse(o=>{if(o instanceof T.Mesh&&!o.userData.fallbackMaterial)o.geometry.dispose();});
  this.cargoModel=undefined;
 }
 private renderCargo(c:RoadCargo){this.clearCargoArt();this.cargoValue={...c};this.cargoModel=cargoArt(c.kind);this.model.add(this.cargoModel);}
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
   const axle=this.cargoValue?.kind==='car'||this.cargoValue?.kind==='wreck'?1.12:.70;
   const support=(q:number)=>s.bedY*clamp01((rear+s.reach-q)/s.reach);
   const front=support(z-axle),back=support(z+axle);
   car.position.set(0,(front+back)/2,z);
   car.rotation.x=Math.atan2(front-back,axle*2);
   if(cable){
    const start=new T.Vector3(0,s.bedY+.28,s.bedZ-s.deckDepth/2+.45);
    const end=new T.Vector3(0,car.position.y+.37,car.position.z-1.25);
    const delta=end.clone().sub(start);
    cable.position.copy(start).addScaledVector(delta,.5);cable.scale.y=Math.max(.01,delta.length());
    cable.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
   }
  }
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
