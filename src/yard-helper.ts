import * as T from 'three';
import {BELT_IN} from './sorter';
import {GATE_X,GATE_Z} from './yard';
import {hydraulicCylinder} from './round-motion';
import {wearMesh} from './workwear-art';

type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type Load={mesh:T.Object3D};
export const HELPER_PANEL={x:12.52,z:9.80};
export const HELPER_PICKUP={x:19.43,z:6.41};
// Walk around the marked default vehicle parking bay instead of directly
// through its XL rear. Pickup and the hall-side route are unchanged.
const path=[
 [HELPER_PICKUP.x,HELPER_PICKUP.z],[19.43,8.75],[13.80,8.75],[13.80,GATE_Z],[GATE_X+1.6,GATE_Z],
 [GATE_X-1.42,GATE_Z],[7.07,5.47],[6.84,-6.70],[BELT_IN.x,BELT_IN.z+1.13]
];
const physicalEdges=path.slice(1).map(([x,z],i)=>Math.hypot(x-path[i][0],z-path[i][1]));
// The old save stores travelled progress in metres along its original path.
// Reparameterise only the changed outdoor segment within the identical
// legacy progress budget: saved cargo, endpoint and hall positions stay valid.
const yardProgress=Math.hypot(HELPER_PICKUP.x-17.1,HELPER_PICKUP.z-GATE_Z)+(17.1-(GATE_X+1.6));
const yardScale=yardProgress/(physicalEdges.slice(0,4).reduce((sum,n)=>sum+n,0));
const edges=physicalEdges.map((n,i)=>i<4?n*yardScale:n);
export const HELPER_PATH_LENGTH=edges.reduce((sum,n)=>sum+n,0);
export type HelperState='paused'|'seeking'|'returning'|'carrying'|'blocked'|'waiting'|'obstructed';

