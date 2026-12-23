import {hydraulics,stroke} from './machine-motion';
import * as T from 'three';
import {CargoLayout,cargoBounds} from './cargo-layout';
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
 private packing=new CargoLayout();
 private readonly bed={minX:-.64,maxX:.64,minZ:-.50,maxZ:.55,floor:.49};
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
 get progress(){return this.running?this.elapsed/this.seconds:0;}
 restoreProgress(progress:number){
  if(!Number.isFinite(progress)||progress<0||progress>=1||!this.start())return false;
  this.elapsed=progress*this.seconds;return true;
 }
 // Both lines use the same local bed geometry. The plastic line faces the
 // opposite direction, so the load placement follows its actual transform.
 repack(scale=1){
  let top=this.bed.floor;
  for(const p of this.packing.arrange(this.queue,this.bed)){
   p.mesh.scale.y=scale;
   p.mesh.position.copy(this.root.localToWorld(new T.Vector3(p.x,this.bed.floor+(p.y-this.bed.floor)*scale,p.z)));
   p.mesh.rotation.set(0,this.root.rotation.y+p.yaw,0);
   top=Math.max(top,p.mesh.position.y+cargoBounds(p.mesh).max.y*scale);
  }
  return top;
 }
 receive(s:S,manual=false){
  if((s.material!==this.accepts&&(!manual||s.kind>=8))||this.full||this.running||this.queue.includes(s))return false;
  this.queue.push(s);this.repack();return true;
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
  const top=this.repack(1-.76*T.MathUtils.smoothstep(p,.31,.55));
  this.ram.position.y=Math.max(1.50-squeeze*.78,top+this.ram.scale.y/2);
  const cue=this.drive(p===1?0:p,false);if(cue)play?.(cue);
  if(p<1)return [];
  this.running=false;this.ram.position.y=1.50;return this.queue.splice(0);
 }
}
