// Actual game entry, keyboard and touch joystick through the common game
// frame, on the existing public road rather than a free-space fixture.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {roadFleet,roadStrict,roadSpace,toggleRoadDrive,toggleDrive,empire,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--drive-handling-game';
const branch=String.raw`
 if(process.argv[2]==='--drive-handling-game'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;g.empire.setAutomation(false);
  const f=g.roadFleet;
  function enter(type,x=700){
   g.keys.clear();g.joy.x=g.joy.y=0;
   assert(f.restore({type,x,z:7.5,yaw:-Math.PI/2,cargo:null},g.roadStrict));g.fitObstacles();
   g.pos.set(x-f.spec.seatZ,0,7.5+f.spec.width/2+.6);assert(g.toggleRoadDrive()&&f.driving);
  }
  for(const type of ['van','tow','flatbed','truck']){
   for(const [key,sign] of [['KeyA',-1],['KeyD',1]]){
    enter(type);const start=f.pose;g.keys.add('KeyW');g.keys.add(key);r.tick(32);g.keys.clear();
    assert((f.pose.z-start.z)*sign>.015,type+' '+key+' moves to correct side '+JSON.stringify({start,end:f.pose,speed:f.speed,driving:f.driving}));assert((f.pose.yaw-start.yaw)*sign<0);assert(f.pose.x>start.x);r.tick(30);
   }
   enter(type);const start=f.pose;g.joy.x=1;g.joy.y=-1;r.tick(32);assert(f.pose.z>start.z+.015);g.joy.x=g.joy.y=0;r.tick(30);
   // A real straight with the original collision and fuel logic. No
   // artificial speed injection; 100% W input at the game entry.
   enter(type,430);g.keys.add('KeyW');let top=0;
   for(let i=0;i<110;i++){r.tick(1,100);top=Math.max(top,f.speed*3.6);if(top>=(type==='van'?179.9:99.9))break;}
   g.keys.clear();assert(top>=(type==='van'?179.9:99.9),type+' actual road speed '+top+' '+JSON.stringify(f.pose));
   console.log('PASS actual road '+type+' A/D, touch right, full W reaches '+top.toFixed(1)+' km/h');
  }
  enter('van',700);g.keys.add('KeyW');r.tick(2,500);g.keys.clear();assert(Math.abs(f.speed-5.4)<.05,'2 FPS road acceleration uses active time, '+f.speed);
  assert(f.restore({type:'van',x:245,z:23,yaw:-Math.PI/2,cargo:null},g.roadStrict));g.fitObstacles();
  const u=g.utility;
  for(const pickup of [false,true]){
   u.driving=false;assert(u.setPickup(pickup));
   for(const key of ['KeyA','KeyD']){
    u.driving=false;u.speed=0;u.model.position.set(700,0,7.5);u.model.rotation.y=-Math.PI/2;u.sync();g.fitObstacles();g.toggleDrive();assert(u.driving);
    g.keys.add('KeyW');g.keys.add(key);r.tick(32);g.keys.clear();assert((u.model.position.z-7.5)*(key==='KeyD'?1:-1)>.015);r.tick(30);
   }
   u.driving=false;u.speed=0;u.model.position.set(430,0,7.5);u.model.rotation.y=-Math.PI/2;u.sync();g.fitObstacles();g.toggleDrive();assert(u.driving);g.keys.add('KeyW');let top=0;
   for(let i=0;i<140;i++){r.tick(1,100);top=Math.max(top,u.speed*3.6);if(top>=179.9)break;}
   g.keys.clear();assert(top>=179.9,'utility road speed '+top+' '+JSON.stringify(u.model.position));
   console.log('PASS actual '+(pickup?'pickup':'yard transporter')+' A/D and '+top.toFixed(1)+' km/h');
  }
  return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
