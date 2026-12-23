const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--production-yards-game';
const branch=String.raw`
 if(process.argv[2]==='--production-yards-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
  assert(g.productionLayout.depot&&g.productionLayout.bulk);
  assert(g.depotMachine.z>40&&g.bulkReceiver.panel.z>30);
  assert(g.obstacles.allows(31.8,9.75,.25),'old press footprint still solid');
  assert(!g.obstacles.allows(g.depotMachine.x,g.depotMachine.z,.25),'new press must be solid');
  assert(!g.obstacles.allows(g.bulkReceiver.panel.x,g.bulkReceiver.panel.z,.25),'new crane must be solid');
  // Ensure the central 7.1m road in district B is not blocked by moved equipment.
  for(let z=29;z<=40;z+=.25)for(const x of [58,59,60])assert(g.obstacles.allows(x,z,.8),'central district truck lane blocked '+[x,z]);
  const u=g.utility;u.setBed(true);u.setPickup(false);u.driving=true;
  u.model.position.set(40,0,6.85);u.model.rotation.y=Math.PI;u.speed=0;g.fitObstacles();
  const s=g.spawn(0,40,.4,7.6);assert(g.loadUtility(s));
  const paper=g.spawn(5,40,.4,7.6);assert(g.loadUtility(paper));
  function go(x,z,reverse=false){
   let count=0;while(Math.hypot(x-u.model.position.x,z-u.model.position.z)>.85&&count++<3000){
    const p=u.model.position,yaw=u.model.rotation.y,dist=Math.hypot(x-p.x,z-p.z),heading=Math.atan2(p.x-x,p.z-z)+(reverse?Math.PI:0),err=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw));
    u.update(.06,(reverse?-1:1)*Math.min(.6,dist/4,Math.abs(err)>.55?.26:.65),Math.max(-1,Math.min(1,(reverse?1:-1)*err*2.7)),g.vanSpace,g.vehicleClearOfHelper);
   }assert(count<3000,'stuck approaching '+[x,z]+' actual '+u.model.position.toArray());for(let j=0;j<40;j++)u.update(.05,0,0,g.vanSpace,g.vehicleClearOfHelper);
  }
  g.save.job=5;const target=g.transportTarget();assert.equal(target.x,g.depotDock.x);assert.equal(target.z,g.depotDock.z);
  // B access road, cross street, wide production bay all via actual chassis motion.
  go(40,26.64);go(g.depotDock.x,26.64);go(g.depotDock.x,g.depotDock.z);
  const cash=g.save.cash;r.tick(2);r.byId('drop').onclick();assert.equal(g.depotPress.queue.length,1);assert.equal(u.cargo.length,1);assert.equal(u.cargo[0].material,'paper');
  r.tick(40);assert(g.depotPress.running);g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;
  assert.equal(g.depotPress.queue.length,1);assert(g.depotPress.running);assert.equal(g.save.cash,cash);
  r.tick(150);assert.equal(g.depotPress.queue.length,0);assert.equal(g.save.cash,cash+5);
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;r.tick(150);assert.equal(g.save.cash,cash+5);
  // A pre-relocation save with an unpaid batch and pending bulky delivery
  // migrates both owners exactly once, without resetting inventory or funds.
  const old=JSON.parse(store.get(key));delete old.productionLayout;old.shift.items=[['depotPress',0,31.8,.8,9.75],['loose',11,39.65,.45,9.44],['loose',5,36,.4,8]];
  old.shift.depotProgress=.5;old.shift.player=[-7,5,0];old.shift.utility=[15.68,7.73,0];old.shift.rigs=[[51.75,5.52,-Math.PI/2,0,3.55],[55.65,10.92,-Math.PI/2,0,3.2],[33.2,6.85,-Math.PI/2,0,3.2]];
  const original=JSON.stringify(old),migrate=new Map([[key,original]]);r=await boot(migrate,()=>.43,'?playtest=1',true);g=r.runtime;
  assert(g.productionLayout.depot&&g.productionLayout.bulk);assert.equal(g.depotPress.queue.length,1);assert(g.depotPress.queue[0].mesh.position.z>40);
  assert(g.items.some(p=>p.kind===5&&!p.gone&&Math.abs(p.body.position.x-36)<.5));
  g.persist();assert(migrate.get(key+'-v102.5-production-backup')===original,'exact migration backup missing');
  r.tick(200);assert.equal(g.save.cash,old.cash+5+58);g.persist();r=await boot(migrate,()=>.43,'?playtest=1',true);r.tick(150);assert.equal(r.runtime.save.cash,old.cash+63);
  // A player-owned object placed in the new press footprint forces a
  // persistent legacy placement; no inventory is deleted to make room.
  const blocked=JSON.parse(original);blocked.shift.items=[['loose',5,53,.4,45]];
  const blockedStore=new Map([[key,JSON.stringify(blocked)]]),q=await boot(blockedStore,()=>.43,'?playtest=1',true);
  assert(!q.runtime.productionLayout.depot);assert.equal(q.runtime.depotMachine.x,31.8);assert(q.runtime.items.some(p=>!p.gone&&p.kind===5&&Math.abs(p.body.position.x-53)<.5));
  console.log('PASS moved press and bulk claw, clear central roadway, actual loaded vehicle to production bay, paid once, legacy pending work and object preservation');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
