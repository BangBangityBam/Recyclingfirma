const assert=require('node:assert/strict'),esbuild=require('esbuild');
const m={exports:{}},source=esbuild.buildSync({stdin:{contents:"export * from './park-detail';export * from './empire-campus';export * from './simple-renderer';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
class Canvas{
 constructor(){this.polys=[];}fillRect(){}beginPath(){this.path=[];}moveTo(x,y){this.path.push([x,y]);}lineTo(x,y){this.path.push([x,y]);}closePath(){}fill(){this.polys.push({points:this.path.slice(),paint:this.fillStyle});}stroke(){}
}
global.CanvasRenderingContext2D=Canvas;global.document={createElement:()=>({width:0,height:0,ctx:new Canvas(),getContext(){return this.ctx;}})};
new Function('module','require',source)(m,require);const {industrialFacade,rearServiceParts,bayGuideMarks,SimpleRenderer,T}=m.exports;
const box=(parent,x,y,z,w,h,d,color)=>{const obj=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color}));obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj;};
const within=(p,verts)=>{let inside=false;for(let i=0,j=verts.length-1;i<verts.length;j=i++){const a=verts[i],b=verts[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;};
const dims={x:343,z:-440,w:40,d:24,h:8.5};
for(const form of ['fleet','logistics','production'])for(const rearServices of [false,true]){
 const scene=new T.Scene();scene.background=new T.Color(0xa4c8dc);
 industrialFacade(scene,box,dims,form,0x758d80,false,1,rearServices);
 const renderer=new SimpleRenderer();renderer.setSize(1000,700);
 const cam=new T.PerspectiveCamera(70,1000/700,.1,80);cam.position.set(dims.x,1.8,dims.z+30);cam.lookAt(dims.x,.0,dims.z+12);
 renderer.render(scene,cam);
 const at=(x,y,z)=>{const p=new T.Vector3(x,y,z).project(cam);const screen=[500+p.x*500,350-p.y*350];return renderer.domElement.ctx.polys.filter(q=>within(screen,q.points)).at(-1)?.paint;};
 const door=at(dims.x,1.18,dims.z+12),wall=at(dims.x+4.1,1.18,dims.z+12);
 for(const dx of [-10,10])assert.equal(at(dims.x+dx,1.18,dims.z+12),door,form+' structural pillar crosses outside shutter');
 assert(door&&wall&&door!==wall,form+' roll-up door must be painted in front of wall at downward camera pitch (door '+door+' wall '+wall+')');
}
let failed=0,total=0,occluded=0;
for(const form of ['office','production']){
 const base=new T.Scene(),art=new T.Scene(),h=form==='office'?5.5:8.5,d={x:0,z:0,w:40,d:24,h};
 industrialFacade(base,box,d,form,0x758d80,false,1,false);industrialFacade(art,box,d,form,0x758d80,false,1,true);const cuts=art.children.find(o=>o.userData.parkRearCuts).userData.parkRearCuts;base.traverse(o=>{if(o.userData.architectureSurface){o.userData.parkRearBand=true;o.userData.parkRearCuts=cuts;}});
 const r=new SimpleRenderer();r.setSize(1000,700);const cam=new T.PerspectiveCamera(70,1000/700,.1,100);
 const parts=rearServiceParts(40,24,h,1,form);
 for(const p of parts){assert(p.x-p.w/2>=-20&&p.x+p.w/2<=20&&p.y-p.h/2>=0&&p.y+p.h/2<=h&&p.z-p.d/2>=-12-.0001&&p.z+p.d/2<=-11.90,'rear service geometry leaves existing physical facade');}
 const points=parts.filter(p=>p.h>.8&&p.w>.1).map(p=>new T.Vector3(p.x,p.y,p.z-p.d/2-.001));
 for(const x of [-22,-12,0,12,22]){
  cam.position.set(x,2.4,-38);cam.lookAt(0,2.4,-12);cam.updateMatrixWorld(true);
  const probe=points.map(p=>{const q=p.clone().project(cam);return [500+q.x*500,350-q.y*350];}).filter(p=>p[0]>5&&p[0]<995&&p[1]>5&&p[1]<695);
  const paint=(scene)=>{r.domElement.ctx.polys=[];r.render(scene,cam);return probe.map(p=>r.domElement.ctx.polys.filter(q=>within(p,q.points)).at(-1)?.paint);};
  const old=paint(base),next=paint(art);for(let i=0;i<old.length;i++){total++;if(old[i]===next[i]){failed++;console.log('unchanged',form,x,i,points[i].toArray(),old[i]);}}
  // Opaque nearby equipment must still cover the wall when actually in
  // front of a fitting. No always-on-top decals or global painter pass.
  for(const i of [0,1,2,5]){
   const q=points[i];if(!q)continue;const to=cam.position.clone().sub(q).normalize().multiplyScalar(1.2).add(q);
   const fg=box(art,to.x,to.y,to.z,.50,.50,.50,0xf28c31),seen=paint(art)[i];art.remove(fg);
   const alone=new T.Scene();alone.add(fg);const own=paint(alone)[i];assert(own&&seen===own,'foreground equipment overpainted at rear service part '+form+' '+x+' '+i);occluded++;
  }

 }
}
console.log('REAR attachment screen samples unchanged:',failed,'of',total);
assert.equal(failed,0,'rear fixtures are visually overpainted in oblique Canvas views');assert.equal(occluded,40);console.log('PASS '+total+' rear attached visibility samples and '+occluded+' foreground occlusion probes');
const b={x:300,z:-310,w:16,d:16};
for(const service of [false,true]){
 const r=bayGuideMarks(b,0xdcc370,service);
 assert(r.length>20);for(const m of r){assert(m.x>=b.x-8&&m.x+m.w<=b.x+8&&m.z>=b.z-8&&m.z+m.d<=b.z+8);assert(!(m.z>b.z+7.6&&m.x<b.x+3.1&&m.x+m.w>b.x-3.1),'access throat blocked by stripe');}
 for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const a=r[i],b=r[j];assert(!(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>1e-6&&Math.min(a.z+a.d,b.z+b.d)-Math.max(a.z,b.z)>1e-6),'bay paint overlap');}
}
console.log('PASS: low shutter doors remain visible at pitched Canvas camera; separate fleet/logistics/production frontage, clear bay entrance and no duplicate paint areas');
