import * as T from 'three';
import type {Rect,Sector} from './campus';
import {storageZones} from './campus-storage';
import {FACTORY_EXIT} from './customer-network';
import {splitMarking} from './park-detail';
type Dock={x:number,z:number,label:string,roadZ:number,relocated:boolean};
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
 // The reference plan uses a closed perimeter loop and a legible
 // hierarchy of public roads and private loading aprons. Keep the actual
 // vehicle grid and all coordinates, but end the visual roads at the loop
 // rather than putting lane paint into the surrounding fence.
 const half=ROAD_WIDTH/2,x0=xs[0]-half,x1=xs[2]+half,z0=zs[0]-half,z1=zs[2]+half;
 const edges=[...xs.map(X=>({x:X-half,z:z0,w:ROAD_WIDTH,d:z1-z0})),...zs.map(Z=>({x:x0,z:Z-half,w:x1-x0,d:ROAD_WIDTH}))];
 for(const r of edges)rect('road-shoulder',darkEdge,r.x-.12,r.z-.12,r.w+.24,r.d+.24);
 // Paint every asphalt slab after every underlay; a perpendicular
 // shoulder must never stamp a dark stripe across the intersection.
 for(const r of edges)rect('road',asphalt,r.x,r.z,r.w,r.d);
 type Connector={horizontal:boolean;side:number;center:number;width:number;end:number;ring:number;target:number};
 const connector:Connector=s.key==='industry'
  ?{horizontal:true,side:-1,center:s.road.z+s.road.d/2,width:s.road.d,end:x,ring:xs[0],target:zs[1]}
  :{horizontal:false,side:s.key==='yard'?1:-1,center:s.road.x+s.road.w/2,width:s.road.w,end:s.key==='yard'?z+d:z,ring:s.key==='yard'?zs[2]:zs[0],target:s.key==='yard'?xs[0]:s.road.x+s.road.w/2};
 const connectors=[connector];
 if(s.key==='industry')connectors.push({horizontal:true,side:1,center:FACTORY_EXIT.z,width:2*FACTORY_EXIT.halfWidth,end:x+w,ring:xs[2],target:zs[1]});
 type Interval=readonly [number,number];
 function axis(kind:string,paint:string,horizontal:boolean,center:number,from:number,len:number,width:number){
  if(len<=0)return;
  horizontal?rect(kind,paint,from,center-width/2,len,width):rect(kind,paint,center-width/2,from,width,len);
 }
 const outer=3.20,corner=1.35;
 // A gate widens to the real physical opening and meets its actual target
 // centreline, without two competing sets of stripes.
 function connectorShape(c:Connector){
  const near=c.ring+c.side*half;
  const at=(t:number)=>c.target+(c.center-c.target)*t;
  const span=(t:number)=>half+(c.width/2-half)*t;
  const point=(u:number,v:number)=>c.horizontal?[u,v]:[v,u];
  const polygon=(kind:string,paint:string,pts:number[][])=>poly(kind,paint,...pts.flatMap(([u,v])=>point(u,v)));
  const publicExit=s.key==='industry'&&c.side===1;
  // Consistent winding even at reverse-oriented entrances.
  polygon(publicExit?'public-exit-road':'entry-road',asphalt,[[near,at(0)-span(0)],[c.end,at(1)-span(1)],[c.end,at(1)+span(1)],[near,at(0)+span(0)]]);
  for(const side of [-1,1]){
   const a=at(0)+side*(span(0)-.35),b=at(1)+side*(span(1)-.45);
   polygon(publicExit?'public-exit-edge':'entry-edge',white,[[near,a-.065],[c.end,b-.065],[c.end,b+.065],[near,a+.065]]);
  }
  const len=Math.abs(c.end-near);
  for(let off=.6;off+1.5<len-.20;off+=4){
   const a=near+c.side*off,b=near+c.side*(off+1.5),ca=at(off/len),cb=at((off+1.5)/len);
   polygon(publicExit?'public-exit-dash':'entry-dash',white,[[a,ca-.07],[b,cb-.07],[b,cb+.07],[a,ca+.07]]);
  }
 }
 connectors.forEach(connectorShape);
 // Outer edge is a single continuous closed loop, with rounded corners
 // and openings *only* where the entrance/exit joins it. Yellow is reserved
 // for work zones, not ordinary driving lanes.
 const ox0=xs[0]-outer,ox1=xs[2]+outer,oz0=zs[0]-outer,oz1=zs[2]+outer;
 for(const horizontal of [true,false])for(const side of [-1,1]){
  const along0=horizontal?ox0:oz0,along1=horizontal?ox1:oz1,across=horizontal?(side<0?oz0:oz1):(side<0?ox0:ox1);
  const gaps:Interval[]=connectors.filter(c=>c.horizontal!==horizontal&&c.side===side).map(c=>[c.target-half-.25,c.target+half+.25]);
  for(const [lo,hi] of splitMarking(along0+corner,along1-corner,gaps))axis('perimeter-edge',white,horizontal,across,lo,hi-lo,.13);
 }
 for(const sideX of [-1,1])for(const sideZ of [-1,1]){
  // Skip the arc if a gate enters directly at this corner. The lane
  // opening is then intentional, not a diagonal stripe across its mouth.
  if(connectors.some(c=>!c.horizontal&&c.side===sideZ&&Math.abs(c.target-(sideX<0?xs[0]:xs[2]))<half+corner)||
     connectors.some(c=>c.horizontal&&c.side===sideX&&Math.abs(c.target-(sideZ<0?zs[0]:zs[2]))<half+corner))continue;
  const cx=(sideX<0?ox0+corner:ox1-corner),cz=(sideZ<0?oz0+corner:oz1-corner);
  for(let j=0;j<8;j++){const a=j*Math.PI/16,b=(j+1)*Math.PI/16;
   const p=(t:number,r:number)=>[cx+sideX*r*Math.cos(t),cz+sideZ*r*Math.sin(t)];
   poly('perimeter-curve',white,...p(a,corner-.065),...p(b,corner-.065),...p(b,corner+.065),...p(a,corner+.065));
  }
 }
 // Only the inner road edges and complete dashes between junctions.
 // Dock throats cut the adjoining edge, but don't open a hole on the
 // opposite side or create spurious duplicate centre markings.
 function markAxis(horizontal:boolean,centers:number[],cross:number[]){
  for(let ci=0;ci<centers.length;ci++){
   const center=centers[ci];
   for(let i=1;i<cross.length;i++){
    const start=cross[i-1]+half,end=cross[i]-half;
    if(end<=start)continue;
    const branch=connectors.filter(c=>c.horizontal!==horizontal&&Math.abs(c.ring-center)<.01);
    const branchGaps:Interval[]=branch.map(c=>[c.target-half-.25,c.target+half+.25]);
    for(const side of [-1,1]){
     if(ci===0&&side<0||ci===centers.length-1&&side>0)continue;
     const dockGaps:Interval[]=horizontal?docks.filter(d=>d.relocated&&Math.abs(d.roadZ-center)<.08&&Math.sign(d.z-center)===side).map(d=>[d.x-2.95,d.x+2.95]):[];
     const gaps=[...dockGaps,...branch.filter(c=>c.side===side).map(c=>[c.target-half-.25,c.target+half+.25] as Interval)];
     for(const [lo,hi] of splitMarking(start,end,gaps))axis('edge-line',white,horizontal,center+side*outer,lo,hi-lo,.13);
    }
    // Crosswalk sits just after the central intersection on its selected
    // two legs. Leave a clear buffer for pedestrians and no dash below bars.
    const crossings:Interval[]=ci===1&&i===2?[[start,start+3.05]]:[];
    for(const [lo,hi] of splitMarking(start+.35,end-.35,[...branchGaps,...crossings]))
     for(let p=lo+.8;p+2.4<=hi;p+=5.5)axis('lane-dash',white,horizontal,center,p,2.4,.15);
   }
  }
 }
 markAxis(false,xs,zs);markAxis(true,zs,xs);
 for(let k=-3;k<=3;k++){
  rect('crosswalk',white,xs[1]+k*.8-.24,zs[1]+half+.65,.48,1.5);
  rect('crosswalk',white,xs[1]+half+.65,zs[1]+k*.8-.24,1.5,.48);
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
