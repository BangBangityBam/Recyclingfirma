import {roundedFallback} from './round-motion';
import * as T from 'three';
export type DockIndicator={label:string;detail:string;color:number;progress:number;animated:boolean};
export type DockVisualInput={
 stock:number;accepted:number;active:boolean;processing:boolean;progress:number;
 wait:number;waitTotal:number;blocked:boolean;arrivalRemaining:number;
};
const clamp=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
const indicator=(label:string,detail:string,color:number,progress=0,animated=false):DockIndicator=>({label,detail,color,progress:clamp(progress),animated});
/** Read-only projection of existing rules; no input, inventory, or timer mutation. */
export function dockStatus(s:DockVisualInput){
 const delivery=s.arrivalRemaining>0?indicator('LIEFERUNG','Teile kommen',0x7ce3fa,1-s.arrivalRemaining/1.1,true):
  s.stock>0?indicator('GESPERRT','Fläche belegt',0xff6856):
  s.wait>0?indicator('WARTEN',Math.ceil(s.wait)+' s',0xf3bb48,1-s.wait/Math.max(1,s.waitTotal)):
  s.blocked?indicator('GESPERRT','Platz schaffen',0xff6856):
  indicator('BEREIT','Freie Fläche',0x79e7a7,1);
 const work=s.processing?indicator('LÄUFT',Math.floor(clamp(s.progress)*100)+' %',0x74dce7,s.progress,true):
  s.stock>0&&!s.accepted?indicator('GESTÖRT','Falsches Material',0xff6856):
  s.accepted>0?(s.active?indicator('WARTEN','Teile setzen',0xf3bb48):indicator('START',s.accepted+' Teile',0x79e7a7,1)):
  s.active?indicator('WARTEN','Material fehlt',0xf3bb48):indicator('AUS','Kein Material',0x92a7b4);
 return {delivery,work};
}
const cube=new T.BoxGeometry();
export function buildDockIndicator(parent:T.Group,x:number,z:number,name:string,webgl:boolean,inward=0){
 const root=new T.Group();root.name=name+' · Statuspult';root.position.set(x,0,z);parent.add(root);
 const shell=(w:number,h:number,d:number,y:number,color:number)=>{
  const m=new T.Mesh(cube,new T.MeshLambertMaterial({color}));m.scale.set(w,h,d);m.position.set(inward,y,0);root.add(m);return m;
 };
 // The sign board is joined to the existing console via a narrow steel
 // neck. Lamps sit directly atop that board, not suspended in the air.
 shell(.19,.30,.20,1.46,0x263d49);
 shell(.92,.55,.32,1.80,0x1c3444);
 shell(.96,.07,.36,2.075,0x67899c);
 shell(.29,.07,.25,2.14,0x253b47);
 const beacon=new T.Mesh(new T.CylinderGeometry(.115,.115,.17,12),new T.MeshBasicMaterial({color:0x92a7b4}));
 beacon.name='Statusleuchte';roundedFallback(beacon);beacon.position.set(inward,2.26,0);root.add(beacon);
 const bars:T.Mesh<T.BoxGeometry,T.MeshBasicMaterial>[]=[];
 let canvas:HTMLCanvasElement|undefined,ctx:CanvasRenderingContext2D|null=null,tex:T.CanvasTexture|undefined;
 if(webgl){
  canvas=document.createElement('canvas');canvas.width=384;canvas.height=192;ctx=canvas.getContext('2d');
  if(ctx){tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;}
 }
 const screenMat=tex?new T.MeshBasicMaterial({map:tex}):null;
 for(const side of [-1,1]){
  const screen=new T.Mesh(new T.PlaneGeometry(.83,.44),screenMat??new T.MeshBasicMaterial({color:0x48616f}));
  screen.name='Statusanzeige';screen.position.set(inward,1.81,side*.164);screen.rotation.y=side>0?0:Math.PI;root.add(screen);
  const bar=new T.Mesh(cube,new T.MeshBasicMaterial({color:0x92a7b4}));
  bar.name='Fortschritt';bar.scale.set(.004,.036,.014);bar.position.set(inward,1.61,side*.177);root.add(bar);bars.push(bar);
 }
 let signature='';
 const update=(state:DockIndicator,time:number)=>{
  root.userData.status=state.label;root.userData.detail=state.detail;
  const amount=clamp(state.progress),fraction=Math.round(amount*16)/16;
  const pulse=state.animated ? .76+.24*Math.sin(time*7) : 1;
  beacon.material.color.set(state.color).multiplyScalar(pulse);
  for(const b of bars){b.material.color.set(state.color);b.scale.x=Math.max(.004,.73*fraction);b.position.x=inward-Math.sign(b.position.z)*(.73-b.scale.x)/2;}
  const key=state.label+'|'+state.detail+'|'+state.color;
  if(key===signature||!ctx||!tex)return;signature=key;
  ctx.fillStyle='#102531';ctx.fillRect(0,0,384,192);
  ctx.fillStyle='#224653';ctx.fillRect(0,0,384,30);
  ctx.font='bold 21px sans-serif';ctx.textAlign='center';ctx.fillStyle='#d3e4e6';ctx.fillText(name,192,23);
  ctx.font='900 46px sans-serif';ctx.fillStyle='#'+state.color.toString(16).padStart(6,'0');ctx.fillText(state.label,192,91);
  ctx.font='bold 31px sans-serif';ctx.fillStyle='#eef7fa';ctx.fillText(state.detail,192,142);
  ctx.fillStyle='#365466';ctx.fillRect(24,159,336,14);tex.needsUpdate=true;
 };
 update(indicator('STATUS','Außer Reichweite',0x92a7b4),0);return update;
}
