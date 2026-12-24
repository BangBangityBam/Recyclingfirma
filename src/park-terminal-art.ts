import * as T from 'three';
import {factoryModel} from './factory-art';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type Sign=(p:T.Object3D,txt:string,x:number,y:number,z:number,w:number,h:number,yaw:number,flat?:boolean)=>T.Mesh|void;
type Panel={x:number;z:number;w:number;d:number;h:number};
export type TerminalFamily='office'|'workshop'|'freight'|'processing';
export const terminalFamily=(label:string):TerminalFamily=>label==='AUFTRÄGE'||label==='FORSCHUNG'?'office':label==='FUHRPARK'||label==='SERVICE'||label==='FAHRZEUGWECHSEL'?'workshop':label==='WARENANNAHME'||label==='LAGER'||label==='ZENTRALLAGER'?'freight':'processing';
const palette:Record<TerminalFamily,{body:number;trim:number;plate:number}>={
 office:{body:0x577c91,trim:0xa3b9bf,plate:0x364e5c},
 workshop:{body:0x695a47,trim:0xd7a559,plate:0x50463b},
 freight:{body:0x687c67,trim:0xadb49a,plate:0x425746},
 processing:{body:0x426b70,trim:0x82b8b5,plate:0x34535a}
};
// The console remains inside its original physical body. The new badges are
// static industrial identification plates, not live readings or new controls.
export function parkTerminalArt(root:T.Group,box:Box,sign:Sign,o:Panel,label:string){
 const family=terminalFamily(label),p=palette[family];
 const g=new T.Group();g.name='Bedienterminal · '+label;g.userData.terminalFamily=family;g.position.set(o.x,0,o.z);root.add(g);
 const b=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>box(g,x,y,z,w,h,d,c);
 b(0,.11,0,o.w,.22,o.d,0x3f535a);
 b(0,.76,0,.58,1.10,.36,p.body);
 // Rigid front door with a single fixed graphic face: avoids the
 // per-triangle ordering artifacts of small overlapping decals in Canvas.
 b(0,.74,.189,.42,.73,.116,p.plate);
 const face=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:p.trim}));
 face.name='Funktionskennzeichen · '+family;face.scale.set(.40,.71,1);face.position.set(0,.74,.249);g.add(face);
 const canvas=typeof document==='undefined'?undefined:document.createElement('canvas');
 const c=canvas?.getContext('2d');
 if(canvas&&c){
  canvas.width=160;canvas.height=284;
  const hex=(v:number)=>'#'+v.toString(16).padStart(6,'0');
  const r=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  r(0,0,160,284,hex(p.body));r(4,4,152,276,hex(p.trim));r(10,10,140,264,hex(p.plate));
  r(18,32,104,112,'#263a42');r(20,34,100,108,'#30494e');
  const mark=hex(p.trim),dark='#30494e';
  const polygon=(points:number[][],color:string)=>{c.fillStyle=color;c.beginPath();c.moveTo(...points[0] as [number,number]);for(const pt of points.slice(1))c.lineTo(...pt as [number,number]);c.closePath();c.fill();};
  if(family==='office'){r(45,49,50,76,mark);for(const y of [66,82,98])r(52,y,36,5,dark);}
  else if(family==='freight'){r(38,59,64,54,mark);r(66,59,8,54,dark);r(39,117,14,7,mark);r(88,117,14,7,mark);}
  else if(family==='workshop'){c.save();c.translate(70,88);c.rotate(-.65);r(-7,-27,14,61,mark);r(-20,-40,40,19,mark);r(-8,-42,16,11,dark);r(-11,24,22,13,mark);c.restore();}
  else if(label.includes('GLAS')){r(58,47,24,17,mark);r(63,64,14,20,mark);r(49,84,42,46,mark);r(54,98,32,16,dark);}
  else if(label==='KUNSTSTOFF'){for(const [x,y] of [[37,57],[64,49],[89,65],[48,90],[78,102],[95,91]])r(x,y,14,14,mark);}
  else if(label==='AUTOVERWERTUNG'){r(34,91,73,23,mark);r(46,71,48,23,mark);r(50,75,39,13,dark);r(42,118,15,13,mark);r(86,118,15,13,mark);}
  else if(label==='HOLZVERWERTUNG'){for(const y of [55,80,105]){r(35,y,70,18,mark);r(44,y+5,45,3,dark);}}
  else if(label.includes('ELEKTRO')){r(42,62,56,54,mark);r(51,70,38,38,dark);for(const y of [67,82,97,112]){r(30,y,15,5,mark);r(96,y,15,5,mark);}r(62,81,16,16,mark);}
  else if(label.includes('BAUSCHUTT')){for(const [x,y] of [[35,102],[70,102],[52,79],[84,79],[67,56]])r(x,y,28,18,mark);}
  else if(label.includes('REIFEN')){for(const [radius,color] of [[35,mark],[17,dark]] as const)polygon(Array.from({length:12},(_,i)=>[70+Math.cos(i*Math.PI/6)*radius,87+Math.sin(i*Math.PI/6)*radius]),color);for(const y of [70,84,98])r(34,y,9,4,dark);}
  else if(label.includes('SONDERMÜLL')){c.fillStyle=mark;c.beginPath();c.moveTo(70,48);c.lineTo(110,126);c.lineTo(30,126);c.closePath();c.fill();r(66,71,8,31,dark);r(66,107,8,8,dark);}
  else if(label.includes('BIOMÜLL')){polygon([[41,103],[36,83],[45,66],[70,54],[100,51],[103,75],[94,96],[77,108],[56,115]],mark);c.strokeStyle=dark;c.lineWidth=5;c.beginPath();c.moveTo(45,124);c.lineTo(91,67);c.stroke();}
  else {for(const [x,y] of [[35,83],[61,54],[87,83]])r(x,y,18,28,mark);r(35,116,70,8,mark);}

  for(const y of [178,193,208,223])r(22,y,92,6,'#8b9c9b');
  r(131,121,10,58,'#b6c2bd');r(9,32,9,27,'#8c9b98');r(9,225,9,27,'#8c9b98');
  const material=face.material as T.MeshBasicMaterial,texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;material.color.setHex(0xffffff);material.map=texture;face.userData.display=canvas;
 }
 // Ventilated lower plinth, protected sides and reinforced console.
 for(const side of [-1,1]){b(side*.35,.24,0,.14,.22,.43,0x77898c);b(side*.278,.91,0,.037,.48,.27,p.trim);}

 b(0,1.13,.15,.80,.072,.14,0x819394);
 b(0,1.43,0,1.04,.41,.38,0x2d4751);
 for(const side of [-1,1])b(side*.46,1.43,.194,.045,.40,.029,p.trim);
 factoryModel(g,'screen-panel-wide',0,1.24,-.04,.94,.37,.23,0,0x2d4751);
 b(-.34,1.18,.174,.16,.11,.072,0xe0ac4c);
 b(.34,1.18,.174,.16,.11,.072,0x829b9e);
 sign(g,label,0,1.44,.201,.92,.32,0);
 return g;
}
