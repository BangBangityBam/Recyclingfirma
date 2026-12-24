const assert=require('node:assert/strict'),esbuild=require('esbuild');
const mod={exports:{}};const source=esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * from './park-plants';export * from './simple-renderer';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
class Recorder{constructor(){this.polys=[];}fillRect(){}beginPath(){this.path=[];}moveTo(x,y){this.path.push([x,y]);}lineTo(x,y){this.path.push([x,y]);}closePath(){}fill(){this.polys.push([this.fillStyle,this.path.slice()]);}stroke(){}save(){}restore(){}drawImage(){}clip(){}transform(){}translate(){}rotate(){}fillText(){}}
global.CanvasRenderingContext2D=Recorder;global.document={createElement:()=>({width:0,height:0,ctx:new Recorder(),getContext(){return new Proxy(this.ctx,{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>{o[k]=v;return true;}});}})};
new Function('module','require',source)(mod,require);const A=mod.exports,T=A.T;
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},false);
const m=A.PARK_PLANTS.electronics.machines[0],g=root.getObjectByName(A.PLANTS.electronics.name+' · '+A.PLANTS.electronics.first);assert(g);
const scene=new T.Scene();scene.add(g);scene.updateMatrixWorld(true);const guards=[-1,1].map(side=>g.children.find(o=>o.isMesh&&Math.abs(o.position.y-1.32)<.001&&Math.abs(o.position.z-m.z-side*1.92)<.001&&Math.abs(o.scale.x-8)<.001));assert(guards.every(Boolean));
const rollers=g.children.filter(o=>o.name==='Stahlrolle · Förderband');assert.equal(rollers.length,10);const deck=g.children.find(o=>o.userData.conveyorDeckCuts);assert(deck);
const renderer=new A.SimpleRenderer();renderer.setSize(960,600);const ctx=renderer.domElement.ctx;
function inside(p,vs){let yes=false;for(let i=0,j=vs.length-1;i<vs.length;j=i++){const a=vs[i],b=vs[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
let tested=0,failed=0;
for(const side of [-1,1])for(const [dx,y,dz0] of [[5,2.7,6],[-5,2.7,6],[3,1.6,6],[-2.5,1.8,5],[0,2.4,5],[7,2.2,7]]){const dz=side*dz0,guard=guards[side===1?1:0];
 const cam=new T.PerspectiveCamera(65,960/600,.03,80);cam.position.set(m.x+dx,y,m.z+dz);cam.lookAt(m.x,1.45,m.z);cam.updateMatrixWorld(true);scene.updateMatrixWorld(true);
 const probes=[];for(let ix=-38;ix<=38;ix++)for(let iy=0;iy<15;iy++){const q=new T.Vector3(m.x+ix*.10,1.12+iy*.026,m.z+side*1.99);
  const hit=new T.Raycaster(cam.position,q.clone().sub(cam.position).normalize()).intersectObject(g,true)[0];if(hit?.object!==guard||hit.point.distanceTo(q)>.019)continue;const p=q.clone().project(cam),screen=[480+p.x*480,300-p.y*300];if(screen[0]>3&&screen[0]<957&&screen[1]>3&&screen[1]<597)probes.push([...screen,q.x-m.x,q.y]);}
 const render=()=>{ctx.polys=[];renderer.render(scene,cam);return probes.map(p=>ctx.polys.filter(([,vs])=>inside(p,vs)).at(-1)?.[0]);};
 const full=render();rollers.forEach(o=>o.visible=false);const hidden=render();rollers.forEach(o=>o.visible=true);
 for(let i=0;i<full.length;i++)if(full[i]!==hidden[i]){failed++;console.log('overpaint',dx,y,dz,probes[i],full[i],hidden[i]);}tested+=probes.length;
}
console.log('Plant conveyor rail: '+failed+' incorrect roller overpaints out of '+tested+' actual two-sided rail-face ray probes');assert(tested>100);assert.equal(failed,0);
// Above the machine, genuine unobstructed roller surfaces must remain
// visible, rather than sorting the whole side guard always on top.
let topCount=0,topFailed=0,legacyTopFailed=0,extraFaces=0,legacyFaces=0;
for(const [dx,y,dz] of [[0,5.5,4],[5,5.5,5],[-5,5.5,-5]]){
 const cam=new T.PerspectiveCamera(65,960/600,.03,80);cam.position.set(m.x+dx,y,m.z+dz);cam.lookAt(m.x,1.45,m.z);cam.updateMatrixWorld(true);scene.updateMatrixWorld(true);
 const probes=[];for(const r of rollers)for(const z of [-1.45,-.75,0,.75,1.45])for(const x of [-.055,0,.055]){
  const q=new T.Vector3(r.position.x+x,r.position.y+.135,m.z+z),hit=new T.Raycaster(cam.position,q.clone().sub(cam.position).normalize()).intersectObject(g,true)[0];if(hit?.object!==r||hit.point.distanceTo(q)>.06)continue;const p=hit.point.clone().project(cam);probes.push([480+p.x*480,300-p.y*300]);}
 const render=()=>{ctx.polys=[];renderer.render(scene,cam);return probes.map(p=>ctx.polys.filter(([,vs])=>inside(p,vs)).at(-1)?.[0]);};
 const full=render(),newFaces=ctx.polys.length;rollers.forEach(o=>o.visible=false);const hidden=render();rollers.forEach(o=>o.visible=true);
 topFailed+=full.filter((v,i)=>v===hidden[i]).length;topCount+=probes.length;
 const old=guards.map(o=>[o.userData.conveyorRailCuts,o.userData.architectureSurface]),oldDeck=deck.userData.conveyorDeckCuts,oldRollers=rollers.map(o=>o.userData.conveyorRollerCuts);
 guards.forEach(o=>{delete o.userData.conveyorRailCuts;delete o.userData.architectureSurface;});delete deck.userData.conveyorDeckCuts;rollers.forEach(o=>{delete o.userData.architectureSurface;delete o.userData.scaledRollerNormals;delete o.userData.conveyorRollerCuts;});
 const legacy=render();extraFaces+=newFaces-ctx.polys.length;legacyFaces+=ctx.polys.length;rollers.forEach(o=>o.visible=false);const legacyHidden=render();rollers.forEach((o,i)=>{o.visible=true;o.userData.architectureSurface=true;o.userData.scaledRollerNormals=true;o.userData.conveyorRollerCuts=oldRollers[i];});deck.userData.conveyorDeckCuts=oldDeck;guards.forEach((o,i)=>{o.userData.conveyorRailCuts=old[i][0];o.userData.architectureSurface=old[i][1];});
 legacyTopFailed+=legacy.filter((v,i)=>v===legacyHidden[i]).length;
}
assert(topCount>40);assert.equal(topFailed,0);assert(legacyTopFailed>0);console.log('PASS '+topCount+' upper-surface probes: all real visible roller facets retained ('+topFailed+' hidden vs '+legacyTopFailed+' legacy hidden); '+extraFaces+' additional ordered Canvas faces across 3 close-up views (legacy '+legacyFaces+')');assert(extraFaces<1500);

// Same rail/roller profile is used by all twelve actual recycling stages,
// but their different guarded attachments can occlude the rail. Audit each.
let all=0,allFailed=0;
for(const kind of A.plantMaterials)for(const index of [0,1]){
 const d=A.PARK_PLANTS[kind].machines[index];if(kind==='electronics'&&index===0)continue;
 const model=root.getObjectByName(A.PLANTS[kind].name+' · '+(index?A.PLANTS[kind].second:A.PLANTS[kind].first));assert(model);
 const s=new T.Scene();s.add(model);s.updateMatrixWorld(true);
 const rs=model.children.filter(o=>o.name==='Stahlrolle · Förderband');assert.equal(rs.length,10);
 for(const side of [-1,1]){
  const rail=model.children.find(o=>o.name==='Förderband · Seitenführung'&&Math.abs(o.position.z-d.z-side*1.92)<.001);assert(rail);
  const cam=new T.PerspectiveCamera(65,960/600,.03,80);cam.position.set(d.x+side*4,2.1,d.z+side*6);cam.lookAt(d.x,1.45,d.z);cam.updateMatrixWorld(true);const ps=[];
  for(let ix=-18;ix<=18;ix++)for(let iy=0;iy<8;iy++){
   const q=new T.Vector3(d.x+ix*.20,1.12+iy*.052,d.z+side*1.99),hit=new T.Raycaster(cam.position,q.clone().sub(cam.position).normalize()).intersectObject(model,true)[0];if(hit?.object!==rail||hit.point.distanceTo(q)>.019)continue;const p=q.clone().project(cam);if(Math.abs(p.x)<.99&&Math.abs(p.y)<.99)ps.push([480+p.x*480,300-p.y*300]);
  }
  const paint=()=>{ctx.polys=[];renderer.render(s,cam);return ps.map(p=>ctx.polys.filter(([,vs])=>inside(p,vs)).at(-1)?.[0]);};
  const a=paint();rs.forEach(o=>o.visible=false);const b=paint();rs.forEach(o=>o.visible=true);all+=ps.length;const bad=a.filter((v,i)=>v!==b[i]).length;if(bad)console.log(kind,index,side,bad);allFailed+=bad;
 }
}
assert(all>1000);assert.equal(allFailed,0);console.log('PASS '+all+' additional two-sided rail-face probes across the other 11 actual plant machines');
let upperAll=0,upperBad=0;
const temp=new T.Group();A.buildEmpireCampus(temp,box,(x,y,z,w,h,d,c)=>({mesh:box(temp,x,y,z,w,h,d,c)}),()=>{},false);
for(const kind of A.plantMaterials)for(const index of [0,1]){
 const d=A.PARK_PLANTS[kind].machines[index];if(kind==='electronics'&&index===0)continue;
 // Models were detached by the previous audit; retrieve from an independent actual build.
 const model=temp.getObjectByName(A.PLANTS[kind].name+' · '+(index?A.PLANTS[kind].second:A.PLANTS[kind].first));const s=new T.Scene();s.add(model);s.updateMatrixWorld(true);
 const rs=model.children.filter(o=>o.name==='Stahlrolle · Förderband');
 for(const sign of [-1,1]){
  const cam=new T.PerspectiveCamera(65,960/600,.03,80);cam.position.set(d.x+sign*5,5.5,d.z+sign*5);cam.lookAt(d.x,1.45,d.z);cam.updateMatrixWorld(true);const ps=[];
  for(const r of rs)for(const z of [-1.45,-.75,0,.75,1.45]){const q=new T.Vector3(r.position.x,r.position.y+.135,d.z+z),hit=new T.Raycaster(cam.position,q.clone().sub(cam.position).normalize()).intersectObject(model,true)[0];if(hit?.object!==r||hit.point.distanceTo(q)>.06)continue;const p=hit.point.clone().project(cam);if(Math.abs(p.x)<.99&&Math.abs(p.y)<.99)ps.push([480+p.x*480,300-p.y*300]);}
  const paint=()=>{ctx.polys=[];renderer.render(s,cam);return ps.map(p=>ctx.polys.filter(([,v])=>inside(p,v)).at(-1)?.[0]);};
  const a=paint();rs.forEach(r=>r.visible=false);const b=paint();rs.forEach(r=>r.visible=true);const bad=a.filter((v,i)=>v===b[i]).length;upperAll+=ps.length;upperBad+=bad;if(bad)console.log(kind,index,sign,bad);
 }
}
assert(upperAll>200);assert.equal(upperBad,0);console.log('PASS '+upperAll+' additional ray-visible upper roller facets across the other eleven active plant layouts');
