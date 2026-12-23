import {indicator} from './machine-motion';
import * as T from 'three';
import type {Material} from './intake';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type Cargo={material:Material,volume:number,mesh:T.Object3D};
export const BELT_IN=new T.Vector3(4.56,.88,-8.68);
// Straight outlet ends outside even the largest press casing. A separate,
// adjustable transfer chute bridges the space to its rear opening.
export const METAL_OUTLET_Z=-7.57;
export const pressBack=(tier:number)=>-6.2-(1.56+tier*.36)*.48-.09;
export class Sorter<S extends Cargo>{
 readonly root=new T.Group();
 readonly queue:{item:S,t:number}[]=[];
 readonly capacity=12;
 readonly rollers:T.Mesh[]=[];
 private waiting={metal:0,paper:0};
 get blocked(){return this.waiting.metal>0||this.waiting.paper>0;}
 get waitingMetal(){return this.waiting.metal;}
 get waitingPaper(){return this.waiting.paper;}
 moving=false;
 private vane=new T.Group();
 private lamp;
 private readonly outPaths:Record<'metal'|'paper',T.CurvePath<T.Vector3>>;
 readonly metalChute=new T.Group();
 private pressTier=-1;
 private readonly shape:Shape;
 constructor(scene:T.Scene,box:Shape){
  scene.add(this.root);this.root.name='Sortierband · Rollenstrecke';this.root.visible=false;this.shape=box;
  const color=0x667b98;
  const path=(raw:number[][])=>{
   const out=new T.CurvePath<T.Vector3>();
   for(let i=0;i+1<raw.length;i++){
    const a=new T.Vector3(...raw[i]),b=new T.Vector3(...raw[i+1]);
    const d=b.clone().sub(a),center=a.clone().lerp(b,.5);
    const frame=new T.Group();frame.position.copy(center);frame.rotation.y=Math.atan2(-d.z,d.x);this.root.add(frame);
    box(frame,0,-.15,0,Math.hypot(d.x,d.z)+.12,.12,.63,0x2d3439);
    for(const z of [-.35,.35])box(frame,0,-.07,z,Math.hypot(d.x,d.z)+.12,.12,.054,color);
    const n=Math.ceil(d.length()/.29);
    for(let j=0;j<n;j++){
     const wheel=box(frame,(j/n-.5)*Math.hypot(d.x,d.z),-.081,0,.09,.08,.56,0x7f8992);this.rollers.push(wheel);
    }
    out.add(new T.LineCurve3(a,b));
   }
   return out;
  };
  this.outPaths={
   metal:path([[BELT_IN.x,BELT_IN.y,BELT_IN.z],[1.15,1,-8.68],[.48,1,-8.24],[0,1,-8.12],[0,.99,METAL_OUTLET_Z]]),
   paper:path([[1.15,1,-8.68],[-3.65,1,-8.68],[-4.3,1,-8.03],[-4.3,.90,-6.82]])
  };
  for(const side of [-1,1])box(this.root,1.84,1.34,-8.68+side*.44,.145,.94,.14,color);
  box(this.root,1.84,1.83,-8.68,.24,.18,1.08,0x243951);
  box(this.root,1.48,1.83,-8.68,.78,.13,.23,0x395369);
  this.lamp=indicator(this.root,1.84,1.83,-8.115);
  this.root.add(this.vane);this.vane.position.set(1.15,1.68,-8.68);
  box(this.vane,0,.055,0,.15,.16,.15,0xd9e4ed);
  box(this.vane,-.26,-.04,0,.66,.12,.12,0xffae1e);
  for(const side of [-1,1])box(this.vane,-.505,-.04,side*.08,.25,.125,.07,0xffae1e).rotation.y=side*.79;
  box(this.root,BELT_IN.x,.45,BELT_IN.z,.89,.77,.98,color);
  // Short fixed paper transfer lip, clear of the rear box wall.
  box(this.root,-4.3,.78,-6.66,.78,.12,.20,0x344f63);
  this.root.add(this.metalChute);this.metalChute.name='Metall · Übergabeschacht';
  this.fitPress(0);
 }
 // The conveyor never penetrates the casing when the machine expands.
 fitPress(tier:number){
  if(tier===this.pressTier)return;this.pressTier=tier;this.metalChute.clear();
  const start=METAL_OUTLET_Z+.06,end=pressBack(tier)-.015;
  const length=end-start,center=(start+end)/2;
  if(length<=0)return;
  this.shape(this.metalChute,0,.86,center,1.02,.16,length,0x264658);
  for(const side of [-1,1])this.shape(this.metalChute,side*.49,.97,center,.055,.16,length,0xe6aa48);
 }
 get volume(){return this.queue.reduce((sum,e)=>sum+e.item.volume,0);}
 load(item:S){
  if(this.volume+item.volume>this.capacity||this.queue.some(e=>e.item===item))return false;
  this.queue.push({item,t:-this.queue.length*.115});
  item.mesh.position.copy(BELT_IN).add(new T.Vector3(.06,0,this.queue.length%3*.15));
  return true;
 }
 update(dt:number,accept:(s:S)=>boolean,click?:()=>void){
  const next=this.queue.find(e=>e.t<=1.75);
  const goal=!next?Math.PI/4:next.item.material==='paper'?0:Math.PI/2;
  this.vane.rotation.y+=T.MathUtils.clamp(goal-this.vane.rotation.y,-dt*9,dt*9);
  let moving=false,metalWaiting=0,paperWaiting=0;
  for(let i=0;i<this.queue.length;){
   const entry=this.queue[i],paper=entry.item.material==='paper';
   const max=paper?4.35:2.55,turn=1.75;
   if(entry.t<turn&&entry.t+dt>=turn)click?.();
   if(entry.t<max){entry.t=Math.min(max,entry.t+dt);moving=true;}
   const point=paper&&entry.t>turn?
    this.outPaths.paper.getPointAt(Math.min(1,(entry.t-turn)/(max-turn))):
    this.outPaths.metal.getPointAt(paper?Math.max(0,entry.t)/turn*(this.outPaths.metal.curves[0].getLength()/this.outPaths.metal.getLength()):Math.max(0,entry.t)/max);
   entry.item.mesh.position.copy(point).add(new T.Vector3(0,.045+(entry.item.volume>=4?.26:0),0));
   if(entry.t>=max){
    if(accept(entry.item)){this.queue.splice(i,1);continue;}
    if(paper)paperWaiting++;else metalWaiting++;
   }
   i++;
  }
  if(moving)for(const roller of this.rollers)roller.rotation.z+=dt*7;
  this.waiting.metal=metalWaiting;this.waiting.paper=paperWaiting;this.moving=moving;this.lamp(moving,!this.queue.length,this.blocked);
 }
}
