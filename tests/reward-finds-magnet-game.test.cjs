const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8'),marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--reward-finds-magnet-game';
source=source.replace('  state:()=>({','  markRare,claimRare,updateMag,device,magnetTiers,seedDeliveryFind:()=>{save.rareDeliveries=1;chutePending=CHUTE_BATCH-131;nextPileWave=now;tickBulkDelivery();},activateMag:t=>{for(const s of mag)s.mode="loose";mag=[];save.magnet=t;tool=active=true;device.visible=true;},state:()=>({');
const branch=String.raw`
 if(process.argv[2]==='--reward-finds-magnet-game'){
  releaseAudio();releaseLateSound();const store=new Map(),r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.rats.timer=1e5;
  const found=g.items.filter(s=>s.rare===1);assert(found.length>=1&&found.length<=2,'initial rare pieces are real loose stock');
  const first=found[0],cash=g.save.cash;assert(first.mesh.getObjectByName('Fundstück · Kupfermotor'));g.takeInHand(first,false);
  assert.equal(g.save.cash,cash+12);assert.equal(g.save.rareFinds,1);g.claimRare(first);assert.equal(g.save.cash,cash+12);
  g.persist();const again=await boot(store,()=>.43,'?playtest=1',true),a=again.runtime;
  const restored=a.items.find(s=>s.rare===2);assert(restored&&restored.mesh.getObjectByName('Fundstück · Kupfermotor'));a.claimRare(restored);assert.equal(a.save.cash,cash+12);assert.equal(a.save.rareFinds,1);
  const b=g;const prior=g.items.filter(s=>s.rare&&!s.gone).length;g.seedDeliveryFind();assert.equal(g.items.filter(s=>s.rare&&!s.gone).length,prior+1,'real roof feed creates one rare motor');assert(g.items.some(s=>s.rare===1&&s.roof&&s.kind===2));
  g.camera.position.set(0,1,20);g.aim(0,0);g.camera.rotation.set(0,0,0,'YXZ');
  for(let j=0;j<8;j++)g.spawn(0,(j%3-1)*.22,18-(j%2)*.45,1);
  for(const [tier,pulse,cap] of [[1,1,1],[2,2,4],[3,3,7]]){
   b.activateMag(tier);b.updateMag(1/60);assert.equal(b.state().mag.length,pulse);
   for(let i=0;i<8;i++)b.updateMag(1/60);assert.equal(b.state().mag.length,cap);
  }
  console.log('PASS real copper motor discovery, persisted identity and one-time reward; magnet tiers acquire 1/2/3 per pulse and retain 1/4/7 capacity');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
