import * as T from 'three';
import {factoryModel} from './factory-art';

// Four distinct manufactured goods, all resting on the same conveyor datum.
// Existing CC0 kit geometry is reused for crates and motor components.
const cube=new T.BoxGeometry(1,1,1),round=new T.CylinderGeometry(.5,.5,1,12);
const materials=new Map<number,T.MeshLambertMaterial>();
function mat(color:number){let m=materials.get(color);if(!m){m=new T.MeshLambertMaterial({color});materials.set(color,m);}return m;}
function block(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number,geom=cube){
 const m=new T.Mesh(geom,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
}
const ink=0x273c4d,metal=0x9fbac9,trim=0xf7d278;
export function workshopProduct(recipe:number,group:T.Group){
 const part=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,g=cube)=>block(group,x,y,z,w,h,d,c,g);
 if(recipe===0){
  // Three bevelled ingots stacked visibly, with bright chamfered top edges.
  const profile=new T.Shape();profile.moveTo(-.54,0);profile.lineTo(.54,0);profile.lineTo(.43,.25);profile.lineTo(-.43,.25);profile.closePath();
  const shape=new T.ExtrudeGeometry(profile,{depth:.37,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:1,steps:1});
  shape.translate(0,0,-.185);shape.computeBoundingBox();
  shape.translate(0,-shape.boundingBox!.min.y,0);shape.computeBoundingBox();
  const top=shape.boundingBox!.max.y;
  for(const [x,y,z] of [[0,.02,-.23],[0,.02,.23],[0,.02+top+.012,0]]){
   const m=new T.Mesh(shape,mat(0x82b9df));m.position.set(x,y,z);group.add(m);
   part(x,y+top+.006,z,.72,.012,.27,0xb5d9e9);
  }
 }else if(recipe===1){
  // Baled cardboard: separate layers, recessed uneven ends and two straps.
  for(let j=0;j<7;j++){
   part((j%3-1)*.016,.075+j*.109,0,1.05+(j%2)*.045,.11,.79+(j%3)*.015,j%2?0xb98b52:0xd3a768);
   part(0,.106+j*.109,.406,.96,.018,.025,0x90613c);
  }
  for(const x of [-.32,.32]){
   part(x,.797,0,.055,.025,.87,ink);
   for(const z of [-.431,.431])part(x,.415,z,.055,.76,.02,ink);
  }
 }else if(recipe===2){
  factoryModel(group,'box-large',0,.02,0,1.10,.74,.87,0,0xe49c42);
  part(0,.775,0,1.10,.07,.87,0xc08b4e);
  for(const x of [-.37,.37]){
   part(x,.816,0,.09,.025,.89,trim);
   part(x,.423,.446,.09,.785,.025,ink);
  }
  part(0,.40,.455,.42,.23,.025,0xdfe6d6);
  for(let k=0;k<5;k++)part(-.12+k*.06,.40,.473,.021,.13,.012,ink);
 }else{
  // Compact industrial generator: steel frame, ribbed motor, coil casing,
  // two mounting feet and a junction box. It is not a generic colored cube.
  for(const x of [-.39,.39])part(x,.065,0,.21,.09,.84,ink);
  part(0,.145,0,1.18,.13,.86,ink);
  factoryModel(group,'machine-fortified',-.16,.21,0,.76,.60,.72,Math.PI/2,0x369f9e);
  const axle=part(.31,.49,0,.59,.48,.59,metal,round);axle.rotation.z=Math.PI/2;
  for(let j=0;j<6;j++){
   const rib=part(.16+j*.074,.49,0,.65,.032,.65,0x36616d,round);rib.rotation.z=Math.PI/2;
  }
  const cap=part(.57,.49,0,.32,.075,.32,ink,round);cap.rotation.z=Math.PI/2;
  part(-.12,.82,0,.39,.15,.30,0xe0a541);
  part(-.12,.91,0,.25,.035,.15,ink);
 }
 return group;
}

// All automatic production lines share a real indexed feed/press/output
// motion. Stop the workpiece on the press datum before the ram comes down.
export function workshopTravel(progress:number){
 const p=T.MathUtils.clamp(progress,0,1);
 return p<.25?-3+12*p:p<=.74?0:3*(p-.74)/.26;
}
const pieceY=new WeakMap<T.Object3D,{min:number,max:number}>();
export function workshopPiecePose(piece:T.Group,recipe:number,progress:number,active:boolean,rollerTop:number){
 let b=pieceY.get(piece);
 if(!b){piece.updateWorldMatrix(true,true);const bounds=new T.Box3().setFromObject(piece,true),origin=piece.getWorldPosition(new T.Vector3());b={min:bounds.min.y-origin.y,max:bounds.max.y-origin.y};pieceY.set(piece,b);}
 // Metal and cardboard are mechanically compacted; assembly/motor
 // stations fit parts without deforming finished machinery.
 const raw=recipe===0?1.55:recipe===1?1.55:1;
 const scale=active?T.MathUtils.lerp(raw,1,T.MathUtils.smoothstep(progress,.40,.56)):1;
 piece.scale.y=scale;piece.position.y=rollerTop-b.min*scale;
 return piece.position.y+b.max*scale;
}

