const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export {SortMini} from './sort-mini';
 export {Sorter,BELT_IN} from './sorter';
 export {PaperLine} from './paper-line';
 export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {SortMini,Sorter,BELT_IN,PaperLine,T}=api.exports;const cube=new T.BoxGeometry(1,1,1),mat=new T.MeshLambertMaterial();
const box=(parent,x,y,z,w,h,d,color)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color}));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;};
const finish=[];const mini=new SortMini(box,(cash,won)=>finish.push([cash,won]),()=>.43);
mini.begin();
for(const aspect of [.45,.6,1.6,2.2]){
 mini.resize(aspect);for(const a of mini.anchors){const p=a.clone().project(mini.camera);assert(Math.abs(p.x)<1&&Math.abs(p.y)<1,'bin must remain visible '+aspect);}
}
for(let kind=0;kind<6;kind++){
 mini.kind=kind;mini.age=0;mini.sync();mini.scene.updateMatrixWorld(true);
 const item=mini.objects[kind];assert(item.visible);
 for(const age of [0,.4,1,1.9,2.1]){
  mini.age=age;mini.sync();mini.scene.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(item,true);assert(Math.abs(b.min.y-.743)<.001,'part floats or sinks '+kind+' '+b.min.y);
 }
 assert(mini.scene.getObjectByName('Festes Schild · '+['Stahl','Alu','Kunststoff','Papier','Karton','Glas'][kind]));
}
function beginToss(){
 const s=new SortMini(box,()=>{},()=>.43);s.begin();s.kind=2;s.age=1.4;s.cooldown=0;s.sync();
 assert(s.choose(2));return s;
}
const a=beginToss(),b=beginToss();
a.update(.17);for(let i=0;i<10;i++)b.update(.017);
assert(a.objects[2].position.distanceTo(b.objects[2].position)<1e-7);
assert(Math.abs(a.objects[2].quaternion.dot(b.objects[2].quaternion))>1-1e-7,'toss rotation independent of frame rate');
assert(a.objects[2].position.y>1.05,'toss clears bin rim');
assert.equal(a.beacons[2].material.color.getHex(),0x77eea5);
a.update(.18);assert(!a.toss);assert(!a.objects[2].visible||a.kind===2);
const timeout=new SortMini(box,()=>{},()=>.43);timeout.begin();timeout.cooldown=0;timeout.age=2.74;timeout.sync();timeout.update(.02);
assert.equal(timeout.attempted,1);assert.equal(timeout.combo,0);assert.equal(timeout.toss.to,-1);timeout.update(.16);assert(timeout.objects[timeout.toss.kind].visible,'missed parts fall to reject tray');
timeout.update(.20);assert(!timeout.toss);
mini.begin();for(let i=0;i<10;i++){mini.cooldown=0;mini.age=1.5;mini.sync();assert(mini.choose(mini.kind));}
assert.deepEqual(finish,[[20,true]],'score capped and single payout');mini.update(1);assert.equal(finish.length,1);
mini.close();const phase=mini.rollers[0].quaternion.clone();mini.update(.25);assert(phase.equals(mini.rollers[0].quaternion));
const world=new T.Scene(),sorter=new Sorter(world,box);
function cargo(material='metal'){const mesh=new T.Group();world.add(mesh);box(mesh,0,0,0,.28,.18,.28,0xffffff);return {mesh,material,volume:1};}
for(let i=0;i<6;i++){const item=cargo();for(let j=0;j<100&&!sorter.canLoad(item);j++)sorter.update(.05,()=>false);assert(sorter.load(item));}
sorter.update(.01,()=>false);world.updateMatrixWorld(true);
const pending=sorter.queue.map(e=>new T.Box3().setFromObject(e.item.mesh,true));
assert.equal(pending.length,6);for(let i=0;i<pending.length;i++)for(let j=i+1;j<pending.length;j++){
 const a=pending[i],b=pending[j];assert(['x','y','z'].some(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k])<=.001),'queued parts overlap');
}
sorter.queue.length=0;const p=cargo('paper');sorter.load(p);sorter.queue[0].t=2.75;
const [input,metal,paper]=['input','metal','paper'].map(k=>sorter.rollerSections[k][0]);
const iq=input.quaternion.clone(),mq=metal.quaternion.clone(),pq=paper.quaternion.clone();
sorter.update(.04,()=>false);
assert(input.quaternion.equals(iq)&&metal.quaternion.equals(mq)&&!paper.quaternion.equals(pq),'only active paper branch turns');
sorter.queue[0].t=4.35;const stop=paper.quaternion.clone();sorter.update(.04,()=>false);assert(paper.quaternion.equals(stop),'blocked output stops branch');
const paperLine=new PaperLine(world,new T.Vector3(-4.3,.75,-5.95),box),carton=cargo('paper');
assert(paperLine.put(carton));assert(paperLine.start(false));
paperLine.elapsed=1.16;paperLine.update(.02);world.updateMatrixWorld(true);
assert(carton.mesh.scale.y<.9,'parcel visibly compresses under drum');
const bcarton=new T.Box3().setFromObject(carton.mesh,true),bdrum=new T.Box3().setFromObject(paperLine.drum,true);
assert(Math.abs(bcarton.min.y-.7125)<.001,'compressed parcel still grounded');assert(bdrum.min.y>=bcarton.max.y-.001,'drum does not clip carton');
assert.equal(paperLine.update(1).length,1);assert(!paperLine.running);
assert.equal(paperLine.lamp.lamp.material.color.getHex(),0x596776,'finished cycle clears lamp immediately');
console.log('PASS: cardboard compression with contact and instant cycle reset');
console.log('PASS: six grounded material models, named open bins and visible mobile anchors; deterministic throws/reject tray, unchanged capped reward, idle rollers; queued staging without overlap and independent branch motion');
