import * as T from 'three';
import {roller,spin} from './round-motion';
export const WORKBENCH={x:-6.65,z:-8.12};
export const GRID=1.60, MAX_MODULES=48, MAX_KITS=120;
export type BeltDirection=0|1|2|3;
export type BeltBranch=-1|1;
export const BUFFER=2, BUFFER_SIZE=4;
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
 private modules=new Map<string,{cell:BeltCell;group:T.Group;rollers:T.Mesh[]}>();
 private ghost:T.Group;
 private ghostPlate:T.Mesh;
 private endMarker:T.Group;
 private paperMarker:T.Group;
 private previewBranch:T.Group;
 private previewBuffer:T.Group;
 private ok=new T.MeshLambertMaterial({color:0x8dc284,transparent:true,opacity:.55});
 private blocked=new T.MeshLambertMaterial({color:0xb66f62,transparent:true,opacity:.49});
 constructor(scene:T.Scene,private box:Shape){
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
 private branchVisual(parent:T.Object3D,side:BeltBranch){
  this.box(parent,side*.47,.19,0,.69,.15,.68,0x426677);
  this.box(parent,side*.51,.30,0,.49,.038,.12,0x8ed5fb);
  for(const z of [-1,1])this.box(parent,side*.68,.30,z*.107,.28,.042,.078,0x8ed5fb).rotation.y=side*z*.57;
 }
 private bufferVisual(frame:T.Group){
  this.box(frame,0,.18,0,1.18,.17,1.20,0x725548);
  for(const x of [-.53,.53])this.box(frame,x,.34,0,.10,.29,1.16,0xde9d5f);
  for(const z of [-.43,.43])this.box(frame,0,.263,z,.99,.04,.062,0xe8b67b);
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
  this.box(frame,0,.15,0,.77,.16,GRID-.045,0x334b4d);
  for(const x of [-.36,.36])this.box(frame,x,.27,0,.082,.14,GRID-.055,0x65958b);
  const rollers=Array.from({length:7},(_,i)=>roller(frame,0,.22,(i-3)*.23,.095,.64,'x'));
  this.box(frame,0,.29,-.47,.13,.038,.54,0xf7ca72);
  for(const side of [-1,1])this.box(frame,side*.111,.29,-.64,.083,.042,.28,0xf7ca72).rotation.y=-side*.64;
  if(isBranch(cell[3]))this.branchVisual(frame,cell[3]);
  if(cell[3]===BUFFER)this.bufferVisual(frame);
  this.modules.set(key(cell[0],cell[1]),{cell:[...cell],group:frame,rollers});return true;
 }
 animate(dt:number,enabled:boolean){
  if(!enabled)return;
  for(const module of this.modules.values())if(module.cell[3]!==BUFFER)for(const part of module.rollers)spin(part,-dt*24);
 }
 remove(cell:BeltCell){
  const id=key(cell[0],cell[1]),module=this.modules.get(id);
  if(!module)return false;
  this.root.remove(module.group);this.modules.delete(id);return true;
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
