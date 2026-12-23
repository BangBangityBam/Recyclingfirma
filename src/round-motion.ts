import * as T from 'three';
// One low-poly indexed model and material are shared by every roller. A
// contrasting longitudinal stripe makes rotation visible without more meshes.
const steel=new T.Color(0x9aaab0),dark=new T.Color(0x3e5765),end=new T.Color(0x6a7e85);
export const rollerGeometry=new T.CylinderGeometry(.5,.5,1,12,1,false);
rollerGeometry.rotateX(Math.PI/2);
const p=rollerGeometry.getAttribute('position'),n=rollerGeometry.getAttribute('normal'),colors=[] as number[];
for(let i=0;i<p.count;i++){
 const cap=Math.abs(n.getZ(i))>.8;
 const color=cap?end:p.getX(i)>.35&&p.getY(i)>-.26&&p.getY(i)<.26?dark:steel;
 colors.push(color.r,color.g,color.b);
}
rollerGeometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
export const rollerMaterial=new T.MeshLambertMaterial({vertexColors:true});
const fallback=new T.MeshLambertMaterial({color:steel});
export function roller(parent:T.Object3D,x:number,y:number,z:number,diameter:number,length:number,axis:'x'|'z'='z'){
 const part=new T.Mesh(rollerGeometry,rollerMaterial);
 part.name='Antriebsrolle';part.userData.fallbackMaterial=fallback;
 part.position.set(x,y,z);part.scale.set(diameter,diameter,length);
 if(axis==='x')part.rotation.y=Math.PI/2;
 parent.add(part);return part;
}
// The model is circular in the local XY plane, so local Z stays the axle
// even when the entire conveyor inclines or is turned in the building grid.
export function spin(part:T.Mesh,radians:number){part.rotateZ(radians);}
const rodGeometry=new T.CylinderGeometry(.5,.5,1,12,1,false);
function roundGeometry(color:number){
 const g=rodGeometry.clone(),c=new T.Color(color),p=g.getAttribute('position');
 g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:p.count},()=>[c.r,c.g,c.b]).flat(),3));
 return g;
}
const rods=new Map<number,{geometry:T.BufferGeometry,material:T.MeshLambertMaterial,fallback:T.MeshLambertMaterial}>();
export function hydraulicCylinder(parent:T.Object3D,x:number,y:number,z:number,diameter:number,height:number,color:number){
 let set=rods.get(color);
 if(!set){set={geometry:roundGeometry(color),material:new T.MeshLambertMaterial({vertexColors:true}),fallback:new T.MeshLambertMaterial({color})};rods.set(color,set);}
 const part=new T.Mesh(set.geometry,set.material);
 part.name='Hydraulikzylinder';part.userData.fallbackMaterial=set.fallback;
 part.position.set(x,y,z);part.scale.set(diameter,height,diameter);parent.add(part);return part;
}
