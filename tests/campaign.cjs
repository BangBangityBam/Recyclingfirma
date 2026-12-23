// Fresh profile, simulated seconds. No test saves, grants, spawns or writes to the economy.
// The operator targets stations directly. Walks and aiming are approximated by action budgets.
const assert=require('node:assert/strict');
module.exports=async function campaign(boot){
 let seed=98,frames=0;
 const storage=new Map(),run=await boot(storage,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),'');
 const g=run.runtime,s=g.save,w=g.works;
 assert(!s.cash&&!s.sold&&!s.yard&&!s.depot&&!s.industry);
 const wait=seconds=>{const n=Math.round(seconds*30);run.tick(n);frames+=n;assert(frames<30*1800,'Campaign stuck');};
 const mark=name=>console.log(name,Math.round(frames/30),'seconds, cash',s.cash,'sold',s.sold,'production',w.made,'orders',w.orders);
 function buy(key){
  const i=g.offerings.findIndex(o=>o.key===key);
  g.pos.set(-7.35,0,.66);run.face(-9.25,1.53,.66);frames+=2;g.openShop();
  const card=run.byId('upgrades').children[i];
  assert(!card.disabled,key+': '+g.upgradeRequirements(key)+' cash '+s.cash);
  card.onclick();assert(s[key]);if(g.reveal.active)wait(2.6);else run.byId('close').onclick();
  mark(key);
 }
 const price=k=>g.offerings.find(o=>o.key===k).cost[0];
 function batch(paper){
  wait(6);
  for(let i=0;i<2;i++){
   let part=g.items.find(x=>!x.gone&&x.mode==='loose'&&x.material===(paper?'paper':'metal')&&x.volume===1&&x.mass<2);
   if(!part&&!paper){
    // A two-volume piece needs its own walk.
    part=g.items.find(x=>!x.gone&&x.mode==='loose'&&x.material==='metal'&&x.volume===2&&x.mass<=2);
    if(i)wait(6);
   }
   assert(part,'no hand-carriable stock');
   assert(paper?g.depositPaper(part):g.deposit(part));
  }
  wait(.8);if(paper)assert(g.launchPaper());else g.beginPress(true);
  wait(2.3);
 }
 while(s.cash<price('yard')||g.upgradeRequirements('yard').length){
  batch(s.earnedMetal>=8&&s.earnedPaper<6);
 }
 buy('yard');
 const extended=price('depot')>120;
 function craft(){
  if(!extended)return;
  if(w.orders<3)w.shipOrder(s);
  for(const i of [0,1,2])if(w.made[i]<[8,8,5][i])w.start(s,i);
 }
 function delivery(id){
  const l=g.lines[id];
  while(g.lineWait(l)>0){craft();wait(1)}
  g.supplyLine(l);assert.equal(g.padStock(l).length,8);
  if(l.tier&&!((s.yardLines>>id)&1))g.switchLine(l);
  wait(1);
  while(g.padStock(l).length){
   if(!l.tier&&!(s.yardLines&(1<<id)))g.switchLine(l);
   craft();wait(1);
  }
 }
 const varied=process.argv.includes('--jobs');
 function job(i,metal,paper){
  g.showJobBoard();run.byId('jobs').children[i].onclick();assert.equal(s.job,i+1);
  while(g.yardArrival.remaining(g.state().now)>0)wait(1);
  g.orderYard();
  for(let j=0;j<metal;j++)batch(false);
  for(let j=0;j<paper;j++)batch(true);
  assert(!s.job);mark('job '+(i+1));
 }
 if(varied)job(0,3,0);
 let turns=0;
 while(!s.utility||s.cash<price('depot')||g.upgradeRequirements('depot').length){
  delivery(extended?[0,1,2][turns++%3]:0);
  if(!s.utility&&s.cash>=price('utility'))buy('utility');
 }
 buy('depot');turns=0;
 if(varied){job(1,0,3);job(2,2,2);}
 while(!s.depotPressXL||s.cash<price('industry')||g.upgradeRequirements('industry').length){
  delivery(extended?[3,4,5][turns++%3]:3);
  for(const k of ['depotPress','depotPressXL'])if(!s[k]&&s.cash>=price(k))buy(k);
 }
 buy('industry');
 assert(JSON.parse(storage.get('recyclinghalle-01')).industry===1);
 if(!extended)return;
 // Run plastic production, replenish metal and paper as needed, complete the first eight orders.
 let selected=-1;
 while(w.turbines<3||w.orders<8||w.made[3]<10){
  const id=w.stock[2]<6&&w.made[3]<10?8:w.stock[0]<6?6:w.stock[1]<6?7:8;
  if(id!==selected){g.switchLine(g.lines[id]);selected=id;}
  if(w.orders<8)w.shipOrder(s);
  if(w.canBuild(s)&&w.orders>=8){assert(w.build(s));mark('wind '+w.turbines)}
  for(const [i,limit] of [44,39,31,10].entries()){
   if(w.made[i]<limit)w.start(s,i);
  }
  wait(1);
 }
 assert.equal(w.price(s,3),160);mark('master');
 // Sell one more generator, then verify the title after a real save/load.
 while(!w.stock[6]){for(const i of [0,1,2,3])if(w.stock[i+3]<2)w.start(s,i);wait(1)}
 assert.equal(w.sell(s,3),160);g.persist();
 const again=(await boot(storage,()=>.46,'')).runtime;
 assert.equal(again.works.price(again.save,3),160);assert.equal(again.save.cash,s.cash);
 console.log('PASS fresh profile to master, export and reload');
};
