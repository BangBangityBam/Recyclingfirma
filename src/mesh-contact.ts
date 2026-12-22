import * as T from 'three';
import {pileShape} from './pile-art';
const {min,max,abs}=Math;

// All poses of a model share the same spatial subdivision. A negative node
// encodes the first index of a triangle. Other nodes hold two child indices.
type Tree={vertices:ArrayLike<number>,indices:ArrayLike<number>,children:Int32Array};
const trees=new Map<number,Tree>();
function modelTree(kind:number){
 const cached=trees.get(kind);if(cached)return cached;
 const mesh=pileShape(kind),vertices=mesh.getAttribute('position').array,indices=mesh.index!.array;
 const children:number[]=[],centers:T.Vector3[]=[];
 for(let i=0;i<indices.length;i+=3){
  const c=new T.Vector3();
  for(let j=i;j<i+3;j++)c.add(new T.Vector3().fromArray(vertices,3*indices[j]));
  centers.push(c.multiplyScalar(1/3));
 }
 function split(ids:number[]):number{
  const node=children.length/2;
  children.push(0,0);
  if(ids.length===1)children[node*2]=~(ids[0]*3);
  else{
   const bounds=new T.Box3();
   for(const id of ids)bounds.expandByPoint(centers[id]);
   const d=bounds.getSize(new T.Vector3());
   const axis=d.x>d.y&&d.x>d.z?'x':d.y>d.z?'y':'z';
   ids.sort((a,b)=>centers[a][axis]-centers[b][axis]);
   const mid=ids.length>>1;
   children[2*node]=split(ids.slice(0,mid));
   children[2*node+1]=split(ids.slice(mid));
  }
  return node;
 }
 split(centers.map((_,i)=>i));
 const tree={vertices,indices,children:Int32Array.from(children)};
 trees.set(kind,tree);return tree;
}
const point=new T.Vector3();
export class Surface {
 readonly tree:Tree;
 readonly coords:Float64Array;
 readonly bounds:Float64Array;
 constructor(kind:number){
  this.tree=modelTree(kind);
  this.coords=new Float64Array(this.tree.vertices.length);
  this.bounds=new Float64Array(this.tree.children.length*3);
 }
 orient(size:number[],rotation:T.Quaternion){
  const {vertices,indices,children}=this.tree,p=this.coords,b=this.bounds;
  for(let i=0;i<p.length;i+=3){
   point.set(vertices[i]*size[0],vertices[i+1]*size[1],vertices[i+2]*size[2]).applyQuaternion(rotation).toArray(p,i);
  }
  for(let i=children.length-2;i>=0;i-=2){
   const node=i*3,first=children[i];
   if(first<0){
    const a=3*indices[~first],c=3*indices[(~first)+1],d=3*indices[(~first)+2];
    for(let j=0;j<3;j++){
     b[node+j]=min(p[a+j],p[c+j],p[d+j]);
     b[node+3+j]=max(p[a+j],p[c+j],p[d+j]);
    }
   }else{
    const l=first*6,r=children[i+1]*6;
    for(let j=0;j<3;j++){
     b[node+j]=min(b[l+j],b[r+j]);b[node+j+3]=max(b[l+j+3],b[r+j+3]);
    }
   }
  }
  return this;
 }
}

