import * as T from 'three';
import {GATE_Z,GATE_X,DEPOT_GATE_X,INDUSTRY_GATE_X} from './yard';
type Surface={x:number,z:number,w:number,d:number,index:number};
export const roadSurface=(floor:T.Mesh,index:number):Surface=>{
 const w=floor.scale.x,d=floor.scale.z;
 return {x:floor.position.x-w/2,z:floor.position.z-d/2,w,d,index};
};
const asphalt=0x495963,concrete=0x869395,edgePaint=[0x21bab2,0x549bf8,0xffa52e],white=0xfff5d9;
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0');
const coreWidth=5.25;
export function roadBands(s:Surface){
 const lo=GATE_Z-coreWidth/2,hi=GATE_Z+coreWidth/2;
 return {lo,hi,center:GATE_Z,walkLeft:s.z+.17,walkRight:s.z+s.d-.17};
}
export function roadArt(floors:T.Mesh[],vehicles:T.Object3D[],groups:T.Group[],webgl=true){
 const slab=new T.BoxGeometry(1,1,1);
 for(const [i,floor] of floors.entries()){
  // Collision floor boxes deliberately overlap for reliable driving across
  // the gates. Trim only the meshes to meeting seams, otherwise their
  // coplanar top faces flicker where the two areas overlap.
  const previous=roadSurface(floor,i);
  const left=[GATE_X+.16,DEPOT_GATE_X,INDUSTRY_GATE_X][i];
  const right=i===0?DEPOT_GATE_X:i===1?INDUSTRY_GATE_X:previous.x+previous.w;
  floor.position.x=(left+right)/2;floor.scale.x=right-left;
  const s=roadSurface(floor,i),{x,z,w,d}=s,band=roadBands(s),paint=edgePaint[i];
  const road=(u:number,v:number,a:number,b:number,c:number,name:string)=>{
   const mesh=new T.Mesh(slab,new T.MeshBasicMaterial({color:c}));
   const top=name==='Fahrbahn'?.0008:.0016;
   mesh.position.set(u+a/2,top-.0003,v+b/2);mesh.scale.set(a,.0006,b);
   mesh.name=name;mesh.userData.shell=true;groups[i].add(mesh);
   return mesh;
  };
  // Real lane geometry is flush with the floor in the software renderer.
  // Existing loading-zone paints and dashed center markings remain above it.
  if(!webgl){
   road(x,band.lo,w,coreWidth,asphalt,'Fahrbahn');
   for(const edge of [band.lo,band.hi]){
    road(x,edge-.075,w,.15,paint,'Fahrbahnrand');
    road(x,edge+(edge===band.lo?.125:-.195),w,.07,white,'Randlinie');
   }
   continue;
  }
  const c=document.createElement('canvas');c.width=2048;c.height=768;
  const g=c.getContext('2d')!;
  g.scale(c.width/w,c.height/d);g.translate(-x,-z);
  function rect(u:number,v:number,a:number,b:number,color:string){g.fillStyle=color;g.fillRect(u,v,a,b);}
  rect(x,z,w,d,hex(concrete));
  // Expansion joints and subtle alternating slabs on the pedestrian shoulders.
  for(let u=x;u<x+w;u+=2.15){
   for(const [a,b] of [[z,band.lo],[band.hi,z+d]]){
    rect(u,a,Math.min(2.12,x+w-u),b-a,Math.floor((u-x)/2.15)%2?'#8e9a9d':'#9ba7a7');
    rect(u,a,.035,b-a,'#58686d');
    rect(u+.036,a,.025,b-a,'#c2cbca');
   }
  }
  rect(x,band.lo,w,coreWidth,hex(asphalt));
  for(let j=0;j<14500;j++){
   const u=x+(j*3.9451)%w,v=band.lo+(j*2.231)%coreWidth;
   rect(u,v,.024+(j%3)*.014,.026,j%3?'#182e3a28':'#ccd7d214');
  }
  for(const edge of [band.lo,band.hi]){
   rect(x,edge-.10,w,.20,hex(paint));
   rect(x,edge+(edge===band.lo?.14:-.22),w,.08,hex(white));
   // Wheel paths offset symmetrically from the actual gate center.
   const laneCenter=GATE_Z+(edge===band.lo?-1:1)*1.29;
   for(const offset of [-.60,.60])rect(x,laneCenter+offset-.10,w,.20,'#152b3524');
  }
  // Paint only the shoulders; the center line is provided by laneDashes
  // above the surface. Do not duplicate an offset center line or crosswalk.
  for(const side of [-1,1]){
   const pathZ=GATE_Z+side*3.36;
   if(pathZ<z+.14||pathZ>z+d-.14)continue;
   for(let u=x+.85;u<x+w-.3;u+=2.7){
    rect(u,pathZ-.17,.72,.34,'#d8ddd691');
    rect(u+.15,pathZ-.09,.42,.18,'#6f8486');
   }
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const top=new T.MeshBasicMaterial({map}),base=new T.MeshBasicMaterial({color:concrete});
  // Only the upward face has road UVs; vertical exposed edges are concrete.
  floor.material=[base,base,top,base,base,base];
  // Trees beyond the perimeter, leaving both side roads open.
  const trees=new T.InstancedMesh(new T.ConeGeometry(1,1,7),new T.MeshLambertMaterial(),64);
  let n=0;
  for(const zz of [-2,15])for(let xx=Math.max(12,x);xx<x+w;xx+=2.6){
   if(n+2>64||(zz<0?xx<24:xx>32&&xx<48))continue;
   const h=3.8+1.6*Math.sin(xx*4+zz);
   for(const j of [0,1]){
    const r=1.8-j*.48;
    trees.setMatrixAt(n,new T.Matrix4().makeScale(r,h*.79,r).setPosition(xx,h*(.35+j*.26),zz+Math.sin(xx)));
    trees.setColorAt(n++,new T.Color(j?0x4a9378:0x25665a));
   }
  }
  trees.count=n;groups[i].add(trees);
 }
 if(!webgl)return;
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d')!,fade=g.createRadialGradient(64,64,26,64,64,64);
 fade.addColorStop(0,'#071521ad');fade.addColorStop(1,'#07152100');
 g.fillStyle=fade;g.fillRect(0,0,128,128);
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
 vehicles.forEach((vehicle,i)=>{
  const m=new T.Mesh(new T.PlaneGeometry(i?3.95:2.85,i?5.15:4.4),shadow);
  m.rotation.x=-Math.PI/2;m.position.y=.012;vehicle.add(m);
 });
}
