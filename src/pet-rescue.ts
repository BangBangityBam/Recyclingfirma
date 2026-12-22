import * as T from 'three';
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
 private arm=new T.Group();
 private lastOwner=-1;
 private legs:T.Group[]=[];
 private heading=0;
 private turnIn=0;
 private walkTime=0;
 private origin=new T.Vector3();
 get reward(){return this.kind==='Katze'?15:18;}
 readonly target=new T.Vector3();
 timer=55+Math.random()*37;
 remaining=0;
 active=false;
 rescued=0;
 kind:typeof kinds[number]='Katze';
 private age=0;private home=0;private area=0;private last=-1;private lastArea=-1;
 private feet:T.Group[][]=[];
 constructor(private scene:T.Scene,box:Shape,private camera:T.Object3D,private free:(x:number,z:number)=>boolean){
  const npc=this.owner,skin=0xc88c65,coat=0xe97732;
  scene.add(npc);npc.visible=false;
  box(npc,0,1,0,.48,.58,.30,coat);
  box(npc,0,.88,0,.49,.08,.31,0xffdf82);
  box(npc,0,1.5,0,.36,.39,.34,skin);
  box(npc,0,1.68,-.02,.4,.13,.39,0x493335);
  box(npc,0,1.73,0,.42,.14,.41,0x128a8e);
  box(npc,0,1.67,.22,.4,.045,.18,0x128a8e);
  for(const side of [-1,1]){
   box(npc,side*.083,1.52,.174,.045,.054,.022,0x242939);
   const leg=new T.Group();leg.position.set(side*.13,.75,0);npc.add(leg);this.legs.push(leg);
   box(leg,0,-.32,0,.20,.64,.24,0x28415d);
   box(leg,0,-.67,.045,.22,.16,.35,0x172536);
   const arm=side===1?this.arm:new T.Group();
   arm.position.set(side*.31,1.22,0);npc.add(arm);
   box(arm,0,-.16,0,.15,.41,.21,coat);box(arm,0,-.43,0,.13,.18,.16,skin);
  }
  scene.add(this.root);this.root.visible=false;
  for(let i=0;i<2;i++){
   const dog=i===1,skin=dog?0xa68252:0xc88e53,head=new T.Group(),model=new T.Group(),legs:T.Group[]=[];
   head.position.set(0,.335,dog?.28:.21);model.add(head);
   box(head,0,0,0,dog?.25:.20,.19,.20,skin);
   box(head,0,-.034,.109,.122,.080,.083,0xd5b591);
   box(head,0,-.02,.158,.047,.032,.025,0x493c37);
   for(const side of [-1,1]){
    const ear=box(head,side*(dog?.127:.071),dog?.005:.116,dog?-.044:-.017,.065,dog?.14:.083,.067,dog?0x735035:skin);
    ear.rotation.z=dog?side*-.17:side*.25;
    box(head,side*.053,.031,.103,.030,.023,.014,0x302724);
    for(const z of [-.188,.155]){
     const leg=new T.Group();leg.position.set(side*.078,.18,z);model.add(leg);
     box(leg,0,-.074,0,.057,.16,.067,skin);legs.push(leg);
    }
   }
   box(model,0,.245,-.025,dog?.237:.19,dog?.24:.18,dog?.47:.39,skin);
   box(model,0,.268,.155,.19,.049,.066,0x63a9a8);
   const tail=box(model,0,.282,-.30,.052,.055,dog?.22:.30,skin);tail.rotation.x=dog?.28:.81;
   this.feet.push(legs);this.petModels.push(model);this.root.add(model);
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
  this.arm.rotation.z=2.4+.38*Math.sin(this.age*5);
  if(this.remaining<=0){
   this.close();notify('Tier weitergezogen','Die Suche ist vorbei. Es wird wieder eine Gelegenheit geben.');return;
  }
  if(this.carrying)return;
  this.pose();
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
  this.legs.forEach((leg,i)=>leg.rotation.x=moving?Math.sin(this.walkTime*6)*.22*(i?-1:1):0);
  if(this.carrying)this.target.set(p.x,1.17,p.z);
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
  const locations=spots[this.area].points;
  const options=locations.map((_,i)=>i).filter(i=>i!==this.home&&i!==this.lastOwner);
  this.lastOwner=options[Math.floor(Math.random()*options.length)];
  let [x,z]=locations[this.lastOwner];
  for(let ring=1;ring<=8&&!this.free(x,z);ring++){
   const [cx,cz]=locations[this.lastOwner];
   for(let i=0;i<12;i++){
    x=cx+ring*.38*Math.sin(i*Math.PI/6);z=cz+ring*.38*Math.cos(i*Math.PI/6);
    if(this.free(x,z))break;
   }
  }
  this.origin.set(x,0,z);this.turnIn=3;this.heading=Math.random()*Math.PI*2;
  this.owner.rotation.y=this.heading;
  this.owner.position.set(x,0,z);this.owner.visible=true;
  this.root.visible=true;this.pose();
  notify('Haustier auf dem Gelände',(idx===0?'Eine fremde Katze':'Ein fremder Hund')+' wird gesucht. Finde das Tier und bring es zur winkenden Person. Lohn $'+this.reward+'.');
 }
 private pose(){
  const [x,z]=spots[this.area].points[this.home],t=this.age*.91;
  const dx=Math.sin(t)*.74,dz=Math.cos(t*.82)*.48;
  this.root.position.set(x+dx,.006,z+dz);
  this.root.rotation.y=Math.atan2(Math.cos(t)*.74,-Math.sin(t*.82)*.395);
  const idx=this.kind==='Katze'?0:1;
  this.feet[idx].forEach((leg,i)=>leg.rotation.x=Math.sin(this.age*8+(i%2===i%3?0:Math.PI))*.24);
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
  this.kind=s.kind;this.age=s.age;this.heading=s.yaw;this.turnIn=2;
  this.petModels.forEach((model,i)=>model.visible=kinds[i]===s.kind);
  this.origin.set(s.ox,0,s.oz);this.owner.position.set(safe[0],0,safe[1]);
  if(this.origin.distanceTo(this.owner.position)>4)this.origin.copy(this.owner.position);
  this.owner.rotation.y=s.yaw;this.active=this.owner.visible=this.root.visible=true;
  this.pose();
  if(s.carrying)this.pickup();
  this.remaining=s.remaining;
 }
 pickup(){
  if(!this.active||this.carrying)return;
  this.carrying=true;this.remaining=90;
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
  this.timer=115+Math.random()*105;
 }
}
