const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');process.argv[2]='--magnet-occlusion-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {updateMag,magnetReleasedAt,magnetAttachAge,magnetStrain,');
source=source.replace('  state:()=>({','  activateMag:t=>{save.magnet=t;tool=active=true;},advanceMagClock:s=>{now+=s;},state:()=>({');
const marker=" if(process.argv[2]==='--walking-contact'){";
const branch=String.raw`
 if(process.argv[2]==='--magnet-occlusion-game'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime,T=g.T;
  g.save.helper=0;g.save.collectorOn=0;g.save.chuteAutoOn=0;g.rats.timer=1e5;
  for(const s of g.items){s.gone=true;s.mesh.visible=false;g.phys.removeBody(s.body);}
  g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|'));
  const aim=(x,y,z,angle)=>{g.camera.position.set(x,y,z);g.camera.rotation.set(0,angle,0,'YXZ');g.camera.updateMatrixWorld(true);};
  const step=(n=1)=>{for(let i=0;i<n;i++){g.advanceMagClock(1/60);g.updateMag(1/60);g.phys.step(1/60);}};
  // Real upgrade-screen collider: a washer behind it is within range but
  // cannot be acquired through the solid screen on any magnet tier.
  const behind=g.spawn(0,-10.15,.66,1.2);
  aim(-7.7,1.2,.66,Math.PI/2);
  for(const tier of [1,2,3]){g.advanceMagClock(.11);g.activateMag(tier);g.updateMag(1/60);assert.equal(behind.mode,'loose','tier '+tier+' cannot acquire through the upgrade screen');}
  // Open space remains fully functional: all seven actual small parts can be
  // acquired with III, including overlapping other loose scrap.
  aim(0,1,15,0);const loose=Array.from({length:7},(_,i)=>g.spawn(0,(i%3-1)*.23,13.4-(i%2)*.24,1+(Math.floor(i/3)-1)*.09));
  g.activateMag(3);for(let i=0;i<4;i++)g.updateMag(1/60);assert.equal(g.state().mag.length,7);assert(loose.every(s=>s.mode==='magnet'&&s.body.world));
  for(const s of loose){s.gone=true;s.mode='loose';s.mesh.visible=false;g.phys.removeBody(s.body);}g.updateMag(1/60);assert.equal(g.state().mag.length,0);
  // Actual obstruction after capture, then wait the cooldown out while aimed
  // through the screen. It stays loose until the player returns to its side.
  behind.gone=true;behind.mesh.visible=false;g.phys.removeBody(behind.body);
  const stuck=g.spawn(0,-8.8,.66,1.15);let contacts=0;
  stuck.body.addEventListener('collide',e=>{const p=e.body.position;if(Math.abs(p.x+9.44)<.02&&Math.abs(p.z-.66)<.02)contacts++;});
  aim(-7.4,1.2,.66,Math.PI/2);g.activateMag(3);g.updateMag(1/60);assert.equal(stuck.mode,'magnet');step(60);
  aim(-13.3,1.2,.66,-Math.PI/2);
  for(let i=0;i<110&&stuck.mode==='magnet';i++)step();
  assert(contacts>0&&stuck.mode==='loose'&&stuck.body.world&&!stuck.gone);
  const released=g.magnetReleasedAt.get(stuck);assert(released>g.state().now);
  step(155);assert(g.state().now>released);assert.equal(stuck.mode,'loose','cooldown cannot reattach through barrier');assert(stuck.body.world&&!stuck.gone);
  const p=stuck.body.position;g.camera.position.set(p.x+1.5,p.y,p.z);g.camera.lookAt(new T.Vector3(p.x,p.y,p.z));g.camera.updateMatrixWorld(true);g.updateMag(1/60);
  assert.equal(stuck.mode,'magnet','same original physical part can be picked up from clear side after cooldown');assert(stuck.body.world&&!stuck.gone);
  // Count actual Cannon rays, not frame rate: 80 stationary candidates
  // behind the physical display should not repeat 80 rays on every frame.
  for(const item of g.items)if(!item.gone){item.gone=true;item.mode='loose';g.phys.removeBody(item.body);}
  g.updateMag(1/60);
  for(let j=0;j<80;j++)g.spawn(0,-10.1-(j%5)*.20,.33+(j%7)*.11,.7+(j%6)*.14);
  aim(-7.7,1.2,.66,Math.PI/2);g.activateMag(3);
  let rays=0;const real=g.phys.raycastAll.bind(g.phys);g.phys.raycastAll=(...args)=>{rays++;return real(...args);};
  for(let i=0;i<120;i++){g.advanceMagClock(1/60);g.updateMag(1/60);}
  assert.equal(g.state().mag.length,0);assert(rays>0&&rays<=2000,'stationary obstruction cache bounds ray queries: '+rays);
  g.phys.raycastAll=real;
  console.log('PASS 80 obstructed candidates, '+rays+' physical rays over 120 updates (no per-frame repeated queries)');
  // Actual touch controls select and switch on the owned magnet. The same
  // physical visibility rule is used through the tablet/phone input route.
  const touch=await boot(new Map(),()=>.43,'?playtest=1&touch=1',true),m=touch.runtime;
  m.save.helper=0;m.save.collectorOn=0;m.save.chuteAutoOn=0;
  for(const item of m.items){item.gone=true;item.mesh.visible=false;m.phys.removeBody(item.body);}
  m.bulkPile.restore(m.bulkPile.encoded.split('|').map(()=> '').join('|'));
  m.pos.set(0,0,15);touch.face(0,1.2,13);
  m.selectToolSlot(m.toolInventory.slots.indexOf('magnet')+1);assert(m.state().tool);touch.byId('action').onclick();assert(m.state().active);
  const mobileBlocked=m.spawn(0,-10.15,.66,1.2);m.pos.set(-7.7,0,.66);touch.face(-10.15,1.2,.66);m.updateMag(1/60);
  assert.equal(mobileBlocked.mode,'loose','touch magnet cannot pull through the display');
  m.pos.set(-11.65,0,.66);touch.face(-10.15,1.2,.66);m.updateMag(1/60);
  assert.equal(mobileBlocked.mode,'magnet','touch magnet acquires the same part from clear side');assert.equal(touch.lockCalls.length,0);
  console.log('PASS three magnet tiers reject actual blocked acquisition, seven-piece open capacity, real obstruction/release, cooldown, same-body reacquisition and touch controls');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
