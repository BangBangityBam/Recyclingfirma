import * as T from 'three';

export function terminal(parent:T.Object3D,x:number,z:number,yaw:number,name:string){
 const root=new T.Group();parent.add(root);root.position.set(x,0,z);root.rotation.y=yaw;
 const block=(y:number,w:number,h:number,d:number,color:number)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}));
  root.add(m);m.position.y=y;
 };
 block(.06,.55,.12,.44,0x263948);block(.68,.16,1.2,.16,0x37576a);
 block(1.12,.27,.09,.22,0xffbf32);block(1.46,1.04,.59,.14,0x142639);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
 const c=canvas.getContext('2d')!;
 c.fillStyle='#073b4b';c.fillRect(0,0,512,256);
 c.fillStyle='#59f6d8';c.fillRect(0,0,512,9);c.fillRect(0,247,512,9);
 c.fillStyle='#ffcf43';c.font='bold 70px sans-serif';c.textAlign='center';
 c.fillText('↑ UPGRADE',256,110,466);
 c.fillStyle='white';c.font='bold 54px sans-serif';c.fillText(name.toUpperCase(),256,197,464);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map}));
 face.userData.display=canvas;face.scale.set(.96,.51,1);face.position.set(0,1.46,.073);root.add(face);
 return {face,name,parent,center:face.getWorldPosition(new T.Vector3())};
}

// A separate mesh keeps shared materials and individual pile instances unchanged.
export function selection(scene:T.Scene,webgl:boolean){
 const fill=new T.MeshBasicMaterial({color:0xffcf28,transparent:true,opacity:.46,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const rim=new T.MeshBasicMaterial({color:0xffe860,side:T.BackSide,depthWrite:false});
 const pool:T.Mesh[]=[];
 let count=0;
 function paint(source:T.Mesh,material:T.Material,scale:number){
  let m=pool[count++];
  if(!m){
   m=new T.Mesh(source.geometry,material);m.matrixAutoUpdate=false;
   scene.add(m);pool.push(m);
  }
  m.visible=true;m.geometry=source.geometry;m.matrix.copy(source.matrixWorld);
  if(scale!==1)m.matrix.scale(new T.Vector3(scale,scale,scale));
  m.matrixWorldNeedsUpdate=true;
 }
 return (target?:T.Object3D,recovered=false)=>{
  if(!webgl){scene.userData.focus=target;scene.userData.focusRecovered=recovered;return;}
  fill.color.setHex(recovered?0x48efad:0xffcf28);rim.color.setHex(recovered?0xb6ffe2:0xffe860);
  count=0;
  target?.updateWorldMatrix(true,true);
  target?.traverseVisible(child=>{
   if(child instanceof T.Mesh){paint(child,fill,1);paint(child,rim,1.055);}
  });
  for(let i=count;i<pool.length;i++)pool[i].visible=false;
 };
}

// The sign shares the terminal's mounting rail. Upload pixels only on changes.
export function meter(parent:T.Object3D,x=0,y=.58,z=0){
 const root=new T.Group();
 parent.add(root);root.position.set(x,y,z);
 const frame=new T.Mesh(new T.BoxGeometry(1.34,.535,.13),new T.MeshLambertMaterial({color:0x152c3c}));
 root.add(frame);
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=240;
 const c=canvas.getContext('2d')!,map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map}));
 face.userData.display=canvas;face.scale.set(1.28,.48,1);face.position.z=.073;root.add(face);
 let prev='';
 function show(n:number,max:number,running:boolean,blocked=false){
  root.visible=max>0;
  const key=[n,max,running,blocked].join('/');
  if(!max||key===prev)return;
  prev=key;
  const full=n>=max;
  const accent=blocked?'#ff915c':running?'#70d4ff':full?'#ffcf43':'#55f1c0';
  c.fillStyle='#071e32';c.fillRect(0,0,640,240);
  c.fillStyle='white';c.textAlign='left';c.font='bold 108px sans-serif';
  c.fillText(n+'/'+max,22,125,308);
  c.fillStyle=accent;c.textAlign='right';c.font='bold 68px sans-serif';
  c.fillText(blocked?'STAU':running?'LÄUFT':full?'VOLL':n?'BEREIT':'LEER',614,112,264);
  c.fillStyle='#385568';c.fillRect(24,161,592,52);
  c.fillStyle=accent;c.fillRect(24,161,592*Math.min(1,n/max),52);
  c.fillStyle='#071e32';
  for(let i=1;i<max;i++)c.fillRect(22+592*i/max,161,4,52);
  map.needsUpdate=true;
 }
 return {show,face,root};
}
