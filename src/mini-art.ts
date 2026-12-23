import * as T from 'three';
import {factoryModel} from './factory-art';
import {fixedNameplate} from './station-nameplate';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
const roundCache=new Map<string,{geometry:T.BufferGeometry,material:T.MeshLambertMaterial,fallback:T.MeshLambertMaterial}>();
function tube(parent:T.Object3D,x:number,y:number,z:number,top:number,bottom:number,h:number,color:number){
 const key=[top,bottom,h,color].join('/');
 let art=roundCache.get(key);
 if(!art){
  const geometry=new T.CylinderGeometry(top,bottom,h,12);
  const rgb=new T.Color(color),colors=new Float32Array(geometry.attributes.position.count*3);
  for(let i=0;i<colors.length;i+=3)rgb.toArray(colors,i);
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  art={geometry,material:new T.MeshLambertMaterial({vertexColors:true}),fallback:new T.MeshLambertMaterial({color})};roundCache.set(key,art);
 }
 const m=new T.Mesh(art.geometry,art.material);m.userData.fallbackMaterial=art.fallback;m.position.set(x,y,z);parent.add(m);return m;
}
export function miniPiece(parent:T.Group,kind:number,box:Shape){
 const b=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>box(parent,x,y,z,w,h,d,c);
 if(kind===0){
  factoryModel(parent,'machine-connection-hole',0,0,0,.56,.32,.48,0,0x677d8b);
  factoryModel(parent,'cog-a',0,.27,0,.41,.11,.40,0,0xb1c7cf);
 }else if(kind===1){
  tube(parent,0,.205,0,.165,.165,.39,0xb8c3cd);
  tube(parent,0,.014,0,.171,.171,.028,0xd1dcde);
  tube(parent,0,.403,0,.174,.174,.028,0xd9e2e2);
  tube(parent,0,.216,0,.167,.167,.13,0x4f819d);
  b(.035,.422,0,.074,.014,.104,0x566a72);
 }else if(kind===2){
  tube(parent,0,.19,0,.155,.158,.38,0x4bb9a5);
  tube(parent,0,.421,0,.078,.155,.092,0x65cbbb);
  tube(parent,0,.502,0,.074,.074,.075,0x56a99d);
  tube(parent,0,.563,0,.091,.091,.049,0xe6d6a1);
  tube(parent,0,.21,0,.159,.16,.12,0xe6f0d7);
  for(const y of [.075,.13,.30,.355])tube(parent,0,y,0,.159,.159,.018,0x338f86);
 }else if(kind===3){
  b(-.04,.017,0,.62,.034,.44,0xe0dac7).rotation.y=-.08;
  b(.015,.042,.02,.60,.022,.43,0xf6efdc).rotation.y=.15;
  b(.025,.066,.035,.54,.024,.38,0xfff7e2).rotation.y=.21;
  for(const z of [-.08,.03,.13])b(.02,.08,z,.35,.006,.015,0x7e8a88).rotation.y=.21;
 }else if(kind===4){
  factoryModel(parent,'box-small',0,0,0,.59,.37,.46,0,0xb88851);
  b(0,.369,0,.59,.032,.46,0xcfa36b);
  b(0,.39,0,.11,.012,.46,0xe1be8c);
  b(.13,.17,.234,.17,.09,.01,0xe5d5b6);
 }else{
  tube(parent,0,.17,0,.15,.155,.34,0x609b61);
  tube(parent,0,.40,0,.072,.15,.12,0x79ac6f);
  tube(parent,0,.505,0,.072,.072,.09,0x538459);
  tube(parent,0,.561,0,.085,.085,.032,0xd3bc8f);
  tube(parent,0,.21,0,.153,.153,.142,0xcda977);
  tube(parent,0,.015,0,.156,.156,.025,0x325b40);
 }
 return parent;
}
export function miniBin(scene:T.Scene,box:Shape,x:number,z:number,color:number,label:string,index:number){
 const g=new T.Group();g.name='Sortierbehälter · '+label;g.position.set(x,0,z);scene.add(g);
 const b=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>box(g,x,y,z,w,h,d,c);
 b(0,.12,0,1.58,.24,1.38,0x364d4d);
 for(const side of [-1,1]){
  b(side*.735,.54,0,.13,.88,1.38,color);
  b(0,.54,side*.62,1.45,.88,.14,color);
  b(side*.76,.99,0,.17,.14,1.46,0x253c3e);
  b(0,.99,side*.66,1.45,.14,.17,0x253c3e);
  // Dark folded bag liner, clamped below the rim and open at the center.
  for(let j=0;j<5;j++){
   b(side*(.656-.014*(j%2)),.59,-.43+j*.215,.043,.67,.216,j%2?0x263439:0x304249);
   b(-.52+j*.26,.59,side*(.532-.013*(j%2)),.267,.67,.045,j%2?0x243336:0x293b40);
  }
  b(side*.61,.992,0,.16,.047,1.24,0x2c4548);
 }
 b(0,.26,0,1.31,.18,1.08,0x17272d);
 b(0,.50,.696,1.31,.48,.038,color);
 b(0,.75,.72,1.31,.075,.037,0xf1cb77);
 fixedNameplate(g,label,.0,.56,.733,1.15,.34);
 // Physically fixed indicator on each bin; the button remains anchored
 // to the existing mouth and changes score only via the existing handler.
 const beacon=new T.Mesh(new T.BoxGeometry(.27,.078,.08),new T.MeshBasicMaterial({color:0x627b7e}));
 beacon.position.set(0,.96,.755);g.add(beacon);
 g.userData.index=index;return beacon;
}
