const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},source=esbuild.buildSync({stdin:{contents:`
 export {playerGlove,curlGloveDigits} from './player-hand-art';
 export * as T from 'three';
`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',source)(api,require);
const {playerGlove,curlGloveDigits,T}=api.exports,vm=new T.Group();
const left=playerGlove(vm,-1),right=playerGlove(vm,1);
let triCount=0;
for(const {arm,fingers,sleeveLink} of [left,right]){
 assert.equal(fingers.children.length,4);assert(!sleeveLink.visible);
 assert(arm.getObjectByName('Daumen'));assert(arm.getObjectByName('Elastischer Bund'));
 arm.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const {geometry:g}=mesh,pos=g.getAttribute('position'),color=g.getAttribute('color');
  assert(mesh.userData.fallbackMaterial);assert.equal(pos.count,color.count);
  const unique=new Set();
  for(let i=0;i<g.index.count;i+=3){
   const points=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,g.index.getX(i+j)));
   const key=points.map(p=>p.toArray().join(',')).sort().join('|');
   assert(!unique.has(key));unique.add(key);
   assert(points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).lengthSq()>1e-8);
   triCount++;
  }
 });
 assert(fingers.children.every(d=>d.getObjectByName('Fingerspitze')));
 fingers.rotation.x=-.55;curlGloveDigits(fingers);
 assert(fingers.children.every(d=>d.getObjectByName('Fingerspitze').rotation.x<-.45));
}
left.fingers.rotation.x=0;curlGloveDigits(left.fingers);
assert(left.fingers.children.every(d=>Math.abs(d.getObjectByName('Fingerspitze').rotation.x+.20)<.001));
assert(right.fingers.children.every(d=>d.getObjectByName('Fingerspitze').rotation.x<-.45));
assert(triCount<3000,`unexpected PPE triangle budget: ${triCount}`);
console.log('PASS: mirrored four segmented digits, separate cuffs/thumb, closed indexed fallback art, valid nonduplicate triangles, independent curl; '+triCount+' triangles for both gloves');
