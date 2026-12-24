const assert=require('node:assert/strict'),esbuild=require('esbuild'),crypto=require('crypto');
class Recorder{
 constructor(){this.shapes=[];this.path=[];}
 reset(){this.shapes=[];}
 fillRect(){}beginPath(){this.path=[];}moveTo(x,y){this.path.push([Math.round(x*100),Math.round(y*100)]);}lineTo(x,y){this.moveTo(x,y);}closePath(){}fill(){this.shapes.push([this.fillStyle,this.path]);}stroke(){}save(){}restore(){}drawImage(im,...args){this.shapes.push(['image',im.width,im.height,args]);}clip(){}transform(...a){this.shapes.push(['matrix',a.map(x=>Math.round(x*1e4))]);}translate(){}rotate(){}fillText(){}
}
global.CanvasRenderingContext2D=Recorder;global.document={createElement:()=>({width:0,height:0,ctx:new Recorder(),getContext(){return new Proxy(this.ctx,{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>{o[k]=v;return true;}});}})};
const m={exports:{}};new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * from './park-plants';export * from './park-detail';export * from './simple-renderer';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(m,require);
const A=m.exports,T=A.T,scene=new T.Scene(),root=new T.Group();scene.add(root);
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},false);
const groups=[];root.traverse(o=>{if(o.userData.fixedInventoryDetail)groups.push(o);});assert.equal(groups.length,174);
A.parkWoodMotion(12,-1,12,-1,12);A.parkStockMotion(Array(7).fill(12));for(const k of A.plantMaterials){const c=A.PLANTS[k];A.parkPlantMotion[k](c.queueCapacity,-1,c.rawCapacity,-1,c.productCapacity,c.residueCapacity,c.metalCapacity,0,false);}
A.freezeFixedParkDetails(root);
const tracked=new Set(),checks=new Map();
for(const g of groups){assert(g.visible);assert.equal(g.userData.staticDetailDistance,Infinity);const sphere=g.userData.staticDetailSphere.clone().applyMatrix4(g.matrixWorld);const b=new T.Box3().setFromObject(g,true);for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])assert(sphere.distanceToPoint(new T.Vector3(x,y,z))<.001);g.traverse(o=>{if(!o.isMesh)return;assert(!o.matrixAutoUpdate&&!o.matrixWorldAutoUpdate);tracked.add(o);checks.set(o,o.matrixWorld.clone());});}
const renderer=new A.SimpleRenderer();renderer.setSize(900,540);const camera=new T.PerspectiveCamera(65,900/540,.1,150);
let reads=0;const original=T.Frustum.prototype.intersectsObject;T.Frustum.prototype.intersectsObject=function(o){if(tracked.has(o))reads++;return original.call(this,o);};
const sceneViews=[A.PARK_PLOTS[0].entry,A.PARK_PLOTS[6].entry,A.PARK_PLOTS[10].entry,A.PARK_PLOTS[13].entry,A.PARK_PLOTS[17].entry,A.PARK_PLOTS[19].entry];
let prev=0,next=0;
try{for(const p of sceneViews){camera.position.set(p.x+5,2.2,p.z+14);camera.lookAt(p.x,1.1,p.z);camera.updateMatrixWorld(true);
 const spheres=groups.map(g=>g.userData.staticDetailSphere);groups.forEach(g=>delete g.userData.staticDetailSphere);
 renderer.domElement.ctx.reset();reads=0;renderer.render(scene,camera);const normal=reads;const h=crypto.createHash('sha256').update(JSON.stringify(renderer.domElement.ctx.shapes)).digest('hex');
 groups.forEach((g,i)=>g.userData.staticDetailSphere=spheres[i]);renderer.domElement.ctx.reset();reads=0;renderer.render(scene,camera);const opt=reads;const k=crypto.createHash('sha256').update(JSON.stringify(renderer.domElement.ctx.shapes)).digest('hex');
 assert.equal(k,h,'frustum grouping changed visible paint');assert(opt<=normal);prev+=normal;next+=opt;
}}finally{T.Frustum.prototype.intersectsObject=original;}
assert(next<prev*.40,JSON.stringify({prev,next}));for(const [o,mat] of checks)assert(o.matrixWorld.equals(mat));
// Actual stock callbacks must still hide/show pallets after their fixed transforms freeze.
A.parkWoodMotion(0,-1,0,-1,0);A.parkStockMotion(Array(7).fill(0));for(const k of A.plantMaterials)A.parkPlantMotion[k](0,-1,0,-1,0,0,0,0,false);
assert.equal(groups.filter(g=>g.visible).length,18);
A.parkStockMotion(Array(7).fill(12));assert.equal(groups.filter(g=>g.visible).length,60);
console.log('PASS '+groups.length+' fixed stock/terminal groups, '+tracked.size+' fixed child meshes, '+prev+' -> '+next+' real per-mesh frustum calls across six pixel-equivalent renderer command traces; stock state still changes');
