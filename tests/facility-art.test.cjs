const assert=require('node:assert/strict'),esbuild=require('esbuild');
const compiled=esbuild.buildSync({stdin:{contents:"export * from './park-detail'; export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const api={exports:{}};new Function('module','require',compiled)(api,require);
const {industrialFacade,machineTrim,T}=api.exports;
const cube=new T.BoxGeometry(1,1,1);
const box=(p,x,y,z,w,h,d,color)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;};
const colorAt=hit=>{
 const o=hit.object;
 if(o.isInstancedMesh){const c=new T.Color();o.getColorAt(hit.instanceId,c);return c.getHex();}
 if(o.material.vertexColors&&o.geometry.attributes.color){const c=o.geometry.attributes.color,i=hit.face.a;return new T.Color(c.getX(i),c.getY(i),c.getZ(i)).getHex();}
 return (o.userData.fallbackMaterial??o.material).color.getHex();
};
function cast(root,origin,direction){
 const r=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction));
 const hit=r.intersectObject(root,true).find(x=>x.object.visible);
 assert(hit,'Missing art at '+origin);return {color:colorAt(hit),point:hit.point};
}
const forms=['office','research','fleet','logistics','production','market','workshop'];
const samplesByMode=[];
for(const webgl of [true,false]){
 const signatures=[];
 for(const form of forms){
  const root=new T.Group(),b={x:17.3,z:-21.6,w:form==='market'||form==='workshop'?13:40,d:form==='market'||form==='workshop'?12:24,h:form==='office'?5.5:8.5};
  const f=industrialFacade(root,box,b,form,0x527781,webgl);
  root.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(root);
  assert(bounds.min.x>=b.x-b.w/2-1e-4&&bounds.max.x<=b.x+b.w/2+1e-4,form+' x outside original hull');
  assert(bounds.min.z>=b.z-b.d/2-.065&&bounds.max.z<=b.z+b.d/2+.065,form+' z outside original hull');
  assert(bounds.max.y<=b.h+1e-4,form+' roof extends above collision envelope');
  assert(bounds.max.y>=b.h-.002,form+' parapet misses top of collision envelope');
  const colors=new Set(),profile=[];
  for(let i=0;i<19;i++)for(let j=0;j<15;j++){
   // Roof's actual hit points; no relying on names or presentation metadata.
   const x=b.x-b.w/2+(i+.37)*b.w/19,z=b.z-b.d/2+(j+.31)*b.d/15;
   const hit=cast(root,[x,b.h+2,z],[0,-1,0]);
   assert(hit.point.y<=b.h+1e-5&&hit.point.y>=b.h-.19,form+' roof has a hole or an excessively high prop');
   colors.add(hit.color);profile.push(hit.color);
  }
  assert(colors.size>=4,form+' needs visible panel seams and functional roof detail');
  assert(f.userData.staticDetailSphere.radius>1);
  if(webgl)assert(f.children.length<=2,form+' needs to retain static batching');
  signatures.push(profile.join(','));
 }
 assert.equal(new Set(signatures).size,forms.length,'all flat roof forms should have a distinct visible appearance');
 // Flat-roof geometry must not be added to the two gable facilities,
 // whose pitched roof will be built on their original eave in the scene.
 for(const form of ['residential','farm']){
  const root=new T.Group(),b={x:0,z:0,w:14,d:12,h:4.2};
  const f=industrialFacade(root,box,b,form,0x8d876e,webgl);
  root.updateMatrixWorld(true);
  const h=cast(root,[0,6,0],[0,-1,0]).point.y;
  assert(Math.abs(h-b.h)<1e-5);assert.equal(f.userData.roofStyle,'pitched-eave');
 }
 const machineSignatures=[];
 for(const kind of ['glass','electronics','rubble','tires','hazardous','bio','wood','plastic','sorting','production']){
  for(const stage of (kind==='production'?[0,1,2,3]:[0,1])){
   const root=new T.Group(),m={x:2,z:-3,w:8,d:kind==='production'?2.1:4,h:4.28};
   const group=machineTrim(root,box,m,kind,stage,webgl);
   root.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(group);
   assert(bounds.max.x<=m.x+m.w/2+.001&&bounds.min.x>=m.x-m.w/2-.001);
   assert(bounds.max.z<=m.z+m.d/2+.065&&bounds.min.z>=m.z-m.d/2-.065);
   assert(bounds.max.y<=m.h&&bounds.min.y>=0);
   const profile=[];
   for(let i=0;i<15;i++)for(let j=0;j<7;j++){
    const x=m.x-.91+(i+.23)*1.82/15,y=.22+(j+.33)*.59/7;
    const hit=cast(root,[x,y,m.z+m.d/2+1],[0,0,-1]);
    assert(hit.point.z<=m.z+m.d/2+1e-5);
    profile.push(hit.color);
   }
   assert(new Set(profile).size>=2,kind+' stage '+stage+' has no visible differentiated service panel');
   if(webgl)assert(group.children.length<=2,kind+' excessive static draw calls');
   if(stage===0)machineSignatures.push(profile.join(','));
  }
 }
 assert.equal(new Set(machineSignatures).size,10,'machine processes should have distinct access-panel color/shape signatures');
 samplesByMode.push({signatures,machineSignatures});
 console.log('PASS '+(webgl?'WebGL':'Canvas')+': seven distinct raycast-visible flat roof appearances, original gable eaves, 22 process/stage service panels within original equipment hulls');
}
assert.deepEqual(samplesByMode[0],samplesByMode[1],'actual WebGL and Canvas mesh ray observations differ');
console.log('PASS real WebGL instancing and Canvas fallback retain identical sampled roof and machine finishes');
