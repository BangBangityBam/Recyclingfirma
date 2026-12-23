// A dedicated transporter runs a physically paved closed loop in Park 05/06.
// The same swept path and obstacle callbacks apply whether visible or remote.
import * as T from 'three';
import {PARK_DROP,PARK_STORAGE_BAY} from './empire-campus';
import {outsideSpace} from './customer-world';
import {rounded,travel} from './dispatch-route';
import {RoadFleet,ROAD_VEHICLES,type RoadCargo,type RoadAvailable,type RoadPose} from './road-fleet';
export const SHUTTLE_BERTH={x:PARK_DROP.x-20,z:PARK_DROP.z+9,yaw:Math.PI/2} as const;
const road=PARK_DROP.z+20;
const p=(x:number,z:number)=>({x,z});
const a=PARK_DROP,b=PARK_STORAGE_BAY;
const routes=[
 rounded([SHUTTLE_BERTH,p(a.x-28,a.z+9),p(a.x-28,a.z),p(a.x,a.z)],3),
 rounded([p(a.x,a.z),p(a.x+12,a.z),p(a.x+12,road+2.7),p(b.x+12,road+2.7),p(b.x+12,b.z),p(b.x,b.z)],5),
 rounded([p(b.x,b.z),p(b.x-12,b.z),p(b.x-12,road-2.7),p(a.x-8,road-2.7),p(a.x-8,a.z+9),SHUTTLE_BERTH],5)
] as const;
export const SHUTTLE_SPEED=5.5;
export const SHUTTLE_STOP=4;
export type ShuttleLeg=0|1|2;
export const shuttleDuration=(leg:ShuttleLeg)=>routes[leg].length/SHUTTLE_SPEED+2.5;
export const shuttlePose=(leg:ShuttleLeg,elapsed:number)=>travel(routes[leg],elapsed,shuttleDuration(leg));
export type ShuttleRouteState={leg:ShuttleLeg;elapsed:number;cargo:RoadCargo|null};
const onRoad=(q:RoadPose)=>{
 const {width:w,depth:d}=ROAD_VEHICLES.van,c=Math.cos(q.yaw),s=Math.sin(q.yaw);
 for(const x of [-w/2,0,w/2])for(const z of [-d/2,-d/4,0,d/4,d/2])
  if(outsideSpace(q.x+x*c+z*s,q.z-x*s+z*c,.025)!==true)return false;
 return true;
};
export class ParkShuttleRoute{
 readonly model:T.Group;
 readonly spec={...ROAD_VEHICLES.van,height:ROAD_VEHICLES.van.seatY+1.05};
 private fleet:RoadFleet;
 private loaded=false;
 blocked=false;
 constructor(scene:T.Scene){this.fleet=new RoadFleet(scene,SHUTTLE_BERTH);this.model=this.fleet.model;this.model.name='Werksfahrer 05–06';this.model.visible=false;}
 align(state:ShuttleRouteState|null,owned:boolean){
  const q=state?shuttlePose(state.leg,state.elapsed):SHUTTLE_BERTH;
  this.model.visible=owned;
  if(!!state?.cargo!==this.loaded){
   this.fleet.restore({type:'van',x:q.x,z:q.z,yaw:q.yaw,cargo:state?.cargo??null},()=>true);this.loaded=!!state?.cargo;
  }
  this.model.position.set(q.x,0,q.z);this.model.rotation.y=q.yaw;this.model.userData.cargo=this.loaded;
  if(!state)this.blocked=false;
 }
 canAdvance(state:ShuttleRouteState,dt:number,allowed:RoadAvailable=()=>true){
  if(!Number.isFinite(dt)||dt<0||!Number.isFinite(state.elapsed)||state.elapsed<0||state.elapsed>shuttleDuration(state.leg)){this.blocked=true;return false;}
  const end=Math.min(shuttleDuration(state.leg),state.elapsed+dt),span=end-state.elapsed,steps=Math.max(1,Math.ceil(span/.012));let prev=shuttlePose(state.leg,state.elapsed);
  for(let i=1;i<=steps;i++){const q=shuttlePose(state.leg,state.elapsed+span*i/steps);if(!onRoad(q)||!allowed(q.x,q.z,this.spec.width,this.spec.depth,q.yaw,prev)){this.blocked=true;return false;}prev=q;}
  this.blocked=false;return true;
 }
}
