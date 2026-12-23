import * as T from 'three';
import {addVergeTrees,safeVergeTree,type VergeTree} from './tree-art';
import {sectors} from './campus';
import {splitMarking} from './park-detail';
import {streetPaintMesh,type StreetMark} from './street-finish';
import {GATE_Z,GATE_X,DEPOT_GATE_X,INDUSTRY_GATE_X} from './yard';
type Surface={x:number,z:number,w:number,d:number,index:number};
export const roadSurface=(floor:T.Mesh,index:number):Surface=>{
 const w=floor.scale.x,d=floor.scale.z;
 return {x:floor.position.x-w/2,z:floor.position.z-d/2,w,d,index};
};
const asphalt=0x4c565b,concrete=0x869395,white=0xe4ded0;
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0');
const coreWidth=5.25;
export function roadBands(s:Surface){
 const lo=GATE_Z-coreWidth/2,hi=GATE_Z+coreWidth/2;
 return {lo,hi,center:GATE_Z,walkLeft:s.z+.17,walkRight:s.z+s.d-.17};
}
export function roadArt(floors:T.Mesh[],vehicles:T.Object3D[],groups:T.Group[],webgl=true){
 const slab=new T.BoxGeometry(1,1,1);
 const trees:VergeTree[]=[];
 for(const [i,floor] of floors.entries()){
  // Collision floor boxes deliberately overlap for reliable driving across
  // the gates. Trim only the meshes to meeting seams, otherwise their
  // coplanar top faces flicker where the two areas overlap.
  const previous=roadSurface(floor,i);
  const left=[GATE_X+.16,DEPOT_GATE_X,INDUSTRY_GATE_X][i];
  const right=i===0?DEPOT_GATE_X:i===1?INDUSTRY_GATE_X:previous.x+previous.w;
  floor.position.x=(left+right)/2;floor.scale.x=right-left;
  const s=roadSurface(floor,i),{x,z,w,d}=s,band=roadBands(s);
  const branch=i<2?sectors[i].road:null;
  const branchSide=i===0?-1:1;
  const gap=branch?[[Math.max(x,branch.x),Math.min(x+w,branch.x+branch.w)] as const]:[];
  const edgeSegments=(side:number)=>splitMarking(x,x+w,side===branchSide?gap:[]);
  const join=branch?{x:Math.max(x,branch.x),w:Math.min(x+w,branch.x+branch.w)-Math.max(x,branch.x),z:branchSide<0?z:band.hi,d:branchSide<0?band.lo-z:z+d-band.hi}:null;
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
   // The painter renderer cannot rely on millimetre box depth ordering.
   // Draw the lane, branching pavement and edge paint in one ordered pass.
   const marks:StreetMark[]=[];
   const paint=(u:number,v:number,a:number,b:number,c:number,name:string)=>{
    const mesh=road(u,v,a,b,c,name);mesh.visible=false;
    marks.push({x:u,z:v,w:a,d:b,color:c});
   };
   paint(x,band.lo,w,coreWidth,asphalt,'Fahrbahn');
   if(join&&join.w>0)paint(join.x,join.z,join.w,join.d,asphalt,'Abzweig');
   for(const edge of [band.lo,band.hi])for(const [a,b] of edgeSegments(edge===band.lo?-1:1))
    paint(a,edge+(edge===band.lo?.035:-.115),b-a,.08,white,'Randlinie');
   const surface=streetPaintMesh(groups[i],s,marks,false,'Verbindungsstraße · Bodenfarbe');
   surface.userData.roadPaint=false;surface.userData.spinePaint=true;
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
    rect(u,a,Math.min(2.12,x+w-u),b-a,Math.floor((u-x)/2.15)%2?'#929b9d':'#98a2a1');
    rect(u,a,.035,b-a,'#58686d');
    rect(u+.036,a,.025,b-a,'#c2cbca');
   }
  }
  rect(x,band.lo,w,coreWidth,hex(asphalt));
  if(join&&join.w>0)rect(join.x,join.z,join.w,join.d,hex(asphalt));
  for(let j=0;j<14500;j++){
   const u=x+(j*3.9451)%w,v=band.lo+(j*2.231)%coreWidth;
   rect(u,v,.024+(j%3)*.014,.026,j%3?'#182e3a28':'#ccd7d214');
  }
  for(const edge of [band.lo,band.hi]){
   for(const [a,b] of edgeSegments(edge===band.lo?-1:1))rect(a,edge+(edge===band.lo?.035:-.115),b-a,.08,hex(white));
   // Wheel paths offset symmetrically from the actual gate center.
   const laneCenter=GATE_Z+(edge===band.lo?-1:1)*1.29;
   for(const offset of [-.60,.60])rect(x,laneCenter+offset-.10,w,.20,'#152b3524');
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const top=new T.MeshBasicMaterial({map}),base=new T.MeshBasicMaterial({color:concrete});
  // Only the upward face has road UVs; vertical exposed edges are concrete.
  floor.material=[base,base,top,base,base,base];
 }
 // One global placement pass retains gaps at gates and avoids the
 // duplicated crowns formerly generated independently for each road slab.
 for(const zz of [-3,15.5])for(let x=12;x<73;x+=4.8){
  const z=zz+Math.sin(x)*.4,radius=1.32+.20*Math.cos(x*1.3);
  if(!safeVergeTree(x,z,radius)||trees.some(t=>Math.hypot(t.x-x,t.z-z)<t.radius+radius+.5))continue;
  trees.push({x,z,radius,height:4.35+.65*Math.sin(x*4+zz)});
 }
 addVergeTrees(groups[2],trees.filter(t=>t.x>=INDUSTRY_GATE_X),webgl);
 addVergeTrees(groups[1],trees.filter(t=>t.x>=DEPOT_GATE_X&&t.x<INDUSTRY_GATE_X),webgl);
 addVergeTrees(groups[0],trees.filter(t=>t.x<DEPOT_GATE_X),webgl);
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
