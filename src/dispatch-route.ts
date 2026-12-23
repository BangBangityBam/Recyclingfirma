import * as T from 'three';
import {CUSTOMER_SITES,CUSTOMER_RING,FACTORY_EXIT,outsideSpace,type CustomerSiteId} from './customer-world';
import {ROAD_VEHICLES,RoadFleet,type RoadVehicle,type RoadPose,type RoadAvailable,type RoadCargo} from './road-fleet';
export type DriverSlot=1|2;
export type DriverPhase='outbound'|'loading'|'returning'|'unloading';
export type DispatchJob={id:string;site:CustomerSiteId;vehicle:RoadVehicle;material:string;amount:number;duration:number;remaining:number;driver?:DriverSlot};
export type DispatchPose=RoadPose&{phase:DriverPhase;speed:number;cargo:boolean;progress:number;loadProgress:number};
type XY={x:number;z:number};
type Sample=XY&{distance:number};
export const DRIVER_BERTH={x:279,z:34,yaw:-Math.PI/2} as const;
export const DRIVER_BERTH_2={x:330,z:34,yaw:-Math.PI/2} as const;
export const DRIVER_CRUISE={van:8.8,tow:7.5,flatbed:7.0,truck:6.3} as const;
export const DRIVER_STOP_SECONDS=5;
const ACCEL_SECONDS=2.5;
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
const dist=(a:XY,b:XY)=>Math.hypot(a.x-b.x,a.z-b.z);
const lerp=(a:XY,b:XY,t:number):XY=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const p=(x:number,z:number):XY=>({x,z});
export function rounded(points:readonly XY[],radius=5){
 const path:Sample[]=[];
 function append(a:XY){const b=path.at(-1),d=b?dist(a,b):0;if(!b||d>.00001)path.push({...a,distance:(b?.distance??0)+d});}
 append(points[0]);
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1],r=Math.min(radius,dist(a,b)*.44,dist(b,c)*.44);
  const from=lerp(b,a,r/dist(a,b)),to=lerp(b,c,r/dist(b,c));append(from);
  for(let j=1;j<=40;j++){const t=j/40;append(lerp(lerp(from,b,t),lerp(b,to,t),t));}
 }
 append(points.at(-1)!);
 const length=path.at(-1)!.distance;
 function at(d:number){
  d=clamp(d,0,length);let lo=0,hi=path.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(path[m].distance<=d)lo=m;else hi=m;}
  const a=path[lo],b=path[hi];return lerp(a,b,clamp((d-a.distance)/(b.distance-a.distance),0,1));
 }
 return {length,pose(d:number){const pos=at(d),a=at(d-.1),b=at(d+.1);return {...pos,yaw:Math.atan2(a.x-b.x,a.z-b.z)};}};
}
function paths(id:CustomerSiteId,driver:DriverSlot){
 const berth=driver===2?DRIVER_BERTH_2:DRIVER_BERTH;
 const departure=[p(berth.x,berth.z),p(berth.x+8,34),p(berth.x+8,10.2)];
 const arrival=[p(berth.x-9,4.8),p(berth.x-9,34),p(berth.x,berth.z)];
 const site=CUSTOMER_SITES.find(s=>s.id===id);if(!site||site.id==='satellite')throw Error('Unknown dispatch customer: '+id);
 const x=site.x,z=site.z;
 if(id==='logistics'){
  // Separate north-side depot bay while the manual center is left open.
  return {out:rounded([...departure,p(1125,10.2),p(1145,7.5),p(1161,7.5),p(1161,-8),p(1174,-8)]),
   back:rounded([p(1174,-8),p(1198,-8),p(1198,-1),p(1160,-1),p(1160,4.8),...arrival])};
 }
 const roadZ=site.roadZ,secondary=roadZ!==FACTORY_EXIT.z,sign=z>roadZ?1:-1;
 // Mirror the site turnaround across the main road. The inbound and return
 // lanes are separate on the 12m-wide spur, and the collection bay sits
 // 13m toward the road from the manual center.
 const inX=x-sign*2.5,outX=x+sign*2.5,berthZ=z-sign*13,loopZ=z-sign*7;
 const side=sign===1?-1:1;
 const berthX=x+side*10,edgeX=x+side*17;
 const start=secondary?[...departure,p(CUSTOMER_RING.west-2.5,10.2),p(CUSTOMER_RING.west-2.5,roadZ+2.7)]:departure;
 const finish=secondary?[p(CUSTOMER_RING.west+2.5,roadZ-2.7),p(CUSTOMER_RING.west+2.5,4.8),...arrival]:arrival;
 return {
  out:rounded([...start,p(inX,secondary?roadZ+2.7:10.2),p(inX,berthZ),p(berthX,berthZ)]),
  back:rounded([p(berthX,berthZ),p(edgeX,berthZ),p(edgeX,loopZ),p(outX,loopZ),p(outX,secondary?roadZ-2.7:4.8),...finish])
 };
}
const ROUTES=new Map<string,ReturnType<typeof paths>>();
function route(site:CustomerSiteId,driver:DriverSlot){const key=driver+":"+site;let r=ROUTES.get(key);if(!r){r=paths(site,driver);ROUTES.set(key,r);}return r;}
function timings(site:CustomerSiteId,vehicle:RoadVehicle,driver:DriverSlot=1){
 const r=route(site,driver),speed=DRIVER_CRUISE[vehicle],out=r.out.length/speed+ACCEL_SECONDS,back=r.back.length/speed+ACCEL_SECONDS;
 return {route:r,out,back,total:out+back+2*DRIVER_STOP_SECONDS};
}
export function driverTripDuration(site:CustomerSiteId,vehicle:RoadVehicle,driver:DriverSlot=1){return timings(site,vehicle,driver).total;}
export function driverPhaseAt(site:CustomerSiteId,vehicle:RoadVehicle,remaining:number,duration=driverTripDuration(site,vehicle),driver:DriverSlot=1):DriverPhase{
 const t=timings(site,vehicle,driver),elapsed=t.total*(1-clamp(remaining/duration,0,1));
 return elapsed<t.out?'outbound':elapsed<t.out+DRIVER_STOP_SECONDS?'loading':elapsed<t.total-DRIVER_STOP_SECONDS?'returning':'unloading';
}
export function travel(path:ReturnType<typeof rounded>,elapsed:number,duration:number){
 const t=clamp(elapsed,0,duration),r=ACCEL_SECONDS,v=path.length/(duration-r);
 const d=t<r?v*t*t/(2*r):t>duration-r?path.length-v*(duration-t)**2/(2*r):v*(t-r/2);
 return {...path.pose(d),speed:t<r?v*t/r:t>duration-r?v*(duration-t)/r:v,progress:d};
}
export function dispatchPose(job:DispatchJob,remaining=job.remaining):DispatchPose{
 const t=timings(job.site,job.vehicle,job.driver??1),elapsed=t.total*(1-clamp(remaining/job.duration,0,1)),r=t.route;
 if(elapsed<t.out)return {...travel(r.out,elapsed,t.out),phase:'outbound',cargo:false,loadProgress:0};
 if(elapsed<t.out+DRIVER_STOP_SECONDS){const loadProgress=clamp((elapsed-t.out)/DRIVER_STOP_SECONDS,0,1);return {...r.out.pose(r.out.length),phase:'loading',speed:0,progress:r.out.length,cargo:loadProgress>.25,loadProgress};}
 if(elapsed<t.total-DRIVER_STOP_SECONDS){const data=travel(r.back,elapsed-t.out-DRIVER_STOP_SECONDS,t.back);return {...data,progress:r.out.length+data.progress,phase:'returning',cargo:true,loadProgress:1};}
 const loadProgress=clamp((t.total-elapsed)/DRIVER_STOP_SECONDS,0,1);
 return {...r.back.pose(r.back.length),phase:'unloading',speed:0,progress:r.out.length+r.back.length,cargo:loadProgress>.25,loadProgress};
}
function onRoad(q:RoadPose,vehicle:RoadVehicle){
 const {width:w,depth:d}=ROAD_VEHICLES[vehicle],c=Math.cos(q.yaw),s=Math.sin(q.yaw);
 for(const x of [-w/2,0,w/2])for(const z of [-d/2,-d/4,0,d/4,d/2])
  if(outsideSpace(q.x+x*c+z*s,q.z-x*s+z*c,.025)!==true)return false;
 return true;
}
const cargoFor=(job:DispatchJob):RoadCargo=>({jobId:job.id,vehicle:job.vehicle,
 kind:job.vehicle==='tow'?'wreck':job.vehicle==='flatbed'?'car':job.material==='bulk'?'bulk':job.material==='rubble'?'rubble':job.material==='tires'?'tires':job.material==='hazardous'?'sealed':job.material==='bio'?'organics':'boxes'});
