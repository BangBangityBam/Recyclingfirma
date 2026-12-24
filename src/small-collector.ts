import {stableBoxBatch} from './stable-box-faces';
import * as T from 'three';
import {HALL} from './hall';
import {BELT_IN} from './sorter';
import {factoryModel} from './factory-art';
import {cargoBounds} from './cargo-layout';
import {wearMesh} from './workwear-art';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export const COLLECTOR_CONTROL={x:7.35,z:-8.91};
export const COLLECTOR_PRICES=[65,65,65,65,35] as const;
const parking=[[5.42,-9.63],[7.1,-10.6],[8.7,-10.6],[7.1,-12.3],[8.7,-12.3]];
const colors=[0x16b4ae,0xff9f21,0x598bff,0xe6677d,0xab81ef];
// Canvas fallback uses a low-triangle round tyre rather than projecting
// all 856 triangles of the shared truck wheel twenty times on a weak PC.
const lowTyre=new T.CylinderGeometry(.145,.145,.17,12).rotateZ(Math.PI/2);
const rubber=new T.Color(0x303b41),hub=new T.Color(0x78878a),tireColors:number[]=[];
const normals=lowTyre.getAttribute('normal');
for(let i=0;i<normals.count;i++){const c=Math.abs(normals.getX(i))>.7?hub:rubber;tireColors.push(c.r,c.g,c.b);}
lowTyre.setAttribute('color',new T.Float32BufferAttribute(tireColors,3));
const lowTyreMaterial=new T.MeshLambertMaterial({vertexColors:true});
const lowTyreFallback=new T.MeshLambertMaterial({color:rubber});
type Point={x:number,z:number};
type Clear=(x:number,z:number)=>boolean;
export type RobotTraffic={mode:'normal'|'approach'|'wait'|'retreat',targets?:readonly Point[],ready?:boolean};

export type Goal<S>=Point & {key:object,valid:()=>boolean,take:()=>S|null};
type Load={mesh:T.Object3D;mass?:number;volume?:number};
export type RobotUpgrade={rack:boolean;heavy:boolean;drive:boolean;reach:boolean};
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const step=.6,columns=Math.ceil((HALL.maxX-HALL.minX)/step),rows=Math.ceil((HALL.maxZ-HALL.minZ)/step);
const index=(x:number,z:number)=>Math.round((x-HALL.minX)/step)+columns*Math.round((z-HALL.minZ)/step);
const point=(i:number)=>({x:HALL.minX+(i%columns)*step,z:HALL.minZ+Math.floor(i/columns)*step});
const inside=(x:number,z:number)=>x>HALL.minX+.95&&x<HALL.maxX-.95&&z>HALL.minZ+.95&&z<HALL.maxZ-.95;

