import * as T from 'three';
import {roller,spin} from './round-motion';
import {factoryModel} from './factory-art';
import {cargoBounds} from './cargo-layout';
export const WORKBENCH={x:-6.65,z:-8.12};
export const GRID=1.60, MAX_MODULES=48, MAX_KITS=120;
export type BeltDirection=0|1|2|3;
export type BeltBranch=-1|1;
export const BUFFER=2, BUFFER_SIZE=4;
export const BELT_SURFACE=.257, BUFFER_SURFACE=.265;
const HALF_ROLL=.0475;
const flatAxis=new T.Vector3(0,1,0);
export function bufferPose(cell:BeltCell,mesh:T.Object3D,index:number){
 const b=cargoBounds(mesh),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
 const base=-cell[2]*Math.PI/2,yaw=base+(size.x>.46?Math.PI/2:0);
 const offset=new T.Vector3((index%2-.5)*.50,0,(Math.floor(index/2)-.5)*.55).applyAxisAngle(flatAxis,base);
 center.applyAxisAngle(flatAxis,yaw);
 mesh.position.set(cell[0]*GRID+offset.x-center.x,BUFFER_SURFACE-b.min.y,cell[1]*GRID+offset.z-center.z);
 mesh.rotation.set(0,yaw,0);
}
export type BeltVariant=BeltBranch|typeof BUFFER;
export type BeltCell=[number,number,BeltDirection,BeltVariant?];
export const isBranch=(variant:BeltVariant|0|undefined):variant is BeltBranch=>variant===1||variant===-1;
export const beltDirection=(cell:BeltCell,paper=false):BeltDirection=>
 (paper&&isBranch(cell[3])?(cell[2]+cell[3]+4)%4:cell[2]) as BeltDirection;
