import * as T from 'three';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export type RooflineNameplate={label:string;x:number;z:number;bottom:number;w:number;d:number;h:number};
export function rooflinePlan(label:string,x:number,z:number,buildingH:number,buildingW:number):RooflineNameplate{
 const [main,...rest]=label.split(' / '),sub=rest.join(' / ');
 return {label,x,z:z-.18,bottom:buildingH-.015,w:Math.min(buildingW-2,24,Math.max(12,main.length*.55+2.2,sub.length*.29+2.2)),d:.24,h:1.90};
}
// Actual roof-mounted industrial identifier, with its two steel feet and
// plate above the eave. It cannot visually disappear into the building's
// own front cladding and remains legible when approaching across the yard.
export function rooflineNameplate(parent:T.Object3D,box:Box,p:RooflineNameplate,webgl:boolean){
 const group=new T.Group();group.name='Dachkantenbeschriftung · '+p.label;group.position.set(p.x,p.bottom,p.z);parent.add(group);
 for(const side of [-1,1]){box(group,side*p.w*.35,.225,0,.20,.45,.22,0x40555f);box(group,side*p.w*.35,.03,0,.39,.06,.24,0x4b626b);}
 const height=1.40,center=1.07;const source=document.createElement('canvas');source.width=1024;source.height=Math.max(45,Math.round(source.width*height/p.w));const H=source.height,c=source.getContext('2d')!;c.fillStyle='#203947';c.fillRect(0,0,source.width,H);c.fillStyle='#d5ac6a';c.fillRect(0,0,source.width,2);c.fillRect(0,H-2,source.width,2);c.fillStyle='#f5edda';c.textAlign='center';c.textBaseline='middle';const [main,...rest]=p.label.split(' / '),sub=rest.join(' / ');c.font='bold '+Math.floor(H*(sub?.48:.72))+'px sans-serif';c.fillText(main,source.width/2,H*(sub?.35:.51),source.width-20);if(sub){c.font='bold '+Math.floor(H*.25)+'px sans-serif';c.fillStyle='#d6e1df';c.fillText(sub,source.width/2,H*.74,source.width-20);}
 const faces:T.Mesh[]=[];const n=webgl?1:Math.max(2,Math.ceil(p.w/3.6));
 for(let i=0;i<n;i++){
  const a=Math.round(i*source.width/n),b=Math.round((i+1)*source.width/n),w=p.w*(b-a)/source.width,dx=p.w*((a+b)/(2*source.width)-.5);
  const backing=box(group,dx,center,0,w-.002,height+.09,.18,0x334e58);backing.name='Schild · Metallträger';
  const canvas=webgl?source:document.createElement('canvas');if(!webgl){canvas.width=b-a;canvas.height=H;canvas.getContext('2d')!.drawImage(source,a,0,b-a,H,0,0,b-a,H);}
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const face=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex}));face.name='Schild · Schriftfeld '+(i+1);face.position.set(dx,center,.096);face.scale.set(w,height,1);face.userData.display=canvas;group.add(face);faces.push(face);
 }
 // Fixed sign bays are rigid. Reject the entire sign before visiting
 // its panels and legs on the software path; retain conservative full
 // drawable-distance coverage and the exact same world transforms.
 if(!webgl){group.updateWorldMatrix(true,true);group.userData.staticDetailSphere=new T.Box3().setFromObject(group,true).applyMatrix4(group.matrixWorld.clone().invert()).getBoundingSphere(new T.Sphere());group.userData.staticDetailDistance=85;group.userData.fixedWorldDetail=true;}
 return {group,faces};
}
