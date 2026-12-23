const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
export {ConveyorBuild,bufferPose,BELT_SURFACE,BUFFER_SURFACE,GRID,directions,beltDirection} from './conveyor-build';
export {factoryModel} from './factory-art';
export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',code)(api,require);
const {ConveyorBuild,bufferPose,BELT_SURFACE,BUFFER_SURFACE,GRID,directions,beltDirection,factoryModel,T}=api.exports;
const geometry=new T.BoxGeometry(1,1,1),materials=new Map();
const box=(parent,x,y,z,w,h,d,color)=>{if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}));const m=new T.Mesh(geometry,materials.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;};
const scene=new T.Scene(),belts=new ConveyorBuild(scene,box);
const same=(a,b)=>Math.abs(a.dot(b))>1-1e-8,bb=m=>new T.Box3().setFromObject(m,true);
for(let dir=0;dir<4;dir++)for(const side of [-1,1]){
 const cell=[dir*3,side*3,dir,side];assert(belts.add(cell));const group=belts.root.children.at(-1);
 scene.updateMatrixWorld(true);
 const straight=group.children.filter(r=>r.name==='Antriebsrolle'&&!r.userData.beltBranch);
 const branch=group.children.filter(r=>r.name==='Antriebsrolle'&&r.userData.beltBranch);
 assert.equal(straight.length,7);assert.equal(branch.length,3);
 const b0=bb(group);assert(b0.min.y>=-.001&&b0.min.y<=.001,'supports on ground');
 for(const r of [...straight,...branch]){assert(Math.abs(bb(r).max.y-BELT_SURFACE)<.001,'roller surface matches belt deck');}
 const s=straight[0],b=branch[0],sq=s.quaternion.clone(),bq=b.quaternion.clone();
 const signed=(q,r,stream)=>{
  const delta=q.clone().invert().multiply(r.quaternion),omega=2*Math.atan2(delta.z,delta.w);
  const axis=new T.Vector3(0,0,1).applyQuaternion(r.getWorldQuaternion(new T.Quaternion()));
  const velocity=axis.cross(new T.Vector3(0,1,0)).multiplyScalar(omega);
  const [dx,dz]=directions[beltDirection(cell,stream)];assert(velocity.dot(new T.Vector3(dx,0,dz))>0,'roll in real cargo direction');
 };
 belts.beginMotion();belts.animate(.02,true);assert(same(sq,s.quaternion)&&same(bq,b.quaternion));
 belts.markTravel(cell,false,1.65);belts.animate(.02,true);assert(!same(sq,s.quaternion)&&same(bq,b.quaternion));signed(sq,s,false);
 belts.beginMotion();const sp=s.quaternion.clone();belts.markTravel(cell,true,1.65);belts.animate(.02,true);
 assert(same(sp,s.quaternion)&&!same(bq,b.quaternion));signed(bq,b,true);
 const paused=b.quaternion.clone();belts.animate(.02,false);assert(same(paused,b.quaternion));
 belts.beginMotion();belts.markTravel(cell,true,0);belts.animate(.02,true);assert(same(paused,b.quaternion));
 for(const [i,r] of straight.entries())for(const q of branch){const a=bb(r),b=bb(q);assert(['x','y','z'].some(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k])<=.001),'straight and branch roller geometry must not intersect');}
 const motor=group.getObjectByName('Bandantrieb · Gehäuse'),mq=motor.quaternion.clone();belts.markTravel(cell,true,1.65);belts.animate(.02,true);assert(same(mq,motor.quaternion));
}
for(let dir=0;dir<4;dir++){
 const cell=[dir*3,-8,dir,2];assert(belts.add(cell));const frame=belts.root.children.at(-1);assert(frame.getObjectByName('Pufferboden'));
 assert.equal(frame.children.filter(o=>o.name==='Antriebsrolle').length,0);
 scene.updateMatrixWorld(true);const deck=bb(frame.getObjectByName('Pufferboden'));assert(Math.abs(deck.max.y-BUFFER_SURFACE)<.001);
 const parts=[];
 for(let i=0;i<4;i++){
  const mesh=new T.Group();scene.add(mesh);const size=[[.52,.26,.25],[.37,.14,.28],[.36,.044,.27],[.32,.15,.28]][i];
  box(mesh,.01,0,-.012,...size,0x556677);bufferPose(cell,mesh,i);const a=bb(mesh);
  assert(Math.abs(a.min.y-BUFFER_SURFACE)<.001,'actual bottom rests on deck');
  assert(a.min.x>=deck.min.x&&a.max.x<=deck.max.x&&a.min.z>=deck.min.z&&a.max.z<=deck.max.z,'cargo inside tray');
  for(const b of parts)assert(['x','z'].some(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k])<=.001),'no overlapping cargo');
  parts.push(a);
 }
}
console.log('PASS: all four compass orientations, both branch directions, independent idle/motion and pause, aligned grounded supports, four mixed non-overlapping buffer positions');
