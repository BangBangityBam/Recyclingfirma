import {hydraulics,stroke} from './machine-motion';
import * as T from 'three';
export const FIBER_DOCK={x:70.75,z:3.54};
export const PLASTIC_DOCK={x:70.50,z:11.32};
export const INDUSTRY_SUPPLY={x:52.35,z:3.85};
export const INDUSTRY_SUPPLY_WAIT=20;
type Material='paper'|'plastic';
type Stock={material:string;kind:number;mesh:T.Object3D};
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export class ResidueLine<S extends Stock>{
 readonly root=new T.Group();
 readonly queue:S[]=[];
 readonly capacity=3;
 readonly point:T.Vector3;
 readonly ram:T.Mesh;
 private drive;
 private elapsed=0;
 running=false;
 constructor(scene:T.Object3D,box:Shape,readonly accepts:Material,x:number,z:number,color:number){
  this.point=new T.Vector3(x,.82,z);scene.add(this.root);this.root.position.set(x,0,z);
  if(accepts==='plastic')this.root.rotation.y=Math.PI;
  box(this.root,0,.12,0,1.95,.24,1.66,0x4e5d55);
  box(this.root,0,.31,0,1.54,.36,1.26,color);
  for(const side of [-1,1])box(this.root,side*.78,.58,0,.13,.60,1.33,color);
  box(this.root,0,.92,-.62,1.55,1.84,.13,color);
  box(this.root,0,1.84,0,1.68,.22,1.39,color);
  this.ram=box(this.root,0,1.50,.02,1.31,.18,1.08,0xa5a89a);
  for(const x of [-.78,.78])box(this.root,x,1.31,.29,.13,.9,.17,0x526680);
  this.drive=hydraulics(this.root,box,this.ram,1.73,1);
  box(this.root,0,.32,.68,.50,.11,.075,0xe7cc85);
 }
 get full(){return this.queue.length>=this.capacity;}
 get label(){return this.accepts==='paper'?'Papier/Karton':'Kunststoff';}
 get seconds(){return this.accepts==='paper'?2.05:2.55;}
 slot(i:number){return this.point.clone().add(new T.Vector3((i-1)*.39,-.13,this.accepts==='plastic'?-.08:.08));}
 receive(s:S,manual=false){
  if((s.material!==this.accepts&&(!manual||s.kind>=8))||this.full||this.running||this.queue.includes(s))return false;
  const i=this.queue.length;this.queue.push(s);
  s.mesh.position.copy(this.slot(i));
  s.mesh.rotation.set(.15,i*.57,.12);return true;
 }
 start(){
  if(!this.full||this.running)return false;
  this.elapsed=0;this.running=true;return true;
 }
 update(dt:number,play?:(key:string)=>void):S[]{
  if(!this.running)this.drive(0,this.full);
  if(!this.running)return [];
  this.elapsed+=dt;
  const p=Math.min(1,this.elapsed/this.seconds);
  const squeeze=stroke(p);
  this.ram.position.y=1.50-squeeze*.78;
  const cue=this.drive(p===1?0:p,false);if(cue)play?.(cue);
  const compression=T.MathUtils.smoothstep(p,.31,.55);
  for(const s of this.queue){
   s.mesh.scale.y=1-.76*compression;
   s.mesh.position.y=.49+.20*s.mesh.scale.y;
  }
  if(p<1)return [];
  this.running=false;this.ram.position.y=1.50;return this.queue.splice(0);
 }
}
