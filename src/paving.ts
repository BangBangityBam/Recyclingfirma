import * as T from 'three';
import type {Rect,Sector} from './campus';
type Dock={x:number,z:number,label:string};
export function paving(root:T.Group,s:Sector,islands:Rect[],docks:Dock[]){
 const {x,z,w,d}=s.lot;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const g=canvas.getContext('2d')!;
 g.scale(1024/w,1024/d);g.translate(-x,-z);
 const paint='#'+s.paint.toString(16).padStart(6,'0'),cream='#ffcf55';
 function rect(x:number,z:number,w:number,d:number,c:string){g.fillStyle=c;g.fillRect(x,z,w,d);}
 function path(c:string,...pts:number[]){
  g.fillStyle=c;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill();
 }
 rect(x,z,w,d,['#aab8b6','#abbaca','#b9afa5'][s.code.charCodeAt(0)-65]);
 for(let u=0;u<w;u+=5)for(let v=0;v<d;v+=5){
  rect(x+u,z+v,4.94,4.94,(u*7+v*13)%19<9?'#ffffff0e':'#19364c08');
  rect(x+u,z+v,5,.09,'#23374a32');rect(x+u,z+v,.09,5,'#23374a32');
 }
 // Intersections stay clear. The coloured strips lead around the site.
 const lanes=[.09,.5,.91].map(t=>t*w);
 for(const t of lanes){
  rect(x+t-3.55,z,7.1,d,'#455565');rect(x,z+t-3.55,w,7.1,'#455565');
 }
 for(let turn=0;turn<2;turn++){
  g.save();g.translate(x,z);if(turn){g.translate(w,0);g.rotate(Math.PI/2);}
  for(const t of lanes){
   for(let i=0;i<=lanes.length;i++){
    const u=i?lanes[i-1]+3.55:0;
    const end=i<lanes.length?lanes[i]-3.55:d;
    const len=end-u;
    for(const side of [-1,1]){
     rect(t+side*3.24-.065,u,.13,len,'#f5f3d4');
     rect(t+side*3.57-.13,u,.26,len,paint);
     for(const wheel of [-.67,.67])rect(t+side*1.68+wheel,u,.26,len,'#17283228');
    }
    for(let k=u;k<end;k+=4)rect(t-.08,k,.16,Math.min(end-k,1.8),cream);
   }
   for(const c of lanes){
    for(let k=-3;k<=3;k++)rect(t+k*.86-.23,c+3.96,.46,1.48,'#f3f2e5de');
    g.save();g.translate(t+1.6,c-6.1);
    path('#f8f6e2',-.17,0,.17,0,.17,-1.15,.73,-1.15,0,-2.25,-.73,-1.15,-.17,-1.15);g.restore();
   }
  }
  g.restore();
 }
 // Wide footways follow the outer wall; they are painted and flush, not
 // collision obstacles. Docks get separate black/yellow hazard areas.
 for(const side of [-1,1]){
  const v=side<0?z+.35:z+d-1.65;
  rect(x+.35,v,w-.7,1.3,'#c4ccc4');
  rect(x+.35,v+.05,w-.7,.07,paint);
  for(let u=x+.6;u<x+w-1;u+=2.8){
   rect(u,v+.33,1.45,.08,'#e8eddb');
   // Flush rainwater grates, outside the roadway.
   rect(u+.95,v+.69,.39,.33,'#54656c');
   for(let j=0;j<4;j++)rect(u+1.01+j*.085,v+.74,.035,.23,'#a9b4b1');
  }
 }
 for(const a of islands){
  for(const side of [-1,1]){
   const edge=side>0?a.z+10:a.z;
   rect(a.x,edge,14,side*5.2,'#34435150');
   for(let k=0;k<=4;k++)rect(a.x+k*3.5,edge,.15,side*5.2,cream);
   rect(a.x,edge+side*5.2,14,.15,cream);
   for(let k=0;k<14;k++)rect(a.x+k,edge,1,side*.52,k%2?cream:'#242f3a');
  }
  const h=s.code==='B'?6:4;
  path('#192e4959',a.x,a.z,a.x+h,a.z-h*.74,a.x+14+h,a.z-h*.74,a.x+14+h,a.z+10-h*.74,a.x+14,a.z+10,a.x,a.z+10);
  for(let m=1;m<=4;m++)rect(a.x-m*.2,a.z-m*.2,14+m*.4,10+m*.4,'#192b4118');
 }
 for(const p of docks){
  rect(p.x-3.85,p.z-3.34,7.7,6.68,paint);
  rect(p.x-3.65,p.z-3.14,7.3,6.28,'#233447');
  for(let j=0;j<11;j++)for(const side of [-1,1]){
   const X=p.x-3.52+j*.63,Z=p.z+side*3;
   path(cream,X,Z,X+.33,Z,X+.63,Z-side*.51,X+.3,Z-side*.51);
  }
  rect(p.x-1.95,p.z-5.25,7.1,5.85,'#132e4959');
  // Match the hall's approach arrows. Point in from the centre of the yard.
  g.save();g.translate(p.x,p.z);
  g.rotate(p.label.endsWith('3')?Math.PI/2:p.label.endsWith('2')?Math.PI:0);
  rect(-1.32,3.34,2.64,4.54,'#203647');
  rect(-1.15,3.34,2.3,4.34,paint);
  // Paint legible station codes on the apron, not floating in the air.
  g.fillStyle='#fff5dd';g.font='bold 1.2px sans-serif';g.textAlign='center';
  g.fillText(p.label,0,7.43);
  for(const u of [3.86,4.99,6.12])
   path('#fff8df',-.87,u+.52,0,u,.87,u+.52,.87,u+.96,0,u+.44,-.87,u+.96);
  g.restore();
 }
 for(let i=0;i<7500;i++)rect(x+(i*13.5673)%w,z+(i*2.2741)%d,.12,.095,i%2?'#15203119':'#ffffff18');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const ground=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 ground.rotation.x=-Math.PI/2;ground.position.set(x+w/2,.006,z+d/2);root.add(ground);
}
