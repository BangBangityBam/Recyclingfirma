// Customer contracts are independent of the original factory save and use
// simulation seconds. A contract pays only on the loaded vehicle's return.
import {outsideDistanceKm,type CustomerSiteId} from './customer-world';
import {driverTripDuration,driverPhaseAt,type DriverSlot} from './dispatch-route';
export {CUSTOMER_SITES,outsideDistanceKm,type CustomerSiteId} from './customer-world';
export type RoadVehicleId='van'|'tow'|'flatbed'|'truck';
export type CustomerMaterial='metal'|'cardboard'|'plastic'|'mixed'|'wreck'|'bulk'|'glass'|'electronics'|'rubble'|'tires'|'hazardous'|'bio';
export type EndgameUpgrade='roadLicense'|'tow'|'flatbed'|'truck'|'satellite'|'driver'|'secondDriver'|'autoRoute';
export const ROAD_VEHICLES:Record<RoadVehicleId,{name:string,capacity:number}>={
 van:{name:'Transporter',capacity:12},tow:{name:'Abschleppwagen',capacity:1},
 flatbed:{name:'Tieflader',capacity:1},truck:{name:'Lkw',capacity:24}
};
export const ENDGAME_UPGRADES:Readonly<Record<EndgameUpgrade,{label:string,cost:number,detail:string}>>={
 roadLicense:{label:'Straßenlizenz',cost:150,detail:'Nach dem Industriehof. Schaltet den Straßentransporter und Abholaufträge frei.'},
 tow:{label:'Abschleppwagen',cost:185,detail:'Ein Autowrack pro Tour.'},
 flatbed:{label:'Tieflader',cost:280,detail:'Ein großes Fahrzeug auf der Pkw-Rampe pro Tour.'},
 truck:{label:'Lkw',cost:360,detail:'Schwere und umfangreiche Gewerbeladungen.'},
 satellite:{label:'Außenlager',cost:400,detail:'Nach vier manuellen Rücklieferungen. Eigener Annahmestandort mit 72 Lagerplätzen; Material selbst zur Waage 05 transportieren. Voraussetzung für die automatische Route.'},
 driver:{label:'Vertragsfahrer',cost:220,detail:'Nach drei manuellen Rücklieferungen. Kann einzelne Kundenaufträge übernehmen (60 % Nettoerlös).'},
 secondDriver:{label:'Zweiter Vertragsfahrer',cost:320,detail:'Nach Außenlager und drei abgeschlossenen Fahrertouren. Arbeitet ausdrücklich vorgemerkte Touren aus einem eigenen Depot ab.'},
 autoRoute:{label:'Geplante Abholroute',cost:200,detail:'Nach fünf manuellen Rücklieferungen, Außenlager, Fahrer und Lkw. Separat beauftragte Lkw-Route mit festem Nettoerlös erst nach vollständiger Fahrt; wartet vor Hindernissen.'}
};
export type ContractOffer={id:string,site:CustomerSiteId,material:CustomerMaterial,amount:number,vehicle:RoadVehicleId,reward:number,distanceKm:number};
export type ActiveContract=ContractOffer&{phase:'accepted'|'loaded'};
export type DriverJob=ContractOffer&{driver?:DriverSlot,duration:number,remaining:number,netReward:number,phase:'outbound'|'loading'|'returning'|'unloading',progress:number};
export const driverNetReward=(reward:number)=>Math.floor(reward*.60);
type Template=Omit<ContractOffer,'id'|'distanceKm'>;
const templates:readonly Template[]=[
 {site:'residential',material:'mixed',amount:6,vehicle:'van',reward:76},
 {site:'workshop',material:'wreck',amount:1,vehicle:'tow',reward:170},
 {site:'construction',material:'wreck',amount:1,vehicle:'flatbed',reward:185},
 {site:'logistics',material:'bulk',amount:8,vehicle:'truck',reward:345},
 {site:'supermarket',material:'cardboard',amount:10,vehicle:'van',reward:112},
 {site:'residential',material:'wreck',amount:1,vehicle:'tow',reward:108},
 {site:'workshop',material:'wreck',amount:1,vehicle:'flatbed',reward:210},
 {site:'supermarket',material:'cardboard',amount:24,vehicle:'truck',reward:245},
 {site:'construction',material:'metal',amount:8,vehicle:'van',reward:135},
 {site:'construction',material:'metal',amount:20,vehicle:'truck',reward:300},
 {site:'workshop',material:'metal',amount:10,vehicle:'van',reward:145},
 {site:'logistics',material:'plastic',amount:12,vehicle:'van',reward:162},
 {site:'supermarket',material:'glass',amount:12,vehicle:'truck',reward:180},
 {site:'residential',material:'glass',amount:6,vehicle:'van',reward:85},
 {site:'workshop',material:'electronics',amount:6,vehicle:'van',reward:138},
 {site:'logistics',material:'electronics',amount:12,vehicle:'truck',reward:264},
 {site:'construction',material:'rubble',amount:6,vehicle:'truck',reward:238},
 {site:'workshop',material:'tires',amount:6,vehicle:'van',reward:158},
 {site:'logistics',material:'tires',amount:10,vehicle:'truck',reward:255},
 {site:'workshop',material:'hazardous',amount:8,vehicle:'truck',reward:190},
 {site:'supermarket',material:'bio',amount:8,vehicle:'van',reward:105},
 {site:'residential',material:'bio',amount:12,vehicle:'truck',reward:155},
 {site:'farm',material:'bio',amount:8,vehicle:'van',reward:130},
 {site:'farm',material:'bio',amount:16,vehicle:'truck',reward:245},
 {site:'tradepark',material:'electronics',amount:8,vehicle:'van',reward:190},
 {site:'tradepark',material:'bulk',amount:8,vehicle:'truck',reward:380}
];
const VEHICLES=['van','tow','flatbed','truck'] as const;
const VEHICLE_UPGRADES=['tow','flatbed','truck'] as const;
const MAX_OFFERS=4,REFRESH_SECONDS=75,MANUAL_LIMIT=1_000_000,REVENUE_LIMIT=1_000_000_000;
export const DRIVER_QUEUE_CAPACITY=3;
export const AUTO_ROUTE_SECONDS=180;
export const AUTO_ROUTE_REWARD=42;
export type SavedOffer={serial:number,template:number};
export type EndgameSave={v:1,roadLicense:boolean,vehicles:RoadVehicleId[],satellite:boolean,driver:boolean,secondDriver?:boolean,autoRoute:boolean,automationEnabled:boolean,
 manualCompleted:number,manualRevenue:number,autoCompleted:number,autoRevenue:number,autoRemaining:number,refreshRemaining:number,
 driverCompleted:number,driverRevenue:number,driverJob?:SavedOffer&{remaining:number},secondDriverJob?:SavedOffer&{remaining:number},driverQueue:SavedOffer[],
 serial:number,cursor:number,offers:SavedOffer[],active?:SavedOffer&{phase:ActiveContract['phase']}};
