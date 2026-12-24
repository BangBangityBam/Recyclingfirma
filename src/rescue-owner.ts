import * as T from 'three';
import {hydraulicCylinder} from './round-motion';
import {wearMesh} from './workwear-art';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export class RescueOwnerArt{
 private torso=new T.Group();
 private legs:{hip:T.Group,knee:T.Group,boot:T.Group}[]=[];
 private arms:{shoulder:T.Group,elbow:T.Group}[]=[];
 constructor(root:T.Group,box:Shape){
  const coat=0xe97732,navy=0x28415d,skin=0xc88c65,teal=0x128a8e,sole=0x172536;
  root.add(this.torso);this.torso.name='Tierbesitzer · Arbeitskleidung';
  wearMesh(box(this.torso,0,1.23,0,.465,.52,.30,coat),'Tierbesitzer · Arbeitsjacke','jacket',coat,0xffdc91);
  box(this.torso,0,1.43,0,.245,.08,.25,0xd15b30);
  box(this.torso,0,1.52,0,.15,.13,.15,skin);
  box(this.torso,0,1.68,0,.265,.29,.255,skin);
  box(this.torso,0,1.79,-.023,.275,.09,.263,0x493335);
  for(const s of [-1,1]){
   box(this.torso,s*.139,1.67,0,.044,.065,.074,skin);
   box(this.torso,s*.057,1.71,.132,.034,.037,.019,0x242939);
   box(this.torso,s*.13,1.26,.154,.11,.13,.027,0xcf5e2c);
  }
  box(this.torso,0,1.265,.152,.027,.40,.014,0x6c4836);
  box(this.torso,.062,1.38,.158,.083,.045,.018,0xc9ba87);
  box(this.torso,0,1.652,.142,.043,.043,.028,0xb77d54);
  box(this.torso,0,1.606,.132,.08,.021,.016,0x804d3b);
  hydraulicCylinder(this.torso,0,1.85,0,.32,.11,teal);
  hydraulicCylinder(this.torso,0,1.799,0,.35,.034,teal);
  box(this.torso,0,1.79,.177,.25,.035,.15,teal);
  for(const side of [-1,1]){
   const hip=new T.Group();hip.position.set(side*.126,.90,0);root.add(hip);
   box(hip,0,-.205,0,.181,.414,.216,navy);
   const knee=new T.Group();knee.position.y=-.414;hip.add(knee);
   box(knee,0,-.207,0,.17,.414,.19,navy);
   const boot=new T.Group();boot.position.y=-.414;knee.add(boot);
   wearMesh(box(boot,0,-.05,.045,.21,.14,.34,0x263a48),'Tierbesitzer · Arbeitsschuh','boot',0x263a48,0x485b64);
   this.legs.push({hip,knee,boot});
   const shoulder=new T.Group();shoulder.position.set(side*.277,1.39,0);this.torso.add(shoulder);
   wearMesh(box(shoulder,0,-.125,0,.145,.27,.16,coat),'Tierbesitzer · Oberärmel','sleeve',coat,0xffdc91);
   const elbow=new T.Group();elbow.position.y=-.255;shoulder.add(elbow);
   wearMesh(box(elbow,0,-.101,0,.132,.205,.145,coat),'Tierbesitzer · Ärmel','sleeve',coat,0xffdc91);
   box(elbow,0,-.200,0,.142,.034,.155,navy).name='Tierbesitzer · Bündchen';
   wearMesh(box(elbow,0,-.263,0,.117,.139,.125,skin),'Tierbesitzer · Hand','skin',skin,skin);
   this.arms.push({shoulder,elbow});
  }
  this.pose(0,0,false);
 }
 pose(walkTime:number,age:number,moving:boolean){
  const stride=walkTime*8.2;
  this.torso.rotation.x=0;this.torso.position.set(0,moving?.018*Math.sin(stride*2):0,0);
  for(let i=0;i<2;i++){
   const phase=stride+i*Math.PI,z=moving?.105*Math.sin(phase):0,lift=moving?.07*Math.max(0,Math.cos(phase)):0;
   const down=.90-(.12+lift),limb=.414;
   const bend=Math.acos(T.MathUtils.clamp(Math.hypot(z,down)/(2*limb),-1,1));
   const {hip,knee,boot}=this.legs[i];
   hip.rotation.x=Math.atan2(-z,down)-bend;
   knee.rotation.x=2*bend;boot.rotation.x=-hip.rotation.x-knee.rotation.x;
  }
  const left=this.arms[0],right=this.arms[1];
  left.shoulder.rotation.x=moving?.22*Math.sin(stride):.02;
  left.elbow.rotation.x=-.14;
  // The forearm waves at head height, rather than swinging the entire
  // straight arm through the head or shoulder.
  right.shoulder.rotation.set(-.08,0,1.37);
  right.elbow.rotation.set(0,0,.90+.28*Math.sin(age*5));
 }
 thank(elapsed:number){
  this.pose(0,0,false);
  const angle=.44*(T.MathUtils.smoothstep(elapsed,0,.49)-T.MathUtils.smoothstep(elapsed,.80,1.56));
  // Bow at the hips, not around the feet. The leg/boot transforms remain
  // grounded throughout; the torso bends forward and then stands again.
  this.torso.rotation.x=angle;this.torso.position.set(0,.90*(1-Math.cos(angle)),-.90*Math.sin(angle));
  for(const {shoulder,elbow} of this.arms){shoulder.rotation.set(-.12,0,0);elbow.rotation.set(-.12,0,0);}
 }
}
