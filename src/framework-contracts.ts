// Optional multi-delivery B2B frameworks. Existing prices, offered jobs,
// vehicle ownership and the normal once-only completion ledger stay intact.
// Each accepted receipt contributes to only the selected framework.
import type {ContractOffer,CustomerMaterial,CustomerSiteId,RoadVehicleId} from './endgame';
export type FrameworkGoal={site:CustomerSiteId;material:CustomerMaterial;amount:number};
export type FrameworkId='city'|'south'|'construction';
type Definition={id:FrameworkId;name:string;bonus:number;truck:boolean;goals:readonly FrameworkGoal[]};
export const FRAMEWORKS:readonly Definition[]=[
 {id:'city',name:'Städtischer Wertstoffverbund',bonus:50,truck:false,goals:[
  {site:'supermarket',material:'cardboard',amount:24},{site:'residential',material:'glass',amount:6},{site:'logistics',material:'plastic',amount:12}]},
 {id:'south',name:'Südring · Gewerbepartner',bonus:90,truck:true,goals:[
  {site:'farm',material:'bio',amount:16},{site:'tradepark',material:'electronics',amount:8},{site:'tradepark',material:'bulk',amount:8}]},
 {id:'construction',name:'Baustellen- und Werkstattverbund',bonus:75,truck:true,goals:[
  {site:'construction',material:'rubble',amount:6},{site:'construction',material:'metal',amount:20},{site:'workshop',material:'tires',amount:12}]}
];
type Credit={job:string;contract:FrameworkId;goal:number;amount:number};
type Save={v:1,active:FrameworkId|null,credits:Credit[]};
type Access={satellite:boolean;vehicles:readonly RoadVehicleId[]};
export type FrameworkView={id:FrameworkId;name:string;bonus:number;state:'active'|'available'|'locked'|'complete'|'paused';reason?:string;goals:(FrameworkGoal&{done:number})[]};
const def=(id:unknown)=>FRAMEWORKS.find(x=>x.id===id);
const maxCredits=FRAMEWORKS.reduce((n,d)=>n+d.goals.reduce((m,g)=>m+g.amount,0),0);
const int=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
const blank=():Save=>({v:1,active:null,credits:[]});
const jobValid=(job:unknown)=>typeof job==='string'&&/^customer-[1-9][0-9]*$/.test(job)&&int(Number(job.slice(9)),1,Number.MAX_SAFE_INTEGER-1);
export class FrameworkContracts{
 private s:Save=blank();
 constructor(raw?:unknown){
  if(!raw||typeof raw!=='object')return;
  const b=raw as Partial<Save>;if(b.v!==1||b.active!==null&&!def(b.active)||!Array.isArray(b.credits)||b.credits.length>maxCredits)return;
  const ids=new Set<string>(),totals=new Map<string,number>();
  for(const c of b.credits){if(!c||!jobValid(c.job)||ids.has(c.job))return;const d=def(c.contract);
   if(!d||!int(c.goal,0,d.goals.length-1)||!int(c.amount,1,d.goals[c.goal].amount))return;
   const key=c.contract+':'+c.goal,v=(totals.get(key)??0)+c.amount;if(v>d.goals[c.goal].amount)return;
   totals.set(key,v);ids.add(c.job);
  }
  this.s={v:1,active:b.active??null,credits:b.credits.map(c=>({...c}))};
  if(this.s.active&&this.completed(this.s.active))this.s.active=null;
 }
 snapshot():Save{return {v:1,active:this.s.active,credits:this.s.credits.map(c=>({...c}))};}
 get active(){return this.s.active;}
 done(id:FrameworkId,goal:number){return this.s.credits.reduce((v,c)=>v+(c.contract===id&&c.goal===goal?c.amount:0),0);}
 completed(id:FrameworkId){const d=def(id);return !!d&&d.goals.every((g,i)=>this.done(id,i)===g.amount);}
 get revenue(){return FRAMEWORKS.reduce((v,d)=>v+(this.completed(d.id)?d.bonus:0),0);}
 requirements(id:FrameworkId,access:Access){const d=def(id);if(!d)return 'Unbekannter Vertrag';if(!access.satellite)return 'Außenlager kaufen';if(d.truck&&!access.vehicles.includes('truck'))return 'Lkw kaufen';return '';}
 select(id:FrameworkId,access:Access){if(!def(id)||this.requirements(id,access)||this.completed(id))return false;this.s.active=id;return true;}
 pause(){if(!this.s.active)return false;this.s.active=null;return true;}
 focus():FrameworkGoal[]{const d=def(this.s.active);return d?d.goals.filter((g,i)=>this.done(d.id,i)<g.amount).map(g=>({...g})):[];}
 matches(offer:Pick<ContractOffer,'site'|'material'>){return this.focus().some(g=>offer.site===g.site&&offer.material===g.material);}
 view(access:Access):FrameworkView[]{return FRAMEWORKS.map(d=>{const reason=this.requirements(d.id,access),goals=d.goals.map((g,i)=>({...g,done:this.done(d.id,i)})),complete=this.completed(d.id);return {id:d.id,name:d.name,bonus:d.bonus,state:complete?'complete':reason?'locked':this.s.active===d.id?'active':goals.some(g=>g.done)?'paused':'available',reason:reason||undefined,goals};});}
 // Call ONLY after both the base endgame completion and custody receipt
 // succeeded. No automatic routes, pickups still in transit, stockroom
 // transfers, or previous receipts can advance this ledger.
 received(offer:Pick<ContractOffer,'id'|'site'|'material'|'amount'>,access:Access,acceptedReceipt:boolean):{units:number;bonus:number;completed?:FrameworkId}{
  const d=def(this.s.active),none={units:0,bonus:0};if(!acceptedReceipt||!d||this.requirements(d.id,access)||!jobValid(offer.id)||!int(offer.amount,1,24)||this.s.credits.some(c=>c.job===offer.id))return none;
  const goal=d.goals.findIndex((g,i)=>g.site===offer.site&&g.material===offer.material&&this.done(d.id,i)<g.amount);
  if(goal<0)return none;
  const units=Math.min(offer.amount,d.goals[goal].amount-this.done(d.id,goal));this.s.credits.push({job:offer.id,contract:d.id,goal,amount:units});
  if(!this.completed(d.id))return {units,bonus:0};
  this.s.active=null;return {units,bonus:d.bonus,completed:d.id};
 }
}
