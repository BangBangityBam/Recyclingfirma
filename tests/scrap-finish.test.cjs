const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},source=esbuild.buildSync({stdin:{contents:`
 export {bigScrapArt} from './big-scrap-art';
 export {pileShape,scrapModel} from './pile-art';
 export {factoryModel} from './factory-art';
 export {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
 export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',source)(api,require);
const {T,bigScrapArt,pileShape,scrapModel,factoryModel,mergeGeometries}=api.exports;
const models=['cog-a','piston-thin-round','machine-connection-hole',null,'pipe-large-bend','box-small'];
const bulk=['car-wreck-sedan','car-wreck-van','car-wreck-compact','furniture-sofa','furniture-chair','furniture-cabinet'];
function block(w,h,d,y,z,c){
 const g=new T.BoxGeometry(w,h,d).translate(0,y,z);g.deleteAttribute('uv');
 const rgb=new T.Color(c),data=new Float32Array(g.attributes.position.count*3);
 for(let j=0;j<data.length;j+=3)rgb.toArray(data,j);
 g.setAttribute('color',new T.BufferAttribute(data,3));return g;
}
function oldPile(k){
 const m=models[k],base=m?factoryModel(new T.Group(),m,0,0,0,1,1,1).geometry.clone().translate(0,-.5,0):block(1,1,1,0,0,0xb2b0a0);
 const parts=[base];
 if(k===3)parts.push(block(.57,.53,.027/.62,.01/.65,.51,0x424747),block(.74,.05/.62,.025/.62,.38,.515,0x67675d));
 if(k===5)parts.push(block(.45,.47,.012/.28,0,.505,0x4b9dc7));
 return parts.length===1?base:mergeGeometries(parts);
}
function inspect(legacy,finished,name){
 const bytes=(a)=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
 for(const attr of ['position','normal'])assert(bytes(legacy.attributes[attr].array).equals(bytes(finished.attributes[attr].array)),name+' '+attr+' changed');
 assert(bytes(legacy.index.array).equals(bytes(finished.index.array)),name+' index/physical triangle changed');
 const a=legacy.attributes.color.array,b=finished.attributes.color.array;
 let changed=0,unique=new Set();
 for(let i=0;i<b.length;i+=3){
  assert([b[i],b[i+1],b[i+2]].every(v=>Number.isFinite(v)&&v>=0&&v<=1),name+' invalid color');
  if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>.05)changed++;
  unique.add([b[i],b[i+1],b[i+2]].map(v=>v.toFixed(2)).join(','));
 }
 assert(changed>b.length/3*.45,name+' surface finish too similar');
 assert(unique.size>=3,name+' lacks visible color distinctions');
 return changed;
}
let changed=0;
for(let i=0;i<6;i++){const g=pileShape(i);changed+=inspect(oldPile(i),g,'pile '+i);assert.equal(scrapModel(i).geometry,g);assert.equal(scrapModel(i).geometry,pileShape(i));}
for(let i=0;i<6;i++){
 const a=new T.Group(),b=new T.Group();assert(bigScrapArt(a,i+8)&&bigScrapArt(b,i+8));
 assert.equal(a.children[0].geometry,b.children[0].geometry);
 assert.equal(a.children.length,1,'bulk gets no additional meshes/draw calls');
 const original=factoryModel(new T.Group(),bulk[i],0,0,0,1,1,1).geometry;
 changed+=inspect(original,a.children[0].geometry,'bulk '+(i+8));
 const aabb=new T.Box3().setFromObject(a,true),babb=new T.Box3().setFromObject(b,true);
 assert.deepEqual(aabb,babb);
}
console.log('PASS: 12 scrap finishes, '+changed+' materially changed vertex colors; original contact geometry byte-identical; same instancing/cache and no extra meshes');
