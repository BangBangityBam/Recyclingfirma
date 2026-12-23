import * as T from 'three';
import type {Rect,Sector} from './campus';
import {storageZones} from './campus-storage';
import {FACTORY_EXIT} from './customer-network';
type Dock={x:number,z:number,label:string};
export type GroundMark={kind:string;paint:string;points:readonly number[]};
export const ROAD_WIDTH=7.1;
const lanes=[.09,.5,.91] as const;
const white='#f2eee0',cream='#fbd379',asphalt='#56636b',darkEdge='#3f4c54';
// One world-space plan for the textured WebGL surface AND the Canvas
// fallback. Everything is paint, flush with the original physics floor.
export function groundPlan(s:Sector,islands:Rect[],docks:Dock[]):GroundMark[]{
 const {x,z,w,d}=s.lot,marks:GroundMark[]=[],storagePaint:GroundMark[]=[];
 const accent='#'+s.paint.toString(16).padStart(6,'0');
 const base=['#a4ada9','#a7b1b9','#b3aaa0'][s.code.charCodeAt(0)-65];
 function poly(kind:string,paint:string,...points:number[]){
  // Clamp at the lot boundary. All our shapes are convex and the only
  // crossing shapes are axis-aligned slabs/lines at the outer edges.
  const clamped=points.map((v,i)=>i%2?Math.min(z+d,Math.max(z,v)):Math.min(x+w,Math.max(x,v)));
  let area=0;for(let i=0;i<clamped.length;i+=2){let j=(i+2)%clamped.length;area+=clamped[i]*clamped[j+1]-clamped[j]*clamped[i+1];}
  if(Math.abs(area)>.00001)marks.push({kind,paint,points:clamped});
 }
 function rect(kind:string,paint:string,X:number,Z:number,W:number,D:number){poly(kind,paint,X,Z,X+W,Z,X+W,Z+D,X,Z+D);}
 rect('concrete',base,x,z,w,d);
 // Wide rectangular slab pours, not thousands of individually rendered stones.
 for(let u=0;u<w;u+=8)for(let v=0;v<d;v+=8){
  const W=Math.min(8,w-u),D=Math.min(8,d-v);
  if((u*7+v*13)%19<8)rect('slab','#ffffff10',x+u,z+v,W,D);
 }
 for(let u=8;u<w;u+=8)rect('joint','#394b5750',x+u-.045,z,.09,d);
 for(let v=8;v<d;v+=8)rect('joint','#394b5750',x,z+v-.045,w,.09);
 // Secondary activity plazas alongside the existing yard zones. They
 // are surface treatment only; no prop or collision is introduced.
 for(const bay of storageZones.filter(b=>b.sector===s)){
  rect('service-apron','#788a8a',bay.x-bay.w/2-.28,bay.z-bay.d/2-.35,bay.w+.56,bay.d+.70);
  rect('service-edge','#e1d6ae',bay.x-bay.w/2-.28,bay.z-bay.d/2-.35,bay.w+.56,.14);
  // One painted storage bay on this same surface, replacing the raised
  // stacked pad, lines, and label planes that used to compete in depth.
  const firstStorageMark=marks.length;
  const bw=bay.w+.03,bd=bay.d+.03,X=bay.x-bw/2,Z=bay.z-bd/2;
  rect('storage-pad','#697a80',X,Z,bw,bd);
  for(const side of [-1,1]){
   rect('storage-edge',accent,bay.x+side*(bw/2-.038)-.038,Z,.076,bd);
   rect('storage-end','#ffc65c',X+.08,bay.z+side*(bd/2-.045)-.045,bw-.16,.09);
   for(let u=-bw/2+.21;u<bw/2-.18;u+=.35){
    const cx=bay.x+u,cz=bay.z+side*(bd/2-.19),co=Math.cos(.46),si=Math.sin(.46),pts:number[]=[];
    for(const [a,b] of [[-.055,-.145],[.055,-.145],[.055,.145],[-.055,.145]])pts.push(cx+a*co+b*si,cz-a*si+b*co);
    poly('storage-stripe','#324653',...pts);
   }
  }
  storagePaint.push(...marks.splice(firstStorageMark));
 }
 for(const a of islands)for(const sign of [-1,1]){
  const edge=sign>0?a.z+a.d:a.z;
  rect('work-apron','#859291',a.x-.3,edge,a.w+.6,sign*5.1);
  for(let k=0;k<=4;k++)rect('apron-line','#e5c987',a.x+k*a.w/4-.06,edge,.12,sign*5.1);
  rect('apron-line','#e5c987',a.x,edge+sign*5.1,a.w,.12);
 }
 const xs=lanes.map(t=>x+t*w),zs=lanes.map(t=>z+t*d);
 // Main carriageways in both directions; the gate road continues to
 // the first intersection, including B's off-centre access.
 for(const X of xs){rect('road-shoulder',darkEdge,X-3.68,z,7.36,d);rect('road',asphalt,X-ROAD_WIDTH/2,z,ROAD_WIDTH,d);}
 for(const Z of zs){rect('road-shoulder',darkEdge,x,Z-3.68,w,7.36);rect('road',asphalt,x,Z-ROAD_WIDTH/2,w,ROAD_WIDTH);}
 const access=s.key==='industry'
  ?{horizontal:true,center:s.road.z+s.road.d/2,from:x,to:xs[0]}
  :{horizontal:false,center:s.road.x+s.road.w/2,from:s.key==='yard'?z+d:z,to:s.key==='yard'?zs[2]:zs[0]};
 function axis(kind:string,paint:string,horizontal:boolean,center:number,from:number,len:number,width:number){
  horizontal?rect(kind,paint,from,center-width/2,len,width):rect(kind,paint,center-width/2,from,width,len);
 }
 axis('entry-road',asphalt,access.horizontal,access.center,Math.min(access.from,access.to),Math.abs(access.to-access.from),ROAD_WIDTH);
 // Mark each lane only between intersections. The gaps keep the crossing
 // intuitively driveable instead of drawing lane lines through junctions.
 function markAxis(horizontal:boolean,centers:number[],cross:number[],lo:number,hi:number){
  for(const center of centers){
   for(let i=0;i<=cross.length;i++){
    const start=i?cross[i-1]+3.55:lo,end=i<cross.length?cross[i]-3.55:hi;
    if(end<=start)continue;
    const entryAtStart=access.from<access.to,atEntry=horizontal===access.horizontal&&Math.abs(center-access.center)<.9&&
      (entryAtStart?i===0:i===cross.length);
    if(atEntry||s.key==='industry'&&horizontal&&Math.abs(center-FACTORY_EXIT.z)<.9&&i===cross.length)continue; // one aligned gate marking
    for(const side of [-1,1]){
     axis('edge-line',white,horizontal,center+side*3.20,start,end-start,.13);
    }
    for(let p=start+.8;p<end-.6;p+=5)axis('lane-dash',cream,horizontal,center,p,Math.min(2.4,end-p-.3),.17);
   }
  }
 }
 markAxis(false,xs,zs,z,z+d);markAxis(true,zs,xs,x,x+w);
 // Pedestrian crossings concentrated near the interior of junctions;
 // gates and storage areas do not receive arbitrary stripes.
 for(const X of xs)for(const Z of zs){
  for(let k=-3;k<=3;k++){
   rect('crosswalk',white,X+k*.80-.24,Z+3.65,.48,1.24);
   rect('crosswalk',white,X-4.89,Z+k*.80-.24,1.24,.48);
  }
 }
 const entryLo=Math.min(access.from,access.to)+(access.from>access.to?3.55:0),entryHi=Math.max(access.from,access.to)-(access.from<access.to?3.55:0);
 for(const side of [-1,1])axis('entry-edge',white,access.horizontal,access.center+side*3.2,entryLo,entryHi-entryLo,.13);
 for(let p=entryLo+.75;p<entryHi-1;p+=4)axis('entry-dash',cream,access.horizontal,access.center,p,Math.min(1.8,entryHi-p-.6),.17);
 // The public exit is wider than the internal lane. Use a tapered
 // approach aligned with the outside road; no walkway crosses the gate.
 if(s.key==='industry'){
  const X=xs[2]+3.55,end=x+w,Z=zs[1],exit=FACTORY_EXIT.z,half=FACTORY_EXIT.halfWidth;
  poly('public-exit-road',asphalt,X,Z-3.55,end,exit-half,end,exit+half,X,Z+3.55);
  for(const side of [-1,1])poly('public-exit-edge',white,
   X,Z+side*3.20-.065,end,exit+side*(half-.45)-.065,end,exit+side*(half-.45)+.065,X,Z+side*3.20+.065);
  const start=X+.6,stop=end-.6;
  for(let u=start;u+1.5<stop;u+=3.5){
   const a=Z+(exit-Z)*(u-X)/(end-X),b=Z+(exit-Z)*(u+1.5-X)/(end-X);
   poly('public-exit-dash',white,u,a-.07,u+1.5,b-.07,u+1.5,b+.07,u,a+.07);
  }
 }
 // Along perimeter, low painted walking strips and concrete gutters;
 // keep the actual open gate clear. Gutter/grates are flush markings.
 for(const side of [-1,1]){
  const Z=side<0?z+.30:z+d-1.85;
  const gateSide=(s.key==='yard'&&side===1)||(s.key==='depot'&&side===-1);
  const segments=gateSide?[[x+.3,s.road.x-.3],[s.road.x+s.road.w+.3,x+w-.3]]:[[x+.3,x+w-.3]];
  for(const [lo,hi] of segments){
   if(hi<=lo)continue;
   rect('walkway','#c4c9bc',lo,Z,hi-lo,1.55);
   rect('walk-edge',accent,lo,Z+.08,hi-lo,.13);
   for(let p=lo+1.5;p<hi-1;p+=7){
    rect('drain','#53636b',p,Z+.65,.51,.34);
    for(let k=0;k<3;k++)rect('drain-slot','#aeb7b4',p+.08+k*.14,Z+.70,.056,.24);
   }
  }
 }
 for(const side of [-1,1]){
  const X=side<0?x+.30:x+w-1.85;
  const segments=s.key==='industry'?(side<0?[[z+.3,s.road.z-.3],[s.road.z+s.road.d+.3,z+d-.3]]:[[z+.3,FACTORY_EXIT.z-FACTORY_EXIT.halfWidth-.3],[FACTORY_EXIT.z+FACTORY_EXIT.halfWidth+.3,z+d-.3]]):[[z+.3,z+d-.3]];
  for(const [lo,hi] of segments)if(hi>lo){
    rect('walkway','#c4c9bc',X,lo,1.55,hi-lo);
    rect('walk-edge',accent,X+.08,lo,.13,hi-lo);
  }
 }
 marks.push(...storagePaint);
 // Each dock receives its own contrasting loading rectangle and actual
 // inbound arrow, never a standing marker. Preserve the existing heading.
 for(const p of docks){
  rect('dock-rim',accent,p.x-3.85,p.z-3.34,7.7,6.68);
  rect('dock-floor','#354b58',p.x-3.65,p.z-3.14,7.3,6.28);
  for(let j=0;j<10;j++)for(const side of [-1,1]){
   const X=p.x-3.5+j*.69,Z=p.z+side*3;
   poly('dock-stripe',cream,X,Z,X+.30,Z,X+.62,Z-side*.48,X+.32,Z-side*.48);
  }
  const angle=p.relocated?(p.roadZ>p.z?0:Math.PI):p.label.endsWith('3')?Math.PI/2:p.label.endsWith('2')?Math.PI:0,c=Math.cos(angle),a=Math.sin(angle);
  const local=(kind:string,color:string,...pts:number[])=>{
   const out:number[]=[];for(let i=0;i<pts.length;i+=2)out.push(p.x+pts[i]*c-pts[i+1]*a,p.z+pts[i]*a+pts[i+1]*c);
   poly(kind,color,...out);
  };
  if(p.relocated){
   // Park outside the central stock grid, aligned with the real
   // approach. These are flush paint, not a collision or a raised ramp.
   for(const x of [-1.30,1.30])local('dock-stop',cream,x-.045,1.45,x+.045,1.45,x+.045,3.32,x-.045,3.32);
   local('dock-stop',cream,-1.30,3.28,1.30,3.28,1.30,3.38,-1.30,3.38);
   const end=Math.max(3.34,Math.abs(p.roadZ-p.z)-3.55);
   if(end>3.34){
    local('dock-approach','#798f8b',-2.7,3.34,2.7,3.34,2.7,end,-2.7,end);
    for(const side of [-1,1]){const X=side*2.6;local('dock-edge',white,X-.05,3.34,X+.05,3.34,X+.05,end,X-.05,end);}
    const u=(3.34+end)/2;local('dock-arrow',white,-.62,u+.28,0,u-.5,.62,u+.28,.62,u+.57,0,u+.02,-.62,u+.57);
   }
  }else{
   local('dock-approach',accent,-1.25,3.34,1.25,3.34,1.25,7.55,-1.25,7.55);
   for(const u of [4.1,5.45,6.80])local('dock-arrow',white,-.76,u+.55,0,u,.76,u+.55,.76,u+.93,0,u+.44,-.76,u+.93);
  }
 }
 return marks;
}
export function paving(root:T.Group,s:Sector,islands:Rect[],docks:Dock[],webgl:boolean){
 const {x,z,w,d}=s.lot,plan=groundPlan(s,islands,docks);
 let mat:T.Material;
 if(webgl){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const g=canvas.getContext('2d')!;g.scale(1024/w,1024/d);g.translate(-x,-z);
  for(const mark of plan){const p=mark.points;g.fillStyle=mark.paint;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();}
  for(let i=0;i<3200;i++){g.fillStyle=i%2?'#15203119':'#ffffff18';g.fillRect(x+(i*13.5673)%w,z+(i*2.2741)%d,.10,.08);}
  // Keep dock codes readable in WebGL, as fixed paint on the floor.
  for(const p of docks){g.save();g.translate(p.x,p.z);g.rotate(p.relocated?(p.roadZ>p.z?0:Math.PI):p.label.endsWith('3')?Math.PI/2:p.label.endsWith('2')?Math.PI:0);g.fillStyle=white;g.font='bold 1.1px sans-serif';g.textAlign='center';g.fillText(p.label,0,3.04);g.restore();}
  for(const bay of storageZones.filter(b=>b.sector===s)){g.fillStyle=white;g.font='bold .24px sans-serif';g.textAlign='center';g.fillText(bay.id+' · '+bay.title,bay.x,bay.z-bay.d/2+.49,Math.min(bay.w-.18,2.6));}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  mat=new T.MeshLambertMaterial({map,color:0xbfbfbf});
 }else mat=new T.MeshBasicMaterial({color:0xa4ada9});
 const ground=new T.Mesh(new T.PlaneGeometry(w,d),mat);ground.name='Bodenplan · '+s.code;
 ground.rotation.x=-Math.PI/2;ground.position.set(x+w/2,.006,z+d/2);
 if(!webgl)ground.userData.groundPaint=plan.map(m=>({paint:m.paint,points:Array.from({length:m.points.length/2},(_,i)=>new T.Vector3(m.points[2*i]-(x+w/2),z+d/2-m.points[2*i+1],0))}));
 root.add(ground);return ground;
}
