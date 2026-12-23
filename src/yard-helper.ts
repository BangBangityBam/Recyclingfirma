import * as T from 'three';
import {BELT_IN} from './sorter';
import {GATE_X,GATE_Z} from './yard';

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
 private readonly limbs:T.Group[]=[];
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
  const coat=0xe0a143,navy=0x263c53,skin=0xb77e5b;
  box(this.root,0,1.23,0,.44,.55,.26,coat);
  box(this.root,0,1.13,0,.448,.085,.27,0xf4e5a4);
  box(this.root,0,1.67,0,.24,.26,.24,skin);
  box(this.root,0,1.83,0,.30,.13,.30,0xe6be62);
  box(this.root,0,1.77,-.024,.35,.045,.37,0xe6be62);
  for(const side of [-1,1]){
   const leg=new T.Group();leg.position.set(side*.13,.92,0);this.root.add(leg);this.limbs.push(leg);
   box(leg,0,-.42,0,.17,.82,.22,navy);box(leg,0,-.83,-.05,.20,.12,.34,0x263039);
   const arm=new T.Group();arm.position.set(side*.27,1.4,0);this.root.add(arm);this.limbs.push(arm);
   box(arm,0,-.26,0,.13,.50,.14,coat);box(arm,0,-.52,0,.13,.12,.13,skin);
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
  this.progress=next;this.stride+=dt*8;this.sync(true);return true;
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
  for(let i=0;i<4;i++){
   const swing=moving?Math.sin(this.stride+i*.5)*.41*(i<2?1:-1):0;
   this.limbs[i].rotation.x=i%2&&this.cargo?Math.PI*.36:swing;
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
