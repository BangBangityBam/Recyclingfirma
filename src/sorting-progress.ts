// A short, concrete hall shift counts only correctly processed material.
// New deliveries, picking up, moving, rejecting or reloading do not earn progress.
export type SortingShift={sortGoal:number;sortDone:number;sortShifts:number};
export function initializeSortingShift(s:SortingShift,available:number,automated:boolean){
 if(s.sortGoal>0&&s.sortGoal<=100&&s.sortDone>=0&&s.sortDone<=s.sortGoal)return;
 s.sortGoal=Math.max(1,Math.min(automated?100:40,Math.floor(available)||40));s.sortDone=0;
}
export function advanceSortingShift(s:SortingShift,count:number,available:number,automated:boolean){
 if(!Number.isSafeInteger(count)||count<=0)return 0;
 let milestone=0;
 while(count>0){
  if(s.sortGoal===0||s.sortDone>=s.sortGoal){
   s.sortGoal=0;initializeSortingShift(s,Math.max(count,available),automated);
  }
  const previous=Math.floor(s.sortDone*4/s.sortGoal);
  const n=Math.min(count,s.sortGoal-s.sortDone);s.sortDone+=n;count-=n;
  const stage=Math.floor(s.sortDone*4/s.sortGoal);
  if(stage>previous)milestone=Math.max(milestone,stage*25);
  if(s.sortDone===s.sortGoal){s.sortShifts++;available=Math.max(count,available-n);}
 }
 return milestone;
}
export type SortingCombo={sortCombo:number;sortComboEarned:number;sortComboPaidShift:number};
// At most $3 per hall shift, even if the player deliberately mis-sorts. Only consumed, directly placed
// pieces count; moving a piece in and out cannot credit the same material.
export function sortingCombo(s:SortingCombo,manual:number,wrong:number){
 if(wrong>0){s.sortCombo=0;return 0;}
 if(!Number.isSafeInteger(manual)||manual<=0)return 0;
 const before=Math.min(15,Math.max(0,s.sortCombo));
 s.sortCombo=Math.min(15,before+manual);
 const bonus=Math.min(Math.max(0,3-s.sortComboPaidShift),Math.floor(s.sortCombo/5)-Math.floor(before/5));s.sortComboEarned+=bonus;s.sortComboPaidShift+=bonus;
 return bonus;
}
export type HeapProgress={heapPeak:number;heapStage:number};
export function observeHeap(s:HeapProgress,stock:number){
 const count=Math.max(0,Math.min(10000,Math.floor(stock)));
 if(count>s.heapPeak){s.heapPeak=count;s.heapStage=0;}
 const removed=Math.max(0,s.heapPeak-count),percent=s.heapPeak?Math.floor(100*removed/s.heapPeak):0;
 const stage=Math.floor(percent/25);let reached=0;
 if(stage>s.heapStage){s.heapStage=stage;reached=stage*25;}
 return {count,percent,reached};
}
