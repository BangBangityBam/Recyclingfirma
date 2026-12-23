const assert=require('node:assert/strict');
const api={exports:{}};
const source=require('node:fs').readFileSync('src/game.ts','utf8');
const types=source.slice(source.indexOf('const types=['),source.indexOf(' {size:[.28,.36,.27]'));
new Function('module','require',require('esbuild').buildSync({
 stdin:{contents:`
 export {Group,Box3,Mesh,BoxGeometry,MeshBasicMaterial} from 'three';
 export {PARK_PLOTS} from './empire-campus';
 export {CUSTOMER_SITES} from './customer-world';
 export {worksFront,clientFront,bayPaint} from './park-finish';
 export {pileShape} from './pile-art';
 import {BulkPile} from './bulk-pile';
 import * as T from 'three';
 ${types}];
 export {T};
 export const pile=new BulkPile(new T.Scene(),types,true);
 `,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false
}).outputFiles[0].text)(api,require);
const {Group,Box3,Mesh,BoxGeometry,MeshBasicMaterial,PARK_PLOTS,CUSTOMER_SITES,worksFront,clientFront,bayPaint,pileShape}=api.exports;
const cube=new BoxGeometry(),mat=new MeshBasicMaterial();
function box(p,x,y,z,w,h,d){
 const m=new Mesh(cube,mat);m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m;
}
function check(root,expected,label){
 root.updateMatrixWorld(true);
 const bounds=new Box3().setFromObject(root);
 const actual=[...bounds.min.toArray(),...bounds.max.toArray()];
 actual.forEach((v,i)=>assert(Math.abs(v-expected[i])<.0001,label+' '+actual));
}
for(const p of PARK_PLOTS){
 const root=new Group(),b=p.building,x=b.x+20,z=b.z+12,h=p.status==='office'?5.5:8.5;
 if(p.status==='parking'){
  bayPaint(root,x,p.entry.z-7);
  const bb=new Box3().setFromObject(root);
  assert(bb.min.y>0&&bb.max.y<.02&&bb.min.x>b.x-3&&bb.max.x<b.x+b.w+3);
 }else{
  worksFront(root,box,x,z,h,p.id,p.status);
  check(root,[x-20,0,z-12,x+20,h+.36,z+12],p.status);
 }
}
for(const site of CUSTOMER_SITES)for(const b of site.buildings){
 const root=new Group();
 clientFront(root,box,b,site.id,site.z<site.roadZ);
 check(root,[b.x-b.w/2,0,b.z-b.d/2,b.x+b.w/2,b.h,b.z+b.d/2],site.name);
}
for(let i=0;i<6;i++){
 const geo=pileShape(i);
 geo.computeBoundingBox();
 assert.deepEqual(geo.boundingBox.min.toArray(),[-.5,-.5,-.5]);
 assert.deepEqual(geo.boundingBox.max.toArray(),[.5,.5,i===3?.5351613163948059:i===5?.5264285802841187:.5]);
 assert.equal(geo.attributes.position.count,geo.attributes.color.count);
 assert.equal(geo.index.count/3,[320,402,588,36,896,152][i]);
}
console.log('PASS: 21 lots, 16 customer buildings and all 6 loose-part collision envelopes');
const {T,pile}=api.exports;
pile.addMixed(4000);
const camera=new T.PerspectiveCamera(71,16/9,.09,69);
pile.sync(camera.position);
const state=pile.encoded;
assert.equal(pile.bodies.reduce((n,b)=>n+b.count,0),4000);
const matrix=new T.Matrix4(),frustum=new T.Frustum(),bb=new Box3();
const versions=pile.bodies.map(b=>b.instanceMatrix.version);
let saved=0;
for(let i=0;i<16;i++){
 camera.position.set(-3,1.66,3);
 camera.rotation.y=i*Math.PI/8;
 pile.cull(camera);
 frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for(const mesh of pile.bodies){
  if(mesh.visible)continue;
  saved+=mesh.count;
  mesh.geometry.computeBoundingBox();
  for(let j=0;j<mesh.count;j++){
   mesh.getMatrixAt(j,matrix);
   bb.copy(mesh.geometry.boundingBox).applyMatrix4(matrix);
   assert(!frustum.intersectsBox(bb),'in-view scrap excluded at turn '+i);
  }
 }
}
assert(saved>4000);
assert.equal(pile.encoded,state);
assert.deepEqual(pile.bodies.map(b=>b.instanceMatrix.version),versions);
console.log('PASS: 16 headings, no false culls, unchanged transforms and save data');
