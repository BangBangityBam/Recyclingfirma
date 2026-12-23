// New, additive process chain: post-consumer sorted plastic -> granulate
// -> molded reusable container. No modification of legacy recipes/costs.
import type {Works} from './works';
export const PLASTIC_PROCESS={granulate:{cost:3,seconds:6,price:12},mold:{cost:2,seconds:8,price:32}} as const;
type Kind=keyof typeof PLASTIC_PROCESS;
type PlasticSave={v:1,granulate:number,crate:number,granulating:number,molding:number,madeGranulate:number,madeCrate:number,soldGranulate:number,soldCrate:number,revenue:number};
const cap=999999999;
const count=(n:unknown)=>Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=cap;
const duration=(n:unknown,max:number)=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=max;
export class ParkPlastic{
 private s:PlasticSave={v:1,granulate:0,crate:0,granulating:0,molding:0,madeGranulate:0,madeCrate:0,soldGranulate:0,soldCrate:0,revenue:0};
 constructor(raw?:unknown){
  if(!raw||typeof raw!=='object')return;
  const r=raw as PlasticSave;
  if(r.v!==1||!['granulate','crate','madeGranulate','madeCrate','soldGranulate','soldCrate','revenue'].every(k=>count(r[k as keyof PlasticSave]))||!duration(r.granulating,PLASTIC_PROCESS.granulate.seconds)||!duration(r.molding,PLASTIC_PROCESS.mold.seconds))return;
  if(r.madeGranulate!==r.granulate+r.soldGranulate+PLASTIC_PROCESS.mold.cost*(r.madeCrate+(r.molding>0?1:0))||r.madeCrate!==r.crate+r.soldCrate||r.revenue!==r.soldGranulate*PLASTIC_PROCESS.granulate.price+r.soldCrate*PLASTIC_PROCESS.mold.price)return;
  this.s={...r};
 }
 snapshot(){return {...this.s};}
 get granulate(){return this.s.granulate;}
 get crates(){return this.s.crate;}
 remaining(kind:Kind){return kind==='granulate'?this.s.granulating:this.s.molding;}
 canStart(kind:Kind,works:Works){return kind==='granulate'?this.s.granulating===0&&works.stock[2]>=PLASTIC_PROCESS.granulate.cost&&this.s.madeGranulate<cap:this.s.molding===0&&this.s.granulate>=PLASTIC_PROCESS.mold.cost&&this.s.madeCrate<cap;}
 start(kind:Kind,works:Works){
  if(!this.canStart(kind,works))return false;
  const spec=PLASTIC_PROCESS[kind];
  if(kind==='granulate'){works.stock[2]-=spec.cost;this.s.granulating=spec.seconds;}
  else{this.s.granulate-=spec.cost;this.s.molding=spec.seconds;}return true;
 }
 tick(dt:number){
  if(!Number.isFinite(dt)||dt<=0)return false;let completed=false;
  if(this.s.granulating>0){this.s.granulating=Math.max(0,this.s.granulating-dt);if(this.s.granulating<1e-8){this.s.granulating=0;this.s.granulate++;this.s.madeGranulate++;completed=true;}}
  if(this.s.molding>0){this.s.molding=Math.max(0,this.s.molding-dt);if(this.s.molding<1e-8){this.s.molding=0;this.s.crate++;this.s.madeCrate++;completed=true;}}
  return completed;
 }
 sell(kind:Kind){
  const price=PLASTIC_PROCESS[kind].price;
  if(this.s.revenue+price>cap)return 0;
  if(kind==='granulate'){if(!this.s.granulate)return 0;this.s.granulate--;this.s.soldGranulate++;}
  else{if(!this.s.crate)return 0;this.s.crate--;this.s.soldCrate++;}
  this.s.revenue+=price;return price;
 }
}
export function renderPlastic(root:HTMLElement,plant:ParkPlastic,works:Works,commit:()=>void,pay:(price:number)=>void){
 const n=(tag:string,txt:string)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 const draw=()=>{
  const rows=(['granulate','mold'] as const).map(kind=>{
   const spec=PLASTIC_PROCESS[kind],granulate=kind==='granulate',remaining=plant.remaining(kind),out=granulate?plant.granulate:plant.crates;
   const row=n('article','');row.style.cssText='display:grid;gap:.4rem;padding:.65rem;margin:.45rem 0;border:1px solid #677e80;border-radius:.45rem';
   row.append(n('strong',granulate?'1 · Reinigung, Schredder, Granulat':'2 · Formpresse für Recyclingbehälter'),n('span',granulate?'3 Rohkunststoff → 1 Granulatsack':'2 Granulatsäcke → 1 Recyclingbehälter'),n('span',remaining>0?'Läuft · '+remaining.toFixed(1)+' s Restzeit (Menü schließen)':'Bereit · '+spec.seconds+' s · Bestand '+out));
   const make=document.createElement('button');make.textContent=granulate?'Granulat herstellen':'Behälter formen';make.disabled=!plant.canStart(kind,works);make.onclick=()=>{if(plant.start(kind,works)){commit();draw();}};
   const sell=document.createElement('button');sell.textContent='1 verkaufen · $'+spec.price;sell.disabled=!out;sell.onclick=()=>{const price=plant.sell(kind);if(price){pay(price);commit();draw();}};
   row.append(make,sell);return row;
  });
  root.replaceChildren(n('h3','Kunststoffverarbeitung 09'),n('p','Rohkunststoff: '+works.stock[2]+' · Granulat: '+plant.granulate+' · Recyclingbehälter: '+plant.crates+'. Rohkunststoff stammt aus deinen bisherigen Sortier-/Recyclingketten.'),...rows);
 };draw();
}
