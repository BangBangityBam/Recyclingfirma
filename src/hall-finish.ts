import * as T from 'three';
import {Kit,navy,blue,gold,ivory} from './enamel';
import {HALL} from './hall';
import {PAPER_BIN} from './intake';

export function windowTrim(scene:T.Scene){
 const trim=new Kit();
 function run(axis:'x'|'z',at:number,centres:number[],width:number){
  const dir=-Math.sign(at);
  for(const u of centres){
   function rail(offset:number,y:number,inset:number,w:number,h:number,d:number,c:number){
    const a=u+offset,b=at+dir*inset;
    if(axis==='x')trim.add('strip',a,y,b,w,h,d,c);
    else trim.add('strip',b,y,a,d,h,w,c);
   }
   // Clearance for the three fixed direction boards on the inside wall.
   const board=axis==='x'?at<0&&Math.abs(u)<7.3:at<0?Math.abs(u-6)<7.6:Math.abs(u+6.5)<5.8;
   if(!board)rail(0,3.27,.257,width+.36,.16,.194,blue);
   rail(0,5.79,.242,width+.32,.14,.164,navy);
   rail(0,5.915,.229,width+.15,.11,.138,gold);
   for(const sign of [-1,1]){
    rail(sign*(width/2+.09),board?4.685:4.535,.224,.18,board?2.07:2.37,.128,blue);
    if(!board)rail(sign*(width/2-.27),3.065,.222,.28,.25,.124,navy);
   }
   for(let i=-2;i<=2;i++){
    const y=axis==='x'?2.34:1.55;
    rail(i*(width+.18)/5,y,.174,(width+.18)/5-.04,axis==='x'?1.37:2.94,.028,0xc4dde2);
   }
   for(let i=-1;i<=1;i++)rail(0,2.07+i*.16,.204,1.18,.073,.043,0x7395ac);
  }
 }
 for(const z of [HALL.minZ,HALL.maxZ])run('x',z,[-29,-22,-15,-8,-1,6],4.85);
 run('z',HALL.minX,[-20,-12,-4,4,12,20],5.1);
 run('z',HALL.maxX,[-20,-12,-4],5.1);
 run('z',HALL.maxX,[12.5,20],4.9);
 for(const z of [-14,-3,14])for(let n=0;n<7;n++){
  const x=-29.72+n*5.68;
  for(const side of [-1,1])trim.add('pin',x-2.83+side*.135,5.94,z,.886,.17,.886,side===1?gold:blue,0,Math.PI/2);
  if(n%2===0){
   trim.add('strip',x+.68,5.505,z,1.25,.102,.34,navy);
   trim.add('strip',x+.68,5.446,z,1.06,.036,.25,ivory);
  }
 }
 trim.finish(scene,'Halle · Sichtblenden und Rohrschellen');
}

export function slabPaint(c:CanvasRenderingContext2D,x0:number,z0:number,w:number,d:number){
 c.fillStyle='#a8c4d4ad';c.fillRect(x0,z0,w,d);
 for(const x of [-31,-24,-17,-10,-3,4]){
  c.fillStyle='#43648742';c.fillRect(x-.016,z0,.032,d);
  c.fillStyle='#ffffff55';c.fillRect(x+.016,z0,.022,d);
 }
 for(let z=-20;z<=20;z+=5){
  c.fillStyle='#43648742';c.fillRect(x0,z-.018,w,.036);
  c.fillStyle='#ffffff55';c.fillRect(x0,z+.018,w,.021);
 }
 for(const [x,z,r] of [[0,-6.2,2.05],[PAPER_BIN.x,PAPER_BIN.z,1.52],[4.56,-8.68,1.46]]){
  c.save();c.translate(x,z);
  const shade=c.createRadialGradient(0,0,.24,0,0,r*1.43);
  shade.addColorStop(0,'#103657aa');shade.addColorStop(.6,'#15385460');shade.addColorStop(1,'#15385400');
  c.fillStyle=shade;c.fillRect(-2*r,-2*r,4*r,4*r);
  for(const i of [-1,1])for(const j of [-1,1]){
   c.save();c.scale(i,j);c.fillStyle=x?'#fffbe4':'#ffbb32';
   c.fillRect(r-.72,r-.10,.72,.1);c.fillRect(r-.1,r-.72,.1,.62);c.restore();
  }
  c.restore();
 }
}
