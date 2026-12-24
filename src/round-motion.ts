import * as T from 'three';
// One low-poly indexed model and material are shared by every roller. A
// contrasting longitudinal stripe makes rotation visible without more meshes.
const steel=new T.Color(0x9aaab0),dark=new T.Color(0x3e5765),end=new T.Color(0x6a7e85);
// Keep the original twelve-sided cylinder and rotation axle, but make
// every outer face an explicit quad. In the software renderer the two
// halves of a long roller face can otherwise be depth-sorted separately.
function stableRoller(){
 const g=new T.CylinderGeometry(.5,.5,1,12,1,false);
 const positions:number[]=[],normals:number[]=[],colors:number[]=[],indices:number[]=[];
 const p=(j:number,z:number)=>new T.Vector3(.5*Math.cos(j*Math.PI/6),.5*Math.sin(j*Math.PI/6),z);
 const face=(points:T.Vector3[],c:T.Color,cap=false)=>{
  const i=positions.length/3,n=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
  for(const v of points){positions.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);colors.push(c.r,c.g,c.b);}
  indices.push(i,i+1,i+2);if(!cap)indices.push(i,i+2,i+3);
 };
 for(let j=0;j<12;j++){
  face([p(j,-.5),p(j+1,-.5),p(j+1,.5),p(j,.5)],j===0||j===11?dark:steel);
  const low=new T.Vector3(0,0,-.5),high=new T.Vector3(0,0,.5);
  face([low,p(j+1,-.5),p(j,-.5),low.clone()],end,true);
  face([high,p(j,.5),p(j+1,.5),high.clone()],end,true);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.deleteAttribute('uv');g.setIndex(indices);g.clearGroups();
 g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export const rollerGeometry=stableRoller();
export const rollerMaterial=new T.MeshLambertMaterial({vertexColors:true});
const fallback=new T.MeshLambertMaterial({color:steel});
export function roller(parent:T.Object3D,x:number,y:number,z:number,diameter:number,length:number,axis:'x'|'z'='z'){
 const part=new T.Mesh(rollerGeometry,rollerMaterial);
 part.name='Antriebsrolle';part.userData.fallbackMaterial=fallback;part.userData.stableFaces=true;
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
// Existing cylinders, torus meshes and curved components must not become
// boxes in the Canvas renderer. Respect normal distance LOD for repetitive
// cargo/tyres; preserve the actual silhouette for small distinctive details.
export function roundedFallback<M extends T.Mesh>(mesh:M,always=false,owned=false){
 mesh.userData.fallbackMaterial=mesh.material;if(always)mesh.userData.lowPolySilhouette=true;if(owned)mesh.userData.ownedGeometry=true;return mesh;
}
