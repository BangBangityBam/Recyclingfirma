const assert=require('node:assert/strict'),esbuild=require('esbuild'),T=require('three');
const bundled=esbuild.buildSync({entryPoints:['src/road-fleet.ts'],bundle:true,format:'cjs',platform:'node',external:['three'],write:false}).outputFiles[0].text;
const m={exports:{}};new Function('module','exports','require','atob',bundled)(m,m.exports,require,atob);
const {RoadFleet,ROAD_VEHICLES}=m.exports;
const f=new RoadFleet(new T.Scene(),{x:0,z:0,yaw:0}),allowed=()=>true;
let details=0,triangles=0;
for(const [type,s] of Object.entries(ROAD_VEHICLES)){
 assert(f.select(type,allowed,{x:0,z:0,yaw:0}));
 f.model.updateMatrixWorld(true);
 const original=f.serialize(),b=new T.Box3().setFromObject(f.model,true),meshes=[],batches=[],parts=[];
 f.model.traverse(o=>{if(o instanceof T.Mesh){meshes.push(o);if(o.userData.fleetParts){batches.push(o);parts.push(...o.userData.fleetParts);}}});
 assert(b.min.x>=-s.width/2-.03&&b.max.x<=s.width/2+.03,[type,'width',b.min.x,b.max.x]);
 assert(b.min.z>=-s.depth/2-.03&&b.max.z<=s.depth/2+.03,[type,'depth',b.min.z,b.max.z]);
 assert(b.min.y>=-.001,'wheels grounded');
 assert.equal(batches.length,5,type+' rigid details should be five draw batches, not individual draw calls');
 assert(parts.length>=45);
 for(const part of ['Scheinwerfer','Kennzeichenhalter','Heckleuchte · rot','Spiegelfläche','Kabinentritt','Armaturenbrett','Instrumententräger','Sitzpolster']){
  assert(parts.some(p=>p.name===part),type+' art missing '+part);
 }
 for(const batch of batches){
  const geo=batch.geometry,positions=geo.attributes.position;
  assert(positions.count>0&&positions.count%4===0&&geo.attributes.color.count===positions.count);
  const area=geo.index.count/3;assert(area>0);
  triangles+=area;
  // No exact overlapping outward face fragments are left in a batch.
  const planes=new Map();
  for(let i=0;i<positions.count;i+=4){
   const n=new T.Vector3().fromBufferAttribute(geo.attributes.normal,i),axis=n.x?0:n.y?1:2,u=(axis+1)%3,v=(axis+2)%3;
   const verts=Array.from({length:4},(_,j)=>new T.Vector3().fromBufferAttribute(positions,i+j).toArray()),coord=verts[0][axis];
   const key=[axis,n.toArray()[axis],Math.round(coord*4000)].join(':');
   const r={u0:Math.min(...verts.map(p=>p[u])),u1:Math.max(...verts.map(p=>p[u])),v0:Math.min(...verts.map(p=>p[v])),v1:Math.max(...verts.map(p=>p[v]))};
   for(const q of planes.get(key)||[])assert(!(Math.min(r.u1,q.u1)-Math.max(r.u0,q.u0)>.00005&&Math.min(r.v1,q.v1)-Math.max(r.v0,q.v0)>.00005),type+' overlapping static face in '+batch.name);
   if(!planes.has(key))planes.set(key,[]);planes.get(key).push(r);
  }
 }
 const ext=batches.find(x=>x.name.startsWith('Fahrzeug ·')),cab=batches.find(x=>x.name.startsWith('Kabine ·'));
 assert(ext.visible&&ext.parent.visible&&!cab.parent.visible,'exterior parked, inside hidden');
 f.setCabView(true);assert(!ext.parent.visible&&cab.parent.visible,'cab view excludes opaque windshield');f.setCabView(false);
 const deckFront=s.bedZ-s.deckDepth/2,body=meshes.find(k=>k.name==='Nutzfahrzeug · abgeschrägte Kabine'||k.name==='Straßenfahrzeug · modellierte CC0 Kabine van');
 assert(body);assert(new T.Box3().setFromObject(body,true).max.z<deckFront-.04,'cab must not penetrate load deck');
 if(type==='van')assert(body.userData.fallbackMaterial,'existing Kenney model retained');
 if(type==='tow')assert(parts.filter(p=>p.name==='Warnbalken').length===2);
 if(type==='flatbed')assert(parts.some(p=>p.name==='Stirnwandpfosten'));
 if(type==='truck')assert(parts.some(p=>p.name==='Lkw · Windabweiser'));
 assert.deepEqual(f.serialize(),original,'visual updates must not change save state');
 details+=parts.length;
 console.log(type,parts.length,'authored pieces in',batches.length,'batches',meshes.length,'total meshes');
}
console.log('PASS all four differentiated road vehicles, '+details+' rigid art parts, '+triangles+' batch triangles, no duplicate outward faces, unchanged vehicle envelopes and saved state.');
