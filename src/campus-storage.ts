import * as T from 'three';
import {sectors,type Sector} from './campus';
import {factoryModel,type FactoryModel} from './factory-art';
import {stableBoxBatch,stableFallbackBoxes} from './stable-box-faces';
import type {Shift} from './shift-store';

export type StorageKind='container'|'pallets'|'bins'|'rack'|'pipes'|'utility'|'tank'|'coils'|'ibc'|'drums'|'bales'|'maintenance';
export type StorageZone={sector:Sector;id:string;x:number;z:number;w:number;d:number;kind:StorageKind;title:string};
export type StorageFootprint={sector:Sector;id:string;x:number;z:number;w:number;d:number;height:number};
const kinds:Record<string,StorageKind[]>={
 A:['bins','pallets','container','pallets','rack','container','bins','pallets','container','rack','pallets','bins','ibc','bales','drums','maintenance','bales','ibc','maintenance','drums','pallets','bins','bales','maintenance','ibc','drums','pallets','bins'],
 B:['rack','container','pallets','coils','container','rack','container','pallets','coils','rack','pallets','container','bales','maintenance','ibc','drums','maintenance','bales','drums','ibc','rack','pallets','bins','container','drums','bales','maintenance','ibc'],
 C:['pipes','utility','tank','coils','pipes','tank','utility','coils','utility','pipes','coils','tank','maintenance','drums','ibc','bales','ibc','maintenance','bales','drums','bins','pipes','maintenance','drums','bales','ibc','rack','container']
};
const titles:Record<StorageKind,string>={container:'CONTAINER',pallets:'PALETTEN',bins:'WERTSTOFFE',rack:'MATERIALLAGER',pipes:'ROHRLAGER',utility:'WARTUNG',tank:'VERSORGUNG',coils:'STAHLCOILS',ibc:'FLÜSSIGKEIT',drums:'FASSLAGER',bales:'PRESSBALLEN',maintenance:'WERKZEUG'};
// Eleven deliberate storage strips per district after removing three conflicts. Align stock beside the
// perimeter and four workshop aprons; remove the scattered interior pads.
// The retained footprints are a subset of v101, so no saved position gains
// a new obstruction from this consolidation.
export const storageZones:StorageZone[]=sectors.flatMap(sector=>{
 const lot=sector.lot,innerW=Math.min(4.05,lot.w*.0355),edgeW=Math.min(3.2,lot.w*.032);
 const points=[
  [.17,.32,innerW,9.0],[.17,.68,innerW,9.0],[.83,.32,innerW,9.0],[.83,.68,innerW,9.0],
  [edgeW/2/lot.w+.009,.24,edgeW,9.7],[edgeW/2/lot.w+.009,.76,edgeW,9.7],
  [1-edgeW/2/lot.w-.009,.24,edgeW,9.7],[1-edgeW/2/lot.w-.009,.76,edgeW,9.7],
  [.43,.32,innerW,9.0],[.43,.68,innerW,9.0],[.57,.32,innerW,9.0],[.57,.68,innerW,9.0],
  [.30,.18,6.4,4.4],[.30,.42,6.4,4.4],[.30,.58,6.4,4.4],[.30,.82,6.4,4.4],
  [.70,.18,6.4,4.4],[.70,.42,6.4,4.4],[.70,.58,6.4,4.4],[.70,.82,6.4,4.4],
  [.22,.42,4.1,4.4],[.22,.58,4.1,4.4],[.38,.42,4.1,4.4],[.38,.58,4.1,4.4],
  [.62,.42,4.1,4.4],[.62,.58,4.1,4.4],[.78,.18,4.1,4.4],[.78,.82,4.1,4.4]
 ] as const;
 return points.map(([u,v,w,d],idx)=>({sector,id:sector.code+'-S'+(idx+1),x:sector.key==='yard'&&idx===15?60.5:lot.x+u*lot.w,z:lot.z+v*lot.d,w,d,kind:kinds[sector.code][idx],title:titles[kinds[sector.code][idx]]})).filter((_,idx)=>[0,1,2,3,4,5,6,7,12,15,16,19].includes(idx)&&!(sector.key==='industry'&&idx===12)&&!(sector.key==='yard'&&idx===2)&&!(sector.key==='depot'&&idx===12));
});
// A-S16's west unit used to occupy the actual XL delivery console.
// Put both fixed service units in their own off-road area. A saved
// player's material/vehicle must never acquire a new collider on load.
export function configureRelocatedStorage(shift:Shift|null,roadFleet:unknown,grid:number){
 const i=storageZones.findIndex(z=>z.id==='A-S16');if(i<0)return;
 const z=storageZones[i],near=(x:number,q:number,m:number)=>Math.abs(x-z.x)<z.w/2+m&&Math.abs(q-z.z)<z.d/2+m;
 const road=roadFleet as {x?:number,z?:number}|undefined;
 const roadConflict=Number.isFinite(road?.x)&&Number.isFinite(road?.z)&&near(road!.x!,road!.z!,4.5);
 const conflict=shift&&(
  ([[shift.player,.8],[shift.cart,1.4],[shift.utility,2.7],[shift.tablet,.7]] as const).some(([p,m])=>p&&near(p[0],p[1],m))||
  shift.robots?.some(p=>near(p[0],p[1],1.3))||
  shift.rigs?.some(p=>near(p[0],p[1],9.0))||
  shift.belts?.some(p=>near(p[0]*grid,p[1]*grid,1.05))||
  shift.items.some(p=>p[0]==='loose'&&near(p[2],p[4],1.1)));
 if(roadConflict||conflict)storageZones.splice(i,1);
}
export const storageFootprints:StorageFootprint[]=[];
const cube=new T.BoxGeometry(1,1,1);
const cylinder=new T.CylinderGeometry(.5,.5,1,14);
const steel=0x365063,frame=0x536a76,dark=0x293f49,cream=0xffc65c,wood=0xa67e53;
const boxMaterials=new Map<number,T.MeshLambertMaterial>();
function colorMaterial(color:number){
 let m=boxMaterials.get(color);if(!m){m=new T.MeshLambertMaterial({color});boxMaterials.set(color,m);}return m;
}
const tinted=new WeakMap<T.BufferGeometry,Map<number,T.BufferGeometry>>();
const roundMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function form(parent:T.Object3D,g:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,d:number,color:number){
 let m:T.Mesh;
 if(g===cube)m=new T.Mesh(g,colorMaterial(color));
 else{
  // Round silhouettes use real colored triangles also in the Canvas
  // fallback; distant parts can still fall back to their bounding volume.
  if(!tinted.has(g))tinted.set(g,new Map());
  const colors=tinted.get(g)!;
  if(!colors.has(color)){
   const geo=g.clone(),c=new T.Color(color),values=new Float32Array(geo.attributes.position.count*3);
   for(let i=0;i<values.length;i+=3)c.toArray(values,i);
   geo.setAttribute('color',new T.BufferAttribute(values,3));colors.set(color,geo);
  }
  m=new T.Mesh(colors.get(color)!,roundMaterial);m.userData.fallbackMaterial=colorMaterial(color);
 }
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
}
function box(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number){return form(parent,cube,x,y,z,w,h,d,color);}
function tube(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number){return form(parent,cylinder,x,y,z,w,h,d,color);}
function model(parent:T.Object3D,name:FactoryModel,x:number,y:number,z:number,w:number,h:number,d:number,yaw=0){
 const mesh=factoryModel(parent,name,x,y,z,w,h,d,yaw);
 // Model coordinates are normalized independently; ground each actual
 // mesh by its local transformed minimum so imported rims do not float.
 mesh.updateMatrix();if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
 const b=mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrix);
 mesh.position.y+=y-b.min.y;return mesh;
}
function pallet(parent:T.Object3D,x:number,z:number,w:number,d:number,y=0){
 for(const dz of [-1,0,1])box(parent,x,y+.055,z+dz*(d*.35),w,.11,.13,wood);
 for(const dx of [-1,0,1])box(parent,x+dx*(w*.37),y+.14,z,.16,.06,d,0xb18b5e);
 for(let i=0;i<6;i++)box(parent,x,y+.20,z-d/2+(i+.5)*d/6,w,.06,d/6-.038,0xc39e70);
 return y+.23;
}
function container(parent:T.Object3D,w:number,d:number,color:number){
 // Corrugated steel container with corner standards and two locked doors.
 const h=2.40;
 box(parent,0,.12,0,w,.24,d,steel);box(parent,0,.24+(h-.32)/2,0,w-.10,h-.32,d-.10,color);
 for(const x of [-1,1])for(const z of [-1,1])box(parent,x*(w/2-.045),h/2,z*(d/2-.045),.09,h,.09,steel);
 for(const x of [-1,1])for(const y of [.19,h-.07])box(parent,x*(w/2-.045),y,0,.09,.14,d,frame);
 for(const z of [-1,1])for(const y of [.19,h-.07])box(parent,0,y,z*(d/2-.045),w,.14,.09,frame);
 for(const x of [-1,1])for(let z=-d/2+.26;z<d/2-.17;z+=.28)box(parent,x*(w/2-.035),h/2,z,.07,h-.48,.063,color);
 for(const z of [-1,1])for(const x of [-1,1]){
  box(parent,x*w*.245,h/2,z*(d/2-.035),w*.45,h-.44,.07,color);
  for(const a of [-1,1])box(parent,x*w*.245+a*w*.185,h/2,z*d/2,.045,h-.58,.044,frame);
  box(parent,x*w*.245,h*.39,z*d/2,.31,.06,.052,dark);
 }
}
function cargoPallets(parent:T.Object3D,w:number,d:number,variation:number){
 for(const z of [-d*.26,d*.26]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);unit.position.z=z;
  const pw=w*.83,pd=d*.43,y=pallet(unit,0,0,pw,pd);
  model(unit,'box-wide',0,y,0,pw*.92,.83,pd*.86,0);
  if(variation===0||z<0)model(unit,'box-small',-.14,y+.83,0,pw*.52,.55,pd*.53,0);
  // Straps visible over both the boxed cargo and the wood loading pallet.
  for(const x of [-.28,.28])box(unit,x,y+.45,-pd*.43,.045,.90,.028,0x445968);
 }
}
function bins(parent:T.Object3D,w:number,d:number,color:number){
 // Two open skip containers, distinct rim and sloped support.
 for(const z of [-d*.25,d*.25]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);
  const bw=w*.86,bd=d*.40,y=.18;
  box(unit,0,.16,z,bw,.32,bd,steel);
  for(const x of [-1,1])box(unit,x*(bw/2-.065),.70,z,.13,.95,bd,color);
  for(const f of [-1,1])box(unit,0,.70,z+f*(bd/2-.065),bw,.95,.13,color);
  for(const x of [-1,1])box(unit,x*(bw/2-.06),1.21,z,.15,.11,bd+.03,frame);
  for(const f of [-1,1])box(unit,0,1.21,z+f*(bd/2-.06),bw,.11,.15,frame);
  model(unit,'cog-a',-.20,.34,z-.25,bw*.45,.42,bd*.35,.45);
  model(unit,'machine-connection-hole',.16,.32,z+.20,bw*.48,.65,bd*.36,0);
  model(unit,'pipe-large-bend',0,.61,z-.08,bw*.31,.45,bd*.27,1.57);
 }
}
function rack(parent:T.Object3D,w:number,d:number,variation:number){
 const h=2.6;
 for(const x of [-1,1])for(const z of [-1,1]){
  box(parent,x*(w/2-.12),h/2,z*(d/2-.14),.15,h,.15,frame);
  box(parent,x*(w/2-.12),.06,z*(d/2-.14),.25,.12,.25,steel);
 }
 for(const y of [.38,1.48])for(const x of [-1,1])
  box(parent,x*(w/2-.11),y,0,.15,.16,d,cream);
 for(const y of [.38,1.48])for(const z of [-1,0,1])
  box(parent,0,y,z*(d/2-.14),w,.16,.12,frame);
 for(const y of [.48,1.58]){
  box(parent,0,y,0,w-.19,.04,d-.18,0x64717a);
  for(const z of [-d*.31,0,d*.31]){
   const py=pallet(parent,0,z,w*.83,d*.27,y+.02);
   const name=varietyName(variation,z+y);
   model(parent,name,0,py,z,w*.75,.65,d*.22,0);
  }
 }
}
function varietyName(variation:number,v:number):FactoryModel{return Math.abs(Math.floor(v*17)+variation)%2?'box-small':'box-wide';}
function pipes(parent:T.Object3D,w:number,d:number){
 // Tubes are open circles with wall thickness. Steel sleepers support each
 // bundle and small steel rail stops keep the entire assembly on its pad.
 const length=d*.73,outer=Math.min(.52,w*.17);
 const outerG=new T.CylinderGeometry(outer,outer,length,14,1,true);
 const innerG=new T.CylinderGeometry(outer*.78,outer*.78,length,14,1,true);innerG.scale(-1,1,1);
 const lip=new T.RingGeometry(outer*.78,outer,14);
 for(const z of [-d*.27,d*.27])box(parent,0,.16,z,w,.32,.24,steel);
 for(const tier of [0,1])for(let n=0;n<(tier?2:3);n++){
  const x=(n-(tier?.5:1))*outer*2.03,y=.32+outer+tier*outer*1.76;
  for(const [g,c] of [[outerG,0x80959f],[innerG,0x31444d]] as const){const mesh=form(parent,g,x,y,0,1,1,1,c);mesh.rotation.x=Math.PI/2;}
  for(const f of [-1,1]){const m=form(parent,lip,x,y,f*(length/2+.001),1,1,1,0xadc1c4);m.rotation.y=f<0?Math.PI:0;}
 }
 for(const side of [-1,1])box(parent,side*(w*.45),.57,0,.12,1.14,d*.84,frame);
 // Closed mesh sleeves have no back-face rendering dependency in the
 // simpler Canvas renderer; add the dark aperture only as ring material.
}
function utility(parent:T.Object3D,w:number,d:number){
 const length=d*.89;
 box(parent,0,.18,0,w,.36,length,steel);box(parent,0,.39,0,w*.93,.06,length*.95,frame);
 model(parent,'machine-fortified',0,.42,-length*.24,w*.86,1.65,length*.40,0);
 model(parent,'screen-panel-flat',0,1.40,-length*.47,w*.52,.42,.20,Math.PI);
 model(parent,'machine-connection-pipe',0,.42,length*.19,w*.87,1.05,length*.35,0);
 model(parent,'pipe-large-valve',0,.62,length*.38,w*.76,.76,length*.18,0);
 for(const x of [-1,1])box(parent,x*(w/2-.075),.78,0,.08,.15,length*.88,cream);
}
function tank(parent:T.Object3D,w:number,d:number){
 const r=Math.min(w*.39,1.02);
 for(const z of [-d*.26,d*.26]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);
  box(unit,0,.16,z,w*.94,.32,2*r+.23,steel);
  tube(unit,0,.32+1.15,z,r*2,2.30,r*2,0x7893a1);
  tube(unit,0,2.66,z,r*2.03,.14,r*2.03,frame);
  tube(unit,0,2.80,z,r*.63,.18,r*.63,steel);
  for(const y of [.52,2.34])tube(unit,0,y,z,r*2.035,.10,r*2.035,frame);
  model(unit,'pipe-large-valve',0,.45,z+r*.70,r*.87,.57,r*.85,0);
  box(unit,-r*.68,1.50,z+r+.03,.09,2.18,.10,cream);
  for(let n=0;n<6;n++)box(unit,-r*.68-.18,.58+n*.31,z+r+.03,.36,.045,.075,cream);
 }
}
function coils(parent:T.Object3D,w:number,d:number){
 const r=Math.min(w*.34,.90),len=Math.min(1.0,w*.42);
 for(const z of [-d*.29,0,d*.29]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);
  for(const f of [-1,1])box(unit,0,.16,z+f*.28,w*.82,.32,.31,wood);
  // Real annular coil: tube and open hub instead of a solid cylinder.
  const outside=new T.CylinderGeometry(r,r,len,18,1,true);
  const inside=new T.CylinderGeometry(r*.43,r*.43,len,18,1,true);inside.scale(-1,1,1);
  for(const [g,c] of [[outside,0x7b94a0],[inside,0x344a54]] as const){const m=form(unit,g,0,.32+r,z,1,1,1,c);m.rotation.z=Math.PI/2;}
  const cap=new T.RingGeometry(r*.43,r,18);
  for(const side of [-1,1]){const m=form(unit,cap,side*(len/2+.002),.32+r,z,1,1,1,0xa4b0b3);m.rotation.y=side*Math.PI/2;}
  for(const side of [-1,1])box(unit,side*(w*.40),.36,z,.15,.18,1.16,steel);
 }
}
// Standard steel-caged intermediate bulk containers. Pallet legs, HDPE
// vessel, cage rails, cap and discharge valve are individually modelled.
function ibc(parent:T.Object3D,w:number,d:number){
 const count=w>3.2?3:w>1.75?2:1,size=Math.min(1.34,w/(1+(count-1)*1.15),d*.72);
 for(let i=0;i<count;i++){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);
  unit.position.x=(i-(count-1)*.5)*size*1.15;
  const b=size*.92,h=size*.82,bottom=pallet(unit,0,0,size,size*.94);
  box(unit,0,bottom+h/2,0,b,h,b*.9,0xd2d7cb);
  box(unit,0,bottom+h+.06,0,size*.35,.12,size*.35,dark);
  const railsY=[bottom+.12,bottom+h*.53,bottom+h-.07];
  for(const k of [-1,1]){
   for(const y of railsY){
    box(unit,k*size*.47,y,0,.045,.045,size*.94,frame);
    box(unit,0,y,k*size*.44,size*.95,.045,.045,frame);
   }
   for(let j=-1;j<=1;j++){
    box(unit,k*size*.47,bottom+h/2,j*size*.27,.045,h+.11,.045,steel);
    box(unit,j*size*.27,bottom+h/2,k*size*.44,.045,h+.11,.045,steel);
   }
   box(unit,0,bottom+h/2,k*size*.466,size*.40,h*.24,.024,0xc1ac6f);
  }
  const tap=tube(unit,0,bottom+.17,size*.48,.13,.17,.13,0x425f66);tap.rotation.x=Math.PI/2;
  box(unit,0,bottom+.30,size*.52,.18,.045,.08,cream);
 }
}
// Palletized closed steel drums with raised rim hoops and bung caps.
function drums(parent:T.Object3D,w:number,d:number){
 const size=Math.min(.67,w*.22,d*.27),columns=w>3.8?3:2;
 for(const side of [-1,1]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);
  unit.position.z=side*size*.70;
  const y=pallet(unit,0,0,size*(columns+.22),size*1.12);
  for(let i=0;i<columns;i++){
   const X=(i-(columns-1)*.5)*size*1.04;
   const c=[0xa16b46,0x4c7086,0x526f54][(i+(side>0?1:0))%3],h=size*1.30;
   tube(unit,X,y+h/2,0,size,h,size,c);
   for(const Y of [y+.05,y+h*.31,y+h*.70,y+h-.04])tube(unit,X,Y,0,size*1.035,.048,size*1.035,steel);
   tube(unit,X+size*.17,y+h+.021,0,size*.18,.042,size*.18,cream);
  }
 }
}
function bales(parent:T.Object3D,w:number,d:number,variation:number){
 const span=Math.min(1.44,(w-.15)/3.12),depth=Math.min(d*.70,1.62),h=.81;
 const colors=variation%2?[0x909c89,0xa5aba8,0x808a95]:[0xb6a780,0xbcae98,0x8f9f9b];
 for(let i=0;i<3;i++){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);
  unit.position.x=(i-1)*span*1.08;
  const y=pallet(unit,0,0,span,depth);
  const count=i===1?1:2;
  for(let layer=0;layer<count;layer++){
   const Y=y+h*(layer+.5),color=colors[(i+layer)%3];
   box(unit,0,Y,0,span*.96,h,depth*.94,color);
   // Tied and compacted blocks: visible wire bands and varied side ridges.
   for(const side of [-1,1]){
    box(unit,side*span*.26,Y,depth*.476,.039,h+.015,.022,steel);
    box(unit,side*span*.26,Y,-depth*.476,.039,h+.015,.022,steel);
    box(unit,side*span*.26,Y+h*.5+.011,0,.039,.022,depth*.96,steel);
    for(let n=0;n<4;n++)box(unit,side*span*.49,Y-h*.31+n*h*.20,0,.018,.045,depth*.86,colors[(i+layer+n+1)%3]);
   }
  }
 }
}
function maintenance(parent:T.Object3D,w:number,d:number,variation:number){
 const length=Math.min(w*.44,2.32),depth=Math.min(d*.76,2.4);
 // A powered service skid and lockable tool cabinet, clear of activity road.
 for(const side of [-1,1]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);unit.position.x=side*w*.246;
  box(unit,0,.105,0,length,.21,depth,steel);
  if(side<0){
   box(unit,0,.25,0,length*.94,.08,depth*.94,frame);
   model(unit,'machine-fortified',0,.29,-depth*.16,length*.86,1.22,depth*.58,0);
   model(unit,'pipe-large-valve',0,.29,depth*.27,length*.78,.90,depth*.36,0);
   for(const x of [-1,1])box(unit,x*length*.44,.26,0,.064,.10,depth*.84,cream);
  }else{
   const color=variation%2?0x54798d:0xa27850,b=length*.85,h=1.76;
   box(unit,0,.21+h/2,0,b,h,depth*.79,color);
   for(const k of [-1,1]){
    box(unit,k*b*.245,.21+h/2,depth*.405,b*.473,h-.12,.04,0x52636a);
    box(unit,k*b*.075,1.10,depth*.44,.07,.15,.07,cream);
    for(let j=0;j<3;j++)box(unit,k*b*.245,.70+j*.22,depth*.432,b*.34,.035,.025,0x324957);
   }
   box(unit,0,.21+h+.03,0,b+.055,.06,depth*.85,frame);
  }
 }
}
const teamColors=[0x357d83,0x3f6592,0x9a7152];
// Merge all static pieces with the same geometry and compatible material
// into district-local instance batches. The Canvas fallback keeps original
// meshes and uses their native fallback materials.
function pack(root:T.Group,objects:T.Object3D[]){
 const painted=new Map<T.BufferGeometry,T.Mesh[]>(),modelBatches=new Map<T.BufferGeometry,T.Mesh[]>();
 for(const object of objects)object.traverse(o=>{
  if(!(o instanceof T.Mesh))return;
  if(o.userData.display)return;
  const list=(o.material as T.MeshLambertMaterial).vertexColors?modelBatches:painted;
  if(!list.has(o.geometry))list.set(o.geometry,[]);
  list.get(o.geometry)!.push(o);
 });
 const inv=root.matrixWorld.clone().invert();
 for(const [geometry,meshes] of painted){
  if(geometry===cube){
   stableBoxBatch(root,cube,meshes.map(m=>({matrix:new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),color:(m.material as T.MeshLambertMaterial).color})),'Lagerdetail · Farbinstanzen');
   meshes.forEach(m=>m.parent?.remove(m));continue;
  }
  const inst=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}),meshes.length);
  inst.name='Lagerdetail · Farbinstanzen';
  meshes.forEach((m,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));inst.setColorAt(i,(m.material as T.MeshLambertMaterial).color);});
  inst.computeBoundingSphere();root.add(inst);
  meshes.forEach(m=>m.parent?.remove(m));
 }
 for(const [geometry,meshes] of modelBatches){
  const inst=new T.InstancedMesh(geometry,meshes[0].material,meshes.length);
  inst.name=meshes[0].name+' · Lagerinstanzen';
  meshes.forEach((m,i)=>inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld)));
  inst.computeBoundingSphere();root.add(inst);
  meshes.forEach(m=>m.parent?.remove(m));
 }
}
// Canvas-only detail selection. Every bay retains a recognizable shape
// at distant viewpoints; physics and WebGL continue to use the exact models.
const lodColors:Record<StorageKind,number>={container:0x577d82,pallets:0xb89469,bins:0x3f6d78,rack:0xa9a18c,pipes:0x8096a0,utility:0x566f87,tank:0x829aa6,coils:0x77909b,ibc:0xd2d7cb,drums:0x687d7e,bales:0xa6a797,maintenance:0x667d88};
const silhouetteRound=new T.CylinderGeometry(.5,.5,1,8);
const silhouetteOpen=new T.CylinderGeometry(.5,.5,1,8,1,true);
const silhouetteRing=new T.RingGeometry(.31,.5,8),silhouetteDark=new T.CircleGeometry(.32,8);
function silhouetteTube(root:T.Group,x:number,y:number,z:number,r:number,length:number,axis:'x'|'y'|'z',color:number,open=false){
 const body=form(root,open?silhouetteOpen:silhouetteRound,x,y,z,2*r,length,2*r,color);body.userData.lowPolySilhouette=true;
 if(axis==='z')body.rotation.x=Math.PI/2;
 if(axis==='x')body.rotation.z=Math.PI/2;
 if(open)for(const sign of [-1,1]){
  const X=x+(axis==='x'?sign*length/2:0),Z=z+(axis==='z'?sign*length/2:0);
  const rim=form(root,silhouetteRing,X,y,Z,2*r,2*r,1,0xa0b0b3);rim.userData.lowPolySilhouette=true;
  if(axis==='x')rim.rotation.y=sign*Math.PI/2;else if(sign<0)rim.rotation.y=Math.PI;
  const cap=form(root,silhouetteDark,X+(axis==='x'?-sign*.04:0),y,Z+(axis==='z'?-sign*.04:0),2*r,2*r,1,0x3d535a);
  cap.userData.lowPolySilhouette=true;cap.rotation.copy(rim.rotation);
 }
}
function canvasStorageLOD(pad:T.Group,goods:T.Group,units:T.Object3D[],kind:StorageKind){
 const proxy=new T.Group();proxy.name=pad.name+' · Distanzsilhouette';proxy.visible=false;pad.add(proxy);
 const inv=pad.matrixWorld.clone().invert();
 // Exact visible unit support bounds keep silhouette/height consistent with
 // every existing collision footprint without adding triangles or bodies.
 const bounds=new T.Box3();
 for(const unit of units){
  const b=new T.Box3().setFromObject(unit,true).applyMatrix4(inv),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
  bounds.union(b);
  const base=Math.min(.21,size.y*.17);
  box(proxy,center.x,b.min.y+base/2,center.z,size.x,base,size.z,kind==='bales'||kind==='pallets'||kind==='ibc'?wood:steel);
  const y=b.min.y+base,top=size.y-base;
  if(kind==='pipes'){
   const radius=Math.min(size.x/6.15,top/3.75);
   for(const tier of [0,1])for(let i=0;i<(tier?2:3);i++)silhouetteTube(proxy,center.x+(i-(tier?.5:1))*radius*2.02,y+radius+tier*radius*1.75,center.z,radius,size.z*.88,'z',lodColors[kind],true);
  }else if(kind==='coils'){
   const radius=Math.min(top*.5,size.z*.49);silhouetteTube(proxy,center.x,y+radius,center.z,radius,size.x*.58,'x',lodColors[kind],true);
  }else if(kind==='drums'){
   const count=size.x/size.z>2.4?3:2,radius=Math.min(size.x/(2*count),size.z*.49);
   for(let i=0;i<count;i++)silhouetteTube(proxy,center.x+(i-(count-1)/2)*radius*2.02,y+top/2,center.z,radius,top,'y',[0xa16b46,0x4c7086,0x526f54][i%3]);
  }else if(kind==='tank')silhouetteTube(proxy,center.x,y+top/2,center.z,Math.min(size.x,size.z)*.47,top,'y',lodColors[kind]);
  else box(proxy,center.x,b.min.y+(size.y+base)/2,center.z,size.x*.98,size.y-base,size.z*.98,lodColors[kind]);
 }
 // Group-level frustum rejects all of its detailed geometry at once.
 pad.userData.canvasStorageLOD={goods,proxy,sphere:bounds.getBoundingSphere(new T.Sphere()),distance:22};
}
function freezeCanvasStorage(root:T.Group){
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});
}
export function buildCampusStorage(parent:T.Group,s:Sector,webgl:boolean){
 const root=new T.Group();root.name=s.name+' · Lager- und Serviceflächen';parent.add(root);
 const statics:T.Object3D[]=[],zones=storageZones.filter(z=>z.sector===s);
 for(const [i,z] of zones.entries()){
  const pad=new T.Group();pad.name=z.id+' '+z.title;pad.position.set(z.x,0,z.z);root.add(pad);
  const goods=new T.Group();goods.name=z.id+' · Lagergut';pad.add(goods);
  // The occupied part is 1.1 m shorter than the marked apron so the
  // real collision follows the stock, not the whole painted work area.
  const w=z.w-.20,d=z.d-1.10;
  switch(z.kind){
   case 'container':container(goods,w*.95,d,teamColors[s.code.charCodeAt(0)-65]);break;
   case 'pallets':cargoPallets(goods,w,d,i%2);break;
   case 'bins':bins(goods,w,d,teamColors[s.code.charCodeAt(0)-65]);break;
   case 'rack':rack(goods,w,d,i);break;
   case 'pipes':pipes(goods,w,d);break;
   case 'utility':utility(goods,w,d);break;
   case 'tank':tank(goods,w,d);break;
   case 'coils':coils(goods,w,d);break;
   case 'ibc':ibc(goods,w,d);break;
   case 'drums':drums(goods,w,d);break;
   case 'bales':bales(goods,w,d,i);break;
   case 'maintenance':maintenance(goods,w,d,i);break;
  }
  // The painted bay surface is flush with yard terrain; use actual bounds
  // of the fixed solids for matching walking / vehicle / scrap collisions.
  goods.position.y=.006;
  pad.updateWorldMatrix(true,true);
  const units=goods.children.filter(m=>m.name==='Lagerteil');
  for(const [index,unit] of (units.length?units:[goods]).entries()){
   const b=new T.Box3().setFromObject(unit,true);
   const size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
   storageFootprints.push({sector:s,id:z.id+'-'+(index+1),x:center.x,z:center.z,w:size.x,d:size.z,height:b.max.y});
  }
  // Flush painted bay code: no extra stand, collision or floating sign.
  if(!webgl)canvasStorageLOD(pad,goods,units.length?units:[goods],z.kind);
  statics.push(pad);
 }
 root.updateWorldMatrix(true,true);
 if(webgl)pack(root,statics);
 else {const boxes:T.Mesh[]=[];for(const pad of statics)pad.traverse(o=>{if(o instanceof T.Mesh&&o.geometry===cube&&o.parent!==pad.userData.canvasStorageLOD?.proxy)boxes.push(o);});stableFallbackBoxes(root,boxes);freezeCanvasStorage(root);}
 return root;
}

