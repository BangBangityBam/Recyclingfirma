import * as T from 'three';

// One sky dome, independent of the camera's translation. The panorama is made
// once at startup. Its horizontal period corresponds to a full turn.
export function horizon(scene:T.Scene){
 const sheet=document.createElement('canvas'),w=sheet.width=4096,h=sheet.height=1024;
 const g=sheet.getContext('2d')!;
 const sky=g.createLinearGradient(0,370,0,860);
 sky.addColorStop(0,'#248bd6');sky.addColorStop(.62,'#65ccf4');sky.addColorStop(1,'#fff3ce');
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 let seed=152;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function poly(color:string,...xy:number[]){
  g.fillStyle=color;g.beginPath();
  for(let j=0;j<xy.length;j+=2)g.lineTo(xy[j],xy[j+1]);
  g.closePath();g.fill();
 }
 for(let j=0;j<2;j++){
  const ridge=(x:number)=>825-37*j-(1-j)*74-Math.cos(x*14*Math.PI/w)*28-Math.sin(x*26*Math.PI/w)*21;
  for(let n=0;n<64;n++){
   const x=n*64,y=ridge(x),b=ridge(x+64);
   poly(j?'#599a99':'#82afc8',x-1,y,x+64,b,x+64,h,x-1,h);
   if(y<b)poly(j?'#45888e':'#699bbd',x,y,x+64,b,x+64,847,x+39,b+13);
   if(!j&&Math.min(y,b)<728)poly('#d8f2f5',x,y,x+64,b,x+49,b+7,x+27,(b+y)/2+12,x+20,y+5);
  }
 }
 for(let j=0;j<2;j++){
  const land=(x:number)=>816+17*j-12*Math.sin(x*20*Math.PI/w)-7*Math.cos(x*36*Math.PI/w);
  for(let x=0;x<w;x+=4){
   const y=land(x),size=6+random()*17,color=j?'#366e68':'#529077';
   g.fillStyle=color;g.fillRect(x,y,5,h-y);
   poly(color,x-6,y+2,x,y-size,x+6,y+2);
  }
 }
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;
 const dome=new T.Mesh(new T.SphereGeometry(60,64,28,0,Math.PI*2,0,Math.PI*.6),
  new T.MeshBasicMaterial({map,side:T.BackSide,fog:false,depthWrite:false,depthTest:false}));
 dome.renderOrder=-1000;dome.frustumCulled=false;scene.add(dome);
 return dome;
}

// The Canvas renderer previously lost the entire landscape (and gradient)
// when WebGL was unavailable. Use actual camera-oriented, low-poly horizon
// profiles, with a weather tint matching the world. No extra scene meshes.
export function paintCanvasHorizon(c:CanvasRenderingContext2D,camera:T.PerspectiveCamera,w:number,h:number,zoom:number,sky:T.Color,daylight:number,rain:number,storm:boolean){
 const direction=new T.Vector3(0,0,-1).transformDirection(camera.matrixWorld);
 const horizonY=h/2+zoom*direction.y/Math.max(.15,Math.hypot(direction.x,direction.z));
 const grad=c.createLinearGradient(0,0,0,Math.max(1,Math.min(h,horizonY+120)));
 const upper=sky.clone().multiplyScalar(.75);
 const lower=sky.clone().lerp(new T.Color(0xf0e4ce),daylight*(1-rain*.8)*.24);
 grad.addColorStop(0,upper.getStyle());grad.addColorStop(1,lower.getStyle());
 c.fillStyle=grad;c.fillRect(0,0,w,h);
}
export function paintCanvasRidges(c:CanvasRenderingContext2D,camera:T.PerspectiveCamera,w:number,h:number,zoom:number,sky:T.Color,daylight:number,rain:number,storm:boolean){
 const cameraRotation=camera.matrixWorldInverse.clone();cameraRotation.setPosition(0,0,0);
 const count=64,r=58,near=-.7,wet=rain*(storm?.9:.55);
 const tint=(hex:number)=>new T.Color(hex).lerp(sky,.28+(1-daylight)*.55+wet*.15).multiplyScalar(.45+.55*daylight).getStyle();
 const point=(a:number,y:number)=>new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r).applyMatrix4(cameraRotation);
 const poly=(pts:T.Vector3[],col:string)=>{
  const clip:T.Vector3[]=[];
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],inside=a.z<=near;if(inside)clip.push(a);if(inside!==(b.z<=near))clip.push(a.clone().lerp(b,(near-a.z)/(b.z-a.z)));}
  if(clip.length<3)return;
  const xy=clip.map(p=>[w/2-zoom*p.x/p.z,h/2+zoom*p.y/p.z]);
  if(xy.every(p=>p[0]<0)||xy.every(p=>p[0]>w)||xy.every(p=>p[1]<0)||xy.every(p=>p[1]>h))return;
  c.fillStyle=col;c.beginPath();xy.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
 };
 // Identical azimuth profiles at 0/2π and no camera-position dependence.
 // Draw remote mountains, then lower forest silhouettes. Adjacent faces
 // share endpoints, so a player rotation does not expose gaps in the sky.
 const layers=[
  {base:5.8,amp:1.8,color:0x91b2c2,shade:0x7c9db1},
  {base:3.3,amp:1.25,color:0x6f9a9a,shade:0x5e898a},
  {base:1.2,amp:.65,color:0x567f70,shade:0x497365},
 ];
 for(const [j,l] of layers.entries()){
  const top=(a:number)=>l.base+l.amp*(.57*Math.cos(a*7+j)+.32*Math.sin(a*13-j)+.22*Math.cos(a*19+j*.6));
  // One continuous strip per layer prevents a thin raster seam between
  // neighboring sections; the sparse highlight faces never span a ridge.
  const color=tint(l.color),shade=tint(l.shade);
  const dir=new T.Vector3(0,0,-1).transformDirection(camera.matrixWorld),heading=Math.atan2(dir.z,dir.x);
  // Snap the ends to the shared angular grid. Extend a little beyond
  // the facing half-circle, then clip one contiguous polygon to camera.
  const step=2*Math.PI/count,start=Math.floor((heading-Math.PI*.56)/step),end=Math.ceil((heading+Math.PI*.56)/step);
  const angles=Array.from({length:end-start+1},(_,i)=>(start+i)*step);
  poly([...angles.map(a=>point(a,top(a))),...angles.slice().reverse().map(a=>point(a,-44))],color);
  for(let i=1;i<angles.length;i++){
   const a=angles[i-1],b=angles[i],y=top(a),z=top(b);
   if(j<2&&z>y+.2)poly([point(a,y),point(b,z),point(b,y-.8)],shade);
  }
 }
}
