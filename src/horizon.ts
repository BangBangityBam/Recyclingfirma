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
 // Broad, angular cloud banks with a cool underside.
 for(let n=0;n<23;n++){
  const X=80+n*175+random()*60,Y=528+random()*195;
  g.save();g.translate(X,Y);const a=.52+random()*.94;g.scale(a,a*.81);
  poly('#fff9e9',-74,0,-67,-12,-38,-16,-27,-36,1,-42,18,-36,32,-21,52,-20,64,-8,84,-6,88,0);
  poly('#d5eff6',-74,0,-36,-6,-28,-12,-4,-12,8,-6,45,-4,59,-7,88,0);
  g.fillStyle='#fff9e9';g.fillRect(-102,6,43,4);g.restore();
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
