import {hydraulics,stroke} from './machine-motion';
import * as T from 'three';
import {CargoLayout,cargoBounds} from './cargo-layout';
import {factoryModel} from './factory-art';
import {hydraulicCylinder} from './round-motion';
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
 private gauge=new T.Group();
 private fan=new T.Group();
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
  // Separate rear cladding bays retain the original outer dimensions
  // while preventing a broad Canvas face from overpainting a far service door.
  for(const x of [-.3875,.3875])box(this.root,x,.92,-.62,.775,1.84,.13,color);
  box(this.root,0,1.84,0,1.68,.22,1.39,color);
  this.ram=box(this.root,0,1.50,.02,1.31,.18,1.08,0xa5a89a);
  for(const x of [-.78,.78])box(this.root,x,1.31,.29,.13,.9,.17,0x526680);
  this.drive=hydraulics(this.root,box,this.ram,1.73,1);
  box(this.root,0,.32,.68,.50,.11,.075,0xe7cc85);
  // Original factory-kit fittings on the side enclosures, within the
  // original base footprint. Distinct paint and a working gauge distinguish
  // these two later-game machines from the starter press.
  for(const side of [-1,1]){
   box(this.root,side*.79,.83,-.36,.16,.70,.46,0x314b54);
   factoryModel(this.root,'machine-window-bar',side*.864,.66,-.35,.39,.30,.075,side*Math.PI/2,0x7d9ba0);
   box(this.root,side*.82,1.74,0,.15,.075,1.22,0xc8d3d1);
  }
  // Material-specific auxiliary equipment mounted on the *fixed* rear
  // enclosure rather than the moving press bay. The two stations no
  // longer read as the same model with a different paint colour.
  const hardware=new T.Group();hardware.name=accepts==='paper'?'Papierlinie · Faserkassetten':'Kunststofflinie · Antriebskassetten';this.root.add(hardware);
  const p=(name:string,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{const part=box(hardware,x,y,z,w,h,d,c);part.name=name;return part;};
  if(accepts==='paper'){
   for(const x of [-.36,.36]){
    p('Faserfilter · Rahmen',x,.91,-.706,.64,.96,.045,0x435b70);p('Faserfilter · Einsatztür',x,.91,-.738,.57,.86,.022,0x708a9d);
    for(let j=0;j<7;j++)p('Faserfilter · Lüftungsschlitz',x,.64+j*.078,-.753,.44,.033,.008,0x314956);
    p('Faserfilter · Griff',x+.18,1.20,-.765,.11,.06,.017,0xc3d0cf);
   }
   for(const side of [-1,1]){p('Faserfilter · Seitenklappe',side*.897,.84,-.32,.027,.49,.42,0x627d91);p('Seitenklappe · Griff',side*.917,.94,-.32,.028,.08,.25,0xaebed0);}
  }else{
   for(const x of [-.39,.39]){p('Kunststoff · Antriebsrahmen',x,1.00,-.703,.64,.82,.035,0x354f47);p('Kunststoff · Motorträger',x,1.02,-.728,.53,.60,.035,0x72866c);for(let j=0;j<4;j++)p('Kunststoff · Kühlrippe',x, .83+j*.12,-.754,.44,.056,.015,0x485f53);}
   p('Kunststoff · Wartungsverbindung',0,1.45,-.739,1.18,.095,.073,0x98aeb0);
   for(const side of [-1,1]){p('Kunststoff · Seitlicher Antriebsdeckel',side*.897,.82,-.32,.027,.48,.44,0x557c61);for(const z of [-.47,-.33,-.19])p('Kunststoff · Seitenrippe',side*.919,.82,z,.022,.37,.06,0x3e574f);}
  }
  const panel=box(this.root,.54,1.585,.665,.26,.24,.13,0x283f4a);panel.name='Hydraulikdruck';
  const dial=hydraulicCylinder(this.root,.54,1.585,.741,.175,.025,0xe7e4d6);dial.rotation.x=Math.PI/2;
  this.gauge.position.set(.54,1.585,.759);this.root.add(this.gauge);
  box(this.gauge,0,.034,0,.015,.069,.012,0xc05236);
  box(this.gauge,0,0,0,.025,.025,.014,0x213745);
  this.fan.position.set(-.54,1.585,.71);this.root.add(this.fan);
  const motor=hydraulicCylinder(this.root,-.54,1.585,.685,.22,.10,0x273f51);motor.rotation.x=Math.PI/2;
  for(let j=0;j<4;j++){const vane=box(this.fan,0,0,.039,.045,.155,.02,0x95aab2);vane.rotation.z=j*Math.PI/4;}
  this.gauge.rotation.z=1.08;
 }
 get full(){return this.queue.length>=this.capacity;}
 get label(){return this.accepts==='paper'?'Papier/Karton':'Kunststoff';}
 get seconds(){return this.accepts==='paper'?2.05:2.55;}
 get progress(){return this.running?this.elapsed/this.seconds:0;}
 restoreProgress(progress:number){
  if(!Number.isFinite(progress)||progress<0||progress>=1||!this.start())return false;
  this.elapsed=progress*this.seconds;this.pose(progress,0);return true;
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
  this.elapsed=0;this.running=true;this.pose(0,0);return true;
 }
 private pose(p:number,dt:number){
  const squeeze=stroke(p);
  const top=this.repack(1-.76*T.MathUtils.smoothstep(p,.31,.55));
  this.ram.position.y=Math.max(1.50-squeeze*.78,top+this.ram.scale.y/2);
  this.gauge.rotation.z=1.08-2.14*squeeze;
  if(dt>0)this.fan.rotation.z=(this.fan.rotation.z-dt*(8+12*squeeze))%(Math.PI*2);
  return this.drive(p===1?0:p,false);
 }
 update(dt:number,play?:(key:string)=>void):S[]{
  if(!this.running){this.drive(0,this.full);return [];}
  this.elapsed+=dt;
  const p=Math.min(1,this.elapsed/this.seconds);
  const cue=this.pose(p,dt);if(cue)play?.(cue);
  if(p<1)return [];
  const done=this.queue.splice(0);
  this.running=false;this.ram.position.y=1.50;
  // Reset the rod, collar, lamp and gauge in the same frame as the ram;
  // otherwise the last stroke hangs disconnected until the next tick.
  this.gauge.rotation.z=1.08;this.drive(0,false);
  return done;
 }
}
