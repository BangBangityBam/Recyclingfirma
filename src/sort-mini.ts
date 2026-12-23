import * as T from 'three';
import {roller,spin} from './round-motion';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export const MINI_PANEL={x:59.8,z:3.47};
export const MINI_NAMES=['Stahl','Alu','Kunststoff','Papier','Karton','Glas'] as const;
const paints=[0x667383,0xb4bcca,0x4bb9a5,0xdfdfc4,0xcb9462,0x629d63];
const STANDARD={speed:2.10,goal:10,limit:22,cap:20,bonus:0}, FAST={speed:1.62,goal:12,limit:24,cap:26,bonus:10};
export class SortMini{
 readonly scene=new T.Scene();
 readonly camera=new T.PerspectiveCamera(57,1,.035,70);
 readonly anchors:T.Vector3[]=[];
 readonly rollers:T.Mesh[]=[];
 private readonly objects:T.Group[]=[];
 open=false;
 running=false;
 fast=false;
 won=false;
 combo=0;
 best=0;
 correct=0;
 attempted=0;
 earnings=0;
 destination=-1;
 feedback=0;
 kind=0;
 age=0;
 private cooldown=0;
 private bag:number[]=[];
 private last=-1;
 private toss:{kind:number;to:number;from:T.Vector3;t:number}|null=null;
 constructor(box:Shape,private onFinish:(cash:number,won:boolean)=>void,private random=()=>Math.random()){
  const scene=this.scene;
  scene.background=new T.Color(0x26383a);
  scene.add(new T.HemisphereLight(0xfffff1,0x667475,2.3));
  const sun=new T.DirectionalLight(0xffeee0,1.65);sun.position.set(-4,10,7);scene.add(sun,this.camera);
  box(scene,0,-.14,-.26,13,.28,12.4,0x4a5b58).userData.shell=true;
  box(scene,0,.40,-.70,2.00,.54,7.86,0x343e44);
  for(const x of [-.96,.96])box(scene,x,.72,-.70,.12,.20,7.86,0x6e8b86);
  for(let i=0;i<29;i++)this.rollers.push(roller(scene,0,.698,-4.40+i*.261,.09,1.79,'x'));
  for(const x of [-.93,.93])box(scene,x,.056,2.26,.11,.06,1.12,0xdcb36a);
  box(scene,0,.069,3.25,1.95,.075,.12,0xedc672);
  for(let i=0;i<6;i++){
   const side=i<3?-1:1,z=2.20-(i%3)*2.12,x=side*2.45;
   this.anchors.push(new T.Vector3(x,.86,z));
   const c=paints[i];
   box(scene,x,.12,z,1.58,.24,1.38,c);
   for(const s of [-1,1]){
    box(scene,x+s*.735,.54,z,.13,.88,1.38,c);
    box(scene,x,.54,z+s*.62,1.45,.88,.14,c);
    box(scene,x+s*.76,.99,z,.17,.14,1.46,0x2d353c);
    box(scene,x,.99,z+s*.66,1.45,.14,.17,0x2d353c);
   }
   box(scene,x,.26,z,1.31,.18,1.08,0x272d32);
   box(scene,x,.60,z-.57,1.28,.58,.05,0x30363b);
  }
  for(let i=0;i<6;i++){
   const g=new T.Group();scene.add(g);this.objects.push(g);g.visible=false;
   const b=(x:number,y:number,z:number,w:number,h:number,d:number,c=paints[i])=>box(g,x,y,z,w,h,d,c);
   if(i===0){b(0,0,0,.66,.34,.53);b(0,.19,0,.38,.10,.37,0x434c5b);for(const x of [-.31,.31])b(x,.04,0,.17,.28,.17);}
   if(i===1){b(0,0,0,.37,.40,.31);b(0,.22,0,.39,.055,.33,0xd8e0dd);b(0,.06,.16,.35,.115,.026,0x756d8f);}
   if(i===2){b(0,-.10,0,.37,.35,.29);b(0,.14,0,.21,.16,.22);b(0,.26,0,.21,.096,.22,0xe6d6a1);b(0,-.09,.154,.36,.09,.023,0x82d7cf);}
   if(i===3){b(-.05,-.05,0,.62,.065,.44);b(.031,.018,.045,.62,.065,.42,0xf2eddb).rotation.y=.27;for(const z of [-.08,.03,.13])b(.015,.054,z,.35,.012,.018,0x7e8a88);}
   if(i===4){b(0,.01,0,.64,.38,.49);b(0,.208,0,.135,.021,.491,0xe5be82);b(.13,.01,.254,.19,.10,.02,0xdec895);}
   if(i===5){b(0,-.095,0,.30,.31,.27);b(0,.12,0,.16,.22,.16);b(0,.26,0,.173,.07,.17,0x556e48);b(0,-.06,.143,.27,.15,.023,0xd8bb82);}
  }
  this.resize(1.6);this.sync();
 }
 get settings(){return this.fast?FAST:STANDARD;}
 get ready(){return this.running&&this.cooldown<=0&&this.age>=this.settings.speed*.58;}
 begin(fast=false){
  this.open=true;this.running=true;this.fast=fast;this.won=false;this.combo=this.best=this.correct=this.attempted=this.earnings=0;
  this.destination=-1;this.feedback=0;this.last=-1;this.toss=null;this.bag=[];this.nextPiece();this.sync();
 }
 close(){this.open=false;this.running=false;}
 resize(aspect:number){
  this.camera.aspect=aspect;
  this.camera.fov=aspect<.86?68:57;
  this.camera.position.set(0,aspect<.86?11.1:8.75,aspect<.86?12.6:8.74);
  this.camera.lookAt(0,0,-.43);this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld();
 }
 private nextPiece(){
  if(!this.bag.length){
   this.bag=[0,1,2,3,4,5];
   for(let i=5;i>0;i--){const j=Math.floor(this.random()*(i+1));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}
   if(this.bag[5]===this.last)[this.bag[0],this.bag[5]]=[this.bag[5],this.bag[0]];
  }
  this.kind=this.bag.pop()!;this.last=this.kind;this.age=0;this.cooldown=.20;
 }
 choose(index:number){
  if(!this.ready||index<0||index>5||!Number.isInteger(index))return false;
  this.score(index);return true;
 }
 private score(index:number){
  if(!this.running)return;
  this.attempted++;
  const right=index===this.kind;
  this.destination=index;this.feedback=right?.35:-.37;
  if(index>=0)this.toss={kind:this.kind,to:index,from:this.objects[this.kind].position.clone(),t:0};
  if(right){
   this.correct++;this.combo++;this.best=Math.max(this.best,this.combo);
   const value=this.combo<2?1:this.combo<5?2:3;
   this.earnings=Math.min(this.settings.cap,this.earnings+value);
  }else this.combo=0;
  if(this.combo>=this.settings.goal||this.attempted>=this.settings.limit){
   this.won=this.combo>=this.settings.goal;this.running=false;this.sync();
   if(this.won)this.earnings+=this.settings.bonus;
   this.onFinish(this.earnings,this.won);return;
  }
  this.nextPiece();this.sync();
 }
 update(dt:number){
  if(!this.open)return;
  if(this.toss){this.toss.t+=dt;if(this.toss.t>=.34)this.toss=null;}
  this.feedback=Math.sign(this.feedback)*Math.max(0,Math.abs(this.feedback)-dt);
  if(!this.running){this.sync();return;}
  if(this.cooldown>0)this.cooldown-=dt;
  else this.age+=dt;
  if(this.age>=this.settings.speed+.65){this.score(-1);return;}
  for(const wheel of this.rollers)spin(wheel,dt*(this.fast?36:27));
  this.sync();
 }
 private sync(){
  const progress=Math.min(1,this.age/this.settings.speed);
  this.objects.forEach((g,i)=>{g.visible=this.open&&this.running&&this.kind===i;});
  const g=this.objects[this.kind];
  g.position.set(Math.sin(this.kind*1.7)*.18,1.03,-4.38+6.92*progress);
  g.rotation.set(Math.cos(progress*3)*.18,this.kind*.85+progress*.8,.08);
  const toss=this.toss;
  if(toss&&this.open){
   const f=Math.min(1,toss.t/.34),entry=this.objects[toss.kind];
   entry.position.copy(toss.from).lerp(this.anchors[toss.to],f);
   entry.position.y+=Math.sin(Math.PI*f)*.87;entry.rotation.y+=f*.9;
   entry.visible=true;
  }
 }
}
