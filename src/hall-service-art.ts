import * as T from 'three';
import {HALL} from './hall';
import {factoryModel} from './factory-art';
import {stableBoxBatch,stableFallbackBoxes} from './stable-box-faces';
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type Fixture={kind:'electrical'|'tools'|'safety';x:number;z:number;w:number;d:number;h:number;bottom:number;yaw:number};
const navy=0x3c535c,steel=0x7d8f94,mid=0x66797c,amber=0xc6a15d;
const fixture=(kind:Fixture['kind'],x:number,side:-1|1,w:number,d:number,h:number,bottom:number):Fixture=>({kind,x,z:side*(HALL.maxZ-.16-d/2),w,d,h,bottom,yaw:side<0?0:Math.PI});
// Wall-side services are intentionally below the open windows, separated
// from the upgrade/achievement plaques and the eastern vehicle entrance.
// No obstruction is introduced anywhere in the existing floor layout.
export const HALL_SERVICE_FIXTURES:readonly Fixture[]=[
 fixture('electrical',-29,-1,1.60,.34,1.55,1.55),
 fixture('tools',-21,-1,2.32,.44,1.36,1.52),
 fixture('electrical',-14,-1,1.60,.34,1.55,1.55),
 fixture('safety',6.4,-1,.79,.39,1.20,1.06),
 fixture('electrical',-26,1,1.60,.34,1.55,1.55),
 fixture('tools',-16,1,2.32,.44,1.36,1.52),
 fixture('electrical',-4,1,1.60,.34,1.55,1.55),
 fixture('safety',6.4,1,.79,.39,1.20,1.06)
];
const cube=/* @__PURE__ */new T.BoxGeometry(1,1,1),cylinder=/* @__PURE__ */new T.CylinderGeometry(.5,.5,1,16);
const red=/* @__PURE__ */new T.MeshLambertMaterial({color:0xb84a39}),dark=/* @__PURE__ */new T.MeshLambertMaterial({color:navy});
export function hallServiceArt(scene:T.Scene,box:Box,webgl:boolean){
 const root=new T.Group();root.name='Starthalle · Werkstatt und Wandversorgung';scene.add(root);
 for(const f of HALL_SERVICE_FIXTURES){
  const g=new T.Group();g.name='Hallenservice · '+f.kind;g.position.set(f.x,f.bottom,f.z);g.rotation.y=f.yaw;root.add(g);
  const parts:{matrix:T.Matrix4;color:T.Color}[]=[],meshes:T.Mesh[]=[];
  const p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});else meshes.push(box(g,x,y,z,w,h,d,c));};
  // Shared fastening rail lies directly against the concrete wall.
  p(0,.09,-f.d/2+.035,f.w,.18,.07,navy);
  if(f.kind==='electrical'){
   p(0,.51,-.035,1.52,1.00,.27,mid);p(0,1.02,-.008,1.60,.075,.30,steel);
   for(const side of [-1,1]){p(side*.38,.53,.115,.72,.90,.045,0x839294);p(side*.38,.53,.142,.65,.82,.009,0x6b7d81);p(side*.12,.55,.151,.067,.18,.024,navy);for(let j=0;j<4;j++)p(side*.38,.22+j*.065,.149,.43,.032,.008,navy);}
   p(.36,.82,.151,.28,.16,.012,amber);p(-.40,.82,.151,.26,.10,.012,navy);
   for(const x of [-.42,0,.42]){p(x,1.29,-.10,.095,.46,.095,steel);p(x,1.51,-.10,.14,.08,.13,navy);}
  }else if(f.kind==='tools'){
   p(0,.70,-.18,2.32,1.32,.07,mid);p(0,.11,.015,2.32,.12,.41,steel);
   for(const x of [-1.04,1.04])p(x,.63,.02,.12,1.25,.36,navy);
   p(0,.82,.004,2.20,.085,.40,steel);
   // Tool drawers, bin labels, hand-sized genuine factory components.
   for(let i=0;i<4;i++){const x=-.78+i*.52;p(x,.31,.025,.44,.30,.36,i%2?0x5f8490:0x718b8e);p(x,.34,.211,.24,.09,.014,0xc9c5a8);}
   for(const x of [-.67,.42])factoryModel(g,'cog-a',x,.865,-.015,.36,.20,.34,0,0x8c9da0);
   factoryModel(g,'box-small',.85,.865,0,.35,.30,.35,0,0x718b8e);
   p(0,1.27,-.14,2.30,.10,.14,navy);
  }else{
   // Wall bracket and a genuine cylindrical extinguishing bottle, with
   // handle and hose. A permanent safety station, not a game pickup.
   p(0,.64,-.151,.70,1.12,.08,0x842f29);p(0,1.15,-.087,.79,.10,.19,0xc9c9ba);
   const bottle=new T.Mesh(cylinder,red);bottle.scale.set(.28,.66,.28);bottle.position.set(-.08,.51,.035);bottle.name='Feuerlöscher · Flasche';g.add(bottle);
   const cap=new T.Mesh(cylinder,dark);cap.scale.set(.13,.14,.13);cap.position.set(-.08,.88,.035);g.add(cap);
   p(-.08,.99,.035,.25,.07,.13,navy);p(.20,.58,.12,.07,.64,.07,navy);p(.13,.86,.12,.18,.07,.07,navy);
   p(-.08,.56,.177,.17,.23,.015,0xd5c5ad);
  }
  if(webgl)stableBoxBatch(g,cube,parts,g.name+' · Instanzen');else stableFallbackBoxes(g,meshes);
 }
 if(!webgl){root.updateWorldMatrix(true,true);root.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});}
 return root;
}
