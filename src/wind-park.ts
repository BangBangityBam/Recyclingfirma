import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Towers stand outside the east fence. Six draw calls for a complete park.
export function windPark(parent:T.Group){
 const paint=new T.MeshLambertMaterial({vertexColors:true});
 const white=0xfff7dc,orange=0xff7429,blue=0x11446a,mint=0x1ec5af;
 function part(g:T.BufferGeometry,color:number,x:number,y:number,z:number,angle=0){
  const shape=g.index?g.toNonIndexed():g;
  shape.translate(x,y,z);shape.rotateX(angle);
  const tint=new T.Color(color),rgb=new Float32Array(shape.attributes.position.count*3);
  for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i);
  shape.setAttribute('color',new T.BufferAttribute(rgb,3));return shape;
 }
 const tower=mergeGeometries([
  part(new T.CylinderGeometry(.58,1.22,23,10),white,0,11.5,0),
  part(new T.CylinderGeometry(1.22,1.55,5,10),blue,0,2.5,0),
  part(new T.CylinderGeometry(1.15,1.24,.7,10),mint,0,5.2,0),
  part(new T.CylinderGeometry(.71,.74,.8,10),orange,0,19.5,0),
  part(new T.BoxGeometry(4,2.3,2.3),white,0,23,0),
  part(new T.BoxGeometry(1,2.36,2.36),orange,1.55,23,0)
 ]);
 const blades=[part(new T.IcosahedronGeometry(1.42,1),blue,0,0,0),part(new T.IcosahedronGeometry(.86,1),orange,-.96,0,0)];
 for(let i=0;i<3;i++){
  const theta=i*Math.PI*2/3;
  blades.push(part(new T.CylinderGeometry(.39,.88,8,5),white,0,4.8,0,theta),
   part(new T.CylinderGeometry(.29,.4,1.6,5),orange,0,9.6,0,theta));
 }
 const rotor=mergeGeometries(blades);
 const units=[-16,6,28].map((z,i)=>{
  const mast=new T.Mesh(tower,paint),wheel=new T.Mesh(rotor,paint);
  mast.position.set(226,0,z);wheel.position.set(-2.6,23,0);wheel.rotation.x=i*.7;
  mast.visible=false;mast.add(wheel);parent.add(mast);return {mast,wheel};
 });
 return (count:number,dt:number)=>{
  for(let i=0;i<units.length;i++){
   const {mast,wheel}=units[i];mast.visible=i<count;
   if(mast.visible)wheel.rotation.x+=dt*(.58+.05*i);
  }
 };
}
