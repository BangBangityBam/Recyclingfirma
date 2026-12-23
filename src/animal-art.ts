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
function atlas(kind:AnimalKind):Atlas{
 let cached=cache.get(kind);if(cached)return cached;
 const source=data[kind],raw=bytes(source.base),baseView=new DataView(raw.buffer),indexRaw=bytes(source.indices),indexView=new DataView(indexRaw.buffer);
 const base=Float32Array.from({length:raw.length/2},(_,i)=>baseView.getInt16(i*2,true)*.0005);
 const colors=Float32Array.from(bytes(source.colors),v=>v/255);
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
  let minY=Infinity;
  for(let i=0;i<values.length;i++){
   values[i]=a.base[i]+(first[i]+(second[i]-first[i])*fraction)*.002;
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
  this.lastSample='';
 }
}
