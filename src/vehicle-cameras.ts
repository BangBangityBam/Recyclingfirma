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
  const distance=(rig?7.4+reach*.40:Math.max(5.6,(p.vehicleLength??0)*1.05))+(this.mode==='orbit'?this.zoomOffset:0);
  const candidate=(angle:number,tilt:number)=>{
   const horizontal=distance*Math.cos(tilt);
   const desired=target.clone().add(new T.Vector3(Math.sin(angle)*horizontal,Math.sin(tilt)*distance,Math.cos(angle)*horizontal));
   return collide(target,desired);
  };
  let eye=candidate(heading,elevation);
  // Wall clipping alone can place an exterior camera INSIDE the cab or bed.
  // If that happens, retain the requested angle whenever possible but try a
  // raised view and nearby side angles before accepting a clipped close shot.
  const clearance=rig?3.2:2.1;
  if(eye.distanceTo(target)<clearance){
   for(const [offset,tilt] of [[0,1.18],[.72,elevation],[-.72,elevation],[1.48,elevation],[-1.48,elevation],[Math.PI,elevation],[0,1.48]]){
    const next=candidate(heading+offset,tilt);
    if(next.distanceToSquared(target)>eye.distanceToSquared(target))eye=next;
    if(eye.distanceTo(target)>=clearance)break;
   }
  }
  const cam=this.camera;
  cam.position.copy(eye);cam.lookAt(target);cam.updateMatrixWorld(true);
  if(cam.aspect!==aspect){cam.aspect=aspect;cam.updateProjectionMatrix();}
  return cam;
 }
}
