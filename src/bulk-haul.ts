import {MobileCrane} from './mobile-crane';
import * as T from 'three';
import {factoryModel} from './factory-art';
import {hydraulicCylinder} from './round-motion';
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
export class ClawStation<S> extends MobileCrane<S>{
 readonly park:T.Vector3;
 private jaws:{pivot:T.Group,knuckle:T.Group,side:number}[]=[];
 private aperture=1;
 closed=false;
 constructor(parent:T.Object3D,box:Shape,spec:typeof BULK_LOAD){
  super(parent,box,spec.homeX-3.2,spec.homeZ,3.2,true);
  this.park=new T.Vector3(spec.parkX,0,spec.parkZ);
  factoryModel(this.head,'crane-lift',0,-.10,0,.62,.24,.62,0,0x596450);
  const steel=0x344a54,paint=0xc6a95b;
  for(const side of [-1,1]){
   const pivot=new T.Group();pivot.position.set(side*.31,-.09,0);this.head.add(pivot);pivot.name='Kralle · Drehgelenk';
   const pin=hydraulicCylinder(pivot,0,0,0,.17,.50,steel);pin.rotation.x=Math.PI/2;
   const knuckle=new T.Group();knuckle.position.y=-.31;pivot.add(knuckle);knuckle.name='Kralle · Fingergelenk';
   for(const z of [-.17,.17]){
    box(pivot,0,-.145,z,.105,.34,.13,paint);
    box(knuckle,-side*.065,-.10,z,.12,.23,.13,paint).rotation.z=-side*.48;
    box(knuckle,-side*.12,-.19,z,.12,.075,.13,steel);
   }
   const link=hydraulicCylinder(knuckle,0,0,0,.126,.48,steel);link.rotation.x=Math.PI/2;
   this.jaws.push({pivot,knuckle,side});
  }
  for(const z of [this.park.z-.96,this.park.z+.96])box(this.root,this.park.x,.029,z,3.15,.025,.080,0xe4c477);
  this.sync();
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
  const goal=this.closed?0:1;
  this.aperture+=T.MathUtils.clamp(goal-this.aperture,-dt*3.4,dt*3.4);
  this.poseJaws();
 }
}
