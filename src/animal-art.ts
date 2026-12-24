import * as T from 'three';
import data from './animal-meshes.json';
type AnimalKind=keyof typeof data;
type ClipName='idle'|'walk'|'run';
type Clip={seconds:number,frames:Int8Array[]};
type Atlas={base:Float32Array,colors:Float32Array,index:Uint16Array,clips:Partial<Record<ClipName,Clip>>};
const cache=new Map<AnimalKind,Atlas>();
const material=new T.MeshLambertMaterial({vertexColors:true});
const fallback=new T.MeshLambertMaterial({color:0x8d7962});
const bytes=(b64:string)=>Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
// Coat markings are painted once in bind-pose coordinates. This keeps
// seams and tabby stripes fixed on the skin during every baked animation
// rather than calculating a flickering world-space pattern every frame.
function finishCoat(kind:AnimalKind,base:Float32Array,colors:Float32Array){
 const ink=new T.Color(),grey=new T.Color(0x666b68),dark=new T.Color(0x43484a),light=new T.Color(0xa2a3a0),
  pink=new T.Color(0xca9384),cream=new T.Color(0xdccfb6),tan=new T.Color(0xaf8a58),saddle=new T.Color(0x776349);
 for(let i=0;i<colors.length;i+=3){
  const x=base[i],y=base[i+1],z=base[i+2],r=colors[i],g=colors[i+1],b=colors[i+2];
  if(kind==='rat'){
   if(r<.25)ink.copy(grey).lerp(dark,T.MathUtils.clamp(y*5+.3,.12,.66));
   else{
    const bare=z<-.16||z>.153||y<-.095||(y>.014&&z>.055);
    ink.copy(bare?pink:grey);
    if(!bare)ink.lerp(light,T.MathUtils.clamp(-y*5+.18,0,.35));
   }
  }else if(kind==='cat'){
   if(r<.27&&Math.abs(r-g)<.02)ink.copy(new T.Color(0x373d3c)); // eyes
   else if(r>g+.12)ink.copy(pink); // nose
   else if(r>.52&&Math.abs(r-g)<.04)ink.copy(cream).lerp(light,.18);
   else{
    const band=.5+.5*Math.sin(z*87+Math.cos(x*41)*.58+y*7.1);
    ink.copy(light).lerp(dark,.35+.40*Math.pow(band,3));
   }
  }else{
   if(r<.34)ink.copy(new T.Color(0x454640)); // muzzle/eye accents
   else if(r<.5)ink.copy(saddle).lerp(tan,.25);
   else{
    ink.copy(tan).lerp(cream,T.MathUtils.clamp(.45-y*1.3,0,.57));
    if(z<.02&&y>.19)ink.lerp(saddle,.28);
   }
  }
  colors.set([ink.r,ink.g,ink.b],i);
 }
}
function atlas(kind:AnimalKind):Atlas{
 let cached=cache.get(kind);if(cached)return cached;
 const source=data[kind],raw=bytes(source.base),baseView=new DataView(raw.buffer),indexRaw=bytes(source.indices),indexView=new DataView(indexRaw.buffer);
 const base=Float32Array.from({length:raw.length/2},(_,i)=>baseView.getInt16(i*2,true)*.0005);
 const colors=Float32Array.from(bytes(source.colors),v=>v/255);
 finishCoat(kind,base,colors);
 const index=Uint16Array.from({length:indexRaw.length/2},(_,i)=>indexView.getUint16(i*2,true));
 const clips:Atlas['clips']={};
 for(const [name,clip] of Object.entries(source.clips))clips[name as ClipName]={seconds:clip.seconds,
  frames:clip.frames.map(raw=>new Int8Array(bytes(raw).buffer))};
 cached={base,colors,index,clips};cache.set(kind,cached);return cached;
}
// Real CC0 rig animations are baked offline. One shared pose atlas per
// species; only a currently visible animal allocates or updates its mesh.
export class AnimalArt{
 readonly root=new T.Group();
 private mesh:T.Mesh<T.BufferGeometry,T.MeshLambertMaterial>|null=null;
 private lastSample='';
 private lastClip:ClipName|null=null;
 private lastTime=-1;
 private transition:{start:number,values:Float32Array}|null=null;
 constructor(readonly kind:AnimalKind){this.root.name='Quaternius · '+kind;}
 pose(name:ClipName,time:number){
  const a=atlas(this.kind),clip=a.clips[name]??a.clips.walk!;
  const sampleTime=Math.floor(Math.max(0,time)*30)/30;
  const frame=(sampleTime/clip.seconds%1)*clip.frames.length;
  const key=name+':'+sampleTime;
  if(this.lastSample===key)return;
  this.lastSample=key;
  if(!this.mesh){
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(a.base.length),3).setUsage(T.DynamicDrawUsage));
   geometry.setAttribute('color',new T.BufferAttribute(a.colors,3));
   geometry.setIndex(new T.BufferAttribute(a.index,1));
   this.mesh=new T.Mesh(geometry,material);this.mesh.userData.fallbackMaterial=fallback;
   this.mesh.name='CC0 · animiertes Tier';this.root.add(this.mesh);
  }
  const lo=Math.floor(frame),fraction=frame-lo,next=(lo+1)%clip.frames.length,first=clip.frames[lo],second=clip.frames[next];
  const geometry=this.mesh.geometry,position=geometry.getAttribute('position') as T.BufferAttribute;
  const values=position.array as Float32Array;
  // Idle/walk/run are independently sampled clips. Their source poses
  // can be far apart, so changing clip in one frame used to snap the
  // animal. Crossfade the vertices over a short visual transition.
  if(this.lastClip&&(this.lastClip!==name||sampleTime<this.lastTime))this.transition={start:sampleTime,values:values.slice()};
  this.lastClip=name;this.lastTime=sampleTime;
  const blend=this.transition?T.MathUtils.smoothstep(sampleTime-this.transition.start,0,.14):1;
  if(blend>=1)this.transition=null;
  let minY=Infinity;
  for(let i=0;i<values.length;i++){
   const target=a.base[i]+(first[i]+(second[i]-first[i])*fraction)*.002;
   values[i]=this.transition?T.MathUtils.lerp(this.transition.values[i],target,blend):target;
   if(i%3===1)minY=Math.min(minY,values[i]);
  }
  // Contact between independently sampled footfalls can otherwise lift
  // the whole animal. Walk/idle remains grounded; a run may briefly bound.
  const floor=this.kind==='rat'?-.129:0;
  const correction=floor-minY+(name==='run'?Math.min(.022,Math.max(0,minY-floor)):0);
  for(let i=1;i<values.length;i+=3)values[i]+=correction;
  position.needsUpdate=true;
  geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 }
 dispose(){
  if(this.mesh){this.root.remove(this.mesh);this.mesh.geometry.dispose();this.mesh=null;}
  this.lastSample='';this.lastClip=null;this.lastTime=-1;this.transition=null;
 }
}
