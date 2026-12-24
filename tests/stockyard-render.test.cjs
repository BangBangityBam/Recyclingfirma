// Render actual A4 geometry with the game's Canvas painter. Hiding only
// the stockpile must not alter pixels on the visually nearer outer wall.
const assert=require('node:assert/strict'),esbuild=require('esbuild');
const code=esbuild.buildSync({stdin:{contents:"export * from './campus-art';export * from './campus';export * from './simple-renderer';export * as T from 'three';export {World} from 'cannon-es';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const m={exports:{}};
class Recorder{
 constructor(){this.shapes=[];this.path=[];}reset(){this.shapes=[];}fillRect(){}beginPath(){this.path=[];}
 moveTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));this.path.push([x,y]);}
 lineTo(x,y){this.path.push([x,y]);}closePath(){}fill(){this.shapes.push([this.fillStyle,this.path]);}
 stroke(){}save(){}restore(){}drawImage(){}clip(){}transform(){}translate(){}rotate(){}fillText(){}
}
global.CanvasRenderingContext2D=Recorder;
global.document={createElement:()=>({width:0,height:0,ctx:new Recorder(),getContext(){return this.ctx;}})};
new Function('module','require',code)(m,require);
const {T,World,buildCampus,districts,SimpleRenderer}=m.exports;
const scene=new T.Scene();scene.background=new T.Color(0x9aacb4);
const groups=[new T.Group(),new T.Group(),new T.Group()];scene.add(...groups);buildCampus(groups,new World(),false);
const pile=groups[0].getObjectByName('A4 · Schrottlager · Mischschrott');assert(pile);
const a=districts[0].islands[3],X=a.x+7,Z=a.z+5;
const r=new SimpleRenderer();r.setSize(960,600);const ctx=r.domElement.ctx;
function inside(p,verts){let yes=false;for(let i=0,j=verts.length-1;i<verts.length;j=i++){const a=verts[i],b=verts[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
function color(p){return ctx.shapes.filter(([,q])=>inside(p,q)).at(-1)?.[0];}
let count=0,changed=[];
for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1]])for(const y of [1.66,5.8]){
 const cam=new T.PerspectiveCamera(52,960/600,.025,100);cam.position.set(X+dx*12,y,Z+dz*12);cam.lookAt(X,3.1,Z);cam.updateMatrixWorld(true);
 const points=[];
 for(const sx of dx?[Math.sign(dx)]:[])for(const u of [-3.5,-2.5,2.5,3.5])for(const wallY of [2.22,2.37,2.49]){
  const p=new T.Vector3(X+sx*7.0001,wallY,Z+u).project(cam);points.push([(p.x+1)*480,(1-p.y)*300]);
 }
 for(const sz of dz?[Math.sign(dz)]:[])for(const u of [-5.4,-4.4,4.4,5.4])for(const wallY of [2.22,2.37,2.49]){
  const p=new T.Vector3(X+u,wallY,Z+sz*5.0001).project(cam);points.push([(p.x+1)*480,(1-p.y)*300]);
 }
 pile.visible=false;ctx.reset();r.render(scene,cam);const baseline=points.map(color);
 pile.visible=true;ctx.reset();r.render(scene,cam);const actual=points.map(color);
 for(let i=0;i<points.length;i++)if(baseline[i]&&points[i][0]>=0&&points[i][0]<960&&points[i][1]>=0&&points[i][1]<600){
  count++;if(baseline[i]!==actual[i])changed.push({camera:[dx,dz,y],point:points[i],base:baseline[i],actual:actual[i]});
 }
}
assert(count>=100,'insufficient visible outer wall samples');
assert.equal(changed.length,0,JSON.stringify(changed.slice(0,10)));
console.log('PASS '+count+' actual outer wall samples unchanged by stockpile across 12 views');
