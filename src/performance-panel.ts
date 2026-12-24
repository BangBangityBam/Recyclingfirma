import * as T from 'three';

export type Position={x:number,y:number,z:number};
type RenderInfo={render:{calls:number,triangles:number},memory:{geometries:number,textures:number}};
type RendererInfo={domElement:HTMLCanvasElement,info?:RenderInfo,getContext?:()=>WebGLRenderingContext|WebGL2RenderingContext};
type BodyInfo={mass:number,sleepState:number};
type MetricSource={renderer:RendererInfo,scene:T.Scene,camera:T.Camera,bodies:BodyInfo[],position:Position,area:string};
export function frameStatistics(intervals:readonly number[]){
 const valid=intervals.filter(x=>Number.isFinite(x)&&x>0);
 if(!valid.length)return null;
 const sorted=valid.slice().sort((a,b)=>b-a),worst=sorted.slice(0,Math.max(1,Math.ceil(sorted.length*.01)));
 const mean=(list:number[])=>list.reduce((a,b)=>a+b,0)/list.length;
 return {samples:valid.length,currentFPS:1000/valid[valid.length-1],averageFPS:1000/mean(valid),low1FPS:1000/mean(worst),currentMs:valid[valid.length-1],averageMs:mean(valid),worstMs:sorted[0]};
}
export function rendererIdentity(renderer:RendererInfo){
 if(!renderer.getContext)return {backend:'Canvas 2D',gpu:null,webgl:null};
 try{
  const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  return {backend:'WebGL',gpu:typeof gpu==='string'?gpu:null,webgl:String(gl.getParameter(gl.VERSION))};
 }catch{return {backend:'WebGL',gpu:null,webgl:null};}
}
export function visibleMeshes(scene:T.Scene,camera:T.Camera){
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 let meshes=0,instances=0;
 scene.traverseVisible((node:T.Object3D)=>{
  const mesh=node as T.Mesh;
  if(!mesh.isMesh||!camera.layers.test(mesh.layers))return;
  if(mesh.frustumCulled&&!frustum.intersectsObject(mesh))return;
  meshes++;
  if((mesh as T.InstancedMesh).isInstancedMesh)instances+=(mesh as T.InstancedMesh).count;
 });
 return {meshes,instances};
}
export function collectMetrics(source:MetricSource,identity:ReturnType<typeof rendererIdentity>){
 const {renderer,scene,camera,bodies,position,area}=source;
 const memory=(performance as Performance & {memory?:{usedJSHeapSize:number,totalJSHeapSize:number,jsHeapSizeLimit:number}}).memory;
 let dynamic=0,awake=0;
 for(const body of bodies)if(body.mass>0){dynamic++;if(body.sleepState!==2)awake++;}
 return {...identity,resolution:{width:renderer.domElement.width??null,height:renderer.domElement.height??null},
  drawCalls:renderer.info?.render.calls??null,triangles:renderer.info?.render.triangles??null,
  visible:visibleMeshes(scene,camera),physics:{total:bodies.length,dynamic,awake},
  gpuResources:renderer.info?.memory?{...renderer.info.memory}:null,
  jsHeap:memory?{used:memory.usedJSHeapSize,total:memory.totalJSHeapSize,limit:memory.jsHeapSizeLimit}:null,
  area,position:{x:position.x,y:position.y,z:position.z}};
}
type Snapshot={recordedAt:string,state:'active'|'paused',timing:ReturnType<typeof frameStatistics>,metrics:ReturnType<typeof collectMetrics>};
const fmt=(v:unknown,places=1)=>typeof v==='number'&&Number.isFinite(v)?v.toFixed(places):'n.v.';
const style=(el:HTMLElement,value:Partial<CSSStyleDeclaration>)=>Object.assign(el.style,value);
export class PerformancePanel{
 private panel:HTMLElement|null=null;
 private report:HTMLPreElement|null=null;
 private button:HTMLButtonElement|null=null;
 private last:number|null=null;
 private next=0;
 private history:number[]=[];
 private identity:ReturnType<typeof rendererIdentity>|null=null;
 private snapshot:Snapshot|null=null;
 private shown=false;
 constructor(private readonly source:()=>MetricSource, touch:boolean){
  if(touch){
   this.button=document.createElement('button');this.button.id='playtestFPSLaunch';this.button.textContent='FPS';
   this.button.setAttribute('aria-label','Playtest Leistung anzeigen');
   style(this.button,{position:'fixed',top:'8px',right:'8px',zIndex:'80',padding:'.35em .6em',background:'#162936',color:'#d0ead8',border:'1px solid #73b89a',borderRadius:'6px'});
   this.button.onclick=()=>this.toggle();document.body.append(this.button);
  }
 }
 get enabled(){return this.shown;}
 toggle(){
  this.shown=!this.shown;this.history=[];this.last=null;this.next=0;this.snapshot=null;
  if(!this.panel&&this.shown){
   this.panel=document.createElement('aside');this.panel.setAttribute('aria-label','Playtest Leistungsdiagnose');
   style(this.panel,{position:'fixed',left:'8px',top:'14%',zIndex:'81',maxWidth:'min(390px, 94vw)',maxHeight:'70vh',overflow:'auto',background:'#12212df2',color:'#d0ead8',border:'1px solid #73b89a',borderRadius:'7px',padding:'9px 12px',font:'12px/1.45 monospace',boxShadow:'0 3px 12px #0008',pointerEvents:'none'});
   const heading=document.createElement('strong');heading.textContent='LEISTUNG · PLAYTEST';
   this.report=document.createElement('pre');style(this.report,{whiteSpace:'pre-wrap',margin:'5px 0'});
   const exportButton=document.createElement('button');exportButton.textContent='JSON-Bericht speichern (Shift+F3)';style(exportButton,{pointerEvents:'auto',font:'inherit'});
   exportButton.onclick=()=>this.download();
   const close=document.createElement('button');close.textContent='Schließen (F3)';style(close,{pointerEvents:'auto',font:'inherit',marginLeft:'4px'});close.onclick=()=>this.toggle();
   this.panel.append(heading,this.report,exportButton,close);document.body.append(this.panel);
  }
  if(this.panel)this.panel.hidden=!this.shown;
  if(this.report)this.report.textContent='Sammle Messwerte …';
 }
 // Page/tab interruption is not a foreground rendering stall. Reset
 // both the timestamp and stale export, not merely the game's sim clock.
 interrupt(){
  this.last=null;this.next=0;this.history=[];this.snapshot=null;
  if(this.shown&&this.report)this.report.textContent='Sammle neue Messwerte nach Unterbrechung …';
 }
 frame(now:number,active:boolean){
  if(!this.shown)return;
  active=active&&!document.hidden;
  if(active&&this.last!==null){const dt=now-this.last;if(dt>0&&Number.isFinite(dt)){this.history.push(dt);if(this.history.length>600)this.history.shift();}}
  this.last=active?now:null;
  if(now<this.next&&this.snapshot?.state===(active?'active':'paused'))return;
  this.next=now+1000;
  const source=this.source();
  if(!this.identity)this.identity=rendererIdentity(source.renderer);
  this.snapshot={recordedAt:new Date().toISOString(),state:active?'active':'paused',timing:active?frameStatistics(this.history):null,metrics:collectMetrics(source,this.identity)};
  const {timing:t,metrics:m}=this.snapshot;
  const memory=m.jsHeap?fmt(m.jsHeap.used/1048576)+' MiB JS-Heap':'n.v.';
  this.report!.textContent=[
   active?'Aktiv · bis zu 600 Frames':'Pausiert · keine FPS-Messung',
   'FPS aktuell / Ø / 1% low: '+[t?.currentFPS,t?.averageFPS,t?.low1FPS].map(x=>fmt(x)).join(' / '),
   'Framezeit aktuell / Ø / max: '+[t?.currentMs,t?.averageMs,t?.worstMs].map(x=>fmt(x)).join(' / ')+' ms',
   'Renderauflösung: '+fmt(m.resolution.width,0)+' × '+fmt(m.resolution.height,0),
   m.backend+' · '+(m.webgl??''),
   'GPU: '+(m.gpu??'n.v.'),
   'Draw Calls / Dreiecke: '+fmt(m.drawCalls,0)+' / '+fmt(m.triangles,0),
   'Sichtbare Mesh-Kandidaten: '+m.visible.meshes+' (Instanzen: '+m.visible.instances+')',
   'Physik wach / dynamisch / gesamt: '+[m.physics.awake,m.physics.dynamic,m.physics.total].join(' / '),
   'Geometrien / Texturen: '+fmt(m.gpuResources?.geometries,0)+' / '+fmt(m.gpuResources?.textures,0),
   'Speicher: '+memory,
   'Gebiet: '+m.area+' · X/Y/Z '+[m.position.x,m.position.y,m.position.z].map(x=>fmt(x,2)).join(' / '),
   'n.v. = nicht verfügbar'
  ].join('\n');
 }
 reportData(){
  return this.snapshot?{schema:'recyclingfirma.performance.v1',...this.snapshot,notes:'FPS = requestAnimationFrame-Intervalle, 1%-Low = inverser Mittelwert des langsamsten 1%; kein GPU-Timing. Sichtbare Mesh-Kandidaten = sichtbare Layer und Frustum, ohne Occlusion-Test; Instanzen = gesamte Kandidaten-Meshes. Draw Calls/Dreiecke = letzter gemeldeter WebGL-Render. Speicher nur JS-Heap, kein VRAM. Pausiert: kein aktives FPS-Sample. Tab-/Seitenunterbrechungen starten die Messhistorie neu.'}:null;
 }
 download(){
  const report=this.reportData();if(!report)return;
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='recyclingfirma-leistung-'+report.recordedAt.replace(/[:.]/g,'-')+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
}
