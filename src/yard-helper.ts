import * as T from 'three';
import {BELT_IN} from './sorter';
import {GATE_X,GATE_Z} from './yard';
import {hydraulicCylinder} from './round-motion';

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
 readonly load:S[]=[];
 get cargo(){return this.load[0]??null;}
 state:HelperState='paused';
 private stride=0;
 private face=0;
 private pickWait=.55;
 private phase:'walking'|'handoff'='walking';
 constructor(scene:T.Scene,box:Shape){
  scene.add(this.root);this.root.visible=false;
  const coat=0xe0a143,navy=0x263c53,skin=0xb77e5b,reflective=0xf4e5a4;
  this.root.add(this.torso);this.torso.name='Hofhelfer · Workwear';
  box(this.torso,0,1.23,0,.44,.55,.26,coat);
  box(this.torso,0,1.13,0,.448,.085,.27,reflective);
  for(const side of [-1,1]){
   box(this.torso,side*.13,1.32,-.134,.075,.27,.023,reflective);
   box(this.torso,side*.14,1.19,-.149,.125,.11,.031,0x9b7b49);
   box(this.torso,side*.14,1.255,-.168,.125,.034,.026,0x594d3c);
  }
  box(this.torso,0,1.49,0,.24,.115,.19,navy);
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
   box(boot,0,-.052,-.065,.20,.104,.34,0x263039);
   box(boot,0,-.110,-.065,.208,.020,.35,0x1d2630);
   // Toe cap is inset from the shoe sides, not a coplanar second shell.
   box(boot,0,-.018,-.182,.188,.08,.10,0x45545b);
   this.legs.push({hip,knee,boot});
   const shoulder=new T.Group();shoulder.position.set(side*.27,1.40,0);this.torso.add(shoulder);
   box(shoulder,0,-.125,0,.145,.27,.15,coat);
   const elbow=new T.Group();elbow.position.y=-.255;shoulder.add(elbow);
   // Do not put the glove's side exactly on the sleeve's side plane.
   // The narrow wrist joins a distinct cuff so the hand never z-fights
   // with the orange sleeve during its articulated walk.
   box(elbow,0,-.105,0,.135,.210,.14,coat).name='Hofhelfer · Ärmel';
   box(elbow,0,-.205,0,.144,.034,.149,navy).name='Hofhelfer · Bündchen';
   box(elbow,0,-.253,-.008,.118,.116,.124,0x343f45).name='Hofhelfer · Handschuh';
   this.arms.push({shoulder,elbow});
  }
  this.sync(false);
 }
 restoreProgress(value:number){this.progress=Math.max(0,Math.min(HELPER_PATH_LENGTH,value));this.sync(false);}
 restoreCargo(item:S){this.load.push(item);this.phase='walking';this.sync(false);}
 update(dt:number,active:boolean,pick:()=>S[],deliver:(item:S)=>boolean,player?:T.Vector3,clear?:(x:number,z:number)=>boolean){
  // Older saves can already have a truck parked on the route. Recover once
  // to the nearest unobstructed point, keeping cargo and route progress.
  if(clear&&!clear(this.root.position.x,this.root.position.z)){
   const start=this.progress;
   for(let d=.2;d<=6.01;d+=.2)for(const sign of [-1,1]){
    const candidate=Math.max(0,Math.min(HELPER_PATH_LENGTH,start+sign*d));
    const p=this.pathPoint(candidate);
    if(clear(p.x,p.z)){this.progress=candidate;this.state='obstructed';this.sync(false);return;}
   }
   this.state='obstructed';this.sync(false);return;
  }
  if(!active){this.state='paused';this.sync(false);return;}
  if(this.cargo){
   if(this.progress<HELPER_PATH_LENGTH){
    this.state=this.walk(dt,1,2.25,player,clear)?'carrying':'obstructed';return;
   }
   this.state='blocked';this.sync(false);
   if(this.phase==='walking'){this.phase='handoff';this.pickWait=.30;}
   this.pickWait-=dt;
   if(this.pickWait<=0){
    // A blocked destination for one material must not hold up the other.
    const index=this.load.findIndex(deliver);
    if(index>=0)this.load.splice(index,1);
    if(!this.load.length){this.phase='walking';this.state='returning';}
    else this.pickWait=.25;
   }
   return;
  }
  if(this.progress>0){this.state=this.walk(dt,-1,2.55,player,clear)?'returning':'obstructed';this.pickWait=.40;return;}
  this.state='waiting';this.sync(false);
  this.pickWait-=dt;
  if(this.pickWait>0)return;
  this.progress=0;
  this.load.push(...pick());this.pickWait=this.cargo?.25:.60;
  if(this.cargo){this.phase='walking';this.state='carrying';this.sync(false);}
 }
 private walk(dt:number,dir:1|-1,speed:number,player?:T.Vector3,clear?:(x:number,z:number)=>boolean){
  const x=this.root.position.x,z=this.root.position.z;
    // Convert the physical walking speed to canonical save progress along
  // the longer outside detour (no sudden increase in walking speed).
  const factor=this.progress<yardProgress||(dir<0&&this.progress===yardProgress)?yardScale:1;
  const next=Math.max(0,Math.min(HELPER_PATH_LENGTH,this.progress+dir*speed*dt*factor));
  const p=this.pathPoint(next);
  this.face=dir;
  if((clear&&!clear(p.x,p.z))||(player&&Math.hypot(player.x-p.x,player.z-p.z)<.8&&
      Math.hypot(player.x-p.x,player.z-p.z)<Math.hypot(player.x-x,player.z-z))){
   this.sync(false);return false;
  }
  this.progress=next;this.stride+=dt*11;this.sync(true);return true;
 }
 private pathPoint(progress:number){
  let left=progress,index=0;
  while(index<edges.length-1&&left>edges[index])left-=edges[index++];
  const a=path[index],b=path[index+1],t=left/edges[index],dx=b[0]-a[0],dz=b[1]-a[1];
  return {x:a[0]+dx*t,z:a[1]+dz*t,yaw:Math.atan2(-dx,-dz)};
 }
 private sync(moving:boolean){
  const p=this.pathPoint(this.progress);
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