export class DispatchRoute{
 readonly model:T.Group;
 private readonly fleet:RoadFleet;
 private lastJob='';
 private lastCargo=false;
 private lastType:RoadVehicle='van';
 private blockedValue=false;
 constructor(scene:T.Scene,readonly driver:DriverSlot=1){this.fleet=new RoadFleet(scene,driver===2?DRIVER_BERTH_2:DRIVER_BERTH);this.model=this.fleet.model;this.model.name=driver===2?'Beauftragter Fahrer 2':'Beauftragter Fahrer';this.model.visible=false;}
 get spec(){const s=ROAD_VEHICLES[this.lastType];return {...s,height:s.seatY+1.05};}
 get blocked(){return this.blockedValue;}
 get activeType(){return this.lastType;}
 poseAt(job:DispatchJob,remaining=job.remaining){return dispatchPose({...job,driver:this.driver},remaining);}
 align(job:DispatchJob|null){
  this.model.visible=!!job;
  if(!job){this.lastJob='';this.lastCargo=false;this.blockedValue=false;return null;}
  const q=this.poseAt(job);
  const changed=job.id!==this.lastJob||job.vehicle!==this.lastType||q.cargo!==this.lastCargo;
  if(changed){
   // Only reconfigure at job start or a load/unload transition. No geometry
   // allocations on moving frames. Restore is purely visual; payout is
   // controlled by Endgame after the physical trip is accepted.
   this.fleet.restore({type:job.vehicle,x:q.x,z:q.z,yaw:q.yaw,cargo:q.cargo?cargoFor(job):null},()=>true);
   this.lastJob=job.id;this.lastType=job.vehicle;this.lastCargo=q.cargo;
  }
  this.model.position.set(q.x,0,q.z);this.model.rotation.y=q.yaw;
  this.model.userData.status=this.blockedValue?'blocked':q.phase;
  this.model.userData.speed=this.blockedValue?0:q.speed;
  this.model.userData.cargo=q.cargo;
  this.model.userData.loadProgress=q.loadProgress;
  return q;
 }
 canAdvance(job:DispatchJob,dt:number,allowed:RoadAvailable=()=>true){
  if(!job||!Number.isFinite(job.remaining)||job.remaining<0||job.remaining>job.duration||
   !Number.isFinite(job.duration)||job.duration<=0||!Number.isFinite(dt)||dt<0){this.blockedValue=true;return false;}
  const target=Math.max(0,job.remaining-dt),span=job.remaining-target;
  let old=this.poseAt(job);
  const steps=Math.max(1,Math.ceil(span/.012));
  for(let i=1;i<=steps;i++){
   const q=this.poseAt(job,job.remaining-span*i/steps),s=ROAD_VEHICLES[job.vehicle];
   if(!onRoad(q,job.vehicle)||!allowed(q.x,q.z,s.width,s.depth,q.yaw,old)){this.blockedValue=true;return false;}
   old=q;
  }
  this.blockedValue=false;return true;
 }
}
