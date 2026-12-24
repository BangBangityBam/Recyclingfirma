import * as T from 'three';
import {hydraulicCylinder} from './round-motion';

// Machine timers remain the sole owner of material and payouts. This rig
// only renders their indexed feed, dwell, compression and discharge stroke.
export type PressMode='compress'|'form'|'inspect';
export function indexedFeed(p:number,travel:number){
 const t=T.MathUtils.clamp(p,0,1);
 return t<.26?T.MathUtils.lerp(-travel,0,t/.26):t<=.74?0:travel*(t-.74)/.26;
}
export function indexedPress(root:T.Group,cargo:T.Group,head:T.Mesh|undefined,options:{
 x:number;z:number;bed:number;travel:number;mode:PressMode;mount:number;
 compression?:number;rotate?:(angle:number)=>void;radius?:number;output?:ReturnType<typeof processBin>;
}){
 const {x,z,bed,travel,mode,mount,rotate,radius=.14,output}=options;
 cargo.updateWorldMatrix(true,true);
 const b=new T.Box3().setFromObject(cargo,true),origin=cargo.getWorldPosition(new T.Vector3());
 const bottom=b.min.y-origin.y,height=b.max.y-b.min.y,baseScale=cargo.scale.y;
 const half=head?head.scale.y/2:0,upper=head?Math.min(head.position.y,mount-.065-half):0;
 let sleeve:T.Mesh|undefined,rod:T.Mesh|undefined;
 if(head&&mode!=='inspect'){
  sleeve=hydraulicCylinder(root,x,mount-.12,z,.31,.24,0x526568);sleeve.name='Pressfahrt · festes Zylindergehäuse';
  rod=hydraulicCylinder(root,x,mount-.16,z,.14,.32,0xb2c4c7);rod.name='Pressfahrt · geführte Kolbenstange';
  // Entire rod remains captured inside the fixed sleeve; the upper end
  // never moves out of the housing as the lower end follows the head.
  sleeve.userData.lowPolySilhouette=true;rod.userData.lowPolySilhouette=true;
 }
 let lastP=-1,lastX=travel,activeBefore=false,angle=0,priorCount=-1;
 return (p:number,count:number)=>{
  if(p===lastP&&count===priorCount)return;
  const active=p>=0,t=T.MathUtils.clamp(p,0,1),out=output?.position(t,active,count,travel),feed=out?.x??(active?indexedFeed(t,travel):travel);
  // Closed station only compresses materials with a real compacting
  // process. Moulding/contact keeps the finished silhouette; inspection,
  // hazardous and electrical parts never deform.
  const reduced=mode==='compress'?(options.compression??.55):1;
  const size=active?T.MathUtils.lerp(1,reduced,T.MathUtils.smoothstep(t,.41,.57)):reduced;
  const stroke=active&&mode!=='inspect'?T.MathUtils.smoothstep(t,.26,.41)-T.MathUtils.smoothstep(t,.62,.74):0;
  const end=output?Math.min(feed,travel+1.5):feed,limit=output?travel+1.5:travel;
  const travelDelta=active?(activeBefore?(t>=lastP?end-lastX:limit-lastX+end+travel):end+travel):(activeBefore?limit-lastX:0);
  if(travelDelta&&rotate){angle=(angle-travelDelta/radius)%(2*Math.PI);rotate(angle);}
  cargo.visible=active||count>0;cargo.position.set(x+feed,(out?.y??bed)-bottom*size,z);cargo.scale.y=baseScale*size;output?.display(count,active,out!.inside);
  if(head){
   head.position.y=T.MathUtils.lerp(upper,bed+height*size+half+.001,stroke);
   if(rod){const lower=head.position.y+half,top=mount-.035;rod.position.y=(top+lower)/2;rod.scale.y=top-lower;}
  }
  activeBefore=active;lastP=p;lastX=end;priorCount=count;
 };
}

