import * as T from 'three';
import * as P from 'cannon-es';
import {OBB} from 'three/addons/math/OBB.js';
export type HitBox=OBB;
const v=()=>new T.Vector3();
export function orientedBox(bounds:T.Box3,m:T.Matrix4,inset=0){
 const center=bounds.getCenter(v()).applyMatrix4(m),half=bounds.getSize(v()).multiplyScalar(.5);
 const scale=v(),q=new T.Quaternion();m.decompose(v(),q,scale);
 half.set(Math.max(.001,half.x*Math.abs(scale.x)-inset),Math.max(.001,half.y*Math.abs(scale.y)-inset),Math.max(.001,half.z*Math.abs(scale.z)-inset));
 return new OBB(center,half,new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)));
}
export function meshHitbox(mesh:T.Mesh,inset=.004){
 const g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();
 return orientedBox(g.boundingBox!,mesh.matrixWorld,inset);
}
export function localHitbox(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number){
 const box=new T.Box3(new T.Vector3(x-w/2,y-h/2,z-d/2),new T.Vector3(x+w/2,y+h/2,z+d/2));
 return orientedBox(box,parent.matrixWorld);
}
export function cannonBoxes(body:P.Body,position?:T.Vector3,rotation?:T.Quaternion){
 const world=new T.Matrix4().compose(position??new T.Vector3(body.position.x,body.position.y,body.position.z),rotation??new T.Quaternion(body.quaternion.x,body.quaternion.y,body.quaternion.z,body.quaternion.w),new T.Vector3(1,1,1));
 return body.shapes.flatMap((shape,i)=>{
  if(!(shape instanceof P.Box))return [];
  const o=body.shapeOffsets[i],q=body.shapeOrientations[i],h=shape.halfExtents;
  const matrix=world.clone().multiply(new T.Matrix4().compose(new T.Vector3(o.x,o.y,o.z),new T.Quaternion(q.x,q.y,q.z,q.w),new T.Vector3(1,1,1)));
  return [orientedBox(new T.Box3(new T.Vector3(-h.x,-h.y,-h.z),new T.Vector3(h.x,h.y,h.z)),matrix)];
 });
}
const axes=(b:OBB)=>[0,1,2].map(i=>new T.Vector3().setFromMatrix3Column(b.rotation,i));
export function worldBounds(b:OBB){
 const a=axes(b),h=b.halfSize;
 const e=new T.Vector3(...([0,1,2].map(i=>Math.abs(a[0].getComponent(i))*h.x+Math.abs(a[1].getComponent(i))*h.y+Math.abs(a[2].getComponent(i))*h.z) as [number,number,number]));
 return new T.Box3(b.center.clone().sub(e),b.center.clone().add(e));
}
/** Positive minimum separating-axis overlap. Used to let legacy overlaps
 * move outward but never penetrate farther into a static collider. */
export function penetration(a:OBB,b:OBB){
 if(!worldBounds(a).intersectsBox(worldBounds(b)))return 0;
 const aa=axes(a),bb=axes(b),delta=b.center.clone().sub(a.center);
 let depth=Infinity;
 for(const axis of [...aa,...bb,...aa.flatMap(x=>bb.map(y=>x.clone().cross(y)))]){
  if(axis.lengthSq()<1e-10)continue;axis.normalize();
  const r=(basis:T.Vector3[],h:T.Vector3)=>basis.reduce((n,x,i)=>n+Math.abs(x.dot(axis))*h.getComponent(i),0);
  const d=r(aa,a.halfSize)+r(bb,b.halfSize)-Math.abs(delta.dot(axis));
  if(d<=0)return 0;depth=Math.min(depth,d);
 }
 return depth;
}
type WorldTriangles={bounds:T.Box3;triangles:T.Triangle[]};
export function meshTriangles(group:T.Object3D):WorldTriangles{
 group.updateWorldMatrix(true,true);
 const triangles:T.Triangle[]=[],bounds=new T.Box3().makeEmpty();
 group.traverseVisible(o=>{
  if(!(o instanceof T.Mesh))return;
  const g=o.geometry,p=g.getAttribute('position'),idx=g.index;
  if(!p)return;
  const verts=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld));
  for(const pt of verts)bounds.expandByPoint(pt);
  for(let j=0;j<(idx?.count??p.count);j+=3){
   triangles.push(new T.Triangle(verts[idx?idx.getX(j):j],verts[idx?idx.getX(j+1):j+1],verts[idx?idx.getX(j+2):j+2]));
  }
 });
 return {bounds,triangles};
}
/** Exact model surface triangles against one oriented steel hitbox. */
export function touchesTriangles(box:OBB,surface:WorldTriangles){
 if(!worldBounds(box).intersectsBox(surface.bounds))return false;
 const inverse=box.rotation.clone().transpose(),local=new T.Box3(box.halfSize.clone().negate(),box.halfSize.clone()),tri=new T.Triangle();
 const convert=(p:T.Vector3,out:T.Vector3)=>out.copy(p).sub(box.center).applyMatrix3(inverse);
 for(const t of surface.triangles){
  convert(t.a,tri.a);convert(t.b,tri.b);convert(t.c,tri.c);
  if(local.intersectsTriangle(tri))return true;
 }
 return false;
}
