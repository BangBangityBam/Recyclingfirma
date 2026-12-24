const assert=require('node:assert/strict'),esbuild=require('esbuild');
const m={exports:{}},source=esbuild.buildSync({stdin:{contents:"export * from './park-detail';export * from './empire-campus';export * from './simple-renderer';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
class Canvas{
 constructor(){this.polys=[];}fillRect(){}beginPath(){this.path=[];}moveTo(x,y){this.path.push([x,y]);}lineTo(x,y){this.path.push([x,y]);}closePath(){}fill(){this.polys.push({points:this.path.slice(),paint:this.fillStyle});}stroke(){}
}
global.CanvasRenderingContext2D=Canvas;global.document={createElement:()=>({width:0,height:0,ctx:new Canvas(),getContext(){return this.ctx;}})};
new Function('module','require',source)(m,require);const {industrialFacade,bayGuideMarks,SimpleRenderer,T}=m.exports;
const box=(parent,x,y,z,w,h,d,color)=>{const obj=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color}));obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj;};
const within=(p,verts)=>{let inside=false;for(let i=0,j=verts.length-1;i<verts.length;j=i++){const a=verts[i],b=verts[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;};
const dims={x:343,z:-440,w:40,d:24,h:8.5};
for(const form of ['fleet','logistics','production']){
 const scene=new T.Scene();scene.background=new T.Color(0xa4c8dc);
 industrialFacade(scene,box,dims,form,0x758d80,false);
 const renderer=new SimpleRenderer();renderer.setSize(1000,700);
 const cam=new T.PerspectiveCamera(70,1000/700,.1,80);cam.position.set(dims.x,1.8,dims.z+30);cam.lookAt(dims.x,.0,dims.z+12);
 renderer.render(scene,cam);
 const at=(x,y,z)=>{const p=new T.Vector3(x,y,z).project(cam);const screen=[500+p.x*500,350-p.y*350];return renderer.domElement.ctx.polys.filter(q=>within(screen,q.points)).at(-1)?.paint;};
 const door=at(dims.x,1.18,dims.z+12),wall=at(dims.x+4.1,1.18,dims.z+12);
 for(const dx of [-10,10])assert.equal(at(dims.x+dx,1.18,dims.z+12),door,form+' structural pillar crosses outside shutter');
 assert(door&&wall&&door!==wall,form+' roll-up door must be painted in front of wall at downward camera pitch (door '+door+' wall '+wall+')');
}
const b={x:300,z:-310,w:16,d:16};
for(const service of [false,true]){
 const r=bayGuideMarks(b,0xdcc370,service);
 assert(r.length>20);for(const m of r){assert(m.x>=b.x-8&&m.x+m.w<=b.x+8&&m.z>=b.z-8&&m.z+m.d<=b.z+8);assert(!(m.z>b.z+7.6&&m.x<b.x+3.1&&m.x+m.w>b.x-3.1),'access throat blocked by stripe');}
 for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],b=r[j];assert(!(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1e-6&&Math.min(a.z+a.d,b.z+b.d)-Math.max(a.z,b.z)>1e-6),'bay paint overlap');}
}
console.log('PASS: low shutter doors remain visible at pitched Canvas camera; separate fleet/logistics/production frontage, clear bay entrance and no duplicate paint areas');
