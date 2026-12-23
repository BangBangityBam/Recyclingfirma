import * as T from 'three';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export type CranePose=[number,number,number,number,number];
export type Clear=(x:number,z:number,margin:number)=>boolean;

// A pivot-steered carrier with a separately slewing telescopic boom.
// The world-space hit offset stays fixed during both travel and slew.
export class MobileCrane<S>{
 readonly root=new T.Group();
 readonly carrier=new T.Group();
 readonly turret=new T.Group();
 readonly head=new T.Group();
 readonly panel=new T.Vector3();
 readonly offset=new T.Vector3();
 blocked=false;
 private readonly axis=new T.Vector3(0,0,1);
 private readonly direction=new T.Vector3();
 private boom:T.Mesh;
 private cable:T.Mesh;
 private wheels:T.Mesh[]=[];
 private marker=new T.Group();
 heading=-Math.PI/2;
 slew=0;
 reach:number;
 boomMode=false;
 low=false;
 grabbing=false;
 speed=0;
 height=2.45;
 load:S|null=null;
 constructor(area:T.Object3D,box:Shape,x:number,z:number,reach:number,readonly claw:boolean){
  area.add(this.root);this.root.add(this.carrier,this.head,this.marker);
  this.carrier.add(this.turret);this.reach=reach;
  this.panel.set(x,1.44,z);
  const paint=claw?0x21a99c:0xffa419,steel=0x243747;
  box(this.carrier,0,.62,0,1.86,.53,2.94,steel);
  box(this.carrier,0,.94,0,1.98,.19,3,paint);
  for(const side of [-1,1]){
   box(this.carrier,side*.97,.44,0,.43,.72,2.81,0x182530);
   for(const dz of [-.96,0,.96]){
    const wheel=new T.Mesh(new T.CylinderGeometry(.43,.43,.5,12).rotateZ(Math.PI/2),new T.MeshLambertMaterial({color:0x24303a}));
    wheel.position.set(side*.97,.43002,dz);this.carrier.add(wheel);this.wheels.push(wheel);
    box(wheel,side*.26,0,0,.06,.32,.32,paint);
   }
  }
  box(this.turret,0,1.22,0,1.89,.42,2.23,paint);
  box(this.turret,0,1.63,.91,1.87,.6,.66,steel);
  box(this.turret,-.46,1.64,-.35,.97,.51,1.22,steel);
  box(this.turret,-.46,2.95,-.35,1.17,.17,1.43,paint);
  for(const a of [-1,1])for(const b of [-1,1])box(this.turret,-.46+a*.5,2.36,-.35+b*.61,.07,1.14,.07,steel);
  box(this.turret,-.46,1.98,-.93,.95,.14,.19,0x344b5a);
  for(let j=0;j<4;j++)box(this.turret,-.77+j*.18,2.06,-.92,.11,.025,.08,j?0x60dec6:0xff7330);
  box(this.turret,.53,2.12,.05,.67,1.54,.8,paint);
  for(const side of [-1,1]){
   box(this.carrier,side*.79,.84,1.48,.26,.12,.05,0xfc6640);
   box(this.carrier,side*.79,.84,-1.48,.26,.12,.05,0xffedb4);
   for(let j=0;j<5;j++)box(this.turret,side*.937,1.47+j*.08,.93,.035,.037,.46,0x162839);
  }
  for(let j=0;j<7;j++)box(this.turret,(j-3)*.25,1.56,1.25,.12,.32,.055,paint).rotation.z=-.4;
  box(this.turret,.53,2.86,.05,.48,.39,.85,steel);
  box(this.turret,-.46,3.12,-.28,.16,.23,.16,0xff8a23);
  this.boom=box(this.turret,0,0,0,.4,.41,1,paint);
  this.cable=box(this.root,0,0,0,.043,1,.043,steel);
  for(let k=0;k<4;k++){
   const a=k*Math.PI/2;
   box(this.marker,Math.sin(a)*.24,0,Math.cos(a)*.24,k%2?.11:.035,.024,k%2?.035:.11,0xffed69);
  }
  this.updateRig();
 }
 get x(){return this.panel.x-Math.sin(this.heading+this.slew)*this.reach;}
 get z(){return this.panel.z-Math.cos(this.heading+this.slew)*this.reach;}
 get tip(){return this.height-(this.claw?.64:.19);}
 pose():CranePose{return [this.panel.x,this.panel.z,this.heading,this.slew,this.reach];}
 restore(p:CranePose,clear:Clear){
  if(!clear(p[0],p[1],1.3)||p[4]<2||p[4]>7.5)return;
  const angle=p[2]+p[3];
  if(!p.every(Number.isFinite)||!clear(p[0]-Math.sin(angle)*p[4],p[1]-Math.cos(angle)*p[4],.12))return;
  this.panel.set(p[0],1.44,p[1]);this.heading=p[2];this.slew=p[3];this.reach=p[4];this.updateRig();
 }
 updateRig(){
  this.carrier.position.set(this.panel.x,0,this.panel.z);this.carrier.rotation.y=this.heading;
  this.turret.rotation.y=this.slew;
  const boomEnd=4.35;
  this.boom.position.set(.27,3.47,-this.reach/2);
  this.boom.scale.z=Math.hypot(this.reach,1.76,.54);
  this.boom.quaternion.setFromUnitVectors(this.axis,this.direction.set(-.54,1.76,-this.reach).normalize());
  this.cable.position.set(this.x,(boomEnd+this.height)/2,this.z);this.cable.scale.y=boomEnd-this.height;
  this.head.position.set(this.x,this.height,this.z);this.head.rotation.y=this.heading+this.slew;
  this.marker.position.set(this.x,.105,this.z);
 }
 camera(cam:T.PerspectiveCamera){
  this.turret.localToWorld(cam.position.set(-.46,2.64,-.69));
  cam.lookAt(this.x,this.boomMode?.68:1.21,this.z);
 }
 private fits(clear:Clear){
  return clear(this.panel.x,this.panel.z,1.3)&&clear(this.x,this.z,.12)&&
   (!this.load||clear(this.x+this.offset.x,this.z+this.offset.z,.38));
 }
 move(dt:number,dx:number,dz:number,clear:Clear,engaged:boolean){
  const {heading,slew,reach}=this,x=this.panel.x,z=this.panel.z;
  const steer=T.MathUtils.clamp(dx,-1,1),throttle=T.MathUtils.clamp(-dz,-1,1);
  if(this.boomMode){
   this.speed=0;this.slew-=steer*dt*2.4/reach;
   this.reach=T.MathUtils.clamp(reach+throttle*dt*2.15,2,7.5);
  }else{
   this.heading-=steer*dt*1.18;
   const target=throttle*(this.load?3.65:5.3);
   this.speed+=T.MathUtils.clamp(target-this.speed,-dt*12,dt*12);
   this.panel.x-=Math.sin(this.heading)*this.speed*dt;this.panel.z-=Math.cos(this.heading)*this.speed*dt;
  }
  this.blocked=false;
  if((steer||this.speed||this.reach!==reach)&&!this.fits(clear)){
   // Prefer turning in place. If the turn is blocked, try travel along the old heading.
   this.blocked=true;
   const wantedReach=this.reach;
   this.panel.x=x;this.panel.z=z;this.reach=reach;
   if(steer&&this.fits(clear))this.speed=0;
   else{
    this.heading=heading;this.slew=slew;this.reach=wantedReach;
    this.panel.x=x-Math.sin(heading)*this.speed*dt;
    this.panel.z=z-Math.cos(heading)*this.speed*dt;
    if(!this.fits(clear)){
     this.panel.x=x;this.panel.z=z;this.reach=reach;this.speed=0;
    }
   }
  }
  for(const wheel of this.wheels)wheel.rotation.x-=this.speed*dt/.43;
  const goal=this.load?(this.low?this.offset.y*-1+.52:2.97):engaged?(this.claw?.68:.22):2.45;
  this.height+=T.MathUtils.clamp(goal-this.height,-dt*3.9,dt*3.9);
  this.updateRig();
 }
}
