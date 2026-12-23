import {indicator} from './machine-motion';
import {roller,spin} from './round-motion';
import * as T from 'three';
import {cargoBounds,CargoLayout} from './cargo-layout';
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
 private readonly staging=new CargoLayout();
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
  const path=(raw:number[][],branch:'metal'|'paper')=>{
   const out=new T.CurvePath<T.Vector3>();
   for(let i=0;i+1<raw.length;i++){
    const a=new T.Vector3(...raw[i]),b=new T.Vector3(...raw[i+1]);
    const d=b.clone().sub(a),center=a.clone().lerp(b,.5);
    const frame=new T.Group();frame.position.copy(center);frame.quaternion.copy(trackOrientation(d));this.root.add(frame);
    box(frame,0,-.15,0,d.length()+.12,.12,.63,0x2d3439);
    for(const z of [-.35,.35])box(frame,0,-.07,z,d.length()+.12,.12,.054,color);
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
  const running={input:false,metal:false,paper:false};
  for(let i=0;i<this.queue.length;){
   const entry=this.queue[i],paper=entry.item.material==='paper';
   const max=paper?4.35:2.55,turn=1.75;
   if(entry.t<turn&&entry.t+dt>=turn)click?.();
   if(entry.t<max){const before=entry.t;entry.t=Math.min(max,entry.t+dt);moving=true;
    if(before<turn)running.input=true;
    if(entry.t>turn)running[paper?'paper':'metal']=true;
   }
   if(entry.t<0){i++;continue;}

   const track=paper&&entry.t>turn?this.outPaths.paper:this.outPaths.metal;
   const common=this.outPaths.metal.curves[0].getLength()/this.outPaths.metal.getLength();
   const u=entry.t<=turn?Math.max(0,entry.t)/turn*common:
    paper?Math.min(1,(entry.t-turn)/(max-turn)):common+(1-common)*Math.min(1,(entry.t-turn)/(max-turn));
   const point=track.getPointAt(u),tangent=track.getTangentAt(u);
   // Align the longitudinal axis of the real item to the track. The old
   // fixed centre height made paper hover and tall scrap sink into rollers.
   const mesh=entry.item.mesh,bounds=cargoBounds(mesh),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
   const trackRotation=trackOrientation(tangent);
   const turnItem=size.z>size.x?Math.PI/2:0;
   mesh.quaternion.copy(trackRotation).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),turnItem));
   mesh.scale.setScalar(1);
   const support=new T.Vector3(0,-.041-bounds.min.y,0).applyQuaternion(trackRotation);
   center.y=0;mesh.position.copy(point).add(support).sub(center.applyQuaternion(mesh.quaternion));
   if(entry.t>=max){
    if(accept(entry.item)){this.queue.splice(i,1);continue;}
    if(paper)paperWaiting++;else metalWaiting++;
   }
   i++;
  }
  // Waiting entries use the actual inlet platform instead of all clamping
  // to the same first roller and drawing on top of one another.
  const pending=this.queue.filter(e=>e.t<0).map(e=>e.item);
  for(const p of this.staging.arrange(pending,{minX:BELT_IN.x-.43,maxX:BELT_IN.x+.43,minZ:BELT_IN.z-.46,maxZ:BELT_IN.z+.46,floor:.835})){
   p.mesh.scale.setScalar(1);p.mesh.rotation.set(0,p.yaw,0);p.mesh.position.set(p.x,p.y,p.z);
  }
  // Independent drives: only the branch carrying a moving load turns.
  for(const section of ['input','metal','paper'] as const)if(running[section])for(const wheel of this.rollerSections[section])spin(wheel,-dt*27);
  this.waiting.metal=metalWaiting;this.waiting.paper=paperWaiting;this.moving=moving;this.lamp(moving,!this.queue.length,this.blocked);
 }
}
