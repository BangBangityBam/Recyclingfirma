import * as T from 'three';
import {HALL,CHUTE,CHUTE_CEILING,clearRoofSpan,roofLightZ} from './hall';
import {PAPER_BIN} from './intake';

function surface(w:number,h:number,paint:(c:CanvasRenderingContext2D)=>void){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 paint(canvas.getContext('2d')!);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=1;
 return new T.MeshBasicMaterial({map});
}

// Paint in metres. All shading and markings share a single floor texture.
export function concrete(){
 const W=HALL.maxX-HALL.minX+.32,D=HALL.maxZ-HALL.minZ+.32;
 return surface(2048,2048,c=>{
  c.scale(2048/W,2048/D);c.translate(.16-HALL.minX,D/2);
  const rect=(x:number,z:number,w:number,d:number,color:string)=>{
   c.fillStyle=color;c.fillRect(x,z,w,d);
  };
  for(let i=-9;i<=3;i++)for(let j=-7;j<=6;j++){
   const x=i*4-2,z=j*4-2;
   rect(x,z,4.03,4.03,'#b6a989');
   rect(x+.035,z+.035,3.965,3.965,['#e4d3ae','#dfccaa','#e9d8b9','#dfcdab'][Math.abs(i*3+j*7+i*j)%4]);
   rect(x+.04,z+.04,3.96,.035,'#fff1cf');
  }
  for(let i=0;i<3200;i++)rect(Math.sin(i*1.87)*23-12,Math.sin(i*2.83)*25,.04+.09*(i%3),.045,'#33445214');
  // Light from the high windows.
  c.save();c.transform(1,-.44,0,1,0,0);
  for(let z=-38;z<35;z+=8)for(let j=0;j<3;j++)for(const x of [-32,-28,-7,-3,1,5])
   rect(x,z+j*1.26,3.82,1.14,'#fff3c42e');
  c.restore();
  for(const [x,z,w,d] of [[0,-6.2,4,4],[PAPER_BIN.x,PAPER_BIN.z,3.7,4]]){
   const color=x?'#1583ef':'#ff7025';
   rect(x-1.24,z+1.98,2.48,5.18,'#253f62');
   rect(x-1.16,z+1.98,2.32,5.08,color);
   rect(x-1,z+1.98,2,4.96,x?'#55bfff':'#ffb631');
   rect(x-w/2,z-d/2,w,d,'#44596a');
   rect(x-w/2,z-d/2,w,.14,color);
   for(const s of [-1,1])rect(x+s*(w/2-.07),z-d/2,.14,d,color);
   for(let i=0;i<10;i++){
    c.save();c.translate(x-w/2+.14+i*(w-.28)/10,z+d/2-.28);c.transform(1,0,.55,1,0,0);
    rect(0,0,.19,.28,color);c.restore();
   }
   for(const s of [-1,1])rect(x+s*1.04,z+2,.085,4.75,color);
   for(const y of [-2.92,-2.32,-1.72]){
    c.fillStyle='#fff8d4';c.beginPath();
    for(const [a,b] of [[-.68,.35],[0,0],[.68,.35],[.68,.61],[0,.26],[-.68,.61]])c.lineTo(x+a,y+b);
    c.closePath();c.fill();
   }
  }
  for(let z=-22;z<23;z+=2)rect(-8.6,z,.12,1.2,'#ffe49b');
  function shade(x:number,z:number,w:number,d:number){
   c.save();c.translate(x,z);c.scale(w,d);
   const g=c.createRadialGradient(0,0,.24,0,0,1);
   g.addColorStop(0,'#0a192bc9');g.addColorStop(1,'#14223800');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  shade(0,-6.3,2.35,1.83);shade(-5.4,-6,3.8,1.46);

 });
}

// One instanced batch for the structural steel, one for luminous panels.
export function fitHall(scene:T.Scene){
 const steel=0x203d60,trim=0x28a1b8,orange=0xffab24;
 const beams:T.Matrix4[]=[],colors:number[]=[],lights:T.Matrix4[]=[];
 function beam(x:number,y:number,z:number,w:number,h:number,d:number,color:number,angle=0){
  const m=new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
  if(color===0)lights.push(m);
  else {beams.push(m);colors.push(color);}
 }
 for(let z=-20;z<=20;z+=8){
  for(const [lo,hi] of clearRoofSpan(-33.25,10.25,z))beam((lo+hi)/2,6.18,z,hi-lo,.15,.19,steel);
  for(let i=0;i<22;i++){
   const x=-32.25+i*1.97;
   if(Math.abs(z-CHUTE.z)<CHUTE_CEILING.clearZ&&Math.abs(x-CHUTE.x)<CHUTE_CEILING.clearX+1.2)continue;
   beam(x,6.57,z,2.13,.105,.11,trim,(i%2?-1:1)*.37);
  }
  for(const x of [-28,-17,-5,6])beam(x,6.72,roofLightZ(x,z),.36,.08,2.55,0);
 }
 for(const x of [-31,-23,-15,-8,0,8])beam(x,7.05,0,.24,.28,48.5,steel);
 for(const x of [-9.2,7.7])beam(x,5.98,0,.16,.16,48.6,orange);
 for(const s of [-1,1]){
  const z=s*24.09;
  for(let i=0;i<8;i++){
   const x=HALL.minX+.36+i*(HALL.maxX-HALL.minX-.72)/8;
   beam(x,3.6,z,.29,7.15,.36,steel);
   beam(x+2.7,4.69,z,5.1,2.32,.36,trim);
   for(let j=0;j<4;j++)beam(x+.82+j*1.25,4.69,z-s*.21,1.16,2.02,.08,0);
   beam(x+2.7,4.7,z-s*.28,5.12,.09,.09,trim);
  }
  const x=s===1?10.08:-33.21;
  for(let i=0;i<8;i++){
   const a=-21+i*6;
   if(s===1&&a>=3&&a<=9)continue;
   beam(x,4.64,a,.21,2.5,5.50,steel);
   for(let j=0;j<4;j++)beam(x-s*.13,4.64,a-2.1+j*1.4,.09,2.23,1.31,0);
   beam(x-s*.21,4.55,a,.09,.08,5.5,trim);
   beam(x,1.0725,a,.19,2.145,6,0x00999f);
   beam(x,2.21,a,.23,.13,6,orange);
   beam(x-s*.12,3.6,a-2.91,.31,7.18,.24,steel);
  }
 }
 // Painted panorama on the long wall. The window band shares one texture.
 const mural=surface(4096,640,c=>{
  const rect=(x:number,y:number,w:number,h:number,s:string)=>{c.fillStyle=s;c.fillRect(x,y,w,h);};
  const dot=(x:number,y:number,r:number,s:string)=>{c.fillStyle=s;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
  rect(0,0,4096,640,'#63ccff');
  for(let j=0;j<19;j++){
   const x=j*228+94,y=58+45*Math.sin(j*73);
   for(let k=0;k<3;k++)dot(x+k*39,y+Math.abs(k-1)*12,46-k*3,'#fffcdf');
  }
  for(let j=0;j<54;j++)dot(j*80,332+Math.sin(j)*55,152,'#68b9c9');
  for(let j=0;j<134;j++)dot(j*31,331+Math.sin(j*1.65)*29,64,'#36ad8b');
  for(let j=0;j<32;j++)rect(j*128,0,9,348,'#1e4c74');
  rect(0,135,4096,10,'#1e4c74');
  rect(0,331,4096,310,'#ffeab7');
  rect(0,332,4096,23,'#234664');
  rect(0,447,4096,193,'#009ca8');
  rect(0,439,4096,19,'#ff963e');
  rect(0,608,4096,32,'#243c63');
  for(let j=0;j<8;j++){
   const x=j*512;
   rect(x,0,23,650,'#234664');
   for(let k=0;k<4;k++){
    c.fillStyle='#fffbdf';c.beginPath();
    for(const [a,b] of [[0,0],[30,0],[54,26],[30,52],[0,52],[24,26]])c.lineTo(x+151+k*52+a,509+b);
    c.fill();
   }
  }
 });
 for(const s of [-1,1]){
  const wall=new T.Mesh(new T.PlaneGeometry(43.02,6.63),mural);
  wall.position.set(-11.55,3.36,s*23.62);wall.rotation.y=s>0?Math.PI:0;scene.add(wall);
 }
 // Festoon flags run above the player's sightline.
 const flags:number[]=[],tints:number[]=[];
 for(const z of [-3,-14,14]){
  for(let j=0;j<45;j++){
   const x=-32+j*.94,top=5.94-.47*Math.sin(Math.PI*(j%11)/11);
   const color=new T.Color([0xff674d,0xffcf31,0x29d8c0,0x489aff][j%4]);
   flags.push(x,top,z,x+.81,top,z,x+.405,top-.82,z);
   for(let k=0;k<3;k++)tints.push(color.r,color.g,color.b);
   beam(x+.46,top+.03,z,1.09,.056,.07,steel,-.14*Math.cos(Math.PI*(j%11)/11));
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(flags,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 scene.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
 // Signs hang clear of the largest hopper and the moving conveyor.
 for(const [x,z,label,accent] of [[0,-6.2,'METALL','#ffad24'],[PAPER_BIN.x,PAPER_BIN.z,'KARTON','#48caff']] as const){
  for(const dx of [-1.18,1.18])beam(x+dx,5.44,z,.052,3.02,.052,steel);
  beam(x,3.91,z,3.25,.99,.16,steel);
  const panel=new T.Mesh(new T.PlaneGeometry(3.14,.88),surface(512,144,c=>{
   c.fillStyle=x?'#087de2':'#f25a21';c.fillRect(0,0,512,144);
   c.fillStyle=accent;c.fillRect(0,0,128,144);c.fillRect(0,133,512,11);
   c.fillStyle='#102b41';c.save();c.translate(64,70);
   if(x){
    c.fillRect(-39,-27,78,63);c.fillStyle=accent;c.fillRect(-9,-27,18,27);
   }else{
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillRect(-9,-46,18,21)}
    c.beginPath();c.arc(0,0,37,0,Math.PI*2);c.arc(0,0,15,0,Math.PI*2,true);c.fill();
   }
   c.restore();c.fillStyle='#fffcec';c.textAlign='center';c.font='900 72px sans-serif';c.lineWidth=9;c.strokeStyle='#183550';c.lineJoin='round';c.strokeText(label,320,93,345);c.fillText(label,320,93,345);
  }));
  panel.position.set(x,3.91,z+.09);scene.add(panel);
 }
 for(const [frames,material] of [[beams,new T.MeshLambertMaterial()],[lights,new T.MeshBasicMaterial({color:0xe0f8ff})]] as const){
  const batch=new T.InstancedMesh(new T.BoxGeometry(),material,frames.length);
  frames.forEach((m,i)=>{batch.setMatrixAt(i,m);if(frames===beams)batch.setColorAt(i,new T.Color(colors[i]));});
  scene.add(batch);
 }
}

// Ground contact only. No shadow maps or individual draw calls for loose items.
export function contactShadows(scene:T.Scene,limit:number){
 const material=surface(64,64,c=>{
  const g=c.createRadialGradient(32,32,4,32,32,32);
  g.addColorStop(0,'#101e33bc');g.addColorStop(.6,'#1323385c');g.addColorStop(1,'#14243800');
  c.fillStyle=g;c.fillRect(0,0,64,64);
 });
 material.transparent=true;material.depthWrite=false;
 const batch=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),material,limit);
 batch.count=0;batch.frustumCulled=false;scene.add(batch);
 const matrix=new T.Matrix4();
 return (items:readonly {mesh:T.Group,mode:string,gone:boolean,kind:number}[],types:readonly {size:number[]}[])=>{
  let n=0;
  for(const s of items){
   const {x,y,z}=s.mesh.position;
   if(s.gone||s.mode!=='loose'||x>HALL.maxX||y>1||n>=limit)continue;
   const [w,h,d]=types[s.kind].size;
   const r=Math.max(w,d)*1.85*Math.min(1,1-y+h*.5);
   batch.setMatrixAt(n++,matrix.makeScale(r,1,r*.86).setPosition(x+.035,.009,z-.035));
  }
  batch.count=n;batch.instanceMatrix.needsUpdate=true;
 };
}
