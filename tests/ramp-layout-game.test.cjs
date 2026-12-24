const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {rampLayout,dockStop,docks,insidePad,dockAimed,lineAimed,clearRampWait:()=>{yardArrival.restore(now,0);depotReady=0;industryReady=0;},');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--ramp-layout-game';
const branch=String.raw`
 if(process.argv[2]==='--ramp-layout-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
  g.save.yardLines=0;
  assert(g.rampLayout.every(Boolean));const u=g.utility;u.setBed(true);u.setPickup(false);
  const clear=(s)=>{if(!s.gone){s.gone=true;g.scene.remove(s.mesh);g.phys.removeBody(s.body);}};
  function go(x,z,reverse=false){
   let count=0;while(Math.hypot(x-u.model.position.x,z-u.model.position.z)>.50&&count++<3000){
    const p=u.model.position,yaw=u.model.rotation.y,dist=Math.hypot(x-p.x,z-p.z),heading=Math.atan2(p.x-x,p.z-z)+(reverse?Math.PI:0),err=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw));
    u.update(.06,(reverse?-1:1)*(reverse?Math.min(.55,dist/3,Math.abs(err)>.55?.24:.55):Math.min(.10,dist/12,Math.abs(err)>.55?.04:.10)),Math.max(-1,Math.min(1,(reverse?1:-1)*err*2.7)),g.vanSpace,g.vehicleClearOfHelper);
   }assert(count<3000,'stuck approaching '+[x,z]+' actual '+u.model.position.toArray());for(let j=0;j<40;j++)u.update(.05,0,0,g.vanSpace,g.vehicleClearOfHelper);
  }
  const reports=[];
  for(const l of g.lines){
   const d=l.dock,p=g.dockStop(d),side=Math.sign(d.roadZ-d.z);
   assert(d.relocated);assert(!g.obstacles.allows(d.x+2.5,d.z,.1));assert(!g.obstacles.allows(d.x-3,d.z,.1));
   for(const t of [-1,0,1]){
    assert(g.obstacles.allows(d.legacyX+t*2,d.legacyZ,.40),'former ramp obstructs old road '+d.label);
    assert(g.yardInside(d.x,d.z,true,.30,true,true));assert(g.obstacles.allows(d.x,d.z,.8));
   }
   // Start on its actual transverse road; drive and turn into the apron.
   u.driving=false;u.model.position.set(d.x-5,0,d.roadZ);u.model.rotation.y=-Math.PI/2;u.speed=0;g.fitObstacles();
   g.pos.set(d.x+2.5,0,d.z+side*1.6);r.face(d.x+2.5,1.15,d.z);assert.equal(g.dockAimed()?.label,d.label);
   g.clearRampWait();r.byId('action').onclick();r.tick(55);const items=g.padStock(l);assert.equal(items.length,8,'actual delivery '+d.label);
   const stockBefore=g.items.filter(s=>!s.gone).length;r.byId('action').onclick();assert.equal(g.items.filter(s=>!s.gone).length,stockBefore,'duplicate delivery');
   // Process a real batch using the real processing console (mixed can be
   // processed continuously, A is manual, C selects only one line).
   g.pos.set(d.x-2.5,0,d.z+side*1.6);r.face(d.x-2.5,1.15,d.z);assert.equal(g.lineAimed()?.id,l.id);
   const money=g.save.cash;r.byId('action').onclick();r.tick(Math.ceil((l.seconds+.6)*60));assert(g.save.cash>money,'actual ramp processing '+d.label);
   g.save.yardLines=0;
   // Drive into the marked position and back out through the real corridor.
   u.driving=true;go(d.x,d.roadZ);go(p.x,p.z);r.tick(2);
   assert(Math.hypot(u.model.position.x-p.x,u.model.position.z-p.z)<.8);
   const guide=g.transportTarget();assert(guide.name.includes(d.label),'route should target real ramp '+d.label+' '+guide.name);
   // C3 raw plastic is deliberately not normal van freight, a crane/hand
   // handles it; the other eight ramps' compatible loose freight is loaded.
   r.byId('drop').onclick();const loaded=u.cargo.filter(s=>items.includes(s)).length;
   if(l.id!==8)assert(loaded>0,'no cargo at marked bay '+d.label);else assert(!loaded);
   go(d.x,d.roadZ,true);u.driving=false;
   for(const s of items)clear(s);u.cargo.length=0;
   reports.push(d.label+':'+loaded);
  }
  u.model.position.set(15.68,0,7.73);u.speed=0;g.fitObstacles();
  // Driving guidance from each district entrance reaches the new bay
  // along actually clear road segments with a vehicle-sized clearance.
  for(const d of g.docks){
   const {lot,exit}=d.sector,goal=g.dockStop(d),origin=d.sector.key==='industry'?{x:119.08,z:7.5}:{x:exit.x,z:lot.z+lot.d*(d.sector.key==='yard'?.91:.09)};
   let p=origin,count=0;
   while(Math.hypot(p.x-goal.x,p.z-goal.z)>1.8&&count++<12){
    const next=g.routeTo(p,goal,0).next,dist=Math.hypot(next.x-p.x,next.z-p.z);
    assert(dist>0.01,'route stalls '+d.label);
    for(let t=0;t<=1;t+=.035){const x=p.x+(next.x-p.x)*t,z=p.z+(next.z-p.z)*t;assert(g.yardInside(x,z,true,.85,true,true)&&g.obstacles.allows(x,z,.85),'route obstructed '+d.label+' '+[x,z]);}
    p=next;
   }assert(count<12,'route cycles '+d.label);
  }
  g.persist();const old=JSON.parse(store.get(key));delete old.rampLayout;old.shift.player=[-7,5,0];old.shift.utility=[15.68,7.73,0];old.shift.items=g.docks.map((d,i)=>['loose',i===8?6:0,d.legacyX,.35,d.legacyZ]);
  // Explicit new-position conflict: one ramp keeps old location; the
  // remaining eight carry old loose stock to the corresponding new docks.
  const conflict=g.docks[1];old.shift.items.push(['loose',5,conflict.x,.3,conflict.z]);const raw=JSON.stringify(old);
  const migrate=new Map([[key,raw]]);r=await boot(migrate,()=>.43,'?playtest=1',true);g=r.runtime;
  assert(!g.rampLayout[1]);assert(g.rampLayout.filter(Boolean).length===8);
  for(const d of g.docks)assert(g.items.some(s=>!s.gone&&Math.hypot(s.body.position.x-d.x,s.body.position.z-d.z)<.32),'lost old dock stock '+d.label);
  assert(g.items.some(s=>!s.gone&&s.kind===5&&Math.abs(s.body.position.x-conflict.x)<.4&&Math.abs(s.body.position.z-conflict.z)<.4));
  g.persist();assert(migrate.get(key+'-v102.7-ramp-backup')===raw);const cash=g.save.cash;
  r=await boot(migrate,()=>.43,'?playtest=1',true);assert.equal(r.runtime.save.cash,cash);assert(!r.runtime.rampLayout[1]);
  console.log('PASS all nine dedicated ramps, real orders, processing, vehicle parking/loading and reversing, migration '+reports.join(' '));return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
