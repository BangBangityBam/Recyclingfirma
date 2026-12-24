import * as T from 'three';
import {stableBoxBatch} from './stable-box-faces';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
const cube=/* @__PURE__ */new T.BoxGeometry(1,1,1),cylinder=/* @__PURE__ */new T.CylinderGeometry(.5,.5,1,20);
const mats=new Map<number,T.MeshLambertMaterial>();
function material(c:number){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)!;}
function instrumentPanel(parent:T.Object3D,width:number,z:number){
 const w=width*.65,h=.34,canvas=document.createElement('canvas');canvas.width=512;canvas.height=Math.max(64,Math.round(512*h/w));const c=canvas.getContext('2d')!,H=canvas.height;
 c.fillStyle='#50646a';c.fillRect(0,0,512,H);c.fillStyle='#354b58';c.fillRect(4,4,504,H-8);
 for(const side of [-1,1]){
  const x=256+side*(.185/.65)*512,y=H*.48,r=H*.36;
  c.fillStyle='#213a4b';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.fillStyle='#c1cdca';c.beginPath();c.arc(x,y,r*.79,0,Math.PI*2);c.fill();
  c.strokeStyle='#3b5157';c.lineWidth=Math.max(1,H*.025);for(let j=0;j<5;j++){const a=(-.8+j*.4)*Math.PI;c.beginPath();c.moveTo(x+Math.sin(a)*r*.53,y-Math.cos(a)*r*.53);c.lineTo(x+Math.sin(a)*r*.70,y-Math.cos(a)*r*.70);c.stroke();}
  c.strokeStyle='#9a733b';c.lineWidth=Math.max(2,H*.037);c.beginPath();c.moveTo(x,y);c.lineTo(x-r*.37,y-r*.30);c.stroke();c.fillStyle='#384b55';c.beginPath();c.arc(x,y,r*.065,0,Math.PI*2);c.fill();
 }
 c.fillStyle='#253b45';for(let i=-2;i<=2;i++)c.fillRect(256+i*10,H*.30,5,H*.25);
 c.fillStyle='#c6d1ce';c.font=`bold ${Math.round(H*.14)}px sans-serif`;c.textAlign='center';c.fillText('HYDRAULIK',256,H*.82,120);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const face=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture}));face.position.set(0,2.725,z);face.scale.set(w,h,1);face.name='Hydraulik · Instrumentenplatte';face.userData.display=canvas;face.userData.dialCount=2;parent.add(face);return face;
}
export function starterPressDetails(root:T.Object3D,box:Box,width:number,depth:number,auto:boolean,speed:number,webgl:boolean){
 const group=new T.Group();group.name='Metallpresse · industrieller Hydraulikaufbau';root.add(group);
 const parts:{matrix:T.Matrix4;color:T.Color}[]=[],p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});else box(group,x,y,z,w,h,d,c);};
 const cap=auto?0x009b92:0xff5c23,front=depth/2;
 // Replace the cartoon face with the original visor envelope and real
 // industrial bezel / analog fittings. Existing fill and state lights
 // beside the lever remain the only gameplay-dependent indicators.
 p(0,2.71,front,width+.20,.61,.22,cap);
 p(0,2.73,front+.126,width*.78,.46,.092,0x354b58);
 instrumentPanel(group,width,front+.176);
 for(const side of [-1,1]){
  p(side*width*.51,2.76,front-.16,.19,.41,.47,0xffc139);
  p(side*width*.485,1.62,.20,.21,1.67,.32,cap);
  for(let j=0;j<4;j++)p(side*width*.485,1.07+j*.34,.372,.17,.11,.034,0xffd348);
  p(side*width*.45,.42,front+.045,.27,.48,.15,cap);
  // Fixed horizontal flange and grounded hydraulic return line run along
  // the outside of each portal, not across the piston or rear feed.
  const x=side*(width/2+.04),z=-depth*.18;
  const pipe=new T.Mesh(cylinder,material(0x859ca2));pipe.name='Hydraulik · Rücklauf';pipe.position.set(x,1.55,z);pipe.scale.set(.065,1.33,.065);pipe.userData.fallbackMaterial=pipe.material;pipe.userData.lowPolySilhouette=true;group.add(pipe);
  for(const y of [.875,2.225])p(x,y,z,.13,.10,.13,0x4a6270);
 }
 // A compact vent/serial-panel strip is part of the fixed visor; no
 // false digital pressure or power value is introduced.

 if(speed){for(let j=0;j<4;j++)p(-width*.38,2.78+(j-1.5)*.045,.247,.32,.020,.035,0x6a7372);}
 if(webgl)stableBoxBatch(group,cube,parts,group.name+' · feste Bauteile');
 return group;
}
export function starterCartonDetails(root:T.Object3D,box:Box,x:number,z:number,webgl:boolean){
 const group=new T.Group();group.name='Kartonstation · Wartungsbleche';root.add(group);
 const parts:{matrix:T.Matrix4;color:T.Color}[]=[],p=(dx:number,y:number,dz:number,w:number,h:number,d:number,c:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x+dx,y,z+dz),color:new T.Color(c)});else box(group,x+dx,y,z+dz,w,h,d,c);};
 // Replace the nonfunctional white eyes with a restrained service panel
 // below the existing open feed and lid. Original lever/paper outlet stay.
 p(0,.203,.625,.78,.20,.025,0x25485b);
 for(const side of [-1,1]){
  p(side*.30,.203,.643,.10,.12,.012,0x7997a2);
  p(side*.52,.325,.625,.085,.38,.025,0x47798a);
 }
 for(let j=0;j<5;j++)p((j-2)*.085,.205,.641,.055,.072,.012,0x819aa1);
 for(const dx of [-.38,.38])p(dx,.365,.632,.055,.055,.02,0xd6b06c);
 if(webgl)stableBoxBatch(group,cube,parts,group.name+' · feste Bauteile');
 return group;
}