type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>T.Mesh;
export type ProcessBinSpec={x:number;z:number;w:number;d:number;h:number;machineX:number;name:string;edge:number};
export function processBinSpec(m:{x:number;z:number;w:number},name:string):ProcessBinSpec{
 return {x:m.x+m.w/2+1.95,z:m.z,w:3.6,d:3.4,h:1.4,machineX:m.x,edge:m.w/2,name};
}
// A real discharge chute and separate collection bin for finished parts.
// Its stock display is driven by the existing authoritative goods count.
export function processBin(root:T.Group,box:Box,cargo:T.Group,s:ProcessBinSpec,bed:number,color:number,finalScale=1){
 const bin=new T.Group();bin.name='Sammelcontainer · '+s.name;bin.position.set(s.x,0,s.z);root.add(bin);
 const ink=0x344c53,metal=0x9ba9ab,anchor=[s.x,0,s.z];
 const p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>box(bin,x,y,z,w,h,d,c);
 p(0,.09,0,s.w,.18,s.d,ink).userData.cargoBinRole='floor';
 const wall=(x:number,y:number,z:number,w:number,h:number,d:number,normal:number[])=>{
  const o=p(x,y,z,w,h,d,color);o.name='Sammelcontainer · Wand';o.userData.cargoBinRole='wall';o.userData.fleetCargoWallNormal=normal;return o;
 };
 for(const side of [-1,1])wall(0,.79,side*(s.d/2-.06),s.w,1.22,.12,[0,0,side]);
 wall(s.w/2-.06,.79,0,.12,1.22,s.d-.24,[1,0,0]);
 wall(-s.w/2+.06,.285,0,.12,.21,s.d-.24,[-1,0,0]);
 for(const side of [-1,1])for(const X of [-1.2,0,1.2])p(X,.79,side*(s.d/2-.035),.08,1.17,.06,ink);
 // Chute starts over the conveyor apron, passes above the low inlet lip
 // and ends clear of the incoming item's trailing edge before it falls.
 const start=s.edge-.25,end=s.edge+1.12,finish=.72;
 const angle=Math.atan2(finish-bed,end-start),length=Math.hypot(end-start,finish-bed);
 const chute=p((start+end)/2-(s.x-s.machineX),(bed+finish)/2-.045/Math.cos(angle),0,length,.09,1.50,metal);
 chute.name='Mechanischer Auswurf · Rutsche';chute.rotation.z=angle;
 for(const side of [-1,1]){const rail=p((start+end)/2-(s.x-s.machineX),(bed+finish)/2+.078,side*.77,length,.15,.06,ink);rail.rotation.z=angle;}
 cargo.updateWorldMatrix(true,true);const initial=new T.Box3().setFromObject(cargo,true),origin=cargo.getWorldPosition(new T.Vector3());
 const rear=origin.x-initial.min.x;
 const tag=(o:T.Group,inside:boolean)=>{
  if(o.userData.inDischargeBin===inside)return;o.userData.inDischargeBin=inside;
  o.traverse(part=>{if(part instanceof T.Mesh){if(inside){part.userData.cargoBinRole='contents';part.userData.cargoBinAnchor=anchor;}else{delete part.userData.cargoBinRole;delete part.userData.cargoBinAnchor;}}});
 };
 const existing=[-1.12,1.12].map(z=>{
  const g=cargo.clone(true);g.name='Sammelcontainer · Lagerbestand';bin.add(g);g.scale.multiplyScalar(.60);g.scale.y*=finalScale;g.position.set(.40,0,z);
  g.updateWorldMatrix(true,true);g.position.y=.18-new T.Box3().setFromObject(g,true).min.y;g.visible=false;tag(g,true);return g;
 });
 return {
  position(p:number,active:boolean,count:number,travel:number){
   if(!active)return count?{x:s.edge+2.05,y:.18,inside:true}:{x:travel,y:bed,inside:false};
   if(p<=.74)return {x:indexedFeed(p,travel),y:bed,inside:false};
   if(p<=.89)return {x:T.MathUtils.lerp(0,start,(p-.74)/.15),y:bed,inside:false};
   if(p<=.97){
    const x=T.MathUtils.lerp(start,s.edge+2.05,(p-.89)/.08);
    return {x,y:T.MathUtils.lerp(bed,finish,T.MathUtils.clamp((x-rear-start)/(end-start),0,1)),inside:x-rear>s.edge+.28};
   }
   const fall=(p-.97)/.03;
   return {x:s.edge+2.05,y:T.MathUtils.lerp(finish,.18,fall*fall),inside:true};
  },
  display(count:number,active:boolean,inside:boolean){
   const alreadyStored=Math.max(0,count-(active?0:1));existing.forEach((g,i)=>g.visible=i<alreadyStored);tag(cargo,inside);
  }
 };
}
