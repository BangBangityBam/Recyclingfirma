import {safeVergeTree,addVergeTrees,type VergeTree} from './tree-art';
import {lineFor,workshops,stages} from './yard-lines';
import type {Dock} from './campus';
import {paving} from './paving';
import {buildCampusStorage,storageFootprints} from './campus-storage';
import {stableBoxBatch,stableFallbackBoxes} from './stable-box-faces';
import {buildDockIndicator,type DockIndicator} from './dock-status';
import {roller,spin,rollerGeometry,rollerMaterial} from './round-motion';
import {indicator} from './machine-motion';
import {workshopProduct,workshopHead,workshopTravel,workshopPiecePose} from './work-product';
import {factoryModel,type FactoryModel} from './factory-art';
import {stockyardScrap} from './stockyard-art';
import * as T from 'three';
import * as P from 'cannon-es';
import {districts,approach,type Rect} from './campus';

export const dockControlArt=new Map<Dock,{delivery:(state:DockIndicator,time:number)=>void;work:(state:DockIndicator,time:number)=>void}>();
export const workMotion:((progress:number,stock:number,active?:boolean)=>void)[]=[];
export const campusAmbient:((time:number)=>void)[]=[];
export function buildCampus(groups:T.Group[],world:P.World,webgl:boolean){
 const controls=new Map<Dock,(active:boolean,progress:number)=>void>();
 campusAmbient.length=0;storageFootprints.length=0;dockControlArt.clear();
 const steel=0x304758,cream=0xffdf94,white=0xe0f0ee;
 const cube=new T.BoxGeometry();
 districts.forEach(({s,edges,islands,docks},i)=>{
  const root=new T.Group();root.name=s.name+' · Großfläche';groups[i].add(root);
  const matrices:T.Matrix4[]=[],colors:number[]=[],fallbackBoxes:T.Mesh[]=[],fallbackStatic:T.Mesh[]=[];
  function block(x:number,y:number,z:number,w:number,h:number,d:number,c:number,essential=false){
   if(webgl){matrices.push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));colors.push(c);}
   else if(essential){
    const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));
    m.scale.set(w,h,d);m.position.set(x,y,z);m.userData.shell=y<0;root.add(m);fallbackBoxes.push(m);return m;
   }
  }
  const rounds:T.Matrix4[]=[],tints:number[]=[],roundShape=new T.CylinderGeometry(1,1,1,12);
  const roundPaint=new Map<number,T.MeshLambertMaterial>();
  function tube(x:number,y:number,z:number,r:number,h:number,c:number,essential=false){
   if(webgl){rounds.push(new T.Matrix4().makeScale(r,h,r).setPosition(x,y,z));tints.push(c);}
   else if(h>2||essential){
    if(!roundPaint.has(c))roundPaint.set(c,new T.MeshLambertMaterial({color:c}));
    const m=new T.Mesh(roundShape,roundPaint.get(c)!);m.scale.set(r,h,r);m.position.set(x,y,z);
    m.userData.fallbackMaterial=m.material;m.userData.lowPolySilhouette=true;root.add(m);fallbackStatic.push(m);
   }
  }
  function slope(x:number,y:number,z:number,w:number,h:number,d:number,c:number,angle:number,essential=false){
   if(!webgl){if(essential){const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.z=angle;root.add(m);fallbackStatic.push(m);}return;}
   matrices.push(new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z));colors.push(c);
  }
  function solid(r:Rect,y:number,h:number,c:number,visual=true){
   const x=r.x+r.w/2,z=r.z+r.d/2;
   const shell=visual?block(x,y,z,r.w,h,r.d,c,true):undefined;
   const body=new P.Body({mass:0,position:new P.Vec3(x,y,z)});
   body.addShape(new P.Box(new P.Vec3(r.w/2,h/2,r.d/2)));world.addBody(body);return shell;
  }
  // Licensed Factory Kit facade parts share one draw call per model;
  // retain original source geometry / vertex colors and use no new collision.
  const kitRoot=new T.Group(),kit=new Map<FactoryModel,T.Mesh[]>();
  function detail(name:FactoryModel,x:number,y:number,z:number,w:number,h:number,d:number,yaw=0){
   if(!webgl)return;
   const item=factoryModel(kitRoot,name,x,y,z,w,h,d,yaw);
   if(!kit.has(name))kit.set(name,[]);
   kit.get(name)!.push(item);
  }
   const signs=new Map<string,T.MeshBasicMaterial>();
  function sign(text:string,x:number,y:number,z:number,w:number,h:number,yaw:number){
   if(!signs.has(text)){
    const c=document.createElement('canvas');c.width=512;c.height=128;
    const g=c.getContext('2d')!;g.fillStyle='#142e40';g.fillRect(0,0,512,128);
    g.fillStyle='#'+s.paint.toString(16).padStart(6,'0');g.fillRect(0,112,512,16);
    g.font=text.length<4?'900 99px sans-serif':'900 79px sans-serif';g.textAlign='center';g.fillStyle='#fff8de';g.fillText(text,256,86,464);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    signs.set(text,new T.MeshBasicMaterial({map}));
   }
   const plane=new T.Mesh(new T.PlaneGeometry(1,1),signs.get(text)!);
   plane.scale.set(w,h,1);plane.name='Beschriftung · '+text;plane.position.set(x,y,z);plane.rotation.y=yaw;
   if(!webgl){plane.userData.display=signs.get(text)!.map!.image;fallbackStatic.push(plane);}
   root.add(plane);
  }
  const {x,z,w,d}=s.lot,r=s.road,midX=x+w/2,midZ=z+d/2;
  solid(s.lot,-.2,.4,s.ground,false);solid(r,-.205,.4,0x526877,false);
  const roadVisual={...r};
  if(i===0)roadVisual.d=2.05-r.z;
  if(i===1){roadVisual.z=11.01;roadVisual.d=r.z+r.d-roadVisual.z;}
  if(i===2){roadVisual.x=73.115;roadVisual.w=r.x+r.w-roadVisual.x;}
  block(roadVisual.x+roadVisual.w/2,-.205,roadVisual.z+roadVisual.d/2,roadVisual.w,.4,roadVisual.d,0x526877,true);
  for(const edge of edges){
   solid(edge,1.3,2.6,steel);
   block(edge.x+edge.w/2,2.55,edge.z+edge.d/2,edge.w+.06,.23,edge.d+.06,s.paint,true);
  }
  // Mark the portal in both directions. Uprights sit on the road boundary.
  const east=i===2,gate=approach(s);
  const gx=east?77:s.exit.x,gz=east?gate.z:i===0?.5:12.5,span=east?r.d:r.w;
  for(const side of [-1,1]){
   block(gx+(east?0:side*span/2),3,gz+(east?side*span/2:0),.44,6,.44,s.paint,true);
   for(let j=0;j<3;j++)block(gx+(east?0:side*span/2),.48+j*.64,gz+(east?side*span/2:0),.48,.29,.48,cream);
  }
  block(gx,5.42,gz,east?.36:span,1.38,east?span:.36,steel,true);
  const yaw=[0,Math.PI,-Math.PI/2][i];
  for(const f of [1,-1])sign(f>0?s.code+'   '+stages[i].toUpperCase():'ZURÜCK',gx+Math.sin(yaw)*f*.2,5.42,gz+Math.cos(yaw)*f*.2,span-.6,1.32,yaw+(f>0?0:Math.PI));
  paving(root,s,islands,docks,webgl);
  buildCampusStorage(root,s,webgl);
  // Continuous markings on the feeder road, including the long approach to C.
  const length=east?roadVisual.w:roadVisual.d;
  for(const side of [-1,1]){
   const offset=side*(span/2-.45);
   block(roadVisual.x+roadVisual.w/2+(east?0:offset),.016,roadVisual.z+roadVisual.d/2+(east?offset:0),east?length:.13,.02,east?.13:length,0xe4ded0,true);
  }
  for(let n=1;n+.775<length;n+=3)block(roadVisual.x+(east?n:roadVisual.w/2),.018,roadVisual.z+(east?roadVisual.d/2:n),east?1.55:.13,.022,east?.13:1.55,0xe4ded0,true);
  for(const e of edges){
   const horizontal=e.w>e.d;
   for(let t=1.5;t<Math.max(e.w,e.d);t+=4){
    const X=e.x+(horizontal?t:e.w/2),Z=e.z+(horizontal?e.d/2:t);
    block(X,1.37,Z,.44,2.74,.44,0x51697b);
    block(X,2.8,Z,.48,.15,.48,cream);
   }
  }
  const gold=0xffae18,dark=0x213749,glass=0x70d6ec;
  // Share the actual duct-riser locations with the stockyard dressing.
  // Leave a physical clear slot around each grounded pipe column.
  const ductSpan=([-1,1] as const).map(side=>({center:midX+side*w*.2+side*4.6,reach:d*.2-2.2}));
  const risers=ductSpan.flatMap(({center,reach})=>[-.66,.66].flatMap(offset=>[-1,1].map(end=>({x:center+offset,z:midZ+end*reach}))));

  for(const [id,a] of islands.entries()){
   const X=a.x+7,Z=a.z+5,height=[3.8,8.5,5.1][i];
   const color=[0x117f86,0x41618e,0x9b5344][i];
   // Recessed workshop within the original solid footprint. The counter hides
   // the collision boundary and keeps all moving loads behind the safety line.
   const recipe=i===0?id:i+1;
   if((i===0&&id<2)||(i!==0&&id===0)){
    const f=i===1?-1:1,front=Z+5*f;
    const paint=[0xf46738,0xffaf23,0x3185eb,0x20b890][recipe],ink=0x142f51;
    const label=['GIESSEREI','PAPIERMÜHLE','MONTAGE','MOTORENWERK'][recipe];
    const b=(u:number,y:number,v:number,w:number,h:number,d:number,c:number,main=false)=>
     block(X+u,y,Z+f*v,w,h,d,c,main);
    solid(a,.45,.9,ink);
    solid({x:a.x,z:f>0?a.z:a.z+2.4,w:14,d:7.6},3.32,4.86,paint);
    b(0,2.73,2.61,12.8,3.76,.12,ink,true);
    b(0,3.18,2.74,11.96,2.6,.14,0x24516a);
    b(0,5.37,3.8,14,1.52,2.4,paint,true);
    b(0,6.27,0,14.42,.46,10.4,ink,true);
    b(0,6.56,0,14.58,.21,10.53,0xffdf6e,true);
    b(0,5.38,5.03,9.8,1.76,.25,ink,true);
    sign(label,X,5.38,front+f*.18,9.46,1.64,f>0?0:Math.PI);
    sign(label,X,4.25,Z-f*5.04,9.6,1.72,f>0?Math.PI:0);
    for(const side of [-1,1]){
     sign(label,X+side*7.05,4.17,Z-f*1.2,6.72,1.66,side*Math.PI/2);
     b(side*6.32,2.75,3.75,1.35,3.73,2.5,paint,true);
     b(side*6.32,2.01,4.88,1.38,1.7,.25,ink);
     for(let k=0;k<3;k++)b(side*6.32,1.35+k*.56,5.04,1.34,.25,.1,gold);
     b(side*5.84,5.49,5.05,.58,.64,.16,cream);
     b(side*4.42,2.39,3.51,2.19,2.86,1.68,paint,true);
     b(side*4.42,2.11,4.38,1.7,2.24,.13,ink);
     for(let k=0;k<4;k++)b(side*4.42,2.14+k*.24,4.49,1.34,.13,.1,recipe===0?0xff8632:glass);
     b(side*4.42,3.94,3.61,2.44,.29,1.87,ink);
     b(side*4.42,4.14,3.61,2,.13,1.76,white);
     b(side*5.39,7.4,-2.9,1.42,2,1.48,ink,true);
     const sx=X+side*5.4,h=recipe===0?5.72:2.65;
     tube(sx,7.4+h*.5,Z-f*2.9,.57,h,paint);
     for(let j=0;j<3;j++)tube(sx,7.4+h-j*.8,Z-f*2.9,.61,.38,j?cream:ink,true);
     b(side*2.9,4.51,3.75,2.4,.1,1,white);
    }
    b(0,1.06,4.4,12.5,.36,1.3,steel,true);
    // One animated instance batch per workshop, instead of adding 25
    // individual draw calls. Canvas fallback receives actual round meshes.
    const rollers=webgl?new T.InstancedMesh(rollerGeometry,rollerMaterial,25):null;
    if(rollers){rollers.name='Werkrollen · '+label;rollers.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(rollers);}
    const fallbackRollers=webgl?[]:Array.from({length:25},(_,k)=>roller(root,X+(k-12)*.47,1.145,Z+f*4.27,.38,1.35));
    const rollMatrix=new T.Matrix4(),rollScale=new T.Vector3(.38,.38,1.35);
    const poseRollers=(angle:number)=>{
     if(!rollers)return;
     for(let k=0;k<25;k++)rollers.setMatrixAt(k,rollMatrix.makeRotationZ(angle).scale(rollScale).setPosition(X+(k-12)*.47,1.145,Z+f*4.27));
     rollers.instanceMatrix.needsUpdate=true;
    };
    poseRollers(0);
    b(5.76,1.91,4.91,.55,.28,.18,ink,true);
    const signal=indicator(root,X+5.76,1.91,Z+f*5.03);signal.lamp.name='Werkstatus · '+label;
    b(0,.48,5.02,13.86,.22,.1,paint);
    for(let k=-6;k<=6;k++)slope(X+k*.87,.49,front+f*.09,.34,.69,.09,cream,-.4);
    // Giant product silhouettes on the roof, matching the factory menu.
    b(0,6.99,1.2,6,.77,2,ink,true);
    if(recipe===0){
     for(const [x,y] of [[-1.5,8.135],[1.5,8.135],[0,9.655]]){
      b(x,y,1.2,2.88,1.52,1.8,0x65adff,true);b(x,y+.56,1.2,2.91,.29,1.84,white,true);
      b(x,y-.59,1.2,2.93,.26,1.84,0x2c5288,true);
     }
    }else{
     b(0,8.87,1.2,4.87,3.24,2.4,recipe===1?0xf18830:recipe===2?0xff5a39:0x27e2b0,true);
     b(0,10.35,1.2,5.21,.48,2.64,recipe===1?0xffc868:ink,true);
     for(const side of [-1,1])b(side*1.82,8.87,1.2,.37,3.35,2.53,recipe===1?cream:ink,true);
     if(recipe===1)b(0,9.83,1.2,1,1.56,2.73,cream,true);
     if(recipe===2){b(0,11.55,1.2,2.75,.42,.61,ink,true);for(const side of [-1,1])b(side*1.15,11,1.2,.42,1,.61,ink,true);}
     if(recipe===3)for(let j=0;j<4;j++)b(0,8.12+j*.48,1.2,2.41,.22,2.6,ink,true);
    }
    {
     const group=new T.Group();group.name='Werkstück · '+label;
     root.add(group);
     workshopProduct(recipe,group);
     // Product geometry has a .02 m datum. The roller crown is 1.335.
     group.position.set(X,1.315,Z+4.2*f);group.visible=false;
     const head=workshopHead(root,X,Z+4.2*f,recipe,f);
     let lastProgress=0,wasActive=false,phase=0;
     workMotion[recipe]=(progress,stock,active=progress>0)=>{
      progress=T.MathUtils.clamp(progress,0,1);
      group.visible=active||stock>0;
      group.position.x=X+f*(active?workshopTravel(progress):3);
      const top=workshopPiecePose(group,recipe,progress,active,1.335);
      signal(active,stock>0);head(progress,active,top);
      // Advance the remaining travel on completion (also when automatic
      // processing starts a new cycle immediately at progress zero).
      const travel=active?workshopTravel(progress)+3:0,prior=workshopTravel(lastProgress)+3;
      const distance=wasActive?(active?(progress>=lastProgress?travel-prior:6-prior+travel):6-prior):travel;
      const delta=distance/.19*-f;
      if(delta){phase=(phase+delta)%(Math.PI*2);poseRollers(phase);for(const part of fallbackRollers)spin(part,delta);}
      lastProgress=active?progress:0;wasActive=active;
     };
    }
    continue;
   }
   // The storage block is a walled stockyard. Its footprint stays unchanged.
   if(id===3){
    const base=solid(a,1.28,2.56,steel);
    if(i===0&&base)base.userData.stockyardDepth={x:X,z:Z,role:'base'};
    for(const f of [-1,1]){
     const edgeZ=block(X,2.64,Z+f*4.94,14,.25,.3,s.paint,true);
     const edgeX=block(X+f*6.94,2.64,Z,.3,.25,10,s.paint,true);
     if(i===0&&edgeZ&&edgeX){
      edgeZ.userData.stockyardDepth={x:X,z:Z,role:'rim',axis:'z',side:f};
      edgeX.userData.stockyardDepth={x:X,z:Z,role:'rim',axis:'x',side:f};
     }
     for(let j=-6;j<=6;j+=2)block(X+j,1.35,Z+f*5.04,.23,2.7,.19,0x77909a);
     sign(workshops[i][id].toUpperCase(),X,1.43,Z+f*5.16,6,1.36,f===1?0:Math.PI);
     sign(workshops[i][id].toUpperCase(),X+f*7.04,1.43,Z,6,1.36,f*Math.PI/2);
    }
    if(i===0){
     stockyardScrap(root,X,Z,webgl,risers);
    }else{
     for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++)for(let n=0;n<2+((j+3+k)%3);n++){
      // Rest each crate on the stockyard or the crate below, with no
      // visible air between the horizontal layers.
      const u=X+j*2.56,v=Z+k*2.92,h=2.56+.595+n*1.19;
      block(u,h,v,2.47,1.19,2.8,i===1?((j+k)%2?0xd9a356:0xbc8348):((n+j)%2?0x477484:0xa8c7d2),true);
      for(const f of [-1,1])block(u+f*.71,h,v,.11,1.23,2.84,dark);
     }
    }
    continue;
   }
   // The two logistics workshops have real visual recesses while the
   // original single solid collision body remains exactly the same.
   const upgraded=i===1&&webgl,industrialFace=i===2&&webgl,facadeStart=fallbackBoxes.length;
   solid(a,height/2,height,color,webgl&&!upgraded&&!industrialFace);
   // The fallback must have actual shutter bays, not a plain solid cube.
   // Each real wall bay is a bounded independent rectangle; the same
   // single Cannon building body stays unchanged in both render paths.
   if(!webgl){
    const edges=[-7,-6.325,-4.35,-2.375,-1.975,0,1.975,2.375,4.35,6.325,7];
    for(let k=0;k<edges.length-1;k++){const dx=(edges[k]+edges[k+1])/2;
     const wall=block(X+dx,height/2,Z,edges[k+1]-edges[k],height,9.60,color,true);if(wall){wall.name='Hallenfront · Grundsegment';wall.userData.architectureSurface=true;}
    }
   }
   if(upgraded||industrialFace){
    // Core stops .58 m behind each front surface; the bays are built
    // in the outer shell. Closed shutters are not passable entrances.
    block(X,height/2,Z,14,height,8.84,color);
    block(X,.32,Z,14.16,.64,8.88,dark);
    for(const side of [-1,1])block(X+side*6.81,height/2,Z,.38,height,10,color);
   }else block(X,.32,Z,14.16,.64,10.16,dark);
   block(X,height-.32,Z,14.35,.54,10.32,s.paint,true);
   block(X,height+.06,Z,14.5,.18,10.5,steel,true);
   for(const side of [-1,1]){
    const front=Z+side*5;
    // Modular depth, closed roller shutters, clerestory windows and
    // weatherproof steel cladding. B2 and B3 share the same building kit.
    if(upgraded){
     const accent=id===1?0xe2a94c:0x56b9b8,clad=0xbbcdd5,ink=0x263c51;
     const frontBlock=(u:number,y:number,w:number,h:number,v:number,d:number,c:number)=>block(X+u,y,front+side*v,w,h,d,c);
     const spans=(centers:number[],half:number,add:(x:number,w:number)=>void)=>{
      let edge=-7;
      for(const center of centers){const start=center-half;if(start>edge)add((edge+start)/2,start-edge);edge=center+half;}
      if(edge<7)add((edge+7)/2,7-edge);
     };
     // Ground-level door bays. The shell has actual openings, filled by
     // shutters .38 m behind the façade and solid metal reveals.
     const doors=[-4.35,0,4.35];
     spans(doors,1.83,(u,w)=>{
      frontBlock(u,2.16,w,4.32,-.27,.54,color);
      frontBlock(u,2.12,w-.06,3.97,.005,.065,ink);
      frontBlock(u,.32,w+.01,.62,.04,.14,dark);
      for(let k=1;k<=6;k++)frontBlock(u,.51+k*.51,w-.11,.028,.049,.05,0x456077);
     });
     for(const u of doors){
      frontBlock(u,2.13,3.34,4.06,-.40,.08,0x57758b);
      for(let k=1;k<=18;k++)frontBlock(u,.16+k*.208,3.34,.057,-.345,.045,0x9aafbb);
      for(const off of [-1.02,0,1.02]){
       frontBlock(u+off,2.69,.87,.50,-.318,.11,ink);
       frontBlock(u+off,2.69,.70,.35,-.251,.035,0x8eccc9);
      }
      for(const f of [-1,1]){
       frontBlock(u+f*1.71,2.16,.22,4.32,-.16,.46,steel);
       frontBlock(u+f*1.62,2.12,.05,4.16,-.34,.13,dark);
       detail('structure-yellow-high',X+u+f*1.74,0,front+side*.11,.23,1.15,.22,side>0?0:Math.PI);
      }
      frontBlock(u,4.20,3.66,.22,-.16,.47,steel);
      frontBlock(u,.10,3.40,.20,-.14,.56,dark);
      frontBlock(u,4.47,3.98,.17,.31,.88,ink);
      frontBlock(u,4.56,4.03,.10,.31,.92,accent);
      for(const f of [-1,1])frontBlock(u+f*1.62,4.37,.13,.22,.23,.70,steel);
      frontBlock(u,4.45,1.25,.08,.73,.08,white);
      // Visible numbering helps distinguish loading bays.
      sign(String(doors.indexOf(u)+1).padStart(2,'0'),X+u-1.35,3.91,front-side*.235,.39,.36,side>0?0:Math.PI);
     }
     // Continuous horizontal cladding bands and recessed upper windows.
     frontBlock(0,4.91,14,.94,-.24,.48,clad);
     frontBlock(0,5.45,14,.54,-.24,.48,ink);
     frontBlock(0,5.64,14,.12,.035,.13,accent);
     frontBlock(0,7.91,14,1.18,-.24,.48,clad);
     for(let k=0;k<9;k++)frontBlock(-6.4+k*1.6,7.85,.035,.93,.013,.045,0x8da4af);
     const windows=[-5.12,-2.56,0,2.56,5.12];
     spans(windows,1.12,(u,w)=>frontBlock(u,6.49,w,1.78,-.25,.50,clad));
     for(const u of windows){
      frontBlock(u,6.48,2.10,1.60,-.40,.085,0x386e89);
      frontBlock(u,6.95,2.10,.64,-.345,.03,0x75a8bb);
      detail('structure-window-wide',X+u,5.68,front-side*.24,2.16,1.60,.23,side>0?0:Math.PI);
      // The kit includes a very dark inset surface. Give the inner opening
      // a muted glass fill, still well behind the surrounding deep reveal.
      frontBlock(u,6.56,1.73,1.14,-.107,.026,0x548b9f);
      frontBlock(u,6.88,1.73,.48,-.091,.012,0x77adb9);
      frontBlock(u,6.56,.055,1.14,-.095,.027,steel);
      frontBlock(u,5.64,2.35,.12,-.10,.52,steel);
      frontBlock(u,7.34,2.35,.12,-.10,.42,steel);
      for(const f of [-1,1])frontBlock(u+f*1.09,6.49,.13,1.78,-.15,.43,steel);
     }
     frontBlock(0,5.24,8.64,.55,.065,.16,ink);
     sign(s.code+(id+1)+' '+workshops[i][id].toUpperCase(),X,5.24,front+side*.148,8.4,.48,side>0?0:Math.PI);
    }else if(industrialFace){
     const accent=id===1?0x20b890:0xf79621,clad=0xbfc5bd,ink=0x34495a;
     const frontBlock=(u:number,y:number,w:number,h:number,v:number,d:number,c:number)=>block(X+u,y,front+side*v,w,h,d,c);
     const doors=[-4.35,0,4.35],half=1.79;
     let edge=-7;
     for(const center of doors){
      const start=center-half;if(start>edge)frontBlock((edge+start)/2,1.65,start-edge,3.3,-.26,.52,color);
      edge=center+half;
     }
     if(edge<7)frontBlock((edge+7)/2,1.65,7-edge,3.3,-.26,.52,color);
     for(const [j,u] of doors.entries()){
      // True visual reveal .36 m deep, while the old solid collision
      // footprint remains. Closed shutters are not a new entrance.
      frontBlock(u,1.60,3.28,3.14,-.40,.08,0x576d73);
      for(let k=0;k<15;k++)frontBlock(u,.18+k*.20,3.28,.055,-.345,.045,0x899b9d);
      for(const off of [-1.02,0,1.02]){
       frontBlock(u+off,2.06,.89,.36,-.31,.08,ink);
       frontBlock(u+off,2.06,.73,.23,-.254,.03,0x87bfc3);
      }
      for(const f of [-1,1]){
       frontBlock(u+f*1.68,1.63,.21,3.27,-.13,.46,steel);
       detail('structure-yellow-high',X+u+f*1.76,0,front+side*.13,.20,.88,.22,side>0?0:Math.PI);
      }
      frontBlock(u,.10,3.46,.20,-.15,.52,dark);
      frontBlock(u,3.24,3.62,.19,-.12,.48,steel);
      frontBlock(u,3.38,3.93,.10,.30,.72,accent);
      sign(String(j+1).padStart(2,'0'),X+u-1.16,2.90,front-side*.248,.39,.32,side>0?0:Math.PI);
     }
     frontBlock(0,3.56,14,.31,-.25,.50,clad);
     frontBlock(0,4.81,14,.46,-.25,.50,clad);
     const windows=[-5.12,-2.56,0,2.56,5.12];edge=-7;
     for(const u of windows){
      const start=u-1.1;if(start>edge)frontBlock((edge+start)/2,4.17,start-edge,.92,-.25,.50,clad);
      edge=u+1.1;
      frontBlock(u,4.17,2.03,.82,-.40,.08,0x427989);
      detail('structure-window-wide',X+u,3.74,front-side*.25,2.10,.86,.23,side>0?0:Math.PI);
      frontBlock(u,4.17,1.72,.55,-.105,.026,0x6b9fa8);
      frontBlock(u,4.31,1.72,.22,-.092,.010,0x99c2c1);
      for(const f of [-1,1])frontBlock(u+f*1.05,4.17,.13,.94,-.14,.43,steel);
      frontBlock(u,3.73,2.22,.09,-.10,.42,steel);
      frontBlock(u,4.63,2.22,.09,-.10,.42,steel);
     }
     if(edge<7)frontBlock((edge+7)/2,4.17,7-edge,.92,-.25,.50,clad);
     frontBlock(0,3.56,8.8,.32,.065,.17,ink);
     sign(s.code+(id+1)+' '+workshops[i][id].toUpperCase(),X,3.56,front+side*.153,8.5,.30,side>0?0:Math.PI);
    }else for(const offset of [-4.35,0,4.35]){
     const x=X+offset,h=i===0?2.87:i===1?4.12:3.2;
     if(!webgl){
      for(const q of [-1,1]){
       const frame=block(x+q*.9875,h/2,front-side*.17,1.975,h,.085,dark,true);if(frame){frame.name='Hallenfront · feste Torzarge';frame.userData.architectureSurface=true;}
       const leaf=block(x+q*.9875,h/2,front-side*.105,1.755,h-.24,.057,i===0?0x206276:i===1?0x617b91:0x6e827e,true);if(leaf){leaf.name='Hallenfront · Rolltor';leaf.userData.architectureSurface=true;}
       for(let k=1;k<=3;k++){const rail=block(x+q*.9875,k*h/4,front-side*.062,1.70,.046,.028,0x8ca1a9,true);if(rail)rail.userData.architectureSurface=true;}
       const glassPane=block(x+q*.9875,h*.72,front-side*.036,1.18,.36,.03,0x8bbbc2,true);if(glassPane)glassPane.userData.architectureSurface=true;
      }
      for(const q of [-1,1])block(x+q*1.87,.63,front-side*.08,.12,1.26,.16,gold,true);
      const canopy=block(x,h+.14,front-side*.19,3.95,.16,.38,steel,true);if(canopy)canopy.name='Hallenfront · Wetterschutz';
      if(i!==0){const wy=i===1?6.63:4.18;for(const q of [-1,1]){const window=block(x+q*.9875,wy,front-side*.15,1.825,i===1?1.25:.75,.10,dark,true);if(window)window.userData.architectureSurface=true;const pane=block(x+q*.9875,wy,front-side*.085,1.55,i===1?1.04:.57,.028,glass,true);if(pane)pane.userData.architectureSurface=true;}}
     }else{
      block(x,h/2,front+side*.07,3.95,h,.16,dark);
      block(x,h/2,front+side*.16,3.51,h-.25,.06,i===0?0x206276:0x476481);
      for(let k=1;k<7;k++)block(x,k*h/7,front+side*.21,3.51,.055,.055,0x7591a4);
      for(const f of [-1,0,1])block(x+f*1.01,h*.68,front+side*.24,.88,.37,.055,glass);
      for(const f of [-1,1])block(x+f*1.84,.65,front+side*.18,.15,1.3,.19,gold);
      block(x,h+.14,front+side*.18,3.95,.2,.78,steel);
      block(x,h+.08,front+side*.59,1.26,.09,.065,white);
     }
    }
    for(const end of [-1,1])block(X+end*6.86,height/2,front,height*.06,height,.23,steel);
    for(let n=-4;n<=4;n+=2)block(X+side*7,height/2,Z+n,.19,height,.17,steel);
    const labelY=i===1?5.8:height*.56;
    sign(s.code+(id+1)+' '+workshops[i][id].toUpperCase(),X+side*7.19,labelY,Z,5.3,1.75,side*Math.PI/2);
    block(X+side*7.09,labelY,Z,.16,1.84,5.44,steel);
    for(const f of [-1,1]){
     block(X+side*7.13,1.2,Z+f*3.85,.18,2.4,.3,gold);
     block(X+side*7.17,1.5,Z+f*3.85,.2,.45,.32,dark);
    }
    if(i===1){
     if(!upgraded){
      block(X,6.65,front+side*.09,13.46,1.72,.25,dark);
      for(let j=-5;j<=5;j++)block(X+j*1.19,6.7,front+side*.23,1.05,1.26,.06,j%3?glass:0x3c94bd);
      block(X,5.11,front+side*.59,14.42,.21,1.45,gold);
     }
     for(const f of [-1,1]){
      block(X+side*7.12,6.53,Z+f*3.74,.18,1.51,1.36,glass);
      block(X+side*7.13,2.55,Z+f*3.35,.18,1.13,1.36,0x487eaf);
     }
    }
   }
   if(!webgl){
    // In Canvas, frustum-test a whole warehouse frontage before visiting
    // its individual small door panels. Group coordinates remain identity,
    // so saved positions, exact world geometry and collision never move.
    const g=new T.Group();g.name='Hallenfront · Sichtgruppe '+s.code+(id+1);root.add(g);
    for(const m of fallbackBoxes.slice(facadeStart))g.add(m);
    g.updateWorldMatrix(true,true);const bounds=new T.Box3().setFromObject(g,true);
    g.userData.staticDetailSphere=bounds.applyMatrix4(g.matrixWorld.clone().invert()).getBoundingSphere(new T.Sphere());g.userData.staticDetailDistance=85;g.userData.staticCampusFacade=true;
   }
   if(i===0){
    // Folded steel shipping containers and an overhead travelling hoist.
    const palette=[0xee662d,0x178999,0xf6b426,0x376cb0,0xba4b39];
    for(let k=0;k<3;k++){
     const x=X+(k-1)*4.26,c=palette[(id*2+k)%5];
     const count=(id+k)%3===0?2:1;
     for(let layer=0;layer<count;layer++){
      const y=5.27+layer*2.64;
      block(x,y,Z,4.14,2.64,9.6,c,true);
      for(const f of [-1,1]){
       for(const sign of [-1,1]){
        block(x+sign*.97,y,Z+f*4.82,1.82,2.35,.084,steel,true);
        block(x+sign*.97,y,Z+f*4.89,1.67,2.17,.09,c,true);
        block(x+sign*.7,y,Z+f*4.96,.07,2.21,.09,white,true);
       }
       for(let rib=-4;rib<=4;rib++)block(x+f*2.08,y,Z+rib,.085,2.38,.16,c,true);
       block(x+f*2.08,y-1.21,Z,.09,.18,9.6,steel,true);
      }
     }
    }
    if(id%2){
     for(const f of [-1,1]){
      block(X+f*6.66,7.45,Z,.48,7.16,.75,gold);
      block(X+f*6.66,9.43,Z,.54,.7,.79,steel);
     }
     block(X,11.2,Z,16.65,.86,.91,gold,true);
     block(X,11.72,Z,16.8,.16,.99,steel);
     block(X+3,10.47,Z,2.04,.75,1.58,steel);
     for(const f of [-1,1])block(X+3+f*.65,9.4,Z,.08,1.64,.08,dark);
     block(X+3,8.55,Z,2.25,.39,1.38,gold);
    }
   }else if(i===1){
    for(const f of [-1,1]){
     slope(X+f*3.57,9.53,Z,7.75,.39,11.25,0x2b4961,-f*.26,true);
     slope(X+f*3.57,9.69,Z+5.53,7.75,.24,.27,s.paint,-f*.26,true);
     slope(X+f*3.57,9.69,Z-5.53,7.75,.24,.27,s.paint,-f*.26,true);
    }
    // Close the actual triangular gable, not two stepped blocks. Their
    // rectangular outlines left openings to the sky beneath both eaves.
    {
     const shape=new T.Shape();
     shape.moveTo(-6.95,8.48);shape.lineTo(0,10.32);
     shape.lineTo(6.95,8.48);shape.closePath();
     const gableShape=new T.ExtrudeGeometry(shape,{depth:10.18,bevelEnabled:false});
     if(!gableShape.index)gableShape.setIndex(Array.from({length:gableShape.attributes.position.count},(_,i)=>i));
     const gable=new T.Mesh(gableShape,new T.MeshLambertMaterial({color}));
     if(!webgl){gable.userData.fallbackMaterial=gable.material;gable.userData.lowPolySilhouette=true;fallbackStatic.push(gable);}
     gable.name=s.code+(id+1)+' · Giebel';gable.position.set(X,0,Z-5.09);root.add(gable);
    }
    for(const f of [-1,1]){
     block(X,10.14,Z+f*3.3,2.21,1.6,1.8,0x91a9af,true);
     block(X,10.93,Z+f*3.3,2.39,.18,1.98,steel,true);
    }
   }else{
    for(const side of [-1,1]){
     const sx=X+side*3.63;
     tube(sx,8.42,Z+1.9,2.06,6.42,0x95abb6);
     for(const y of [5.64,9.72,11.69])tube(sx,y,Z+1.9,2.17,.35,y===9.72?s.paint:steel,true);
     tube(sx,12.1,Z+1.9,.74,.58,steel,true);
     block(X+side*5.96,6.69,Z-2.2,.59,3.2,.59,gold);
     block(X+side*3.16,8.3,Z-2.2,6.28,.61,.61,gold);
    }
    if(webgl){
     for(const side of [-1,1]){
      detail('pipe-large-valve',X+side*4.88,5.15,Z-3.6,2.14,1.18,.77,side*Math.PI/2);
      detail('machine-connection-pipe',X+side*3.63,5.13,Z+1.9,2.8,.36,2.8,0);
     }
    }
    const h=13+(id%3)*3;
    tube(X,5+h/2,Z-2.23,1.26,h,steel);
    for(let j=0;j<4;j++)tube(X,h+4.32-j*1.4,Z-2.23,1.29,1.4,j%2?white:0xff5734);
    tube(X,h+5,Z-2.23,1.4,.35,dark);
    for(const side of [-1,1]){
     block(X+side*7.06,4.14,Z,.42,.3,10.1,gold);
     block(X+side*7.09,.89,Z,.42,.3,10.1,steel);
    }
   }
  }
  // Only off-road terrain can receive a tree. The former cylinders
  // floated above the terrain and clipped neighbouring yards' pavements.
  const trees:VergeTree[]=[];
  for(const side of [-1,1])for(let n=0;n<w/5-1;n++){
   const t=3+n*5.1,seed=Math.sin(n*43+i*7+side);
   if(seed<-.8)continue;
   const crown=(X:number,Z:number)=>{
    const radius=1.68+.15*seed;
    if(!safeVergeTree(X,Z,radius)||trees.some(p=>Math.hypot(p.x-X,p.z-Z)<p.radius+radius+.4))return;
    trees.push({x:X,z:Z,radius,height:5+seed*1.25});
   };
   if(i===2||side===(i===0?-1:1))crown(x+t,midZ+side*(d/2+3.2+seed));
   if(side===(i===2?1:-1)&&!(i===2&&Math.abs(z+t-7.5)<10))crown(midX+side*(w/2+3.2+seed),z+t);
  }
  addVergeTrees(root,trees,webgl);
  // Industrial exhaust/utility pipe bridges instead of decorative party
  // pennants. The pipes end above roof footprints and their support feet
  // are fixed on those buildings, not in the vehicle road below.
  const ductGeo=new T.CylinderGeometry(1,1,1,12),ductMat=new T.MeshLambertMaterial({color:0x899fa7});
  const flangeMat=new T.MeshLambertMaterial({color:0x526a77});
  const pipeGeo=(material:T.MeshLambertMaterial)=>{
   const geo=ductGeo.clone(),colors=new Float32Array(geo.attributes.position.count*3);
   for(let j=0;j<colors.length;j+=3)material.color.toArray(colors,j);
   geo.setAttribute('color',new T.BufferAttribute(colors,3));return geo;
  };
  const ductColorGeo=pipeGeo(ductMat),flangeColorGeo=pipeGeo(flangeMat),roundMat=new T.MeshLambertMaterial({vertexColors:true});
  const pipeMesh=(material:T.MeshLambertMaterial)=>{
   const mesh=new T.Mesh(material===ductMat?ductColorGeo:flangeColorGeo,roundMat);
   mesh.userData.fallbackMaterial=material;
   return mesh;
  };
  const addDuct=(X:number,Y:number,Z:number,radius:number,length:number,name:string,material=ductMat)=>{
   const mesh=pipeMesh(material);
   mesh.name=name;mesh.scale.set(radius,length,radius);mesh.rotation.x=Math.PI/2;mesh.position.set(X,Y,Z);
   root.add(mesh);return mesh;
  };
  for(const {center,reach} of ductSpan){
   const y=[13.9,12.8,15.7][i],length=2*reach;
   for(const offset of [-.66,.66]){
    const X=center+offset;
    addDuct(X,y,midZ,.47,length,'Abluftleitung · '+s.code);
    for(let t=-reach+.45;t<reach;t+=3.55)addDuct(X,y,midZ+t,.53,.13,'Rohrflansch',flangeMat);
    // Overhead collision matches pipe extent, independent of fallback.
    const body=new P.Body({mass:0,position:new P.Vec3(X,y,midZ)});
    body.addShape(new P.Box(new P.Vec3(.53,.53,length/2)));world.addBody(body);
   }
   for(const end of [-1,1]){
    const Z=midZ+end*reach;
    // Grounded rising pipe support is wholly inside the existing roof
    // collision footprint; no additional body can intrude on travel lanes.
    for(const offset of [-.66,.66]){
     block(center+offset,y-.72,Z,.22,1.42,.45,steel,true);
     block(center+offset,y-.45,Z,1.05,.16,.72,steel,true);
     const column=pipeMesh(ductMat);column.name='Fallrohr · '+s.code;
     const base=0,top=y-.08;
     column.position.set(center+offset,(top+base)/2,Z);column.scale.set(.31,top-base,.31);root.add(column);
     const body=new P.Body({mass:0,position:new P.Vec3(center+offset,(top+base)/2,Z)});
     body.addShape(new P.Box(new P.Vec3(.31,(top-base)/2,.31)));world.addBody(body);
    }
   }
  }
  // Service bridges between the two production halls, above the driving lane.
  if(i>0){
   const X=x+w*.50,Z=z+d*.30,span=w*.4-13;
   block(X,7,Z,span,1.06,1.6,steel,true);
   for(const side of [-1,1]){
    block(X,7.64,Z+side*.7,span,.16,.16,gold);
    block(X,6.57,Z+side*.83,span,.12,.1,s.paint);
    for(let j=-span/2+1;j<span/2;j+=2)slope(X+j,7.04,Z+side*.84,2.25,.13,.16,0x8495a0,.52);
    sign(i===1?'B   SORTIERUNG':'C   RAFFINATION',X,7.05,Z+side*.96,7.22,1.33,side>0?0:Math.PI);
    if(i===2){
     const u=X+side*(span/2-.22);
     // These are structural supports, not optional decoration:
     // retain them in the simplified renderer as well as the bridge.
     block(u,5.77,Z,.68,3,.74,steel,true);
     for(let k=-1;k<=1;k++)block(X,7.91,Z+k*.48,span,.34,.34,k===0?gold:0xacc2cd);
    }
   }
  }
  for(const pad of docks){
   const X=pad.x,Z=pad.z,line=lineFor(pad);
   const accent=[0x7fb7e9,0xe3ac56,0x55d5aa][line.channel];
   block(X,.027,Z,6,.025,5,s.paint,true);
   block(X,.047,Z,5.44,.02,4.44,steel,true);
   for(const side of [-1,1]){
    const col=X+side*3;
    block(col,2.65,Z,.32,5.3,.5,s.paint,true);
    block(col,.75,Z,.52,1.5,.72,dark);
    for(let j=0;j<3;j++)block(col,.3+j*.45,Z,.54,.22,.73,gold);
    block(X,5.03,Z+side*.37,6.2,1.31,.18,dark);
    sign(pad.label+'  '+line.name.toUpperCase(),X,5.03,Z+side*.49,5.46,1.3,side===1?0:Math.PI);
    block(X,4.05,Z+side*.34,5.53,.69,.24,dark);
    sign(line.material.toUpperCase()+'  ×'+String(line.rate).replace('.',','),X,4.05,Z+side*.47,5.45,.67,side===1?0:Math.PI);
    // Compact anchored steel consoles at the original lever/control
    // positions. Top body and grip keep the existing activation envelope.
    const cx=X+side*2.5,panel=side===1?gold:0x25bc87;
    block(cx,.07,Z,.52,.14,.52,steel,true);
    block(cx,.56,Z,.40,.94,.40,dark,true);
    block(cx,.58,Z,.16,.79,.43,0x5d7888);
    block(cx,1.15,Z,.52,.46,.52,panel,true);
    block(cx,1.37,Z,.49,.06,.49,steel,true);
    if(side===1){
     for(const f of [-1,1])detail('screen-panel-flat',cx,.97,Z+f*.265,.40,.28,.075,f===1?0:Math.PI);
    }else{
     // Leave the real north-side processing lever unobstructed.
     detail('screen-panel-flat',cx,.97,Z-.265,.40,.28,.075,Math.PI);
    }
    block(X+side*2.9,3.4,Z,.31,.25,4.52,dark);
    block(X+side*2.9,3.56,Z,.32,.09,4.52,accent);
    // Suspension links, service motors and fluted guards on the side rails.
    for(const f of [-1,1]){
     block(col,4.6,Z+f*2.12,.22,2.25,.22,steel);
     block(col,3.6,Z+f*2.12,.35,.44,.33,gold);
    }
    block(col,2.56,Z,.6,1.1,.68,steel);
    for(let n=-2;n<=2;n++)block(col,2.55+n*.16,Z,.62,.072,.71,accent);
    block(X+side*2.04,.066,Z,.12,.015,4.12,gold);
    if(line.channel===0){
     for(let j=-3;j<=3;j++)block(X+side*1.78,.068,Z+j*.48,.34,.018,.21,0x8596a8);
    }else if(line.channel===1){
     for(let j=-4;j<=4;j++)block(X+side*1.08,.067,Z+j*.46,1.76,.016,.32,0x536c7a);
     block(col,6.86,Z,.83,1.65,1.32,accent);
     block(col,7.61,Z,1.08,.2,1.51,dark);
    }else{
     for(let j=-6;j<=6;j++)block(X+side*1.03,.069,Z+j*.3,1.86,.018,.12,0x8c9dae);
     tube(col,7.1,Z,.46,2.27,dark);
     tube(col,8.21,Z,.56,.28,accent);
    }
    block(X,5.82,Z+side*2.36,7.16,.32,.2,s.paint);
    block(X+side*3.42,5.82,Z,.22,.34,4.92,s.paint);
    sign(pad.label,col+side*.2,4.91,Z,2.5,1.44,side*Math.PI/2);
    block(col+side*.12,4.91,Z,.14,1.5,2.58,dark);
    for(const k of [-1,1])block(X+side*1.92,5.66,Z+k*1.49,1.55,.09,.36,white);
   }
   block(X,5.98,Z,7.24,.2,4.98,steel,true);
   block(X,4.99,Z,6,1.2,.62,steel,true);
   // Large material silhouettes in the existing box and cylinder batches.
   if(webgl){
    const Y=i===2?10.1:7.83;
    tube(X,Y-1.49,Z,1.32,.46,dark);
    tube(X,Y-1.28,Z,1.39,.16,gold);
    if(line.channel===0){
     for(let n=0;n<4;n++)slope(X,Y,Z,3.14,.62,.74,0xffac13,n*Math.PI/4);
     for(const f of [-1,1]){
      for(let n=0;n<4;n++)slope(X,Y,Z+f*.39,2.39,.99,.14,0xffd453,n*Math.PI/4);
      slope(X,Y,Z+f*.48,.84,.84,.12,dark,Math.PI/4);
      block(X,Y,Z+f*.49,.84,.84,.12,dark);
     }
    }else if(line.channel===1){
     block(X,Y,Z,2.75,2.37,2.37,0xf88a28);
     block(X,Y+.99,Z,2.89,.42,2.52,0xffbf4a);
     block(X,Y+.83,Z,.51,.81,2.54,cream);
     for(const f of [-1,1])block(X-.63,Y-.62,Z+f*1.2,.87,.49,.05,white);
    }else if(i===2){
     tube(X,Y,Z,.92,2.48,0x18c5a4);
     tube(X,Y,Z,.96,1.04,white);
     tube(X,Y+1.42,Z,.68,.41,0x36dfaf);
     tube(X,Y+1.76,Z,.43,.46,0xff5427);
    }else{
     for(const f of [-1,1]){
      block(X+f*.91,Y,Z,.78,2.14,1,0xff4c31);
      block(X+f*.91,Y+1.03,Z,.8,.64,1.06,white);
     }
     block(X,Y-.91,Z,2.33,.77,1,0xf84327);
    }
   }
   // Each actual control has a mounted twin-sided screen and physical
   // status lamp; the scan traverse still follows existing machine cycles.
   dockControlArt.set(pad,{
    delivery:buildDockIndicator(root,X+2.5,Z,'LIEFERUNG',webgl,-.18),
    work:buildDockIndicator(root,X-2.5,Z,'START / STOPP',webgl,.18)
   });
   const beam=new T.Mesh(cube,new T.MeshBasicMaterial({color:accent}));
   beam.position.set(X,3.42,Z-2.12);beam.scale.set(5.7,.16,.27);root.add(beam);
   const stripe=new T.Mesh(cube,beam.material);
   stripe.position.set(X,.075,Z);stripe.scale.set(4.32,.025,.135);stripe.visible=false;root.add(stripe);
   const slides=[-1,1].map(side=>{
    const x=X+side*2.76;
    block(x,3.62,Z,.15,.16,4.94,steel);
    const shoe=new T.Mesh(cube,new T.MeshLambertMaterial({color:0xffb32d}));
    shoe.scale.set(.36,.32,.54);shoe.position.set(x,3.47,Z);root.add(shoe);
    return shoe;
   });
   controls.set(pad,(active,progress)=>{
    // Indicator state is projected from the real game rules separately.
    stripe.visible=progress>0;
    beam.position.z=stripe.position.z=Z-2.12+4.24*Math.sin(Math.PI*progress);
    for(const shoe of slides)shoe.position.z=beam.position.z;
   });
   for(let j=-4;j<=4;j++){
    block(X+j*.49,.068,Z-2.1,.27,.012,.13,accent);
    block(X+j*.49,.068,Z+2.1,.27,.012,.13,accent);
   }
   if(i>0){
    for(const f of [-1,1]){
     block(X+f*2.7,6.38,Z,1.36,.68,3.5,dark);
     for(let j=-3;j<=3;j++)block(X+f*2.7,6.74,Z+j*.44,1.12,.12,.21,s.paint);
    }
    if(i===2){
     tube(X,6.87,Z,1.48,1.77,steel);
     tube(X,7.7,Z,1.56,.27,accent);
     tube(X,8.27,Z,.82,1.1,0xbfcfce);
    }
   }
  }
  if(webgl){
   for(const [name,items] of kit){
    const batch=new T.InstancedMesh(items[0].geometry,items[0].material,items.length);
    batch.name='Kenney Factory Kit / '+name+' · Fassade';
    items.forEach((item,j)=>{item.updateMatrix();batch.setMatrixAt(j,item.matrix);});
    root.add(batch);
   }
   stableBoxBatch(root,cube,matrices.map((matrix,j)=>({matrix,color:new T.Color(colors[j])})),'Campus · Farbinstanzen');
   if(rounds.length){
    const batch=new T.InstancedMesh(roundShape,new T.MeshLambertMaterial({flatShading:true}),rounds.length);
    rounds.forEach((m,j)=>{batch.setMatrixAt(j,m);batch.setColorAt(j,new T.Color(tints[j]));});
    root.add(batch);
   }
  }else{
   stableFallbackBoxes(root,fallbackBoxes);
   // All these authored shell meshes are fixed in the campus coordinate
   // system. Freeze only the known static paint, signs, roofs and walls;
   // workshop products, rollers, cranes, levers and other animated meshes
   // deliberately remain outside this list.
   root.updateWorldMatrix(true,true);
   for(const m of [...fallbackBoxes,...fallbackStatic]){m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;m.userData.staticCampusFrozen=true;}
  }
 });
 return controls;
}
