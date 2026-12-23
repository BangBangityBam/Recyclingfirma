import {Kit,gold} from './enamel';
import {mould} from './enamel';
import {indicator} from './machine-motion';
import {roller,spin} from './round-motion';
import * as T from 'three';
import {cargoBounds} from './cargo-layout';
import type {Material} from './intake';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type Cargo={material:Material,volume:number,mesh:T.Object3D};
function trackOrientation(tangent:T.Vector3){
 const along=tangent.clone().normalize(), across=along.clone().cross(new T.Vector3(0,1,0)).normalize(), up=across.clone().cross(along);
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(along,up,across));
}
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
 private readonly rollerSections:{input:T.Mesh[];metal:T.Mesh[];paper:T.Mesh[]}={input:[],metal:[],paper:[]};
 private readonly gap=.020;
 private readonly turn=1.75;
 private readonly platformEnd=BELT_IN.x+.445;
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
  box=mould(box);
  scene.add(this.root);this.root.name='Sortierband · Rollenstrecke';this.root.visible=false;this.shape=box;
  const color=0x0f85a2;
  const path=(raw:number[][],branch:'metal'|'paper')=>{
   const out=new T.CurvePath<T.Vector3>();
   for(let i=0;i+1<raw.length;i++){
    const a=new T.Vector3(...raw[i]),b=new T.Vector3(...raw[i+1]);
    const d=b.clone().sub(a),center=a.clone().lerp(b,.5);
    const frame=new T.Group();frame.position.copy(center);frame.quaternion.copy(trackOrientation(d));this.root.add(frame);
    box(frame,0,-.15,0,d.length()+.12,.12,.63,0x2d3439);
    for(const z of [-.35,.35])box(frame,0,-.07,z,d.length()+.12,.12,.054,color);
    const rail=new Kit();
    for(const side of [-1,1]){
     const n=Math.max(1,Math.floor(d.length()/.44));
     for(let k=0;k<n;k++)rail.add('pin',((k+.5)/n-.5)*d.length(),-.07,side*.381,.075,.021,.075,gold,Math.PI/2);
    }
    rail.finish(frame,'Band · Rollenlager');
    // Legs follow the actual floor-to-track height, not a single
    // pedestal at the far end of a floating multi-metre conveyor.
    if(d.length()>.85){
     const direction=d.clone().setY(0).normalize(),normal=new T.Vector3(-direction.z,0,direction.x);
     const count=Math.max(1,Math.ceil(d.length()/1.65));
     for(let j=0;j<count;j++)for(const side of [-1,1]){
      const p=a.clone().lerp(b,(j+.5)/count).addScaledVector(normal,side*.255);
      const top=p.y-.209;
      const post=box(this.root,p.x,top/2,p.z,.104,top,.104,color);post.name='Sortierband · Stütze';
      box(this.root,p.x,.025,p.z,.24,.05,.24,0x344653);
     }
    }
    const n=Math.ceil(d.length()/.29);
    for(let j=0;j<n;j++){
     const wheel=roller(frame,((j+.5)/n-.5)*d.length(),-.081,0,.08,.56);this.rollers.push(wheel);this.rollerSections[branch==='metal'&&i===0?'input':branch].push(wheel);
    }
    out.add(new T.LineCurve3(a,b));
   }
   return out;
  };
  this.outPaths={
   metal:path([[BELT_IN.x,BELT_IN.y,BELT_IN.z],[1.15,1,-8.68],[.48,1,-8.24],[0,1,-8.12],[0,.99,METAL_OUTLET_Z]],'metal'),
   paper:path([[1.15,1,-8.68],[-3.65,1,-8.68],[-4.3,1,-8.03],[-4.3,.90,-6.82]],'paper')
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
  for(const side of [-1,1])this.shape(this.metalChute,side*.49,.995,center,.055,.11,length,0xe6aa48);
 }
 get volume(){return this.queue.reduce((sum,e)=>sum+e.item.volume,0);}
 private end(item:S){return item.material==='paper'?4.35:2.55;}
 private common(){return this.outPaths.metal.curves[0].getLength()/this.outPaths.metal.getLength();}
 private placement(bounds:T.Box3,t:number,paper:boolean){
  const common=this.common(),track=paper&&t>this.turn?this.outPaths.paper:this.outPaths.metal;
  const max=paper?4.35:2.55;
  const u=t<=this.turn?Math.max(0,t)/this.turn*common:paper?(t-this.turn)/(max-this.turn):common+(1-common)*(t-this.turn)/(max-this.turn);
  let point=track.getPointAt(T.MathUtils.clamp(u,0,1)),tangent=track.getTangentAt(T.MathUtils.clamp(u,0,1));
  if(t<0){
   // The existing .89 m feed pedestal is a genuine, single-layer
   // extension to the inlet. Negative progress is a physical position.
   point=BELT_IN.clone();point.x-=t*this.outPaths.metal.curves[0].getLength()/this.turn;
   point.y=.876;tangent=new T.Vector3(-1,0,0);
  }
  const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  const trackRotation=trackOrientation(tangent);
  // Put the short dimension along travel if the wide dimension fits
  // between the rails. Large stock retains its previous narrow profile.
  const turnItem=size.x>=size.z?size.x<=.64: size.z>.64;
  const q=trackRotation.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),turnItem?Math.PI/2:0));
  const support=new T.Vector3(0,-.041-bounds.min.y,0).applyQuaternion(trackRotation);
  center.y=0;const position=point.clone().add(support).sub(center.applyQuaternion(q));
  const box=bounds.clone().applyMatrix4(new T.Matrix4().compose(position,q,new T.Vector3(1,1,1)));
  // Reserve the swept turning footprint before reaching a bend. Without
  // approach clearance a follower can sit directly behind a square item
  // and prevent that item from rotating through the diverter forever.
  const inlet=this.outPaths.metal.curves[0].getLength();
  const branch=paper?this.outPaths.paper.curves:this.outPaths.metal.curves.slice(1);
  let distance=t<=this.turn?t/this.turn*inlet:inlet+(t-this.turn)/(max-this.turn)*branch.reduce((n,c)=>n+c.getLength(),0);
  let edge=inlet,near=Math.abs(distance-edge);
  for(const curve of branch.slice(0,-1)){edge+=curve.getLength();near=Math.min(near,Math.abs(distance-edge));}
  const reserve=1-T.MathUtils.smoothstep(near,.24,.85),radius=Math.hypot(size.x,size.z)/2+size.y*.06+.004;
  const collision=box.clone(),extent=box.getSize(new T.Vector3());
  collision.expandByVector(new T.Vector3(Math.max(0,radius-extent.x/2)*reserve,0,Math.max(0,radius-extent.z/2)*reserve));
  return {position,q,box,collision};
 }
 private pose(item:S,t:number){return this.placement(cargoBounds(item.mesh),t,item.material==='paper');}
 private apply(item:S,pose:ReturnType<Sorter<S>['pose']>){
  item.mesh.scale.setScalar(1);item.mesh.quaternion.copy(pose.q);item.mesh.position.copy(pose.position);
 }
 private intersects(a:T.Box3,b:T.Box3){
  return a.min.x<b.max.x+this.gap&&a.max.x>b.min.x-this.gap&&a.min.z<b.max.z+this.gap&&a.max.z>b.min.z-this.gap;
 }
 private follows(other:{item:S,t:number},item:S){
  // A branch-local FIFO after the fork; everyone shares one FIFO on
  // the common inlet. Crossing trajectories still get geometric checks.
  return other.item.material===item.material||other.t<=this.turn;
 }
 private inlet(bounds:T.Box3,paper:boolean){
  const boxes=this.queue.filter(e=>e.t<.65).map(e=>this.pose(e.item,e.t).collision);
  const last=this.queue.filter(e=>e.t<=this.turn).at(-1);
  // Search only the existing infeed platform, never teleport another
  // object forward merely because the player dumps another piece.
  for(let t=0;t>=-.25;t-=.005){
   if(last&&t>=last.t)continue;
   const p=this.placement(bounds,t,paper);
   if(p.box.max.x>this.platformEnd-.001||p.box.min.z<BELT_IN.z-.485||p.box.max.z>BELT_IN.z+.485)continue;
   if(boxes.every(b=>!this.intersects(p.collision,b)))return t;
  }
  return undefined;
 }
 get inletFree(){return this.volume<this.capacity&&this.inlet(new T.Box3(new T.Vector3(-.11,-.12,-.115),new T.Vector3(.11,.12,.115)),false)!==undefined;}
 canLoad(item:S){
  return (item.material==='metal'||item.material==='paper')&&this.volume+item.volume<=this.capacity&&!this.queue.some(e=>e.item===item)&&this.inlet(cargoBounds(item.mesh),item.material==='paper')!==undefined;
 }
 load(item:S){
  if((item.material!=='metal'&&item.material!=='paper')||this.volume+item.volume>this.capacity||this.queue.some(e=>e.item===item))return false;
  const t=this.inlet(cargoBounds(item.mesh),item.material==='paper');if(t===undefined)return false;
  this.queue.push({item,t});this.apply(item,this.pose(item,t));return true;
 }
 // Old snapshots kept every sorter item but not its progress. Migrate
 // those queues front-to-back onto their actual two tracks. New snapshots
 // retain the exact progress, including the short inlet pedestal.
 restore(item:S,progress?:number){
  if((item.material!=='metal'&&item.material!=='paper')||this.volume+item.volume>this.capacity||this.queue.some(e=>e.item===item))return false;
  const boxes=this.queue.map(e=>this.pose(e.item,e.t).collision),clear=(t:number)=>{
   const p=this.pose(item,t);
   return Number.isFinite(t)&&t>=-.25&&t<=this.end(item)&&p.box.max.x<=this.platformEnd-.001&&
    !this.queue.some(e=>this.follows(e,item)&&t>=e.t)&&boxes.every(b=>!this.intersects(p.collision,b));
  };
  let t=progress;
  if(t===undefined||!clear(t)){
   t=undefined;for(let v=this.end(item);v>=-.25;v-=.01)if(clear(v)){t=v;break;}
  }
  if(t===undefined)return false;
  this.queue.push({item,t});this.apply(item,this.pose(item,t));return true;
 }
 update(dt:number,accept:(s:S)=>boolean,click?:()=>void){
  const running={input:false,metal:false,paper:false};let moving=false;
  let remaining=Math.max(0,dt);
  do{
   const step=Math.min(.05,remaining);remaining-=step;
   // Previous positions of followers are also blockers. This matters when
   // two perpendicular branch paths converge briefly at the switch.
   const placed=new Map(this.queue.map(e=>[e,this.pose(e.item,e.t)]));
   for(let i=0;i<this.queue.length;){
    const entry=this.queue[i],paper=entry.item.material==='paper',max=this.end(entry.item),old=entry.t;
    let goal=Math.min(max,old+step);
    for(const ahead of this.queue.slice(0,i))if(this.follows(ahead,entry.item))goal=Math.min(goal,ahead.t);
    goal=Math.max(old,goal);
    const free=(p:ReturnType<Sorter<S>['pose']>)=>[...placed].every(([e,q])=>e===entry||!this.intersects(p.collision,q.collision));
    let pose=this.pose(entry.item,goal);
    if(goal>old&&!free(pose)){
     let lo=old,hi=goal;
     for(let j=0;j<9;j++){const mid=(lo+hi)/2;if(free(this.pose(entry.item,mid)))lo=mid;else hi=mid;}
     goal=lo;pose=this.pose(entry.item,goal);
    }
    if(goal>old+1e-6){
     moving=true;if(old<this.turn)running.input=true;if(goal>this.turn)running[paper?'paper':'metal']=true;
     if(old<=this.turn&&goal>this.turn)click?.();
    }
    entry.t=goal;this.apply(entry.item,pose);placed.set(entry,pose);
    if(goal>=max-1e-8&&accept(entry.item)){placed.delete(entry);this.queue.splice(i,1);continue;}
    i++;
   }
  }while(remaining>1e-8);
  // Directly driving on the fork can also have a head already in a short
  // branch. Point the diverter at its next actual upstream arrival.
  const next=this.queue.find(e=>e.t<=this.turn),goal=!next?Math.PI/4:next.item.material==='paper'?0:Math.PI/2;
  this.vane.rotation.y+=T.MathUtils.clamp(goal-this.vane.rotation.y,-dt*9,dt*9);
  for(const section of ['input','metal','paper'] as const)if(running[section])for(const wheel of this.rollerSections[section])spin(wheel,-dt*27);
  this.waiting.metal=this.queue.filter(e=>e.item.material==='metal'&&e.t>=this.end(e.item)-1e-8).length;
  this.waiting.paper=this.queue.filter(e=>e.item.material==='paper'&&e.t>=this.end(e.item)-1e-8).length;
  this.moving=moving;this.lamp(moving,!this.queue.length,this.blocked);
 }
}
