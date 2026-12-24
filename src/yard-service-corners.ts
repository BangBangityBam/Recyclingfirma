import * as T from 'three';
import {sectors,type Sector} from './campus';
import {factoryModel} from './factory-art';
import {stableBoxBatch} from './stable-box-faces';
import {hydraulicCylinder} from './round-motion';
import type {Shift} from './shift-store';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type CornerKind='water'|'repair'|'pallet'|'cabinet'|'compressor'|'spill';
type Corner={sector:Sector;kind:CornerKind;x:number;z:number;w:number;h:number;d:number};
const cube=/* @__PURE__ */new T.BoxGeometry(1,1,1);
// Isolated maintenance strips beside the north fence, *outside* the ring
// road. Two different installations per site, not piles in the traffic lane.
export const CORNER_PLANS:readonly Corner[]=sectors.flatMap((sector,i)=>[0,1].map((n)=>({
 sector,kind:([['water','repair'],['pallet','cabinet'],['compressor','spill']] as const)[i][n],
 x:sector.lot.x+sector.lot.w*(i===1?(n?.72:.18):(n?.68:.32)),z:sector.lot.z+2.0,
 w:3.16,d:1.65,h:n?1.78:1.68
})));
export function selectYardCorners(shift:Shift|null,grid:number){
 const near=(p:Corner,x:number,z:number,margin:number)=>Math.abs(x-p.x)<p.w/2+margin&&Math.abs(z-p.z)<p.d/2+margin;
 return CORNER_PLANS.filter(p=>{
  if(!shift)return true;
  for(const [pose,margin] of [[shift.player,.8],[shift.cart,1.4],[shift.utility,2.7],[shift.tablet,.7]] as const)if(pose&&near(p,pose[0],pose[1],margin))return false;
  if(shift.rigs?.some(pose=>near(p,pose[0],pose[1],9.0)))return false;
  if(shift.belts?.some(c=>near(p,c[0]*grid,c[1]*grid,1.05)))return false;
  if(shift.items.some(row=>row[0]==='loose'&&near(p,row[2],row[4],1.1)))return false;
  return true;
 });
}
export type YardCornerBody={sector:Sector;kind:CornerKind;x:number;z:number;w:number;d:number;h:number};
export function yardServiceCorners(groups:T.Group[],box:Box,plans:readonly Corner[],webgl:boolean){
 const bodies:YardCornerBody[]=[];
 for(const [i,s] of sectors.entries()){
  const root=new T.Group();root.name=s.name+' · Zaunseitiger Wartungsbereich';groups[i].add(root);
  for(const f of plans.filter(p=>p.sector===s)){
   const g=new T.Group();g.position.set(f.x,0,f.z);g.name='Hofausstattung · '+f.kind;root.add(g);
   const parts:{matrix:T.Matrix4;color:T.Color}[]=[],p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});else box(g,x,y,z,w,h,d,c);};
   const navy=0x3a505c,steel=0x6b858c,paint=s.paint,wood=0xa7895c;
   // Separate mounted skids, with the outside envelope grounded on real yard concrete.
   p(0,.08,0,3.16,.16,1.65,navy);p(0,.20,0,2.94,.08,1.44,steel);
   if(f.kind==='water'){
    p(-.72,.77,0,1.12,1.04,1.13,0x5e8b9e);p(-.72,1.34,0,1.02,.12,1.03,0x95b0b7);
    const valve=hydraulicCylinder(g,-.72,1.54,0,.35,.24,0x496a75);valve.name='Wassertank · Ventil';
    factoryModel(g,'machine-fortified',.68,.24,0,1.02,1.05,1.12,0,0x598591);p(.68,.72,.59,.64,.32,.055,navy);p(.68,.80,.625,.38,.07,.017,0xe5c06f);
   }else if(f.kind==='repair'){
    for(const x of [-1.34,1.34])for(const z of [-.57,.57])p(x,.83,z,.15,1.18,.15,navy);p(0,1.44,0,2.86,.16,1.24,steel);
    for(const x of [-.9,0,.9]){p(x,.67,0,.76,.62,1.05,paint);p(x,.76,.55,.38,.07,.045,navy);}
    factoryModel(g,'cog-a',-.76,1.52,0,.44,.24,.43,0,0x829aa1);factoryModel(g,'box-wide',.64,1.52,0,1.12,.25,.73,0,0x719298);
   }else if(f.kind==='pallet'){
    for(const x of [-.74,.74])for(let j=0;j<5;j++){const y=.30+j*.25;for(const z of [-.48,0,.48])p(x,y,z,1.37,.07,.125,wood);for(const xx of [-.48,0,.48])p(x+xx,y+.09,0,.12,.11,1.19,0xb29a73);}
    for(const x of [-1.36,1.36])p(x,.90,.64,.13,1.34,.14,navy);
   }else if(f.kind==='cabinet'){
    for(const x of [-.71,.71]){p(x,.92,0,1.33,1.36,1.12,0x637f91);p(x,.92,.58,1.22,1.21,.045,navy);for(const y of [.60,.92,1.24])p(x,y,.616,1.05,.061,.025,0x8ca4ad);p(x+.37,.92,.634,.061,.18,.03,0xe4c26b);p(x,1.64,0,1.37,.10,1.24,steel);}
   }else if(f.kind==='compressor'){
    const tank=hydraulicCylinder(g,-.49,.77,0,1.03,1.66,0x758f91);tank.rotation.z=Math.PI/2;tank.name='Druckluft · Vorratskessel';
    for(const x of [-1.07,.08])p(x,.30,0,.21,.12,1.13,navy);p(-.49,1.35,0,1.42,.12,.73,steel);factoryModel(g,'machine-fortified',.85,.24,0,1.04,1.13,1.04,0,0x577585);p(.85,.93,.54,.64,.22,.052,0x53646e);
   }else{
    for(const x of [-.72,.72]){p(x,.83,0,1.29,1.19,1.14,0x8e7851);p(x,1.47,0,1.35,.14,1.20,0xc5a55d);p(x,.89,.595,.95,.30,.053,0x4d5d61);p(x,.67,.628,.78,.065,.018,0xd8c899);}
    p(0,1.69,0,2.92,.12,1.34,steel);
   }
   if(webgl)stableBoxBatch(g,cube,parts,g.name+' · feste Teile');
   g.updateWorldMatrix(true,true);const b=new T.Box3().setFromObject(g,true),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
   bodies.push({sector:s,kind:f.kind,x:c.x,z:c.z,w:sz.x,d:sz.z,h:b.max.y});g.userData.staticDetailSphere=b.clone().applyMatrix4(g.matrixWorld.clone().invert()).getBoundingSphere(new T.Sphere());g.userData.staticDetailDistance=82;
  }
  if(!webgl){root.updateWorldMatrix(true,true);root.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});}
 }
 return bodies;
}
