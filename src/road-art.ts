import * as T from 'three';

export function roadArt(floors:T.Mesh[],vehicles:T.Object3D[],groups:T.Group[]){
 for(const [i,floor] of floors.entries()){
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d')!,w=floor.scale.x,d=floor.scale.z;
  g.scale(c.width/w,c.height/d);
  const paint=['#21bab2','#549bf8','#ffa52e'][i];
  function rect(x:number,z:number,a:number,b:number,color:string){g.fillStyle=color;g.fillRect(x,z,a,b);}
  rect(0,0,w,d,'#75838a');
  for(let u=0;u<w;u+=2)rect(u,0,.022,d,'#415263');
  rect(0,1,w,d-2,'#4b5b69');
  for(const side of [1,d-1]){
   rect(0,side-.115,w,.23,paint);
   rect(0,side+(side===1?.18:-.27),w,.09,'#fff5d9');
  }
  for(const z of [3.7,5.2])rect(0,z,w,.27,'#172a4026');
  for(let j=0;j<8;j++)rect(1.12,1.55+j*.8,1.32,.41,'#fbf6de');
  for(let x=4;x<w-1;x+=3.4)rect(x,4.45,1.65,.095,'#f4cf73');
  for(let j=0;j<8500;j++)rect(j*3.9451%w,j*2.231%d,.042,.038,j%2?'#20314926':'#ffffff14');
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  floor.material=new T.MeshBasicMaterial({map});
  // Trees beyond the perimeter, leaving both side roads open.
  const trees=new T.InstancedMesh(new T.ConeGeometry(1,1,7),new T.MeshLambertMaterial(),64);
  let n=0;
  for(const z of [-2,15])for(let x=12;x<w+floor.position.x-w/2;x+=2.6){
   if(x<floor.position.x-w/2||(z<0?x<24:x>32&&x<48))continue;
   const h=3.8+1.6*Math.sin(x*4+z);
   for(const j of [0,1]){
    const r=1.8-j*.48;
    trees.setMatrixAt(n,new T.Matrix4().makeScale(r,h*.79,r).setPosition(x,h*(.35+j*.26),z+Math.sin(x)));
    trees.setColorAt(n++,new T.Color(j?0x4a9378:0x25665a));
   }
  }
  trees.count=n;groups[i].add(trees);
 }
 const c=document.createElement('canvas');c.width=c.height=128;
 const g=c.getContext('2d')!,fade=g.createRadialGradient(64,64,26,64,64,64);
 fade.addColorStop(0,'#071521ad');fade.addColorStop(1,'#07152100');
 g.fillStyle=fade;g.fillRect(0,0,128,128);
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
 vehicles.forEach((vehicle,i)=>{
  const m=new T.Mesh(new T.PlaneGeometry(i?3.95:2.85,i?5.15:4.4),shadow);
  m.rotation.x=-Math.PI/2;m.position.y=.115;vehicle.add(m);
 });
}