// Workhead is stationary at the center of the line, above the moving product.
// The two guides and sleeve stay mounted. The rod always reaches the head,
// including the retracted position; animated travel cannot touch the belt.
export function workshopHead(parent:T.Group,x:number,z:number,recipe:number,front:number){
 const rig=new T.Group();rig.name='Werkzeugstation · '+recipe;rig.position.set(x,0,z);parent.add(rig);
 const c=[0xe97837,0xd5a03e,0x448eda,0x39b698][recipe];
 for(const side of [-1,1]){
  const upright=block(rig,side*.88,2.62,-.77*front,.14,3.44,.22,ink);upright.userData.conveyorUprightCuts=[1.15,1.35,1.55,1.8,2.2,2.7,3.2];
  block(rig,side*.88,.97,-.77*front,.30,.14,.31,metal);
 }
 block(rig,0,4.15,-.39*front,2.01,.25,1.42,ink);
 block(rig,0,4.02,0,1.02,.21,.55,c);
 // Ends abut the mount (4.02) and moving tool (y+.19).
 const rod=block(rig,0,3.43,0,.15,1,.15,metal,round);
 const head=new T.Group();head.name='Beweglicher Werkzeugeinsatz';rig.add(head);
 const press=recipe<=1,faceZ=press?.52:.34;
 block(head,0,0,0,press?1.34:.85,.31,press?1.04:.66,c);
 const plate=block(head,0,-.15,0,press?1.32:.69,.09,press?1.02:.57,ink);plate.name=press?'Mechanische Pressplatte':'Mechanischer Werkzeugeinsatz';
 // Distinct interchangeable tool faces: same old travel, bottom and
 // envelope, but individually identifiable from the operator side.
 for(const side of [-1,1]){
  if(recipe===0){block(head,side*.30,.04,faceZ,.14,.18,.035,metal);for(const y of [-.025,.10])block(head,side*.30,y,faceZ+.021,.07,.045,.006,ink);}
  else if(recipe===1){for(let j=0;j<3;j++)block(head,side*.29,-.06+j*.072,faceZ,.17,.037,.03,trim);}
  else{const cover=block(head,side*.28,.03,faceZ,.18,.035,.18,recipe===2?metal:0xbf8755,round);cover.rotation.x=Math.PI/2;cover.userData.fallbackMaterial=cover.material;cover.userData.lowPolySilhouette=true;}
 }
 // Bolt-on service cartridges live on the actual rear portal columns.
 // Each recipe has a different mechanical/electrical purpose. They
 // remain behind the product path and never move with the ram.
 const service=new T.Group();service.name='Werkzeugstation · Prozessgehäuse '+recipe;rig.add(service);
 for(const side of [-1,1]){
  const X=side*.88,Z=-.615*front;
  block(service,X,2.50,Z,.30,.91,.09,ink);
  if(recipe===0){const pipe=block(service,X,2.50,-.55*front,.08,.85,.08,metal,round);pipe.userData.fallbackMaterial=pipe.material;pipe.userData.lowPolySilhouette=true;for(const y of [2.10,2.90])block(service,X,y,-.55*front,.19,.09,.12,metal);}
  else if(recipe===1){for(const y of [2.22,2.55,2.88]){const roller=block(service,X,y,-.55*front,.22,.08,.22,0xc49a60,round);roller.rotation.x=Math.PI/2;roller.userData.fallbackMaterial=roller.material;roller.userData.lowPolySilhouette=true;}}
  else if(recipe===2){block(service,X,2.62,-.55*front,.25,.43,.08,0x739eaa);for(let j=0;j<4;j++)block(service,X,2.45+j*.10,-.503*front,.17,.035,.014,ink);}
  else{const socket=block(service,X,2.62,-.56*front,.24,.07,.24,0xbd8757,round);socket.rotation.x=Math.PI/2;socket.userData.fallbackMaterial=socket.material;socket.userData.lowPolySilhouette=true;block(service,X,2.30,-.55*front,.20,.16,.08,0x627d85);}
 }

 const lamp=block(head,0,.035,faceZ+.007,.18,.09,.035,0x6f8290);
 const pose=(progress:number,active:boolean,pieceTop=2.0)=>{
  // Lower until the plate actually meets the workpiece, then follow the
  // falling material height during the compression stroke. Retract before
  // allowing the conveyor to move again. One millimetre prevents clipping.
  const p=active?T.MathUtils.smoothstep(progress,.25,.40)-T.MathUtils.smoothstep(progress,.62,.74):0;
  head.position.y=T.MathUtils.lerp(3.49,pieceTop+.196,p);
  const top=head.position.y+.155;
  rod.position.y=(top+3.92)/2;rod.scale.y=3.92-top;
  lamp.material=mat(active?0xffd45c:0x6f8290);
 };
 pose(0,false);
 return pose;
}

