import {DEPOT_GATE_X,INDUSTRY_GATE_X,GATE_X,GATE_Z} from './yard';
import {sectorAt,approach,contains,type Point} from './campus';

export function routeTo(from:Point,dest:Point,heading:number){
 const area=sectorAt(from.x,from.z),target=sectorAt(dest.x,dest.z);
 const points:Point[]=[];
 let road=from;
 if(area&&area!==target){
  if(contains(area.lot,from.x,from.z)){
   const mouth=approach(area);
   if(Math.hypot(mouth.x-from.x,mouth.z-from.z)>2.4)points.push(mouth);
  }
  points.push(area.exit);road=area.exit;
 }
 const east=dest.x>road.x, step=east?.8:-.8;
 const gates=east?[GATE_X,DEPOT_GATE_X,INDUSTRY_GATE_X]:[INDUSTRY_GATE_X,DEPOT_GATE_X,GATE_X];
 if(!target)for(const x of gates){
  if(east?(road.x<=x&&x<dest.x):(dest.x<x&&x<=road.x))points.push({x:x+step,z:GATE_Z});
 }
 const next=points[0]??dest;
 const distance=[...points,dest].reduce(({metres,previous},current)=>
  ({metres:metres+Math.hypot(current.x-previous.x,current.z-previous.z),previous:current}),{metres:0,previous:from}).metres;
 const deltaX=next.x-from.x,deltaZ=next.z-from.z;
 const angle=Math.atan2(deltaX,-deltaZ)+heading;
 return {next,angle,metres:Math.ceil(distance),viaGate:points.length>0};
}
