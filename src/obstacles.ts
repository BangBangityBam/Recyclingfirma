import * as P from 'cannon-es';
import type {Object3D} from 'three';

// Use the same footprint for walking and for loose scrap. Negative clearance
// means overlap. A player loaded inside a new obstacle can always walk out.
export const BELT_CARGO=4;
type Point={x:number,z:number};
type Footprint=Point&{yaw:number};
type Block={x:number,z:number,w:number,d:number,c:number,s:number,body:P.Body,owner?:Object3D};
function clearance(b:Block,x:number,z:number){
 const dx=x-b.x,dz=z-b.z;
 return Math.max(Math.abs(dx*b.c-dz*b.s)-b.w,Math.abs(dx*b.s+dz*b.c)-b.d);
}
export class Obstacles{
 private blocks:Block[]=[];
 constructor(private world:P.World){}
 clear(){
  for(const b of this.blocks)if(b.body.world)this.world.removeBody(b.body);
  this.blocks.length=0;
 }
 add(x:number,z:number,width:number,depth:number,height:number,owner?:Object3D,physical=true,feed=false){
  const w=width/2,d=depth/2;
  const body=new P.Body({type:owner?P.Body.KINEMATIC:P.Body.STATIC,position:new P.Vec3(x,height/2,z)});
  if(feed)body.collisionFilterMask=~BELT_CARGO;
  body.addShape(new P.Box(new P.Vec3(w,height/2,d)));
  this.blocks.push({x,z,w,d,c:1,s:0,body,owner});if(physical)this.world.addBody(body);
 }
 sync(){
  for(const b of this.blocks){
   if(!b.owner)continue;
   const {position:p,rotation:r}=b.owner,c=Math.cos(r.y),s=Math.sin(r.y);
   if(b.x===p.x&&b.z===p.z&&b.c===c&&b.s===s&&b.body.position.y===p.y+(b.body.shapes[0] as P.Box).halfExtents.y)continue;
   b.x=p.x;b.z=p.z;b.c=c;b.s=s;
   b.body.position.set(p.x,p.y+(b.body.shapes[0] as P.Box).halfExtents.y,p.z);
   b.body.quaternion.setFromAxisAngle(P.Vec3.UNIT_Y,r.y);b.body.aabbNeedsUpdate=true;
  }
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
  for(const b of this.blocks){
   if((ignore&&b.owner===ignore)||Math.abs(x-b.x)>w+d+b.w+b.d||Math.abs(z-b.z)>w+d+b.w+b.d)continue;
   const g=gap(b,next);
   // Existing overlaps from old saves must be escapable, not made worse.
   if(g<0&&g<gap(b,old)-1e-8)return false;
  }
  return true;
 }
 allows(x:number,z:number,pad:number,old?:Point,ignore?:Object3D){
  for(const b of this.blocks){
   if((ignore&&b.owner===ignore)||Math.abs(x-b.x)>b.w+b.d+pad*2||Math.abs(z-b.z)>b.w+b.d+pad*2)continue;
   const gap=clearance(b,x,z);
   if(gap<pad&&(!old||gap<clearance(b,old.x,old.z)-1e-8))return false;
  }
  return true;
 }
}