// Only one search runs at a time. Reuse the scratch space across the fleet.
const previous=new Int16Array(columns*rows),queue=new Int16Array(columns*rows);
const candidates=new Int16Array(columns*rows);
function line(a:Point,b:Point,clear:Clear){
 const count=Math.ceil(dist(a,b)/.055);
 for(let j=1;j<=count;j++)if(!clear(a.x+(b.x-a.x)*j/count,a.z+(b.z-a.z)*j/count))return false;
 return true;
}
// Search for a reachable pickup position, including at the sides of an obstacle.
// Compact the grid path into unobstructed straight segments for smooth travel.
function plan<G extends Point>(start:Point,goals:G[],reach:number,clear:Clear){
 if(!goals.length)return;
 previous.fill(-1);candidates.fill(-1);
 const radius=Math.ceil(reach/step);
 for(let j=0;j<goals.length;j++){
  const g=goals[j],center=index(g.x,g.z);
  for(let u=-radius;u<=radius;u++)for(let v=-radius;v<=radius;v++){
   const i=center+u+v*columns;
   if(i>=0&&i<candidates.length&&dist(point(i),g)<=reach)candidates[i]=j;
  }
 }
 const origin=index(start.x,start.z);
 queue[0]=origin;previous[origin]=origin;
 let end=1;
 for(let head=0;head<end;head++){
  const i=queue[head],here=i===origin?start:point(i);
  const target=goals[candidates[i]];
  if(target&&dist(here,target)<=reach){
   const path:Point[]=[];
   for(let n=i;n!==origin;n=previous[n])path.push(point(n));
   let anchor=start;
   const route:Point[]=[];
   while(path.length){
    let k=path.length-1;
    while(k>0&&line(anchor,path[k-1],clear))k--;
    if(!line(anchor,path[k],clear))return;
    anchor=path[k];route.push(anchor);path.length=k;
   }
   return {target,route};
  }
  for(const next of [i+1,i-1,i+columns,i-columns]){
   if(previous[next]!==-1)continue;
   const {x,z}=point(next);
   previous[next]=-2;
   if(!inside(x,z)||!clear(x,z))continue;
   if(i===origin&&!line(start,{x,z},clear)){previous[next]=-1;continue;}
   previous[next]=i;queue[end++]=next;
  }
 }
}
export class SmallCollector<S extends Load>{
 readonly root=new T.Group();
 readonly cart=new T.Group();
 readonly point=new T.Vector3();
 private lamp:T.Mesh;
 private readonly upgradeArt=new Map<keyof RobotUpgrade,T.Group>();
 private artUpgradeMask=-1;
 private wheels:{side:number,pivot:T.Group}[]=[];
 private readonly lampMaterial=new T.MeshBasicMaterial({color:0xffc45c});
 private readonly cargoOffsets=new Map<S,T.Vector3>();
 upgrades:RobotUpgrade={rack:false,heavy:false,drive:false,reach:false};
 private lampState=0;
 private route:Point[]=[];
 private goal:Goal<S>|null=null;
 private retry=0;
 private stuck=0;
 private trafficMode:RobotTraffic['mode']='normal';
 motionSpeed=0;
 readonly cargo:S[]=[];
 get load(){return this.cargo[0]??null;}
 get capacity(){return this.upgrades.rack?2:1;}
 get reach(){return this.upgrades.reach?1.55:1.28;}
 private get heavyLoad(){return this.cargo.some(s=>(s.mass??0)>1.8);}
 get full(){return this.cargo.length>=this.capacity||this.cargo.some(s=>(s.volume??1)>1);}
 state='Abgestellt';
 get claim(){return this.goal?.key;}
 constructor(scene:T.Scene,box:Shape,readonly id:number,webgl=true){
  scene.add(this.root);this.root.add(this.cart);
  const [x,z]=parking[id];this.point.set(x,0,z);this.cart.position.copy(this.point);
  this.retry=.13*id;
  const paint=colors[id],frame=new T.Group();this.cart.add(frame);
  // Low-profile industrial AMR: recessed wheels, wraparound bumper,
  // sensor array and a load tray. Keep the original collision footprint.
  wearMesh(box(frame,0,.22,0,.84,.23,1.12,0x203d4d),'Roboter · Abgerundeter Schutzrahmen','robot',0x203d4d,0x52676d);
  // A recessed painted cowl avoids identical overlapping X side planes.
  wearMesh(box(frame,0,.39,0,.82,.23,1.02,paint),'Roboter · Geformte Motorhaube','robot',paint,0x52676d);
  box(frame,0,.535,.05,.72,.10,.76,0x344b56);
  box(frame,0,.57,.05,.68,.09,.73,0x667a7e);
  for(let j=0;j<5;j++)box(frame,0,.619,-.23+j*.14,.61,.008,.045,0x374b53);
  box(frame,0,.29,-.546,.81,.16,.075,0x243641);
  box(frame,0,.29,.546,.81,.16,.075,0x243641);
  box(frame,0,.425,-.525,.60,.14,.065,0x142b38);
  for(const side of [-1,1]){
   box(frame,side*.20,.43,-.563,.105,.065,.035,0x97f6ff);
   box(frame,side*.38,.61,.08,.072,.16,.78,paint);
   box(frame,side*.41,.31,0,.058,.21,.32,0x1b303e);
   // Side cooling slots lie outside the dark grille but inside the old
   // wheel envelope. Their faces have a real separation, no z-fighting.
   for(let k=0;k<4;k++)box(frame,side*.442,.302,-.114+k*.075,.010,.082,.029,0x778a8b);
   box(frame,side*.442,.376,0,.010,.016,.22,0xd5b966);
   for(const z of [-.32,.31]){
    const pivot=new T.Group();pivot.position.set(side*.45,.145,z);this.cart.add(pivot);
    if(webgl)factoryModel(pivot,'car-wheel-truck',0,-.145,0,.17,.29,.29,side<0?Math.PI:0,0x303d43);
    else{const wheel=new T.Mesh(lowTyre,lowTyreMaterial);wheel.userData.fallbackMaterial=lowTyreFallback;pivot.add(wheel);}
    this.wheels.push({side,pivot});
    box(frame,side*.415,.30,z,.21,.077,.37,paint);
   }
  }
  // Sensor housing and two visible LED apertures at the front.
  box(frame,0,.52,-.405,.32,.12,.18,0x243641);
  box(frame,0,.526,-.505,.23,.055,.027,0x24363e);
  for(const side of [-1,1])box(frame,side*.061,.526,-.521,.078,.034,.008,0x83dce1);
  for(let j=0;j<=id;j++)box(frame,(j-id*.5)*.115,.43,.52,.07,.12,.028,0xf8f0da);
  this.lamp=box(this.cart,0,.643,-.422,.20,.077,.10,0xffe066);
  this.lamp.material=this.lampMaterial;
  this.lamp.name='Roboter · Betriebsleuchte';

  // The real four purchased upgrade states now have visible chassis
  // modules. Every part stays below the load tray and inside the old
  // wheel/frame silhouette; upgrades never silently change collider size.
  const upgradeCube=new T.BoxGeometry(1,1,1);
  const fit=(key:keyof RobotUpgrade,create:(p:(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>void)=>void)=>{
   const group=new T.Group();group.name='Sammler · Upgrade '+key;frame.add(group);this.upgradeArt.set(key,group);
   const parts:{matrix:T.Matrix4;color:T.Color}[]=[],p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});else box(group,x,y,z,w,h,d,c);};create(p);
   if(webgl)stableBoxBatch(group,upgradeCube,parts,group.name+' · feste Teile');group.visible=false;
  };
  fit('rack',p=>{for(const s of [-1,1]){p(s*.426,.548,.08,.043,.087,.60,0xd5bb6f);p(s*.450,.548,-.10,.019,.065,.11,0xe4d6ac);p(s*.450,.548,.22,.019,.065,.11,0xe4d6ac);}});
  fit('heavy',p=>{for(const s of [-1,1])for(const z of [-.32,.31]){p(s*.450,.365,z,.064,.095,.24,0x637981);p(s*.487,.365,z,.012,.060,.14,0xc1b07d);}});
  fit('drive',p=>{for(const s of [-1,1]){p(s*.453,.418,.015,.034,.074,.29,0x536975);for(let j=0;j<3;j++)p(s*.477,.418,-.07+j*.08,.013,.043,.045,0x75b8b8);}});
  fit('reach',p=>{for(const s of [-1,1]){p(s*.213,.526,-.476,.092,.096,.095,0x334c59);p(s*.213,.526,-.531,.066,.053,.018,0x88dce0);}});

 }
 position(x:number,z:number,yaw:number,height:number){
  if(!inside(x,z))return;
  this.point.set(x,height,z);this.cart.position.copy(this.point);this.cart.rotation.y=yaw;
 }
 restore(load:S){if(this.full||this.cargo.length&&((load.volume??1)>1))return false;this.cargo.push(load);this.placeLoad();return true;}
 private placeLoad(){
  const yaw=this.cart.rotation.y,cos=Math.cos(yaw),sin=Math.sin(yaw);
  for(const [i,item] of this.cargo.entries()){
   const mesh=item.mesh;
   let p=this.cargoOffsets.get(item);
   if(!p){const bounds=cargoBounds(mesh),center=bounds.getCenter(new T.Vector3());
    p=new T.Vector3(-center.x,((item.mass??0)>1.8?.70:.624)-bounds.min.y,.05-center.z);this.cargoOffsets.set(item,p);}
   // Two small items use front/back portions of the tray, not overlapping meshes.
   const z=p.z+(this.cargo.length===1?0:i===0?-.20:.20);
   mesh.position.set(this.point.x+cos*p.x+sin*z,this.point.y+p.y,this.point.z-sin*p.x+cos*z);
   mesh.rotation.set(0,yaw,0);
  }
 }
 update(dt:number,enabled:boolean,height:(x:number,z:number)=>number,clear:Clear,search:(pile:boolean)=>Goal<S>[],deliver:(item:S)=>boolean,traffic:RobotTraffic={mode:'normal'}){
  this.motionSpeed=0;
  const mask=Number(this.upgrades.rack)|(Number(this.upgrades.heavy)<<1)|(Number(this.upgrades.drive)<<2)|(Number(this.upgrades.reach)<<3);
  if(mask!==this.artUpgradeMask){this.artUpgradeMask=mask;for(const [key,part] of this.upgradeArt)part.visible=this.upgrades[key];}
  this.lamp.visible=enabled;
  if(traffic.mode!==this.trafficMode){
   this.trafficMode=traffic.mode;this.route.length=0;this.goal=null;this.stuck=0;this.retry=0;
  }
  // No flashing while idle or disabled. Busy / loaded / blocked states are
  // readable with distinct colors, without introducing new light sources.
  const signal=enabled?(this.state==='Wartet auf freien Weg'||this.state==='Sortierband voll'||this.state==='Wartet in der Roboter-Warteschlange'?0xffa72f:this.load?0x55e9ac:0x78cdf4):0x697d82;
  if(signal!==this.lampState){this.lampMaterial.color.setHex(signal);this.lampState=signal;}
  if(!enabled){
   this.state=this.load?'Pausiert mit Ladung':'Aus';this.goal=null;this.route.length=0;return;
  }
  if(traffic.mode==='wait'||(traffic.mode==='approach'&&traffic.ready===false)){
   this.state=traffic.mode==='wait'?'Wartet in der Roboter-Warteschlange':'Sortierband voll';
   this.route.length=0;this.goal=null;this.retry=0;return;
  }
  if(traffic.mode==='retreat'){
   this.goal=null;
   if(!this.route.length){
    if((this.retry-=dt)>0)return;
    const destinations=traffic.targets??[];
    if(destinations.some(target=>dist(this.point,target)<.38)){this.state='Wartet in der Roboter-Warteschlange';return;}
    const path=plan(this.point,[...destinations],.36,clear);
    if(!path?.route.length){this.state='Wartet auf freien Weg';this.retry=.18+.04*this.id;return;}
    this.route=path.route;this.retry=0;
   }
   this.travel(dt,height,clear,'Macht den Zufahrtsweg frei');return;
  }
  if(this.goal&&!this.goal.valid()){this.goal=null;this.route.length=0;}
  if((this.retry-=dt)>0)return;
  if(!this.route.length){
   if(this.load&&dist(this.point,BELT_IN)<=1.95){
    const delivered=this.cargo.findIndex(deliver);
    if(delivered>=0){const [item]=this.cargo.splice(delivered,1);this.cargoOffsets.delete(item);this.placeLoad();this.state='Abgeladen';this.retry=.16;}
    else{this.state='Sortierband voll';this.retry=.42;}
    return;
   }
   if(this.goal&&dist(this.point,this.goal)<=this.reach+.02){
    const item=this.goal.take();this.goal=null;
    if(item){this.restore(item);
     // Opportunistic second pickup: a separate valid neighbouring small
     // item within arm reach. Never reserve a dock and drive off for stock.
     if(!this.full){const second=[...search(false),...search(true)].find(g=>g.valid()&&dist(this.point,g)<=this.reach);if(second){const next=second.take();if(next)this.restore(next);}}
    }
    this.retry=.18;return;
   }
   if(this.load){
    const path=plan(this.point,[BELT_IN],1.93,clear);
    if(path)this.route=path.route;
   }else{
    const path=plan(this.point,search(false),this.reach,clear)??plan(this.point,search(true),this.reach,clear);
    this.goal=path?.target??null;
    if(path)this.route=path.route;
    if(this.goal&&!this.route.length)return;
   }
   if(!this.route.length){
    this.state=this.load?'Wartet auf freien Weg':'Sucht Kleinteile';
    this.retry=.7+this.id*.09;return;
   }
  }
  this.travel(dt,height,clear,this.load?'Zum Sortierband':'Zum Schrott');
 }
 private travel(dt:number,height:(x:number,z:number)=>number,clear:Clear,state:string){
  const p=this.route[0],d=dist(this.point,p),t=Math.min(1,dt*5.35*(this.upgrades.drive?1.22:1)*(this.heavyLoad?.58:1)/Math.max(.001,d));
  const dx=p.x-this.point.x,dz=p.z-this.point.z,x=this.point.x+t*dx,z=this.point.z+t*dz;
  if(!clear(x,z)){
   this.state='Wartet auf freien Weg';this.stuck+=dt;
   if(this.stuck>.22+.06*this.id){
    this.route.length=0;this.goal=null;this.stuck=0;this.retry=.08+.04*this.id;
   }
   return;
  }
  this.stuck=0;this.state=state;
  const yaw=Math.atan2(-dx,-dz),oldYaw=this.cart.rotation.y;
  const turn=Math.atan2(Math.sin(yaw-oldYaw),Math.cos(yaw-oldYaw));
  const travel=Math.hypot(x-this.point.x,z-this.point.z);
  for(const {side,pivot} of this.wheels)pivot.rotation.x=(pivot.rotation.x-(travel+side*.45*turn)/.145)%(Math.PI*2);
  this.position(x,z,yaw,height(x,z));this.motionSpeed=travel/Math.max(.001,dt);this.placeLoad();
  if(t===1)this.route.shift();
 }
}
