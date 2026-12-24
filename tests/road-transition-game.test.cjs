const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--road-transition-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {roadFleet,roadSpace,roadStrict,ROAD_SPECS,roadUtilityPad,parkDefaultUtilityForRoadFleet,roadEnabled,');
const branch=String.raw`
 if(process.argv[2]==='--road-transition-game'){
  releaseAudio();releaseLateSound();const store=new Map(),r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime,f=g.roadFleet;
  g.save.helper=0;g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;
  assert(g.utility.model.position.distanceTo(g.roadUtilityPad)<.001,'default utility is parked on the separate side bay');
  // The transverse A2 road is at z=-14.56. The previous berth/panel at
  // z=-15 was inside this actual route, despite leaving the old gate clear.
  for(let x=19;x<=44.9;x+=.10)assert(g.obstacles.allows(x,-14.56,1.30),'default vehicle/panel blocks A2 transverse lane '+x);
  // Drive from the real side berth to the original gate through the north
  // access. No teleport, no ignored static or dynamic obstacles.
  const u=g.utility;u.driving=true;u.sync();g.fitObstacles();
  for(const [x,z] of [[20,-20.8],[18,-18],[18,-12],[18,-3],[18,6.6]]){
   let reached=false;
   for(let i=0;i<400;i++){
    const p=u.model.position,dist=Math.hypot(p.x-x,p.z-z);if(dist<.65){reached=true;break;}
    const goal=Math.atan2(p.x-x,p.z-z),error=Math.atan2(Math.sin(goal-u.model.rotation.y),Math.cos(goal-u.model.rotation.y));
    u.update(.05,.035,Math.max(-1,Math.min(1,-error*2)),g.vanSpace,g.vehicleClearOfHelper);
   }
   assert(reached,'side bay exit path blocked at '+JSON.stringify(u.model.position.toArray())+' target '+x+','+z);
  }
  u.driving=false;u.speed=0;u.model.position.copy(g.roadUtilityPad);u.model.rotation.y=Math.PI/2;u.sync();g.fitObstacles();
  console.log('PASS actual utility drives from its new side berth to the former road');
  const crossings=[[109,7.5],[73,7.5],[221,7.5],[48,6.85],[24,6.85]];
  let driven=0;
  for(const [type,kind] of [['van','boxes'],['tow','wreck'],['flatbed','car'],['truck','bulk']])for(const loaded of [false,true])for(const [seam,z] of crossings)for(const dir of [-1,1]){
   const cargo=loaded?{jobId:'test',vehicle:type,kind}:null,x=seam-7*dir,yaw=-dir*Math.PI/2;
   assert(f.restore({type,x,z,yaw,cargo},g.roadStrict),type+' valid approach '+seam+' '+dir);g.fitObstacles();
   const c=Math.cos(yaw),s=Math.sin(yaw),side=f.spec.width/2+.55,seat=f.spec.seatZ;
   assert(f.enter({x:x+c*side+s*seat,z:z-s*side+c*seat}));
   for(let i=0;i<260&&dir*(f.pose.x-seam)<7;i++)f.update(.05,.45,0,g.roadSpace);
   assert(dir*(f.pose.x-seam)>=7,type+' '+(loaded?'loaded':'empty')+' blocked at '+JSON.stringify(f.pose)+' seam '+seam+' dir '+dir);
   assert.equal(f.cargo?.jobId??null,cargo?.jobId??null);driven++;
  }
  console.log('PASS '+driven+' actual driven road/gate crossings, all four vehicle types loaded and empty in both directions');
  u.model.position.set(19,0,6.86);u.model.rotation.y=Math.PI/2;u.sync();g.fitObstacles();
  assert(!g.parkDefaultUtilityForRoadFleet()&&u.model.position.x===19,'manually parked vehicle not moved');
  u.model.position.set(16.25,0,6.86);g.pos.set(0,0,4.65);u.sync();g.fitObstacles();
  g.persist();const migrated=await boot(store,()=>.43,'?playtest=1',true),m=migrated.runtime;
  assert(m.utility.model.position.distanceTo(m.roadUtilityPad)<.001,'existing empty old default migrates on reload');
  m.utility.model.position.set(16.25,0,6.86);m.utility.model.rotation.y=Math.PI/2;m.utility.sync();m.fitObstacles();
  const piece=m.spawn(0,19,6.5,.5);assert(m.loadUtility(piece));assert(!m.parkDefaultUtilityForRoadFleet(),'loaded vehicle stays in place');
  const volume=m.utility.volume;m.persist();const restored=await boot(store,()=>.43,'?playtest=1',true),v=restored.runtime;
  assert(Math.abs(v.utility.model.position.x-16.25)<.001&&v.utility.volume===volume,'old loaded save preserves vehicle location and exact cargo');
  console.log('PASS empty default migrates, manually parked and loaded vehicles stay untouched through reload');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
