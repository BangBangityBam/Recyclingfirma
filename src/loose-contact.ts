import * as P from 'cannon-es';
// Loose objects have real Cannon boxes (including the visible handles and
// trim) but the first-person character and vehicles are kinematic. Query
// the very same shapes, rather than treating them as walk-through scenery.
type Point={x:number,z:number};
type ScrapLike={body:P.Body;gone:boolean;mode:string};
type Entry={body:P.Body;lo:P.Vec3;hi:P.Vec3};
const EPS=.008;
const cell=2.0;
export class LooseContacts{
 private bins=new Map<string,Entry[]>();
 private entries:Entry[]=[];
 private seen=new Set<Entry>();
 private visit(x:number,z:number,pad:number,callback:(e:Entry)=>boolean){
  this.seen.clear();
  for(let u=Math.floor((x-pad)/cell);u<=Math.floor((x+pad)/cell);u++)for(let v=Math.floor((z-pad)/cell);v<=Math.floor((z+pad)/cell);v++)
   for(const e of this.bins.get(u+','+v)??[]){
    if(this.seen.has(e))continue;this.seen.add(e);
    if(callback(e))return true;
   }
  return false;
 }
 refresh(items:readonly ScrapLike[]){
  this.bins.clear();this.entries.length=0;
  for(const s of items){
   const b=s.body;
   if(s.gone||s.mode!=='loose'||!b.world)continue;
   if(b.aabbNeedsUpdate)b.updateAABB();
   const {lowerBound:lo,upperBound:hi}=b.aabb;
   const e={body:b,lo,hi};this.entries.push(e);
   for(let u=Math.floor(lo.x/cell);u<=Math.floor(hi.x/cell);u++)for(let v=Math.floor(lo.z/cell);v<=Math.floor(hi.z/cell);v++){
    const key=u+','+v,bin=this.bins.get(key);if(bin)bin.push(e);else this.bins.set(key,[e]);
   }
  }
 }
 private span(e:Entry,x:number,z:number,pad:number){
  // Intersection of the vertical column with the actual rotated physics
  // box. Expand its local faces by the projection of the horizontal
  // character radius, so tilted items are not treated as huge upright boxes.
  const b=e.body,shape=b.shapes[0];if(!(shape instanceof P.Box))return null;
  const offset=b.quaternion.vmult(b.shapeOffsets[0]??new P.Vec3());
  const center=b.position.vadd(offset);
  const rotation=b.quaternion.mult(b.shapeOrientations[0]??new P.Quaternion());
  const inv=rotation.conjugate();
  const o=inv.vmult(new P.Vec3(x-center.x,0,z-center.z)),dir=inv.vmult(P.Vec3.UNIT_Y);
  let low=-Infinity,high=Infinity;
  for(const axis of ['x','y','z'] as const){
   const d=dir[axis],p=o[axis],r=shape.halfExtents[axis]+pad*Math.sqrt(Math.max(0,1-d*d));
   if(Math.abs(d)<1e-8){if(Math.abs(p)>r)return null;continue;}
   const a=(-r-p)/d,c=(r-p)/d;low=Math.max(low,Math.min(a,c));high=Math.min(high,Math.max(a,c));
   if(low>high)return null;
  }
  return {low:center.y+low,high:center.y+high};
 }
 private clearance(e:Entry,x:number,z:number){
  return Math.max(e.lo.x-x,x-e.hi.x,e.lo.z-z,z-e.hi.z);
 }
 allows(x:number,z:number,pad:number,feet:number,head:number,step=0,old?:Point,ignore?:P.Body){
  return !this.visit(x,z,pad,e=>{
   if(e.body===ignore||e.hi.y<=feet+step+EPS||e.lo.y>=head-EPS||this.clearance(e,x,z)>pad)return false;
   const s=this.span(e,x,z,pad);if(!s||s.high<=feet+step+EPS||s.low>=head-EPS)return false;
   // A player/vehicle whose saved position already overlaps can leave,
   // but cannot continue deeper into the body.
   if(old){
    const prev=this.span(e,old.x,old.z,pad);
    if(prev&&prev.high>feet+step+EPS&&prev.low<head-EPS&&this.clearance(e,x,z)>=this.clearance(e,old.x,old.z)-1e-8)return false;
   }
   return true;
  });
 }
 support(x:number,z:number,maxHeight:number,pad=.045){
  let top=0;this.visit(x,z,pad,e=>{
   if(e.hi.y<=top||e.lo.y>maxHeight+EPS||this.clearance(e,x,z)>pad)return false;
   const s=this.span(e,x,z,0)??this.span(e,x,z,pad);
   if(s&&s.high<=maxHeight+EPS&&s.high>top)top=s.high;
   return false;
  });return top;
 }
 // Rectangle separation for a complete chassis, including the space
 // between its sampled wheels. Preserve the old pose for escape behavior
 // rather than comparing every wheel point to the vehicle center.
 allowsChassis(x:number,z:number,width:number,depth:number,yaw:number,old:Point&{yaw:number},clearanceY=.25){
  const w=width/2,d=depth/2;
  const gap=(e:Entry,p:Point&{yaw:number})=>{
   const ex=(e.lo.x+e.hi.x)/2,ez=(e.lo.z+e.hi.z)/2,bw=(e.hi.x-e.lo.x)/2,bd=(e.hi.z-e.lo.z)/2;
   const dx=ex-p.x,dz=ez-p.z,c=Math.cos(p.yaw),s=Math.sin(p.yaw),ac=Math.abs(c),as=Math.abs(s);
   return Math.max(Math.abs(dx*c-dz*s)-w-bw*ac-bd*as,
    Math.abs(dx*s+dz*c)-d-bw*as-bd*ac,
    Math.abs(dx)-bw-w*ac-d*as,Math.abs(dz)-bd-w*as-d*ac);
  };
  return !this.visit(x,z,w+d,e=>{
   if(e.hi.y<=clearanceY||e.lo.y>=1.7)return false;
   const g=gap(e,{x,z,yaw});return g<0&&g<gap(e,old)-1e-8;
  });
 }
 // Called with the actual chassis sample points by vehicles/carts. Existing
 // overlapping saves can move out, never deeper. Thin paper doesn't stop
 // a wheel; bulky material must be cleared or driven around.
 wheels(x:number,z:number,pad:number,old?:Point){return this.allows(x,z,pad,0,1.35,.10,old);}
}
