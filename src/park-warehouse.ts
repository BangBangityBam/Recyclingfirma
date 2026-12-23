// Material custody is separate from the contract's service-fee payout.
// All counts are integer game cargo units; weight is an estimated planning
// value, not an actual simulated mass. No stock is invented on migration.
import type {ContractOffer,CustomerMaterial} from './endgame';
import type {Works} from './works';
import type {RoadCargo,RoadVehicle} from './road-fleet';
export const MATERIALS:readonly CustomerMaterial[]=['metal','cardboard','plastic','mixed','wreck','bulk'];
export const MATERIAL_NAMES:Record<CustomerMaterial,string>={metal:'Metallschrott',cardboard:'Karton',plastic:'Kunststoff',mixed:'Mischschrott',wreck:'Altfahrzeuge',bulk:'Sperrgut'};
export const UNIT_KG:Record<CustomerMaterial,number>={metal:30,cardboard:8,plastic:12,mixed:22,wreck:1200,bulk:75};
export const warehouseCapacity=120, sortingCapacity=48, sortingBatch=12;
export const PARK_TRANSFER_ID='park-internal-sort';
export const transferCapacity=(vehicle:RoadVehicle)=>vehicle==='van'?6:vehicle==='truck'?12:0;
export type TransferRoute='receipt-storage'|'storage-sort';
type Shipment={material:CustomerMaterial;amount:number;vehicle:'van'|'truck';route:TransferRoute;loaded:boolean};
type SortCycle={material:CustomerMaterial;amount:number;remaining:number};
export const sortingSeconds=(amount:number)=>2+amount*.5;
type Receipt={id:string;material:CustomerMaterial;amount:number;source:'manual'|'driver'};
type LegacyLedger={v:1,inbound:number[],stored:number[],released:number[],total:number[],recent:Receipt[]};
type LedgerSave=Omit<LegacyLedger,'v'>&{v:2,sorting:number[],shipment:Shipment|null,cycle:SortCycle|null};
const zeros=()=>MATERIALS.map(()=>0);
const count=(n:unknown):n is number=>Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=999999999;
const counts=(a:unknown)=>Array.isArray(a)&&a.length===MATERIALS.length&&a.every(count);
const receiptValid=(x:unknown):x is Receipt=>{
 if(!x||typeof x!=='object')return false;
 const r=x as Receipt;
 return /^customer-[1-9][0-9]*$/.test(r.id)&&MATERIALS.includes(r.material)&&count(r.amount)&&r.amount>0&&r.amount<=24&&['manual','driver'].includes(r.source);
};
export class ParkWarehouse{
 private s:LedgerSave={v:2,inbound:zeros(),stored:zeros(),released:zeros(),total:zeros(),recent:[],sorting:zeros(),shipment:null,cycle:null};
 constructor(raw?:unknown){
  if(!raw||typeof raw!=='object')return;
  const r=raw as LedgerSave|LegacyLedger;
  if((r.v!==1&&r.v!==2)||![r.inbound,r.stored,r.released,r.total].every(counts)||!Array.isArray(r.recent)||r.recent.length>64||!r.recent.every(receiptValid)||new Set(r.recent.map(x=>x.id)).size!==r.recent.length)return;
  const sorting=r.v===2?r.sorting:zeros(),shipment=r.v===2?r.shipment:null,cycle=r.v===2?r.cycle:null;
  if(!counts(sorting)||sorting.some((n,i)=>n&&!this.canRelease(MATERIALS[i]))||sorting.reduce((a,b)=>a+b,0)>sortingCapacity)return;
  if(shipment!==null&&(!shipment||!this.canRelease(shipment.material)||!['van','truck'].includes(shipment.vehicle)||!['receipt-storage','storage-sort'].includes(shipment.route)||!shipment.loaded||!count(shipment.amount)||shipment.amount<1||shipment.amount>transferCapacity(shipment.vehicle)))return;
  if(sorting.reduce((a,b)=>a+b,0)+(shipment?.route==='storage-sort'?shipment.amount:0)>sortingCapacity||r.stored.reduce((a,b)=>a+b,0)+(shipment?.route==='receipt-storage'?shipment.amount:0)>warehouseCapacity)return;
  if(cycle!==null&&(!cycle||!this.canRelease(cycle.material)||!count(cycle.amount)||!cycle.amount||cycle.amount>sortingBatch||cycle.amount>sorting[MATERIALS.indexOf(cycle.material)]||!Number.isFinite(cycle.remaining)||cycle.remaining<0||cycle.remaining>sortingSeconds(cycle.amount)))return;
  if(r.total.some((n,i)=>n!==r.inbound[i]+r.stored[i]+r.released[i]+sorting[i]+(shipment?.material===MATERIALS[i]?shipment.amount:0))||r.stored.reduce((a,b)=>a+b,0)>warehouseCapacity)return;
  this.s={v:2,inbound:[...r.inbound],stored:[...r.stored],released:[...r.released],total:[...r.total],recent:r.recent.map(x=>({...x})),sorting:[...sorting],shipment:shipment?{...shipment}:null,cycle:cycle?{...cycle}:null};
 }
 snapshot():LedgerSave{
  const shipment=this.s.shipment,stored=[...this.s.stored],inbound=[...this.s.inbound];
  // RoadFleet snapshots rewind unfinished loading; do exactly the same for
  // custody, retaining the stock at its source on reload.
  if(shipment&&!shipment.loaded)(shipment.route==='receipt-storage'?inbound:stored)[MATERIALS.indexOf(shipment.material)]+=shipment.amount;
  return {v:2,inbound,stored,released:[...this.s.released],total:[...this.s.total],recent:this.s.recent.map(x=>({...x})),sorting:[...this.s.sorting],shipment:shipment?.loaded?{...shipment}:null,cycle:this.s.cycle?{...this.s.cycle}:null};
 }
 get used(){return this.s.stored.reduce((a,b)=>a+b,0)+(this.s.shipment&&(this.s.shipment.route==='receipt-storage'||!this.s.shipment.loaded)?this.s.shipment.amount:0);}
 get free(){return warehouseCapacity-this.used;}
 get sortingUsed(){return this.s.sorting.reduce((a,b)=>a+b,0);}
 get shipment(){return this.s.shipment?{...this.s.shipment}:null;}
 get cycle(){return this.s.cycle?{...this.s.cycle}:null;}
 balance(material:CustomerMaterial){const i=MATERIALS.indexOf(material),shipment=this.s.shipment;return {inbound:this.s.inbound[i]??0,stored:this.s.stored[i]??0,released:this.s.released[i]??0,total:this.s.total[i]??0,sorting:this.s.sorting[i]??0,transit:shipment?.material===material?shipment.amount:0};}
 transferAmount(material:CustomerMaterial,vehicle:RoadVehicle,route:TransferRoute='storage-sort'){return this.s.shipment||!this.canRelease(material)?0:Math.min(route==='receipt-storage'?this.balance(material).inbound:this.balance(material).stored,transferCapacity(vehicle),route==='receipt-storage'?this.free:sortingCapacity-this.sortingUsed);}
 reserveTransfer(material:CustomerMaterial,vehicle:RoadVehicle,route:TransferRoute='storage-sort'):RoadCargo|null{
  const amount=this.transferAmount(material,vehicle,route);if(!amount||(vehicle!=='van'&&vehicle!=='truck'))return null;
  this.s[route==='receipt-storage'?'inbound':'stored'][MATERIALS.indexOf(material)]-=amount;this.s.shipment={material,amount,vehicle,route,loaded:false};
  return {jobId:PARK_TRANSFER_ID,kind:'boxes',vehicle};
 }
 cancelLoading(){const s=this.s.shipment;if(!s||s.loaded)return false;this.s[s.route==='receipt-storage'?'inbound':'stored'][MATERIALS.indexOf(s.material)]+=s.amount;this.s.shipment=null;return true;}
 completeLoading(c:RoadCargo){const s=this.s.shipment;if(!s||s.loaded||c.jobId!==PARK_TRANSFER_ID||c.vehicle!==s.vehicle||c.kind!=='boxes')return false;s.loaded=true;return true;}
 // A corrupt/missing vehicle snapshot can be recovered without creating
 // goods or silently discarding the reserved material.
 recoverShipment(){const s=this.s.shipment;if(!s)return false;this.s.inbound[MATERIALS.indexOf(s.material)]+=s.amount;this.s.shipment=null;return true;}
 get transferCargo():RoadCargo|null{const s=this.s.shipment;return s?.loaded?{jobId:PARK_TRANSFER_ID,kind:'boxes',vehicle:s.vehicle}:null;}
 completeUnloading(c:RoadCargo){const s=this.s.shipment;if(!s?.loaded||c.jobId!==PARK_TRANSFER_ID||c.vehicle!==s.vehicle||c.kind!=='boxes'||(s.route==='storage-sort'&&this.sortingUsed+s.amount>sortingCapacity)||(s.route==='receipt-storage'&&this.used>warehouseCapacity))return false;this.s[s.route==='receipt-storage'?'stored':'sorting'][MATERIALS.indexOf(s.material)]+=s.amount;this.s.shipment=null;return true;}
 startSorting(material:CustomerMaterial){
  if(this.s.cycle||!this.canRelease(material))return false;
  const amount=Math.min(sortingBatch,this.balance(material).sorting);if(!amount)return false;
  this.s.cycle={material,amount,remaining:sortingSeconds(amount)};return true;
 }
 tickSorting(dt:number,works:Works){
  const cycle=this.s.cycle;if(!cycle||!Number.isFinite(dt)||dt<=0)return 0;
  cycle.remaining=Math.max(0,cycle.remaining-dt);if(cycle.remaining>1e-6)return 0;
  const n=this.releaseFrom('sorting',cycle.material,cycle.amount,works);if(n)this.s.cycle=null;return n;
 }
 get receipts(){return this.s.recent.map(x=>({...x}));}
 receive(offer:Pick<ContractOffer,'id'|'material'|'amount'>,source:Receipt['source']){
  // Only call after Endgame's one-time completion returned a nonzero fee.
  // A bounded receipt journal additionally catches duplicate callbacks.
  const r:Receipt={id:offer.id,material:offer.material,amount:offer.amount,source},i=MATERIALS.indexOf(r.material);
  if(!receiptValid(r)||this.s.recent.some(x=>x.id===r.id)||this.s.total[i]+r.amount>999999999)return false;
  this.s.inbound[i]+=r.amount;this.s.total[i]+=r.amount;
  this.s.recent.push(r);if(this.s.recent.length>64)this.s.recent.shift();return true;
 }
 store(material:CustomerMaterial,requested:number){
  const i=MATERIALS.indexOf(material);if(i<0||!count(requested)||!requested)return 0;
  const n=Math.min(requested,this.free,this.s.inbound[i]);this.s.inbound[i]-=n;this.s.stored[i]+=n;return n;
 }
 unstore(material:CustomerMaterial,requested:number){
  const i=MATERIALS.indexOf(material);if(i<0||!count(requested)||!requested)return 0;
  const n=Math.min(requested,this.s.stored[i]);this.s.stored[i]-=n;this.s.inbound[i]+=n;return n;
 }
 canRelease(material:CustomerMaterial){return material!=='wreck'&&material!=='bulk'&&MATERIALS.includes(material);}
 release(material:CustomerMaterial,requested:number,works:Works){return this.releaseFrom('stored',material,requested,works);}
 private releaseFrom(source:'stored'|'sorting',material:CustomerMaterial,requested:number,works:Works){
  const i=MATERIALS.indexOf(material);if(i<0||!this.canRelease(material)||!count(requested)||!requested)return 0;
  const n=Math.min(requested,this.s[source][i]);if(!n)return 0;
  // For each mixed unit, deterministic cumulative composition over all
  // releases: one out of three to paper, the remainder to metal. Splitting
  // a transfer into many one-unit clicks cannot alter total output.
  const before=this.s.released[i];
  const paper=material==='cardboard'?n:material==='mixed'?Math.floor((before+n)/3)-Math.floor(before/3):0;
  const metal=material==='metal'?n:material==='mixed'?n-paper:0,plastic=material==='plastic'?n:0;
  if(works.stock[0]+metal>999999999||works.stock[1]+paper>999999999||works.stock[2]+plastic>999999999)return 0;
  this.s[source][i]-=n;this.s.released[i]+=n;
  works.recover('metal',metal);works.recover('paper',paper);works.recover('plastic',plastic);
  return n;
 }
}
export function renderWarehouse(root:HTMLElement,ledger:ParkWarehouse,mode:'receipt'|'storage'|'sorting',works:Works,commit:()=>void,transport?:{vehicle:RoadVehicle|null,selected:CustomerMaterial|null,choose:(material:CustomerMaterial|null,route:TransferRoute)=>void}){
 const n=(tag:string,txt:string)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 const draw=()=>{
  const title=n('h3',mode==='receipt'?'Warenannahme / Waage':mode==='storage'?'Zwischenlager':'Sortierzentrum');
  const info=n('p','Lager belegt/reserviert: '+ledger.used+' / '+warehouseCapacity+' Einheiten · Gewichte geschätzt. Abholvergütung bleibt getrennt vom Materialbestand.');
  const flow=n('p',mode==='sorting'?'Sortierpuffer: '+ledger.sortingUsed+' / '+sortingCapacity+' · '+(ledger.cycle?'Charge läuft: '+ledger.cycle.remaining.toFixed(1)+' s. Menü schließen zum Verarbeiten.':'Warte auf angelieferte Fracht.'):mode==='storage'?'Eigener Transport: Charge wählen, Transporter oder Lkw auf die Lager-Ladebucht fahren, aussteigen und X drücken. Am Sortierzentrum 07 entladen.':'Ankommende Kundenfracht dem Lager zuweisen oder selbst fahren: an Waage 05 X zum Laden, Ladebucht 06 zum Entladen.');
  const rows=MATERIALS.map(material=>{
   const b=ledger.balance(material),row=document.createElement('article');
   row.style.cssText='padding:.55rem;border:1px solid #677e80;border-radius:.45rem;display:grid;gap:.4rem;margin:.35rem 0';
   row.append(n('strong',MATERIAL_NAMES[material]),n('span','Annahme '+b.inbound+' ('+(b.inbound*UNIT_KG[material]).toLocaleString('de-DE')+' kg) · Lager '+b.stored+' · unterwegs '+b.transit+' · Sortierpuffer '+b.sorting+' · zur Fertigung '+b.released));
   const btn=document.createElement('button');btn.type='button';
   if(mode==='receipt'){
    btn.textContent='Einlagern · '+Math.min(b.inbound,ledger.free);btn.disabled=!b.inbound||!ledger.free;
    btn.onclick=()=>{if(ledger.store(material,b.inbound)){commit();draw();}};
   }else if(mode==='sorting'){
    btn.textContent='Charge sortieren · '+Math.min(b.sorting,sortingBatch);btn.disabled=!b.sorting||!!ledger.cycle;
    btn.onclick=()=>{if(ledger.startSorting(material)){commit();draw();}};
   }else{
    btn.textContent=ledger.canRelease(material)?'Direkte interne Weitergabe zur Fertigung':'Wartet auf spezialisierte Demontage';
    btn.disabled=!b.stored||!ledger.canRelease(material);
    btn.onclick=()=>{if(ledger.release(material,b.stored,works)){commit();draw();}};
   }
   row.append(btn);
   if(mode!=='sorting'&&transport&&ledger.canRelease(material)){
    const route:TransferRoute=mode==='receipt'?'receipt-storage':'storage-sort';
    const plan=document.createElement('button');plan.type='button';
    const amount=transport.vehicle?ledger.transferAmount(material,transport.vehicle,route):0;
    plan.textContent=transport.selected===material?'Auswahl abbrechen':'Transport vorbereiten · '+amount+' Einheiten';
    plan.disabled=!amount&&transport.selected!==material;plan.onclick=()=>{const choice=transport.selected===material?null:material;transport.choose(choice,route);transport.selected=choice;draw();};row.append(plan);
   }
   if(mode==='storage'&&b.stored){
    const back=document.createElement('button');back.type='button';back.textContent='Zurück in Annahme / Zwischenpuffer';
    back.onclick=()=>{if(ledger.unstore(material,b.stored)){commit();draw();}};row.append(back);
   }
   return row;
  });
  root.replaceChildren(title,info,flow,...rows);
 };
 draw();
}
