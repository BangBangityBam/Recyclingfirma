global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild');const m={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * from './park-workshop-art';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(m,require);
const A=m.exports,T=A.T,rect=p=>({x:p.x-p.w/2,z:p.z-p.d/2,w:p.w,d:p.d});
const overlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)+1e-6&&Math.min(a.z+a.d,b.z+b.d)>Math.max(a.z,b.z)+1e-6;
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
assert.equal(A.PARK_LEFT_PROPS.length,6);assert.equal(new Set(A.PARK_LEFT_PROPS.map(o=>o.kind)).size,6);
for(const webgl of [false,true]){
 const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},webgl);
 for(const p of A.PARK_LEFT_PROPS){const q=rect(p),plot=A.PARK_PLOTS[p.plot-1];
  assert(q.x>plot.walk.x+plot.walk.w+.6&&q.x+q.w<plot.building.x-.8);assert(!overlap(q,plot.building)&&!overlap(q,plot.apron)&&!overlap(q,plot.walk));assert(!A.PARK_ROADS.some(r=>overlap(q,r)));assert(![...A.PARK_REAR_PROPS,...A.PARK_WORKSHOP_PROPS].some(r=>overlap(q,rect(r))));
  assert(A.parkBlocked(p.x,p.z,.05));for(const side of [-1,1])assert(!A.parkBlocked(p.x,p.z+side*(p.d/2+.8),.245));
  const g=root.getObjectByName('Seitenhof · '+p.kind+' '+p.plot);assert(g&&g.userData.fixedWorldDetail&&g.userData.staticDetailSphere.radius>0);const panel=g.getObjectByName('Seitenhof · feste Front '+p.kind);assert(panel&&panel.userData.display&&panel.material.map&&panel.geometry.parameters.width===1);assert(panel.position.z<p.d/2&&panel.position.z>p.d/2-.06);const a=new T.Box3().setFromObject(g,true);
  assert(Math.abs(a.min.y)<.001&&Math.abs(a.max.y-p.h)<.001);assert(Math.abs(a.min.x-(p.x-p.w/2))<.001&&Math.abs(a.max.x-(p.x+p.w/2))<.001);assert(Math.abs(a.min.z-(p.z-p.d/2))<.001&&Math.abs(a.max.z-(p.z+p.d/2))<.001);
 }
}
console.log('PASS 6 individually detailed left-service equipment units, grounded exact envelopes, pedestrian/lane/loading clearance in both renderers');
