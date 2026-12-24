import * as T from 'three';
import {stableBoxBatch} from './stable-box-faces';
import type {PlantMaterial} from './park-plants';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type Sign=(p:T.Object3D,txt:string,x:number,y:number,z:number,w:number,h:number,yaw:number,flat?:boolean)=>T.Mesh|void;
const cube=new T.BoxGeometry(1,1,1);
const colors:Partial<Record<PlantMaterial,{body:number;lid:number;stripe:number;label:string}>>={
 electronics:{body:0xb88a37,lid:0x526064,stripe:0xe0bd71,label:'E-SCHROTT'},
 rubble:{body:0x7d8176,lid:0x677477,stripe:0xc6c7a8,label:'MINERAL'},
 tires:{body:0x58686a,lid:0x394d52,stripe:0x93acaa,label:'GUMMI'},
 bio:{body:0x637c53,lid:0x485f45,stripe:0xc1c89a,label:'ORGANIK'}
};
// The same six actual inventory groups remain independently visible.
// All box, lid, label and lashing geometry stays inside the old
// 1.32 x .98 x 1.00 metre cargo envelope.
export function residueContainer(g:T.Group,box:Box,sign:Sign,material:PlantMaterial,webgl:boolean){
 const c=colors[material]??colors.electronics!;g.name='Versiegelte Reststoffbox · '+material;
 const parts:{matrix:T.Matrix4;color:T.Color}[]=[];
 const b=(x:number,y:number,z:number,w:number,h:number,d:number,col:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(col)});else box(g,x,y,z,w,h,d,col);};
 b(0,.065,0,1.26,.13,.95,0x3d4c52);
 b(0,.50,0,1.20,.74,.89,c.body);
 b(0,.91,0,1.32,.13,.98,c.lid);
 for(const side of [-1,1]){
  for(const dx of [-.44,.44])b(dx,.50,side*.45,.105,.67,.04,c.lid);
  b(0,.19,side*.455,1.16,.08,.033,c.lid);
  b(0,.80,side*.455,1.16,.082,.033,c.lid);
  for(const dz of [-.31,.31])b(side*.605,.50,dz,.052,.67,.105,c.lid);
  b(side*.49,.986,0,.075,.028,.50,c.stripe);
 }
 // Recessed label and locking latches distinguish the material containers.
 b(0,.51,.463,.69,.31,.032,c.stripe);
 const label=sign(g,c.label,0,.51,.481,.61,.22,0);
 if(label)label.name='Behälterkennzeichnung · '+material;
 for(const x of [-.46,.46]){b(x,.86,.465,.14,.12,.028,0x9facaa);b(x,.741,.465,.09,.13,.028,0x354b55);}
 if(webgl)stableBoxBatch(g,cube,parts,g.name+' · feste Bauteile');
}
export function recoveredSteelStack(g:T.Group,box:Box,webgl:boolean){
 g.name='Stahlrückgewinnung · gebündelte Platte';
 const parts:{matrix:T.Matrix4;color:T.Color}[]=[];
 const b=(x:number,y:number,z:number,w:number,h:number,d:number,col:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(col)});else box(g,x,y,z,w,h,d,col);};
 for(const x of [-.43,0,.43])b(x,.045,0,.15,.09,.91,0x3f5159);
 b(0,.1125,0,1.26,.045,.90,0x778a8c);
 for(let k=0;k<4;k++){
  b(0,.187+k*.091,(k%2-.5)*.065,1.18,.078,.83,k%2?0x8c9ca0:0xaab8b9);
  b(0,.18+k*.091,.427,1.16,.036,.018,0x62787c);
 }
 for(const x of [-.37,.37]){
  b(x,.513,0,.075,.018,.87,0x3f535a);
  for(const z of [-.423,.423])b(x,.32,z,.075,.39,.024,0x3f535a);
 }
 if(webgl)stableBoxBatch(g,cube,parts,g.name+' · feste Bauteile');
}
