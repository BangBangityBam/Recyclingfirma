import * as T from 'three';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
const glyphs:Record<string,string[]>={
 A:['01110','10001','11111','10001','10001'], E:['11111','10000','11110','10000','11111'],
 K:['10001','10010','11100','10010','10001'], L:['10000','10000','10000','10000','11111'],
 M:['10001','11011','10101','10001','10001'], N:['10001','11001','10101','10011','10001'],
 O:['01110','10001','10001','10001','01110'], R:['11110','10001','11110','10010','10001'],
 T:['11111','00100','00100','00100','00100'], P:['11110','10001','11110','10000','10000'],
 I:['111','010','010','010','111'], U:['10001','10001','10001','10001','01110'],
 S:['01111','10000','01110','00001','11110'], F:['11111','10000','11110','10000','10000']
};
export function plaque(parent:T.Object3D,box:Shape,label:string,x:number,y:number,z:number,scale:number){
 const words=[...label].map(ch=>glyphs[ch]??['000','000','000','000','000']);
 const width=words.reduce((n,g)=>n+g[0].length+1,-1);
 box(parent,x,y,z,(width+4)*scale,7.5*scale,.046,0x293936);
 let cursor=0;
 for(const g of words){
  for(const [r,line] of g.entries()){
   for(const run of line.matchAll(/1+/g)){
    const pos=cursor+(run.index??0)+(run[0].length-1)/2;
    box(parent,x+(pos-(width-1)*.5)*scale,y+(2-r)*scale,z+.032,run[0].length*scale*.97,scale*.95,.017,0xfff2c4);
   }
  }
  cursor+=g[0].length+1;
 }
}
