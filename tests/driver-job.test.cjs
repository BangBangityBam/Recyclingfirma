const assert=require('node:assert/strict');
const vm=require('node:vm');
const {buildSync}=require('esbuild');
const bundled=buildSync({entryPoints:[require('node:path').join(__dirname,'../src/endgame.ts')],bundle:true,platform:'node',format:'cjs',external:['three'],write:false}).outputFiles[0].text;
const context={module:{exports:{}},exports:{},require};context.exports=context.module.exports;vm.runInNewContext(bundled,context);
const {Endgame,driverNetReward,AUTO_ROUTE_REWARD,AUTO_ROUTE_SECONDS}=context.module.exports;
const json=v=>JSON.parse(JSON.stringify(v));
let game=new Endgame();game.purchase('roadLicense',150,true);
assert(!game.canDispatch(game.offers[0].id));assert(!game.dispatch(game.offers[0].id));
const oldSave=json(game.snapshot());delete oldSave.driverCompleted;delete oldSave.driverRevenue;delete oldSave.driverJob;
game=new Endgame(oldSave);assert(game.roadLicense);assert.equal(game.driverCompleted,0);assert.equal(game.driverJob,null);
// All unlocked only on a separated playtest profile.
game=new Endgame(undefined,true);
const [manual,delegated,third]=game.offers;
assert(game.accept(manual.id,manual.vehicle));
assert.equal(game.driverNetReward(delegated.id),Math.floor(delegated.reward*.60));
assert(game.canDispatch(delegated.id));assert(game.dispatch(delegated.id));assert(!game.canDispatch(third.id));assert(!game.dispatch(third.id));assert(!game.reject(delegated.id));
assert.equal(game.active.id,manual.id);assert.equal(game.driverJob.phase,'outbound');
assert.equal(game.driverJob.netReward,driverNetReward(delegated.reward));assert(game.driverJob.duration>20);
let job=game.driverJob;
assert.equal(game.tickDriver(30,false),0);assert.equal(game.driverJob.remaining,job.duration);
assert.equal(game.tickDriver(0,true),0);assert.equal(game.tickDriver(NaN,true),0);
assert.equal(game.tickDriver(3,true),0);assert.equal(game.driverJob.remaining,job.duration-3);
game.setAutomation(true);
const saved=json(game.snapshot());
game=new Endgame(saved,true);assert.equal(game.driverJob.remaining,job.duration-3);assert.equal(game.active.id,manual.id);assert.equal(game.driverRevenue,0);
assert.equal(game.tickDriver(30,false),0);assert.equal(game.driverJob.remaining,job.duration-3);
const phases=new Set(),amount=game.driverJob.netReward;
assert(game.loadAtSite(manual.site,manual.vehicle));assert.equal(game.deliverAtFactory(manual.vehicle),manual.reward);
let scheduled=0;
for(let n=0;n<Math.ceil(job.duration)+3&&game.driverJob;n++){
 phases.add(game.driverJob.phase);
 // Ordinary gameplay also drives independent refresh/scheduled Lkw clocks.
 scheduled+=game.tick(1,true);
 assert(!game.offers.some(o=>o.site===delegated.site&&o.material===delegated.material&&o.vehicle===delegated.vehicle&&o.amount===delegated.amount));
 if(game.driverJob.remaining>1){assert.equal(game.tickDriver(1,true),0);}
 else{assert.equal(game.tickDriver(1,true),amount);}
}
assert.deepEqual([...phases],['outbound','loading','returning','unloading']);
assert.equal(game.driverJob,null);assert.equal(game.driverCompleted,1);assert.equal(game.driverRevenue,amount);assert.equal(game.manualCompleted,1);assert.equal(game.manualRevenue,manual.reward);
assert.equal(game.autoRevenue,scheduled);assert.equal(scheduled,AUTO_ROUTE_REWARD*Math.floor((Math.ceil(job.duration-3))/AUTO_ROUTE_SECONDS));
game=new Endgame(json(game.snapshot()),true);assert.equal(game.tickDriver(999,true),0);assert.equal(game.driverRevenue,amount);
assert(game.canDispatch(game.offers[0].id));assert(game.dispatch(game.offers[0].id));
const invalid=json(game.snapshot());invalid.driverJob.remaining=9999999;
assert.equal(new Endgame(invalid,true).driverJob,null,'reject malformed timer');
console.log('PASS: normal old saves and unlock gating, per-offer dispatch, independent self-drive+delegated+scheduled routes, paused/blocked time, reload at partial trip, all physical trip phases, one-time reduced payout and separate ledger');
