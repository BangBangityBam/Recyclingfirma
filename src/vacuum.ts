// Compressed material storage: one count per original game kind. No pay-out
// occurs on suction or bag creation; processing still uses individual scrap.
export const VACUUM_CAPACITIES=[0,250,500,750,1000] as const;
export const VACUUM_SACK_KIND=14;
export const VACUUM_MATERIALS=['Metall','Karton','Papier','Kunststoff'] as const;
export const VACUUM_COLORS=[0xa9c9d5,0xddac67,0xdedcbb,0x52abe2] as const;
export type VacuumMode=0|1|2|3;
export type VacuumCounts=[number,number,number,number,number,number,number,number];
const blank=():VacuumCounts=>[0,0,0,0,0,0,0,0];
export const vacuumCount=(counts:VacuumCounts)=>counts.reduce((n,x)=>n+x,0);
export const vacuumKindMode=(kind:number):VacuumMode|null=>kind>=0&&kind<=2?0:kind===5?1:kind===7?2:kind===6?3:null;
export const vacuumCapacity=(tier:number)=>VACUUM_CAPACITIES[tier]??0;
export const vacuumMaterial=(mode:VacuumMode)=>VACUUM_MATERIALS[mode];
export type VacuumStore={mode:VacuumMode;counts:VacuumCounts};
function validCounts(value:unknown):VacuumCounts|null{
 if(!Array.isArray(value)||value.length!==8||value.some(n=>!Number.isSafeInteger(n)||n<0||n>1000)||value[3]||value[4])return null;
 return [...value] as VacuumCounts;
}
export function readVacuum(value:unknown):VacuumStore{
 const v=value&&typeof value==='object'?value as Partial<VacuumStore>:{};
 const mode=Number.isInteger(v.mode)&&v.mode!>=0&&v.mode!<4?v.mode!:0;
 const counts=validCounts(v.counts)??blank();
 for(let m=0;m<4;m++){
  const selected=counts.reduce((n,c,k)=>n+(vacuumKindMode(k)===m?c:0),0);
  if(selected>1000)for(let k=0;k<8;k++)if(vacuumKindMode(k)===m)counts[k]=0;
 }
 return {mode,counts};
}
export function sackMode(counts:VacuumCounts):VacuumMode|null{
 let mode:VacuumMode|null=null;
 for(let i=0;i<8;i++)if(counts[i]){
  const m=vacuumKindMode(i);if(m===null||mode!==null&&m!==mode)return null;mode=m;
 }
 return mode;
}
export function readVacuumSack(value:unknown):VacuumCounts|null{
 const counts=validCounts(value);
 return counts&&vacuumCount(counts)>0&&vacuumCount(counts)<=1000&&sackMode(counts)!==null?counts:null;
}
export function tankCount(store:VacuumStore,mode=store.mode){return store.counts.reduce((n,c,k)=>n+(vacuumKindMode(k)===mode?c:0),0);}
export function cycleVacuum(store:VacuumStore){store.mode=((store.mode+1)%4) as VacuumMode;return store.mode;}
export function addVacuum(store:VacuumStore,tier:number,kind:number){
 if(vacuumKindMode(kind)!==store.mode||tankCount(store)>=vacuumCapacity(tier))return false;
 store.counts[kind]++;return true;
}
// Stage exactly one full bag. Deduction is separate so a failed placement
// leaves every collected piece in its tank until a bag can be spawned safely.
export function fullSack(store:VacuumStore,tier:number):VacuumCounts|null{
 const capacity=vacuumCapacity(tier);if(!capacity||tankCount(store)<capacity)return null;
 const bag=blank();let left=capacity;
 for(let i=0;i<8&&left;i++)if(vacuumKindMode(i)===store.mode){bag[i]=Math.min(left,store.counts[i]);left-=bag[i];}
 return left===0?bag:null;
}
export function removeFullSack(store:VacuumStore,bag:VacuumCounts){
 for(let i=0;i<8;i++)store.counts[i]-=bag[i];
}
// Process a bounded set through the normal station acceptance. The bag is
// decremented only after a real input piece has been accepted by the station.
export function unloadSack(counts:VacuumCounts,max:number,accept:(kind:number)=>boolean){
 let accepted=0;
 for(let k=0;k<counts.length&&accepted<max;k++){
  while(counts[k]>0&&accepted<max){if(!accept(k))break;counts[k]--;accepted++;}
 }
 return accepted;
}
