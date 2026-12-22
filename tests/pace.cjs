// Run with node tests/game.test.cjs --pace [A1 B1 C1 R1 R2 R3 R4 R5].
// Feed the actual game at 60 Hz. Check the panel once per second. No walking or income from jobs.
const assert=require('node:assert/strict');
module.exports=async function measure(boot,names){
 const scenarios=['A1','B1','C1','R1','R2','R3','R4','R5'];
 for(const name of names.length?names:scenarios){
  assert(scenarios.includes(name),name);
  const count=name.startsWith('R')?Number(name[1]):0;
  const data=count?
   {yard:1,auto:1,belt:1,cartonAuto:1,cartonAutoOn:1,collector:count,collectorOn:1}:
   {yard:1,utility:1,depot:1,depotPress:1,depotPressXL:1,industry:1};
  let seed=97;
  const run=await boot(new Map([['recyclinghalle-01',JSON.stringify(data)]]),
    ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),'');
  const game=run.runtime,line=game.lines.find(l=>l.dock.label===name);
  assert(count||line);
  let inputs=0,first=0;
  if(line?.tier){game.switchLine(line);inputs++}
  const snapshots=[];
  for(let sec=0;sec<120;sec++){
   if(line&&line.tier<2){
    if(!game.lineWait(line)&&!game.padStock(line).length){game.supplyLine(line);inputs++}
    if(!line.tier&&!(game.save.yardLines&1)&&game.padStock(line).length){game.switchLine(line);inputs++}
   }
   run.tick(60);
   if(game.save.cash&&!first)first=sec+1;
   if((sec+1)%30===0)snapshots.push(game.save.cash);
  }
  assert(Math.abs(game.state().now-120)<.1);
  assert(first>0&&game.save.sold>0);
  console.log(name,{first,inputs,snapshots,sold:game.save.sold});
 }
};
