// Regression for a narrow fixed object between the old Utility wheel samples.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
const marker=" if(process.argv[2]==='--walking-contact'){";
source=source.replace('globalThis.inspect = {','globalThis.inspect = {roadFleet,roadStrict,tickRoadFleet,toggleRoadDrive,');
process.argv[2]='--vehicle-solid-hull-game';
const branch=String.raw`
 if(process.argv[2]==='--vehicle-solid-hull-game'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime,u=g.utility;
  g.save.helper=0;g.save.helperTask=0;g.save.collectorOn=0;g.save.chuteAutoOn=0;g.rats.timer=1e5;
  g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|'));
  for(const s of g.items){s.gone=true;s.mesh.visible=false;}
  u.setBed(false);u.model.position.set(-20,0,-12);u.model.rotation.y=0;u.sync();g.fitObstacles();
  // Old sampling misses this 12-cm pole in front of the hull, offset
  // between the centre and the left/right wheel probes.
  g.obstacles.add(-19.60,-13.45,.12,.15,1.15);
  assert(u.fits(-20,-12.24,0,g.vanSpace),'legacy point-only check misses the pole');
  assert(!g.vehicleClearOfHelper(-20,-12.24,0),'whole swept hull must stop at pole');
  assert(g.vehicleClearOfHelper(-20,-11.76,0),'moving away remains allowed');
  u.driving=true;u.speed=5;const start=u.model.position.clone();u.update(.1,1,0,g.vanSpace,g.vehicleClearOfHelper);
  assert(u.speed===0&&u.model.position.z>=-12.13,'real vehicle sweep stops before overlap');
  console.log('PASS narrow fixed pole missed by old wheel samples, exact whole-hull sweep stops and escape stays free');
  u.driving=false;u.speed=0;u.model.position.set(750,0,7.5);u.model.rotation.y=-Math.PI/2;u.sync();
  const f=g.roadFleet;assert(f.restore({type:'van',x:700,z:7.5,yaw:-Math.PI/2,cargo:null},g.roadStrict));g.fitObstacles();
  g.pos.set(700-f.spec.seatZ,0,7.5+f.spec.width/2+.6);assert(g.toggleRoadDrive()&&f.driving);
  // The utility moved since the cached obstacle transform was last synced.
  // At 8 m/s the road vehicle would overlap its old unregistered position.
  u.model.position.x=705;u.sync();f.speed=8;g.tickRoadFleet(.25,.25,1,0);
  assert.equal(f.speed,0,'manual car sees updated dynamic hull before movement');assert(f.pose.x<702.0,'no overlap with recently moved utility '+f.pose.x);
  console.log('PASS moved utility collision synced before high-speed road vehicle sweep');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
