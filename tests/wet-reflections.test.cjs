const assert=require('node:assert/strict'),esbuild=require('esbuild');
const m={exports:{}},code=esbuild.buildSync({stdin:{contents:"export * from './atmosphere';export * from './wet-reflections';export * from './empire-campus';export * from './park-lot-finish';export * from './simple-renderer';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
class Canvas {
 constructor(){this.fills=[];this.paths=0;this.globalAlpha=1;}
 fillRect(){this.fills.push({color:this.fillStyle,alpha:this.globalAlpha});} beginPath(){} moveTo(){} lineTo(){} closePath(){} fill(){this.fills.push({color:this.fillStyle,alpha:this.globalAlpha});} stroke(){} save(){} restore(){this.globalAlpha=1;} clip(){this.paths++;} arc(){} ellipse(){} clearRect(){} drawImage(){}
}
global.CanvasRenderingContext2D=Canvas;global.document={createElement:()=>({width:0,height:0,ctx:new Canvas(),getContext(){return this.ctx;}})};
new Function('module','require',code)(m,require);const {T,Atmosphere,SimpleRenderer,WetReflections,WATER_Y,PARK_PLOTS,parkBlocked,parkLotPaint}=m.exports;
const scene=new T.Scene();scene.background=new T.Color(0x8ec9df);const groups=[new T.Group(),new T.Group(),new T.Group()];scene.add(...groups);
const a=new Atmosphere(scene,null,new T.HemisphereLight(),new T.DirectionalLight(),groups,true),cam=new T.PerspectiveCamera(70,16/9,.1,80);
const park=a.puddles.filter(p=>p.name==='Regenpfütze · Industriepark');
assert(park.length>=30);for(const p of park){
 const plot=PARK_PLOTS.find(l=>p.position.x>l.apron.x&&p.position.x<l.apron.x+l.apron.w&&p.position.z>l.apron.z&&p.position.z<l.apron.z+l.apron.d);assert(plot);
 assert(!parkBlocked(p.position.x,p.position.z,p.scale.x+.9));assert.equal(p.position.y,WATER_Y);
}
assert(a.puddles.every(p=>p.material===a.reflection.material),'one shared shader');
const p=park[0];cam.position.copy(p.position).add(new T.Vector3(0,2,4));cam.lookAt(p.position);
for(const lamp of a.lamps)assert(lamp.parent.children.length>=2);
a.update(75,cam,new T.Color(0x8ec9df),{},[true,true,true],()=>{},'storm');
assert(a.pool.every(l=>l.color.getHex()===0xffffff));assert(a.lamps.every(l=>l.lens.color.getHex()===0xffffff));assert.equal(a.floodlightLevel,1);
let renders=0,target=null;
const fake={domElement:{width:1920,height:1080},getRenderTarget(){return target;},setRenderTarget(t){target=t;},xr:{enabled:false},shadowMap:{autoUpdate:true},state:{buffers:{depth:{setMask(){}}}},autoClear:true,render(s,c){renders++;assert(c.position.y<WATER_Y);assert(a.puddles.every(p=>!p.visible));assert(target.width<=480&&target.height<=360);}};
assert(a.renderReflections(fake,cam,0));assert.equal(renders,1);assert.equal(target,null);assert(a.puddles.every(p=>p.visible));assert(a.reflection.material.uniforms.projection.value.elements.every(Number.isFinite));
// Deterministic 2 seconds of a real puddle view at 60 Hz: a full-scene
// render used to execute on all 120 frames. Retain the cached texture
// between samples and never duplicate the normal scene pass every frame.
for(let i=1;i<120;i++){
 a.renderReflections(fake,cam,i*1000/60);
 assert(a.reflection.material.uniforms.reflectionStrength.value>0,'reuse cached mirror on fast device');
}
assert(renders>=8&&renders<=10,'full reflection pass must be bounded to 5/s, got '+renders);
const fastRenders=renders;
for(let i=1;i<=60;i++)a.renderReflections(fake,cam,2000+i*40);
assert.equal(renders,fastRenders,'slow device must stop second scene submissions');
assert.equal(a.reflection.material.uniforms.reflectionStrength.value,0);
assert(a.puddles.every(p=>p.visible)&&a.wetPatches.every(p=>p.visible)&&a.reflection.material.uniforms.wet.value===1,'wet world remains visible in fallback');
for(let i=1;i<=150;i++)a.renderReflections(fake,cam,4400+i*1000/60);
assert.equal(renders,fastRenders+1,'reflection recovers after the frame budget cools down');
const recovered=renders;
for(let i=1;i<=60;i++)a.renderReflections(fake,cam,6900+i*1000/60,true);
assert.equal(renders,recovered,'reduced resolution always skips the expensive reflection');
assert.equal(a.reflection.material.uniforms.reflectionStrength.value,0);
a.renderReflections(fake,cam,7916);assert.equal(renders,recovered+1);
const beforeMove=renders;cam.position.x+=4;cam.updateMatrixWorld(true);
a.renderReflections(fake,cam,7932);
assert.equal(renders,beforeMove,'camera movement cannot force a second render before budget interval');
assert.equal(a.reflection.material.uniforms.reflectionStrength.value,0,'stale mirror fades to wet sky on a jump');
cam.position.set(-10,1.7,0);cam.lookAt(10,1,0);a.update(75,cam,new T.Color(0x8ec9df),{},[true,true,true],()=>{},'storm');
assert(!a.renderReflections(fake,cam,7948),'indoor view does not submit a wet-world mirror');assert.equal(renders,beforeMove);
a.update(75,cam,new T.Color(0x8ec9df),{},[true,true,true],()=>{},'clear');assert(!a.renderReflections(fake,cam,7964));assert.equal(renders,beforeMove);
console.log('PASS wet budget: 120 frames -> '+fastRenders+' mirror passes (was 120); 60 slow frames -> zero; reduced/indoor zero; sky sheen preserved');
// Test fallback real painted reflection inside its clip, not just the water fill.
const flat=new T.Scene();flat.background=new T.Color(0x6894bf);flat.userData.atmosphere={weather:{wet:1},brightness:1,floodlightLevel:0,paintSky(){},paintRain(){}};
const puddle=new T.Mesh(a.puddles[0].geometry,new T.MeshBasicMaterial({color:0x607a88,transparent:true,opacity:.68}));puddle.userData.groundPuddle=true;puddle.position.set(60,WATER_Y,-5);puddle.scale.set(3,1,3);flat.add(puddle);
const object=new T.Mesh(new T.BoxGeometry(2,2,1),new T.MeshLambertMaterial({color:0xff6633}));object.position.set(60,1,-7);flat.add(object);
const c=new SimpleRenderer();c.setSize(960,540);cam.position.set(60,2,0);cam.lookAt(60,.5,-5);c.render(flat,cam);
assert(c.domElement.ctx.paths>0);assert(c.domElement.ctx.fills.some(f=>f.alpha===.55),'actual mirrored scene faces drawn under water clip');
const denseGeo=new T.BoxGeometry(.5,.8,.5),denseMat=new T.MeshLambertMaterial({color:0x718087});
for(let i=0;i<1000;i++){const mesh=new T.Mesh(denseGeo,denseMat);mesh.position.set(58+(i%20)*.20,.5,-3-Math.floor(i/20)*.06);flat.add(mesh);}
c.domElement.ctx.fills.length=0;c.render(flat,cam);
const reflected=c.domElement.ctx.fills.filter(f=>f.alpha===.55).length;
assert(reflected>0&&reflected<=240,'bounded Canvas reflected polygons: '+reflected);
console.log('PASS dense Canvas reflection budget: '+reflected+' actual silhouette fills (maximum 240)');
for(const plot of PARK_PLOTS){const marks=parkLotPaint(plot);assert.equal(marks.filter(m=>m.kind==='drain-frame').length,4);assert.equal(marks.filter(m=>m.kind==='drain-bar').length,28);}
console.log('PASS '+park.length+' park puddles; one shared planar mirror, no dry render, neutral white storm lights, actual Canvas reflected geometry, 84 inset drain grates.');
