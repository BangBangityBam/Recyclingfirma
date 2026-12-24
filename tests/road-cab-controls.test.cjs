const assert=require('node:assert/strict'),esbuild=require('esbuild'),T=require('three');
const m={exports:{}};new Function('module','exports','require','atob',esbuild.buildSync({entryPoints:['src/road-fleet.ts'],bundle:true,format:'cjs',platform:'node',external:['three'],write:false}).outputFiles[0].text)(m,m.exports,require,atob);
const {RoadFleet,ROAD_VEHICLES}=m.exports,yes=()=>true;
for(const type of Object.keys(ROAD_VEHICLES)){
 const f=new RoadFleet(new T.Scene(),{x:0,z:0,yaw:0});assert(f.select(type,yes));const s=f.spec;
 const wheel=f.model.getObjectByName('Straßenfahrzeug · bewegliches Lenkrad'),needle=f.model.getObjectByName('Straßenfahrzeug · echte Tachonadel'),dial=f.model.getObjectByName('Straßenfahrzeug · Tacho');assert(wheel&&needle&&dial);assert(wheel.getObjectByName('Lenkrad · Querstrebe'));
 const old=wheel.parent.position.clone();assert(old.z-.105>=-s.depth/2+.36-.001,"wheel must remain ahead of dashboard front toward driver");assert.equal(wheel.rotation.z,0);assert.equal(needle.rotation.z,1.2);
 assert(f.enter({x:s.width/2+.6,z:s.seatZ}));f.setCabView(true);
 const grips=wheel.getObjectByName('Fahrer · Lenkradgriffe'),arms=f.model.getObjectByName('Fahrer · Ärmel an Sitzposition');assert(grips.visible&&arms.visible&&grips.children.length===2&&arms.children.length===2);
 const cab=wheel.parent.parent,dashboard=cab.children.find(o=>o.userData.fleetParts?.some(p=>p.name==='Armaturenbrett')).userData.fleetParts.find(p=>p.name==='Armaturenbrett');
 const dash=new T.Box3().setFromCenterAndSize(new T.Vector3(...dashboard.position),new T.Vector3(...dashboard.size));
 const checkHands=()=>{f.model.updateMatrixWorld(true);for(const arm of grips.children){
   const center=arm.getObjectByName('Handfläche mit Handrückenschutz').getWorldPosition(new T.Vector3()),local=wheel.worldToLocal(center.clone());
   assert(Math.abs(Math.hypot(local.x,local.y)-.147)<1e-6&&Math.abs(local.z-.032)<1e-6,'exact grip on actual turning ring');
  }let tested=0;for(const root of [grips,arms])root.traverse(o=>{if(!o.isMesh)return;const pos=o.geometry.getAttribute('position'),v=new T.Vector3();for(let j=0;j<pos.count;j++){v.fromBufferAttribute(pos,j);o.localToWorld(v);cab.worldToLocal(v);assert(!dash.containsPoint(v),'driver glove/sleeve crosses dashboard');tested++;}});assert(tested>300);
 };
 checkHands();
 const speed=()=>1.2-2.4*Math.min(1,Math.abs(f.speed)/s.maxSpeed);
 for(let i=0;i<20;i++)f.update(.05,1,1,yes);
 assert(f.speed>0);assert(wheel.rotation.z<-.4);checkHands();assert(Math.abs(needle.rotation.z-speed())<1e-9);assert(wheel.parent.position.equals(old));
 for(let i=0;i<20;i++)f.update(.05,1,-1,yes);
 assert(wheel.rotation.z>.4);checkHands();f.setCabView(false);assert(!grips.visible&&!arms.visible);f.setCabView(true);checkHands();assert(Math.abs(needle.rotation.z-speed())<1e-9);
 f.model.updateMatrixWorld(true);const inv=f.model.matrixWorld.clone().invert();for(const o of [wheel,dial]){const b=new T.Box3().setFromObject(o,true).applyMatrix4(inv);assert(b.min.x>=-s.width/2-.01&&b.max.x<=s.width/2+.01);assert(b.max.y<s.seatY&&b.min.z>=-s.depth/2-.01);}
 f.update(.05,1,0,()=>false);assert.equal(f.speed,0);assert.equal(needle.rotation.z,1.2);assert(f.exit(yes));assert.equal(wheel.rotation.z,0);assert.equal(needle.rotation.z,1.2);assert(!wheel.parent.parent.visible);assert(!grips.visible&&!arms.visible);
 const saved=f.serialize();assert(f.restore(saved,yes));assert.equal(needle.rotation.z,1.2);
}
console.log('PASS four actual road vehicles: steering spokes follow smoothed steering, speed needle matches actual speed, collision/exit/reload reset, cab-only visibility and physical envelope unchanged');
