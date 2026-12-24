import * as T from 'three';
import {categories} from './upgrade-art';

// Readable fixed industrial screen. Its content is only a signpost to the
// existing global upgrade menu, not a second menu or fake unlock status.
export function mainUpgradeDisplay(parent:T.Object3D){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const c=canvas.getContext('2d')!;
 c.fillStyle='#102c3c';c.fillRect(0,0,1024,512);
 c.fillStyle='#397d79';c.fillRect(0,0,1024,54);
 c.fillStyle='#e5f5f1';c.font='800 38px system-ui,sans-serif';c.textAlign='left';
 c.fillText('BETRIEBSSTEUERUNG',28,40);
 c.fillStyle='#f5ce70';c.fillRect(0,54,1024,6);
 for(const [i,category] of categories.entries()){
  const col=i%2,row=Math.floor(i/2),x=24+col*495,y=80+row*103,w=480,h=90;
  c.fillStyle='#1d414d';c.fillRect(x,y,w,h);
  c.fillStyle=i%2?'#f5c461':'#6bd3bd';c.fillRect(x,y,8,h);
  c.fillStyle='#304f5b';c.fillRect(x+19,y+10,75,70);
  c.save();c.translate(x+56,y+45);c.strokeStyle='#e0f0eb';c.fillStyle='#e0f0eb';c.lineWidth=6;c.lineJoin='round';
  if(i===0){ // wrench
   c.beginPath();c.moveTo(-22,23);c.lineTo(-1,2);c.lineTo(-12,-12);c.lineTo(-6,-25);c.lineTo(5,-13);c.lineTo(16,-24);c.lineTo(25,-13);c.lineTo(14,2);c.lineTo(-12,28);c.closePath();c.fill();
  }else if(i===1){ // press
   c.strokeRect(-24,-24,48,48);c.fillRect(-5,-19,10,19);c.fillRect(-17,0,34,9);c.fillRect(-17,15,34,5);
  }else if(i===2){ // autonomous conveyor
   c.strokeRect(-26,-13,52,27);for(const dx of [-17,0,17]){c.beginPath();c.arc(dx,14,7,0,Math.PI*2);c.fill();}
   c.beginPath();c.moveTo(-10,-22);c.lineTo(13,-22);c.moveTo(6,-30);c.lineTo(15,-22);c.lineTo(6,-14);c.stroke();
  }else if(i===3){ // carrying vehicle
   c.fillRect(-26,-13,31,25);c.beginPath();c.moveTo(5,-20);c.lineTo(19,-20);c.lineTo(28,-6);c.lineTo(28,12);c.lineTo(5,12);c.closePath();c.fill();
   for(const dx of [-16,18]){c.beginPath();c.arc(dx,17,7,0,Math.PI*2);c.fill();}
  }else{ // real company buildings
   c.beginPath();c.moveTo(-27,0);c.lineTo(0,-25);c.lineTo(27,0);c.lineTo(27,25);c.lineTo(-27,25);c.closePath();c.stroke();
   c.strokeRect(-9,5,18,20);
  }
  c.restore();
  c.fillStyle='#edf7f2';c.font='700 38px system-ui,sans-serif';c.fillText(category.name.toUpperCase(),x+113,y+59,w-126);
 }
 c.fillStyle='#e9c25e';c.fillRect(519,286,480,90);
 c.fillStyle='#1a2e37';c.font='800 38px system-ui,sans-serif';c.textAlign='center';c.fillText('E / U · ÖFFNEN',759,344,463);
 c.fillStyle='#89a6aa';c.font='600 27px system-ui,sans-serif';c.fillText('RECYCLING EMPIRE · BETRIEBS-UPGRADES',512,467,960);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map}));
 face.name='Upgrade-Bildschirm · Kategorien';face.scale.set(1.85,.90,1);face.rotation.y=Math.PI/2;
 // Within the original screen silhouette. Header plaque is above this
 // face; no collision proxy, aim reference or menu behavior is changed.
 face.position.set(-9.296,1.49,.66);face.userData.display=canvas;parent.add(face);
 return face;
}

let tabletMaterial:T.MeshBasicMaterial|undefined;
export function tabletDisplay(parent:T.Object3D){
 if(!tabletMaterial){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=304;
  const c=canvas.getContext('2d')!;c.fillStyle='#102e41';c.fillRect(0,0,512,304);
  c.fillStyle='#40a49e';c.fillRect(0,0,512,66);
  c.fillStyle='#eff8f5';c.font='800 35px system-ui,sans-serif';c.textAlign='center';c.fillText('MASCHINEN',256,47);
  c.fillStyle='#264c56';c.fillRect(18,82,476,135);
  c.strokeStyle='#d7eeea';c.lineWidth=9;c.strokeRect(42,105,80,76);c.fillStyle='#d7eeea';c.fillRect(73,114,18,36);c.fillRect(54,155,56,12);
  c.fillStyle='#e4ebeb';c.font='700 34px system-ui,sans-serif';c.textAlign='left';c.fillText('ÜBERSICHT',150,132);
  c.fillStyle='#a9c9ce';c.font='600 27px system-ui,sans-serif';c.fillText('STATIONEN',150,177);
  c.fillStyle='#eac65d';c.fillRect(18,233,476,52);c.fillStyle='#15323f';c.font='800 30px system-ui,sans-serif';c.textAlign='center';c.fillText('E · ÖFFNEN',256,268);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  tabletMaterial=new T.MeshBasicMaterial({map});
 }
 const face=new T.Mesh(new T.PlaneGeometry(1,1),tabletMaterial);face.name='Tablet · Maschinenübersicht';
 face.scale.set(.472,.275,1);face.rotation.x=-Math.PI/2;face.position.y=.108;
 face.userData.display=tabletMaterial.map!.image;parent.add(face);return face;
}
