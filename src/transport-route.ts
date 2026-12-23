import {DEPOT_GATE_X,INDUSTRY_GATE_X,GATE_X,GATE_Z} from './yard';
import {sectorAt,approach,contains,docks,type Dock,type Point,type Sector} from './campus';
import {LOGISTICS_BAYS} from './yard-logistics';
import {DEPOT_PRODUCTION,BULK_PRODUCTION,C_METAL,C_RESIDUE,C_BULK,C_SERVICES} from './production-yards';
const areas=[...LOGISTICS_BAYS,DEPOT_PRODUCTION,BULK_PRODUCTION,C_METAL,C_RESIDUE,C_BULK,C_SERVICES];
const zoneAt=(p:Point)=>areas.find(b=>contains(b.rect,p.x,p.z));
const dockAt=(p:Point)=>docks.find(d=>d.relocated&&Math.abs(d.x-p.x)<4.2&&Math.abs(d.z-p.z)<4.5);
const axes=(s:Sector)=>({xs:[.09,.5,.91].map(t=>s.lot.x+s.lot.w*t),zs:[.09,.5,.91].map(t=>s.lot.z+s.lot.d*t)});
const entry=(s:Sector)=>s.key==='industry'?{x:119.08,z:7.5}:s.key==='yard'?{x:18,z:s.lot.z+s.lot.d*.91}:{x:40,z:s.lot.z+s.lot.d*.09};
const near=(a:Point,b:Point,r=2.0)=>Math.hypot(a.x-b.x,a.z-b.z)<r;
function roadsTo(from:Point,d:Dock):Point[]{
 const a={x:d.x,z:d.roadZ};
 // Along the new side access the next point is the marked stop, not
 // the centre of the delivery stock or a point behind the ramp.
 if(Math.abs(from.x-d.x)<2.4&&from.z>=Math.min(d.z,d.roadZ)-.4&&from.z<=Math.max(d.z,d.roadZ)+.4)return [];
 const {xs,zs}=axes(d.sector);
 const candidates:Point[][]=[];
 for(const x of xs)candidates.push([{x,z:from.z},{x,z:d.roadZ},a]);
 for(const z of zs)for(const x of xs)candidates.push([{x:from.x,z},{x,z},{x,z:d.roadZ},a]);
 // Same transverse lane can go straight to the opening.
 if(Math.abs(from.z-d.roadZ)<2.4)candidates.push([{x:from.x,z:d.roadZ},a]);
 const length=(path:Point[])=>path.reduce((s,p,i)=>s+Math.hypot(p.x-(i?path[i-1].x:from.x),p.z-(i?path[i-1].z:from.z)),0);
 candidates.sort((x,y)=>length(x)-length(y));return candidates[0].filter(p=>!near(from,p));
}
function leaveDock(d:Dock,from:Point):Point[]{
 const a={x:d.x,z:d.roadZ},e=entry(d.sector),{xs}=axes(d.sector),x=xs.sort((a,b)=>Math.abs(a-e.x)-Math.abs(b-e.x))[0];
 const points=[a,{x,z:d.roadZ},{x,z:e.z},e];
 return points.filter(p=>!near(from,p));
}


