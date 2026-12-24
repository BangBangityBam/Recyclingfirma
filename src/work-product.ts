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
 block(head,0,0,0,.85,.31,.66,c);
 block(head,0,-.15,0,.69,.09,.57,ink);
 // Distinct interchangeable tool faces: same old travel, bottom and
 // envelope, but individually identifiable from the operator side.
 for(const side of [-1,1]){
  if(recipe===0){block(head,side*.30,.04,.34,.14,.18,.035,metal);for(const y of [-.025,.10])block(head,side*.30,y,.361,.07,.045,.006,ink);}
  else if(recipe===1){for(let j=0;j<3;j++)block(head,side*.29,-.06+j*.072,.34,.17,.037,.03,trim);}
  else{const cover=block(head,side*.28,.03,.34,.18,.035,.18,recipe===2?metal:0xbf8755,round);cover.rotation.x=Math.PI/2;cover.userData.fallbackMaterial=cover.material;cover.userData.lowPolySilhouette=true;}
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

 const lamp=block(head,0,.035,.347,.18,.09,.035,0x6f8290);
 const pose=(progress:number,active:boolean)=>{
  // Workpiece is centered at .5. Retract as it leaves the station.
  const p=active?T.MathUtils.smoothstep(progress,.28,.46)-T.MathUtils.smoothstep(progress,.54,.72):0;
  head.position.y=3.49-.80*p;
  const top=head.position.y+.155;
  rod.position.y=(top+3.92)/2;rod.scale.y=3.92-top;
  lamp.material=mat(active?0xffd45c:0x6f8290);
 };
 pose(0,false);
 return pose;
}
