import {MobileCrane} from './mobile-crane';
import * as T from 'three';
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
 private jaws:T.Mesh[]=[];
 closed=false;
 constructor(parent:T.Object3D,box:Shape,spec:typeof BULK_LOAD){
  super(parent,box,spec.homeX-3.2,spec.homeZ,3.2,true);
  this.park=new T.Vector3(spec.parkX,0,spec.parkZ);
  box(this.head,0,0,0,.61,.18,.61,0x596450);
  for(const side of [-1,1])this.jaws.push(box(this.head,side*.38,-.30,0,.11,.65,.45,0xc6a95b));
  for(const z of [this.park.z-.96,this.park.z+.96])box(this.root,this.park.x,.029,z,3.15,.025,.080,0xe4c477);
  this.sync();
 }
 sync(){
  this.updateRig();
  for(const [i,jaw] of this.jaws.entries()){
   const side=i===0?-1:1;jaw.position.x=side*(this.closed?.38:.47);jaw.rotation.z=side*(this.closed?-.13:.43);
  }
 }
}
