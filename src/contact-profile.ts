import {Surface} from './mesh-contact';
import * as T from 'three';
import {pileShape} from './pile-art';
const {min,max,ceil,floor,round}=Math;
export const grid=.016;
const cache=new Map<string,Profile>();
export type Profile={surface:Surface,rotation:T.Quaternion,rx:number,ry:number,rz:number,down:number,up:number,
 w:number,h:number,low:Float32Array,high:Float32Array};
// Cache upper and lower triangle intersections for each resting orientation.
// Sample centers share the same world grid, including the holes in gears and bends.
export function profile(kind:number,size:number[],pose:number){
 const key=kind+':'+pose;
 const prior=cache.get(key);if(prior)return prior;
 const yaw=pose%16*Math.PI/8,tilt=pose>>4;
 const rotation=new T.Quaternion().setFromEuler(new T.Euler(
  [0,.35,-.35,.63,-.62,.21,-.32,0][tilt],yaw,[0,-.16,.29,.42,-.4,.76,-.75,Math.PI/2][tilt],'YXZ'));
 const g=pileShape(kind),v=g.getAttribute('position'),index=g.index!.array;
 const points:T.Vector3[]=[],s=new T.Vector3().fromArray(size);
 let rx=0,rz=0,down=0,up=0;
 for(let i=0;i<v.count;i++){
  const p=new T.Vector3().fromBufferAttribute(v,i).multiply(s).applyQuaternion(rotation);
  rx=max(rx,p.x,-p.x);rz=max(rz,p.z,-p.z);down=max(down,-p.y);up=max(up,p.y);
  p.x/=grid;p.z/=grid;points.push(p);
 }
 const X=ceil(rx/grid),Z=ceil(rz/grid),w=X*2+1,h=Z*2+1;
 const low=new Float32Array(w*h).fill(Infinity),high=new Float32Array(w*h).fill(-Infinity);
 for(let i=0;i<index.length;i+=3){
  const a=points[index[i]],b=points[index[i+1]],c=points[index[i+2]];
  const u=b.x-a.x,v=b.z-a.z,r=c.x-a.x,t=c.z-a.z,det=u*t-r*v;
  if(Math.abs(det)<1e-10)continue;
  const left=ceil(min(a.x,b.x,c.x)),right=floor(max(a.x,b.x,c.x));
  const front=ceil(min(a.z,b.z,c.z)),back=floor(max(a.z,b.z,c.z));
  for(let z=front;z<=back;z++)for(let x=left;x<=right;x++){
   const f=((x-a.x)*t-(z-a.z)*r)/det,j=((z-a.z)*u-(x-a.x)*v)/det;
   if(f< -1e-7||j< -1e-7||f+j>1.0000001)continue;
   const k=(z+Z)*w+x+X,y=a.y+(b.y-a.y)*f+(c.y-a.y)*j;
   low[k]=min(low[k],y);high[k]=max(high[k],y);
  }
 }
 let surface:Surface|undefined;
 const data={get surface(){return surface??=new Surface(kind).orient(size,rotation);},rotation,rx,ry:max(up,down),rz,down,up,w,h,low,high};
 cache.set(key,data);return data;
}
export function contact(a:Profile,b:Profile,dx:number,dz:number){
 const x=round(dx/grid)+(a.w-b.w)/2,z=round(dz/grid)+(a.h-b.h)/2;
 const left=max(0,x),right=min(a.w,x+b.w),end=min(a.h,z+b.h);
 let top=-Infinity;
 for(let row=max(0,z);row<end;row++){
  let k=row*a.w+left,l=(row-z)*b.w+left-x;
  for(let i=left;i<right;i++){
   const y=b.high[l++]-a.low[k++];
   if(y>top)top=y;
  }
 }
 return top;
}
