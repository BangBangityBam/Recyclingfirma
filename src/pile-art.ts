import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {factoryModel} from './factory-art';

// Both loose bodies and instanced stock use the same indexed, coloured mesh.
const cache=new Map<number,T.BufferGeometry>();
const models=['cog-a','piston-thin-round','machine-connection-hole',null,'pipe-large-bend','box-small'] as const;
const paint=new T.MeshLambertMaterial({vertexColors:true});
const fallback=[0x9b765a,0xaeb7b9,0x548d85,0x7e8990,0x718c95,0xbca17a].map(color=>new T.MeshLambertMaterial({color}));
function block(w:number,h:number,d:number,y:number,z:number,c:number){
 const g=new T.BoxGeometry(w,h,d).translate(0,y,z);
 g.deleteAttribute('uv');
 const rgb=new T.Color(c),data=new Float32Array(g.attributes.position.count*3);
 for(let j=0;j<data.length;j+=3)rgb.toArray(data,j);
 g.setAttribute('color',new T.BufferAttribute(data,3));return g;
}
// Color-only, cached material restoration on the licensed source meshes.
// The actual triangle positions, bounds, normals and indices feed the
// contact solver directly: never add surface chips or collision geometry.
// Highlights pick out the already modeled machined rims, bolts and joints;
// a spatially coherent oxide patch weathers just the outside casting.
function surfaceFinish(kind:number,g:T.BufferGeometry){
 const p=g.getAttribute('position'),n=g.getAttribute('normal'),colors=g.getAttribute('color');
 const old=new T.Color(),sRGB=new T.Color(),out=new T.Color(),warm=new T.Color(0x99593b),fringe=new T.Color(0xc2b6a1);
 const steel=new T.Color(0xa4b1b6),darkSteel=new T.Color(0x59676d),kraft=new T.Color(0xc6a276);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),up=Math.max(0,n.getY(i)),side=Math.max(Math.abs(n.getX(i)),Math.abs(n.getZ(i))),rad=Math.hypot(x,z);
  old.setRGB(colors.getX(i),colors.getY(i),colors.getZ(i));sRGB.copy(old).convertLinearToSRGB();
  const shade=.53+.57*Math.max(sRGB.r,sRGB.g,sRGB.b);
  const wear=.5+.5*Math.sin(x*9.2+z*6.1+y*7.9)*Math.cos(z*8.4-y*4.6);
  if(kind===0){ // exposed machined tooth tops and red oxide in the cast core
   out.copy(steel).lerp(warm,(rad>.44?.42:.69)+wear*.19);
   if(rad>.43&&up>.6)out.lerp(fringe,.60);
   out.multiplyScalar(shade*(.89+.14*wear));
  }else if(kind===1){ // polished piston rod / dark hydraulic sleeve
   out.copy(y>.17?steel:darkSteel).multiplyScalar(shade*(.94+.14*wear));
   if(y>.15&&y<.26)out.lerp(warm,.28);if(y>.32&&side>.5)out.lerp(new T.Color(0xdce5e0),.48);
  }else if(kind===2){ // teal cast flange, silver mounting lip, untouched ochre lugs
   if(sRGB.r>sRGB.b+.12)out.copy(old).lerp(new T.Color(0xb89a58),.26);
   else{out.copy(new T.Color(0x55918a)).multiplyScalar(shade*.94);if(up>.5&&y>.25)out.lerp(steel,.50);if(wear>.75&&side>.7)out.lerp(darkSteel,.23);}
  }else if(kind===3){ // grey breaker cover / dark opening / bright handle
   out.copy(old);
   if(sRGB.r>.57){out.copy(new T.Color(0x7c8a91)).lerp(steel,up*.42);if(wear>.79)out.lerp(fringe,.19);}
   else if(sRGB.r>.32)out.copy(new T.Color(0xd2c1a1)).multiplyScalar(shade);else out.copy(new T.Color(0x394448));
  }else if(kind===4){ // galvanized pipe and oxidized joining rings
   out.copy(new T.Color(0x829b9f)).multiplyScalar(shade*(.86+.18*wear));
   if(Math.abs(y)>.33)out.lerp(warm,.31+.19*wear);
   if(up>.65)out.lerp(steel,.32);
  }else if(kind===5){ // kraft carton with broad flap/tape and old label
   if(sRGB.b>sRGB.r)out.copy(new T.Color(0x608e9f)).lerp(new T.Color(0xc8d3c2),.13+wear*.14);
   else{out.copy(kraft).multiplyScalar(shade*(.89+.12*wear));if(y>.35&&Math.abs(z)<.23)out.lerp(new T.Color(0xe1ce9c),.66);}
  }else continue;
  colors.setXYZ(i,out.r,out.g,out.b);
 }
 colors.needsUpdate=true;
}
export function pileShape(kind:number){
 const cached=cache.get(kind);if(cached)return cached;
 const name=models[kind];
 const base=name?factoryModel(new T.Group(),name,0,0,0,1,1,1).geometry.clone().translate(0,-.5,0):block(1,1,1,0,0,0xb2b0a0);
 const parts=[base];
 if(kind===3)parts.push(block(.57,.53,.027/.62,.01/.65,.51,0x424747),block(.74,.05/.62,.025/.62,.38,.515,0x67675d));
 if(kind===5)parts.push(block(.45,.47,.012/.28,0,.505,0x4b9dc7));
 const geometry=parts.length===1?base:mergeGeometries(parts);
 surfaceFinish(kind,geometry);
 cache.set(kind,geometry);return geometry;
}
export function scrapModel(kind:number){
 const mesh=new T.Mesh(pileShape(kind),paint);
 mesh.userData.fallbackMaterial=fallback[kind];return mesh;
}
