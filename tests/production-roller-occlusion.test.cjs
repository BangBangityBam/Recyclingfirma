const assert=require('node:assert/strict'),esbuild=require('esbuild');
const mod={exports:{}};const source=esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * from './park-plants';export * from './simple-renderer';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
class Recorder{constructor(){this.polys=[];}fillRect(){}beginPath(){this.path=[];}moveTo(x,y){this.path.push([x,y]);}lineTo(x,y){this.path.push([x,y]);}closePath(){}fill(){this.polys.push([this.fillStyle,this.path.slice()]);}stroke(){}save(){}restore(){}drawImage(){}clip(){}transform(){}translate(){}rotate(){}fillText(){}}
global.CanvasRenderingContext2D=Recorder;global.document={createElement:()=>({width:0,height:0,ctx:new Recorder(),getContext(){return new Proxy(this.ctx,{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>{o[k]=v;return true;}});}})};
new Function('module','require',source)(mod,require);const A=mod.exports,T=A.T;
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},false);
const renderer=new A.SimpleRenderer();renderer.setSize(960,600);const ctx=renderer.domElement.ctx;
function inside(p,vs){let yes=false;for(let i=0,j=vs.length-1;i<vs.length;j=i++){const a=vs[i],b=vs[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
const models=[...A.PARK_MACHINES.map(m=>({m,name:'Fertigungslinie '+m.recipe,railY:1.12,h:.32,railD:.11})),{m:A.PARK_SORT_MACHINE,name:'Sortierzentrum · Materialband',railY:1.12,h:.32,railD:.11},...A.PARK_WOOD_MACHINES.map(m=>({m,name:m.index?'Holz · Plattenpresse':'Sperrgut · Demontagelinie',railY:1.12,h:.30,railD:.12}))];
let tested=0,failed=0,upper=0,upperFailed=0,legacyFailed=0,legacyUpper=0,extraMax=0;
const fields=['conveyorRailCuts','conveyorDeckCuts','conveyorRollerCuts','scaledRollerNormals','architectureSurface','conveyorGuard','conveyorUprightCuts'];
function previous(g,render){const saved=[];g.traverse(o=>{if(!o.userData.conveyorGuard&&!o.userData.conveyorDeckCuts&&!o.userData.conveyorRollerCuts&&!o.userData.conveyorUprightCuts)return;for(const k of fields)if(k in o.userData){saved.push([o,k,o.userData[k]]);delete o.userData[k];}});const result=render();for(const [o,k,v] of saved)o.userData[k]=v;return result;}
for(const {m,name,railY,h,railD} of models){
 const g=root.getObjectByName(name);assert(g,name);const scene=new T.Scene();scene.add(g);scene.updateMatrixWorld(true);
 const rs=g.children.filter(o=>o.name==='Stahlrolle · Förderband');assert.equal(rs.length,12);
 let n=0,bad=0,up=0,ub=0;
 for(const side of [-1,1])for(const [dx,y,dz0] of [[5,2.7,6],[-3,1.8,5],[0,2.3,5],[7.5,1.65,3.5],[-7.5,1.65,3.5]]){
  const rail=g.children.find(o=>o.isMesh&&Math.abs(o.position.y-railY)<.001&&Math.abs(o.position.z-m.z-side*m.d/2)<.001&&Math.abs(o.scale.x-m.w)<.15&&Math.abs(o.scale.z-railD)<.001);assert(rail,name);
  const cam=new T.PerspectiveCamera(65,960/600,.03,80);cam.position.set(m.x+dx,y,m.z+side*dz0);cam.lookAt(m.x,1.35,m.z);cam.updateMatrixWorld(true);const probes=[];
  for(let ix=-37;ix<=37;ix++)for(let iy=1;iy<10;iy++){
   const q=new T.Vector3(m.x+ix*.10,railY-h/2+iy*h/10,m.z+side*(m.d/2+railD/2));const hit=new T.Raycaster(cam.position,q.clone().sub(cam.position).normalize()).intersectObject(g,true)[0];
   if(hit?.object!==rail||hit.point.distanceTo(q)>.019)continue;const p=q.clone().project(cam);if(Math.abs(p.x)<.99&&Math.abs(p.y)<.99)probes.push([480+p.x*480,300-p.y*300]);
  }
  const paint=()=>{ctx.polys=[];renderer.render(scene,cam);return probes.map(p=>ctx.polys.filter(([,vs])=>inside(p,vs)).at(-1)?.[0]);};
  const a=paint();rs.forEach(o=>o.visible=false);const b=paint();rs.forEach(o=>o.visible=true);n+=a.length;bad+=a.filter((v,i)=>v!==b[i]).length;const old=previous(g,paint);rs.forEach(o=>o.visible=false);const oldHidden=previous(g,paint);rs.forEach(o=>o.visible=true);legacyFailed+=old.filter((v,i)=>v!==oldHidden[i]).length;
 }
 for(const [dx,y,dz] of [[0,5.5,4],[5,5.5,5],[-5,5.5,-5],[2.5,3.3,3.5],[-2.5,3.3,-3.5],[7,4,1.8],[-7,4,-1.8]]){
  const cam=new T.PerspectiveCamera(65,960/600,.03,80);cam.position.set(m.x+dx,y,m.z+dz);cam.lookAt(m.x,1.35,m.z);cam.updateMatrixWorld(true);const probes=[];
  for(const r of rs)for(const z of [-.65,-.32,0,.32,.65])for(const x of [-.04,0,.04]){
   const q=new T.Vector3(r.position.x+x,r.position.y+r.scale.x*.48,m.z+z*(m.d-.24)),hit=new T.Raycaster(cam.position,q.clone().sub(cam.position).normalize()).intersectObject(g,true)[0];if(hit?.object!==r||hit.point.distanceTo(q)>.07)continue;const p=hit.point.clone().project(cam);if(Math.abs(p.x)<.99&&Math.abs(p.y)<.99)probes.push([480+p.x*480,300-p.y*300]);
  }
  const paint=()=>{ctx.polys=[];renderer.render(scene,cam);return probes.map(p=>ctx.polys.filter(([,vs])=>inside(p,vs)).at(-1)?.[0]);};
  const a=paint(),currentFaces=ctx.polys.length;rs.forEach(o=>o.visible=false);const b=paint();rs.forEach(o=>o.visible=true);up+=a.length;ub+=a.filter((v,i)=>v===b[i]).length;const old=previous(g,paint),oldFaces=ctx.polys.length;rs.forEach(o=>o.visible=false);const oldHidden=previous(g,paint);rs.forEach(o=>o.visible=true);legacyUpper+=old.filter((v,i)=>v===oldHidden[i]).length;extraMax=Math.max(extraMax,currentFaces-oldFaces);
 }
 console.log(name,': rail overpaint',bad,'/',n,'upper hidden',ub,'/',up);tested+=n;failed+=bad;upper+=up;upperFailed+=ub;
}
console.log('PASS total rail',failed,'/',tested,'(legacy',legacyFailed,') upper',upperFailed,'/',upper,'(legacy',legacyUpper,'); max extra Canvas faces',extraMax);assert(tested>5000&&upper>300);assert.equal(failed,0);assert.equal(upperFailed,0);assert(legacyFailed>100&&legacyUpper>20&&extraMax<1000);
