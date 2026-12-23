const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,warehouseMode,PARK_RESEARCH,PARK_RESEARCH_BENCH,PARK_PLANTS,empire,roadFleet,roadStrict,roadSpace,toggleRoadDrive,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--park-research-game';
const branch=String.raw`
 if(process.argv[2]==='--park-research-game'){
  releaseAudio();releaseLateSound();const store=new Map(),key='recyclinghalle-playtest-01';
  let r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const quiet=()=>{g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;};quiet();
  const lab=g.PARK_RESEARCH;
  function open(m='research'){const p=m==='research'?lab:g.PARK_PLANTS[m].panel;g.pos.set(p.x,0,p.z+2);r.face(p.x,1.44,p.z);assert.equal(g.warehouseMode(),m);r.byId('action').onclick();}
  function row(name){const x=r.byId('parkWarehouse').children.find(e=>e.tag==='article'&&e.children[0].textContent===name);assert(x,name);return x;}
  function btn(name,label){const b=row(name).children.find(e=>e.tag==='button'&&e.textContent.includes(label));assert(b,label);return b;}
  const titles=['Automatische Aufbereitung','Automatische Fertigung','Intelligente Energieeinspeisung'];
  open();assert(btn(titles[0],'Forschung starten').disabled);r.byId('jobBack').onclick();
  const f=g.roadFleet;assert(f.restore({type:'truck',x:lab.x,z:-384,yaw:0,cargo:null},g.roadStrict));g.fitObstacles();
  const pose=f.pose;g.pos.set(pose.x+f.spec.width/2+.60,0,pose.z+f.spec.seatZ);assert(g.toggleRoadDrive()&&f.driving);
  for(let count=0;count<3000&&f.pose.z>-407;count++)f.update(.1,.65,0,g.roadSpace);assert(f.pose.z<=-407);for(let k=0;k<50;k++)f.update(.1,0,0,g.roadSpace);assert(g.toggleRoadDrive()&&!f.driving);
  assert(!g.obstacles.allows(g.PARK_RESEARCH_BENCH.x,g.PARK_RESEARCH_BENCH.z,.2));
  // Use the exact production state machines, not mock product counters.
  let sampleID=900;
  function sample(m,n=1){assert(g.warehouse.receive({id:'customer-'+sampleID++,material:m,amount:n},'driver'));assert(g.warehouse.stagePlant(m,n));for(let i=0;i<n;i++){assert(g.warehouse.startPlantFirst(m));assert(g.warehouse.tickPlants(12));assert(g.warehouse.startPlantSecond(m));assert(g.warehouse.tickPlants(12));}}
  sample('glass',2);sample('electronics');sample('rubble');sample('tires');sample('bio');
  const cash=g.save.cash;open();assert(!btn(titles[0],'Forschung starten').disabled);btn(titles[0],'Forschung starten').onclick();assert.equal(g.warehouse.research.active.left,20);assert.equal(g.warehouse.plant('glass').researchUsed,1);assert(btn(titles[1],'Forschung starten').disabled);
  r.tick(3,2000);assert.equal(g.warehouse.research.active.left,20);r.byId('jobBack').onclick();r.tick(5,2000);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert(g.warehouse.research.active.left>9.9&&g.warehouse.research.active.left<10.1);r.tick(5,2000);assert.equal(g.warehouse.research.owned,1);assert.equal(g.save.cash,cash);
  assert(!g.warehouse.autoEnabled(0,'glass'));open();btn(titles[0],'Glasrecycling · AUS').onclick();assert(g.warehouse.autoEnabled(0,'glass'));r.byId('jobBack').onclick();
  assert(g.warehouse.receive({id:'customer-950',material:'glass',amount:3},'driver'));assert(g.warehouse.stagePlant('glass',3));r.tick(1);assert.equal(g.warehouse.plant('glass').firstLeft,7);
  r.tick(4,2000);assert.equal(g.warehouse.plant('glass').queue,2);assert(g.warehouse.plant('glass').firstLeft>0);
  open('glass');const toggle=r.byId('parkWarehouse').children.find(e=>e.tag==='button'&&e.textContent==='Automatische Aufbereitung · AN');assert(toggle);toggle.onclick();r.byId('jobBack').onclick();r.tick(4,2000);assert.equal(g.warehouse.plant('glass').queue,1);assert.equal(g.warehouse.plant('glass').firstLeft,0);
  open();btn(titles[1],'Forschung starten').onclick();r.byId('jobBack').onclick();r.tick(12,2000);assert.equal(g.warehouse.research.owned,3);
  open();btn(titles[1],'Glasrecycling · AUS').onclick();r.byId('jobBack').onclick();r.tick(1);assert.equal(g.warehouse.plant('glass').secondLeft,9);r.tick(5,2000);assert(g.warehouse.plant('glass').products>=2);assert.equal(g.warehouse.plant('glass').sold,0);
  open();btn(titles[2],'Forschung starten').onclick();r.byId('jobBack').onclick();r.tick(9,2000);assert.equal(g.warehouse.research.owned,7);assert(!g.warehouse.research.autoEnergy);
  open();btn(titles[2],'Biomüll / Kompost / Biogas · AUS').onclick();r.byId('jobBack').onclick();r.tick(1);assert.equal(g.warehouse.plant('bio').energyJob.left,5);
  g.persist();r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();r.tick(3,2000);assert.equal(g.save.cash,cash+7);assert.equal(g.warehouse.plant('bio').energyPaid,1);g.persist();
  r=await boot(store,()=>.43,'?playtest=1',true);g=r.runtime;quiet();r.tick(3,2000);assert.equal(g.save.cash,cash+7);assert.equal(g.warehouse.research.owned,7);assert(g.warehouse.autoEnabled(1,'glass'));
  // Legacy nonempty V102.15 snapshot, no research yet.
  const old=JSON.parse(store.get(key)),w=old.parkWarehouse;delete w.research;
  for(const p of Object.values(w.plants)){p.products+=(p.researchUsed??0);delete p.researchUsed;}
  const raw=JSON.stringify(old),migration=new Map([[key,raw]]);r=await boot(migration,()=>.43,'?playtest=1',true);g=r.runtime;quiet();assert.equal(g.warehouse.research.owned,0);assert(!g.warehouse.autoEnabled(1,'glass'));assert(g.warehouse.plant('glass').products>1);g.persist();assert.equal(migration.get(key+'-v102.15-research-backup'),raw);
  console.log('PASS actual lab approach, earned sample research, all three unlocked automation features, old manually controlled save, pause/reload and 0.5 FPS');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