export const beltCost=(cell:BeltCell)=>cell[3]===BUFFER?3:cell[3]?2:1;
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export const directions=[[0,-1],[1,0],[0,1],[-1,0]] as const;
const key=(x:number,z:number)=>x+','+z;
export function validBeltCell(value:unknown):value is BeltCell{
 return Array.isArray(value)&&(value.length===3||(value.length===4&&(value[3]===1||value[3]===-1||value[3]===BUFFER)))&&value.every(Number.isSafeInteger)&&
  Math.abs(value[0])<=30&&Math.abs(value[1])<=30&&value[2]>=0&&value[2]<=3;
}
export class ConveyorBuild{
 readonly root=new T.Group();
 private modules=new Map<string,{cell:BeltCell;group:T.Group;rollers:T.Mesh[];branch:T.Mesh[]}>();
 private motion=new Map<string,[number,number]>();
 private ghost:T.Group;
 private ghostPlate:T.Mesh;
 private endMarker:T.Group;
 private paperMarker:T.Group;
 private previewBranch:T.Group;
 private previewBuffer:T.Group;
 private ok=new T.MeshLambertMaterial({color:0x8dc284,transparent:true,opacity:.55});
 private blocked=new T.MeshLambertMaterial({color:0xb66f62,transparent:true,opacity:.49});
 constructor(scene:T.Scene,private box:Shape,private packStatic?:(group:T.Group)=>void){
  scene.add(this.root);
  this.ghost=new T.Group();scene.add(this.ghost);
  this.ghostPlate=box(this.ghost,0,.20,0,.75,.16,GRID-.10,0x89ba83);
  box(this.ghost,0,.29,-.31,.125,.044,.74,0xf9e6a0);
  for(const side of [-1,1]){
   box(this.ghost,side*.106,.30,-.57,.084,.045,.28,0xf9e6a0).rotation.y=-side*.65;
  }
  this.previewBranch=new T.Group();this.ghost.add(this.previewBranch);
  this.branchVisual(this.previewBranch,1);
  this.previewBuffer=new T.Group();this.ghost.add(this.previewBuffer);
  this.bufferVisual(this.previewBuffer);
  this.ghost.visible=false;
  this.endMarker=this.makeMarker(scene,0xf8c863);
  this.paperMarker=this.makeMarker(scene,0x79caff);
 }
 private makeMarker(parent:T.Object3D,color:number){
  const marker=new T.Group();parent.add(marker);marker.visible=false;
  this.box(marker,0,.55,0,.12,.42,.12,color);
  this.box(marker,0,.78,0,.46,.10,.14,color);
  for(const x of [-.16,.16])this.box(marker,x,.70,0,.085,.14,.14,color);
  return marker;
 }
 private feet(frame:T.Group,width:number,length:number,deck:number){
  for(const x of [-width/2+.075,width/2-.075])for(const z of [-length/2+.14,length/2-.14]){
   const foot=this.box(frame,x,.012,z,.15,.024,.16,0x343c42);foot.name='Bodenplatte';
   this.box(frame,x,(deck+.024)/2,z,.075,deck-.024,.075,0x52646b).name='Tragstütze';
  }
 }
 private branchVisual(parent:T.Object3D,side:BeltBranch,physical=false){
  // The branch base meets the main chassis without overlapping its top face.
  this.box(parent,side*.58875,.127,0,.4075,.11,.74,0x426677);
  for(const z of [-.35,.35])this.box(parent,side*.58,.238,z,.425,.12,.055,0x6ca4ac);
  if(!physical){
   this.box(parent,side*.51,.30,0,.49,.038,.12,0x8ed5fb);
   for(const z of [-1,1])this.box(parent,side*.68,.30,z*.107,.28,.042,.078,0x8ed5fb).rotation.y=side*z*.57;
   return [];
  }
  for(const z of [-.23,.23]){
   this.box(parent,side*.68,.012,z,.12,.024,.13,0x343c42).name='Bodenplatte';
   this.box(parent,side*.68,.048,z,.06,.048,.06,0x52646b).name='Tragstütze';
  }
  for(const z of [-.35,.35]){
   this.box(parent,side*.55,.299,z,.23,.002,.024,0x8ed5fb);
   this.box(parent,side*.675,.299,z+.013,.071,.002,.016,0x8ed5fb).rotation.y=side*.55;
   this.box(parent,side*.675,.299,z-.013,.071,.002,.016,0x8ed5fb).rotation.y=-side*.55;
  }
  const branch=Array.from({length:3},(_,i)=>roller(parent,side*(.43+i*.145),BELT_SURFACE-HALF_ROLL,0,.095,.63,'z'));
  branch.forEach((r,i)=>r.userData.beltBranch=side);
  // Keep the motor clear of the adjacent building cell and the material path.
  factoryModel(parent,'piston-thin-round',side*.55,.135,.36,.14,.125,.12,0,0x56747d).name='Querantrieb · Gehäuse';
  return branch;
 }
 private bufferVisual(frame:T.Group,physical=false){
  this.box(frame,0,.19,0,1.18,.15,1.20,0x725548).name='Pufferboden';
  for(const x of [-.53,.53])this.box(frame,x,.331,0,.10,.272,1.146,0xde9d5f);
  for(const z of [-.565,.565])this.box(frame,0,.251,z,.99,.04,.056,0xe8b67b);
  if(physical){
   this.feet(frame,1.14,1.16,.115);
   // The four clearly painted positions coincide with real grounded stock.
   for(const x of [-.25,.25])for(const z of [-.275,.275]){
    for(const side of [-1,1]){
     this.box(frame,x+side*.217,BUFFER_SURFACE+.0038,z,.013,.0012,.47,0xd7ae76);
     this.box(frame,x,BUFFER_SURFACE+.0038,z+side*.238,.448,.0012,.013,0xd7ae76);
    }
   }
   for(const side of [-1,1])this.box(frame,side*.53,.474,0,.11,.022,1.16,0x9a5c38);
  }
 }
 get count(){return this.modules.size;}
 get data(){return [...this.modules.values()].map(x=>x.cell);}
 at(x:number,z:number){return this.modules.get(key(Math.round(x/GRID),Math.round(z/GRID)))?.cell;}
 has(cell:BeltCell){return this.modules.has(key(cell[0],cell[1]));}
 add(cell:BeltCell){
  if(this.has(cell)||this.count>=MAX_MODULES)return false;
  const frame=new T.Group();this.root.add(frame);
  frame.position.set(cell[0]*GRID,0,cell[1]*GRID);
  frame.rotation.y=-cell[2]*Math.PI/2;
  const rollers:T.Mesh[]=[];
  let branch:T.Mesh[]=[];
  if(cell[3]===BUFFER)this.bufferVisual(frame,true);
  else{
   this.box(frame,0,.126,0,.77,.115,GRID-.045,0x334b4d);
   this.feet(frame,.75,GRID-.045,.0685);
   for(const side of [-1,1]){
    if(cell[3]===side){
     for(const z of [-.586,.586])this.box(frame,side*.36,.27,z,.082,.14,.315,0x65958b);
    }else this.box(frame,side*.36,.27,0,.082,.14,GRID-.055,0x65958b);
   }
   for(let i=0;i<7;i++)rollers.push(roller(frame,0,BELT_SURFACE-HALF_ROLL,(i-3)*.23,.095,.64,'x'));
   // Distinct bearing plates and reinforcement gussets remain below the
   // original roller deck; nothing projects into the stock path.
   for(const side of [-1,1])for(const end of [-1,1]){
    const brace=this.box(frame,side*.383,.126,end*.59,.023,.086,.18,0x5b7376);brace.name='Bandrahmen · Lasche';
    this.box(frame,side*.394,.126,end*.59,.014,.035,.048,0x8c9a99).name='Bandrahmen · Befestigung';
   }
   const motorSide=cell[3]===-1?1:-1;
   const motor=factoryModel(frame,'machine-connection-hole',motorSide*.431,.135,.46,.13,.15,.22,Math.PI/2,0x56747d);motor.name='Bandantrieb · Gehäuse';
   // Direction indicators live on the fixed siderail, never on moving cargo.
   const stripeX=motorSide*.36;
   this.box(frame,stripeX,.341,-.35,.048,.002,.44,0xf7ca72);
   for(const side of [-1,1])this.box(frame,stripeX+side*.017,.342,-.56,.022,.003,.055,0xf7ca72).rotation.y=-side*.65;
   if(isBranch(cell[3]))branch=this.branchVisual(frame,cell[3],true);
  }
  this.packStatic?.(frame);
  this.modules.set(key(cell[0],cell[1]),{cell:[...cell],group:frame,rollers,branch});return true;
 }
 beginMotion(){this.motion.clear();}
 markTravel(cell:BeltCell,paper:boolean,speed:number){
  if(!Number.isFinite(speed)||speed<=0)return;
  const id=key(cell[0],cell[1]);if(!this.modules.has(id)||cell[3]===BUFFER)return;
  const speeds=this.motion.get(id)??[0,0];
  const stream=paper&&isBranch(cell[3])?1:0;
  speeds[stream]=Math.max(speeds[stream],speed);this.motion.set(id,speeds);
 }
 animate(dt:number,enabled:boolean){
  if(!enabled)return;
  // The active sets come from the same tick as the actual cargo drive.
  for(const [id,speeds] of this.motion){
   const module=this.modules.get(id);if(!module)continue;
   for(const part of module.rollers)if(speeds[0])spin(part,-dt*speeds[0]/HALF_ROLL);
   for(const part of module.branch)if(speeds[1])spin(part,-Number(module.cell[3])*dt*speeds[1]/HALF_ROLL);
  }
 }
 remove(cell:BeltCell){
  const id=key(cell[0],cell[1]),module=this.modules.get(id);
  if(!module)return false;
  for(const part of module.group.children)if(part instanceof T.InstancedMesh)part.dispose();
  this.root.remove(module.group);this.modules.delete(id);this.motion.delete(id);return true;
 }
 trace(cell:BeltCell,paper=false):{end:BeltCell,loop:boolean,steps:number}{
  let current=this.modules.get(key(cell[0],cell[1]))?.cell??cell;
  const seen=new Set<string>();
  for(;;){
   const id=key(current[0],current[1]);
   if(seen.has(id))return {end:current,loop:true,steps:seen.size};
   seen.add(id);
   const [dx,dz]=directions[beltDirection(current,paper)], x=current[0]+dx,z=current[1]+dz;
   // A previewed segment counts as being in place, including on a return loop.
   const next=this.modules.get(key(x,z))?.cell??(x===cell[0]&&z===cell[1]?cell:null);
   if(!next)return {end:current,loop:false,steps:seen.size};
   current=next;
  }
 }
 markEnd(cell:BeltCell|null,paperCell:BeltCell|null=null){
  for(const [end,marker,paper] of [[cell,this.endMarker,false],[paperCell,this.paperMarker,true]] as const){
   marker.visible=!!end;
   if(!end)continue;
   const dir=beltDirection(end,paper),[dx,dz]=directions[dir];
   marker.position.set((end[0]+dx*.49)*GRID,0,(end[1]+dz*.49)*GRID);
   marker.rotation.y=-dir*Math.PI/2;
  }
 }
 preview(cell:BeltCell|null,allow:boolean){
  this.ghost.visible=cell!==null;
  if(!cell)return;
  this.ghost.position.set(cell[0]*GRID,0,cell[1]*GRID);this.ghost.rotation.y=-cell[2]*Math.PI/2;
  this.previewBranch.visible=isBranch(cell[3]);
  this.previewBranch.scale.x=isBranch(cell[3])?cell[3]:1;
  this.previewBuffer.visible=cell[3]===BUFFER;
  this.ghostPlate.material=allow?this.ok:this.blocked;
 }
}
