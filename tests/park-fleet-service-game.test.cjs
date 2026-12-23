const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {fleetService,serviceAvailable,warehouseMode,PARK_SERVICE_PANEL,PARK_SERVICE_BAY,PARK_FUEL_PUMP,roadFleet,roadStrict,tickRoadFleet,toggleRoadDrive,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-fleet-service-game';
const branch=String.raw`
 if(process.argv[2]==='--park-fleet-service-game'){
  releaseAudio();releaseLateSound();const store=new Map();
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
  const bay=g.PARK_SERVICE_BAY,panel=g.PARK_SERVICE_PANEL,pump=g.PARK_FUEL_PUMP;
  assert(!g.obstacles.allows(pump.x,pump.z,.15));assert(g.obstacles.allows(bay.x,bay.z,.9));assert(g.obstacles.allows(bay.x,-384,1.3));
  let f=g.roadFleet;assert(f.restore({type:'van',x:bay.x,z:-384,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();
  const fresh=g.fleetService.state('van');g.pos.set(bay.x+2,0,-384+f.spec.seatZ);assert(g.toggleRoadDrive()&&f.driving);
  let i=0;while(f.pose.z>bay.z+1&&i++<1000)g.tickRoadFleet(.1,.1,7.275/f.spec.maxSpeed,0);assert(i<1000);
  for(let j=0;j<60&&Math.abs(f.speed)>.08;j++)g.tickRoadFleet(.1,.1,0,0);
  assert(g.toggleRoadDrive()&&!f.driving);
  const used=g.fleetService.state('van');assert(used.metres>15&&used.fuel<fresh.fuel&&used.condition<100);
  assert.equal(g.fleetService.state('truck').metres,0);
  for(let j=0;j<30;j++)g.tickRoadFleet(.1,.1,0,0);assert.equal(JSON.stringify(g.fleetService.state('van')),JSON.stringify(used));
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;f=g.roadFleet;assert.equal(JSON.stringify(g.fleetService.state('van')),JSON.stringify(used));
  g.pos.set(panel.x,0,panel.z+1.65);r.face(panel.x,1.44,panel.z);assert.equal(g.warehouseMode(),'service');assert(g.serviceAvailable());
  const fuelCost=g.fleetService.refuelCost('van'),repairCost=g.fleetService.repairCost('van'),cash=g.save.cash;
  r.byId('action').onclick();assert(r.byId('jobMenu').open);
  const button=(starts)=>r.byId('parkWarehouse').children.find(e=>e.textContent.startsWith(starts));
  assert(!button('Tanken').disabled);button('Tanken').onclick();assert.equal(g.save.cash,cash-fuelCost);
  assert(!button('Reparieren').disabled);button('Reparieren').onclick();assert.equal(g.save.cash,cash-fuelCost-repairCost);
  assert(button('Tanken').disabled&&button('Reparieren').disabled);
  r.byId('jobBack').onclick();g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;
  assert.equal(g.fleetService.state('van').fuel,60);assert.equal(g.fleetService.state('van').condition,100);assert.equal(g.fleetService.state('van').metres,used.metres);
  g.pos.set(0,0,4);assert(!g.serviceAvailable());
  console.log('PASS real active vehicle motion, fuel/wear saved per type, actual service panel with paid one-time refuel and repair, no remote servicing');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
