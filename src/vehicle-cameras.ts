import * as T from 'three';
export type CameraMode='cab'|'chase'|'orbit';
export const CAMERA_LABEL:Record<CameraMode,string>={cab:'Kabine',chase:'Außen',orbit:'Orbit'};
type Pose={position:T.Vector3,heading:number,reach?:number,head?:T.Vector3};
export class VehicleCameras{
 readonly camera=new T.PerspectiveCamera(65,1,.07,100);
 mode:CameraMode='cab';
 private azimuth=0;
 private elevation=.43;
 private zoomOffset=0;
 reset(){this.mode='cab';this.azimuth=0;this.elevation=.43;this.zoomOffset=0;}
 cycle(){
  this.mode=this.mode==='cab'?'chase':this.mode==='chase'?'orbit':'cab';
  if(this.mode==='orbit'){this.azimuth=0;this.elevation=.43;this.zoomOffset=0;}
  return this.mode;
 }
 look(dx:number,dy:number,sensitivity:number){
  if(this.mode!=='orbit')return;
  this.azimuth=T.MathUtils.euclideanModulo(this.azimuth-dx*sensitivity+Math.PI,2*Math.PI)-Math.PI;
  this.elevation=T.MathUtils.clamp(this.elevation+dy*sensitivity,.12,1.35);
 }
 zoom(delta:number){if(this.mode==='orbit')this.zoomOffset=T.MathUtils.clamp(this.zoomOffset+delta*.006,-3,7);}
 update(p:Pose,aspect:number,collide:(target:T.Vector3,desired:T.Vector3)=>T.Vector3){
  const rig=!!p.head,reach=p.reach??0;
  const target=p.position.clone().setY(rig?1.55:1.05);
  // Include part of the boom and work area in the external crane framing.
  if(p.head){target.x=T.MathUtils.lerp(target.x,p.head.x,.27);target.z=T.MathUtils.lerp(target.z,p.head.z,.27);}
  const heading=p.heading+(this.mode==='orbit'?this.azimuth:0);
  const elevation=this.mode==='orbit'?this.elevation:rig?.51:.36;
  const distance=(rig?7.4+reach*.40:5.6)+(this.mode==='orbit'?this.zoomOffset:0);
  const horizontal=distance*Math.cos(elevation);
  const desired=target.clone().add(new T.Vector3(Math.sin(heading)*horizontal,Math.sin(elevation)*distance,Math.cos(heading)*horizontal));
  const cam=this.camera;
  cam.position.copy(collide(target,desired));cam.lookAt(target);cam.updateMatrixWorld(true);
  if(cam.aspect!==aspect){cam.aspect=aspect;cam.updateProjectionMatrix();}
  return cam;
 }
}
