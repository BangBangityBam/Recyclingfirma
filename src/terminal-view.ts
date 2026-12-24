import * as T from 'three';
type Shot={position:T.Vector3;rotation:T.Quaternion};
const shot=(c:T.PerspectiveCamera):Shot=>({position:c.position.clone(),rotation:c.quaternion.clone()});
const ease=(n:number)=>T.MathUtils.smoothstep(n,0,1);

// The terminal owns a render camera only. Never mutate the player's
// position, yaw, hitbox, vehicle control state, or save location.
export class TerminalView{
 readonly camera=new T.PerspectiveCamera(62,1,.09,150);
 phase:'idle'|'in'|'focused'|'out'|'cut-in'|'cut-hold'|'cut-out'='idle';
 private elapsed=0;
 private from:Shot=shot(this.camera);private terminal:Shot=shot(this.camera);private cut:Shot=shot(this.camera);
 private effect:((progress:number)=>void)|undefined;
 private pathClear:((from:T.Vector3,to:T.Vector3)=>boolean)|undefined;
 get active(){return this.phase!=='idle';}
 get moving(){return this.active&&this.phase!=='focused';}
 get panelOpacity(){return this.phase==='focused'?1:this.phase==='in'?ease((this.elapsed-.16)/.24):0;}
 focus(player:T.PerspectiveCamera,face:T.Object3D,clear:(target:T.Vector3,desired:T.Vector3)=>T.Vector3,pathClear?:(from:T.Vector3,to:T.Vector3)=>boolean){
  this.finishEffect();this.from=shot(this.active?this.camera:player);this.elapsed=0;this.pathClear=pathClear;
  const center=face.getWorldPosition(new T.Vector3()),normal=new T.Vector3(0,0,1).applyQuaternion(face.getWorldQuaternion(new T.Quaternion()));
  const scale=face.getWorldScale(new T.Vector3()),tan=Math.tan(player.fov*Math.PI/360),distance=Math.max(.48,scale.y/(2*tan*.80),scale.x/(2*tan*Math.max(.4,player.aspect)*.88));
  const desired=center.clone().addScaledVector(normal,distance),position=clear(player.position,desired);
  const target=new T.PerspectiveCamera();target.position.copy(position);target.lookAt(center);this.terminal=shot(target);
  this.camera.position.copy(this.from.position);this.camera.quaternion.copy(this.from.rotation);this.phase='in';
 }
 returnToPlayer(){
  if(!this.active)return;this.finishEffect();
  // A remote cutaway is an editorial shot, not a flying player. On Escape,
  // return to the same screen before the normal short zoom back to the player.
  if(this.phase.startsWith('cut')&&!this.canBlend(shot(this.camera),this.terminal))this.blend(shot(this.camera),this.terminal,1);
  this.from=shot(this.camera);this.phase='out';this.elapsed=0;
 }
 private canBlend(a:Shot,b:Shot){return a.position.distanceTo(b.position)<=28&&(this.pathClear?.(a.position,b.position)??true);}
 upgrade(target:T.Vector3,effect:(progress:number)=>void,view?:{offset:T.Vector3;clear?:(target:T.Vector3,desired:T.Vector3)=>T.Vector3}){
  if(!this.active){effect(1);return;}
  this.finishEffect();this.from=shot(this.camera);
  const c=new T.PerspectiveCamera(),desired=target.clone().add(view?.offset??new T.Vector3(5,2.7,6));c.position.copy(view?.clear?.(target,desired)??desired);c.lookAt(target);this.cut=shot(c);this.effect=effect;effect(0);
  this.elapsed=0;if(!this.canBlend(this.from,this.cut)){this.camera.position.copy(this.cut.position);this.camera.quaternion.copy(this.cut.rotation);this.phase='cut-hold';}else this.phase='cut-in';
 }
 cancel(){this.finishEffect();this.phase='idle';this.elapsed=0;}
 private finishEffect(){this.effect?.(1);this.effect=undefined;}
 private blend(a:Shot,b:Shot,t:number){this.camera.position.copy(a.position).lerp(b.position,ease(t));this.camera.quaternion.copy(a.rotation).slerp(b.rotation,ease(t));}
 tick(seconds:number,player:T.PerspectiveCamera){
  if(!this.active)return;
  this.camera.aspect=player.aspect;this.camera.fov=player.fov;this.camera.updateProjectionMatrix();
  this.elapsed+=Math.min(1,Math.max(0,seconds));
  if(this.phase==='in'){this.blend(this.from,this.terminal,this.elapsed/.40);if(this.elapsed>=.40){this.phase='focused';this.elapsed=0;}}
  else if(this.phase==='out'){const destination=shot(player);if(!this.canBlend(this.from,destination)){this.blend(this.from,destination,1);this.cancel();}else{this.blend(this.from,destination,this.elapsed/.38);if(this.elapsed>=.38)this.cancel();}}
  else if(this.phase==='cut-in'){this.blend(this.from,this.cut,this.elapsed/.38);if(this.elapsed>=.38){this.phase='cut-hold';this.elapsed=0;}}
  else if(this.phase==='cut-hold'){this.effect?.(ease(this.elapsed/.64));if(this.elapsed>=.92){this.finishEffect();this.from=shot(this.camera);this.elapsed=0;if(!this.canBlend(this.from,this.terminal)){this.blend(this.from,this.terminal,1);this.phase='focused';}else this.phase='cut-out';}}
  else if(this.phase==='cut-out'){this.blend(this.from,this.terminal,this.elapsed/.38);if(this.elapsed>=.38){this.phase='focused';this.elapsed=0;}}
 }
}
