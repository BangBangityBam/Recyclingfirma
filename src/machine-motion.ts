import * as T from 'three';
import {hydraulicCylinder} from './round-motion';
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export function indicator(parent:T.Object3D,x:number,y:number,z:number){
 const lamp=new T.Mesh(new T.BoxGeometry(.24,.085,.075),new T.MeshBasicMaterial({color:0x596776}));
 lamp.position.set(x,y,z);parent.add(lamp);
 return Object.assign((running:boolean,ready:boolean,blocked=false)=>lamp.material.color.setHex(blocked?0xff4128:running?0xffb512:ready?0x46ff85:0x596776),{lamp});
}
// Independent piston and collar pairs follow the actual platen, including its return.
export function hydraulics(root:T.Object3D,box:Box,plate:T.Mesh,roof:number,front:number){
 const group=new T.Group();root.add(group);
 const {x:w,y:h,z:d}=plate.scale;
 const light=indicator(group,0,plate.position.y,front*(d/2+.04));
 const rods=[-1,1].map(side=>{
  const x=w*.29*side;
  box(group,x,roof-.065,0,.29,.13,d*.51,0x253950);
  const rod=hydraulicCylinder(group,x,roof,0,.168,.1,0xc1d7eb);
  const collar=hydraulicCylinder(group,x,roof,0,.265,.1,0xe59b20);
  return {rod,collar};
 });
 const face=new T.Group();group.add(face);
 box(face,0,0,front*(d/2+.018),w*.97,.82*h,.035,0x203040);
 for(let i=-4;i<=4;i++)if(i){
  box(face,i*w*.105,0,front*(d/2+.041),w*.055,h*.68,.012,0xffc136).rotation.z=-.4;
 }
 let previous=0;
 const move=(p:number,ready:boolean)=>{
  const y=plate.position.y,top=y+h*.5;
  face.position.y=light.lamp.position.y=y;
  for(const {rod,collar} of rods){
   rod.scale.y=Math.max(.002,roof-top);rod.position.y=(roof+top)/2;collar.position.y=top+.046;
  }
  light(p>0,ready);
  const impact=p>=.55&&previous<.55,release=p>=.76&&previous<.76;
  previous=p;
  return impact?'bin_heavy':release?'tick_2':'';
 };
 move(0,false);return move;
}
export const stroke=(p:number)=>T.MathUtils.smoothstep(p,.055,.55)-T.MathUtils.smoothstep(p,.76,1);
