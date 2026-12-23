import * as T from 'three';
import {AnimalArt} from './animal-art';
import {RescueOwnerArt} from './rescue-owner';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
const spots=[
 {area:'in der Recyclinghalle',points:[[-8.5,-8.7],[-8.23,6.35],[8.25,-8.5],[6.36,9.95],[3.24,-.42],[-6.5,-2.25]]},
 {area:'im Anlieferhof',points:[[14.05,4.65],[16.1,9.7],[21.45,3.65]]},
 {area:'im Umschlaglager',points:[[28.2,4.55],[38.7,9.05],[46.04,3.8]]}
];
const kinds=['Katze','Hund'] as const;
export class PetRescue {
 readonly root=new T.Group(); readonly petModels:T.Group[]=[];
 readonly owner=new T.Group();
 carrying=false;
 private ownerArt:RescueOwnerArt;
 private lastOwner=-1;
 private heading=0;
 private turnIn=0;
 private walkTime=0;
 private origin=new T.Vector3();
 private petHome=new T.Vector3();
 get reward(){return this.kind==='Katze'?15:18;}
 readonly target=new T.Vector3();
 timer=55+Math.random()*37;
 remaining=0;
 active=false;
 rescued=0;
 kind:typeof kinds[number]='Katze';
 private age=0;private home=0;private area=0;private last=-1;private lastArea=-1;
 private readonly animals:AnimalArt[]=[];
 constructor(private scene:T.Scene,box:Shape,private camera:T.Object3D,private free:(x:number,z:number)=>boolean){
  scene.add(this.owner);this.owner.visible=false;
  this.ownerArt=new RescueOwnerArt(this.owner,box);
  scene.add(this.root);this.root.visible=false;
  for(const kind of ['cat','dog'] as const){
   const art=new AnimalArt(kind);this.animals.push(art);
   this.petModels.push(art.root);this.root.add(art.root);
  }
 }
 update(dt:number,notify:(title:string,body:string)=>void,expanded=false){
  if(!this.active){
   this.timer-=dt;
   if(this.timer>0)return;
   this.show(notify,expanded);return;
  }
  this.remaining-=dt;this.age+=dt;
  this.walk(Math.min(.08,dt));
  if(this.remaining<=0){
   this.close();notify('Tier weitergezogen','Die Suche ist vorbei. Es wird wieder eine Gelegenheit geben.');return;
  }
  if(this.carrying){this.animals[this.kind==='Katze'?0:1].pose('idle',this.age*.7);return;}
  this.pose(Math.min(.08,dt));
 }
 private walk(dt:number){
  const p=this.owner.position,eye=this.camera.position;
  const close=Math.hypot(eye.x-p.x,eye.z-p.z)<2.5;
  let moving=false;
  if(close)this.heading=Math.atan2(eye.x-p.x,eye.z-p.z);
  else{
   this.turnIn-=dt;
   if(this.turnIn<=0){
    this.heading+=1.05+Math.random()*2.45;this.turnIn=2.5+Math.random()*2;
   }
   const x=p.x+Math.sin(this.heading)*.62*dt,z=p.z+Math.cos(this.heading)*.62*dt;
   if(Math.hypot(x-this.origin.x,z-this.origin.z)<4&&this.free(x,z)){
    p.set(x,0,z);moving=true;this.walkTime+=dt;
   }else this.turnIn=0;
  }
  const r=this.owner.rotation,d=this.heading-r.y;
  r.y+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*8);
  this.ownerArt.pose(this.walkTime,this.age,moving);
  if(this.carrying)this.target.set(p.x,1.17,p.z);
 }
 private findFree(x:number,z:number):[number,number]|undefined{
  if(this.free(x,z))return [x,z];
  for(let ring=1;ring<=8;ring++)for(let i=0;i<12;i++){
   const nx=x+ring*.38*Math.sin(i*Math.PI/6),nz=z+ring*.38*Math.cos(i*Math.PI/6);
   if(this.free(nx,nz))return [nx,nz];
  }
 }
 private placePetHome(){
  const [x,z]=spots[this.area].points[this.home],safe=this.findFree(x,z);
  if(!safe)return false;
  this.petHome.set(safe[0],.006,safe[1]);this.root.position.copy(this.petHome);
  return true;
 }
 private show(notify:(title:string,body:string)=>void,expanded:boolean){
  this.active=true;this.remaining=expanded?60:45;this.age=0;
  const idx=Math.floor(Math.random()*kinds.length);
  this.kind=kinds[idx];this.petModels.forEach((model,i)=>model.visible=i===idx);
  this.area=expanded?Math.floor(Math.random()*spots.length):0;
  const choices=spots[this.area].points;
  const last=this.lastArea===this.area?this.last:-1;
  this.home=last<0?Math.floor(Math.random()*choices.length):(last+1+Math.floor(Math.random()*(choices.length-1)))%choices.length;
  this.last=this.home;this.lastArea=this.area;
  if(!this.placePetHome()){this.active=false;this.remaining=0;this.timer=12;return;}
  const locations=spots[this.area].points;
  const options=locations.map((_,i)=>i).filter(i=>i!==this.home&&i!==this.lastOwner);
  this.lastOwner=options[Math.floor(Math.random()*options.length)];
  const ownerSpot=this.findFree(...locations[this.lastOwner] as [number,number]);
  if(!ownerSpot){this.active=false;this.remaining=0;this.timer=12;return;}
  const [x,z]=ownerSpot;
  this.origin.set(x,0,z);this.turnIn=3;this.heading=Math.random()*Math.PI*2;
  this.owner.rotation.y=this.heading;
  this.owner.position.set(x,0,z);this.owner.visible=true;this.ownerArt.pose(0,0,false);
  this.root.visible=true;this.pose();
  notify('Haustier auf dem Gelände',(idx===0?'Eine fremde Katze':'Ein fremder Hund')+' wird gesucht. Finde das Tier und bring es zur winkenden Person. Lohn $'+this.reward+'.');
 }
 private pose(dt=Infinity){
  const p=this.root.position,t=this.age*.91;
  // A parked vehicle may have entered the previous pet position. Move to
  // a nearby free spot rather than draw an animal inside its body.
  if(!this.free(p.x,p.z)){
   const safe=this.findFree(p.x,p.z);
   if(safe){this.petHome.set(safe[0],.006,safe[1]);p.copy(this.petHome);}
  }
  const goalX=this.petHome.x+Math.sin(t)*.74,goalZ=this.petHome.z+Math.cos(t*.82)*.48;
  const deltaX=goalX-p.x,deltaZ=goalZ-p.z,goalDist=Math.hypot(deltaX,deltaZ);
  const fraction=Math.min(1,dt*1.15/Math.max(.0001,goalDist));
  const dx=deltaX*fraction,dz=deltaZ*fraction,dist=Math.hypot(dx,dz),x=p.x+dx,z=p.z+dz;
  const steps=Math.max(1,Math.ceil(dist/.08));
  let clear=dist>.0001;
  for(let i=1;i<=steps&&clear;i++)clear=this.free(p.x+dx*i/steps,p.z+dz*i/steps);
  if(clear){
   p.set(x,.006,z);
   this.root.rotation.y=Math.atan2(dx,dz);
  }
  const idx=this.kind==='Katze'?0:1;
  this.animals[idx].pose(clear?'walk':'idle',this.age*1.65);
  this.target.copy(this.root.position).add(new T.Vector3(0,.29,0));
 }
 canRescue(position:T.Vector3,look:T.Vector3){
  if(!this.active)return false;
  const diff=this.target.clone().sub(position);
  const horizontal=Math.hypot(diff.x,diff.z);
  return horizontal<2.15&&diff.normalize().dot(look)>.57;
 }
 snapshot(){
  if(!this.active)return undefined;
  const {x,z}=this.owner.position;
  return {kind:this.kind,area:this.area,home:this.home,age:this.age,remaining:this.remaining,
   carrying:this.carrying,x,z,yaw:this.owner.rotation.y,ox:this.origin.x,oz:this.origin.z};
 }
 restore(value:unknown,expanded:boolean){
  if(!value||typeof value!=='object')return;
  const s=value as NonNullable<ReturnType<PetRescue['snapshot']>>;
  if(!kinds.includes(s.kind)||!Number.isInteger(s.area)||!spots[s.area]||(!expanded&&s.area!==0)||
     !Number.isInteger(s.home)||!spots[s.area].points[s.home]||typeof s.carrying!=='boolean'||
     ![s.remaining,s.age,s.x,s.z,s.ox,s.oz,s.yaw].every(Number.isFinite)||
     s.remaining<=0||s.remaining>(s.carrying?90:60)||s.age<0||s.age>151||
     !spots[s.area].points.some(([x,z])=>Math.hypot(s.ox-x,s.oz-z)<3.1)||
     Math.hypot(s.x-s.ox,s.z-s.oz)>4.01)return;
  // A parked vehicle may have moved over the last search position.
  const candidates=[[s.x,s.z],[s.ox,s.oz],...spots[s.area].points];
  const safe=candidates.find(([x,z])=>this.free(x,z));
  if(!safe)return;
  this.area=this.lastArea=s.area;this.home=this.last=s.home;
  if(!s.carrying&&!this.placePetHome())return;
  if(s.carrying){const [x,z]=spots[this.area].points[this.home];this.petHome.set(x,.006,z);this.root.position.copy(this.petHome);}
  this.kind=s.kind;this.age=s.age;this.heading=s.yaw;this.turnIn=2;
  this.petModels.forEach((model,i)=>model.visible=kinds[i]===s.kind);
  this.origin.set(s.ox,0,s.oz);this.owner.position.set(safe[0],0,safe[1]);
  if(this.origin.distanceTo(this.owner.position)>4)this.origin.copy(this.owner.position);
  this.owner.rotation.y=s.yaw;this.active=this.owner.visible=this.root.visible=true;this.ownerArt.pose(0,this.age,false);
  if(s.carrying)this.pickup();else this.pose();
  this.remaining=s.remaining;
 }
 pickup(){
  if(!this.active||this.carrying)return;
  this.carrying=true;this.remaining=90;
  this.animals[this.kind==='Katze'?0:1].pose('idle',0);
  this.camera.add(this.root);this.root.scale.setScalar(.68);
  this.root.position.set(.15,-.46,-.78);this.root.rotation.y=-.98;
  this.target.copy(this.owner.position);this.target.y=1.17;
 }
 rescue(){
  if(!this.active||!this.carrying)return 0;
  const reward=this.reward;
  this.rescued++;this.close();return reward;
 }
 private close(){
  this.carrying=false;this.owner.visible=false;
  this.scene.add(this.root);this.root.scale.setScalar(1);
  this.active=false;this.root.visible=false;this.remaining=0;
  for(const animal of this.animals)animal.dispose();
  this.timer=115+Math.random()*105;
 }
}
