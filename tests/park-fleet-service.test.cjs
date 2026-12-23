const assert=require('node:assert/strict'),esbuild=require('esbuild'),api={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './park-fleet-service';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api,require);
const {FleetService,SERVICE_SPECS}=api.exports;
const s=new FleetService();for(const k of Object.keys(SERVICE_SPECS)){assert.equal(s.state(k).fuel,SERVICE_SPECS[k].tank);assert.equal(s.state(k).condition,100);}
for(let i=0;i<10;i++)s.travel('van',100);
assert(Math.abs(s.state('van').fuel-48)<1e-9);assert(Math.abs(s.state('van').condition-98.8)<1e-9);assert.equal(s.state('van').metres,1000);
assert.equal(s.state('truck').metres,0);assert.equal(s.refuelCost('van'),24);assert.equal(s.repairCost('van'),3);
assert.equal(s.refuel('van',6),6);assert.equal(s.refuelCost('van'),18);assert.equal(s.repair('van',1),1);assert.equal(s.repairCost('van'),2);
const state=s.snapshot();assert.deepEqual(new FleetService(state).snapshot(),state);
s.travel('van',Infinity);s.travel('van',-100);s.travel('van',5000);assert.deepEqual(s.snapshot(),state);
for(let i=0;i<600;i++)s.travel('van',100);assert.equal(s.state('van').fuel,0);assert(s.factor('van')>0&&s.factor('van')<1);
assert.equal(s.refuel('van',0),0);assert.equal(s.refuel('van',1),1);assert(s.state('van').fuel>0);
assert.equal(s.refuel('van',999),119);assert.equal(s.state('van').fuel,60);
assert(s.repair('van',999)>0);assert.equal(s.state('van').condition,100);assert.equal(s.factor('van'),1);
const bad={...state,vehicles:{...state.vehicles,van:{fuel:-1,condition:100,metres:0}}};assert.equal(new FleetService(bad).state('van').fuel,60);
console.log('PASS actual-distance consumption, independent owned vehicle states, costs, partial payment, reload, no teleport cost and emergency crawl');
