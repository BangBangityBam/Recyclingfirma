const esbuild=require('esbuild'),assert=require('node:assert/strict');const m={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './horizon';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(m,require);
const {T,paintCanvasRidges,ridgeElevation}=m.exports;const W=900,H=520,sky=new T.Color(0x83b9d1),cam=new T.PerspectiveCamera(65,W/H,.09,80),zoom=H/(2*Math.tan(cam.fov*Math.PI/360));
const paths=[],ctx={beginPath(){this.p=[];},moveTo(x,y){this.p.push([x,y]);},lineTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));this.p.push([x,y]);},closePath(){},fill(){paths.push({color:this.fillStyle,p:this.p});}};
let sweeps=0,polys=0;
for(let i=0;i<1000;i++){const a=i*2*Math.PI/1000;for(let layer=0;layer<3;layer++)assert(Math.abs(ridgeElevation(a,layer)-ridgeElevation(a+Math.PI*2,layer))<1e-10);assert(ridgeElevation(a,0)>ridgeElevation(a,1));assert(ridgeElevation(a,1)>ridgeElevation(a,2));}
for(const pitch of [-.75,-.35,0,.35,.75])for(let i=0;i<36;i++){
 const yaw=i*Math.PI/18;cam.position.set(239,2,-500);cam.lookAt(cam.position.clone().add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))));cam.updateMatrixWorld(true);
 for(const [day,rain,storm] of [[1,0,false],[1,1,true],[0,0,false]]){
  paths.length=0;paintCanvasRidges(ctx,cam,W,H,zoom,sky,day,rain,storm);assert(paths.length<=3,'no independent sky-floating shade polygons');if(pitch===0)assert.equal(paths.length,3);for(const p of paths)assert(p.p.length>=3&&p.p.flat().every(Number.isFinite));sweeps++;polys+=paths.length;
 }
}
console.log('PASS 3000 seamless periodic elevations, 540 camera/weather views and at most 3 continuous atmospheric ridge polygons per view ('+polys+' total)');
