import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Normalized shells. All dimensions are outer bounds, including the fillet.
export function shell(radius:number){
 const raw=new RoundedBoxGeometry(1,1,1,1,radius);
 raw.deleteAttribute('uv');
 const geo=mergeVertices(raw);
 raw.dispose();
 return geo;
}
// Let esbuild omit GPU assets when UI-only consumers import vehicle specs.
export const enamel=/* @__PURE__ */ shell(.135);
const shapes={
 case:enamel,
 pad:/* @__PURE__ */ shell(.25),
 strip:/* @__PURE__ */ shell(.045),
 pin:/* @__PURE__ */ new T.CylinderGeometry(.5,.5,1,16),
 cap:/* @__PURE__ */ new T.SphereGeometry(.5,12,8)
};
const paint=/* @__PURE__ */ new T.MeshPhongMaterial({specular:0x343f47,shininess:26});
type Piece={matrix:T.Matrix4,color:number};

// Batch each local assembly separately so animation pivots and culling stay local.
export class Kit {
 private groups=new Map<keyof typeof shapes,Piece[]>();
 add(shape:keyof typeof shapes,x:number,y:number,z:number,w:number,h:number,d:number,color:number,rx=0,rz=0,ry=0){
  const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
  if(!this.groups.has(shape))this.groups.set(shape,[]);
  this.groups.get(shape)!.push({matrix,color});
 }
 finish(parent:T.Object3D,name:string){
  for(const [shape,items] of this.groups){
   const batch=new T.InstancedMesh(shapes[shape],paint,items.length);
   batch.userData.webglDetail=true;
   batch.name=name+' · '+shape;
   items.forEach(({matrix,color},i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,new T.Color(color));});
   batch.computeBoundingSphere();
   parent.add(batch);
  }
 }
}
export const navy=0x193853,blue=0x127eaa,mint=0x13bcaf,gold=0xffad20,ivory=0xfff4d3;

// Retain the original Mesh, its scale, material, userData and joint parent.
// Thin rails get a shallower bevel so a long flat belt stays straight.
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export function mould(make:Box):Box{
 return (parent,x,y,z,w,h,d,c)=>{
  const part=make(parent,x,y,z,w,h,d,c);
  if(part.geometry instanceof T.BoxGeometry&&part.geometry.parameters.width===1&&part.geometry.parameters.height===1&&part.geometry.parameters.depth===1)
   part.geometry=Math.min(w,h,d)*4<Math.max(w,h,d)?shapes.strip:enamel;
  return part;
 };
}

// Only fixed, opaque siblings with the same shell can share a draw call.
// Leave wheels, moving trays, lamps and cab visibility under their own rigs.
export function packShells(root:T.Object3D){
 for(const geometry of [enamel,shapes.strip]){
  const parts=root.children.filter((m):m is T.Mesh<T.BufferGeometry,T.MeshLambertMaterial>=>
   m instanceof T.Mesh&&!(m instanceof T.InstancedMesh)&&m.visible&&!m.name&&
   m.geometry===geometry&&m.material instanceof T.MeshLambertMaterial&&!m.material.transparent);
  if(parts.length<3)continue;
  const batch=new T.InstancedMesh(geometry,paint,parts.length);
  parts.forEach((part,i)=>{
   part.updateMatrix();
   batch.setMatrixAt(i,part.matrix);batch.setColorAt(i,part.material.color);
   root.remove(part);
  });
  batch.computeBoundingSphere();root.add(batch);
 }
}
