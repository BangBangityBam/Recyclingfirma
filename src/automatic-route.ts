import {vehicleContactShade} from './vehicle-contact-shade';
import {stableBoxFaces,faceGeometry,type StaticBox} from './stable-box-faces';
import {roundedFallback} from './round-motion';
import * as T from 'three';
import {outsideSpace} from './customer-world';
import type {RoadAvailable,RoadPose} from './road-fleet';
export const AUTO_TRUCK_SPEC={width:2.42,depth:7.45,height:3.1} as const;
export const AUTO_TRIP_SECONDS=180;
// Actual annular tire, not a solid cylinder with a silver circle painted
// on top. The existing hub occupies the genuine bore; no Canvas painter
// overlap between the tire cap and near hub face. Shared across six axles.
const autoTireGeometry=/* @__PURE__ */new T.LatheGeometry([new T.Vector2(.238,-.13),new T.Vector2(.45,-.13),new T.Vector2(.45,.13),new T.Vector2(.238,.13),new T.Vector2(.238,-.13)],14);
const autoRimGeometry=/* @__PURE__ */new T.CylinderGeometry(.24,.24,.28,12);
const autoTirePaint=/* @__PURE__ */new T.MeshLambertMaterial({color:0x282f32});
const autoRimPaint=/* @__PURE__ */new T.MeshLambertMaterial({color:0x899393});
export type AutoRouteStatus='loading'|'outbound'|'unloading'|'returning'|'parked';
export type AutomaticPose=RoadPose&{cargo:number;status:AutoRouteStatus;speed:number;progress:number};
type XY={x:number;z:number};
type Sample=XY&{distance:number};
const clamp=(v:number,l:number,h:number)=>Math.min(h,Math.max(l,v));
const dist=(a:XY,b:XY)=>Math.hypot(a.x-b.x,a.z-b.z);
const lerp=(a:XY,b:XY,t:number):XY=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const angle=(dx:number,dz:number)=>Math.atan2(-dx,-dz);
// Build arc-length lookup once. Every corner uses a tangent quadratic turn;
// pose geometry is independent of frame rate, save/load, or blocked time.
function rounded(points:readonly XY[],radius=5){
 const path:Sample[]=[];
 const append=(p:XY)=>{const before=path.at(-1),d=before?dist(before,p):0;if(!before||d>.00001)path.push({...p,distance:(before?.distance??0)+d});};
 append(points[0]);
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1];
  const r=Math.min(radius,dist(a,b)*.44,dist(b,c)*.44);
  const from=lerp(b,a,r/dist(a,b)),to=lerp(b,c,r/dist(b,c));
  append(from);
  for(let j=1;j<=40;j++){const t=j/40;append(lerp(lerp(from,b,t),lerp(b,to,t),t));}
 }
 append(points.at(-1)!);
 const length=path.at(-1)!.distance;
 function at(d:number){
  d=clamp(d,0,length);
  let lo=0,hi=path.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(path[m].distance<=d)lo=m;else hi=m;}
  const a=path[lo],b=path[hi],t=clamp((d-a.distance)/(b.distance-a.distance),0,1);
  return lerp(a,b,t);
 }
 return {length,at,pose(d:number){const p=at(d),a=at(d-.10),b=at(d+.10);return {...p,yaw:angle(b.x-a.x,b.z-a.z)};}};
}
const p=(x:number,z:number):XY=>({x,z});
// North-east exit from the satellite's separate loading berth, westbound
// lane on the main road, and a north-side logistics turnaround. The marked
// customer bays at (1300,95) and (1180,7.5) stay available for manual work.
const OUT=rounded([p(1290,82),p(1302.5,82),p(1302.5,4.8),p(1200,4.8),p(1200,-8),p(1174,-8)]);
const BACK=rounded([p(1174,-8),p(1160,-8),p(1160,-1),p(1200,-1),p(1200,4.8),p(1215,4.8),p(1235,10.2),p(1297.5,10.2),p(1297.5,88),p(1283,88),p(1283,82),p(1290,82)]);
function travel(path:typeof OUT,elapsed:number,duration:number){
 // Smooth acceleration/braking over 2.5 seconds while preserving exact
 // total distance. The vehicle's indicated speed is its actual derivative.
 const ramp=2.5,t=clamp(elapsed,0,duration),v=path.length/(duration-ramp);
 const d=t<ramp?v*t*t/(2*ramp):t>duration-ramp?path.length-v*(duration-t)**2/(2*ramp):v*(t-ramp/2);
 const speed=t<ramp?v*t/ramp:t>duration-ramp?v*(duration-t)/ramp:v;
 return {...path.pose(d),speed,progress:d};
}
export function automaticPose(remainingSeconds:number):AutomaticPose{
 const t=AUTO_TRIP_SECONDS-clamp(Number.isFinite(remainingSeconds)?remainingSeconds:AUTO_TRIP_SECONDS,0,AUTO_TRIP_SECONDS);
 if(t<8)return {...OUT.pose(0),speed:0,progress:0,cargo:0,status:'parked'};
 if(t<85)return {...travel(OUT,t-8,77),cargo:0,status:'outbound'};
 if(t<95)return {...OUT.pose(OUT.length),speed:0,progress:OUT.length,cargo:clamp((t-86)/7,0,1),status:'loading'};
 if(t<172){const r=travel(BACK,t-95,77);return {...r,progress:OUT.length+r.progress,cargo:1,status:'returning'};}
 return {...BACK.pose(BACK.length),speed:0,progress:OUT.length+BACK.length,cargo:clamp((180-t)/8,0,1),status:t<180?'unloading':'parked'};
}
function onRoad(p:RoadPose){
 const {width:w,depth:d}=AUTO_TRUCK_SPEC,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 // The truck occupies a real rectangle, not just a center point. Test the
 // corners and intermediate edge points on the actual paved union.
 for(const x of [-w/2,0,w/2])for(const z of [-d/2,-d/4,0,d/4,d/2])
  if(outsideSpace(p.x+x*c+z*s,p.z-x*s+z*c,.03)!==true)return false;
 return true;
}
export class AutomaticRoute{
 readonly model=new T.Group();
 readonly spec=AUTO_TRUCK_SPEC;
 private readonly load=new T.Group();
 private readonly wheels:T.Group[]=[];
 private readonly boxes:T.Mesh[]=[];
 private readonly statusLamp:T.MeshBasicMaterial;
 private readonly tailLamp:T.MeshBasicMaterial;
 private lastRemaining=180;
 private blockedValue=false;
 constructor(scene:T.Scene){
  scene.add(this.model);this.model.name='Automatischer Lkw';
  const m=new Map<number,T.MeshLambertMaterial>();
  const box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>{
   let material=m.get(color);if(!material){material=new T.MeshLambertMaterial({color});m.set(color,material);}
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  };
  const blue=0x537c82,steel=0x47565a,dark=0x2e3537;
  box(this.model,0,.68,0,2.16,.28,7.12,dark);
  box(this.model,0,1.18,-2.6,2.24,1.14,1.82,blue);
  box(this.model,0,2.18,-2.6,2.24,1.12,1.82,blue);
  box(this.model,0,2.27,-3.516,1.98,.79,.06,0x42606a);
  for(const side of [-1,1]){
   box(this.model,side*1.125,2.27,-2.70,.035,.79,1.15,0x42606a);
   box(this.model,side*.72,1.02,-3.54,.43,.21,.06,0xe8e2b4);
   for(const z of [-2.45,1.55,2.72]){
    const axle=new T.Group();this.model.add(axle);axle.position.set(side*1.06,.45,z);
    const rubber=new T.Mesh(autoTireGeometry,autoTirePaint);
    const rim=new T.Mesh(autoRimGeometry,autoRimPaint);
    rubber.name='Anlagen-Lkw · Rundreifen';rim.name='Anlagen-Lkw · Rundfelge';roundedFallback(rubber);roundedFallback(rim);rubber.rotation.z=Math.PI/2;rim.rotation.z=Math.PI/2;axle.add(rubber,rim);this.wheels.push(axle);
   }
  }
  box(this.model,0,1.12,.74,2.24,.16,5.55,steel);
  for(const side of [-1,1]){
   box(this.model,side*1.06,1.44,.74,.14,.55,5.55,blue);
   box(this.model,side*1.06,1.78,.74,.10,.10,5.55,0xd9b45c);
  }
  box(this.model,0,1.49,3.48,2.20,.65,.14,blue);
  box(this.model,0,1.45,-1.98,2.2,.65,.14,blue);
  // Individual industrial tractor details stay on the fixed chassis.
  // One rigid colored batch keeps the automatic driver's art economical.
  const parts:StaticBox[]=[],p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});
  p(0,1.52,-3.542,1.56,.50,.038,0x344850);for(let j=0;j<4;j++)p(0,1.36+j*.10,-3.568,1.37,.035,.021,0x849899);
  p(0,.83,-3.581,2.20,.18,.12,0x34434b);p(0,1.03,-3.579,.42,.14,.019,0xc0c6b1);
  p(0,2.27,-3.556,.053,.75,.028,0x344a52);p(0,2.72,-3.54,2.16,.072,.10,steel);
  for(const side of [-1,1]){
   p(side*1.15,2.27,-2.74,.027,.79,.052,0x304850);
   p(side*1.151,1.56,-2.67,.033,.063,.30,0x9eb3ac);
   p(side*1.128,.81,-1.99,.13,.11,.47,steel);
   p(side*1.152,.69,-1.99,.10,.08,.42,0x344951);
   p(side*1.151,2.14,-3.20,.09,.074,.29,0x435a63);p(side*1.178,2.26,-3.19,.053,.29,.17,0x263c47);
   p(side*1.09,.98,2.12,.18,.13,2.16,dark);p(side*1.09,.98,-2.45,.17,.12,1.06,dark);
   p(side*1.092,.77,-.24,.12,.36,.94,0x4c636b);p(side*1.162,.79,-.24,.025,.26,.78,0x667e82);p(side*1.178,.86,-.24,.020,.06,.25,0x9aadaa);
   for(let j=0;j<4;j++)p(side*1.148,1.41,-1.45+j*1.46,.020,.11,.27,0xe0c36e);
  }
  const cleaned=stableBoxFaces(parts),faces=new Map(cleaned.all);for(const [i,f] of cleaned.changed)faces.set(i,f);
  const fittings=new T.Mesh(faceGeometry(parts,faces),new T.MeshLambertMaterial({vertexColors:true}));fittings.name='Anlagen-Lkw · Kabinen- und Fahrwerkdetails';fittings.userData.fallbackMaterial=fittings.material;fittings.userData.stableFaces=true;fittings.userData.nominalBoxes=parts.map(p=>p.matrix.clone());this.model.add(fittings);
  this.model.add(this.load);
  for(let z=0;z<5;z++)for(let x=0;x<2;x++){
   const mesh=box(this.load,(x-.5)*.89,1.52,-1.33+z*.96,.83,.78,.87,z%2===0?0x8d9987:0xc5a164);
   this.boxes.push(mesh);box(this.load,(x-.5)*.89,1.917,-1.33+z*.96,.13,.018,.88,0x625c4d).name='cargo-strap';
  }
  // A simple amber roof marker and red brake lamp indicate loading or
  // stopped/blocked status without per-frame new geometry.
  this.statusLamp=new T.MeshBasicMaterial({color:0xc9923d});
  const marker=box(this.model,0,2.84,-2.6,.52,.18,.32,0xd9a245);marker.material=this.statusLamp;
  this.tailLamp=new T.MeshBasicMaterial({color:0x963b2d});
  for(const side of [-1,1]){const rear=box(this.model,side*.91,.95,3.53,.28,.15,.065,0x963b2d);rear.material=this.tailLamp;}
  vehicleContactShade(this.model,AUTO_TRUCK_SPEC.width,AUTO_TRUCK_SPEC.depth,this.wheels.map(w=>w.position));
  this.align(180,false);
 }
 get blocked(){return this.blockedValue;}
 get remaining(){return this.lastRemaining;}
 poseAt(remainingSeconds:number){return automaticPose(remainingSeconds);}
 align(remaining:number,enabled:boolean){
  const state=automaticPose(remaining);
  this.lastRemaining=clamp(Number.isFinite(remaining)?remaining:180,0,180);
  this.model.visible=!!enabled;
  this.model.position.set(state.x,0,state.z);this.model.rotation.y=state.yaw;
  // Cargo visibly fills and empties while stopped. Straps follow the
  // exact parent crates, so no loose floating straps remain.
  const count=Math.round(state.cargo*this.boxes.length);
  for(let i=0;i<this.boxes.length;i++){this.boxes[i].visible=i<count;this.load.children[2*i+1].visible=i<count;}
  for(const wheel of this.wheels)wheel.rotation.x=-state.progress/.45;
  this.model.userData.status=this.blockedValue?'blocked':state.status;
  this.model.userData.speed=this.blockedValue?0:state.speed;
  this.model.userData.cargo=state.cargo;
  this.statusLamp.color.setHex(this.blockedValue?0xecc454:state.speed>.01?0x588d64:0xf2af44);
  this.tailLamp.color.setHex(state.speed<.01||this.blockedValue?0xe34b3c:0x963b2d);
  return state;
 }
 canAdvance(remaining:number,dt:number,allowed:RoadAvailable=()=>true){
  if(!Number.isFinite(remaining)||remaining<0||remaining>180||!Number.isFinite(dt)||dt<0){this.blockedValue=true;return false;}
  if(dt===0)return true;
  const target=Math.max(0,remaining-dt),span=remaining-target;
  let old=automaticPose(remaining);
  // 20 ms samples remain below roughly 0.07 m at the maximum route
  // speed, including corners; collision callbacks ignore the truck's own
  // proxy but test the player and other visible machinery.
  const steps=Math.max(1,Math.ceil(span/.02));
  for(let i=1;i<=steps;i++){
   const pose=automaticPose(remaining-span*i/steps);
   if(!onRoad(pose)||!allowed(pose.x,pose.z,this.spec.width,this.spec.depth,pose.yaw,old)){
    this.blockedValue=true;return false;
   }
   old=pose;
  }
  this.blockedValue=false;return true;
 }
}
