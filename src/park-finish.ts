import * as T from 'three';
import {Kit,blue,gold,ivory,mint,navy} from './enamel';

const panels=[blue,mint,gold,0xe97439];
const glass=0x225379,light=0x84def1,wall=0xc1dadf;
const inks:Record<string,number>={
 office:blue,research:mint,fleet:gold,receipt:0xf17b38,storage:blue,sorting:mint,metal:0xee6330,
 plastic:0x138ac7,paper:0xeb9b37,glass:0x11b5b1,dismantle:0xcf6040,electronics:0x7161b6,
 wood:0xb76631,rubble:0xd88c27,tires:0x3876a1,hazardous:0xf05c37,bio:0x66a63c,
 assembly:blue,stockroom:0x268d8f,motors:0xe98722
};
type Box=(o:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;

// All facade relief fits in the front 48 cm of the existing envelope.
// The backing box remains available to the lightweight Canvas renderer.
export function worksFront(root:T.Group,box:Box,x:number,z:number,h:number,id:number,status:string){
 const paint=inks[status]??blue,k=new Kit(),detail=new Kit(),office=status==='office';
 const b=new T.Group();b.position.set(x,0,z);root.add(b);b.name='Halle '+id;
 box(b,0,h/2-.32,-.24,39.89,h-.64,23.52,wall);
 box(b,0,h-.45,-.16,40,.38,23.68,navy);
 k.add('strip',0,h-.76,11.728,39.92,.32,.361,paint);
 k.add('strip',0,h-.465,11.798,28.7,1.17,.404,navy);
 // Three inset sectional doors, or a glazed reception lobby at headquarters.
 for(const u of [-12,0,12]){
  k.add('strip',u,2,11.583,6.5,4,.126,navy);
  for(const sign of [-1,1]){
   k.add('case',u+sign*3.15,1.97,11.8,.38,3.94,.38,paint);
   k.add('case',u+sign*3.15,.44,11.94,.395,.86,.11,navy);
   detail.add('case',u+sign*3.15,.61,11.987,.312,.15,.024,gold);
  }
  k.add('strip',u,4.06,11.8,6.95,.36,.398,paint);
  k.add('case',u,4.066,11.99,2.32,.122,.02,ivory);
  if(office||status==='research'&&u===0){
   for(let t=-2;t<=2;t++){
    k.add('strip',u+t*1.16,1.95,11.695,1.10,3.8,.108,glass);
    detail.add('strip',u+t*1.16,2.27,11.761,1.08,.12,.028,light);
   }
  }else{
   for(let j=0;j<8;j++)k.add('strip',u,.25+j*.48,11.70,5.92,.453,.112,j===5?glass:0x62839a);
   for(let j=-2;j<=2;j++)detail.add('case',u+j*1.13,2.65,11.765,.92,.30,.045,light);
   k.add('strip',u,.135,11.8,5.91,.23,.142,navy);
   k.add('case',u,.69,11.816,.74,.14,.145,ivory);
  }
  if(!office){
   k.add('strip',u,5.82,11.603,9.52,2.28,.166,navy);
   for(let j=-3;j<=3;j++){
    k.add('strip',u+j*1.32,5.82,11.71,1.215,2,.072,glass);
    detail.add('strip',u+j*1.32,6.47,11.775,1.188,.49,.065,light);
   }
   k.add('strip',u,4.66,11.78,9.72,.19,.4,paint);
  }
 }
 for(const s of [-1,1]){
  for(const u of [6,18.72]){
   k.add('strip',u*s,(h-.64)/2,11.71,1.58,h-.64,.383,paint);
   for(let j=0;j<4;j++)detail.add('case',u*s,1.35+j*.29,11.927,.96,.128,.055,navy);
  }
  if(!office){
   // Two instrument pods set between the dock openings.
   const a=s*6;
   if(['storage','stockroom','wood','paper','assembly','motors'].includes(status)){
    for(let i=0;i<3;i++)k.add('case',a,3.25+i*.67,11.902,1.14,.55,.186,i===1?gold:navy);
   }else{
    k.add('pin',a,4.12,11.857,1.26,.22,1.26,navy,Math.PI/2);
    k.add('pin',a,4.12,11.97,.95,.036,.95,ivory,Math.PI/2);
    detail.add('case',a,4.12,11.99,.095,.76,.017,paint,0,s*.65);
   }
  }
  // Capped vertical risers flank the sign. Their highest points match the old roof edge.
  k.add('pin',s*18.6,h+.05,10.86,1.67,.62,1.67,paint);
  k.add('pin',s*18.6,h-.16,10.86,1.83,.15,1.83,gold);
  for(let j=-2;j<=2;j++){
   k.add('strip',s*19.965,h*.51,j*4,.07,h*.55,3.55,glass);
   k.add('strip',s*19.955,h*.81,j*4,.09,.14,3.65,paint);
  }
 }
 // Low roof modules vary by function, kept within the original parapet.
 const service=office||status==='research'||status==='electronics';
 for(const u of [-12,0,12]){
  if(service){
   k.add('strip',u,h-.04,-2,8,.44,12,navy);
   for(let j=-2;j<=2;j++)k.add('strip',u,h+.255,-2+j*2.3,7.64,.15,2.15,blue);
  }else{
   k.add('pin',u,h-.07,-3,5.4,.38,5.4,navy);
   k.add('pin',u,h+.17,-3,4.6,.12,4.6,paint);
   for(let j=-2;j<=2;j++)detail.add('strip',u+j*.71,h+.274,-3,.41,.1,Math.sqrt(4-j*j*.52)*1.84,navy);
  }
 }
 k.finish(b,'Werk '+id);
 const close=new T.Group(),lod=new T.LOD();detail.finish(close,'Werkdetails');
 lod.addLevel(close,0);lod.addLevel(new T.Group(),58,.1);b.add(lod);
}

export function clientFront(root:T.Group,box:Box,b:{x:number;z:number;w:number;h:number;d:number},id:string,north:boolean){
 const group=new T.Group(),k=new Kit();
 group.name='Kundenbetrieb · '+id;group.position.set(b.x,0,b.z);group.rotation.y=north?0:Math.PI;root.add(group);
 const {w,h,d}=b,f=d/2;
 const paint=({residential:0xee8650,supermarket:0x24a281,construction:gold,workshop:blue,
  logistics:0x32629c,satellite:mint,farm:0xc6523a,tradepark:0x785dac} as Record<string,number>)[id];
 const shop=id==='residential'||id==='supermarket'||id==='tradepark';
 box(group,0,(h-.3)/2,-.182,w-.15,h-.3,d-.484,id==='farm'?0xffdfac:wall);
 k.add('strip',0,h-.15,0,w,.30,d,navy);
 k.add('strip',0,h-.82,f-.20,w,1.14,.4,paint);
 for(const s of [-1,1]){
  for(let j=-1;j<=1;j++){
   k.add('strip',s*(w/2-.06),h*.53,j*3.85,.06,1.8,3.25,navy);
   k.add('strip',s*(w/2-.017),h*.53,j*3.85,.034,1.56,3.02,glass);
  }
  k.add('case',s*(w/2-.33),(h-1.39)/2,f-.21,.65,h-1.39,.416,paint);
  k.add('case',s*4.55,1.88,f-.312,1.69,1.94,.23,navy);
  k.add('case',s*4.55,1.88,f-.167,1.45,1.72,.08,light);
  k.add('strip',s*4.55,1.94,f-.107,1.50,.1,.04,navy);
 }
 k.add('strip',0,1.53,f-.356,6.88,3.06,.14,navy);
 for(let j=0;j<6;j++){
  if(shop)k.add('strip',(j-2.5)*1.11,1.54,f-.206,1.04,2.94,.15,glass);
  else k.add('strip',0,.263+j*.497,f-.206,6.68,.465,.15,j===4?light:0x578199);
 }
 if(shop){
  for(let j=-5;j<=5;j++)k.add('case',j*.62,3.094,f-.20,.615,.21,.395,j%2?ivory:paint);
 }else k.add('strip',0,3.084,f-.195,7.1,.19,.384,gold);
 for(let j=-2;j<=2;j++){
  k.add('strip',j*2.39,h*.6,-f+.038,2.14,1.47,.075,navy);
  k.add('strip',j*2.39,h*.6,-f+.012,1.98,1.28,.024,glass);
 }
 k.finish(group,'Kundenfassade');
}

export function bayPaint(root:T.Group,x:number,z:number){
 const k=new Kit();
 for(let i=0;i<4;i++){
  const cx=x-18+12*i;
  for(const s of [-1,1])k.add('strip',cx+s*.62,.009,z+3.65,.27,.014,1.6,gold,0,0,s*.87);
  k.add('strip',cx,.009,z-4.16,6.8,.014,.48,panels[i]);
 }
 k.finish(root,'Parkplatz · Einfahrmarken');
}
