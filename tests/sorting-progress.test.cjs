const assert=require('node:assert/strict'),esbuild=require('esbuild'),vm=require('vm');
const code=esbuild.buildSync({entryPoints:['src/sorting-progress.ts'],bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text;
const moduleStub={exports:{}};vm.runInNewContext(code,{module:moduleStub,exports:moduleStub.exports});
const {initializeSortingShift,advanceSortingShift}=moduleStub.exports;
let s={sortGoal:0,sortDone:0,sortShifts:0};
initializeSortingShift(s,4000,false);assert.equal(s.sortGoal,40);
for(const stage of [25,50,75,100]){assert.equal(advanceSortingShift(s,10,4000,false),stage);s=JSON.parse(JSON.stringify(s));initializeSortingShift(s,4500,false);}
assert.deepEqual(s,{sortGoal:40,sortDone:40,sortShifts:1});
assert.equal(advanceSortingShift(s,0,5000,false),0);
assert.equal(advanceSortingShift(s,1,4999,true),0);assert.deepEqual(s,{sortGoal:100,sortDone:1,sortShifts:1});
const small={sortGoal:0,sortDone:0,sortShifts:0};initializeSortingShift(small,3,false);assert.equal(small.sortGoal,3);assert.equal(advanceSortingShift(small,3,3,false),100);
assert.equal(advanceSortingShift(small,-1,3,false),0);assert.equal(small.sortShifts,1);
console.log('PASS short fixed hall shifts, milestones 25/50/75/100, deliveries and reload cannot reset milestones, invalid counts ignored');
const {sortingCombo}=moduleStub.exports;
let c={sortCombo:0,sortComboEarned:0,sortComboPaidShift:0};
assert.equal(sortingCombo(c,4,0),0);assert.equal(sortingCombo(c,0,0),0);
c=JSON.parse(JSON.stringify(c));assert.equal(sortingCombo(c,1,0),1);
assert.equal(sortingCombo(c,10,0),2);assert.equal(sortingCombo(c,6,0),0);
assert.equal(c.sortComboEarned,3);assert.equal(sortingCombo(c,4,1),0);assert.equal(c.sortCombo,0);
assert.equal(sortingCombo(c,5,0),0);c.sortCombo=0;c.sortComboPaidShift=0;assert.equal(sortingCombo(c,5,0),1);console.log('PASS manual combo bounded, automation excluded, wrong batch interrupts, reward survives reload');

const {observeHeap}=moduleStub.exports;const h={heapPeak:0,heapStage:0};assert.equal(observeHeap(h,4000).percent,0);assert.equal(observeHeap(h,3000).reached,25);assert.equal(observeHeap(h,3500).reached,0);assert.equal(observeHeap(h,3000).reached,0);assert.equal(observeHeap(h,2000).reached,50);assert.equal(observeHeap(h,0).reached,100);console.log('PASS true heap high-water and no repeated milestones when stock returns');
