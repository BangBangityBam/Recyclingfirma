const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export {groundPlan,paving,ROAD_WIDTH} from './paving';
 export {districts} from './campus';
 export {SimpleRenderer} from './simple-renderer';
 export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
class RecordingCanvas {
 constructor(){this.fills=[];this.paths=[];this.path=[];this.fillStyle='';}
 fillRect(){} scale(){} translate(){} rotate(){} save(){} restore(){} fillText(){}
 beginPath(){this.path=[];} moveTo(x,y){this.path.push([x,y]);}lineTo(x,y){this.path.push([x,y]);}closePath(){}
 fill(){this.fills.push(this.fillStyle);this.paths.push(this.path.slice());}stroke(){}
}
global.CanvasRenderingContext2D=RecordingCanvas;
global.document={createElement:()=>({width:0,height:0,style:{},ctx:new RecordingCanvas(),getContext(){return this.ctx;}})};
new Function('module','require',code)(api,require);
const {groundPlan,paving,ROAD_WIDTH,districts,T,SimpleRenderer}=api.exports;
assert.equal(ROAD_WIDTH,7.1);
for(const {s,islands,docks} of districts){
 const plan=groundPlan(s,islands,docks),{x,z,w,d}=s.lot;
 assert(plan.length>400&&plan.length<1800,`${s.code} plan size ${plan.length}`);
 const kinds=plan.map(p=>p.kind),roads=plan.filter(p=>p.kind==='road');
 assert.equal(roads.length,6);
 for(const r of roads){
  const X=r.points.filter((_,i)=>i%2===0),Z=r.points.filter((_,i)=>i%2===1);
  assert(Math.abs(Math.min(Math.max(...X)-Math.min(...X),Math.max(...Z)-Math.min(...Z))-7.1)<1e-6);
 }
 for(const kind of ['slab','joint','entry-road','entry-dash','lane-dash','crosswalk','walkway','drain','service-apron','dock-floor','dock-arrow'])assert(kinds.includes(kind),kind);
 assert.equal(kinds.filter(k=>k==='dock-floor').length,3);
 for(const m of plan)for(let i=0;i<m.points.length;i+=2){assert(m.points[i]>=x-1e-6&&m.points[i]<=x+w+1e-6);assert(m.points[i+1]>=z-1e-6&&m.points[i+1]<=z+d+1e-6);}
 if(s.key==='industry'){
  const exit=plan.find(m=>m.kind==='public-exit-road');assert(exit&&exit.points.includes(1.5)&&exit.points.includes(13.5),'exit aligns to public road');
  for(const mark of plan.filter(m=>m.kind==='walkway')){
   const X=mark.points.filter((_,i)=>i%2===0),Z=mark.points.filter((_,i)=>i%2===1);
   assert(!(Math.max(...X)>219&&Math.min(...Z)<13.5&&Math.max(...Z)>1.5),'walkway crosses public gate');
  }
 }
 const scene=new T.Scene(),fallback=paving(scene,s,islands,docks,false);
 assert.equal(scene.children.length,1);assert.equal(fallback.userData.groundPaint.length,plan.length);
 const webglScene=new T.Scene(),webgl=paving(webglScene,s,islands,docks,true);
 assert.equal(webglScene.children.length,1);
 assert.deepEqual(webgl.material.map.image.ctx.fills,plan.map(p=>p.paint),'same plan paint order in WebGL and fallback');
 const renderer=new SimpleRenderer();renderer.setSize(900,600);
 const camera=new T.PerspectiveCamera(70,1.5,.05,240);
 // Real perspective crossing near plane, eye height like normal gameplay.
 camera.position.set(x+w*.5,1.7,z+d*.45);camera.lookAt(x+w*.5,1.2,z+d*.8);
 camera.updateProjectionMatrix();renderer.render(scene,camera);
 const ctx=renderer.domElement.ctx;
 assert(ctx.fills.includes('#56636b'),'road visible in fallback');
 assert(ctx.fills.includes('#fbd379'),'lane lines visible in fallback');
 assert(ctx.paths.flat().every(v=>v.every(Number.isFinite)),'no NaN projection on near-plane clipping');
 assert(ctx.paths.length<plan.length,'offscreen marks culled');
 console.log(s.code,plan.length,'flat marks in one plane,',ctx.fills.length,'visible');
}
console.log('PASS: shared ground plan, all road and dock markings, bounds, matching WebGL paint, Canvas perspective and near plane');
