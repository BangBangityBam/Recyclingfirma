const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {freightHubs,yardReceiving,logisticsStockNear,hubLoad,aimedHub,vanSpace,vehicleClearOfHelper,driveUnload,transportTarget,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--yard-logistics-game';
const branch=String.raw`
 if(process.argv[2]==='--yard-logistics-game'){
  releaseAudio();releaseLateSound();const store=new Map();let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
  const u=g.utility;u.setBed(true);u.setPickup(false);
  function order(hub){g.pos.set(hub.panel.x,0,hub.panel.z+1.7);r.face(hub.panel.x,1.03,hub.panel.z);assert.equal(g.aimedHub()?.b.name,hub.b.name);const before=new Set(g.items);r.byId('action').onclick();return g.items.filter(s=>!before.has(s));}
  function go(x,z,reverse=false){
   let count=0;while(Math.hypot(x-u.model.position.x,z-u.model.position.z)>0.9&&count++<2500){
    const p=u.model.position,yaw=u.model.rotation.y,dist=Math.hypot(x-p.x,z-p.z),heading=Math.atan2(p.x-x,p.z-z)+(reverse?Math.PI:0),err=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw));
    u.update(.06,(reverse?-1:1)*Math.min(.6,dist/4,Math.abs(err)>.55?.25:.65),Math.max(-1,Math.min(1,(reverse?1:-1)*err*2.7)),g.vanSpace,g.vehicleClearOfHelper);
   }assert(count<2500,'stuck approaching '+[x,z]+' actual '+u.model.position.toArray());for(let j=0;j<40;j++)u.update(.05,0,0,g.vanSpace,g.vehicleClearOfHelper);
  }
  const [a,b]=g.freightHubs;
  for(const hub of [a,b]){
   assert(!g.obstacles.allows(hub.panel.x,hub.panel.z,.15));
   assert(!g.yardInside(hub.park.x,hub.park.z,false,0,false,false));
   for(let z=hub.park.z;Math.abs(z-hub.b.approach.z)>.15;z+=Math.sign(hub.b.approach.z-z)*.15)assert(g.obstacles.allows(hub.park.x,z,1.05),'hub approach blocked');
   const incoming=order(hub);assert(incoming.length>=8);assert.equal(order(hub).length,0,'must not stack duplicate delivery');assert(incoming.every(s=>g.logisticsStockNear(hub.b,s.body.position.x,s.body.position.z)));
   const target=g.transportTarget();assert.equal(target.name,hub.b.name);
   const startX=hub===a?18:40;u.driving=true;u.model.position.set(startX,0,6.85);u.model.rotation.y=hub===a?0:Math.PI;u.speed=0;g.fitObstacles();
   go(startX,hub.b.approach.z);go(hub.b.approach.x,hub.b.approach.z);go(hub.park.x,hub.park.z);
   assert.equal(g.hubLoad()?.b.name,hub.b.name);
   // Stop at actual parking point (within the driven parking envelope) and load.
   r.tick(2);g.driveUnload();assert(u.cargo.length>0,'no cargo at new hub');assert(u.cargo.some(s=>incoming.includes(s)));
   const route=g.routeTo({x:startX,z:6.85},hub.park,0);assert(route.viaGate&&route.metres>20);
   const returnRoute=g.routeTo(hub.park,{x:0,z:-3},0);assert.equal(returnRoute.next.x,hub.b.approach.x);assert.equal(returnRoute.next.z,hub.b.approach.z);
   go(hub.b.approach.x,hub.b.approach.z,true);go(startX,hub.b.approach.z);go(startX,6.85);
   // Remove only test cargo, then verify second independently and reload last.
   if(hub===a){for(const s of [...incoming]){if(!s.gone){s.gone=true;g.phys.removeBody(s.body);g.scene.remove(s.mesh);}}u.cargo.length=0;u.driving=false;}
  }
  const cargo=u.cargo.length;assert(cargo>0);g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;assert.equal(g.utility.cargo.length,cargo);
  console.log('PASS off-spine A/B real ordering panels, gated yard vehicle routes, physical loading and cargo reload');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
