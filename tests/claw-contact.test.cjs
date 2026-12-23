const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export * from './bulk-haul';
 export {Scene,Mesh,BoxGeometry,MeshLambertMaterial,Box3} from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',code)(api,require);
const {ClawStation,BULK_LOAD,BULK_UNLOAD,Scene,Mesh,BoxGeometry,MeshLambertMaterial,Box3}=api.exports;
const cube=new BoxGeometry(),scene=new Scene(),clear=()=>true;
function box(parent,x,y,z,w,h,d,c){const m=new Mesh(cube,new MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;}
const a=new ClawStation(scene,box,BULK_LOAD),b=new ClawStation(scene,box,BULK_UNLOAD);
for(const c of [a,b]){
 assert.equal(c.phase,'idle');assert(!c.closed);assert.equal(c.jawFraction,1);
 assert(c.openSamples.length>4);
 const visibleHeight=c.height-new Box3().setFromObject(c.head,true).min.y;
 const measured=Math.max(...c.openSamples.map(p=>-p.y));
 assert(Math.abs(visibleHeight-measured)<.04,[visibleHeight,measured]);
 assert(c.groundDepth>=measured&&c.groundDepth<1);
 c.beginGrab();
 // Simulate descent to the actual jaw bottom. No jaw closing until touch.
 for(let i=0;i<35;i++){c.move(1/60,0,0,clear,true,()=>measured+.012);assert.equal(c.jawFraction,1);assert(!c.closed);}
 assert(Math.abs(c.height-(measured+.012))<.001);
 c.touch(null,c.height);
 assert.equal(c.phase,'closing');assert(c.closed&&c.grabbing);
 for(let i=0;i<17;i++){c.move(1/60,0,0,clear,true,()=>c.groundDepth+.012);assert(c.jawFraction<1);}
 c.move(1/60,0,0,clear,true,()=>c.groundDepth+.012);
 assert.equal(c.jawFraction,0);assert(new Box3().setFromObject(c.head,true).min.y>-.005,'closed jaws enter ground');
 c.returnEmpty();assert.equal(c.phase,'returning');assert(!c.grabbing);
 c.resetGrip();assert(!c.closed&&!c.grabbing&&!c.engaged);assert.equal(c.phase,'idle');
 c.move(.35,0,0,clear,false);assert.equal(c.jawFraction,1);
}
console.log('PASS: both independent claw rigs derive real tip depth, open descent, contact closure, ground clearance, reset');
