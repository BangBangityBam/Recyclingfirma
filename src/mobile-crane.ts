import {vehicleContactShade} from './vehicle-contact-shade';
import * as T from 'three';
import {factoryModel} from './factory-art';
import {hydraulicCylinder} from './round-motion';
import {craneControlHands} from './cab-hands';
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
 private readonly boomRig=new T.Group();
 private readonly cabGlass=new T.Group();
 private readonly controlLevers:T.Group[]=[];
 private readonly poseHands:(active:boolean)=>void;
 private cabView=false;
 private readonly pulley=new T.Group();
 private boomOuter:T.Mesh;
 private boomInner:T.Mesh;
 private boomCollar:T.Mesh;
 private cable:T.Mesh;
 private winch:T.Group;
 private winchLead:T.Mesh;
 private wheels:T.Group[]=[];
 private readonly boomStart=new T.Vector3(.54,2.59,0);
 private readonly boomTip=new T.Vector3();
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
   // Real imported wheels are visible underneath a raised mudguard.
   box(this.carrier,side*.97,.94,0,.46,.13,2.83,0x182530);
   for(const dz of [-.96,0,.96]){
    const wheel=new T.Group();wheel.name='Kranrad';
    wheel.position.set(side*.97,.43002,dz);this.carrier.add(wheel);this.wheels.push(wheel);
    factoryModel(wheel,'car-wheel-truck',0,-.43,0,.46,.86,.86,side<0?Math.PI:0,0x26323b);
   }
  }
  hydraulicCylinder(this.carrier,0,1.055,0,1.55,.17,steel).name='Drehkranz';
  box(this.turret,0,1.22,0,1.89,.42,2.23,paint);
  box(this.turret,0,1.63,.91,1.87,.6,.66,steel);
  box(this.turret,-.46,1.64,-.35,.97,.51,1.22,steel);
  box(this.turret,-.46,2.95,-.35,1.17,.17,1.43,paint);
  for(const a of [-1,1])for(const b of [-1,1])box(this.turret,-.46+a*.5,2.36,-.35+b*.61,.07,1.14,.07,steel);
  this.turret.add(this.cabGlass);this.cabGlass.name='Krankabine · Außenverglasung';
  const glass=0x537b8c,windowTrim=0x374d5d;
  for(const side of [-1,1]){
   box(this.cabGlass,-.46+side*.50,2.42,-.35,.035,.81,1.13,glass);
   box(this.cabGlass,-.46+side*.52,2.46,-.35,.026,.056,1.15,windowTrim);
   box(this.cabGlass,-.46+side*.52,2.42,.04,.028,.80,.045,windowTrim);
   box(this.turret,-.46+side*.50,1.99,-.35,.075,.15,1.19,paint);
  }
  for(const side of [-1,1]){
   box(this.cabGlass,-.46,2.42,-.35+side*.61,.92,.81,.035,glass);
   box(this.cabGlass,-.46,2.46,-.35+side*.632,.94,.054,.025,windowTrim);
  }
  box(this.turret,-.46,1.98,-.93,.95,.14,.19,0x344b5a);
  box(this.turret,-.46,2.12,.12,.48,.45,.16,0x253b47);
  box(this.turret,-.46,1.93,-.05,.46,.16,.43,0x3a505c);
  for(const s of [-1,1]){
   box(this.turret,-.46+s*.27,2.04,-.69,.13,.13,.26,steel);
   const lever=new T.Group();lever.name=s<0?'Kran · Fahr-/Drehhebel':'Kran · Auslegerhebel';lever.position.set(-.46+s*.27,2.06,-.73);this.turret.add(lever);this.controlLevers.push(lever);
   box(lever,0,.11,0,.045,.22,.045,0x63767f);
   box(lever,0,.23,0,.095,.08,.075,0x263747).name='Kran · realer Hebelgriff';
  }
  this.poseHands=craneControlHands(this.turret,this.controlLevers,new T.Vector3(-.46,2.64,-.29));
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
  // Telescopic shell and exposed sliding stage track the exact old line
  // between the pivot and cable attachment, with a fixed overlap.
  this.turret.add(this.boomRig);this.boomRig.name='Teleskopausleger';
  this.boomOuter=box(this.boomRig,0,0,0,.52,.54,1,paint);this.boomOuter.name='Ausleger · Außenprofil';
  this.boomInner=box(this.boomRig,0,0,0,.34,.34,1,0x9aaab0);this.boomInner.name='Ausleger · Teleskopprofil';
  this.boomCollar=box(this.boomRig,0,0,0,.57,.59,.15,steel);this.boomCollar.name='Ausleger · Gleitführung';
  this.boomRig.add(this.pulley);this.pulley.name='Seilrolle';
  // Fixed pin and drum align with the boom end in all poses.
  const disc=hydraulicCylinder(this.pulley,0,0,0,.36,.30,0x334653);disc.rotation.z=Math.PI/2;
  for(const side of [-1,1])box(this.pulley,side*.185,0,0,.075,.43,.40,paint);
  // The drum sits on the rear counterweight, with independent fixed
  // bearing stands. The old drum occupied the boom-mount block itself.
  this.winch=new T.Group();this.winch.name='Seiltrommel';this.winch.position.set(.54,2.23,.92);this.turret.add(this.winch);
  for(const side of [-1,1]){
   const support=box(this.turret,.54+side*.275,2.075,.92,.09,.31,.30,steel);support.name='Seiltrommel · Lagerbock';
  }
  const drum=hydraulicCylinder(this.winch,0,0,0,.34,.45,0x4d6069);drum.rotation.z=Math.PI/2;
  for(const side of [-1,1]){const flange=hydraulicCylinder(this.winch,side*.24,0,0,.47,.065,steel);flange.rotation.z=Math.PI/2;}
  for(let i=0;i<6;i++){
   const winding=hydraulicCylinder(this.winch,(i-2.5)*.055,0,0,.356,.035,0x667980);
   winding.name='Seiltrommel · Wicklung';winding.rotation.z=Math.PI/2;
  }
  box(this.winch,0,.184,0,.36,.026,.045,0xabbdc0);
  this.winchLead=hydraulicCylinder(this.turret,0,0,0,.028,1,0x263944);this.winchLead.name='Seil · Führung zur Auslegerbasis';
  // Two slim chassis access rails, a step and service plate give the
  // working carrier a recognizable side silhouette without widening it.
  for(const side of [-1,1]){
   box(this.carrier,side*.92,.615,-.48,.13,.10,.54,0x5c7175);
   box(this.carrier,side*.93,.78,.52,.105,.15,.72,paint);
   for(let j=0;j<4;j++)box(this.carrier,side*.99,.782,.28+j*.16,.025,.06,.075,0x344956);
   box(this.carrier,side*.93,1.08,-.64,.12,.14,.12,0xf1c689);
  }
  box(this.turret,.08,1.625,1.249,.64,.17,.034,0x1d303c);
  for(let i=0;i<4;i++)box(this.turret,-.14+i*.15,1.625,1.276,.075,.068,.018,0xaac1c4);
  this.cable=hydraulicCylinder(this.root,0,0,0,.043,1,0x293a44);this.cable.name='Hubseil';
  for(let k=0;k<4;k++){
   const a=k*Math.PI/2;
   box(this.marker,Math.sin(a)*.24,0,Math.cos(a)*.24,k%2?.11:.035,.024,k%2?.035:.11,0xffed69);
  }
  vehicleContactShade(this.carrier,2.24,2.98,this.wheels.map(w=>w.position));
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
  this.boomTip.set(0,boomEnd,-this.reach);
  this.direction.subVectors(this.boomTip,this.boomStart);
  const length=this.direction.length(),shell=Math.min(length-.26,2.85);
  this.boomRig.position.copy(this.boomStart);
  this.boomRig.quaternion.setFromUnitVectors(this.axis,this.direction.normalize());
  this.boomOuter.position.z=shell/2;this.boomOuter.scale.z=shell;
  const innerStart=Math.max(.15,shell-.45);
  this.boomInner.position.z=(innerStart+length)/2;this.boomInner.scale.z=length-innerStart;
  this.boomCollar.position.z=shell-.10;this.pulley.position.z=length;
  this.winch.rotation.x=(boomEnd-this.height)/.17;
  // A fixed guide strand attaches to the top of the drum and the boom
  // pivot. It is independent of drum spin and never floats in the air.
  const drumTop=new T.Vector3(.54,2.408,.92),guide=this.boomStart.clone().add(new T.Vector3(0,.14,.27));
  const lead=guide.clone().sub(drumTop);
  this.winchLead.position.copy(drumTop).addScaledVector(lead,.5);
  this.winchLead.scale.y=lead.length();
  this.winchLead.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),lead.normalize());
  this.cable.position.set(this.x,(boomEnd+this.height)/2,this.z);this.cable.scale.y=boomEnd-this.height;
  this.head.position.set(this.x,this.height,this.z);this.head.rotation.y=this.heading+this.slew;
  this.marker.position.set(this.x,.105,this.z);
 }
 setCabView(value:boolean){this.cabGlass.visible=!value;if(this.cabView!==value){this.cabView=value;this.poseHands(value);}}
 protected animateTool(_dt:number){}
 camera(cam:T.PerspectiveCamera){
  this.turret.localToWorld(cam.position.set(-.46,2.64,-.29));
  cam.lookAt(this.x,this.boomMode?.68:1.21,this.z);
 }
 private fits(clear:Clear){
  return clear(this.panel.x,this.panel.z,1.3)&&clear(this.x,this.z,.12)&&
   (!this.load||clear(this.x+this.offset.x,this.z+this.offset.z,.38));
 }
 move(dt:number,dx:number,dz:number,clear:Clear,engaged:boolean,heightGoal?:()=>number,motionGuard?:(stage:'travel'|'height')=>boolean){
  const {heading,slew,reach}=this,x=this.panel.x,z=this.panel.z;
  const steer=T.MathUtils.clamp(dx,-1,1),throttle=T.MathUtils.clamp(-dz,-1,1);
  // Animate real input controls while respecting the carrier's original
  // collision/boom logic; pressing against an obstacle still moves a lever.
  const blend=1-Math.exp(-dt*12);
  this.controlLevers[0].rotation.z=T.MathUtils.lerp(this.controlLevers[0].rotation.z,-steer*.25,blend);
  this.controlLevers[1].rotation.x=T.MathUtils.lerp(this.controlLevers[1].rotation.x,throttle*.25,blend);
  if(this.cabView)this.poseHands(true);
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
  if(motionGuard&&(this.panel.x!==x||this.panel.z!==z||this.heading!==heading||this.slew!==slew||this.reach!==reach)){
   const end=[this.panel.x,this.panel.z,this.heading,this.slew,this.reach],start=[x,z,heading,slew,reach];
   const apply=(f:number)=>{
    const p=start.map((n,i)=>T.MathUtils.lerp(n,end[i],f));
    this.panel.x=p[0];this.panel.z=p[1];this.heading=p[2];this.slew=p[3];this.reach=p[4];this.updateRig();
   };
   let clear=true;
   for(let k=1;k<=4;k++){apply(k/4);if(!motionGuard('travel')){clear=false;break;}}
   if(!clear){apply(0);this.blocked=true;this.speed=0;}
  }
  // Roll from accepted travel, not input or a blocked movement. Turning
  // in place drives each side in opposite directions.
  const travelled=Math.hypot(this.panel.x-x,this.panel.z-z)*Math.sign(this.speed);
  const turned=this.heading-heading;
  for(const wheel of this.wheels)wheel.rotation.x-=(travelled+Math.sign(wheel.position.x)*turned*.97)/.43;
  const goal=heightGoal?heightGoal():this.load?(this.low?this.offset.y*-1+.52:2.97):engaged?(this.claw?.68:.22):2.45;
  const oldHeight=this.height,wantedHeight=oldHeight+T.MathUtils.clamp(goal-oldHeight,-dt*3.9,dt*3.9);
  if(motionGuard&&wantedHeight!==oldHeight){
   let last=0;
   for(let k=1;k<=4;k++){
    this.height=T.MathUtils.lerp(oldHeight,wantedHeight,k/4);this.updateRig();
    if(motionGuard('height')){last=k/4;continue;}
    let next=k/4;
    for(let i=0;i<5;i++){
     const f=(last+next)/2;this.height=T.MathUtils.lerp(oldHeight,wantedHeight,f);this.updateRig();
     if(motionGuard('height'))last=f;else next=f;
    }
    break;
   }
   this.height=T.MathUtils.lerp(oldHeight,wantedHeight,last);if(last<1)this.blocked=true;this.updateRig();
  }else this.height=wantedHeight;
  this.animateTool(dt);this.updateRig();
 }
}
