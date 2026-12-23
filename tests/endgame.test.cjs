const assert=require('node:assert/strict');
const vm=require('node:vm');
const {buildSync}=require('esbuild');
const bundled=buildSync({entryPoints:[require('node:path').join(__dirname,'../src/endgame.ts')],bundle:true,platform:'node',format:'cjs',external:['three'],write:false}).outputFiles[0].text;
const context={module:{exports:{}},exports:{},require};context.exports=context.module.exports;vm.runInNewContext(bundled,context);
const {Endgame,CUSTOMER_SITES,outsideDistanceKm,ENDGAME_UPGRADES,ROAD_VEHICLES,AUTO_ROUTE_SECONDS,AUTO_ROUTE_REWARD}=context.module.exports;
const json=v=>JSON.parse(JSON.stringify(v));
const seconds=(game,n)=>{let revenue=0;while(n-->0)revenue+=game.tick(1);return revenue;};
const fresh=new Endgame();
assert.equal(fresh.roadLicense,false);assert.equal(fresh.offers.length,0);assert.equal(fresh.vehicles.length,0);
assert.equal(fresh.purchase('roadLicense',999,false),0);
assert.equal(fresh.purchase('roadLicense',149,true),0);
assert.equal(fresh.purchase('roadLicense',150,true),ENDGAME_UPGRADES.roadLicense.cost);
assert.deepEqual(json(fresh.vehicles),['van']);assert.equal(fresh.offers.length,4);
assert.equal(fresh.purchase('roadLicense',999,true),0);
assert(fresh.offers.every(o=>o.vehicle==='van'&&o.site!=='satellite'));
for(const o of fresh.offers){assert(o.amount>0&&o.amount<=ROAD_VEHICLES[o.vehicle].capacity);assert(o.reward>0);assert(o.distanceKm===outsideDistanceKm(o.site));assert(CUSTOMER_SITES.some(s=>s.id===o.site));}
let rejected=fresh.offers[0].id;
assert(fresh.reject(rejected));assert.equal(fresh.reject(rejected),false);assert.equal(fresh.offers.length,3);
let resumed=new Endgame(json(fresh.snapshot()));
assert.equal(resumed.offers.length,3);assert(!resumed.offers.some(o=>o.id===rejected));
seconds(resumed,74);assert.equal(resumed.offers.length,3);assert.equal(resumed.tick(1),0);
assert.equal(resumed.offers.length,4);assert(!resumed.offers.some(o=>o.id===rejected));
const first=resumed.offers[0];
assert.equal(resumed.accept(first.id,'tow'),false);
assert(resumed.accept(first.id,first.vehicle));
assert.equal(resumed.reject(first.id),false);assert.equal(resumed.accept(resumed.offers[0].id,'van'),false);
assert.equal(resumed.deliverAtFactory('van'),0);
assert.equal(resumed.loadAtSite('satellite','van'),false);assert.equal(resumed.loadAtSite(first.site,'truck'),false);
resumed=new Endgame(json(resumed.snapshot()));assert.equal(resumed.active.phase,'accepted');
assert(resumed.loadAtSite(first.site,first.vehicle));assert(!resumed.loadAtSite(first.site,first.vehicle));
assert.equal(resumed.deliverAtFactory('truck'),0);
resumed=new Endgame(json(resumed.snapshot()));assert.equal(resumed.active.phase,'loaded');
assert.equal(resumed.deliverAtFactory(first.vehicle),first.reward);assert.equal(resumed.manualCompleted,1);assert.equal(resumed.manualRevenue,first.reward);
resumed=new Endgame(json(resumed.snapshot()));assert.equal(resumed.deliverAtFactory(first.vehicle),0);assert.equal(resumed.manualRevenue,first.reward);
assert.equal(resumed.purchase('driver',999,true),0);assert.equal(resumed.purchase('satellite',999,true),0);
for(const v of ['tow','flatbed','truck'])assert.equal(resumed.purchase(v,999,true),ENDGAME_UPGRADES[v].cost);
assert.equal(resumed.purchase('autoRoute',999,true),0);
for(let i=1;i<5;i++){
 if(!resumed.offers.length)seconds(resumed,75);
 const o=resumed.offers[0];assert(resumed.accept(o.id,o.vehicle));assert(resumed.loadAtSite(o.site,o.vehicle));assert.equal(resumed.deliverAtFactory(o.vehicle),o.reward);seconds(resumed,75);
}
assert.equal(resumed.manualCompleted,5);
assert.equal(resumed.purchase('driver',999,true),ENDGAME_UPGRADES.driver.cost);
assert.equal(resumed.purchase('satellite',999,true),ENDGAME_UPGRADES.satellite.cost);
assert.equal(resumed.purchase('autoRoute',999,true),ENDGAME_UPGRADES.autoRoute.cost);
assert.equal(seconds(resumed,200),0,'purchased automation stays disabled until started');
assert(resumed.setAutomation(true));
assert.equal(seconds(resumed,AUTO_ROUTE_SECONDS-5),0);assert.equal(resumed.autoRemaining,5);
resumed=new Endgame(json(resumed.snapshot()));assert.equal(resumed.autoRemaining,5);
assert.equal(resumed.autoRevenue,0,'reload never gives offline income');
resumed.setAutomation(false);assert.equal(seconds(resumed,100),0);assert.equal(resumed.autoRemaining,5);
resumed.setAutomation(true);assert.equal(seconds(resumed,4),0);assert.equal(resumed.tick(1),AUTO_ROUTE_REWARD);assert.equal(resumed.autoCompleted,1);
resumed=new Endgame(json(resumed.snapshot()));assert.equal(resumed.tick(1),0);assert.equal(resumed.autoRevenue,AUTO_ROUTE_REWARD);
assert(AUTO_ROUTE_REWARD<resumed.offers[0].reward,'automated payout lower than manual');
assert.equal(resumed.tick(NaN),0);assert.equal(resumed.tick(Infinity),0);
const invalid=json(resumed.snapshot());invalid.active={serial:99999999,template:0,phase:'loaded'};
assert.equal(new Endgame(invalid).roadLicense,false,'invalid endgame object isolated/reset rather than giving fake pay');
const test=new Endgame(undefined,true);assert(test.roadLicense&&test.satellite&&test.driver&&test.autoRoute);assert.equal(test.manualCompleted,0);
assert.deepEqual(json(test.vehicles),['van','tow','flatbed','truck']);
assert.equal(new Set(test.offers.map(o=>o.vehicle)).size,4,'playtest presents each owned vehicle class');
assert.equal(new Endgame(json(test.snapshot())).roadLicense,false,'test unlocks are not imported as a legitimate normal progression');
assert(new Endgame(json(test.snapshot()),true).autoRoute);
console.log('PASS: license gating, rotating offer cooldown/reload, exact site and vehicle, once-only manual delivery, all manual business gates, paused/time-only automation and one-time scheduled payout across reload, validated save, isolated playtest');
{
 const gated=new Endgame();gated.purchase('roadLicense',999,true);gated.purchase('truck',999,true);
 const scan=(game,n)=>{const ids=new Set();for(let i=0;i<n;i++){for(const o of game.offers){ids.add(o.site);game.reject(o.id);}game.tick(60);game.tick(15);}return ids;};
 const before=scan(gated,12);assert(!before.has('farm')&&!before.has('tradepark'));
 let old=json(gated.snapshot());old.manualCompleted=4;old.manualRevenue=350;old.cursor=21;old.offers=[];old.refreshRemaining=0;
 const imported=new Endgame(old);assert(imported.roadLicense);assert.equal(imported.manualRevenue,350);assert(imported.purchase('satellite',999,true));
 const newSites=scan(imported,12);assert(newSites.has('farm')&&newSites.has('tradepark'));assert.equal(imported.manualRevenue,350);
 // Old template #21 stays residential bio even when the new templates exist.
 old=json(imported.snapshot());old.offers=[];old.active={serial:old.serial+1,template:21,phase:'loaded'};old.serial++;const existing=new Endgame(old);
 assert.equal(existing.active.site,'residential');assert.equal(existing.active.material,'bio');assert.equal(existing.active.reward,155);
 console.log('PASS new districts gated by existing satellite purchase, legacy template indices and completed earnings preserved');
}
{
 // Prefer precisely one focused offer at the normal refresh, never
 // creating a fifth slot or bypassing the existing 75-second cooldown.
 const e=new Endgame(undefined,true);e.setOfferPriority([{site:'farm',material:'bio'}]);
 for(const o of [...e.offers])assert(e.reject(o.id));
 assert.equal(e.offers.length,0);e.tick(60);assert.equal(e.offers.length,0);e.tick(15);assert.equal(e.offers.length,4);assert.equal(e.offers[0].site,'farm');assert.equal(e.offers[0].material,'bio');
 assert.equal(new Set(e.offers.map(o=>o.id)).size,4);const prior=e.offers.map(o=>o.id);e.setOfferPriority([]);assert.deepEqual(e.offers.map(o=>o.id),prior);
 console.log('PASS optional preferred offer only at regular refresh, 4-slot limit and ordinary offers unchanged');
}
