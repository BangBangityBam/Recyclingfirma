// Common steering convention: positive input is right in the driver's view.
// Models face local -Z, so right decreases Three.js yaw. Reverse naturally
// changes the sign, while steering smoothly returns to centre after release.
export const kmh=(value:number)=>value/3.6;
export const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
export const input=(v:number)=>Number.isFinite(v)?clamp(v,-1,1):0;
export function smoothSteering(previous:number,target:number,dt:number){
 return previous+(input(target)-previous)*(1-Math.exp(-dt*(Math.abs(target)<.01?9:7)));
}
export function turnDelta(steering:number,speed:number,wheelbase:number,dt:number){
 const v=Math.abs(speed);
 // Near parking speed retain manoeuvrability; on the road the allowed yaw
 // rate falls with speed to bound lateral acceleration and prevent snaps.
 const rate=Math.min(v/wheelbase,1.15,9/Math.max(v,1));
 return -steering*Math.sign(speed)*rate*dt;
}
export function driveSpeed(speed:number,target:number,dt:number,acceleration:number,coast:number,brake:number){
 const opposing=target*speed<0,slowing=Math.abs(target)<Math.abs(speed);
 const rate=opposing?brake:slowing?coast:acceleration;
 // Brake to a full stop before changing direction, even on a long tick.
 if(opposing)return Math.sign(speed)*Math.max(0,Math.abs(speed)-rate*dt);
 const next=speed+clamp(target-speed,-rate*dt,rate*dt);
 return Math.abs(next)<.015?0:next;
}
