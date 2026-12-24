import * as T from 'three';
// Closed chamfered workwear shells. The old boxes' maximum dimensions
// are retained, but pads, rubber boots and reflective bands are the
// actual coloured surface, not thin intersecting overlays.
type Wear='jacket'|'sleeve'|'boot'|'glove'|'skin'|'robot';
const cache=new Map<string,T.BufferGeometry>();
const material=new T.MeshLambertMaterial({vertexColors:true});
const points=[[-.32,-.50],[.32,-.50],[.50,-.32],[.50,.32],[.32,.50],[-.32,.50],[-.50,.32],[-.50,-.32]];
const rings=[[-.50,.78],[-.36,1],[-.22,1],[-.08,1],[.25,1],[.38,1],[.50,.78]];
function geometry(style:Wear,base:number,accent:number,front:number){
 const key=style+':'+base+':'+accent+':'+front,old=cache.get(key);if(old)return old;
 const vertices=[] as number[],indices=[] as number[];
 for(const [y,s] of rings)for(const [x,z] of points)vertices.push(x*s,y,z*s);
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<8;j++){
  const a=i*8+j,b=i*8+(j+1)%8;indices.push(a,b+8,b,a,a+8,b+8);
 }
 const last=(rings.length-1)*8;
 for(let i=1;i<7;i++)indices.push(0,i,i+1,last,last+i+1,last+i);
 const src=new T.BufferGeometry();src.setAttribute('position',new T.Float32BufferAttribute(vertices,3));src.setIndex(indices);src.computeVertexNormals();
 const g=src.toNonIndexed();src.dispose();
 const p=g.getAttribute('position'),colors=[] as number[],idx=[] as number[],main=new T.Color(base),trim=new T.Color(accent),sole=new T.Color(0x202a31);
 for(let i=0;i<p.count;i+=3){
  const a=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3().fromBufferAttribute(p,i+1),c=new T.Vector3().fromBufferAttribute(p,i+2),mid=a.clone().add(b).add(c).multiplyScalar(1/3);
  const normal=b.sub(a).cross(c.sub(a)).normalize();let ink=main;
  if(style==='boot'){
   if(mid.y<-.34)ink=sole;
   else if(mid.z*front>.26&&mid.y>-.22)ink=trim;
  }else if(style==='jacket'&&mid.y>=-.36&&mid.y<=-.22||style==='sleeve'&&mid.y>=-.22&&mid.y<=-.08)ink=trim;
  else if(style==='glove'&&normal.z*front>.45)ink=trim;
  else if(style==='robot'&&mid.y>-.36&&mid.y<-.08)ink=trim;
  for(let j=0;j<3;j++){colors.push(ink.r,ink.g,ink.b);idx.push(i+j);}
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();cache.set(key,g);return g;
}
export function wearMesh(mesh:T.Mesh,name:string,style:Wear,base:number,accent:number,front=1){
 mesh.name=name;mesh.userData.fallbackMaterial=mesh.material;
 mesh.geometry=geometry(style,base,accent,front);mesh.material=material;return mesh;
}
