import * as T from 'three';
import {AnimalArt} from './animal-art';
import {RescueOwnerArt} from './rescue-owner';
import {GATE_X,GATE_Z,DEPOT_GATE_X,INDUSTRY_GATE_X} from './yard';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
const spots=[
 {area:'in der Recyclinghalle',points:[[-8.5,-8.7],[-8.23,6.35],[8.25,-8.5],[6.36,9.95],[3.24,-.42],[-6.5,-2.25]]},
 {area:'im Anlieferhof',points:[[14.05,4.65],[16.1,9.7],[21.45,3.65]]},
 {area:'im Umschlaglager',points:[[28.2,4.55],[38.7,9.05],[46.04,3.8]]},
 {area:'im Industriehof',points:[[52.6,3.7],[62.5,11.5],[70,4.2],[120,8],[145,4],[168,14]]}
];
const kinds=['Katze','Hund'] as const;
const opened=(value:boolean|number)=>typeof value==='boolean'?(value?3:1):T.MathUtils.clamp(Math.floor(value),1,spots.length);
// Fixed route anchors: no increase for player detours or the NPC's small
// wandering loop. Areas connect through the actual unlocked gates.
export function rescueDistance(a:{x:number,z:number},area:number,b:{x:number,z:number},ownerArea:number){
 const gates=[GATE_X,DEPOT_GATE_X,INDUSTRY_GATE_X],points=[a];
 if(area<ownerArea)for(let i=area;i<ownerArea;i++)points.push({x:gates[i],z:GATE_Z});
 else for(let i=area-1;i>=ownerArea;i--)points.push({x:gates[i],z:GATE_Z});
 points.push(b);return points.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-points[i].x,p.z-points[i].z),0);
}
export const rescueReward=(kind:typeof kinds[number],distance:number)=>(kind==='Katze'?15:18)+Math.min(45,Math.floor(Math.max(0,distance-8)*.45));
const searchTime=(areas:number,distance:number)=>(areas>1?60:45)+Math.min(85,Math.ceil(Math.max(0,distance-20)/2));
const returnTime=(distance:number)=>90+Math.min(90,Math.ceil(Math.max(0,distance-20)/1.7));
export type RescueCue=(kind:'cat'|'dog'|'whistle',position:T.Vector3,radius:number)=>void;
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
 private spawnHome=new T.Vector3();private rewardOrigin=new T.Vector3();private ownerArea=0;
 private thankLeft=0;private readonly thanksBubble:T.Mesh;
 private petCueTime=3;private whistleTime=5;
 get distance(){return rescueDistance(this.spawnHome,this.area,this.rewardOrigin,this.ownerArea);}
 get reward(){return rescueReward(this.kind,this.distance);}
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
  const material=new T.MeshBasicMaterial({color:0xf6f3e5,side:T.DoubleSide});
  this.thanksBubble=new T.Mesh(new T.PlaneGeometry(1,1),material);this.thanksBubble.name='Sprechblase · Danke';this.thanksBubble.userData.text='Danke';this.thanksBubble.position.set(0,2.25,0);this.thanksBubble.scale.set(1.12,.48,1);this.thanksBubble.visible=false;this.owner.add(this.thanksBubble);
  if(typeof document!=='undefined'){
   const canvas=document.createElement('canvas');canvas.width=256;canvas.height=110;const c=canvas.getContext('2d')!;
   c.clearRect(0,0,256,110);c.fillStyle='#f8f4e7';c.fillRect(4,4,248,88);c.beginPath();c.moveTo(116,90);c.lineTo(128,107);c.lineTo(140,90);c.fill();c.fillStyle='#23333e';c.font='bold 48px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Danke',128,48);
   material.map=new T.CanvasTexture(canvas);material.map.colorSpace=T.SRGBColorSpace;material.color.set(0xffffff);material.transparent=true;this.thanksBubble.userData.display=canvas;
  }
  scene.add(this.root);this.root.visible=false;
  for(const kind of ['cat','dog'] as const){
   const art=new AnimalArt(kind);this.animals.push(art);
   this.petModels.push(art.root);this.root.add(art.root);
  }
 }
 update(dt:number,notify:(title:string,body:string)=>void,expanded:boolean|number=false,cue?:RescueCue){
  if(!this.active){
   if(this.thankLeft>0){this.thankLeft=Math.max(0,this.thankLeft-dt);this.ownerArt.thank(2.2-this.thankLeft);this.thanksBubble.lookAt(this.camera.getWorldPosition(new T.Vector3()));if(!this.thankLeft){this.owner.visible=this.thanksBubble.visible=false;}return;}
   this.timer-=dt;
   if(this.timer>0)return;
   this.show(notify,expanded);return;
  }
  this.remaining-=dt;this.age+=dt;
  this.walk(Math.min(.08,dt));
  if(this.remaining<=0){
   this.close();notify('Tier weitergezogen','Die Suche ist vorbei. Es wird wieder eine Gelegenheit geben.');return;
  }
  this.whistleTime-=dt;
  if(this.whistleTime<=0){this.whistleTime=4.5+Math.random()*7;const at=this.owner.position.clone().add(new T.Vector3(0,1.67,0));if(at.distanceTo(this.camera.getWorldPosition(new T.Vector3()))<32)cue?.('whistle',at,32);}
  if(this.carrying){this.animals[this.kind==='Katze'?0:1].pose('idle',this.age*.7);return;}
  this.petCueTime-=dt;if(this.petCueTime<=0){this.petCueTime=2.1+Math.random()*4.8;const at=this.root.position.clone().add(new T.Vector3(0,.24,0));if(at.distanceTo(this.camera.getWorldPosition(new T.Vector3()))<12)cue?.(this.kind==='Katze'?'cat':'dog',at,12);}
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
 private show(notify:(title:string,body:string)=>void,expanded:boolean|number){
  const areas=opened(expanded);this.active=true;this.age=0;this.thanksBubble.visible=false;
  const idx=Math.floor(Math.random()*kinds.length);
  this.kind=kinds[idx];this.petModels.forEach((model,i)=>model.visible=i===idx);
  this.area=Math.floor(Math.random()*areas);
  const choices=spots[this.area].points;
  const last=this.lastArea===this.area?this.last:-1;
  this.home=last<0?Math.floor(Math.random()*choices.length):(last+1+Math.floor(Math.random()*(choices.length-1)))%choices.length;
  this.last=this.home;this.lastArea=this.area;
  if(!this.placePetHome()){this.active=false;this.remaining=0;this.timer=12;return;}
  this.spawnHome.copy(this.petHome);
  const options:{area:number;index:number;x:number;z:number;d:number;key:number}[]=[];
  for(let area=0;area<areas;area++)for(const [index,[x,z]] of spots[area].points.entries()){
   if(area===this.area&&index===this.home)continue;
   const safe=this.findFree(x,z);if(!safe)continue;
   const d=rescueDistance(this.spawnHome,this.area,{x:safe[0],z:safe[1]},area);
   if(d>=6&&d<=150)options.push({area,index,x:safe[0],z:safe[1],d,key:area*100+index});
  }
  let candidates=options.filter(p=>p.key!==this.lastOwner);if(!candidates.length)candidates=options;
  if(!candidates.length){this.active=false;this.remaining=0;this.timer=12;return;}
  const remote=candidates.filter(p=>p.area!==this.area),local=candidates.filter(p=>p.area===this.area);
  const pool=remote.length&&Math.random()<.68?remote:local.length?local:remote;
  const chosen=pool[Math.floor(Math.random()*pool.length)];this.ownerArea=chosen.area;this.lastOwner=chosen.key;
  const {x,z}=chosen;this.rewardOrigin.set(x,0,z);this.remaining=searchTime(areas,this.distance);this.petCueTime=1.4+Math.random()*3;this.whistleTime=2+Math.random()*4;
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
 acknowledging(position:T.Vector3,look:T.Vector3){
  if(this.active||this.thankLeft<=0)return false;
  const diff=this.owner.position.clone().add(new T.Vector3(0,1.17,0)).sub(position);
  return Math.hypot(diff.x,diff.z)<2.15&&diff.normalize().dot(look)>.57;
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
  return {kind:this.kind,area:this.area,home:this.home,ownerArea:this.ownerArea,px:this.spawnHome.x,pz:this.spawnHome.z,rx:this.rewardOrigin.x,rz:this.rewardOrigin.z,age:this.age,remaining:this.remaining,
   carrying:this.carrying,x,z,yaw:this.owner.rotation.y,ox:this.origin.x,oz:this.origin.z};
 }
 restore(value:unknown,expanded:boolean|number){
  if(!value||typeof value!=='object')return;
  const s=value as NonNullable<ReturnType<PetRescue['snapshot']>>,areas=opened(expanded),ownerArea=s.ownerArea??s.area;
  if(!kinds.includes(s.kind)||!Number.isInteger(s.area)||s.area<0||s.area>=areas||!Number.isInteger(ownerArea)||ownerArea<0||ownerArea>=areas||
     !Number.isInteger(s.home)||!spots[s.area].points[s.home]||typeof s.carrying!=='boolean'||
     ![s.remaining,s.age,s.x,s.z,s.ox,s.oz,s.yaw].every(Number.isFinite)||s.remaining<=0||s.age<0||
     !spots[ownerArea].points.some(([x,z])=>Math.hypot(s.ox-x,s.oz-z)<3.1)||Math.hypot(s.x-s.ox,s.z-s.oz)>4.01)return;
  const [hx,hz]=spots[s.area].points[s.home],px=s.px??hx,pz=s.pz??hz,rx=s.rx??s.ox,rz=s.rz??s.oz;
  if(![px,pz,rx,rz].every(Number.isFinite)||Math.hypot(px-hx,pz-hz)>3.1||!spots[ownerArea].points.some(([x,z])=>Math.hypot(rx-x,rz-z)<3.1))return;
  const distance=rescueDistance({x:px,z:pz},s.area,{x:rx,z:rz},ownerArea);
  if(s.remaining>(s.carrying?returnTime(distance):searchTime(areas,distance))||s.age>searchTime(areas,distance)+returnTime(distance)+1)return;
  // A parked vehicle may have moved over the last search position.
  const candidates=[[s.x,s.z],[s.ox,s.oz],...spots[ownerArea].points];
  const safe=candidates.find(([x,z])=>this.free(x,z));
  if(!safe)return;
  this.area=this.lastArea=s.area;this.home=this.last=s.home;this.ownerArea=ownerArea;this.spawnHome.set(px,0,pz);this.rewardOrigin.set(rx,0,rz);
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
  this.carrying=true;this.remaining=returnTime(this.distance);
  this.animals[this.kind==='Katze'?0:1].pose('idle',0);
  this.camera.add(this.root);this.root.scale.setScalar(.68);
  this.root.position.set(.15,-.46,-.78);this.root.rotation.y=-.98;
  this.target.copy(this.owner.position);this.target.y=1.17;
 }
 rescue(){
  if(!this.active||!this.carrying)return 0;
  const reward=this.reward;
  this.rescued++;this.close(true);return reward;
 }
 private close(thank=false){
  this.carrying=false;this.owner.visible=this.thanksBubble.visible=thank;
  this.thankLeft=thank?2.2:0;
  if(thank){const eye=this.camera.getWorldPosition(new T.Vector3()),p=this.owner.position;this.owner.rotation.y=Math.atan2(eye.x-p.x,eye.z-p.z);this.ownerArt.thank(0);this.thanksBubble.lookAt(eye);}
  this.scene.add(this.root);this.root.scale.setScalar(1);
  this.active=false;this.root.visible=false;this.remaining=0;
  for(const animal of this.animals)animal.dispose();
  this.timer=115+Math.random()*105;
 }
}
