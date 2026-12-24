import {MobileCrane} from './mobile-crane';
import * as T from 'three';
import {factoryModel} from './factory-art';


export const STEEL_BAY={x:65.9,z:6.85,minX:64.4,maxX:67.4,minZ:5.25,maxZ:8.45};
export const RESIDUE_BAY={x:69.5,z:9.7};
export const CAR_BAY={x:68.15,z:6.72};
export const CAR_PANEL={x:70.16,z:8.54};
export const CAR_ARRIVAL={x:54.0,z:8.7};
export const isWreck=(kind:number)=>kind>=8&&kind<=10;
export const isFerrous=(kind:number)=>kind===0||kind===2||kind===3||kind===4||isWreck(kind);
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export class IndustrialCrane<S> extends MobileCrane<S>{
 working=false;powered=false;
 private lamp:T.Mesh;
 constructor(area:T.Object3D,box:Shape,at={x:51.75,z:5.52}){
  // Keep the southbound loading lane open while the head stays over the steel.
  super(area,box,at.x,at.z,Math.hypot(3.55,1.33),false);
  this.slew=-Math.atan2(1.33,3.55);
  // One magnet shell only: the old game added a second coincident model.
  factoryModel(this.head,'crane-magnet',0,-.19,0,.78,.35,.78,0,0x466c7e);
  this.lamp=box(this.head,0,.135,0,.27,.08,.27,0x88dda6);this.sync();
 }
 sync(){this.lamp.visible=this.powered;this.updateRig();}
}
