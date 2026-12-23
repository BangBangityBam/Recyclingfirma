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
 return (target?:T.Object3D)=>{
  if(!webgl){scene.userData.focus=target;return;}
  count=0;
  target?.updateWorldMatrix(true,true);
  target?.traverseVisible(child=>{
   if(child instanceof T.Mesh){paint(child,fill,1);paint(child,rim,1.055);}
  });
  for(let i=count;i<pool.length;i++)pool[i].visible=false;
 };
}
