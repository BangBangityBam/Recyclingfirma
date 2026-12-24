// The base machines sell their main output. Only recovered offcuts enter the works.
export const goods=['Metallreste','Altpapier','Kunststoff','Barren','Karton','Ersatzteilkiste','Generator'];
export const recipes=[
 {area:'A',building:'Gießerei',needs:[[0,3]],seconds:4,price:9},
 {area:'A',building:'Papiermühle',needs:[[1,3]],seconds:4,price:7},
 {area:'B',building:'Montage',needs:[[3,1],[4,1]],seconds:7,price:34},
 {area:'C',building:'Motorenwerk',needs:[[5,2],[2,3]],seconds:12,price:128}
];
import {stage} from './progression';
export type Company=Partial<Record<'earnedMetal'|'earnedPaper'|'salesA1'|'salesA2'|'salesA3'|'salesB1'|'salesB2'|'salesB3'|'jobsDone'|'helperDelivered'|'carsProcessed'|'bulkDelivered',number>>&{cash:number,yard:number,depot:number,industry:number};
export const expansion=['Anlieferhof','Umschlaglager','Industriehof'];
const counts=(n:number,input?:unknown)=>Array.from({length:n},(_,i)=>{
 const x=Array.isArray(input)?input[i]:null;
 return Number.isSafeInteger(x)&&x>0?Math.min(999999999,x):0;
});
// Products are listed in recipe order. Each stage consumes its own delivery.
// Each manufacturing line has a bounded collection buffer. Existing
// saves above the limit are preserved; a batch already underway still
// completes, and the next batch waits for dispatch or downstream intake.
export const outputCapacity=[32,24,24,24] as const;
export const windCosts=[[0,0,0,1],[0,0,2,2],[6,0,3,3]];
export class Works{
 turbines:number;priority:number;
 get speed(){return 1+this.turbines*.15;}
 get project(){return windCosts[this.turbines];}
 reserve(product:number){
  if(this.priority===2)return this.project?.[product]??0;
  if(this.priority!==1)return 0;
  const o=this.order;
  return o.index===product?o.count-this.progress:0;
 }
 canBuild(c:Company){
  return !!c.industry&&!!this.project&&this.project.every((n,i)=>this.stock[i+3]>=n);
 }
 build(c:Company){
  if(!this.canBuild(c))return false;
  this.project.forEach((n,i)=>this.stock[i+3]-=n);
  this.turbines++;
  if(!this.project&&this.priority===2)this.priority=0;
  return true;
 }
 shipOrder(c:Company){
  const {index,count}=this.order;
  const amount=Math.min(count-this.progress,this.stock[index+3]);
  let paid=0;
  for(let i=0;i<amount;i++)paid+=this.sell(c,index);
  return paid;
 }
 stock:number[]; made:number[]; sent:number[]; left:number[];
 automatic:number;owned:number;revenue:number;orders:number;progress:number;
 constructor(data?:Partial<Works>){
  this.turbines=counts(1,[data?.turbines])[0];
  if(this.turbines>windCosts.length)this.turbines=0;
  this.priority=data?.priority===1?1:data?.priority===2&&this.project?2:0;
  this.stock=counts(7,data?.stock);this.made=counts(4,data?.made);this.sent=counts(4,data?.sent);
  this.left=recipes.map((r,i)=>{
   const t=data?.left?.[i];return typeof t==='number'&&t>0&&t<=r.seconds?t:0;
  });
  [this.owned,this.automatic,this.revenue,this.orders,this.progress]=counts(5,[data?.owned,data?.automatic,data?.revenue,data?.orders,data?.progress]);
  this.owned&=31;this.automatic&=this.owned;
  if(this.progress>=this.order.count)this.progress=0;
 }
 get order(){
  // First guided contracts, followed by progressively larger mixed orders.
  const n=this.orders,index=[0,1,2,3,2,0,3,1][n%8],count=[1,2,2,1,4,6,2,6][n%8]+Math.min(12,Math.floor(n/8));
  return {index,count,bonus:Math.ceil(recipes[index].price*count*.5)+5};
 }
 recover(material:string,n=1){
  const i=material==='metal'?0:material==='paper'?1:material==='plastic'?2:-1;
  if(i>=0)this.stock[i]+=n;
 }
 unlocked(c:Company,i:number){return !![c.yard,c.yard,c.depot,c.industry][i];}
 outputFull(i:number){return this.stock[i+3]>=outputCapacity[i];}
 ready(c:Company,i:number){
  return this.unlocked(c,i)&&!this.left[i]&&!this.outputFull(i)&&recipes[i].needs.every(([k,n])=>this.stock[k]>=n);
 }
 start(c:Company,i:number){
  if(!this.ready(c,i))return false;
  for(const [k,n] of recipes[i].needs)this.stock[k]-=n;
  this.left[i]=recipes[i].seconds;
  return true;
 }
 upgrade(c:Company,i:number){
  const cost=[36,28,85,160,210][i],bit=1<<i;
  if(this.owned&bit)return {cost:0,reason:''};
  const unlock=i===4?3:i;
  const reason=!this.unlocked(c,unlock)?['Anlieferhof','Anlieferhof','Umschlaglager','Industriehof'][unlock]:
   i===4?this.sent[3]<3?'3 Generatoren verkaufen':'':this.made[i]<2?'2 Stück fertigen':'';
  return {cost,reason};
 }
 toggle(c:Company,i:number){
  const {cost,reason}=this.upgrade(c,i);
  if(reason||c.cash<cost||!this.unlocked(c,Math.min(i,3)))return false;
  c.cash-=cost;this.owned|=1<<i;this.automatic^=1<<i;return true;
 }
 price(c:Company,i:number){
  return i===3&&stage(c,this,'master').ready?160:recipes[i].price;
 }
 sell(c:Company,i:number){
  if(!this.unlocked(c,i)||!this.stock[i+3])return 0;
  this.stock[i+3]--;this.sent[i]++;
  const order=this.order;
  let value=this.price(c,i);
  if(order.index===i&&++this.progress===order.count){
   value+=order.bonus;this.orders++;this.progress=0;
  }
  c.cash+=value;this.revenue+=value;return value;
 }
 tick(c:Company,dt:number){
  let changed=false;
  for(let i=0;i<4;i++){
   if(!this.unlocked(c,i))continue;
   if(this.left[i]>0){
    this.left[i]=Math.max(0,this.left[i]-dt*this.speed);
    if(this.left[i]<1e-8)this.left[i]=0;
    if(!this.left[i]){this.made[i]++;this.stock[i+3]++;changed=true;}
   }
   if((this.automatic&(1<<i))&&recipes[i].needs.every(([k,n])=>k<3||this.stock[k]-this.reserve(k-3)>=n)&&this.start(c,i))changed=true;
  }
  if((this.automatic&16)&&this.stock[6]>this.reserve(3)&&this.sell(c,3))changed=true;
  return changed;
 }
}
