import * as T from 'three';
import {factoryModel} from './factory-art';
import {stableBoxBatch} from './stable-box-faces';
import type {Shift} from './shift-store';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type FloorProp={kind:'spares'|'bins'|'workbench'|'cases';x:number;z:number;w:number;d:number;h:number};
const cube=/* @__PURE__ */new T.BoxGeometry(1,1,1);
const planned:readonly FloorProp[]=[{kind:'spares',x:-31.4,z:-22.2,w:2.55,d:1.08,h:2.05},{kind:'bins',x:3.2,z:22,w:2.35,d:1.22,h:1.18},
 // Keep the previously-published service-panel approach points free.
 {kind:'workbench',x:-17.3,z:-22.65,w:3.10,d:1.20,h:1.35},
 {kind:'cases',x:-10.5,z:22.45,w:3.00,d:1.16,h:1.22}];
// Existing saved furniture, loose material, player and crafted structures
// take priority. If one corner is occupied on reload, omit only its new
// decoration; never move/delete the user's inventory or conveyor layout.
export function selectHallFloorDecor(shift:Shift|null,grid:number){
 const inside=(p:FloorProp,x:number,z:number,margin:number)=>Math.abs(x-p.x)<p.w/2+margin&&Math.abs(z-p.z)<p.d/2+margin;
 return planned.filter(p=>{
  if(!shift)return true;
  if(shift.belts?.some(c=>inside(p,c[0]*grid,c[1]*grid,1.05)))return false;
  for(const [pose,margin] of [[shift.player,.75],[shift.cart,1.4],[shift.utility,2.4],[shift.tablet,.7]] as const)if(pose&&inside(p,pose[0],pose[1],margin))return false;
  if(shift.robots?.some(r=>inside(p,r[0],r[1],1.05)))return false;
  if(shift.rigs?.some(r=>inside(p,r[0],r[1],9.0)))return false;
  if(shift.items.some(r=>r[0]==='loose'&&inside(p,r[2],r[4],1.05)))return false;
  return true;
 });
}
export function hallFloorDecoration(scene:T.Scene,box:Box,props:readonly FloorProp[],webgl:boolean){
 const root=new T.Group();root.name='Starthalle · Ecklager';scene.add(root);
 for(const s of props){const g=new T.Group();g.name='Hallenecke · '+s.kind;g.position.set(s.x,0,s.z);root.add(g);
  const parts:{matrix:T.Matrix4;color:T.Color}[]=[],p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});else box(g,x,y,z,w,h,d,c);};
  if(s.kind==='spares'){
   for(const x of [-1.19,1.19])for(const z of [-.47,.47])p(x,1.025,z,.12,2.05,.12,0x3e5b64);
   for(const y of [.18,.85,1.48,2.00])p(0,y,0,2.55,.10,1.08,0x7d9296);
   for(const x of [-.73,.0,.73])factoryModel(g,'box-small',x,.23,0,.63,.56,.89,0,0x698a93);
   for(const [name,x] of [['machine-fortified',-.62],['cog-a',.55]] as const)factoryModel(g,name,x,.90,0,.85,.49,.89,0,0x7d939c);
   for(const x of [-.70,0,.70]){factoryModel(g,'box-small',x,1.53,0,.60,.36,.81,0,0x879392);p(x,1.75,.43,.24,.10,.026,0xe4d2ad);}
  }else if(s.kind==='bins'){
   for(const x of [-1.06,1.06])p(x,.09,0,.20,.18,1.22,0x3a535b);p(0,.23,0,2.35,.10,1.22,0x7d9296);
   for(const [i,c] of [0x5b8195,0x74898c,0xa08450].entries()){
    const x=(i-1)*.73;p(x,.61,0,.68,.65,1.08,c);p(x,.99,0,.72,.12,1.12,0x485f68);p(x,.72,.551,.27,.15,.022,0xd4c69f);p(x,.59,.561,.21,.055,.012,0x3c5259);
   }
   for(const x of [-.97,.97])p(x,1.105,0,.12,.15,1.13,0x59757d);
  }else if(s.kind==='workbench'){
   // Grounded service bench, not a gameplay machine or pickup.
   for(const x of [-1.44,1.44])for(const z of [-.50,.50])p(x,.50,z,.18,1.0,.18,0x415d68);
   p(0,.98,0,3.10,.14,1.20,0x879ca0);p(0,.17,0,2.94,.12,1.05,0x546d76);
   for(const x of [-1.01,0,1.01]){p(x,.58,-.06,.93,.68,.94,0x69838d);for(const y of [.39,.68])p(x,y,.43,.52,.06,.044,0xb0bdbe);}
   factoryModel(g,'machine-fortified',-.87,1.05,0,.69,.30,.77,0,0x597782);
   factoryModel(g,'box-small',.81,1.05,0,.69,.27,.77,0,0x768c93);
   p(.11,1.11,.19,.44,.12,.40,0x465c63);
  }else{
   // Fixed industrial maintenance cases; do not increase collected stock.
   for(const x of [-1.38,1.38])p(x,.075,0,.22,.15,1.16,0x3c5860);
   p(0,.18,0,3.0,.12,1.16,0x6c848d);
   for(const [i,tint] of [0x778b9a,0xa98c57,0x668783].entries()){
    const x=(i-1)*.94;p(x,.62,0,.87,.76,1.03,tint);p(x,1.05,0,.91,.14,1.08,0x4c636c);
    p(x,.73,-.527,.53,.23,.023,0x304f5b);p(x,.51,-.542,.29,.062,.017,0xd3bc80);
   }
  }
  if(webgl)stableBoxBatch(g,cube,parts,g.name+' · feste Bauteile');
 }
 if(!webgl){root.updateWorldMatrix(true,true);root.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});}
 return root;
}
