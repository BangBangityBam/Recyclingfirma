import * as P from 'cannon-es';
import type {Object3D} from 'three';

// Use the same footprint for walking and for loose scrap. Negative clearance
// means overlap. A player loaded inside a new obstacle can always walk out.
export const BELT_CARGO=4;
type Point={x:number,z:number};
type Footprint=Point&{yaw:number};
type Block={x:number,z:number,w:number,d:number,c:number,s:number,body:P.Body,walkHeight:number,owner?:Object3D,localZ:number,visualBody?:P.Body;query:number};
const CELL=3;
function clearance(b:Block,x:number,z:number){
 const dx=x-b.x,dz=z-b.z;
 return Math.max(Math.abs(dx*b.c-dz*b.s)-b.w,Math.abs(dx*b.s+dz*b.c)-b.d);
}
export class Obstacles{
 private blocks:Block[]=[];
 private dynamic:Block[]=[];
 // A static footprint is present in every cell it overlaps, so edge
 // contacts across cell boundaries retain the exact old overlap test.
 private staticGrid=new Map<number,Map<number,Block[]>>();
 private nearbyBlocks:Block[]=[];
 private querySerial=0;
 private index(b:Block){
  for(let u=Math.floor((b.x-b.w)/CELL);u<=Math.floor((b.x+b.w)/CELL);u++){
   let row=this.staticGrid.get(u);if(!row){row=new Map();this.staticGrid.set(u,row);}
   for(let v=Math.floor((b.z-b.d)/CELL);v<=Math.floor((b.z+b.d)/CELL);v++){
    let cell=row.get(v);if(!cell){cell=[];row.set(v,cell);}cell.push(b);
   }
  }
 }
 private nearby(x:number,z:number,radius:number){
  const found=this.nearbyBlocks,stamp=++this.querySerial;found.length=0;
  for(let u=Math.floor((x-radius)/CELL);u<=Math.floor((x+radius)/CELL);u++){
   const row=this.staticGrid.get(u);if(!row)continue;
   for(let v=Math.floor((z-radius)/CELL);v<=Math.floor((z+radius)/CELL);v++){
    const cell=row.get(v);if(!cell)continue;
    for(const b of cell)if(b.query!==stamp){b.query=stamp;found.push(b);}
   }
  }
  // Movable/rotated hulls are few and must keep their current exact
  // clearance semantics even if a crane/cart moves during a frame.
  for(const b of this.dynamic)found.push(b);
  return found;
 }
 constructor(private world:P.World){}
 clear(){
  for(const b of this.blocks)if(b.body.world)this.world.removeBody(b.body);
  this.blocks.length=0;this.dynamic.length=0;this.staticGrid.clear();this.nearbyBlocks.length=0;
 }
 add(x:number,z:number,width:number,depth:number,height:number,owner?:Object3D,physical=true,feed=false,walkHeight=height,localZ=0,baseY=0){
  // Static elevated fixtures use their true bottom; moving bodies retain
  // the original owner-relative height.
  if(owner&&baseY!==0)throw Error('Elevated static collider must not have a moving owner');
  const w=width/2,d=depth/2;
  const body=new P.Body({type:owner?P.Body.KINEMATIC:P.Body.STATIC,position:new P.Vec3(x,baseY+height/2,z)});
  if(feed)body.collisionFilterMask=~BELT_CARGO;
  body.addShape(new P.Box(new P.Vec3(w,height/2,d)));
  let visualBody:P.Body|undefined;
  if(walkHeight>height+.001){
   visualBody=new P.Body({type:body.type,position:new P.Vec3(x,baseY+walkHeight/2,z)});
   visualBody.addShape(new P.Box(new P.Vec3(w,walkHeight/2,d)));
  }
  const block:Block={x,z,w,d,c:1,s:0,body,walkHeight,owner,localZ,visualBody,query:0};
  this.blocks.push(block);if(owner)this.dynamic.push(block);else this.index(block);if(physical)this.world.addBody(body);
 }
 sync(){
  for(const b of this.dynamic){
   if(!b.owner)continue;
   const {position:p,rotation:r}=b.owner,c=Math.cos(r.y),s=Math.sin(r.y),x=p.x+s*b.localZ,z=p.z+c*b.localZ;
   if(b.x===x&&b.z===z&&b.c===c&&b.s===s&&b.body.position.y===p.y+(b.body.shapes[0] as P.Box).halfExtents.y)continue;
   b.x=x;b.z=z;b.c=c;b.s=s;
   b.body.position.set(x,p.y+(b.body.shapes[0] as P.Box).halfExtents.y,z);
   b.body.quaternion.setFromAxisAngle(P.Vec3.UNIT_Y,r.y);b.body.aabbNeedsUpdate=true;
   if(b.visualBody){b.visualBody.position.set(x,p.y+b.walkHeight/2,z);b.visualBody.quaternion.copy(b.body.quaternion);b.visualBody.aabbNeedsUpdate=true;}
  }
 }
 elevatedBodies(near?:{x:number,z:number,radius:number}){
  const candidates=near?this.nearby(near.x,near.z,near.radius):this.blocks;
  return candidates.map(({body,visualBody,owner})=>({body:visualBody??body,owner}));
 }
 // Oriented rectangle overlap for mobile machine chassis: four separating
 // axes, rather than a point test that allows a carrier to pass through a van.
 allowsFootprint(x:number,z:number,width:number,depth:number,yaw:number,old:Footprint,ignore?:Object3D){
  const w=width/2,d=depth/2;
  const gap=(b:Block,p:Footprint)=>{
   const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=p.x-b.x,dz=p.z-b.z;
   const cosine=Math.abs(c*b.c+s*b.s),sine=Math.abs(s*b.c-c*b.s);
   return Math.max(
    Math.abs(dx*c-dz*s)-w-b.w*cosine-b.d*sine,
    Math.abs(dx*s+dz*c)-d-b.w*sine-b.d*cosine,
    Math.abs(dx*b.c-dz*b.s)-b.w-w*cosine-d*sine,
    Math.abs(dx*b.s+dz*b.c)-b.d-w*sine-d*cosine);
  };
  const next={x,z,yaw};
  for(const b of this.nearby(x,z,w+d)){
   if((ignore&&b.owner===ignore)||Math.abs(x-b.x)>w+d+b.w+b.d||Math.abs(z-b.z)>w+d+b.w+b.d)continue;
   const g=gap(b,next);
   // Existing overlaps from old saves must be escapable, not made worse.
   if(g<0&&g<gap(b,old)-1e-8)return false;
  }
  return true;
 }
 // Height-aware walking uses the same rotated footprint, but a
 // kinematic character may clear low obstacles with its feet. The
 // taller visible machine envelope can differ from the scrap feed box.
 private bottom(b:Block){return b.body.position.y-(b.body.shapes[0] as P.Box).halfExtents.y;}
 allowsAtHeight(x:number,z:number,pad:number,feet:number,head:number,step:number,old?:Point,ignore?:Object3D){
  for(const b of this.nearby(x,z,pad)){
   if((ignore&&b.owner===ignore)||Math.abs(x-b.x)>b.w+b.d+pad*2||Math.abs(z-b.z)>b.w+b.d+pad*2)continue;
   const bottom=this.bottom(b),top=bottom+b.walkHeight;
   if(top<=feet+step+.012||bottom>=head-.015)continue;
   const gap=clearance(b,x,z);
   if(gap<pad&&(!old||gap<clearance(b,old.x,old.z)-1e-8))return false;
  }
  return true;
 }
 supportHeight(x:number,z:number,maxHeight:number,pad=.04,ignore?:Object3D){
  let h=0;
  for(const b of this.nearby(x,z,pad)){
   if((ignore&&b.owner===ignore)||Math.abs(x-b.x)>b.w+b.d+pad*2||Math.abs(z-b.z)>b.w+b.d+pad*2)continue;
   const top=this.bottom(b)+b.walkHeight;
   if(top<=maxHeight+.012&&top>h&&clearance(b,x,z)<=pad)h=top;
  }
  return h;
 }
 allows(x:number,z:number,pad:number,old?:Point,ignore?:Object3D){
  for(const b of this.nearby(x,z,pad)){
   if((ignore&&b.owner===ignore)||Math.abs(x-b.x)>b.w+b.d+pad*2||Math.abs(z-b.z)>b.w+b.d+pad*2)continue;
   const gap=clearance(b,x,z);
   if(gap<pad&&(!old||gap<clearance(b,old.x,old.z)-1e-8))return false;
  }
  return true;
 }
}
