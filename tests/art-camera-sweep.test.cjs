const esbuild=require('esbuild'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const code=esbuild.buildSync({stdin:{contents:"export * from './road-fleet';export * from './utility';export * from './empire-campus';export * from './simple-renderer';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text,m={exports:{}};
class Recorder{
 constructor(){this.shapes=[];this.path=[];}reset(){this.shapes=[];}fillRect(){}beginPath(){this.path=[];}moveTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y),'non-finite projected point');this.path.push([Math.round(x*100),Math.round(y*100)]);}lineTo(x,y){this.moveTo(x,y);}closePath(){}fill(){this.shapes.push([this.fillStyle,this.path]);}stroke(){}save(){}restore(){}drawImage(){}clip(){}transform(){}translate(){}rotate(){}fillText(){}
}
global.CanvasRenderingContext2D=Recorder;global.document={createElement:()=>({width:0,height:0,ctx:new Recorder(),getContext(){return this.ctx;}})};
new Function('module','require',code)(m,require);const {T,SimpleRenderer,RoadFleet,Utility,buildEmpireCampus}=m.exports;
const renderer=new SimpleRenderer();renderer.setSize(960,540);const ctx=renderer.domElement.ctx;
function fingerprint(scene){const parts=[];scene.updateMatrixWorld(true);scene.traverse(o=>{if(o.isMesh)parts.push([o.visible,o.matrixWorld.elements.slice(),o.geometry.uuid,o.geometry.attributes.position.version]);});return JSON.stringify(parts);}
function sweep(scene,x,z,r,centerY){
 const cam=new T.PerspectiveCamera(58,960/540,.1,80),start=fingerprint(scene),hashes=new Set();
 function sample(i){let t=2*Math.PI*i/16;cam.position.set(x+Math.cos(t)*r,centerY+1.8+Math.sin(i*.9)*.6,z+Math.sin(t)*r);cam.lookAt(x,centerY,z);ctx.reset();renderer.render(scene,cam);assert(ctx.shapes.length>30);return crypto.createHash('sha256').update(JSON.stringify(ctx.shapes)).digest('hex');}
 const first=sample(0);for(let i=0;i<16;i++)hashes.add(sample(i));assert(hashes.size>=12,'camera turns must actually change view');assert.equal(sample(0),first,'return to same view changed stable geometry draw order');assert.equal(fingerprint(scene),start,'camera rotation mutated object geometry/visibility');
 return 17;
}
let frames=0;
for(const type of ['van','tow','flatbed','truck']){
 const scene=new T.Scene();scene.background=new T.Color(0x8db2c4);const f=new RoadFleet(scene,{x:400,z:-65,yaw:0});assert(f.select(type,()=>true,{x:400,z:-65,yaw:0}));frames+=sweep(scene,400,-65,9,1.2);
}
const root=new T.Group(),box=(p,x,y,z,w,h,d,color)=>{const v=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color}));v.position.set(x,y,z);v.scale.set(w,h,d);p.add(v);return v;};buildEmpireCampus(root,box,(...args)=>({mesh:box(root,...args)}),()=>{},false);
const keys=['glass 0','sorting 0','plastic 1','hazardous 1','bio 0','wood 1'];for(const group of [...root.children]){
 const trim=group.children.find(o=>keys.some(k=>o.name==='Anlagendetails · '+k));if(!trim)continue;let c=trim.position;const scene=new T.Scene();scene.background=new T.Color(0x8db2c4);scene.add(group);frames+=sweep(scene,c.x,c.z,10,1.3);
}
// Same real 1.74s load frame at which the old material bin visibly
// protruded into the ramp and rocks overpainted its side in Canvas.
const loadScene=new T.Scene();loadScene.background=new T.Color(0x8db2c4);
const truck=new RoadFleet(loadScene,{x:400,z:-65,yaw:0});assert(truck.select('truck',()=>true,{x:400,z:-65,yaw:0}));
assert(truck.startLoad({jobId:'sweep',kind:'rubble',vehicle:'truck'},()=>true));for(let i=0;i<87;i++)truck.advanceCargo(.02);
const bin=truck.model.children.at(-1);assert(bin.userData.fleetCargoContainer);
frames+=sweep(loadScene,400,-62,12,1.3);
function inside(p,verts){let yes=false;for(let i=0,j=verts.length-1;i<verts.length;j=i++){const a=verts[i],b=verts[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
const c=new T.PerspectiveCamera(45,960/540,.1,80);c.position.set(409,4,-54);c.lookAt(400,.9,-61.5);ctx.reset();renderer.render(loadScene,c);
for(const point of [[.984,.42,-.55],[.984,.54,.25],[-.45,.54,1.24],[.35,.50,1.24]]){
 const v=new T.Vector3(...point).applyMatrix4(bin.matrixWorld).project(c);
 const screen=[(480+v.x*480)*100,(270-v.y*270)*100];
 const paint=ctx.shapes.filter(([,q])=>inside(screen,q)).at(-1)?.[0];
 const rgb=paint?.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/)?.slice(1).map(Number);
 assert(rgb&&rgb[2]>=rgb[0]&&rgb[1]>=rgb[0],'rubble interior overpaints exterior wall at '+point+': '+paint);
}
assert.equal(frames,187);
console.log('PASS '+frames+' actual Canvas camera sweeps across 4 vehicles, 6 machines and one loading mineral bin; nonfinite vertices, invisible geometry, geometry mutation and unstable same-view render order checked.');

// Sample the inside face of the XL front wall while the imported cabin
// lies directly beyond it. This reproduces the visible grey sliver.
const vanScene=new T.Scene();vanScene.background=new T.Color(0x8db2c4);const van=new Utility(vanScene,box);van.model.visible=true;van.model.position.set(400,0,-65);van.model.rotation.y=0;van.setBed(true);
let samples=0;
for(const x of [-3.25,-1.8,1.8,3.25]){
 const c=new T.PerspectiveCamera(42,960/540,.05,80);c.position.set(400+x,2.25,-65+3.3);c.lookAt(400,.82,-64.75);ctx.reset();renderer.render(vanScene,c);
 for(const y of [.94,1.06,1.11])for(const X of [-.20,0,.20]){
  const world=new T.Vector3(400+X,y,-65+.094);
  const ray=new T.Raycaster(c.position,world.clone().sub(c.position).normalize());
  const first=ray.intersectObject(van.model,true).find(hit=>{for(let o=hit.object;o;o=o.parent)if(!o.visible)return false;return true;});
  if(!first?.object.userData.utilityHeadboard)continue;
  const p=world.project(c),screen=[(480+p.x*480)*100,(270-p.y*270)*100];
  const paint=ctx.shapes.filter(([,q])=>inside(screen,q)).at(-1)?.[0],rgb=paint?.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/)?.slice(1).map(Number);
  assert(rgb&&rgb[0]>rgb[1]&&rgb[1]>rgb[2],'cab overpaint on XL headboard: '+paint);samples++;
 }
}
assert(samples>=12);console.log('PASS: '+samples+' actual XL front-wall screen samples remain bed-colored, not grey cab glass');
