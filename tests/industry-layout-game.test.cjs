const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {moveRig,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--industry-layout-game';
const branch=String.raw`
 if(process.argv[2]==='--industry-layout-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
  assert(g.productionLayout.industry);
  const n=g.cSite;
  assert(g.crane.panel.x>120&&g.bulkLoader.panel.x>120&&g.fiberLine.point.x>140&&g.plasticLine.point.x>140);
  for(const p of [n.carPanel,n.fiber,n.plastic,n.supply,n.sofaOrder,n.jobs,n.mini])assert(!g.obstacles.allows(p.x,p.z,.15),'new machine/panel lacks collision '+JSON.stringify(p));
  for(const [x,z] of [[51.75,5.52],[68.15,6.72],[70.75,3.54],[70.5,11.32],[59.8,3.47]])assert(g.obstacles.allows(x,z,.15),'old machine position remains blocked '+[x,z]);
  for(let x=52;x<=72;x+=.2)assert(g.obstacles.allows(x,6.85,1.1),'industrial connection road blocked '+x);
  // Actual industrial supply button dispatches to its new mixing bay.
  const clear=(s)=>{if(!s.gone){s.gone=true;g.scene.remove(s.mesh);g.phys.removeBody(s.body);}};
  for(const s of g.items.filter(s=>s.body.position.x>109))clear(s);
  g.pos.set(n.supply.x,0,n.supply.z+1.5);r.face(n.supply.x,1.02,n.supply.z);const before=new Set(g.items);r.byId('action').onclick();
  const mixed=g.items.filter(s=>!before.has(s));assert.equal(mixed.length,12);assert(mixed.every(s=>Math.hypot(s.body.position.x-n.mix.x,s.body.position.z-n.mix.z)<3.2));
  for(const s of mixed)clear(s);
  // Reach dedicated bulk shipping station via the actual original long connector.
  const u=g.utility;u.setBed(true);u.setPickup(false);u.driving=true;u.model.position.set(71,0,7.5);u.model.rotation.y=-Math.PI/2;u.speed=0;g.fitObstacles();
  function go(x,z,reverse=false){
   let count=0;while(Math.hypot(x-u.model.position.x,z-u.model.position.z)>.9&&count++<4200){
    const p=u.model.position,yaw=u.model.rotation.y,dist=Math.hypot(x-p.x,z-p.z),heading=Math.atan2(p.x-x,p.z-z)+(reverse?Math.PI:0),err=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw));
    u.update(.06,(reverse?-1:1)*Math.min(.65,dist/4,Math.abs(err)>.55?.25:.65),Math.max(-1,Math.min(1,(reverse?1:-1)*err*2.7)),g.vanSpace,g.vehicleClearOfHelper);
   }assert(count<4200,'stuck approaching '+[x,z]+' actual '+u.model.position.toArray());for(let j=0;j<40;j++)u.update(.05,0,0,g.vanSpace,g.vehicleClearOfHelper);
  }
  go(119.08,7.5);go(n.bulkPark.x,7.5);go(n.bulkPark.x,n.bulkPark.z);u.driving=false;
  assert(Math.hypot(u.model.position.x-n.bulkPark.x,u.model.position.z-n.bulkPark.z)<1.1);
  // Request a sofa from the new shipping desk and load it with the actual
  // crane onto the physically arrived vehicle, not a coordinate teleport.
  g.pos.set(n.sofaOrder.x,0,n.sofaOrder.z+1.65);r.face(n.sofaOrder.x,.84,n.sofaOrder.z);r.byId('action').onclick();
  assert(r.byId('bulkMenu').open);r.byId('bulkOrder11').onclick();const sofa=g.items.find(s=>!s.gone&&s.kind===11);assert(sofa&&sofa.mode==='loose');
  assert.equal(g.transportTarget().name,'Sperrgut-Beladekran');
  const claw=g.bulkLoader;g.pos.set(claw.panel.x,0,claw.panel.z+1.9);r.face(claw.panel.x,claw.panel.y,claw.panel.z);r.byId('action').onclick();
  r.byId('drop').onclick();for(let i=0;i<180&&!(claw.phase==='holding'&&claw.height>=2.449);i++)r.tick(1);assert.equal(claw.load,sofa);
  const bed=u.model.localToWorld(new g.T.Vector3(0,0,.9));
  const dx=claw.panel.x-bed.x+claw.offset.x,dz=claw.panel.z-bed.z+claw.offset.z;
  claw.reach=Math.hypot(dx,dz);claw.slew=Math.atan2(dx,dz)-claw.heading;claw.updateRig();r.tick(3);
  r.byId('drop').onclick();assert(u.cargo.includes(sofa),'actual C shipping claw did not load bed');
  r.byId('action').onclick();assert(!claw.load);assert.equal(g.transportTarget().name,'Sperrgut-Entladekran');
  // New physical job panel, vehicle request, and mini-game still open.
  g.pos.set(n.jobs.x,0,n.jobs.z-1.5);r.face(n.jobs.x,1.16,n.jobs.z);r.byId('action').onclick();assert(r.byId('jobMenu').open);r.byId('jobBack').onclick();
  g.pos.set(n.mini.x,0,n.mini.z+1.65);r.face(n.mini.x,1.02,n.mini.z);r.byId('action').onclick();assert(g.mini.open);r.byId('miniExit').onclick();assert(!g.mini.open);
  // Car order uses new intake, then real magnet motion, model hit and
  // chassis travel take the wreck to the new production bed.
  g.pos.set(n.carPanel.x,0,n.carPanel.z+1.65);r.face(n.carPanel.x,1.05,n.carPanel.z);r.byId('action').onclick();
  const wreck=g.items.find(s=>!s.gone&&s.kind===8);assert(wreck);assert(Math.hypot(wreck.body.position.x-n.wreck.x,wreck.body.position.z-n.wreck.z)<.5);
  const c=g.crane;g.pos.set(c.panel.x,0,c.panel.z+1.9);r.face(c.panel.x,c.panel.y,c.panel.z);r.byId('action').onclick();assert(c.working);
  function step(dx,dz){g.moveRig(c,.04,dx,dz,c.powered); }
  function boom(x,z){
   c.boomMode=true;let n=0;while(Math.hypot(c.x-x,c.z-z)>.06&&n++<360){
    const reach=Math.hypot(c.panel.x-x,c.panel.z-z),yaw=Math.atan2(c.panel.x-x,c.panel.z-z),err=Math.atan2(Math.sin(yaw-c.heading-c.slew),Math.cos(yaw-c.heading-c.slew));
    step(Math.max(-1,Math.min(1,-err*3*c.reach)),Math.max(-1,Math.min(1,(c.reach-reach)*3)));
   }assert(n<360,'boom target not reached '+[x,z,c.x,c.z]);
  }
  boom(wreck.mesh.position.x,wreck.mesh.position.z);r.byId('drop').onclick();let count=0;while(!c.load&&count++<100)step(0,0);assert.equal(c.load,wreck);r.tick(3);for(let i=0;i<45;i++)step(0,0);
  c.boomMode=false;
  function travel(x,z){
   let count=0;while(Math.hypot(x-c.panel.x,z-c.panel.z)>.35&&count++<2200){
    const yaw=Math.atan2(c.panel.x-x,c.panel.z-z),err=Math.atan2(Math.sin(yaw-c.heading),Math.cos(yaw-c.heading)),dist=Math.hypot(x-c.panel.x,z-c.panel.z);
    step(Math.max(-1,Math.min(1,-err*3)), -Math.min(.8,dist/3,Math.abs(err)>.5?.2:.8));
   }assert(count<2200,'crane stuck '+[x,z,c.panel.x,c.panel.z]);for(let i=0;i<30;i++)step(0,0);
  }
  travel(n.car.x-5,n.car.z);boom(n.car.x-c.offset.x,n.car.z-c.offset.z);
  c.low=true;for(let i=0;i<60;i++)step(0,0);r.byId('drop').onclick();assert(!c.load);
  r.tick(45);assert(Math.hypot(wreck.body.position.x-n.car.x,wreck.body.position.z-n.car.z)<.92);
  r.byId('action').onclick();assert(!c.working);
  const cash=g.save.cash;g.pos.set(n.carPanel.x,0,n.carPanel.z+1.65);r.face(n.carPanel.x,1.05,n.carPanel.z);r.byId('action').onclick();assert.equal(wreck.mode,'carPress');
  r.tick(75);g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;assert(g.items.some(s=>!s.gone&&s.mode==='carPress'));r.tick(220);assert.equal(g.save.cash,cash+70);
  // Actual paper/plastic batch intake and operation in the relocated machines.
  for(const [line,kinds] of [[g.fiberLine,[5,7,7]],[g.plasticLine,[6,6,6]]]){
   for(const kind of kinds){const s=g.spawn(kind,line.point.x+2,line.point.z,.5);assert(g.restoreResidue(line,s));g.phys.removeBody(s.body);}
   const before=g.save.cash;g.pos.set(line.point.x,0,line.point.z+1.65);r.face(line.point.x,line.point.y,line.point.z);
   r.byId('action').onclick();assert(line.running);r.tick(210);assert(!line.queue.length&&g.save.cash>before);
  }
  g.persist();const expected=g.save.cash;r=await boot(store,()=>.43,'?playtest=1',true);r.tick(200);assert.equal(r.runtime.save.cash,expected);
  // V102.6 migrated in-place: both previous B choices remain unchanged,
  // the old C machine-owned batches move; unrelated loose material stays.
  const old=JSON.parse(store.get(key));delete old.productionLayout.industry;
  old.shift.player=[-7,5,0];old.shift.utility=[15.68,7.73,0];
  old.shift.rigs[0]=[51.75,5.52,-Math.PI/2,-.35,3.79];old.shift.rigs[1]=[55.65,10.92,-Math.PI/2,0,3.2];
  old.shift.items=[['carPress',8,68.15,.85,6.72],['industryFiber',5,70.75,.65,3.54],['industryFiber',7,70.75,.65,3.54],['industryFiber',7,70.75,.65,3.54],['industryPlastic',6,70.5,.65,11.32],['industryPlastic',6,70.5,.65,11.32],['industryPlastic',6,70.5,.65,11.32],['loose',0,50,.35,9]];
  old.shift.carProgress=.4;old.shift.fiberProgress=.3;old.shift.plasticProgress=.5;
  const raw=JSON.stringify(old),migrate=new Map([[key,raw]]);r=await boot(migrate,()=>.43,'?playtest=1',true);g=r.runtime;
  assert(g.productionLayout.industry&&g.productionLayout.depot===old.productionLayout.depot&&g.productionLayout.bulk===old.productionLayout.bulk);
  assert(g.crane.panel.x>120&&g.bulkLoader.panel.x>120);assert(g.items.some(s=>s.mode==='carPress'&&s.mesh.position.x>140));assert.equal(g.fiberLine.queue.length,3);assert.equal(g.plasticLine.queue.length,3);
  assert(g.items.some(s=>!s.gone&&s.kind===0&&Math.abs(s.body.position.x-50)<.5));g.persist();assert(migrate.get(key+'-v102.6-industry-backup')===raw);
  r.tick(240);assert.equal(g.save.cash,old.cash+70+10+18);g.persist();
  r=await boot(migrate,()=>.43,'?playtest=1',true);r.tick(150);assert.equal(r.runtime.save.cash,old.cash+98);
  const blocked=JSON.parse(raw);blocked.shift.items=[['loose',5,157,.4,-30.5]];const keep=await boot(new Map([[key,JSON.stringify(blocked)]]),()=>.43,'?playtest=1',true);
  assert(!keep.runtime.productionLayout.industry);assert.equal(keep.runtime.cSite.fiber.x,70.75);assert(keep.runtime.items.some(s=>s.kind===5&&!s.gone&&Math.abs(s.body.position.x-157)<.5));
  console.log('PASS C separated production, real long connector drive, ordering, magnet and carrier to Kfz bed, paper/plastic, reload and legacy migration');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
