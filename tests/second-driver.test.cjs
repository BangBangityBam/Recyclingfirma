const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}};new Function('module','require',esbuild.buildSync({entryPoints:['src/endgame.ts'],bundle:true,platform:'node',write:false}).outputFiles[0].text)(api,require);
const {Endgame}=api.exports;
let e=new Endgame();e.purchase('roadLicense',1000,true);assert(!e.secondDriver);assert(!e.canPurchase('secondDriver',1000,true));
let seed=new Endgame(undefined,true).snapshot();seed.manualCompleted=5;seed.driverCompleted=3;seed.secondDriver=false;
e=new Endgame(seed);assert.equal(e.purchase('secondDriver',319,true),0);assert.equal(e.purchase('secondDriver',320,true),320);assert(e.secondDriver);
seed=e.snapshot();seed.offers=[];seed.serial=24;seed.driverQueue=[{serial:21,template:0},{serial:22,template:5},{serial:23,template:11}];seed.refreshRemaining=75;
e=new Endgame(seed);assert(e.startQueued(true,1));assert(!e.startQueued(true,2),'same site head reserved');assert.equal(e.nextQueued.id,'customer-22');
let paid=0;while(e.driverJob)paid+=e.tickDriver(60,true,1);assert(e.startQueued(true,2));assert(e.startQueued(true,1));assert.notEqual(e.driverJob.site,e.secondDriverJob.site);
const mid=e.snapshot();e=new Endgame(mid);assert.equal(e.driverJob.id,'customer-23');assert.equal(e.secondDriverJob.id,'customer-22');assert.equal(e.tickDriver(60,false,2),0);assert.equal(e.secondDriverJob.remaining,mid.secondDriverJob.remaining);
while(e.driverJob||e.secondDriverJob){paid+=e.tickDriver(60,true,1);paid+=e.tickDriver(60,true,2);}
assert.equal(e.driverCompleted,6);assert.equal(e.driverRevenue,paid);assert.equal(e.tickDriver(60,true,2),0);
let bad=JSON.parse(JSON.stringify(mid));bad.secondDriverJob.remaining=100000000;const restored=new Endgame(bad);assert.equal(restored.driverJob.id,'customer-23');assert(!restored.secondDriverJob);
delete mid.secondDriver;delete mid.secondDriverJob;const migrated=new Endgame(mid);assert(!migrated.secondDriver);assert.equal(migrated.driverJob.id,'customer-23');
console.log('PASS optional progression, same-site FIFO reservation, two unique jobs, blocked time, save and malformed extension isolation, legacy save');
