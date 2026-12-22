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
 readonly target=new T.Vector3();
 timer=55+Math.random()*37;
 remaining=0;
 active=false;
 rescued=0;
 kind:typeof kinds[number]='Katze';
 private age=0;private home=0;private area=0;private last=-1;private lastArea=-1;private hinted=false;
 private feet:T.Group[][]=[];
 constructor(scene:T.Scene,box:Shape){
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
  if(this.remaining<=0){
   this.close();notify('Tier weitergezogen','Die Suche ist vorbei. Es wird wieder eine Gelegenheit geben.');return;
  }
  if(expanded&&!this.hinted&&this.age>=18){
   this.hinted=true;
   notify('Hinweis zur Tiersuche','Zuletzt '+spots[this.area].area+' gesichtet.');
  }
  this.pose();
 }
 private show(notify:(title:string,body:string)=>void,expanded:boolean){
  this.active=true;this.remaining=expanded?60:45;this.age=0;this.hinted=false;
  const idx=Math.floor(Math.random()*kinds.length);
  this.kind=kinds[idx];this.petModels.forEach((model,i)=>model.visible=i===idx);
  this.area=expanded?Math.floor(Math.random()*spots.length):0;
  const choices=spots[this.area].points;
  const last=this.lastArea===this.area?this.last:-1;
  this.home=last<0?Math.floor(Math.random()*choices.length):(last+1+Math.floor(Math.random()*(choices.length-1)))%choices.length;
  this.last=this.home;this.lastArea=this.area;
  this.root.visible=true;this.pose();
  notify('Haustier auf dem Gelände',(idx===0?'Eine fremde Katze':'Ein fremder Hund')+' wurde gesichtet. Du hast '+this.remaining+' Sekunden Zeit.');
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
 rescue(){
  if(!this.active)return 0;
  const reward=this.kind==='Katze'?8:10;
  this.rescued++;this.close();return reward;
 }
 private close(){
  this.active=false;this.root.visible=false;this.remaining=0;
  this.timer=115+Math.random()*105;
 }
}
