import * as T from 'three';
// A small oriented proxy for the pile's instanced meshes and machine load slots.
export function aimBoxDistance(ray:T.Ray,center:T.Vector3,rotation:T.Quaternion,size:number[],margin=0){
 const inverse=rotation.clone().invert();
 const local=new T.Ray(ray.origin.clone().sub(center).applyQuaternion(inverse),ray.direction.clone().applyQuaternion(inverse));
 const half=new T.Vector3(size[0]/2+margin,size[1]/2+margin,size[2]/2+margin);
 const hit=local.intersectBox(new T.Box3(half.clone().negate(),half),new T.Vector3());
 return hit?hit.distanceTo(local.origin):Infinity;
}
