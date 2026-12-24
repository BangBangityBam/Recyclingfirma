const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export {SimpleRenderer} from './simple-renderer';
 export * as T from 'three';
`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
class RecordingCanvas {
 constructor(){this.fills=[];this.fillStyle='';}
 fillRect(){} beginPath(){} moveTo(){} lineTo(){} closePath(){} fill(){this.fills.push(this.fillStyle);}stroke(){}
}
global.CanvasRenderingContext2D=RecordingCanvas;
global.document={createElement:()=>({width:0,height:0,ctx:new RecordingCanvas(),getContext(){return this.ctx;}})};
new Function('module','require',code)(api,require);
const {T,SimpleRenderer}=api.exports;
const {Scene,Group,Mesh,BoxGeometry,MeshLambertMaterial,PerspectiveCamera,Vector3,Sphere,Color}=T;
const cube=new BoxGeometry(),renderer=new SimpleRenderer();
renderer.setSize(960,540);
const rgb=s=>{const m=s.match(/rgb\(([^)]+)\)/);return m?m[1].split(',').map(Number):[0,0,0];};
const red=v=>v[0]>v[1]*1.2&&v[0]>v[2]*1.2,green=v=>v[1]>v[0]*1.2&&v[1]>v[2]*1.2,blue=v=>v[2]>v[0]*1.2&&v[2]>v[1]*1.2;
function box(parent,x,y,z,w,h,d,color,shell=false){
 const mesh=new Mesh(cube,new MeshLambertMaterial({color}));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.userData.shell=shell;parent.add(mesh);return mesh;
}
function render(scene,x,y,z,tx,ty,tz){
 const camera=new PerspectiveCamera(70,960/540,.09,80);camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.updateProjectionMatrix();
 renderer.domElement.ctx.fills=[];renderer.render(scene,camera);return renderer.domElement.ctx.fills.map(rgb);
}
{
 const scene=new Scene();scene.background=new Color(0x83b5d4);
 const ext=new Group();ext.userData.exterior=true;scene.add(ext);
 box(ext,17,2,0,2,2,2,0xff0000);
 box(scene,10.35,2,0,.32,4,8,0x00ff00,true);
 const inside=render(scene,0,2,0,11,2,0);
 assert(inside.some(red)&&inside.some(green),'both geometry regions rendered');
 assert(inside.findIndex(green)>inside.findLastIndex(red),'interior wall must paint over distant exterior, not vice versa');
 const outside=render(scene,22,2,0,10,2,0);
 assert(outside.some(red)&&outside.some(green));
 assert(outside.findIndex(red)>outside.findLastIndex(green),'outside camera retains ordinary layering');
}
{
 const scene=new Scene();scene.background=new Color(0x83b5d4);
 const bay=new Group();bay.position.set(100,0,100);scene.add(bay);
 const goods=new Group(),proxy=new Group();bay.add(goods,proxy);proxy.visible=false;
 box(goods,0,1,0,2,2,2,0xff0000);box(proxy,0,1,0,2,2,2,0x0000ff);
 bay.userData.canvasStorageLOD={goods,proxy,sphere:new Sphere(new Vector3(0,1,0),2),distance:22};
 const near=render(scene,90,2,100,100,1,100);
 assert(near.some(red)&&!near.some(blue),'near real storage detail');
 const far=render(scene,67,2,100,100,1,100);
 assert(far.some(blue)&&!far.some(red),'far storage silhouette without traversing detailed geometry');
 const cull=render(scene,67,2,100,67,2,90);
 assert(!cull.some(blue)&&!cull.some(red),'offscreen storage group culled as a unit');
 assert(!proxy.visible,'render optimization does not mutate persistent visibility');
}
console.log('PASS: interior exterior-paint occlusion / unchanged outside order, near detail, far silhouette, whole-bay frustum cull');

{
 const scene=new Scene();scene.background=new Color(0x83b5d4);scene.fog=new T.Fog(0x8db5d4,10,75);
 for(const z of [-60,-40,-20]){const t=box(scene,0,-.5,z,20,.2,20,0x879780);t.userData.terrain=true;}
 const fills=render(scene,0,3,0,0,0,-40);
 assert(fills.length>=2);assert.equal(new Set(fills.map(v=>v.join(','))).size,1,'terrain top colors must not flicker or turn blue per tile');
}
console.log('PASS: continuous fallback terrain has one stable top material across depth and tile boundaries');
