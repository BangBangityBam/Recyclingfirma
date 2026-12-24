const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--pet-rescue-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {');
const branch=String.raw`
 if(process.argv[2]==='--pet-rescue-game'){
  releaseAudio();releaseLateSound();const store=new Map(),r=await boot(store,()=>.31,'?playtest=1',true),g=r.runtime;
  g.save.helper=0;g.save.collectorOn=0;g.save.chuteAutoOn=0;g.rats.timer=1e5;g.pets.timer=0;
  r.tick(2);assert(g.pets.active);const saved=g.pets.snapshot();assert.notEqual(saved.area,saved.ownerArea,'deterministic cross-department rescue');
  const reward=g.pets.reward,starting=g.save.cash;assert(reward>15&&g.pets.distance>8);
  // Real in-game pickup/return action with walking/aim state; this QA
  // fixture positions the player but never directly awards the reward.
  const near=(target)=>{for(let i=0;i<16;i++){const a=i*Math.PI/8,x=target.x+Math.cos(a)*1.3,z=target.z+Math.sin(a)*1.3;if(g.yardInside(x,z,true,.26,true,true)&&g.obstacles.allows(x,z,.26)){g.pos.set(x,0,z);r.face(target.x,target.y,target.z);return;}}throw Error('no free approach');};
  near(g.pets.target.clone());r.byId('action').onclick();assert(g.pets.carrying);assert.equal(g.save.cash,starting);assert.equal(g.pets.reward,reward);
  r.tick(2);near(g.pets.target.clone());r.byId('action').onclick();assert(!g.pets.active&&g.pets.owner.visible);assert.equal(g.save.cash,starting+reward);const bubble=g.pets.owner.getObjectByName('Sprechblase · Danke');assert(bubble.visible&&bubble.userData.text==='Danke');
  r.tick(33);assert(g.pets.ownerArt.torso.rotation.x>.30,'real NPC bow');const feet=g.pets.ownerArt.legs.map(l=>new g.T.Box3().setFromObject(l.boot,true).min.y);assert(feet.every(y=>Math.abs(y)<.005),'bow holds feet grounded');
  g.persist();const again=await boot(store,()=>.31,'?playtest=1',true);assert(!again.runtime.pets.active&&again.runtime.save.cash===starting+reward);assert.equal(again.runtime.pets.rescue(),0);
  r.tick(110);assert(!g.pets.owner.visible&&!bubble.visible);assert.equal(g.pets.rescue(),0);assert.equal(g.save.cash,starting+reward);
  console.log('PASS cross-department game pickup, distance-dependent reward, real Danke and grounded bow, once-only payout across reload');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
