const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},source=esbuild.buildSync({stdin:{contents:`
 export {bigScrapArt} from './big-scrap-art';
 export {Cart} from './cart';
 export {ResidueLine} from './residue-line';
 export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',source)(api,require);
const {T,bigScrapArt,Cart,ResidueLine}=api.exports;
const scene=new T.Scene(),cube=new T.BoxGeometry(1,1,1);
const box=(parent,x,y,z,w,h,d,color)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color}));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;};
function old(kind){
 const group=new T.Group();const [w,h,d]=[[1.62,.63,1.04],[1.91,.86,1.05],[1.41,.62,.96],[1.73,.77,.88],[.92,.84,.83],[.95,1.14,.69]][kind-8],b=(...a)=>box(group,...a,0xffffff);
 b(0,0,0,w,h,d);
 if(kind===11){b(0,.08,0,1.67,.17,.73);b(0,.235,.345,1.63,.27,.19);for(const side of [-1,1]){b(side*.775,.14,0,.17,.26,.74);b(side*.414,.165,-.045,.67,.14,.52);for(const z of [-.31,.31])b(side*.67,-.34,z,.10,.091,.10);}}
 else if(kind===12){b(0,.08,0,.72,.14,.75);b(0,.28,.32,.87,.40,.18);for(const side of [-1,1])b(side*.393,.14,-.04,.152,.28,.66);}
 else if(kind===13){const front=.349;for(const side of [-1,1]){b(side*.217,0,front,.419,.99,.083);b(side*.102,.02,front+.064,.044,.20,.041);}b(0,.567,0,1.02,.08,.75);}
 else {const van=kind===9,compact=kind===10,offset=compact?.46:van?.67:.55;b(-.11,van?.53:.39,0,van?1.34:.89,van?.31:.28,.74);b(w*.315,.09,0,w*.26,.25,d*.91);for(const side of [-1,1])for(const edge of [-offset,offset])b(edge,-h*.34,side*d*.47,.27,.28,.16);b(w*.50,-.02,0,.12,.17,d*.84);}
 return group;
}
for(let kind=8;kind<14;kind++){
 const group=new T.Group();assert(bigScrapArt(group,kind));
 const a=new T.Box3().setFromObject(old(kind),true),b=new T.Box3().setFromObject(group,true);
 assert(a.min.distanceTo(b.min)<.0001&&a.max.distanceTo(b.max)<.0001,'legacy physical envelope '+kind+' '+JSON.stringify([a,b]));
 const model=group.children[0];assert(model.geometry.index.count>36);assert(model.name.startsWith('Kenney'));
 const {index,attributes:{position}}=model.geometry,faces=new Set();
 for(let j=0;j<index.count;j+=3){
  const xyz=[0,1,2].map(k=>{const i=index.getX(j+k);return [position.getX(i),position.getY(i),position.getZ(i)].join(',');}).sort();
  const key=xyz.join(';');assert(!faces.has(key),'duplicate coplanar triangle '+kind);faces.add(key);
 }
 // Two instances of the same model share geometry/material, not transforms.
 const another=new T.Group();bigScrapArt(another,kind);assert.equal(another.children[0].geometry,model.geometry);
}
const cart=new Cart(scene,box);cart.pushing=true;
const pos=new T.Vector3(0,0,0);
cart.root.position.set(0,0,-1.42);cart.root.rotation.y=0;
const phases=cart.wheels.map(w=>w.rotation.x);
cart.update(pos,0,.5,()=>true);assert.deepEqual(cart.wheels.map(w=>w.rotation.x),phases,'stationary cart does not roll on player stride');
cart.update(pos,.16,0,()=>true);
const after=cart.wheels.map(w=>w.rotation.x);
assert.notDeepEqual(after,phases);assert(cart.wheels.some(w=>Math.abs(w.rotation.y)>.5),'casters swivel on turning');
const oldAxes=cart.wheels.map(w=>w.rotation.y);
cart.update(pos,.22,.2,()=>false);assert.deepEqual(cart.wheels.map(w=>w.rotation.x),after,'blocked cart stationary');assert.deepEqual(cart.wheels.map(w=>w.rotation.y),oldAxes);
for(const w of cart.wheels){scene.updateMatrixWorld(true);assert(Math.abs(new T.Box3().setFromObject(w,true).min.y)<.004);}
for(const material of ['paper','plastic']){
 const line=new ResidueLine(scene,box,material,5,5,0x57869c);
 const items=Array.from({length:3},(_,i)=>{const mesh=new T.Group();scene.add(mesh);box(mesh,0,0,0,.25,.14,.25,0xc5c194);return {mesh,material,kind:material==='paper'?5:6};});
 items.forEach(s=>assert(line.receive(s)));assert(line.start());
 const fan=line.fan.rotation.z,gauge=line.gauge.rotation.z;
 line.update(line.seconds*.5);assert.notEqual(line.fan.rotation.z,fan);assert(line.gauge.rotation.z<gauge-1);
 scene.updateMatrixWorld(true);for(const item of items)assert(new T.Box3().setFromObject(line.ram,true).min.y>=new T.Box3().setFromObject(item.mesh,true).max.y-.001);
 let finished=line.update(line.seconds*.5);assert.equal(finished.length,3);assert.equal(line.ram.position.y,1.50);
 assert.equal(line.gauge.rotation.z,gauge);
 const rods=[];line.root.traverse(o=>{if(o.name==='Hydraulikzylinder')rods.push(o);});
 for(const rod of rods.filter(o=>o.scale.y>.001&&o.scale.x===.168)){
  scene.updateMatrixWorld(true);assert(Math.abs(new T.Box3().setFromObject(rod,true).min.y-1.59)<.001,'rod connected on completion frame');
 }
 const stopped=line.fan.rotation.z;assert.equal(line.update(.1).length,0);assert.equal(line.fan.rotation.z,stopped);
}
console.log('PASS: six licensed scrap models match legacy physics bounds; cart rolls only on actual motion; both pressure gauges and fans follow cycle and stop, rods reset immediately; no platen-cargo intersection');
