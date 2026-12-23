import * as T from 'three';
type Freight={mesh:T.Object3D};
type Bed={minX:number;maxX:number;minZ:number;maxZ:number;floor:number};
export type Support={minX:number;maxX:number;minZ:number;maxZ:number;top:number};
type Pose={mesh:T.Object3D,x:number,y:number,z:number,yaw:number};
const boundsCache=new WeakMap<T.Object3D,T.Box3>();
// The meshes include real protrusions (wheels, handles, trim) and may be
// transformed as a group: compute their bounds in the item's own frame once.
export function cargoBounds(mesh:T.Object3D){
 let box=boundsCache.get(mesh);
 if(box)return box;
 mesh.updateWorldMatrix(true,true);
 const inverse=mesh.matrixWorld.clone().invert(),transform=new T.Matrix4();
 box=new T.Box3();
 mesh.traverse(o=>{
  if(!(o instanceof T.Mesh))return;
  const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  if(g.boundingBox)box!.union(g.boundingBox.clone().applyMatrix4(transform.multiplyMatrices(inverse,o.matrixWorld)));
 });
 if(box.isEmpty())box.set(new T.Vector3(-.08,-.08,-.08),new T.Vector3(.08,.08,.08));
 boundsCache.set(mesh,box);return box;
}
function grid(min:number,max:number,step=.12){
 const points=[min,max,(min+max)/2];for(let p=min+step;p<max;p+=step)points.push(p);
 return points;
}
const overlap=(a:number,b:number,c:number,d:number)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
// Deterministic, visual-only packing based on the actual scrap silhouettes.
// Each item is placed as low as possible, with its centre supported (or a
// broad shared support), and cannot intersect another cargo bounding box.
// The layout is cached until the load or the cargo platform changes.
export class CargoLayout {
 private previous:readonly T.Object3D[]=[];
 private key='';
 private poses:Pose[]=[];
 arrange(cargo:readonly Freight[],bed:Bed,reserved:readonly Support[]=[]){
  const key=JSON.stringify([bed,reserved]);
  if(key===this.key&&cargo.length===this.previous.length&&cargo.every((item,i)=>item.mesh===this.previous[i]))return this.poses;
  this.previous=cargo.map(i=>i.mesh);this.key=key;
  const placed=reserved.slice();
  const sorted=cargo.map(item=>{const box=cargoBounds(item.mesh);return {item,box,size:box.getSize(new T.Vector3())};}).sort((a,b)=>b.size.x*b.size.z-a.size.x*a.size.z||b.size.y-a.size.y);
  const poses:Pose[]=[];
  for(const {item,box,size} of sorted){
   const center=box.getCenter(new T.Vector3());
   let chosen:{x:number,z:number,y:number,w:number,d:number,yaw:number,score:number}|undefined;
   for(const yaw of [0,Math.PI/2]){
    const w=yaw?size.z:size.x,d=yaw?size.x:size.z;
    const left=bed.minX+w/2,right=bed.maxX-w/2,back=bed.minZ+d/2,front=bed.maxZ-d/2;
    if(left>right||back>front)continue;
    const xs=grid(left,right),zs=grid(back,front);
    for(const r of placed){
     for(const x of [(r.minX+r.maxX)/2,r.minX-w/2-.008,r.maxX+w/2+.008])if(x>=left&&x<=right)xs.push(x);
     for(const z of [(r.minZ+r.maxZ)/2,r.minZ-d/2-.008,r.maxZ+d/2+.008])if(z>=back&&z<=front)zs.push(z);
    }
    // Deduplicate edge candidates produced by aligned loads. Once a lower
    // candidate is known there is no reason to scan a higher stack.
    const unique=(values:number[])=>[...new Map(values.map(v=>[Math.round(v*10000),v])).values()];
    const zCandidates=unique(zs);
    for(const x of unique(xs))for(const z of zCandidates){
     let y=bed.floor,area=0,centerSupported=false,tooHigh=false;
     for(const r of placed){
      const a=overlap(x-w/2,x+w/2,r.minX,r.maxX)*overlap(z-d/2,z+d/2,r.minZ,r.maxZ);
      if(a<1e-8||r.top<y-.002)continue;
      if(r.top>y+.002){y=r.top;area=0;centerSupported=false;if(chosen&&y>chosen.y+.002){tooHigh=true;break;}}
      area+=a;
      if(x>=r.minX&&x<=r.maxX&&z>=r.minZ&&z<=r.maxZ)centerSupported=true;
     }
     if(tooHigh||y>bed.floor+.002&&!centerSupported&&area<w*d*.45)continue;
     const score=(x-(bed.minX+bed.maxX)/2)**2+(z-(bed.minZ+bed.maxZ)/2)**2;
     if(!chosen||y<chosen.y-.002||Math.abs(y-chosen.y)<.002&&score<chosen.score)
      chosen={x,z,y,w,d,yaw,score};
    }
   }
   // Ordinary scrap fits the normal bed in at least one orientation. This
   // fallback is only for malformed/modded assets wider than the platform.
   if(!chosen){const top=placed.reduce((max,r)=>Math.max(max,r.top),bed.floor);
    chosen={x:(bed.minX+bed.maxX)/2,z:(bed.minZ+bed.maxZ)/2,y:top,w:size.x,d:size.z,yaw:0,score:0};}
   const {x,z,y,w,d,yaw}=chosen;
   const bottom=y+.004;
   placed.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,top:bottom+size.y});
   const offset=center.clone().applyAxisAngle(new T.Vector3(0,1,0),yaw);
   poses.push({mesh:item.mesh,x:x-offset.x,y:bottom-box.min.y,z:z-offset.z,yaw});
  }
  this.poses=poses;return poses;
 }
}
