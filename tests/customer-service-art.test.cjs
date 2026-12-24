global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild');const mod={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './customer-world';export * from './customer-service-art';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod,require);
const A=mod.exports,T=A.T,box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;},rect=p=>({x:p.x-p.w/2,z:p.z-p.d/2,w:p.w,d:p.d});
const overlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)>Math.max(a.x,b.x)+1e-6&&Math.min(a.z+a.d,b.z+b.d)>Math.max(a.z,b.z)+1e-6;
assert.equal(A.CUSTOMER_DECOR.length,8);assert.equal(new Set(A.CUSTOMER_DECOR.map(p=>p.kind)).size,8);
for(const webgl of [true,false]){
 const root=new T.Group();A.buildCustomerWorld(root,box,undefined,webgl);
 for(const p of A.CUSTOMER_DECOR){const s=A.CUSTOMER_SITES.find(s=>s.id===p.kind),q=rect(p),g=root.getObjectByName('Kundenhof · Ausstattung '+p.kind);assert(g&&g.userData.fixedWorldDetail&&g.userData.staticDetailSphere.radius>0);
  assert(q.x>=s.lot.x&&q.x+q.w<=s.lot.x+s.lot.w&&q.z>=s.lot.z&&q.z+q.d<=s.lot.z+s.lot.d);assert(!s.buildings.some(b=>overlap(q,rect(b))));assert(!s.access||!overlap(q,s.access));assert(!overlap(q,{x:s.x-6,z:s.z-6,w:12,d:12}));assert(Math.abs(p.z-s.roadZ)>p.d/2+6+.25);
  assert.equal(A.outsideSpace(p.x,p.z,.12),false);assert(A.outsideSpace(s.x,s.z,2));assert(A.outsideSpace(p.x,p.z+(p.z>s.z?-1:1)*(p.d/2+.6),.245));
  const a=new T.Box3().setFromObject(g,true);assert(Math.abs(a.min.y)<.001&&Math.abs(a.max.y-p.h)<.002,JSON.stringify({kind:p.kind,min:a.min.toArray(),max:a.max.toArray(),p}));assert(a.min.x>=p.x-p.w/2-.001&&a.max.x<=p.x+p.w/2+.001&&a.min.z>=p.z-p.d/2-.001&&a.max.z<=p.z+p.d/2+.001,JSON.stringify({kind:p.kind,p,min:a.min.toArray(),max:a.max.toArray()}));
 }
}
console.log('PASS eight distinct actual customer props in both renderers, clear building, rear access and drivable collection bay; exact grounded collision envelopes');
