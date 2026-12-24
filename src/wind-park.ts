import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {TERRAIN} from './landscape';

// Towers stand outside the east fence. Six draw calls for the complete park.
// All geometry is shared, including the tapered blades and service fittings.
export function windPark(parent:T.Group,webgl=true){
 const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
 const white=0xfff8eb,orange=0xff7429,blue=0x314f63,mint=0x1ec5af,steel=0x889a9e;
 function part(g:T.BufferGeometry,color:number,x:number,y:number,z:number,angle=0){
  const shape=g.index?g.toNonIndexed():g;
  shape.deleteAttribute('uv');shape.translate(x,y,z);shape.rotateX(angle);
  const tint=new T.Color(color),rgb=new Float32Array(shape.attributes.position.count*3);
  for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i);
  shape.setAttribute('color',new T.BufferAttribute(rgb,3));return shape;
 }
 const cylinder=(top:number,bottom:number,length:number)=>new T.CylinderGeometry(top,bottom,length,webgl?16:8);
 const box=(w:number,h:number,d:number)=>new T.BoxGeometry(w,h,d);
 const axial=(top:number,bottom:number,length:number)=>cylinder(top,bottom,length).rotateZ(Math.PI/2);
 const stationary=[
  // The old foundation stopped 42.5 cm above the terrain. Sink the
  // concrete footing into the ground, preserving the tower datum.
  part(cylinder(2.12,2.34,.32-TERRAIN.top),0x888f88,0,(TERRAIN.top+.32)/2,0),
  part(cylinder(1.40,1.63,.30),blue,0,.47,0),
  part(cylinder(.57,1.32,22.78),white,0,11.99,0),
  part(cylinder(1.26,1.33,2.6),blue,0,1.90,0),
  part(cylinder(1.18,1.27,.24),mint,0,3.3,0),
  part(cylinder(.65,.68,.64),orange,0,19.5,0),
  part(cylinder(.78,.69,.42),steel,0,22.82,0),
  // Rounded nacelle toward rotor, with rear cooling louvers.
  part(box(3.9,1.72,1.9),white,.08,23.23,0),
  part(axial(.97,.76,.75),white,-1.99,23.23,0),
  part(box(.24,1.45,1.66),orange,2.15,23.23,0),
  part(box(.13,.88,1.05),steel,2.36,23.23,0),
  part(box(.07,.5,.75),0x445c66,2.45,23.23,0),
  part(box(.73,1.83,.13),blue,-.77,1.63,1.18),
  part(box(.64,.10,.30),steel,-.77,.64,1.20),
  part(box(.105,.083,.085),orange,-.52,1.58,1.27),
  part(box(.15,.22,.15),steel,1.24,24.22,0),
  part(box(.21,.13,.21),orange,1.24,24.39,0),
 ];
 for(const side of [-1,1])for(let i=0;i<5;i++)
  stationary.push(part(box(.08,.75,.05),steel,.94+i*.15,23.20,side*.955));
 const tower=mergeGeometries(stationary);
 // Aerodynamic tapered foil. Cross sections follow the blade's span,
 // with slight chord sweep and twist. Orange tip is its own geometry.
 function blade(from:number,to:number,color:number,theta:number){
  const sections=[
   [1.0,.32,.32,0],[2.1,.90,.22,.04],[4.2,1.20,.14,.15],
   [6.6,.85,.09,.27],[8.65,.52,.06,.42],[10.30,.13,.035,.53]
  ];
  const points:number[]=[],indices:number[]=[];
  for(let i=from;i<=to;i++){
   const [r,chord,depth,sweep]=sections[i];
   // Six-point foil with rounded leading edge and narrow trailing edge.
   for(const [u,v] of [[0,-.5],[.65,-.27],[.15,.5],[-.15,.5],[-.65,-.27],[-.32,-.46]]){
    const twist=.24*(1-r/10.3);
    const a=u*depth,b=v*chord;
    points.push(a*Math.cos(twist)-b*Math.sin(twist),r,sweep+a*Math.sin(twist)+b*Math.cos(twist));
   }
  }
  for(let i=0;i<to-from;i++)for(let j=0;j<6;j++){
   const a=i*6+j,b=i*6+(j+1)%6,c=b+6,d=a+6;indices.push(a,d,b,b,d,c);
  }
  // Do not cap both sides of the shared orange-tip boundary. Those
  // identical triangles used to occupy one plane at the material seam.
  for(let i=1;i<5;i++){if(from===0)indices.push(0,i,i+1);if(to===sections.length-1){const k=(to-from)*6;indices.push(k,k+i+1,k+i);}}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));geometry.setIndex(indices);geometry.computeVertexNormals();
  return part(geometry,color,0,0,0,theta);
 }
 const blades=[part(axial(.78,.89,1.38),blue,0,0,0),part(new T.SphereGeometry(.83,webgl?12:8,webgl?8:5),white,-.56,0,0)];
 for(let i=0;i<3;i++){
  const theta=i*Math.PI*2/3;
  // Root collar bridges the hub to the foil instead of leaving a gap.
  blades.push(part(cylinder(.27,.36,1.15),steel,0,1.04,0,theta),blade(0,4,white,theta),blade(4,5,orange,theta));
 }
 const rotor=mergeGeometries(blades);
 if(!tower||!rotor)throw new Error('Windpark-Geometrie');
 // The software renderer only projects indexed model triangles.
 // Convert the merged flat buffers without changing any positions.
 if(!webgl)for(const geometry of [tower,rotor])geometry.setIndex(Array.from({length:geometry.getAttribute('position').count},(_,i)=>i));
 const units=[-39,-16,28].map((z,i)=>{
  const mast=new T.Mesh(tower,paint),wheel=new T.Mesh(rotor,paint);
  mast.name='Windrad '+(i+1);wheel.name='Rotor '+(i+1);
  mast.position.set(226,0,z);wheel.position.set(-2.73,23.23,0);wheel.rotation.x=i*.7;
  if(!webgl)for(const m of [mast,wheel]){m.userData.fallbackMaterial=paint;m.userData.lowPolySilhouette=true;}
  mast.visible=false;mast.add(wheel);parent.add(mast);return {mast,wheel};
 });
 return (count:number,dt:number)=>{
  for(let i=0;i<units.length;i++){
   const {mast,wheel}=units[i];mast.visible=i<count;
   if(mast.visible&&Number.isFinite(dt)&&dt>0)wheel.rotation.x=(wheel.rotation.x+dt*(.58+.05*i))%(Math.PI*2);
  }
 };
}
