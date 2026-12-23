import {campusSpace} from './campus';
import {outsideSpace} from './customer-world';
import {SOFA_KIND,bulkBit} from './bulk-haul';
import {HALL} from './hall';
export const GATE_X=10.35, GATE_Z=6.85, GATE_MIN=4.25, GATE_MAX=9.45;
// The delivery pallet remains at the original cargo location. The order
// console is now on the protected north edge, outside the gate corridor.
export const YARD_CONTROL={x:20.65,z:7.18};
export const YARD_RECEIVING_PANEL={x:22.75,z:3.2,w:.62,d:.40,h:1.18};
export const JOB_BOARD={x:13.35,z:3.45};
export const YARD_MIN_Z=2.2,YARD_MAX_Z=11,YARD_MAX_X=24;
export const DEPOT_GATE_X=24, DEPOT_CONTROL={x:44.7,z:6.85}, DEPOT_LIMIT=48;
export const INDUSTRY_GATE_X=48, INDUSTRY_LIMIT=73;
export const XL_PAD={x:20.75,z:9.73};
export const XL_SHIPMENT=[3,4,2,1,0,2,3,4,2,1,0,2] as const;
export const XL_WAIT=26,YARD_WAIT=12;
export const DEPOT_MIX=[0,5,1,5,2,5,2,5,4,5,2,5,0,5] as const;
export const yardSlot=(i:number)=>({x:18.35+(i%4)*.72,z:5.64+Math.floor(i/4)*.77});
export const FLEET_JOB=4, DEPOT_JOB=5, RESIDUE_JOB=6, WRECK_JOB=7, BULK_JOB=8, PICKUP_JOB=9, BUSINESS_JOB=10;
export const jobs=[
 {name:'Metallabholung',metal:5,paper:0,bonus:19,mix:[0,1,2,0,4,1,2,0]},
 {name:'Kartoncharge',metal:0,paper:6,bonus:17,mix:[5,5,1,5,5,5,5,2]},
 {name:'Gemischte Ladung',metal:4,paper:4,bonus:28,mix:[0,5,1,5,2,5,4,5]},
 {name:'Großauftrag: Zwei volle Touren',metal:12,paper:12,bonus:90,mix:[0,5,1,5,2,5,2,5,4,5,4,5]},
 {name:'Stahlauftrag fürs Umschlaglager',metal:12,paper:0,bonus:88,mix:[3,4,2,1,0,2]},
 {name:'Doppelcharge: Papier und Kunststoff',metal:0,paper:6,bonus:42,mix:[]},
 {name:'Kfz-Entsorgungsserie',metal:0,paper:0,bonus:65,mix:[]},
 {name:'Sperrgut-Runde',metal:0,paper:0,bonus:46,mix:[]},
 {name:'Pickup-Kurztour',metal:6,paper:0,bonus:24,mix:[0,1,2,0,1,2]},
 {name:'Gewerbeauftrag: Metall und Sperrgut',metal:8,paper:0,bonus:48,mix:[0,1,2,0,1,2,0,1]}
] as const;
export const yardInside=(x:number,z:number,unlocked:boolean,margin=0,depot=false,industry=false)=>{
 const external=outsideSpace(x,z,margin);if(external!==null)return unlocked&&depot&&industry&&external;
 if(x>=11&&(z<=2.35+margin||z>=10.9-margin||x>=73-margin)){
  const space=campusSpace(x,z,margin,unlocked,depot,industry);
  if(space!==null)return space;
  if(margin&&((z>2.35&&z<2.35+margin&&x>14.4+margin&&x<21.6-margin)||
    (depot&&z<10.9&&z>10.9-margin&&x>35.4+margin&&x<44.6-margin)||
    (depot&&industry&&x>73-margin&&x<73&&z>2.7+margin&&z<12.3-margin)))return unlocked;
 }
 if(x<HALL.minX+.5+margin)return false;
 if(x<(unlocked?9.85:9.6)-margin)return z>HALL.minZ+.5+margin&&z<HALL.maxZ-.5-margin;
 if(!unlocked)return false;
 if(x<GATE_X+margin+.26)return z>GATE_MIN+margin&&z<GATE_MAX-margin;
 if(depot&&industry&&x>=INDUSTRY_GATE_X-margin){
  if(Math.abs(x-INDUSTRY_GATE_X)<margin+.28)return Math.abs(z-GATE_Z)<2.6-margin;
  return x<INDUSTRY_LIMIT-margin&&z>YARD_MIN_Z+margin&&z<13.1-margin;
 }
 if(z<=YARD_MIN_Z+margin||z>=YARD_MAX_Z-margin)return false;
 if(x<YARD_MAX_X-margin)return true;
 if(!depot||x>=DEPOT_LIMIT-margin)return false;
 return Math.abs(x-DEPOT_GATE_X)>margin+.24||Math.abs(z-GATE_Z)<2.6-margin;
};
export class YardArrival{
 private readyAt=0;
 private batch=0;
 remaining(now:number){return Math.max(0,this.readyAt-now);}
 restore(now:number,seconds:number){this.readyAt=now+Math.max(0,Math.min(YARD_WAIT,seconds));}
 private reserve(now:number,stock:number,limit:number){
  if(this.remaining(now)>0||stock>limit)return false;
  this.readyAt=YARD_WAIT+now;return true;
 }
 requestHelper(now:number,stock:number,count:number){
  return count>0&&count<=4&&stock+count<=10&&this.reserve(now,stock,9);
 }
 request(now:number,stock:number,job:number){
  if(!this.reserve(now,stock,job===FLEET_JOB?34:38))return [];
  const batch=(job===RESIDUE_JOB||job===WRECK_JOB||job===BULK_JOB?undefined:jobs[job-1])??jobs[this.batch++%(FLEET_JOB-1)];
  return [...batch.mix].slice(0,46-stock);
 }
}
type Ledger={job:number,jobMetal:number,jobPaper:number,jobPlastic:number,jobWrecks:number,jobBulkMask:number,jobsDone:number,cash:number,utility:number,depotPress:number,industry:number,carPress:number,bulkLicense:number,pickup:number};
export function jobAvailable(s:Ledger,job:number){
 return !!jobs[job-1]&&!(job===FLEET_JOB&&!s.utility)&&!(job===DEPOT_JOB&&!s.depotPress)&&
  !(job===RESIDUE_JOB&&!s.industry)&&!(job===WRECK_JOB&&!s.carPress)&&!(job===BULK_JOB&&!s.bulkLicense)&&
  !(job===PICKUP_JOB&&(!s.pickup||!s.depotPress))&&!(job===BUSINESS_JOB&&(!s.bulkLicense||!s.depotPress));
}
export function acceptJob(s:Ledger,job:number){
 if(s.job||!jobAvailable(s,job))return false;
 s.job=job;s.jobMetal=0;s.jobPaper=0;s.jobPlastic=0;s.jobWrecks=0;s.jobBulkMask=0;return true;
}
export function cancelJob(s:Ledger){
 if(!s.job)return false;
 s.job=0;s.jobMetal=0;s.jobPaper=0;s.jobPlastic=0;s.jobWrecks=0;s.jobBulkMask=0;
 return true;
}
export function recordJob(s:Ledger,metal:number,paper:number,source:'hall'|'depot'|'industry'|'car'|'bulk'|'pickup'|'ramp'='hall',plastic=0,wrecks=0,specialKind=0){
 const job=jobs[s.job-1];
 if(!job||(source==='ramp'&&s.job>FLEET_JOB)||(s.job===DEPOT_JOB&&source!=='depot')||(s.job===RESIDUE_JOB&&source!=='industry')||(s.job===WRECK_JOB&&source!=='car')||(s.job===BULK_JOB&&source!=='bulk')||(s.job===PICKUP_JOB&&source!=='pickup'))return 0;
 if(s.job===BUSINESS_JOB){
  if(source==='depot')s.jobMetal=Math.min(job.metal,s.jobMetal+metal);
  else if(source==='bulk'&&specialKind===SOFA_KIND)s.jobBulkMask|=bulkBit(SOFA_KIND);
  else return 0;
  if(!(s.jobBulkMask&bulkBit(SOFA_KIND)))return 0;
 }else s.jobMetal=Math.min(job.metal,s.jobMetal+metal);
 s.jobPaper=Math.min(job.paper,s.jobPaper+paper);
 if(s.job===RESIDUE_JOB)s.jobPlastic=Math.min(6,s.jobPlastic+plastic);
 if(s.job===WRECK_JOB)s.jobWrecks=Math.min(3,s.jobWrecks+wrecks);
 if(s.job===BULK_JOB)s.jobBulkMask|=bulkBit(specialKind);
 if(s.jobMetal<job.metal||s.jobPaper<job.paper||(s.job===RESIDUE_JOB&&s.jobPlastic<6)||(s.job===WRECK_JOB&&s.jobWrecks<3)||(s.job===BULK_JOB&&s.jobBulkMask!==7))return 0;
 s.cash+=job.bonus;s.jobsDone++;cancelJob(s);
 return job.bonus;
}
