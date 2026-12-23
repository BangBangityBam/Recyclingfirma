import * as T from 'three';
import {roller,spin} from './round-motion';
import {miniPiece,miniBin} from './mini-art';
import {cargoBounds} from './cargo-layout';
import {factoryModel} from './factory-art';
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
 private readonly bottom:number[]=[];
 private readonly beacons:T.Mesh<T.BoxGeometry,T.MeshBasicMaterial>[]=[];
 private readonly reject=new T.Vector3(0,.334,3.20);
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
 private toss:{kind:number;to:number;from:T.Vector3;rotation:T.Quaternion;t:number}|null=null;
 constructor(box:Shape,private onFinish:(cash:number,won:boolean)=>void,private random=()=>Math.random()){
  const scene=this.scene;
  scene.background=new T.Color(0x26383a);
  scene.add(new T.HemisphereLight(0xfffff1,0x667475,2.3));
  const sun=new T.DirectionalLight(0xffeee0,1.65);sun.position.set(-4,10,7);scene.add(sun,this.camera);
  box(scene,0,-.14,-.26,13,.28,12.4,0x4a5b58).userData.shell=true;
  box(scene,0,.40,-.70,2.00,.54,7.86,0x343e44);
  for(const x of [-.83,.83])for(const z of [-3.9,-1.62,.64,2.46]){
   box(scene,x,.14,z,.17,.28,.18,0x526769);
   box(scene,x,.026,z,.31,.052,.31,0x233b40);
  }
  for(const x of [-.9,.9]){
   box(scene,x,.48,-.70,.085,.105,7.54,0xe3ac4b);
   factoryModel(scene,'structure-yellow-high',x,.025,2.48,.12,.50,.17,0,0xe5b35a);
  }
  factoryModel(scene,'hopper-square',0,.755,-5.05,1.93,.68,.72,0,0x7d936f);
  // Low reject tray at the discharge catches missed parts.
  box(scene,0,.12,3.23,1.90,.24,.86,0x4a6061);
  box(scene,0,.285,3.23,1.60,.09,.66,0x2d4147);
  for(const side of [-1,1])box(scene,side*.88,.46,3.23,.12,.42,.82,0xe5af48);
  box(scene,0,.46,3.61,1.78,.42,.12,0xe5af48);
  for(const x of [-.96,.96])box(scene,x,.72,-.70,.12,.20,7.86,0x6e8b86);
  for(let i=0;i<29;i++)this.rollers.push(roller(scene,0,.698,-4.40+i*.261,.09,1.79,'x'));
  for(const x of [-.93,.93])box(scene,x,.056,2.26,.11,.06,1.12,0xdcb36a);
  box(scene,0,.069,3.25,1.95,.075,.12,0xedc672);
  for(let i=0;i<6;i++){
   const side=i<3?-1:1,z=2.20-(i%3)*2.12,x=side*2.45;
   this.anchors.push(new T.Vector3(x,.86,z));
   this.beacons.push(miniBin(scene,box,x,z,paints[i],MINI_NAMES[i],i) as T.Mesh<T.BoxGeometry,T.MeshBasicMaterial>);
  }
  for(let i=0;i<6;i++){
   const g=new T.Group();scene.add(g);this.objects.push(g);g.visible=false;
   miniPiece(g,i,box);this.bottom.push(cargoBounds(g).min.y);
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
  this.toss={kind:this.kind,to:index,from:this.objects[this.kind].position.clone(),rotation:this.objects[this.kind].quaternion.clone(),t:0};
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
  // Stay on the actual roller crown, including thin paper, cans and tall
  // bottles. Constant height no longer leaves thin scraps levitating.
  g.position.set(Math.sin(this.kind*1.7)*.18,.743-this.bottom[this.kind],-4.38+6.92*progress);
  g.rotation.set(0,this.kind*.85+Math.sin(progress*Math.PI)*.18,0);
  for(let i=0;i<this.beacons.length;i++){
   this.beacons[i].material.color.setHex(this.destination===i&&this.feedback!==0?(this.feedback>0?0x77eea5:0xff795f):0x627b7e);
  }
  const toss=this.toss;
  if(toss&&this.open){
   const f=Math.min(1,toss.t/.34),entry=this.objects[toss.kind];
   const target=toss.to<0?this.reject:this.anchors[toss.to];
   entry.position.copy(toss.from).lerp(target,f);
   // First clear the rim, then drop through the open mouth. Rotation is a
   // deterministic function of elapsed progress, never accumulated each frame.
   entry.position.y+=(toss.to<0?.48:1.10)*Math.sin(Math.PI*f)-(toss.to<0?0:.46)*f;
   entry.quaternion.copy(toss.rotation).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),f*1.2));
   entry.visible=true;
  }
 }
}
