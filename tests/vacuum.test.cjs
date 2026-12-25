const assert=require('node:assert/strict'),{buildSync}=require('esbuild'),vm=require('node:vm');
const mod={exports:{}};
new Function('module','exports','require',buildSync({stdin:{contents:"export * from './vacuum';export {shiftFrom} from './shift-store';",resolveDir:process.cwd()+'/src',loader:'ts'},bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text)(mod,mod.exports,require);
const v=mod.exports;
const plain=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(Array.from(v.VACUUM_CAPACITIES),[0,250,500,750,1000]);
for(let tier=1;tier<=4;tier++){
 const tank=v.readVacuum(),cap=v.vacuumCapacity(tier);
 for(let i=0;i<cap;i++)assert(v.addVacuum(tank,tier,i%3));
 assert(!v.addVacuum(tank,tier,0));const bag=v.fullSack(tank,tier);assert.equal(v.vacuumCount(bag),cap);assert.equal(v.tankCount(tank),cap,'failed placement must preserve full tank');
 v.removeFullSack(tank,bag);assert.equal(v.tankCount(tank),0);
 let room=4,original=v.vacuumCount(bag),unloaded=[];
 const n=v.unloadSack(bag,15,k=>{const vol=k===2?2:1;if(room<vol)return false;room-=vol;unloaded.push(k);return true});
 assert(n>0&&room>=0);assert.equal(n,unloaded.length);assert.equal(v.vacuumCount(bag),original-n);
 assert(!v.readVacuumSack([1,0,0,0,0,1,0,0]));
}
const tank=v.readVacuum({mode:0,counts:[120,0,0,0,0,0,0,0]});
assert.equal(v.tankCount(tank),120);assert(!v.fullSack(tank,2));
for(let i=0;i<380;i++)assert(v.addVacuum(tank,2,1));
assert.equal(v.vacuumCount(v.fullSack(tank,2)),500);
assert.equal(v.cycleVacuum(tank),1);assert(v.addVacuum(tank,2,5));assert(!v.addVacuum(tank,2,0));
assert.equal(v.cycleVacuum(tank),2);assert(v.addVacuum(tank,2,7));assert(!v.addVacuum(tank,2,5));
assert.equal(v.cycleVacuum(tank),3);assert(v.addVacuum(tank,2,6));assert(!v.addVacuum(tank,2,7));
assert.equal(v.cycleVacuum(tank),0);assert.equal(v.tankCount(tank),500);
const counts=[0,0,0,0,0,245,0,0],shift=v.shiftFrom({v:1,player:[1,2,0],utility:[5,5,0],cart:[3,3,0],items:[['loose',14,1,.4,2],['hand',14,2,.4,2,0],['press',14,2,.5,3],['loose',14,3,.4,3],['loose',0,4,.4,3]],sackRows:[[0,counts],[1,[12,0,0,0,0,0,0,0]],[2,counts]],vacuum:tank});
assert.deepEqual(plain(shift.items.map(x=>x[1])),[14,14,0]);
assert.equal(shift.sackRows.length,2);assert.deepEqual(plain(shift.sackRows[0]),[0,counts]);assert.deepEqual(plain(shift.vacuum),plain(tank));
const sparse=v.shiftFrom({v:1,player:[1,2,0],utility:[5,5,0],cart:[3,3,0],items:[['bad',0,0,.5,0],['loose',14,2,.3,4]],sackRows:[[1,counts]],vacuum:null});assert.deepEqual(plain(sparse.sackRows),[[0,counts]]);
// Both independent marker maps survive one shared migration, including rows
// removed before them. No rat bonus can migrate onto a black sack.
const both=v.shiftFrom({v:1,player:[1,2,0],utility:[5,5,0],cart:[3,3,0],
 items:[['bad',0,0,.5,0],['loose',1,2,.3,4],['loose',14,2,.3,5],['loose',0,2,.3,6]],
 sackRows:[[2,counts]],ratRecoveryRows:[1,2,3],vacuum:tank});
assert.deepEqual(plain(both.sackRows),[[1,counts]]);
assert.deepEqual(plain(both.ratRecoveryRows),[0,2]);
console.log('PASS four vacuum capacities, tier upgrade and material-specific tanks, exact-kind partial unloading, no deduction on failed sack placement, shift validation and migration');
