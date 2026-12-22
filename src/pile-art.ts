import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {factoryModel} from './factory-art';

// Both loose bodies and instanced stock use the same indexed, coloured mesh.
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
 const parts=[base];
 if(kind===3)parts.push(block(.57,.53,.027/.62,.01/.65,.51,0x424747),block(.74,.05/.62,.025/.62,.38,.515,0x67675d));
 if(kind===5)parts.push(block(.45,.47,.012/.28,0,.505,0x4b9dc7));
 const geometry=parts.length===1?base:mergeGeometries(parts);
 cache.set(kind,geometry);return geometry;
}
export function scrapModel(kind:number){
 const mesh=new T.Mesh(pileShape(kind),paint);
 mesh.userData.fallbackMaterial=fallback[kind];return mesh;
}
