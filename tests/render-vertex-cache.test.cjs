// Actual Canvas renderer: vectors are reused while positions follow motion,
// then leave the cache after a model exits the visible set.
const assert=require('node:assert/strict'),esbuild=require('esbuild');
const m={exports:{}},code=esbuild.buildSync({stdin:{contents:"export {SimpleRenderer} from './simple-renderer';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
class Recorder{
 constructor(){this.faces=0;}fillRect(){}beginPath(){}moveTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));}
 lineTo(x,y){this.moveTo(x,y);}closePath(){}fill(){this.faces++;}stroke(){}save(){}restore(){}drawImage(){}clip(){}transform(){}translate(){}rotate(){}fillText(){}
}
global.CanvasRenderingContext2D=Recorder;global.document={createElement:()=>({width:0,height:0,ctx:new Recorder(),getContext(){return this.ctx;}})};
new Function('module','require',code)(m,require);
const {SimpleRenderer,T}=m.exports,r=new SimpleRenderer(),scene=new T.Scene();
r.setSize(640,400);scene.background=new T.Color(0x90a5aa);
const geometry=new T.BoxGeometry(1,1,1),paint=new T.MeshLambertMaterial({color:0x597d7a});
const detailed=new T.Mesh(geometry,paint);detailed.userData.fallbackMaterial=paint;detailed.position.set(-.8,.5,-4);
const corners=new T.Mesh(geometry,paint);corners.position.set(.8,.5,-4);
const next=new T.Mesh(geometry,paint);next.position.set(0,.5,-5);next.visible=false;
scene.add(detailed,corners,next);
const c=new T.PerspectiveCamera(50,640/400,.05,80);c.position.set(0,1,0);c.lookAt(0,.5,-4);
r.render(scene,c);assert(r.domElement.ctx.faces>0);const v=r.vertexViews.get(detailed),q=r.cornerViews.get(corners);
assert(v&&q);const old=v[0].toArray(),oldQ=q[0].toArray();
detailed.position.x+=.3;corners.position.x-=.3;
r.render(scene,c);assert.equal(r.vertexViews.get(detailed),v);assert.equal(r.cornerViews.get(corners),q);
assert.notDeepEqual(v[0].toArray(),old,'actual geometry did not move');assert.notDeepEqual(q[0].toArray(),oldQ,'actual corner did not move');
detailed.visible=corners.visible=false;next.visible=true;
r.render(scene,c);r.render(scene,c);
assert(!r.vertexViews.has(detailed)&&!r.previousVertexViews.has(detailed),'old detailed mesh remained in cache');
assert(!r.cornerViews.has(corners)&&!r.previousCornerViews.has(corners),'old corner mesh remained in cache');
assert(r.cornerViews.has(next));
console.log('PASS: real visible mesh vertices reused, movement recomputed, off-view mesh released after one prior frame');

// A stationary 34.5m model used to switch from the real mesh to a bounding
// box merely by turning the camera. Both angles keep it in the frustum.
const lod=new T.Mesh(new T.BoxGeometry(2,2,2),paint);lod.userData.fallbackMaterial=paint;lod.position.set(0,1,-34.5);scene.add(lod);next.visible=false;
c.position.set(0,1,0);c.lookAt(0,1,-40);r.render(scene,c);const initialDetail=r.vertexViews.has(lod);assert(initialDetail||r.cornerViews.has(lod));
for(const angle of [-.48,.48,-.46,.46,0]){c.lookAt(Math.sin(angle)*40,1,-Math.cos(angle)*40);r.render(scene,c);assert.equal(r.vertexViews.has(lod),initialDetail,'camera rotation alone switched real model geometry');}
// A small step at the boundary should not flip geometry every frame.
for(const [z,full] of [[-31,true],[-34,true],[-37,true],[-40,false],[-37,false],[-34,false],[-31,true]]){lod.position.z=z;c.lookAt(0,1,-40);r.render(scene,c);assert.equal(r.vertexViews.has(lod),full,'LOD hysteresis at '+z);}
console.log('PASS: stationary camera turns no longer switch mesh LOD; distant geometry simplifies and near geometry restores');
