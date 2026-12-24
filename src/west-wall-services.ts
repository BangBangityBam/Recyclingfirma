import * as T from 'three';
import {HALL} from './hall';
import {stableBoxBatch} from './stable-box-faces';
import {hydraulicCylinder} from './round-motion';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
const cube=/* @__PURE__ */new T.BoxGeometry(1,1,1);
// Wall-mounted industrial services keep the existing floor clear. Each
// fixture hangs above standing height and inside the empty west-wall span.
export const WEST_SERVICES=[
 {kind:'air',x:HALL.minX+.16+.23,z:-11.0,w:.46,d:3.20,h:1.03,bottom:2.18},
 {kind:'hoses',x:HALL.minX+.16+.28,z:-3.0,w:.56,d:2.66,h:1.10,bottom:2.16},
 {kind:'network',x:HALL.minX+.16+.19,z:18,w:.38,d:3.15,h:1.13,bottom:2.12}
] as const;
export function westWallServices(scene:T.Scene,box:Box,webgl:boolean){
 const root=new T.Group();root.name='Starthalle · Westwandversorgung';scene.add(root);
 for(const f of WEST_SERVICES){const g=new T.Group();g.name='Westwand · '+f.kind;g.position.set(f.x,f.bottom,f.z);root.add(g);
  const parts:{matrix:T.Matrix4;color:T.Color}[]=[],p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});else box(g,x,y,z,w,h,d,c);};
  p(-f.w/2+.045,.16,0,.09,.20,f.d,0x3b5663);
  if(f.kind==='air'){
   for(const z of [-.97,0,.97]){p(-.055,.59,z,.32,.65,.91,0x718d96);p(.122,.58,z,.036,.49,.80,0x405760);const dial=hydraulicCylinder(g,.15,.62,z,.29,.095,0xbccacc);dial.rotation.z=Math.PI/2;for(const y of [.32,.86])p(.145,y,z,.071,.065,.28,0x425b62);}
   for(const z of [-1.32,1.32])p(.035,.97,z,.20,.12,.15,0x748d92);
  }else if(f.kind==='hoses'){
   for(const z of [-.70,.70]){p(-.13,.56,z,.28,.94,.95,0x526c73);const r=hydraulicCylinder(g,.092,.56,z,.85,.28,0x718a91);r.rotation.z=Math.PI/2;const reel=hydraulicCylinder(g,.224,.56,z,.59,.096,0x293f4a);reel.rotation.z=Math.PI/2;p(.264,.56,z,.026,.19,.15,0xd4aa54);p(.14,.13,z+.32,.12,.25,.07,0x263c48);}
  }else{
   for(const z of [-1,0,1]){p(-.052,.63,z,.26,.94,.95,0x607d82);p(.092,.62,z,.026,.76,.90,0x344c57);p(.114,.68,z,.022,.46,.67,0x738e96);for(let j=0;j<4;j++)p(.136,.32+j*.075,z,.024,.026,.63,0x293f4a);p(.161,.76,z+.31,.022,.13,.06,0xcbb070);}
  }
  if(webgl)stableBoxBatch(g,cube,parts,g.name+' · Stahlbau');
 }
 if(!webgl){root.updateWorldMatrix(true,true);root.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});}return root;
}
