import * as T from 'three';
import type {HitBox} from './claw-hitboxes';
export type QAWeather='auto'|'clear'|'rain'|'storm';
export type QATarget={label:string;point:()=>T.Vector3;distance?:number};
type Report={version:1;measurements:{view:string;frameMs:number;renderCpuMs:number;drawCalls:number|null;triangles:number|null}[];settings:Record<string,unknown>;summary?:Record<string,number>;areas?:Record<string,Record<string,number>>};
type Hooks={
 eligible:()=>boolean;targets:QATarget[];camera:T.PerspectiveCamera;scene:T.Scene;open:()=>void;close:()=>void;
 teleport:(target:T.Vector3,distance?:number)=>boolean;scrap:(n:number)=>number;count:()=>number;boxes:()=>HitBox[];
 render:(camera:T.PerspectiveCamera)=>{drawCalls:number|null;triangles:number|null};settings:()=>Record<string,unknown>;
};
const routes=[
 {name:'Halle',eye:[-24,3.5,7],end:[-20,3.5,5],at:[-10,1.5,-3],look:[0,1.5,-5]},
 {name:'Anlieferhof',eye:[23,4,-12],end:[29,4,-17],at:[27,1.8,-27],look:[36,1.8,-35]},
 {name:'Umschlaglager',eye:[40,4,27],end:[44,4,31],at:[47,1.6,45],look:[52,1.6,48]},
 {name:'Industrie',eye:[92,5,7],end:[106,5,7],at:[120,1.7,7],look:[140,1.7,10]},
 {name:'Industriepark Nord',eye:[500,6,-384],end:[550,6,-384],at:[530,2,-355],look:[580,2,-355]},
 {name:'Industriepark Süd',eye:[632,6,-232],end:[590,6,-232],at:[620,2,-258],look:[570,2,-258]}
] as const;
const input=(t:string)=>document.createElement(t) as HTMLElement;
export class PlaytestQA{
 readonly panel=input('section');
 readonly view:T.PerspectiveCamera;
 readonly launchButton=document.createElement('button');
 open=false;free=false;showBoxes=false;hour:number|null=null;weather:QAWeather='auto';
 private readonly pressed=new Set<string>();
 private readonly status=input('div');
 private readonly freeButton=input('button');
 private readonly freeControls=input('div');
 private readonly reportText=document.createElement('textarea');
 private readonly overlay=new T.Group();
 private readonly geo=new T.BoxGeometry();
 private readonly mat=new T.MeshBasicMaterial({color:0x37ee89,wireframe:true,depthWrite:false,transparent:true,opacity:.8});
 private readonly boxPool:T.Mesh[]=[];
 private readonly benchmarkCamera=new T.PerspectiveCamera(75,.1,69);private benchmarkTicks=0;private benchmarkBefore:{hour:number|null;weather:QAWeather;showBoxes:boolean}|null=null;
 report:Report|null=null;
 private dirty=true;private lastStamp:number|null=null;
 constructor(private h:Hooks){
  this.view=h.camera.clone();this.overlay.name='QA · reale Cannon Kollisionsboxen';h.scene.add(this.overlay);this.overlay.visible=false;
  const launch=this.launchButton;launch.id='playtestQALaunch';launch.textContent='QA · F4';launch.hidden=true;launch.style.cssText='position:fixed;top:48px;right:10px;z-index:999;background:#183c3f;color:#fff;padding:7px;border-radius:5px';launch.onclick=()=>{if(h.eligible())this.toggle();};document.body.append(launch);
  const p=this.panel;p.id='playtestQA';p.hidden=true;p.setAttribute('aria-label','F4 Playtest QA');p.style.cssText='position:fixed;top:10px;right:10px;z-index:1000;width:min(340px,94vw);max-height:90vh;overflow:auto;background:#15242bea;color:#eff8f5;border:1px solid #769a8d;padding:12px;border-radius:9px;font:14px system-ui;box-shadow:0 6px 20px #0006';
  const header=input('strong');header.textContent='F4 · Playtest QA (nur Testspiel)';p.append(header);const warning=input('p');warning.textContent='Isolierter Test: Änderungen werden ab hier nicht gespeichert. Neu laden, um den ursprünglichen Spieltest fortzusetzen.';warning.style.color='#ffd78b';p.append(warning);
  const row=(label:string,...children:HTMLElement[])=>{const item=input('div');item.style.cssText='display:flex;gap:6px;align-items:center;margin:8px 0;flex-wrap:wrap';const l=input('span');l.textContent=label;item.append(l,...children);p.append(item);};
  const button=(label:string,cb:()=>void)=>{const b=input('button');b.textContent=label;b.onclick=cb;return b;};
  const select=document.createElement('select');select.id='qaTeleportTarget';h.targets.forEach((target,i)=>{const o=document.createElement('option');o.textContent=target.label;o.value=String(i);select.append(o);});select.value='0';
  row('Teleport',select,button('Ansehen',()=>{const t=h.targets[Number(select.value)];if(t)this.status.textContent=h.teleport(t.point(),t.distance)?'Teleport · '+t.label:'Kein freier Platz / zuerst Fahrzeug parken.';this.dirty=true;}));
  this.freeButton.textContent='Freie Kamera starten';this.freeButton.onclick=()=>this.setFree(!this.free);row('',this.freeButton);
  const controls=input('small');controls.textContent='WASD fliegen · Pfeile umsehen · Q/E ab/auf · Shift schnell';p.append(controls);
  this.freeControls.hidden=true;this.freeControls.style.cssText='margin:5px 0;touch-action:none';
  for(const [name,code] of [['Vor','KeyW'],['Zurück','KeyS'],['Links','KeyA'],['Rechts','KeyD'],['Hoch','KeyE'],['Runter','KeyQ'],['Blick ←','ArrowLeft'],['Blick →','ArrowRight'],['Blick ↑','ArrowUp'],['Blick ↓','ArrowDown']]){
   const b=document.createElement('button');b.textContent=name;b.style.cssText='margin:2px;touch-action:none';
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);this.pressed.add(code);};
   const release=()=>this.pressed.delete(code);
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=release;this.freeControls.append(b);
  }
  p.append(this.freeControls);
  const hours=document.createElement('input');hours.id='qaHour';hours.type='number';hours.min='0';hours.max='23.9';hours.step='.25';hours.value='12';hours.style.width='60px';
  row('Uhrzeit',hours,button('Setzen',()=>{const n=Number(hours.value);if(Number.isFinite(n))this.hour=T.MathUtils.clamp(n,0,23.9);this.dirty=true;}),button('Automatik',()=>{this.hour=null;this.dirty=true;}));
  const weather=document.createElement('select');weather.id='qaWeather';for(const [k,name] of [['auto','Automatisch'],['clear','Klar'],['rain','Regen'],['storm','Gewitter']]){const o=document.createElement('option');o.value=k;o.textContent=name;weather.append(o);}weather.value='auto';weather.onchange=()=>{this.weather=weather.value as QAWeather;this.dirty=true;};row('Wetter',weather);
  row('',button('Kollisionsboxen ein/aus',()=>{this.showBoxes=!this.showBoxes;this.dirty=true;}));
  const scrap=document.createElement('input');scrap.id='qaScrapCount';scrap.type='number';scrap.min='0';scrap.max='10000';scrap.step='500';scrap.value='4000';scrap.style.width='90px';
  row('Bodenteile',scrap,button('Setzen',()=>{const n=Number(scrap.value);if(Number.isFinite(n)){scrap.value=String(h.scrap(T.MathUtils.clamp(Math.floor(n),0,10000)));this.status.textContent='Bodenteile: '+scrap.value+' (lebende Teile bleiben erhalten)';this.dirty=true;}}));
  row('Nur Render-Benchmark (Spiel pausiert)',button('Benchmark starten',()=>this.startBenchmark()),button('Abbrechen',()=>this.stopBenchmark()));
  row('',button('JSON exportieren',()=>this.exportReport()),button('Fertig · F4',()=>this.toggle()));
  this.reportText.id='qaBenchmarkReport';this.reportText.readOnly=true;this.reportText.rows=4;this.reportText.style.width='100%';this.reportText.hidden=true;p.append(this.status,this.reportText);
  document.body.append(p);
 }
 toggle(){
  if(!this.open&&!this.h.eligible())return;
  if(this.open){this.stopBenchmark();this.open=false;this.free=false;this.pressed.clear();this.overlay.visible=this.showBoxes;this.panel.hidden=true;this.launchButton.hidden=false;this.launchButton.textContent='QA · F4';this.launchButton.title='QA aktiv · Änderungen werden nicht gespeichert';this.launchButton.setAttribute('aria-label','Playtest QA · Änderungen werden nicht gespeichert');this.launchButton.dataset.session='isolated';this.freeButton.textContent='Freie Kamera starten';this.freeControls.hidden=true;this.h.close();return;}
  this.open=true;this.panel.hidden=false;this.launchButton.hidden=true;this.dirty=true;this.lastStamp=null;this.h.open();
  this.status.textContent='Bodenteile: '+this.h.count();
 }
 setFree(on:boolean){
  if(this.benchmarkBefore)return;
  this.free=on;this.freeControls.hidden=!on;this.pressed.clear();if(on)this.view.copy(this.h.camera);this.freeButton.textContent=on?'Freie Kamera beenden':'Freie Kamera starten';this.dirty=true;
 }
 key(e:KeyboardEvent){
  if(!this.open)return false;
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)this.toggle();return true;}
  const target=e.target as HTMLElement|null;if(target&&['INPUT','SELECT','TEXTAREA'].includes(target.tagName))return true;
  if(this.free&&['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();this.pressed.add(e.code);}
  return true;
 }
 release(code:string){this.pressed.delete(code);}
 updateBoxes(){
  this.overlay.visible=this.showBoxes;
  if(!this.showBoxes)return;
  const all=this.h.boxes();
  const m4=new T.Matrix4();
  for(const [i,box] of all.entries()){
   let m=this.boxPool[i];if(!m){m=new T.Mesh(this.geo,this.mat);this.overlay.add(m);this.boxPool.push(m);}
   m.visible=true;m.position.copy(box.center);m.scale.copy(box.halfSize).multiplyScalar(2);m.quaternion.setFromRotationMatrix(m4.setFromMatrix3(box.rotation));
  }
  for(let i=all.length;i<this.boxPool.length;i++)this.boxPool[i].visible=false;
 }
 // Suspended tabs and page-cache restores invalidate a timed camera
 // sequence. Restart from the first warmup frame at the original
 // settings; never combine an interrupted partial run with active frames.
 interrupt(){
  this.pressed.clear();this.lastStamp=null;this.dirty=true;
  if(this.benchmarkBefore&&this.report){
   if(this.benchmarkTicks>0)this.report.settings.interruptionRestarts=Number(this.report.settings.interruptionRestarts??0)+1;
   this.benchmarkTicks=0;this.report.measurements=[];delete this.report.summary;delete this.report.areas;
   this.reportText.value='';this.reportText.hidden=true;
   this.status.textContent='Benchmark nach Unterbrechung neu gestartet';
  }
 }
 startBenchmark(){
  if(this.benchmarkBefore)return;
  this.pressed.clear();this.benchmarkBefore={hour:this.hour,weather:this.weather,showBoxes:this.showBoxes};this.hour=12;this.weather='clear';this.showBoxes=false;
  this.benchmarkTicks=0;this.lastStamp=null;this.report={version:1,measurements:[],settings:{...this.h.settings(),mode:'render-only / simulation frozen',floor:this.h.count(),hour:12,weather:'clear',warmupFramesPerView:8,samplesPerView:42,interruptionRestarts:0,route:'six fixed 42-frame interpolated segments v2 (original four unchanged)'}};this.reportText.hidden=true;
 }
 stopBenchmark(){
  if(!this.benchmarkBefore)return;
  Object.assign(this,this.benchmarkBefore);this.benchmarkBefore=null;this.lastStamp=null;this.dirty=true;
  if(this.report?.measurements.length){
   const summarize=(measurements:Report['measurements'])=>{
    const frames=measurements.map(x=>x.frameMs).sort((a,b)=>a-b),mean=frames.reduce((a,b)=>a+b,0)/frames.length;
    return {samples:frames.length,averageFrameMs:mean,p95FrameMs:frames[Math.min(frames.length-1,Math.ceil(frames.length*.95)-1)],renderOnlyRafFPS:mean>0?1000/mean:0,maxFrameMs:frames.at(-1)!,averageRenderCpuMs:measurements.reduce((a,b)=>a+b.renderCpuMs,0)/frames.length};
   };
   this.report.summary=summarize(this.report.measurements);
   this.report.areas=Object.fromEntries(routes.map(route=>[route.name,this.report!.measurements.filter(x=>x.view===route.name)] as const).filter(([,samples])=>samples.length).map(([name,samples])=>[name,summarize(samples)]));
   this.reportText.value=JSON.stringify(this.report,null,2);this.reportText.hidden=false;
  }
 }
 private exportReport(){
  if(!this.report?.summary){this.status.textContent='Zuerst Benchmark messen.';return;}
  this.reportText.value=JSON.stringify(this.report,null,2);this.reportText.hidden=false;
  if(typeof Blob==='undefined'||typeof URL.createObjectURL!=='function')return;
  const url=URL.createObjectURL(new Blob([this.reportText.value],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='recyclingfirma-qa-benchmark.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 frame(stamp:number,dt:number){
  if(!this.open)return;
  if(this.benchmarkBefore&&this.report){
   const i=Math.floor(this.benchmarkTicks/50),j=this.benchmarkTicks%50,route=routes[i];
   if(!route){this.stopBenchmark();this.status.textContent='Render-Benchmark abgeschlossen · '+this.report.measurements.length+' Messungen';return;}
   const camera=this.benchmarkCamera;camera.fov=this.h.camera.fov;camera.aspect=this.h.camera.aspect;camera.updateProjectionMatrix();const fraction=T.MathUtils.clamp((j-8)/41,0,1);
   camera.position.set(...route.eye).lerp(new T.Vector3(...route.end),fraction);
   camera.lookAt(new T.Vector3(...route.at).lerp(new T.Vector3(...route.look),fraction));
   const start=performance.now(),stats=this.h.render(camera),cpu=performance.now()-start;
   if(j>=8&&this.lastStamp!==null)this.report.measurements.push({view:route.name,frameMs:stamp-this.lastStamp,renderCpuMs:cpu,...stats});
   this.lastStamp=stamp;this.benchmarkTicks++;this.status.textContent='Benchmark '+route.name+' · '+this.benchmarkTicks+'/'+(routes.length*50);return;
  }
  if(this.free){
   const p=this.pressed,n=(a:string,b:string)=>Number(p.has(a))-Number(p.has(b));
   const c=this.view;c.aspect=this.h.camera.aspect;c.updateProjectionMatrix();c.rotation.order='YXZ';c.rotation.y+=n('ArrowLeft','ArrowRight')*dt*1.6;c.rotation.x=T.MathUtils.clamp(c.rotation.x+n('ArrowUp','ArrowDown')*dt*1.6,-1.52,1.52);
   const speed=(p.has('ShiftLeft')||p.has('ShiftRight')?22:6)*dt;
   const v=new T.Vector3(n('KeyD','KeyA'),0,n('KeyS','KeyW')).applyQuaternion(c.quaternion);v.y+=n('KeyE','KeyQ');if(v.lengthSq()>1)v.normalize();c.position.addScaledVector(v,speed);this.dirty=true;
  }
  if(this.dirty){this.dirty=false;this.h.render(this.free?this.view:this.h.camera);}
 }
}
