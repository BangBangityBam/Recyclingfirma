const assert=require('node:assert/strict'),esbuild=require('esbuild');
const m={exports:{}};new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './horizon';export * from './wind-park';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(m,require);
const {T,windPark,paintCanvasHorizon,paintCanvasRidges}=m.exports;
let paths=[],gradients=0,pointCount=0;
const ctx={createLinearGradient(...coords){assert(coords.every(Number.isFinite));gradients++;return {addColorStop(_p,c){assert.equal(typeof c,'string')}}},fillRect(...coords){assert(coords.every(Number.isFinite))},beginPath(){paths.push([])},moveTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));paths.at(-1).push([x,y]);pointCount++},lineTo(x,y){this.moveTo(x,y)},closePath(){},fill(){assert(paths.at(-1).length>=3)}};
const sky=new T.Color(0x83b9d1),w=900,h=520,cam=new T.PerspectiveCamera(65,w/h,.09,80),zoom=h/(2*Math.tan(cam.fov*Math.PI/360));
let sweeps=0;
for(const pitch of [-.75,-.35,0,.35,.75])for(let i=0;i<36;i++){
 const yaw=i*Math.PI/18;cam.position.set(239,2,-500);cam.lookAt(cam.position.clone().add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))));cam.updateMatrixWorld(true);
 const offset=paths.length;
 for(const [day,rain,storm] of [[1,0,false],[1,1,true],[0,0,false]]){
  paintCanvasHorizon(ctx,cam,w,h,zoom,sky,day,rain,storm);
  paintCanvasRidges(ctx,cam,w,h,zoom,sky,day,rain,storm);sweeps++;
 }
 if(pitch===0)assert(paths.slice(offset).length>=3,'continuous ridge layers in all yaw angles');
}
assert.equal(gradients,sweeps);
for(const webgl of [true,false]){
 const g=new T.Group(),tick=windPark(g,webgl);tick(3,.125);
 const a=g.children[0].children[0].geometry.attributes.position,keys=new Set();
 for(let i=0;i<a.count;i+=3){
  const k=[0,1,2].map(j=>[a.getX(i+j),a.getY(i+j),a.getZ(i+j)].map(v=>Math.round(v*1e5)).join(',')).sort().join('|');assert(!keys.has(k),'duplicate blade seam triangle');keys.add(k);
 }
}
console.log('PASS:',sweeps,'camera/weather sweeps',pointCount,'finite projected ridge vertices, no duplicate rotor seam triangle in either renderer');
