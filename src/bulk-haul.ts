import {MobileCrane} from './mobile-crane';
import * as T from 'three';
import {factoryModel} from './factory-art';
import {hydraulicCylinder} from './round-motion';
import {meshHitbox,type HitBox} from './claw-hitboxes';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export const SOFA_KIND=11;
export const SOFA_ORDER={x:57.2,z:11.71};
export const SOFA_SOURCE={x:58.85,z:10.92};
export const BULK_RECEIVING={x:39.65,z:9.44};
export const BULK_GOODS=[
 {kind:SOFA_KIND,name:'Sofa',fee:58,volume:22},
 {kind:12,name:'Sessel',fee:44,volume:16},
 {kind:13,name:'Schrank',fee:76,volume:28}
] as const;
export const bulkGood=(kind:number)=>BULK_GOODS.find(g=>g.kind===kind);
export const isBulky=(kind:number)=>!!bulkGood(kind);
export const bulkLabel=(kind:number)=>bulkGood(kind)?.name??'Sperrgut';
export const bulkBit=(kind:number)=>kind>=11&&kind<=13?1<<(kind-11):0;
export const BULK_LOAD={homeX:SOFA_SOURCE.x,homeZ:SOFA_SOURCE.z,parkX:61.1,parkZ:7.85};
export const BULK_UNLOAD={homeX:36.4,homeZ:6.85,parkX:35.46,parkZ:6.85};
export type ClawPhase='idle'|'descending'|'closing'|'holding'|'returning';
export class ClawStation<S> extends MobileCrane<S>{
 readonly park:T.Vector3;
 private jaws:{pivot:T.Group,knuckle:T.Group,side:number}[]=[];
 private aperture=1;
 private contactMeshes:T.Mesh[]=[];
 private hitMeshes:T.Mesh[]=[];
 closeTest:(()=>('target'|'blocked'|null))|null=null;
 closureStopped=false;closureObstacle=false;closingAge=0;
 get jawsSettled(){return this.aperture<=.001||this.closureStopped;}
 hitBoxes(movingOnly=false):HitBox[]{this.head.updateWorldMatrix(true,true);return (movingOnly?this.hitMeshes.slice(1):this.hitMeshes).map(m=>meshHitbox(m));}
 readonly openSamples:T.Vector3[]=[];
 groundDepth=0;
 phase:ClawPhase='idle';
 closed=false;
 contactTarget:S|null=null;contactHeight=0;
 private gripOffset=new T.Vector3();private gripRotation=new T.Quaternion();
 rememberGrip(offset:T.Vector3,rotation:T.Quaternion){
  const inverse=this.head.quaternion.clone().invert();this.gripOffset.copy(offset).applyQuaternion(inverse);this.gripRotation.copy(inverse).multiply(rotation);
 }
 heldTransform(){return {position:this.head.position.clone().add(this.gripOffset.clone().applyQuaternion(this.head.quaternion)),rotation:this.head.quaternion.clone().multiply(this.gripRotation)};}
 get jawFraction(){return this.aperture;}
 get engaged(){return this.phase!=='idle';}
 beginGrab(){
  this.phase='descending';this.closureStopped=this.closureObstacle=false;this.closed=false;this.grabbing=true;this.low=false;this.contactTarget=null;
 }
 touch(target:S|null,height:number){
  if(this.phase!=='descending')return;
  this.phase='closing';this.closingAge=0;this.closed=true;this.contactTarget=target;this.contactHeight=height;this.speed=0;
 }
 hold(){this.phase='holding';this.grabbing=false;this.contactTarget=null;}
 returnEmpty(){this.phase='returning';this.grabbing=false;this.contactTarget=null;}
 resetGrip(){
  this.phase='idle';this.closureStopped=this.closureObstacle=false;this.closed=false;this.grabbing=false;this.contactTarget=null;this.low=false;
 }
 constructor(parent:T.Object3D,box:Shape,spec:typeof BULK_LOAD,legacyPaint=true){
  super(parent,box,spec.homeX-3.2,spec.homeZ,3.2,true);
  this.park=new T.Vector3(spec.parkX,0,spec.parkZ);
  const lift=factoryModel(this.head,'crane-lift',0,-.10,0,.62,.24,.62,0,0x596450);this.contactMeshes.push(lift);this.hitMeshes.push(lift);
  const steel=0x344a54,paint=0xc6a95b;
  for(const side of [-1,1]){
   const pivot=new T.Group();pivot.position.set(side*.31,-.09,0);this.head.add(pivot);pivot.name='Kralle · Drehgelenk';
   const pin=hydraulicCylinder(pivot,0,0,0,.17,.50,steel);pin.rotation.x=Math.PI/2;
   const knuckle=new T.Group();knuckle.position.y=-.31;pivot.add(knuckle);knuckle.name='Kralle · Fingergelenk';
   for(const z of [-.17,.17]){
    this.hitMeshes.push(box(pivot,0,-.145,z,.105,.34,.13,paint));
    const finger=box(knuckle,-side*.065,-.10,z,.12,.23,.13,paint);finger.rotation.z=-side*.48;this.hitMeshes.push(finger);
    const tip=box(knuckle,-side*.12,-.19,z,.12,.075,.13,steel);this.contactMeshes.push(tip);this.hitMeshes.push(tip);
   }
   const link=hydraulicCylinder(knuckle,0,0,0,.126,.48,steel);link.rotation.x=Math.PI/2;
   this.jaws.push({pivot,knuckle,side});
  }
  if(legacyPaint)for(const z of [this.park.z-.96,this.park.z+.96])box(this.root,this.park.x,.029,z,3.15,.025,.080,0xe4c477);
  this.sync();
  // Measure the actual modeled steel fingertips and central lift body.
  // Lowest vertices in head-local space become vertical contact probes.
  // Maximum travel across the closing arc keeps the fingers above terrain.
  this.openSamples.push(...this.lowestPoints());
  for(let i=0;i<=10;i++){
   this.aperture=i/10;this.poseJaws();
   this.groundDepth=Math.max(this.groundDepth,...this.lowestPoints().map(p=>-p.y));
  }
  this.aperture=1;this.sync();
 }
 private lowestPoints(){
  this.head.updateWorldMatrix(true,true);
  const inv=this.head.matrixWorld.clone().invert(),points:T.Vector3[]=[];
  for(const mesh of this.contactMeshes){
   const geometry=mesh.geometry.getAttribute('position'),m=inv.clone().multiply(mesh.matrixWorld);
   const vertices=Array.from({length:geometry.count},(_,i)=>new T.Vector3().fromBufferAttribute(geometry,i).applyMatrix4(m));
   const y=Math.min(...vertices.map(p=>p.y));
   const lowest=vertices.filter(p=>p.y-y<.014);
   // Include the centre of each actual low edge/contact surface as well.
   points.push(...lowest);
   if(lowest.length>1)points.push(lowest.reduce((v,p)=>v.add(p),new T.Vector3()).multiplyScalar(1/lowest.length));
  }
  // Indexed kit geometry repeats vertices across faces. Cast each actual
  // contact point once, rather than repeating rays at the same location.
  const seen=new Set<string>();
  return points.filter(p=>{const key=[p.x,p.y,p.z].map(n=>Math.round(n*500)).join(',');if(seen.has(key))return false;seen.add(key);return true;});
 }
 sync(immediate=false){
  if(immediate)this.aperture=this.closed?0:1;
  this.poseJaws();this.updateRig();
 }
 private poseJaws(){
  const eased=this.aperture*this.aperture*(3-2*this.aperture);
  for(const {pivot,knuckle,side} of this.jaws){
   pivot.rotation.z=side*(.10+.65*eased);
   knuckle.rotation.z=-side*(.34+.15*(1-eased));
  }
 }
 protected animateTool(dt:number){
  // A load holds the contact aperture: do not squeeze it down to zero
  // after ownership changes. Sweep articulated steel, not a centre point.
  if(this.phase==='holding'||(this.phase==='returning'&&this.closureStopped))return;
  const goal=this.closed?0:1,old=this.aperture;
  const wanted=old+T.MathUtils.clamp(goal-old,-dt*3.4,dt*3.4);
  if(!this.closeTest||this.closureStopped||old===wanted){
   if(!this.closureStopped)this.aperture=wanted;
   this.poseJaws();return;
  }
  const pose=(f:number)=>{this.aperture=T.MathUtils.lerp(old,wanted,f);this.poseJaws();};
  // Multiple intermediate poses prevent tunnelling through a thin surface.
  let last=0;
  for(let step=1;step<=4;step++){
   let next=step/4;pose(next);const hit=this.closeTest();
   if(!hit){last=next;continue;}
   if(this.phase==='closing'){this.closureStopped=true;this.closureObstacle=hit==='blocked';}
   // Bisection finds the last non-intersecting real jaw pose.
   for(let i=0;i<6;i++){
    const mid=(last+next)/2;pose(mid);
    if(this.closeTest())next=mid;else last=mid;
   }
   pose(last);return;
  }
 }
}
