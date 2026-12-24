global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild');const m={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * from './park-workshop-art';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(m,require);
const A=m.exports,T=A.T,rect=p=>({x:p.x-p.w/2,z:p.z-p.d/2,w:p.w,d:p.d});
const overlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)+1e-6&&Math.min(a.z+a.d,b.z+b.d)>Math.max(a.z,b.z)+1e-6;
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
assert.equal(A.PARK_REAR_PROPS.length,20);assert.equal(A.PARK_SERVICE_PROPS.length,68);assert.equal(new Set(A.PARK_REAR_PROPS.map(p=>p.kind)).size,4);
for(const webgl of [false,true]){
 const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},webgl);
 for(const p of A.PARK_REAR_PROPS){
  const q=rect(p),plot=A.PARK_PLOTS[p.plot-1];assert.notEqual(plot.status,'parking');assert(q.z>=plot.lot.z+.3&&q.z+q.d<=plot.lot.z+2.5);
  assert(!overlap(q,plot.building)&&!overlap(q,plot.apron)&&!overlap(q,plot.walk));
  assert(!A.PARK_ROADS.some(r=>overlap(q,r)));assert(!A.PARK_WORKSHOP_PROPS.some(r=>overlap(q,rect(r))));
  assert(Math.abs(p.x-(plot.building.x+plot.building.w*.21))>p.w/2+1.0,'rear wall access path obstructed');
  assert(A.parkBlocked(p.x,p.z,.05));
  assert(!A.parkBlocked(p.x,p.z+1.2,.245),'rear service path on building side blocked');
  const g=root.getObjectByName('Wartungsbereich · '+p.kind+' '+p.plot);assert(g&&g.userData.fixedWorldDetail&&g.userData.staticDetailSphere.radius>0);
  const face=g.getObjectByName('Feste Technikfront · '+p.kind);assert(face&&face.userData.display&&face.geometry.parameters.width===1&&face.geometry.parameters.height===1);assert(Math.abs(face.scale.x-(p.w-.26))<.001&&Math.abs(face.scale.y-(p.h-.30))<.001);
  const a=new T.Box3().setFromObject(g,true);assert(Math.abs(a.min.y)<.001&&Math.abs(a.max.y-p.h)<.001);assert(Math.abs(a.min.x-(p.x-p.w/2))<.001&&Math.abs(a.max.x-(p.x+p.w/2))<.001);assert(Math.abs(a.min.z-(p.z-p.d/2))<.001&&Math.abs(a.max.z-(p.z+p.d/2))<.001);
 }
}
console.log('PASS 20 grounded rear equipment units, 4 styles, exact physical envelopes, 20 clear rear passages, road and apron clearance in both paths');