// Finished goods on the industrial-park lines follow a real short chute
// and settle into a guarded, separate collection container. Only existing
// Works counts drive the displayed stock; this visual is not an item or sale.
export function workshopDischarge(progress:number,active:boolean){
 if(!active)return {x:5.80,y:.18,inBin:true};
 const p=T.MathUtils.clamp(progress,0,1);
 if(p<=.74)return {x:workshopTravel(p),y:1.34,inBin:false};
 if(p<=.90)return {x:T.MathUtils.lerp(0,3.55,(p-.74)/.16),y:1.34,inBin:false};
 if(p<=.96){const x=T.MathUtils.lerp(3.55,5.05,(p-.90)/.06);return {x,y:T.MathUtils.lerp(1.34,.86,T.MathUtils.clamp((x-3.9)/1.15,0,1)),inBin:x>=4.75};}
 const f=(p-.96)/.04;return {x:T.MathUtils.lerp(5.05,5.80,f),y:T.MathUtils.lerp(.86,.18,f*f),inBin:true};
}
export function workshopBin(parent:T.Object3D,recipe:number,x:number,z:number){
 const bin=new T.Group();bin.name='Sammelcontainer · Fertigung '+recipe;bin.position.set(x,0,z);parent.add(bin);
 const color=[0x50798c,0xb58b47,0x63877b,0x4c7479][recipe];
 const floor=block(bin,0,.09,0,4.2,.18,3.0,ink);floor.userData.cargoBinRole='floor';
 const wall=(x:number,y:number,z:number,w:number,h:number,d:number,normal:number[])=>{const o=block(bin,x,y,z,w,h,d,color);o.userData.cargoBinRole='wall';o.userData.fleetCargoWallNormal=normal;o.name='Sammelcontainer · Wand';return o;};
 for(const side of [-1,1])wall(0,.79,side*1.44,4.2,1.22,.12,[0,0,side]);
 wall(2.04,.79,0,.12,1.22,2.76,[1,0,0]);
 // Low entry lip lets the incoming pieces pass over it on the chute.
 wall(-2.04,.48,0,.12,.60,2.76,[-1,0,0]);
 for(const side of [-1,1])for(const X of [-1.45,0,1.45])block(bin,X,.79,side*1.475,.07,1.17,.05,ink);
 const a=-2.30,b=-1.15,start=1.34,end=.86,angle=Math.atan2(end-start,b-a),length=Math.hypot(b-a,end-start);
 const chute=block(bin,(a+b)/2,(start+end)/2-.045/Math.cos(angle),0,length,.09,1.43,metal);chute.rotation.z=angle;chute.name='Mechanischer Auswurf · Rutsche';
 for(const side of [-1,1]){const guide=block(bin,(a+b)/2,(start+end)/2+.078,side*.72,length,.155,.06,ink);guide.rotation.z=angle;}
 const anchor=[x,0,z],stockModels=[-.54,.54].map(Z=>{
  const g=new T.Group();workshopProduct(recipe,g);bin.add(g);g.position.set(1.20,0,Z);
  g.updateWorldMatrix(true,true);g.position.y=.18-new T.Box3().setFromObject(g,true).min.y;g.visible=false;
  g.traverse(o=>{if(o instanceof T.Mesh){o.userData.cargoBinRole='contents';o.userData.cargoBinAnchor=anchor;}});return g;
 });
 const display=(count:number,active:boolean)=>{const n=Math.max(0,count-(active?0:1));stockModels.forEach((g,i)=>g.visible=i<n);};
 const tag=(piece:T.Group,inBin:boolean)=>{if(piece.userData.inDischargeBin===inBin)return;piece.userData.inDischargeBin=inBin;piece.traverse(o=>{if(o instanceof T.Mesh){if(inBin){o.userData.cargoBinRole='contents';o.userData.cargoBinAnchor=anchor;}else{delete o.userData.cargoBinRole;delete o.userData.cargoBinAnchor;}}});};
 return {bin,display,tag};
}
