const {abs,min:minimum,max:maximum}=Math;
import * as T from 'three';
import type {Body,Box} from 'cannon-es';

// Vertical sweep of one loose oriented box against a resting box. The first contact is the smallest upper limit over all SAT axes.
// Work in coordinates relative to the moving box with its lowest point at 0.
class Extents {
 axes=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 half=new T.Vector3();
 set(q:T.Quaternion,w:number,h:number,d:number){
  this.half.set(w,h,d);
  this.axes[0].set(1,0,0).applyQuaternion(q);
  this.axes[1].set(0,1,0).applyQuaternion(q);
  this.axes[2].set(0,0,1).applyQuaternion(q);
 }
 radius(n:T.Vector3){
  return abs(this.axes[0].dot(n))*this.half.x+abs(this.axes[1].dot(n))*this.half.y+abs(this.axes[2].dot(n))*this.half.z;
 }
}
type Point={x:number,y:number,z:number};
export class PileContact {
 private loose=new Extents();
 private fixed=new Extents();
 private center=new T.Vector3();
 private delta=new T.Vector3();
 private cross=new T.Vector3();
 private orientation=new T.Quaternion();

 private ceiling=Infinity;
 private floor=-Infinity;
 begin(lo:Point,hi:Point,body?:Body){
  this.center.set((lo.x+hi.x)/2,(hi.y-lo.y)/2,(lo.z+hi.z)/2);
  if(body){
   const h=(body.shapes[0] as Box).halfExtents,q=body.quaternion;
   this.loose.set(this.orientation.set(q.x,q.y,q.z,q.w),h.x,h.y,h.z);
  }else this.loose.set(this.orientation.identity(),(hi.x-lo.x)/2,(hi.y-lo.y)/2,(hi.z-lo.z)/2);
 }
 private clip(n:T.Vector3,min:number,max:number){
  const r=this.loose.radius(n);
  if(abs(n.y)<1e-9)return min<=r+1e-9&&max>=-r-1e-9;
  const a=(min-r)/n.y,b=(max+r)/n.y;
  this.ceiling=minimum(this.ceiling,maximum(a,b));
  this.floor=maximum(this.floor,minimum(a,b));
  return this.floor<=this.ceiling+1e-8;
 }
 private boxAxis(n:T.Vector3){
  const d=n.dot(this.delta),r=this.fixed.radius(n);
  return this.clip(n,d-r,d+r);
 }
 box(p:Point,size:number[],rotation:T.Quaternion){
  this.fixed.set(rotation,size[0]/2,size[1]/2,size[2]/2);
  this.delta.set(p.x,p.y,p.z).sub(this.center);
  this.floor=-Infinity;this.ceiling=Infinity;
  for(const u of this.loose.axes)if(!this.boxAxis(u))return 0;
  for(const v of this.fixed.axes){
   if(!this.boxAxis(v))return 0;
   for(const u of this.loose.axes)if(!this.boxAxis(this.cross.crossVectors(u,v)))return 0;
  }
  return this.ceiling;
 }
 startPiece(p:Point & {ry:number,rotation:T.Quaternion},size:number[]){
  this.center.set(p.x,p.ry,p.z);
  this.loose.set(p.rotation,size[0]/2,size[1]/2,size[2]/2);
 }
}