export class YardHelper<S extends Load>{
 readonly root=new T.Group();
 private readonly legs:{hip:T.Group,knee:T.Group,boot:T.Group}[]=[];
 private readonly arms:{shoulder:T.Group,elbow:T.Group}[]=[];
 private readonly torso=new T.Group();
 progress=0;
 speedFactor=1;
 handlingFactor=1;
 readonly load:S[]=[];
 get cargo(){return this.load[0]??null;}
 state:HelperState='paused';
 private stride=0;
 private face=0;
 private pickWait=.55;
 private phase:'walking'|'handoff'='walking';
 private blockedTime=0;
 private detour:{points:{x:number,z:number}[],end:number,dir:1|-1}|null=null;
 private offPath:{x:number,z:number,yaw:number}|null=null;
 constructor(scene:T.Scene,box:Shape){
  scene.add(this.root);this.root.visible=false;
  const coat=0xe0a143,navy=0x263c53,skin=0xb77e5b,reflective=0xf4e5a4;
  this.root.add(this.torso);this.torso.name='Hofhelfer · Workwear';
  wearMesh(box(this.torso,0,1.23,0,.448,.55,.27,coat),'Hofhelfer · Arbeitsjacke','jacket',coat,reflective,-1);
  for(const side of [-1,1]){
   box(this.torso,side*.13,1.32,-.134,.075,.27,.023,reflective);
   box(this.torso,side*.14,1.19,-.149,.125,.11,.031,0x9b7b49);
   box(this.torso,side*.14,1.255,-.168,.115,.034,.026,0x594d3c);
  }
  box(this.torso,0,1.267,-.141,.027,.40,.014,0x425560);
  box(this.torso,.064,1.39,-.147,.09,.045,.018,0x758d94);
  box(this.torso,0,1.49,0,.224,.115,.19,navy);
  box(this.torso,0,1.67,0,.24,.26,.24,skin);
  for(const side of [-1,1]){
   box(this.torso,side*.125,1.67,0,.041,.066,.072,skin);
   box(this.torso,side*.054,1.69,-.124,.036,.034,.018,0x283844);
  }
  box(this.torso,0,1.625,-.127,.06,.038,.035,0xa86848);
  hydraulicCylinder(this.torso,0,1.82,0,.31,.13,0xe6be62).name='Schutzhelm';
  hydraulicCylinder(this.torso,0,1.766,-.032,.37,.047,0xe6be62);
  box(this.torso,0,1.77,-.16,.29,.035,.12,0xe6be62);
  for(const side of [-1,1]){
   const hip=new T.Group();hip.position.set(side*.13,.90,0);this.root.add(hip);hip.name='Hüftgelenk';
   box(hip,0,-.204,0,.18,.417,.22,navy);
   const knee=new T.Group();knee.position.y=-.414;hip.add(knee);knee.name='Kniegelenk';
   box(knee,0,-.205,0,.166,.413,.20,navy);box(knee,0,-.045,-.109,.174,.13,.035,0x3e5061);
   const boot=new T.Group();boot.position.y=-.414;knee.add(boot);boot.name='Arbeitsschuh';
   wearMesh(box(boot,0,-.049,-.065,.208,.142,.35,0x263039),'Hofhelfer · Arbeitsschuh','boot',0x263039,0x45545b,-1);
   this.legs.push({hip,knee,boot});
   const shoulder=new T.Group();shoulder.position.set(side*.27,1.40,0);this.torso.add(shoulder);
   wearMesh(box(shoulder,0,-.125,0,.145,.27,.15,coat),'Hofhelfer · Oberärmel','sleeve',coat,reflective,-1);
   const elbow=new T.Group();elbow.position.y=-.255;shoulder.add(elbow);
   // Do not put the glove's side exactly on the sleeve's side plane.
   // The narrow wrist joins a distinct cuff so the hand never z-fights
   // with the orange sleeve during its articulated walk.
   wearMesh(box(elbow,0,-.105,0,.135,.210,.14,coat),'Hofhelfer · Ärmel','sleeve',coat,reflective,-1);
   box(elbow,0,-.205,0,.144,.034,.149,navy).name='Hofhelfer · Bündchen';
   wearMesh(box(elbow,0,-.253,-.003,.118,.116,.124,0x343f45),'Hofhelfer · Handschuh','glove',0x343f45,0x637073,-1);
   this.arms.push({shoulder,elbow});
  }
  this.sync(false);
 }
 restoreProgress(value:number){this.detour=null;this.offPath=null;this.blockedTime=0;this.progress=Math.max(0,Math.min(HELPER_PATH_LENGTH,value));this.sync(false);}
 restoreCargo(item:S){this.load.push(item);this.phase='walking';this.sync(false);}
 update(dt:number,active:boolean,pick:()=>S[],deliver:(item:S)=>boolean,player?:T.Vector3,clear?:(x:number,z:number)=>boolean,trafficClear?:(x:number,z:number)=>boolean,detourClear?:(x:number,z:number)=>boolean){
  // Older saves can already have a truck parked on the route. Recover once
  // to the nearest unobstructed point, keeping cargo and route progress.
  if(clear&&!clear(this.root.position.x,this.root.position.z)){
   const start=this.progress;
   for(let d=.2;d<=6.01;d+=.2)for(const sign of [-1,1]){
    const candidate=Math.max(0,Math.min(HELPER_PATH_LENGTH,start+sign*d));
    const p=this.pathPoint(candidate);
    if(clear(p.x,p.z)){this.progress=candidate;this.detour=null;this.offPath=null;this.state='obstructed';this.sync(false);return;}
   }
   this.state='obstructed';this.sync(false);return;
  }
  if(!active){this.state='paused';this.sync(false);return;}
  if(this.cargo){
   if(this.progress<HELPER_PATH_LENGTH){
    this.state=this.walk(dt,1,2.25,player,clear,trafficClear,detourClear)?'carrying':'obstructed';return;
   }
   this.state='blocked';this.sync(false);
   if(this.phase==='walking'){this.phase='handoff';this.pickWait=.30;}
   this.pickWait-=dt*this.handlingFactor;
   if(this.pickWait<=0){
    // A blocked destination for one material must not hold up the other.
    const index=this.load.findIndex(deliver);
    if(index>=0)this.load.splice(index,1);
    if(!this.load.length){this.phase='walking';this.state='returning';}
    else this.pickWait=.25;
   }
   return;
  }
  if(this.progress>0){this.state=this.walk(dt,-1,2.55,player,clear,trafficClear,detourClear)?'returning':'obstructed';this.pickWait=.40;return;}
  this.state='waiting';this.sync(false);
  this.pickWait-=dt*this.handlingFactor;
  if(this.pickWait>0)return;
  this.progress=0;
  this.load.push(...pick());this.pickWait=this.cargo?.25:.60;
  if(this.cargo){this.phase='walking';this.state='carrying';this.sync(false);}
 }
 private walk(dt:number,dir:1|-1,speed:number,player?:T.Vector3,clear?:(x:number,z:number)=>boolean,trafficClear?:(x:number,z:number)=>boolean,detourClear?:(x:number,z:number)=>boolean){
  const x=this.root.position.x,z=this.root.position.z;
  const free=(a:number,b:number)=>!(clear&&!clear(a,b))&&!(trafficClear&&!trafficClear(a,b))&&
   !(player&&Math.hypot(player.x-a,player.z-b)<.8&&Math.hypot(player.x-a,player.z-b)<Math.hypot(player.x-x,player.z-z));
  if(this.detour){
   const detour=this.detour,p=detour.points[0],d=Math.hypot(p.x-x,p.z-z),f=Math.min(1,speed*this.speedFactor*dt/Math.max(.001,d));
   const nx=x+(p.x-x)*f,nz=z+(p.z-z)*f;
   if(!free(nx,nz)||detourClear&&!detourClear(nx,nz)){
    // Dynamic blocker moved. Keep the helper's current safe position and
    // retry a new route, never snap back through a vehicle.
    this.detour=null;this.blockedTime=3;this.sync(false);return false;
   }
   this.offPath={x:nx,z:nz,yaw:Math.atan2(x-p.x,z-p.z)};this.face=1;this.stride+=dt*11;this.sync(true);
   if(f===1){detour.points.shift();if(!detour.points.length){this.progress=detour.end;this.detour=null;this.offPath=null;this.blockedTime=0;this.face=dir;this.sync(true);}}
   return true;
  }
  const factor=this.progress<yardProgress||(dir<0&&this.progress===yardProgress)?yardScale:1;
  const next=Math.max(0,Math.min(HELPER_PATH_LENGTH,this.progress+dir*speed*this.speedFactor*dt*factor));
  const p=this.pathPoint(next);this.face=dir;
  if(this.offPath||!free(p.x,p.z)){
   this.blockedTime+=dt;
   if(this.blockedTime>=3){
    this.blockedTime=2.2;
    const safe=(a:number,b:number)=>free(a,b)&&(!detourClear||detourClear(a,b));
    this.detour=this.findDetour(dir,safe);
   }
   this.sync(false);return false;
  }
  this.blockedTime=0;this.progress=next;this.stride+=dt*11;this.sync(true);return true;
 }
 // Small local search around a parked vehicle or waiting AMR. The saved
 // progress stays in its original canonical coordinate system.
 private findDetour(dir:1|-1,safe:(x:number,z:number)=>boolean){
  const origin={x:this.root.position.x,z:this.root.position.z},step=.36,radius=21;
  const goals:{x:number,z:number,end:number}[]=[];
  for(let d=1;d<=7;d+=.4){
   const end=Math.max(0,Math.min(HELPER_PATH_LENGTH,this.progress+dir*d));
   if(end===this.progress)continue;
   const p=this.pathPoint(end);if(safe(p.x,p.z))goals.push({...p,end});
  }
  if(!goals.length)return null;
  const edge=(a:{x:number,z:number},b:{x:number,z:number})=>{
   const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.15);
   for(let i=1;i<=n;i++)if(!safe(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
   return true;
  };
  type Node={x:number,z:number,u:number,v:number,parent:Node|null};
  const queue:Node[]=[{...origin,u:0,v:0,parent:null}],seen=new Set(['0,0']);
  for(let i=0;i<queue.length;i++){
   const node=queue[i];
   const goal=goals.find(g=>Math.hypot(g.x-node.x,g.z-node.z)<.52&&edge(node,g));
   if(goal){const points=[{x:goal.x,z:goal.z}];for(let n:Node|null=node;n?.parent;n=n.parent)points.unshift({x:n.x,z:n.z});
    return {points,end:goal.end,dir};}
   for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const u=node.u+du,v=node.v+dv,key=u+','+v;
    if(Math.abs(u)>radius||Math.abs(v)>radius||seen.has(key))continue;
    const x=origin.x+u*step,z=origin.z+v*step;
    if(!edge(node,{x,z}))continue;
    seen.add(key);queue.push({x,z,u,v,parent:node});
   }
  }
  return null;
 }
 private pathPoint(progress:number){
  let left=progress,index=0;
  while(index<edges.length-1&&left>edges[index])left-=edges[index++];
  const a=path[index],b=path[index+1],t=left/edges[index],dx=b[0]-a[0],dz=b[1]-a[1];
  return {x:a[0]+dx*t,z:a[1]+dz*t,yaw:Math.atan2(-dx,-dz)};
 }
 private sync(moving:boolean){
  const p=this.offPath??this.pathPoint(this.progress);
  this.root.position.set(p.x,0,p.z);
  this.root.rotation.y=p.yaw+(this.face<0?Math.PI:0);
  // Opposite footfalls with articulated knees. Plant the boot on the
  // ground during the stance phase rather than swinging through the floor.
  this.torso.position.y=moving?.025*Math.sin(this.stride*2):0;
  for(let i=0;i<2;i++){
   const phase=this.stride+i*Math.PI;
   const z=moving?.21*Math.sin(phase):0,lift=moving?.14*Math.max(0,Math.cos(phase)):0;
   const down=.90-(.12+lift),limb=.414;
   const distance=Math.min(limb*2-.0001,Math.hypot(z,down));
   const hipAngle=Math.atan2(-z,down)+Math.acos(T.MathUtils.clamp(distance/(2*limb),-1,1));
   const kneeAngle=-2*Math.acos(T.MathUtils.clamp(distance/(2*limb),-1,1));
   const {hip,knee,boot}=this.legs[i];hip.rotation.x=hipAngle;knee.rotation.x=kneeAngle;boot.rotation.x=-hipAngle-kneeAngle;
   const {shoulder,elbow}=this.arms[i];
   shoulder.rotation.x=this.cargo?.83:moving?-.27*Math.sin(phase):0;
   elbow.rotation.x=this.cargo?.59:moving?.13+.10*Math.max(0,Math.sin(phase)):.10;
  }
  if(this.cargo){
   this.root.updateMatrixWorld(true);
   for(const [i,item] of this.load.entries()){
    item.mesh.position.copy(this.root.localToWorld(new T.Vector3(this.load.length===1?0:(i===0?-.23:.23),1.12,-.54)));
    item.mesh.rotation.set(0,this.root.rotation.y,0);
   }
  }
 }
}
