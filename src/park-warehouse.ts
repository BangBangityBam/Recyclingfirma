// Material custody is separate from the contract's service-fee payout.
// All counts are integer game cargo units; weight is an estimated planning
// value, not an actual simulated mass. No stock is invented on migration.
import type {ContractOffer,CustomerMaterial} from './endgame';
import type {Works} from './works';
export const MATERIALS:readonly CustomerMaterial[]=['metal','cardboard','plastic','mixed','wreck','bulk'];
export const MATERIAL_NAMES:Record<CustomerMaterial,string>={metal:'Metallschrott',cardboard:'Karton',plastic:'Kunststoff',mixed:'Mischschrott',wreck:'Altfahrzeuge',bulk:'Sperrgut'};
export const UNIT_KG:Record<CustomerMaterial,number>={metal:30,cardboard:8,plastic:12,mixed:22,wreck:1200,bulk:75};
export const warehouseCapacity=120;
type Receipt={id:string;material:CustomerMaterial;amount:number;source:'manual'|'driver'};
type LedgerSave={v:1,inbound:number[],stored:number[],released:number[],total:number[],recent:Receipt[]};
const zeros=()=>MATERIALS.map(()=>0);
const count=(n:unknown):n is number=>Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=999999999;
const counts=(a:unknown)=>Array.isArray(a)&&a.length===MATERIALS.length&&a.every(count);
const receiptValid=(x:unknown):x is Receipt=>{
 if(!x||typeof x!=='object')return false;
 const r=x as Receipt;
 return /^customer-[1-9][0-9]*$/.test(r.id)&&MATERIALS.includes(r.material)&&count(r.amount)&&r.amount>0&&r.amount<=24&&['manual','driver'].includes(r.source);
};
export class ParkWarehouse{
 private s:LedgerSave={v:1,inbound:zeros(),stored:zeros(),released:zeros(),total:zeros(),recent:[]};
 constructor(raw?:unknown){
  if(!raw||typeof raw!=='object')return;
  const r=raw as LedgerSave;if(r.v!==1||![r.inbound,r.stored,r.released,r.total].every(counts)||!Array.isArray(r.recent)||r.recent.length>64||!r.recent.every(receiptValid)||new Set(r.recent.map(x=>x.id)).size!==r.recent.length)return;
  if(r.total.some((n,i)=>n!==r.inbound[i]+r.stored[i]+r.released[i])||r.stored.reduce((a,b)=>a+b,0)>warehouseCapacity)return;
  this.s={v:1,inbound:[...r.inbound],stored:[...r.stored],released:[...r.released],total:[...r.total],recent:r.recent.map(x=>({...x}))};
 }
 snapshot():LedgerSave{return {v:1,inbound:[...this.s.inbound],stored:[...this.s.stored],released:[...this.s.released],total:[...this.s.total],recent:this.s.recent.map(x=>({...x}))};}
 get used(){return this.s.stored.reduce((a,b)=>a+b,0);}
 get free(){return warehouseCapacity-this.used;}
 balance(material:CustomerMaterial){const i=MATERIALS.indexOf(material);return {inbound:this.s.inbound[i]??0,stored:this.s.stored[i]??0,released:this.s.released[i]??0,total:this.s.total[i]??0};}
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
 release(material:CustomerMaterial,requested:number,works:Works){
  const i=MATERIALS.indexOf(material);if(i<0||!this.canRelease(material)||!count(requested)||!requested)return 0;
  const n=Math.min(requested,this.s.stored[i]);if(!n)return 0;
  // For each mixed unit, deterministic cumulative composition over all
  // releases: one out of three to paper, the remainder to metal. Splitting
  // a transfer into many one-unit clicks cannot alter total output.
  const before=this.s.released[i];
  const paper=material==='cardboard'?n:material==='mixed'?Math.floor((before+n)/3)-Math.floor(before/3):0;
  const metal=material==='metal'?n:material==='mixed'?n-paper:0,plastic=material==='plastic'?n:0;
  if(works.stock[0]+metal>999999999||works.stock[1]+paper>999999999||works.stock[2]+plastic>999999999)return 0;
  this.s.stored[i]-=n;this.s.released[i]+=n;
  works.recover('metal',metal);works.recover('paper',paper);works.recover('plastic',plastic);
  return n;
 }
}
export function renderWarehouse(root:HTMLElement,ledger:ParkWarehouse,mode:'receipt'|'storage',works:Works,commit:()=>void){
 const n=(tag:string,txt:string)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 const draw=()=>{
  const title=n('h3',mode==='receipt'?'Warenannahme / Waage':'Zwischenlager');
  const info=n('p','Lager: '+ledger.used+' / '+warehouseCapacity+' Einheiten · Gewichte geschätzt. Abholvergütung bleibt getrennt vom Materialbestand.');
  const rows=MATERIALS.map(material=>{
   const b=ledger.balance(material),row=document.createElement('article');
   row.style.cssText='padding:.55rem;border:1px solid #677e80;border-radius:.45rem;display:grid;gap:.4rem;margin:.35rem 0';
   row.append(n('strong',MATERIAL_NAMES[material]),n('span','Annahme '+b.inbound+' ('+(b.inbound*UNIT_KG[material]).toLocaleString('de-DE')+' kg) · Lager '+b.stored+' · zur Fertigung '+b.released));
   const btn=document.createElement('button');btn.type='button';
   if(mode==='receipt'){
    btn.textContent='Einlagern · '+Math.min(b.inbound,ledger.free);btn.disabled=!b.inbound||!ledger.free;
    btn.onclick=()=>{if(ledger.store(material,b.inbound)){commit();draw();}};
   }else{
    btn.textContent=ledger.canRelease(material)?'Zur Sortierung / Fertigung freigeben':'Wartet auf spezialisierte Demontage';
    btn.disabled=!b.stored||!ledger.canRelease(material);
    btn.onclick=()=>{if(ledger.release(material,b.stored,works)){commit();draw();}};
   }
   row.append(btn);
   if(mode==='storage'&&b.stored){
    const back=document.createElement('button');back.type='button';back.textContent='Zurück in Annahme / Zwischenpuffer';
    back.onclick=()=>{if(ledger.unstore(material,b.stored)){commit();draw();}};row.append(back);
   }
   return row;
  });
  root.replaceChildren(title,info,...rows);
 };
 draw();
}
