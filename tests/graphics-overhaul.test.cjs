const assert=require('node:assert/strict');
const api={exports:{}};
new Function('module','require',require('esbuild').buildSync({
 stdin:{contents:`
 export {Group,Box3,Mesh,BoxGeometry,MeshBasicMaterial} from 'three';
 export {PARK_PLOTS} from './empire-campus';
 export {CUSTOMER_SITES} from './customer-world';
 export {worksFront,clientFront,bayPaint} from './park-finish';
 export {pileShape} from './pile-art';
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
 assert(geo.index.count/3<=384);
}
console.log('PASS: 21 lots, 16 customer buildings and all 6 loose-part collision envelopes');
