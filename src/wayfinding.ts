import {DEPOT_LEGACY,BULK_LEGACY,INDUSTRY_OLD} from './production-yards';
import * as T from 'three';

// Static, render-only signs. Both faces read naturally when approached.
const letters:Record<string, readonly string[]>={
 A:['01110','10001','10001','11111','10001','10001','10001'],
 B:['11110','10001','10001','11110','10001','10001','11110'],
 C:['01111','10000','10000','10000','10000','10000','01111'],
 D:['11110','10001','10001','10001','10001','10001','11110'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 F:['11111','10000','10000','11110','10000','10000','10000'],
 G:['01111','10000','10000','10111','10001','10001','01111'],
 H:['10001','10001','10001','11111','10001','10001','10001'],
 I:['111','010','010','010','010','010','111'],
 L:['10000','10000','10000','10000','10000','10000','11111'],
 M:['10001','11011','10101','10101','10001','10001','10001'],
 N:['10001','11001','10101','10011','10001','10001','10001'],
 O:['01110','10001','10001','10001','10001','10001','01110'],
 R:['11110','10001','10001','11110','10100','10010','10001'],
 S:['01111','10000','10000','01110','00001','00001','11110'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 U:['10001','10001','10001','10001','10001','10001','01110'],
 ' ':['00','00','00','00','00','00','00']
};
const ink=new T.MeshBasicMaterial({vertexColors:true});
const fallbackMaterial=new T.MeshBasicMaterial({color:0x244441});
export function wayfindingSign(parent:T.Object3D,x:number,y:number,z:number,direction:-1|1,label:string){
 const labelRows=[...label].map(ch=>letters[ch]);
 const units=labelRows.reduce((n,g)=>n+g[0].length+1,-1);
 const scale=Math.min(.050,3.56/units),halfWidth=2.17,halfHeight=.32;
 const positions:number[]=[], colors:number[]=[],indices:number[]=[];
 const color=new T.Color();
 function rect(l:number,b:number,r:number,t:number,offset:number,hex:number){
  const i=positions.length/3;color.setHex(hex);
  positions.push(l,b,offset,r,b,offset,r,t,offset,l,t,offset);
  for(let k=0;k<4;k++)colors.push(color.r,color.g,color.b);
  indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 rect(-halfWidth,-halfHeight,halfWidth,halfHeight,0,0x18332f);
 rect(-2.13,-.277,2.13,.277,.002,0x25534b);
 rect(-2.12,-.272,2.12,-.240,.004,0xe5b360);
 let cursor=-units*scale/2;
 for(const glyph of labelRows){
  for(let row=0;row<7;row++){
   const top=(3.5-row)*scale;
   for(const run of glyph[row].matchAll(/1+/g)){
    const left=cursor+run.index!*scale;
    rect(left,top-scale,left+run[0].length*scale,top,.006,0xfff4db);
   }
  }
  cursor+=(glyph[0].length+1)*scale;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(indices);
 const mesh=new T.Mesh(g,ink);
 mesh.position.set(x,y,z);mesh.rotation.y=direction*Math.PI/2;
 mesh.name=label;mesh.userData.fallbackMaterial=fallbackMaterial;
 // Canvas projects each colored rectangle. Keep the plaque and letters in one
 // painter packet so lettering isn't buried when looking from the side.
 mesh.userData.flatSign=true;
 parent.add(mesh);return mesh;
}

type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export function laneDashes(parent:T.Object3D,box:Box,z:number,sections:readonly (readonly [number,number,number])[]){
 for(const [from,to,surface] of sections){
  for(let x=from+.72;x+.565<=to+1e-8;x+=2.44){
   const mark=box(parent,x,surface+.012,z,1.13,.008,.135,0xe4ded0);
   mark.name='Markierung Fahrweg';
  }
 }
}

// The road still crosses older saved factories. Subtract actual legacy
// loading footprints only when they remain on the central road; new
// relocated stations must not leave pointless old gaps in that road.
export function depotSpineDashes(relocated:{depot:boolean;bulk:boolean}):[number,number,number][]{
 const gaps:[number,number][]=[];
 if(!relocated.depot)gaps.push([DEPOT_LEGACY.park.x-3.75/2-.15,DEPOT_LEGACY.park.x+3.75/2+.15]);
 if(!relocated.bulk)gaps.push([BULK_LEGACY.park.x-3.15/2-.15,BULK_LEGACY.park.x+3.15/2+.15]);
 let spans:[number,number][]=[[24.42,40.82]];
 for(const [a,b] of gaps)spans=spans.flatMap(([x,y])=>b<=x||a>=y?[[x,y]]:[[x,Math.max(x,a)],[Math.min(y,b),y]].filter(([l,r])=>r-l>.1) as [number,number][]);
 return spans.map(([a,b])=>[a,b,0]);
}
export function industrySpineDashes(relocated:boolean):[number,number,number][]{
 return relocated?[[48.4,72.55,0]]:[[48.4,INDUSTRY_OLD.mix.x-4.65/2-.17,0],[INDUSTRY_OLD.mix.x+4.65/2+.17,INDUSTRY_OLD.steel.x-1.5-.38,0]];
}
