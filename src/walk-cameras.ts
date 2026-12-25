import * as T from 'three';
export type WalkMode='first'|'chase'|'orbit';
export const WALK_CAMERA_LABEL:Record<WalkMode,string>={first:'Ich-Perspektive',chase:'Von hinten',orbit:'Orbit'};
type Clear=(at:T.Vector3,eye:T.Vector3)=>T.Vector3;
export class WalkCameras{
 readonly camera=new T.PerspectiveCamera(65,1,.07,100);
 mode:WalkMode='first';
 private azimuth=0;
 private elevation=.32;
 private distance=3.1;
 constructor(){this.camera.userData.walkExternal=true;}
 reset(){this.mode='first';this.azimuth=0;this.elevation=.32;this.distance=3.1;}
 cycle(){
  this.mode=this.mode==='first'?'chase':this.mode==='chase'?'orbit':'first';
  if(this.mode==='orbit'){this.azimuth=0;this.elevation=.32;this.distance=3.1;}
  return this.mode;
 }
 look(dx:number,dy:number,sensitivity:number){
  if(this.mode!=='orbit')return;
  this.azimuth=T.MathUtils.euclideanModulo(this.azimuth-dx*sensitivity+Math.PI,Math.PI*2)-Math.PI;
  // Allow inspection of the head, hands and both sides of the tool.
  this.elevation=T.MathUtils.clamp(this.elevation+dy*sensitivity,-.12,1.35);
 }
 zoom(delta:number){if(this.mode==='orbit')this.distance=T.MathUtils.clamp(this.distance+delta*.003,1.48,5.7);}
 update(pos:T.Vector3,heading:number,aim:T.PerspectiveCamera,clear:Clear){
  const target=pos.clone().add(new T.Vector3(0,1.18,0));
  const orbit=this.mode==='orbit';
  const at=orbit?target:aim.position;
  const tilt=orbit?this.elevation:.28,distance=orbit?this.distance:3.15;
  const angle=heading+(orbit?this.azimuth:0);
  const candidate=(a:number,t:number)=>{
   const horizontal=distance*Math.cos(t);
   // A chase shoulder offset keeps the player and the real aiming ray in
   // the same frame rather than hiding the interaction behind the head.
   const d=new T.Vector3(Math.sin(a)*horizontal,Math.sin(t)*distance,Math.cos(a)*horizontal);
   if(!orbit)d.add(new T.Vector3(.68,0,0).applyAxisAngle(new T.Vector3(0,1,0),heading));
   const eye=at.clone().add(d);eye.y=Math.max(pos.y+.16,eye.y);
   return clear(at,eye);
  };
  let eye=candidate(angle,tilt);
  if(eye.distanceTo(at)<.85){
   // Retain the requested side where feasible; near a machine/wall, look
   // from higher or rotate to a nearby unobstructed side of the worker.
   for(const [offset,t] of [[0,1.10],[.74,tilt],[-.74,tilt],[1.48,tilt],[-1.48,tilt],[Math.PI,tilt],[0,1.42]]){
    const next=candidate(angle+offset,t);
    if(next.distanceToSquared(at)>eye.distanceToSquared(at))eye=next;
    if(eye.distanceTo(at)>=.85)break;
   }
  }
  const cam=this.camera;
  cam.position.copy(eye);
  cam.lookAt(orbit?target:aim.position.clone().addScaledVector(aim.getWorldDirection(new T.Vector3()),2.35));
  if(cam.aspect!==aim.aspect){cam.aspect=aim.aspect;cam.updateProjectionMatrix();}
  cam.updateMatrixWorld(true);
  return cam;
 }
}
