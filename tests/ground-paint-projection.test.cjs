const assert=require('node:assert/strict'),esbuild=require('esbuild'),{performance}=require('node:perf_hooks');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:"export {projectGroundPaint} from './simple-renderer';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',code)(api,require);const {T,projectGroundPaint}=api.exports;
function reference(points,model,near,ratio,vertical){
 const view=points.map(v=>v.clone().applyMatrix4(model));
 if(view.every(v=>v.z>near)||view.every(v=>v.x>-v.z*ratio)||view.every(v=>v.x<v.z*ratio)||view.every(v=>v.y>-v.z*vertical)||view.every(v=>v.y<v.z*vertical))return null;
 return view;
}
let seed=302;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const cases=[];
for(let i=0;i<20000;i++){
 const x=(rnd()-.5)*200,z=(rnd()-.5)*200,w=.01+rnd()*20,d=.01+rnd()*20;
 const points=[[x,z],[x+w,z],[x+w,z+d],[x,z+d]].map(([x,z])=>new T.Vector3(x,z,0));
 const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler((rnd()-.5)*Math.PI,(rnd()-.5)*Math.PI,(rnd()-.5)*Math.PI)).setPosition((rnd()-.5)*80,(rnd()-.5)*15,(rnd()-.5)*80);
 cases.push({points,mat,ratio:.5+rnd(),vertical:.25+rnd()});
}
const scratch=[];let visible=0;
for(const c of cases){
 const a=reference(c.points,c.mat,-.025,c.ratio,c.vertical),b=projectGroundPaint(c.points,c.mat,-.025,c.ratio,c.vertical,scratch);
 assert.equal(a===null,b===null,'half-plane decision changed');
 if(a){visible++;assert.deepEqual(b.map(v=>v.toArray()),a.map(v=>v.toArray()),'projected coordinate changed');}
}
assert(visible>1000&&visible<cases.length/2);
console.log('PASS '+cases.length+' exact reference projection decisions and points; '+visible+' visible, '+(cases.length-visible)+' rejected before allocating vectors.');
// Timing is indicative on this machine only, never a performance assertion.
const times=[[],[]],fn=[reference,projectGroundPaint];
for(let i=0;i<12;i++)for(const j of i%2?[1,0]:[0,1]){
 const t=performance.now();for(const c of cases)fn[j](c.points,c.mat,-.025,c.ratio,c.vertical,scratch);times[j].push(performance.now()-t);
}
console.log('Projection median ms for '+cases.length+' polygons: reference '+times[0].sort((a,b)=>a-b)[6].toFixed(2)+', optimized '+times[1].sort((a,b)=>a-b)[6].toFixed(2));