export function routeTo(from:Point,dest:Point,heading:number){
 const area=sectorAt(from.x,from.z),target=sectorAt(dest.x,dest.z);
 const points:Point[]=[];
 const ramp=dockAt(dest),departing=dockAt(from);
 if(ramp){
  if(area!==target){
   if(area){if(departing)points.push(...leaveDock(departing,from));else if(contains(area.lot,from.x,from.z))points.push(approach(area));points.push(area.exit);}
   const road=area?.exit??from,exit=ramp.sector.exit,east=exit.x>road.x;
   for(const x of (east?[GATE_X,DEPOT_GATE_X,INDUSTRY_GATE_X]:[INDUSTRY_GATE_X,DEPOT_GATE_X,GATE_X]))
    if(east?(road.x<=x&&x<exit.x):(exit.x<x&&x<=road.x))points.push({x:x+(east?.8:-.8),z:GATE_Z});
   const e=entry(ramp.sector);
   if(!near(road,exit))points.push(exit);
   points.push(e,...roadsTo(e,ramp));
  }else if(departing&&departing!==ramp){const a={x:departing.x,z:departing.roadZ};points.push(a,...roadsTo(a,ramp));}
  else points.push(...roadsTo(from,ramp));
  return routeResult(from,dest,heading,points);
 }
 const hub=zoneAt(dest);
 const leaving=zoneAt(from);
 if(hub&&leaving&&hub.sector===leaving.sector&&Math.hypot(from.x-dest.x,from.z-dest.z)<22)return routeResult(from,dest,heading,[]);
 // Once a freight hub is left, rejoin the district's main road before
 // crossing a gate, rather than asking the driver to cross a fence.
 if(leaving&&leaving!==hub&&Math.abs(from.z-leaving.approach.z)>2.2)points.push(leaving.approach);
 if(hub){
  const exit=target!.exit,industry=target!.key==='industry',entry={x:industry?119.08:exit.x,z:hub.approach.z};
  if(area!==target){
   if(area){if(leaving&&area.key==='industry'){points.push({x:119.08,z:leaving.approach.z},{x:119.08,z:7.5});}else if(points.length===0&&contains(area.lot,from.x,from.z))points.push(approach(area));points.push(area.exit);}
   const road=area?.exit??from,east=exit.x>road.x;
   for(const x of (east?[GATE_X,DEPOT_GATE_X,INDUSTRY_GATE_X]:[INDUSTRY_GATE_X,DEPOT_GATE_X,GATE_X]))
    if(east?(road.x<=x&&x<exit.x):(exit.x<x&&x<=road.x))points.push({x:x+(east?.8:-.8),z:GATE_Z});
   if(Math.hypot(from.x-exit.x,from.z-exit.z)>2.4)points.push(exit);
   if(industry)points.push({x:119.08,z:7.5});
   points.push(entry);
  }else if(!leaving&&industry&&from.x<117.5&&Math.abs(from.z-7.5)<4)points.push({x:119.08,z:7.5},entry);
  else if(!leaving&&Math.abs(from.z-entry.z)>2.2&&Math.abs(from.x-entry.x)<4.5)points.push(entry);
  if(!leaving&&Math.hypot(from.x-hub.approach.x,from.z-hub.approach.z)>2.3)points.push(hub.approach);
  return routeResult(from,dest,heading,points);
 }

 let road=from;
 if(area&&area!==target){
  if(departing)points.push(...leaveDock(departing,from));
  else if(!leaving&&contains(area.lot,from.x,from.z)){
   const mouth=approach(area);
   if(Math.hypot(mouth.x-from.x,mouth.z-from.z)>2.4)points.push(mouth);
  }
  if(leaving){if(area.key==='industry')points.push({x:119.08,z:leaving.approach.z},{x:119.08,z:7.5});else points.push({x:area.exit.x,z:leaving.approach.z});}
  points.push(area.exit);road=area.exit;
 }
 const east=dest.x>road.x, step=east?.8:-.8;
 const gates=east?[GATE_X,DEPOT_GATE_X,INDUSTRY_GATE_X]:[INDUSTRY_GATE_X,DEPOT_GATE_X,GATE_X];
 if(!target)for(const x of gates){
  if(east?(road.x<=x&&x<dest.x):(dest.x<x&&x<=road.x))points.push({x:x+step,z:GATE_Z});
 }
 return routeResult(from,dest,heading,points);
}
function routeResult(from:Point,dest:Point,heading:number,points:Point[]){
 while(points.length&&Math.hypot(points[0].x-from.x,points[0].z-from.z)<1.8)points.shift();
 const next=points[0]??dest;
 const distance=[...points,dest].reduce(({metres,previous},current)=>
  ({metres:metres+Math.hypot(current.x-previous.x,current.z-previous.z),previous:current}),{metres:0,previous:from}).metres;
 const deltaX=next.x-from.x,deltaZ=next.z-from.z;
 const angle=Math.atan2(deltaX,-deltaZ)+heading;
 return {next,angle,metres:Math.ceil(distance),viaGate:points.length>0};
}