// A height difference over two overlapping projected triangles is affine.
// Its maximum is at a contained vertex or an intersection of their edges.
function vertexFace(p:Float64Array,i:number,q:Float64Array,j:number,k:number,l:number,x:number,z:number,sign:number){
 const ux=q[k]-q[j],uz=q[k+2]-q[j+2],vx=q[l]-q[j],vz=q[l+2]-q[j+2];
 const det=ux*vz-uz*vx;
 if(abs(det)<1e-14)return -Infinity;
 const dx=p[i]+x-q[j],dz=p[i+2]+z-q[j+2];
 const u=(dx*vz-dz*vx)/det,v=(dz*ux-dx*uz)/det;
 if(u< -1e-10||v< -1e-10||u+v>1.0000000001)return -Infinity;
 return sign*(q[j+1]-p[i+1]+u*(q[k+1]-q[j+1])+v*(q[l+1]-q[j+1]));
}
function crossing(p:Float64Array,i:number,j:number,q:Float64Array,k:number,l:number,x:number,z:number){
 const ux=p[j]-p[i],uz=p[j+2]-p[i+2],vx=q[l]-q[k],vz=q[l+2]-q[k+2];
 const det=ux*vz-uz*vx;
 if(abs(det)<1e-14)return -Infinity;
 const dx=q[k]+x-p[i],dz=q[k+2]+z-p[i+2];
 const u=(dx*vz-dz*vx)/det,v=(dx*uz-dz*ux)/det;
 if(u<0||u>1||v<0||v>1)return -Infinity;
 return q[k+1]+v*(q[l+1]-q[k+1])-p[i+1]-u*(p[j+1]-p[i+1]);
}
// Separate projections on a triangle's edge normals before computing heights.
function separated(p:Float64Array,i:number,j:number,k:number,q:Float64Array,a:number,b:number,c:number,x:number,z:number){
 const u=p[j]-p[i],v=p[j+2]-p[i+2],side=u*(p[k+2]-p[i+2])-v*(p[k]-p[i]);
 const shift=u*(z-p[i+2])-v*(x-p[i]);
 // Side walls can touch without one object supporting the other.
 if(abs(side)<1e-14)return true;
 if(side>0)return u*q[a+2]-v*q[a]+shift<=1e-13&&u*q[b+2]-v*q[b]+shift<=1e-13&&u*q[c+2]-v*q[c]+shift<=1e-13;
 if(side<0)return u*q[a+2]-v*q[a]+shift>= -1e-13&&u*q[b+2]-v*q[b]+shift>= -1e-13&&u*q[c+2]-v*q[c]+shift>= -1e-13;
 return false;
}
function triangles(a:Surface,b:Surface,i:number,j:number,x:number,z:number){
 const p=a.coords,q=b.coords,s=a.tree.indices,t=b.tree.indices;
 const A=3*s[i],B=3*s[i+1],C=3*s[i+2],D=3*t[j],E=3*t[j+1],F=3*t[j+2];
 if(separated(p,A,B,C,q,D,E,F,x,z)||separated(p,B,C,A,q,D,E,F,x,z)||separated(p,C,A,B,q,D,E,F,x,z)||
  separated(q,D,E,F,p,A,B,C,-x,-z)||separated(q,E,F,D,p,A,B,C,-x,-z)||separated(q,F,D,E,p,A,B,C,-x,-z))return -Infinity;
 let top=-Infinity;
 for(let n=0;n<3;n++){
  const v=n===0?A:n===1?B:C,w=n===0?B:n===1?C:A;
  top=max(top,vertexFace(p,v,q,D,E,F,-x,-z,1),vertexFace(q,3*t[j+n],p,A,B,C,x,z,-1),
   crossing(p,v,w,q,D,E,x,z),crossing(p,v,w,q,E,F,x,z),crossing(p,v,w,q,F,D,x,z));
 }
 return top;
}
const eps=1e-7;
function sweep(a:Surface,b:Surface,i:number,j:number,x:number,z:number,best:number):number{
 const p=a.bounds,q=b.bounds,u=i*6,v=j*6;
 if(q[v+4]-p[u+1]<=best+1e-11||p[u+3]+eps<q[v]+x||p[u]>q[v+3]+x+eps||
    p[u+5]+eps<q[v+2]+z||p[u+2]>q[v+5]+z+eps)return best;
 const l=a.tree.children[2*i],r=b.tree.children[2*j];
 if(l<0&&r<0)return max(best,triangles(a,b,~l,~r,x,z));
 if(r<0||l>=0&&p[u+3]-p[u]+p[u+4]-p[u+1]+p[u+5]-p[u+2]>=q[v+3]-q[v]+q[v+4]-q[v+1]+q[v+5]-q[v+2]){
  const other=a.tree.children[2*i+1],left=p[l*6+1]<p[other*6+1];
  best=sweep(a,b,left?l:other,j,x,z,best);
  return sweep(a,b,left?other:l,j,x,z,best);
 }
 const other=b.tree.children[2*j+1],right=q[r*6+4]>q[other*6+4];
 best=sweep(a,b,i,right?r:other,x,z,best);
 return sweep(a,b,i,right?other:r,x,z,best);
}
export function meshContact(a:Surface,b:Surface,x:number,z:number,lower=-Infinity){
 return sweep(a,b,0,0,x,z,lower);
}
