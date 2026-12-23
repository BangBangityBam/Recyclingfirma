// Purely presentational feedback for actual, already booked production
// revenue. It cannot add cash, change a timer or persist a reward twice.
export type ReceiptKind='Metall'|'Karton'|'Fertigung'|'Fundstück';
type Receipt={kind:ReceiptKind;amount:number;parts:number;start:number;until:number;from:number};
export class ProductionReceipt{
 private current:Receipt|null=null;
 record(kind:ReceiptKind,actualAmount:number,parts:number,now:number){
  if(!Number.isSafeInteger(actualAmount)||actualAmount<=0||!Number.isSafeInteger(parts)||parts<=0||!Number.isFinite(now))return false;
  const prior=this.current,combine=!!(prior&&prior.kind===kind&&now<=prior.until&&now-prior.start<=.85);
  const shown=combine?this.view(now)?.shown??0:0;
  this.current={kind,amount:actualAmount+(combine?prior!.amount:0),parts:parts+(combine?prior!.parts:0),start:now,until:now+1.85,from:shown};return true;
 }
 view(now:number){
  const r=this.current;if(!r||!Number.isFinite(now)||now<r.start||now>=r.until)return null;
  const t=Math.max(0,Math.min(1,(now-r.start)/.42)),shown=Math.round(r.from+(r.amount-r.from)*(1-(1-t)**3));
  return {kind:r.kind,amount:r.amount,shown,parts:r.parts,opacity:Math.min(1,(r.until-now)/.32)};
 }
 clear(){this.current=null;}
}
