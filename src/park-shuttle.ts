// Saved operations state: warehouse remains the single owner of all units.
// No transfer is reserved until the van is at the source loading bay.
import {ParkWarehouse} from './park-warehouse';
import {shuttleDuration,SHUTTLE_STOP,type ShuttleLeg,type ShuttleRouteState} from './park-shuttle-route';
import type {CustomerMaterial} from './endgame';
export const SHUTTLE_COST=240;
export const SHUTTLE_MATERIALS=['metal','cardboard','plastic','mixed'] as const;
export type ShuttleMaterial=typeof SHUTTLE_MATERIALS[number];
export type ShuttleJob={leg:ShuttleLeg;elapsed:number;wait:number};
type Saved={v:1;owned:boolean;enabled:boolean;material:ShuttleMaterial;job:ShuttleJob|null;units:number;tours:number};
const normal=(x:unknown):x is number=>Number.isSafeInteger(x)&&Number(x)>=0&&Number(x)<=999999999;
export class ParkShuttle{
 private s:Saved={v:1,owned:false,enabled:false,material:'metal',job:null,units:0,tours:0};
 constructor(private warehouse:ParkWarehouse,raw?:unknown,playtest=false){
  if(raw&&typeof raw==='object'){
   const r=raw as Partial<Saved>,j=r.job;
   if(r.v===1&&typeof r.owned==='boolean'&&typeof r.enabled==='boolean'&&SHUTTLE_MATERIALS.includes(r.material!)&&normal(r.units)&&normal(r.tours)){
    const valid=j&&[0,1,2].includes(j.leg)&&Number.isFinite(j.elapsed)&&j.elapsed>=0&&j.elapsed<=shuttleDuration(j.leg)&&Number.isFinite(j.wait)&&j.wait>=0&&j.wait<=SHUTTLE_STOP&&(j.wait===0||j.elapsed===shuttleDuration(j.leg));
    this.s={v:1,owned:r.owned,enabled:r.owned&&r.enabled,material:r.material!,units:r.units,tours:r.tours,job:r.owned&&valid?{...j}:null};
   }
  }
  if(playtest)this.s.owned=true;
  // A loaded shuttle shipment must match its saved leg, otherwise return
  // it to inbound once. Manual shipments have no shuttle owner and survive.
  if(warehouse.shuttleCargo&&(!this.s.owned||this.s.job?.leg!==1))warehouse.recoverShipment();
 }
 snapshot():Saved{return {...this.s,job:this.s.job?{...this.s.job}:null};}
 get owned(){return this.s.owned;}
 get enabled(){return this.s.enabled;}
 get material(){return this.s.material;}
 get job(){return this.s.job?{...this.s.job}:null;}
 get units(){return this.s.units;}
 get tours(){return this.s.tours;}
 get route():ShuttleRouteState|null{return this.s.job?{leg:this.s.job.leg,elapsed:this.s.job.elapsed,cargo:this.warehouse.shuttleCargo}:null;}
 canBuy(cash:number,unlocked:boolean){return !this.owned&&unlocked&&Number.isFinite(cash)&&cash>=SHUTTLE_COST;}
 buy(cash:number,unlocked:boolean){if(!this.canBuy(cash,unlocked))return 0;this.s.owned=true;return SHUTTLE_COST;}
 setEnabled(value:boolean){if(!this.owned||typeof value!=='boolean')return false;this.s.enabled=value;return true;}
 choose(material:CustomerMaterial){if(!this.owned||!SHUTTLE_MATERIALS.includes(material as ShuttleMaterial))return false;this.s.material=material as ShuttleMaterial;return true;}
 ready(manualReserved:boolean){return this.owned&&this.enabled&&!this.s.job&&!manualReserved&&this.warehouse.transferAmount(this.material,'van','receipt-storage')>0;}
 start(manualReserved:boolean){if(!this.ready(manualReserved))return false;this.s.job={leg:0,elapsed:0,wait:0};return true;}
 // Advance at most the distance/time physically validated by the caller.
 // Each completed phase is persisted by the caller; wait only at bay.
 tick(dt:number,canAdvance:boolean,manualReserved:boolean):'loaded'|'unloaded'|'returned'|'changed'|false{
  const j=this.s.job;if(!j||!canAdvance||!Number.isFinite(dt)||dt<=0)return false;
  const end=shuttleDuration(j.leg);
  if(j.elapsed<end){j.elapsed=Math.min(end,j.elapsed+dt);return j.elapsed===end?'changed':false;}
  if(j.leg===2){this.s.job=null;return 'returned';}
  j.wait=Math.min(SHUTTLE_STOP,j.wait+dt);
  if(j.wait<SHUTTLE_STOP)return false;
  if(j.leg===0){
   // Manual plan has priority until this last instant. If it appeared after
   // departure, drive the closed loop empty instead of occupying the bay.
   let loaded=false;
   if(!manualReserved&&this.enabled){const c=this.warehouse.reserveTransfer(this.material,'van','receipt-storage','shuttle');if(c){loaded=this.warehouse.completeLoading(c,'shuttle');if(!loaded)this.warehouse.cancelLoading('shuttle');}}
   this.s.job={leg:1,elapsed:0,wait:0};return loaded?'loaded':'changed';
  }
  const cargo=this.warehouse.shuttleCargo,amount=this.warehouse.shipment?.amount??0;
  if(cargo){if(!this.warehouse.completeUnloading(cargo,'shuttle'))return false;this.s.units=Math.min(999999999,this.s.units+amount);this.s.tours=Math.min(999999999,this.s.tours+1);}
  this.s.job={leg:2,elapsed:0,wait:0};return cargo?'unloaded':'changed';
 }
}
