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
 const w=(width+4)*scale,h=7.5*scale;
 const backing=box(parent,x,y,z,w,h,.046,0x293936);backing.name='Maschinenschild · Gehäuse '+label;
 // One rigid graphic face keeps the established pixel lettering intact
 // instead of sorting each letter/glyph block as independent geometry.
 // This removes the missing half-label at grazing camera angles.
 const canvas=document.createElement('canvas'),unit=8;canvas.width=(width+4)*unit;canvas.height=7.5*unit;
 const c=canvas.getContext('2d')!;c.fillStyle='#293936';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#fff2c4';
 let cursor=2;
 for(const glyph of words){for(const [r,line] of glyph.entries())for(const run of line.matchAll(/1+/g))c.fillRect((cursor+(run.index??0))*unit,1.25*unit+r*unit,run[0].length*unit*.97,unit*.95);cursor+=glyph[0].length+1;}
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture}));face.position.set(x,y,z+.027);face.scale.set(w,h,1);face.name='Maschinenschild · '+label;face.userData.display=canvas;parent.add(face);return face;
}
