import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {factoryModel} from './factory-art';

// Both loose bodies and instanced stock use the same indexed, coloured mesh.
// Both collision solvers read these exact indices and positions. Blend
// coincident normals for rounded highlights without moving a support point.
function finish(g:T.BufferGeometry,kind:number){
 const {position:p,color:c,normal:n}=g.attributes;
 const shade=new T.Color([0xff8d24,0xb2e0ed,0x0ca99e,0xd2e6df,0x419ace,0xeaa954][kind]);
 const sums=new Map<string,T.Vector3>(),keys:string[]=[];
 const v=new T.Vector3();
 for(let i=0;i<p.count;i++){
  const key=[p.getX(i),p.getY(i),p.getZ(i)].join(',');
  if(!sums.has(key))sums.set(key,new T.Vector3());
  sums.get(key)!.add(v.fromBufferAttribute(n,i));keys.push(key);
  const value=Math.min(1,.26+.83*Math.max(c.getX(i),c.getY(i),c.getZ(i)))*(.92+.16*p.getY(i));
  c.setXYZ(i,shade.r*value,shade.g*value,shade.b*value);
 }
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(n,i).lerp(sums.get(keys[i])!.normalize(),.32).normalize();
  n.setXYZ(i,v.x,v.y,v.z);
 }
}
const cache=new Map<number,T.BufferGeometry>();
const models=['cog-a','piston-thin-round','machine-connection-hole',null,'pipe-large-bend','box-small'] as const;
const paint=new T.MeshLambertMaterial({vertexColors:true});
const fallback=[0xa66b50,0x8c9ca8,0x5b7986,0xb2b0a0,0x647d8b,0xc4915d].map(color=>new T.MeshLambertMaterial({color}));
function block(w:number,h:number,d:number,y:number,z:number,c:number){
 const g=new T.BoxGeometry(w,h,d).translate(0,y,z);
 g.deleteAttribute('uv');
 const rgb=new T.Color(c),data=new Float32Array(g.attributes.position.count*3);
 for(let j=0;j<data.length;j+=3)rgb.toArray(data,j);
 g.setAttribute('color',new T.BufferAttribute(data,3));return g;
}
export function pileShape(kind:number){
 const cached=cache.get(kind);if(cached)return cached;
 const name=models[kind];
 const base=name?factoryModel(new T.Group(),name,0,0,0,1,1,1).geometry.clone().translate(0,-.5,0):block(1,1,1,0,0,0xb2b0a0);
 finish(base,kind);
 const parts=[base];
 if(kind===3)parts.push(block(.57,.53,.027/.62,.01/.65,.51,0x193853),block(.74,.05/.62,.025/.62,.38,.515,0x0c8794));
 if(kind===5)parts.push(block(.45,.47,.012/.28,0,.505,0x167a99));
 const geometry=parts.length===1?base:mergeGeometries(parts);
 cache.set(kind,geometry);return geometry;
}
export function scrapModel(kind:number){
 const mesh=new T.Mesh(pileShape(kind),paint);
 mesh.userData.fallbackMaterial=fallback[kind];return mesh;
}
