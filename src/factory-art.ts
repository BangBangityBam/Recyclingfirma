import * as T from 'three';
import factoryMeshes from './factory-meshes.json';
import vehicleMeshes from './vehicle-meshes.json';
import scrapMeshes from './scrap-meshes.json';
const meshes={...factoryMeshes,...vehicleMeshes,...scrapMeshes};
export type FactoryModel=keyof typeof meshes;
// Reuse the source model's baked shadows for each scrap finish.
const finishes:Partial<Record<FactoryModel,number>>={
 'cog-a':0xff9954,'piston-thin-round':0xd5f0ff,'machine-connection-hole':0x36cabb,
 'machine-fortified':0x619eff,'pipe-large-bend':0x6fb5db,'pipe-large-long':0x93a4a6
};
const geometryCache=new Map<FactoryModel,T.BufferGeometry>();
const materials=new Map<number,T.MeshLambertMaterial>();
const white=/* @__PURE__ */ new T.MeshLambertMaterial({vertexColors:true});
const bytes=(base64:string)=>Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
export function factoryModel(parent:T.Object3D,name:FactoryModel,x:number,y:number,z:number,w:number,h:number,d:number,yaw=0,fallback=0x637ba1){
 let geometry=geometryCache.get(name);
 if(!geometry){
  const [p,n,c,i]=meshes[name].map(bytes),raw=new DataView(p.buffer),ind=new DataView(i.buffer);
  const positions=Float32Array.from({length:p.length/2},(_,k)=>raw.getInt16(k*2,true)/16000);
  const normals=Float32Array.from(n,v=>(v<128?v:v-256)/127);
  const colors=new Float32Array(c.length),color=new T.Color();
  const finish=finishes[name],paint=finish?new T.Color(finish):null;
  for(let j=0;j<c.length;j+=3){
   color.setRGB(c[j]/255,c[j+1]/255,c[j+2]/255,T.SRGBColorSpace);
   if(paint&&(name==='pipe-large-long'||c[j+2]>c[j]&&Math.abs(c[j]-c[j+1])<18)){
    const shade=name==='pipe-large-long'?Math.max(.55,Math.min(1,(color.r+color.g+color.b)/.58)):Math.min(1,color.g/.28);
    color.copy(paint).multiplyScalar(shade);
   }
   colors.set([color.r,color.g,color.b],j);
  }
  geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  geometry.setIndex(new T.BufferAttribute(Uint16Array.from({length:i.length/2},(_,k)=>ind.getUint16(k*2,true)),1));
  geometry.computeBoundingBox();geometry.computeBoundingSphere();
  geometryCache.set(name,geometry);
 }
 const obj=new T.Mesh(geometry,white);
 if(!materials.has(fallback))materials.set(fallback,new T.MeshLambertMaterial({color:fallback}));
 obj.userData.fallbackMaterial=materials.get(fallback);
 obj.name=(name.startsWith('car-')?'Kenney Car Kit / ':name.startsWith('furniture-')?'Kenney Furniture Kit / ':'Kenney Factory Kit / ')+name;obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=yaw;parent.add(obj);
 return obj;
}
