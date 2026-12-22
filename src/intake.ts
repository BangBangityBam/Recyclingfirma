import {BASE_HALL_CAP,MAX_LIVE_STOCK,WIDE_HALL_CAP} from './hall';
export type Material = 'metal'|'paper'|'plastic'|'bulk';
export const PAPER_KIND=5;
export const INTAKE={x:6.75,z:7.5};
export const PAPER_BIN={x:-4.3,z:-5.95};
export const BASE_BATCH=[0,5,1,3,5,2,5,4,0,5,2,1,5,4,5,0,5,2] as const;
const extension=[5,4,2,5,3,5,0,1] as const;
export class Intake {
 private next=0;
 constructor(public cooldownUntil=0){}
 request(now:number,hall:number,total=hall,expanded=false):number[] {
  if(now<this.cooldownUntil)return [];
  const batch=expanded?[...BASE_BATCH,...extension]:[...BASE_BATCH];
  const count=Math.min(batch.length,(expanded?WIDE_HALL_CAP:BASE_HALL_CAP)-hall,MAX_LIVE_STOCK-total);
  if(count<Math.ceil(batch.length*.57))return [];
  const cycle=this.next++%BASE_BATCH.length;
  this.cooldownUntil=now+(expanded?9:7);
  return [...batch.slice(cycle),...batch.slice(0,cycle)].slice(0,count);
 }
}