const defaultState=():EndgameSave=>({v:1,roadLicense:false,vehicles:[],satellite:false,driver:false,secondDriver:false,autoRoute:false,automationEnabled:false,
 manualCompleted:0,manualRevenue:0,autoCompleted:0,autoRevenue:0,driverCompleted:0,driverRevenue:0,autoRemaining:AUTO_ROUTE_SECONDS,refreshRemaining:0,serial:0,cursor:0,offers:[],driverQueue:[]});
const integer=(n:unknown,min:number,max:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=max;
const seconds=(n:unknown,max:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=max;
const cloneOffer=(p:SavedOffer)=>({serial:p.serial,template:p.template});
function eligible(t:Template,s:EndgameSave){return s.roadLicense&&s.vehicles.includes(t.vehicle)&&(!['farm','tradepark'].includes(t.site)||s.satellite);}
function offer(p:SavedOffer):ContractOffer{const t=templates[p.template];return {id:'customer-'+p.serial,...t,distanceKm:outsideDistanceKm(t.site)};}
function jobDuration(template:number,driver:DriverSlot=1){const t=templates[template];return driverTripDuration(t.site,t.vehicle,driver);}
function fromSave(raw:unknown,playtest:boolean):EndgameSave{
 const blank=defaultState();
 if(!raw||typeof raw!=='object')return blank;
 const r=raw as Partial<EndgameSave>;
 if(r.v!==1||typeof r.roadLicense!=='boolean'||typeof r.satellite!=='boolean'||typeof r.driver!=='boolean'||typeof r.autoRoute!=='boolean'||
  typeof r.automationEnabled!=='boolean'||!Array.isArray(r.vehicles)||r.vehicles.some(v=>!VEHICLES.includes(v))||
  new Set(r.vehicles).size!==r.vehicles.length||r.roadLicense!==r.vehicles.includes('van')||(!r.roadLicense&&r.vehicles.length>0)||
  !integer(r.manualCompleted,0,MANUAL_LIMIT)||!integer(r.autoCompleted,0,MANUAL_LIMIT)||!integer(r.manualRevenue,0,REVENUE_LIMIT)||!integer(r.autoRevenue,0,REVENUE_LIMIT)||
  !integer(r.driverCompleted??0,0,MANUAL_LIMIT)||!integer(r.driverRevenue??0,0,REVENUE_LIMIT)||
  !seconds(r.autoRemaining,AUTO_ROUTE_SECONDS)||!seconds(r.refreshRemaining,REFRESH_SECONDS)||!integer(r.serial,0,Number.MAX_SAFE_INTEGER-1)||!integer(r.cursor,0,templates.length-1)||
  !Array.isArray(r.offers)||r.offers.length>MAX_OFFERS)return blank;
 if((r.satellite||r.driver||r.autoRoute)&&!r.roadLicense||r.automationEnabled&&!r.autoRoute||
  r.autoRoute&&(!r.driver||!r.satellite||!r.vehicles.includes('truck'))||
  !playtest&&((r.satellite&&r.manualCompleted<4)||(r.driver&&r.manualCompleted<3)||(r.autoRoute&&r.manualCompleted<5)))return blank;
 const s:EndgameSave={v:1,roadLicense:r.roadLicense,vehicles:[...r.vehicles],satellite:r.satellite,driver:r.driver,autoRoute:r.autoRoute,automationEnabled:r.automationEnabled,
  manualCompleted:r.manualCompleted,manualRevenue:r.manualRevenue,autoCompleted:r.autoCompleted,autoRevenue:r.autoRevenue,driverCompleted:r.driverCompleted??0,driverRevenue:r.driverRevenue??0,autoRemaining:r.autoRemaining,
  refreshRemaining:r.refreshRemaining,serial:r.serial,cursor:r.cursor,offers:[],driverQueue:[]};
 const ids=new Set<number>(),usedTemplates=new Set<number>();
 const valid=(p:unknown):p is SavedOffer=>{
  if(!p||typeof p!=='object')return false;
  const o=p as Partial<SavedOffer>;
  if(!integer(o.serial,1,s.serial)||!integer(o.template,0,templates.length-1)||ids.has(o.serial)||usedTemplates.has(o.template)||!eligible(templates[o.template],s))return false;
  ids.add(o.serial);usedTemplates.add(o.template);return true;
 };
 if(r.active){if(!valid(r.active)||(r.active.phase!=='accepted'&&r.active.phase!=='loaded'))return blank;s.active={...cloneOffer(r.active),phase:r.active.phase};}
 if(r.driverJob){
  if(!s.driver||!valid(r.driverJob)||!seconds(r.driverJob.remaining,jobDuration(r.driverJob.template))||r.driverJob.remaining<=0)return blank;
  s.driverJob={...cloneOffer(r.driverJob),remaining:r.driverJob.remaining};
 }
 for(const p of r.offers){if(!valid(p))return blank;s.offers.push(cloneOffer(p));}
 s.secondDriver=r.secondDriver===true&&s.satellite&&s.driver&&(playtest||s.driverCompleted>=3);
 if(s.secondDriver&&r.secondDriverJob){
  const j=r.secondDriverJob;
  if(integer(j.template,0,templates.length-1)&&seconds(j.remaining,jobDuration(j.template,2))&&j.remaining>0&&(!s.driverJob||templates[s.driverJob.template].site!==templates[j.template].site)&&valid(j))s.secondDriverJob={...cloneOffer(j),remaining:j.remaining};
 }
 // Queue is an optional extension. Reject malformed or duplicate queue
 // entries without invalidating pre-existing offers, active cargo or jobs.
 if(s.satellite&&s.driver&&Array.isArray(r.driverQueue)&&r.driverQueue.length<=DRIVER_QUEUE_CAPACITY)for(const p of r.driverQueue)if(valid(p))s.driverQueue.push(cloneOffer(p));
 return s;
}
export class Endgame{
 private state:EndgameSave;
 private focus:readonly {site:CustomerSiteId;material:CustomerMaterial}[]=[];
 setOfferPriority(goals:readonly {site:CustomerSiteId;material:CustomerMaterial}[]){this.focus=goals.slice(0,3).map(g=>({site:g.site,material:g.material}));}
 constructor(raw?:unknown,readonly playtest=false){
  this.state=fromSave(raw,playtest);
  if(playtest){Object.assign(this.state,{roadLicense:true,vehicles:[...VEHICLES],satellite:true,driver:true,secondDriver:true,autoRoute:true});}
  if(this.state.roadLicense&&!this.state.offers.length&&!this.state.active&&!this.state.refreshRemaining)this.refreshOffers();
 }
 snapshot():EndgameSave{
  const s=this.state;return {...s,vehicles:[...s.vehicles],offers:s.offers.map(cloneOffer),driverQueue:s.driverQueue.map(cloneOffer),active:s.active?{...s.active}:undefined,driverJob:s.driverJob?{...s.driverJob}:undefined,secondDriverJob:s.secondDriverJob?{...s.secondDriverJob}:undefined};
 }
 get roadLicense(){return this.state.roadLicense;}
 get vehicles():readonly RoadVehicleId[]{return this.state.vehicles.slice();}
 get satellite(){return this.state.satellite;}
 get driver(){return this.state.driver;}
 get secondDriver(){return this.state.secondDriver===true;}
 get autoRoute(){return this.state.autoRoute;}
 get automationEnabled(){return this.state.automationEnabled;}
 get autoRemaining(){return this.state.autoRemaining;}
 get refreshRemaining(){return this.state.refreshRemaining;}
 get manualCompleted(){return this.state.manualCompleted;}
 get manualRevenue(){return this.state.manualRevenue;}
 get driverCompleted(){return this.state.driverCompleted;}
 get driverRevenue(){return this.state.driverRevenue;}
 get driverQueueEnabled(){return this.state.satellite&&this.state.driver;}
 get driverQueue():ContractOffer[]{return this.state.driverQueue.map(offer);}
 get nextQueued():ContractOffer|null{const p=this.state.driverQueue[0];return p?offer(p):null;}
 get driverJob():DriverJob|null{return this.jobAt(1);}
 get secondDriverJob():DriverJob|null{return this.jobAt(2);}
 private jobAt(driver:DriverSlot):DriverJob|null{
  const j=driver===2?this.state.secondDriverJob:this.state.driverJob;if(!j)return null;
  const o=offer(j),duration=jobDuration(j.template,driver);
  return {...o,...(driver===2?{driver}:{}),duration,remaining:j.remaining,netReward:driverNetReward(o.reward),phase:driverPhaseAt(o.site,o.vehicle,j.remaining,duration,driver),progress:Math.max(0,Math.min(1,1-j.remaining/duration))};
 }
 get autoCompleted(){return this.state.autoCompleted;}
 get autoRevenue(){return this.state.autoRevenue;}
 get offers():ContractOffer[]{return this.state.offers.map(offer);}
 get active():ActiveContract|null{const a=this.state.active;return a?{...offer(a),phase:a.phase}:null;}
 owns(key:EndgameUpgrade){return VEHICLE_UPGRADES.includes(key as typeof VEHICLE_UPGRADES[number])?this.state.vehicles.includes(key as RoadVehicleId):this.state[key as 'roadLicense'|'satellite'|'driver'|'secondDriver'|'autoRoute'];}
 requirements(key:EndgameUpgrade,industry:boolean):string[]{
  const s=this.state;
  if(this.owns(key))return [];
  if(key==='roadLicense')return industry?[]:['Industriehof freischalten'];
  if(!s.roadLicense)return ['Straßenlizenz kaufen'];
  if(key==='satellite')return s.manualCompleted>=4?[]:['Vier manuelle Kundenaufträge abschließen'];
  if(key==='driver')return s.manualCompleted>=3?[]:['Drei manuelle Kundenaufträge abschließen'];
  if(key==='secondDriver')return [...(!s.satellite?['Außenlager kaufen']:[]),...(!s.driver?['Fahrer einstellen']:[]),...(s.driverCompleted<3?['Drei Fahrertouren abschließen']:[])];
  if(key==='autoRoute')return [...(s.manualCompleted<5?['Fünf manuelle Kundenaufträge abschließen']:[]),...(!s.satellite?['Außenlager kaufen']:[]),...(!s.driver?['Fahrer einstellen']:[]),...(!s.vehicles.includes('truck')?['Lkw kaufen']:[])];
  return [];
 }
 canPurchase(key:EndgameUpgrade,cash:number,industry:boolean){return !!ENDGAME_UPGRADES[key]&&!this.owns(key)&&Number.isFinite(cash)&&cash>=ENDGAME_UPGRADES[key].cost&&!this.requirements(key,industry).length;}
 purchase(key:EndgameUpgrade,cash:number,industry:boolean){
  if(!this.canPurchase(key,cash,industry))return 0;
  const s=this.state;
  if(key==='roadLicense'){s.roadLicense=true;s.vehicles.push('van');}
  else if(key==='tow'||key==='flatbed'||key==='truck'){s.vehicles.push(key);s.cursor=templates.findIndex(t=>t.vehicle===key);}
  else s[key]=true;
  // Purchases grant access, not a refresh exploit. Initial license alone
  // starts the board; further types appear through the timed refresh.
  if(key==='roadLicense')this.refreshOffers();
  else if(s.offers.length<MAX_OFFERS&&s.refreshRemaining<=0)s.refreshRemaining=REFRESH_SECONDS;
  return ENDGAME_UPGRADES[key].cost;
 }
 accepts(id:string,vehicle:RoadVehicleId){const p=this.state.offers.find(p=>'customer-'+p.serial===id);return !this.state.active&&!!p&&eligible(templates[p.template],this.state)&&templates[p.template].vehicle===vehicle;}
 accept(id:string,vehicle:RoadVehicleId){
  if(!this.accepts(id,vehicle))return false;
  const s=this.state,p=s.offers.findIndex(p=>'customer-'+p.serial===id);
  s.active={...s.offers.splice(p,1)[0],phase:'accepted'};s.refreshRemaining=REFRESH_SECONDS;return true;
 }
 driverNetReward(id:string){
  const p=[...this.state.offers,...this.state.driverQueue].find(o=>'customer-'+o.serial===id);
  return p?driverNetReward(templates[p.template].reward):0;
 }
 canDispatch(id:string){
  const s=this.state,p=s.offers.find(p=>'customer-'+p.serial===id);
  return s.driver&&!s.driverJob&&!s.driverQueue.length&&!!p&&eligible(templates[p.template],s)&&(!s.secondDriverJob||templates[p.template].site!==templates[s.secondDriverJob.template].site);
 }
 dispatch(id:string){
  if(!this.canDispatch(id))return false;
  const s=this.state,i=s.offers.findIndex(p=>'customer-'+p.serial===id),p=s.offers.splice(i,1)[0];
  s.driverJob={...p,remaining:jobDuration(p.template)};s.refreshRemaining=REFRESH_SECONDS;return true;
 }
 canQueue(id:string){
  const s=this.state,p=s.offers.find(o=>'customer-'+o.serial===id);
  return this.driverQueueEnabled&&s.driverQueue.length<DRIVER_QUEUE_CAPACITY&&!!p&&eligible(templates[p.template],s);
 }
 enqueue(id:string){
  if(!this.canQueue(id))return false;
  const s=this.state,i=s.offers.findIndex(p=>'customer-'+p.serial===id);
  s.driverQueue.push(s.offers.splice(i,1)[0]);s.refreshRemaining=REFRESH_SECONDS;return true;
 }
 cancelQueued(id:string){
  const s=this.state,i=s.driverQueue.findIndex(p=>'customer-'+p.serial===id);
  if(i<0)return false;s.driverQueue.splice(i,1);s.refreshRemaining=REFRESH_SECONDS;return true;
 }
 startQueued(canStart:boolean,driver:DriverSlot=1){
  const s=this.state,key=driver===2?'secondDriverJob':'driverJob',other=driver===2?s.driverJob:s.secondDriverJob,p=s.driverQueue[0];
  if(canStart!==true||!this.driverQueueEnabled||(driver===2&&!this.secondDriver)||s[key]||!p||other&&templates[p.template].site===templates[other.template].site)return false;
  s.driverQueue.shift();s[key]={...p,remaining:jobDuration(p.template,driver)};return true;
 }
 tickDriver(dt:number,canAdvance:boolean,driver:DriverSlot=1){
  const s=this.state,key=driver===2?'secondDriverJob':'driverJob',j=s[key];
  if(!j||!canAdvance||!Number.isFinite(dt)||dt<=0)return 0;
  j.remaining=Math.max(0,j.remaining-Math.min(dt,60));
  if(j.remaining>1e-8)return 0;
  const reward=driverNetReward(templates[j.template].reward);
  delete s[key];s.driverCompleted=Math.min(MANUAL_LIMIT,s.driverCompleted+1);
  s.driverRevenue=Math.min(REVENUE_LIMIT,s.driverRevenue+reward);
  if(!s.refreshRemaining)s.refreshRemaining=REFRESH_SECONDS;
  return reward;
 }
 reject(id:string){
  const s=this.state,i=s.offers.findIndex(p=>'customer-'+p.serial===id);
  if(i<0)return false;
  s.offers.splice(i,1);s.refreshRemaining=REFRESH_SECONDS;return true;
 }
 loadAtSite(site:CustomerSiteId,vehicle:RoadVehicleId){
  const a=this.state.active;
  if(!a||a.phase!=='accepted'||templates[a.template].site!==site||templates[a.template].vehicle!==vehicle)return false;
  a.phase='loaded';return true;
 }
 deliverAtFactory(vehicle:RoadVehicleId){
  const s=this.state,a=s.active;
  if(!a||a.phase!=='loaded'||templates[a.template].vehicle!==vehicle)return 0;
  const reward=templates[a.template].reward;
  // Mutate ownership before returning the credit so repeated interaction
  // (including after reload) has no claim.
  delete s.active;s.manualCompleted=Math.min(MANUAL_LIMIT,s.manualCompleted+1);
  s.manualRevenue=Math.min(REVENUE_LIMIT,s.manualRevenue+reward);
  if(!s.refreshRemaining)s.refreshRemaining=REFRESH_SECONDS;
  return reward;
 }
 setAutomation(enabled:boolean){
  if(!this.state.autoRoute||typeof enabled!=='boolean')return false;
  this.state.automationEnabled=enabled;return true;
 }
 tick(dt:number,routeCanAdvance=true){
  if(!Number.isFinite(dt)||dt<=0||!this.state.roadLicense)return 0;
  // Call with the time from an active gameplay frame, not wall clock. Limit
  // a delayed frame and never simulate offline time on load.
  dt=Math.min(60,dt);
  const s=this.state;
  if(s.refreshRemaining>0){
   s.refreshRemaining=Math.max(0,s.refreshRemaining-dt);
   if(!s.refreshRemaining)this.refreshOffers();
  }
  if(!s.autoRoute||!s.automationEnabled||!routeCanAdvance)return 0;
  s.autoRemaining-=dt;
  if(s.autoRemaining>1e-8)return 0;
  s.autoRemaining=AUTO_ROUTE_SECONDS+Math.min(0,s.autoRemaining);
  s.autoCompleted=Math.min(MANUAL_LIMIT,s.autoCompleted+1);s.autoRevenue=Math.min(REVENUE_LIMIT,s.autoRevenue+AUTO_ROUTE_REWARD);
  return AUTO_ROUTE_REWARD;
 }
 private refreshOffers(){
  const s=this.state,used=new Set(s.offers.map(p=>p.template));
  if(s.active)used.add(s.active.template);
  if(s.driverJob)used.add(s.driverJob.template);
  if(s.secondDriverJob)used.add(s.secondDriverJob.template);
  for(const p of s.driverQueue)used.add(p.template);
  // Optional framework can prefer at most one slot during normal timed
  // refresh. No instant offers and no separate refresh/reward mechanism.
  const wanted=(t:Template)=>this.focus.some(g=>g.site===t.site&&g.material===t.material);
  if(s.offers.length<MAX_OFFERS&&this.focus.length&&!s.offers.some(o=>wanted(templates[o.template]))&&s.serial<Number.MAX_SAFE_INTEGER-1){
   for(let scan=0;scan<templates.length;scan++){const i=(s.cursor+scan)%templates.length;if(used.has(i)||!eligible(templates[i],s)||!wanted(templates[i]))continue;s.offers.push({serial:++s.serial,template:i});used.add(i);break;}
  }
  // Deterministic rotating order, at most a fixed number of offers per board.
  // Rejected offers cannot be immediately replaced, even after reload.
  for(let scan=0;scan<templates.length&&s.offers.length<MAX_OFFERS;scan++){
   const i=s.cursor;s.cursor=(s.cursor+1)%templates.length;
   if(used.has(i)||!eligible(templates[i],s)||s.serial>=Number.MAX_SAFE_INTEGER-1)continue;
   s.offers.push({serial:++s.serial,template:i});used.add(i);
  }
 }
}