export const compactStorageFootprints:StorageFootprint[]=[];
export function buildCompactStorage(groups:T.Group[],webgl:boolean){
 compactStorageFootprints.length=0;
 // No staged property inside the gate approach / active operating envelopes.
 const plans=[
  {i:0,x:12.15,z:.82,w:1.66,d:2.0,kind:'ibc'},
  {i:0,x:12.15,z:-1.08,w:1.70,d:1.70,kind:'container'},
  {i:0,x:15.1,z:12.85,w:3.0,d:1.6,kind:'ibc'},
  {i:0,x:18.15,z:13.8,w:3.0,d:2.2,kind:'drums'},
  {i:0,x:21.55,z:12.9,w:2.95,d:2.35,kind:'container'},
  {i:1,x:27.0,z:12.6,w:2.8,d:2.95,kind:'maintenance'},
  {i:1,x:32.0,z:13.3,w:3.9,d:2.7,kind:'bales'},
  {i:2,x:59.1,z:15.4,w:4.2,d:2.3,kind:'ibc'},
  {i:2,x:65.0,z:15.4,w:4.5,d:2.4,kind:'maintenance'},
  {i:2,x:70.1,z:15.4,w:3.8,d:2.4,kind:'drums'}
 ] as const;
 for(const i of [0,1,2]){
  const root=new T.Group();root.name=sectors[i].name+' · Außenlager';groups[i].add(root);
  const statics:T.Object3D[]=[];
  for(const [idx,z] of plans.entries())if(z.i===i){
   const pad=new T.Group();pad.name='Außenlager '+(idx+1);pad.position.set(z.x,0,z.z);root.add(pad);
   box(pad,0,-.09,0,z.w+.26,.18,z.d+.28,0x7d8c87);
   const goods=new T.Group();goods.name=pad.name+' · Lagergut';pad.add(goods);
   const w=z.w-.12,d=z.d-.14;
   switch(z.kind){
    case 'ibc':ibc(goods,w,d);break;
    case 'drums':drums(goods,w,d);break;
    case 'bales':bales(goods,w,d,idx);break;
    case 'maintenance':maintenance(goods,w,d,idx);break;
    case 'container':container(goods,w,d,teamColors[i]);break;
   }
   pad.updateWorldMatrix(true,true);
   const units=goods.children.filter(m=>m.name==='Lagerteil');
   for(const [u,obj] of (units.length?units:[goods]).entries()){
    const b=new T.Box3().setFromObject(obj,true),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
    compactStorageFootprints.push({sector:sectors[i],id:'Außenlager-'+(idx+1)+'-'+(u+1),x:center.x,z:center.z,w:size.x,d:size.z,height:b.max.y});
   }
   if(!webgl)canvasStorageLOD(pad,goods,units.length?units:[goods],z.kind);
   statics.push(pad);
  }
  root.updateWorldMatrix(true,true);
  if(webgl)pack(root,statics);
  else {const boxes:T.Mesh[]=[];for(const pad of statics)pad.traverse(o=>{if(o instanceof T.Mesh&&o.geometry===cube&&o.parent!==pad.userData.canvasStorageLOD?.proxy)boxes.push(o);});stableFallbackBoxes(root,boxes);freezeCanvasStorage(root);}
 }
}
