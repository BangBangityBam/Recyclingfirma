import * as T from 'three';
import type {Dock} from './campus';
import {hydraulicCylinder,roller,spin} from './round-motion';

export const DOCK_PRESS_BED=1.16;
export function dockPressPlan(d:Dock){
 const direction=d.relocated?Math.sign(d.z-d.roadZ)||1:d.sector.key==='yard'?-1:1;
 return {direction,pressZ:d.z+direction*1.50,binZ:d.z+direction*2.94,bed:DOCK_PRESS_BED,
  bodies:[
   {x:d.x,z:d.z+direction*1.50,w:4.2,d:1.16,h:.12,bottom:1.04},
   {x:d.x,z:d.z+direction*2.20,w:4.2,d:.24,h:.12,bottom:1.04},
   {x:d.x,z:d.z+direction*2.94,w:4.2,d:1.02,h:.85,bottom:0},
   ...[-1,1].map(side=>({x:d.x+side*2.06,z:d.z+direction*1.50,w:.25,d:.34,h:1.06,bottom:0}))
  ]};
}
export type DockPressLoad={x:number;z:number;top:number;halfX:number;halfZ:number};
export type DockPressPose=((active:boolean,progress:number,loads?:readonly DockPressLoad[])=>void)&{output:(pieces:readonly T.Group[])=>void};
const geo=new T.BoxGeometry(),mats=new Map<number,T.MeshLambertMaterial>();
function box(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number){
 let m=mats.get(c);if(!m){m=new T.MeshLambertMaterial({color:c});mats.set(c,m);}
 const part=new T.Mesh(geo,m);part.position.set(x,y,z);part.scale.set(w,h,d);parent.add(part);return part;
}
export function buildDockPress(root:T.Group,d:Dock,color:number):DockPressPose{
 const s=dockPressPlan(d),group=new T.Group();group.position.set(d.x,0,d.z);group.name='Rampenpresse · '+d.label;root.add(group);
 const Z=s.pressZ-d.z,B=s.binZ-d.z,D=s.direction,ink=0x334b59,steel=0x9aabb2;
 // All fixed components remain within the original ramp's dedicated
 // work envelope. The processing deck is separate from the raw pickup mat.
 for(const side of [-1,1]){
  box(group,side*2.72,3.99,Z,.24,.92,.32,ink);
  box(group,side*2.06,.53,Z,.13,1.06,.20,ink);
  box(group,side*2.06,.10,Z,.25,.20,.34,ink);
 }
 box(group,0,4.47,Z,5.64,.34,1.30,ink);
 box(group,0,4.26,Z,4.40,.10,1.18,color);
 box(group,0,1.10,Z,4.2,.12,1.16,0x546772).name='Rampenpresse · Stahlbett';
 const rolls=Array.from({length:3},(_,i)=>{const r=roller(group,0,1.12,D*(1.99+i*.105),.08,4.15,'x');r.name='Rampenpresse · Auswurfrolle';return r;});
 const base=box(group,0,.09,B,4.20,.18,1.02,ink);base.userData.cargoBinRole='floor';
 const wall=(x:number,y:number,z:number,w:number,h:number,depth:number,normal:number[])=>{
  const o=box(group,x,y,z,w,h,depth,color);o.name='Rampenpresse · Containerwand';o.userData.cargoBinRole='wall';o.userData.fleetCargoWallNormal=normal;return o;
 };
 for(const side of [-1,1])wall(side*2.04,.515,B,.12,.67,1.02,[side,0,0]);
 wall(0,.515,B+D*.45,3.96,.67,.12,[0,0,D]);
 wall(0,.335,B-D*.45,3.96,.31,.12,[0,0,-D]);
 const length=Math.hypot(.33,.42),angle=Math.atan2(.42,.33);
 const chute=box(group,0,.95-.05/Math.cos(angle),D*2.415,3.98,.10,length,steel);chute.rotation.x=D*angle;chute.name='Rampenpresse · Auswurfrutsche';
 // Four independent mechanically guided plungers contact the actual
 // material height, with real telescoping rods captured by the sleeves.
 const press=Array.from({length:4},(_,i)=>{
  const x=(i-1.5)*.92,plate=box(group,x,3.72,Z,.88,.23,1.10,color);plate.name='Rampenpresse · Pressplatte '+i;
  const sleeve=hydraulicCylinder(group,x,4.04,Z,.34,.44,ink);sleeve.name='Rampenpresse · Zylindergehäuse '+i;
  const rod=hydraulicCylinder(group,x,3.93,Z,.15,.28,steel);rod.name='Rampenpresse · Kolbenstange '+i;
  const picker=new T.Group();picker.name='Rampenpresse · Zuführgreifer '+i;group.add(picker);
  const cable=hydraulicCylinder(picker,0,1,0,.035,1,ink),carrier=box(picker,0,0,0,.26,.12,.20,ink);
  const left=box(picker,-.14,-.10,0,.055,.20,.16,steel),right=box(picker,.14,-.10,0,.055,.20,.16,steel);
  return {x,plate,sleeve,rod,picker,cable,carrier,left,right};
 });
 const stock=new T.Group();stock.name='Rampenpresse · Ausgabebestand '+d.label;root.add(stock);
 let last=0,wasActive=false;
 const pose=(active:boolean,progress:number,loads:readonly DockPressLoad[]=[])=>{
  if(active&&!wasActive)stock.clear();wasActive=active;
  const t=active?T.MathUtils.clamp(progress,0,1):0,stroke=T.MathUtils.smoothstep(t,.26,.41)-T.MathUtils.smoothstep(t,.62,.74);
  for(const [i,h] of press.entries()){
   const l=loads[i],top=l?.top??DOCK_PRESS_BED;
   h.plate.position.y=T.MathUtils.lerp(3.72,top+.116,active&&l?stroke:0);
   const lower=h.plate.position.y+.115,upper=4.23;h.rod.position.y=(upper+lower)/2;h.rod.scale.y=upper-lower;
   h.picker.visible=active&&!!l&&t<.26;
   if(h.picker.visible&&l){
    h.picker.position.set(l.x-d.x,l.top+.10,l.z-d.z);
    h.cable.position.y=(4.05-h.picker.position.y)/2;h.cable.scale.y=Math.max(.04,4.05-h.picker.position.y);
    h.left.position.x=-Math.min(.44,l.halfX+.03);h.right.position.x=Math.min(.44,l.halfX+.03);
   }
  }
  if(active&&t>=.74){const travel=Math.max(0,t-Math.max(last,.74));for(const r of rolls)spin(r,travel/.04*4);}
  last=t;
 };
 pose(false,0);
 return Object.assign(pose,{output:(pieces:readonly T.Group[])=>{
  stock.clear();for(const item of pieces){const o=item.clone(true);o.traverse(part=>{if(part instanceof T.Mesh){part.userData.cargoBinRole='contents';part.userData.cargoBinAnchor=[d.x,0,s.binZ];}});stock.add(o);}
 }});
}
