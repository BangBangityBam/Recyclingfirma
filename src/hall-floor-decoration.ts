import * as T from 'three';
import {factoryModel} from './factory-art';
import {stableBoxBatch} from './stable-box-faces';
import type {Shift} from './shift-store';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type FloorProp={kind:'spares'|'bins';x:number;z:number;w:number;d:number;h:number};
const cube=/* @__PURE__ */new T.BoxGeometry(1,1,1);
const planned:readonly FloorProp[]=[{kind:'spares',x:-31.4,z:-22.2,w:2.55,d:1.08,h:2.05},{kind:'bins',x:7.4,z:22,w:2.35,d:1.22,h:1.18}];
// Existing saved furniture, loose material, player and crafted structures
// take priority. If one corner is occupied on reload, omit only its new
// decoration; never move/delete the user's inventory or conveyor layout.
export function selectHallFloorDecor(shift:Shift|null,grid:number){
 const inside=(p:FloorProp,x:number,z:number,margin:number)=>Math.abs(x-p.x)<p.w/2+margin&&Math.abs(z-p.z)<p.d/2+margin;
 return planned.filter(p=>{
  if(!shift)return true;
  if(shift.belts?.some(c=>inside(p,c[0]*grid,c[1]*grid,1.05)))return false;
  for(const [pose,margin] of [[shift.player,.75],[shift.cart,1.4],[shift.utility,2.4],[shift.tablet,.7]] as const)if(pose&&inside(p,pose[0],pose[1],margin))return false;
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
  }else{
   for(const x of [-1.06,1.06])p(x,.09,0,.20,.18,1.22,0x3a535b);p(0,.23,0,2.35,.10,1.22,0x7d9296);
   for(const [i,c] of [0x5b8195,0x74898c,0xa08450].entries()){
    const x=(i-1)*.73;p(x,.61,0,.68,.65,1.08,c);p(x,.99,0,.72,.12,1.12,0x485f68);p(x,.72,.551,.27,.15,.022,0xd4c69f);p(x,.59,.561,.21,.055,.012,0x3c5259);
   }
   for(const x of [-.97,.97])p(x,1.105,0,.12,.15,1.13,0x59757d);
  }
  if(webgl)stableBoxBatch(g,cube,parts,g.name+' · feste Bauteile');
 }
 if(!webgl){root.updateWorldMatrix(true,true);root.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});}
 return root;
}
