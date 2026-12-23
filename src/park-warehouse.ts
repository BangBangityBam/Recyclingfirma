// Material custody is separate from the contract's service-fee payout.
// All counts are integer game cargo units; weight is an estimated planning
// value, not an actual simulated mass. No stock is invented on migration.
import type {ContractOffer,CustomerMaterial} from './endgame';
import type {Works} from './works';
import type {RoadCargo,RoadVehicle} from './road-fleet';
import {PLANTS,plantMaterials,isPlant,blankPlant,validPlant,RESIDUE_PICKUP_SECONDS,energySeconds,type PlantMaterial,type PlantState} from './park-plants';
import {RESEARCH,RESEARCH_PLANTS,blankResearch,validResearch,researchBit,type ResearchState} from './park-research';
export const MATERIALS:readonly CustomerMaterial[]=['metal','cardboard','plastic','mixed','wreck','bulk',...plantMaterials];
export const MATERIAL_NAMES:Record<CustomerMaterial,string>={metal:'Metallschrott',cardboard:'Karton',plastic:'Kunststoff',mixed:'Mischschrott',wreck:'Altfahrzeuge',bulk:'Sperrgut',glass:'Altglas',electronics:'Elektroschrott',rubble:'Bauschutt',tires:'Altreifen',hazardous:'Versiegelter Sondermüll',bio:'Biomüll'};
export const UNIT_KG:Record<CustomerMaterial,number>={metal:30,cardboard:8,plastic:12,mixed:22,wreck:1200,bulk:75,glass:30,electronics:40,rubble:100,tires:100,hazardous:10,bio:50};
export const warehouseCapacity=120, sortingCapacity=48, sortingBatch=12, satelliteCapacity=72;
export const PARK_TRANSFER_ID='park-internal-sort';
export const transferCapacity=(vehicle:RoadVehicle)=>vehicle==='van'?6:vehicle==='truck'?12:0;
export type TransferRoute='satellite-receipt'|'receipt-storage'|'storage-sort'|'receipt-dismantle'|'storage-dismantle'|'receipt-wood'|'storage-wood'|`receipt-${PlantMaterial}`|`storage-${PlantMaterial}`|'electronics-hazardous';
export const dismantleCapacity=3,dismantleSeconds=10;
export const isResidueRoute=(route:TransferRoute|undefined)=>route==='electronics-hazardous';
const isReceipt=(route:TransferRoute)=>route.startsWith('receipt-');
export const isSatelliteRoute=(route:TransferRoute|undefined)=>route==='satellite-receipt';
const sourceBucket=(route:TransferRoute)=>isSatelliteRoute(route)?'satellite':isReceipt(route)?'inbound':'stored';
const isDismantle=(route:TransferRoute)=>route.endsWith('-dismantle');
const isWood=(route:TransferRoute)=>route.endsWith('-wood');
export const woodCapacity=12,woodRawCapacity=24,woodBoardCapacity=12,woodDismantleSeconds=8,woodBoardSeconds=6,woodBoardPrice=24;
export const routePlant=(route:TransferRoute|undefined):PlantMaterial|undefined=>{const m=route?.split('-')[1];return isPlant(m)?m:undefined;};
const validRoutes:readonly TransferRoute[]=['satellite-receipt','receipt-storage','storage-sort','receipt-dismantle','storage-dismantle','receipt-wood','storage-wood','electronics-hazardous',...plantMaterials.flatMap(m=>[`receipt-${m}`,`storage-${m}`] as TransferRoute[])];
const transferLimit=(vehicle:RoadVehicle,route:TransferRoute)=>isDismantle(route)?(vehicle==='tow'||vehicle==='flatbed'?1:0):isWood(route)?(vehicle==='truck'?8:0):routePlant(route)==='rubble'?(vehicle==='truck'?6:0):routePlant(route)==='hazardous'?(vehicle==='truck'?8:0):transferCapacity(vehicle);
type Shipment={material:CustomerMaterial;amount:number;vehicle:RoadVehicle;route:TransferRoute;loaded:boolean;owner?:'shuttle'};
const satelliteLimit=(vehicle:RoadVehicle,material:CustomerMaterial)=>material==='hazardous'?0:material==='wreck'?(vehicle==='tow'||vehicle==='flatbed'?1:0):material==='bulk'?(vehicle==='truck'?8:0):material==='rubble'?(vehicle==='truck'?6:0):transferCapacity(vehicle);
const shipmentLimit=(vehicle:RoadVehicle,route:TransferRoute,material:CustomerMaterial)=>isSatelliteRoute(route)?satelliteLimit(vehicle,material):transferLimit(vehicle,route);
const shipmentKind=(s:Shipment)=>isSatelliteRoute(s.route)?(s.material==='wreck'?(s.vehicle==='tow'?'wreck':'car'):s.material==='bulk'?'bulk':s.material==='rubble'?'rubble':s.material==='tires'?'tires':s.material==='bio'?'organics':'boxes'):isDismantle(s.route)?(s.vehicle==='tow'?'wreck':'car'):isWood(s.route)?'bulk':routePlant(s.route)==='rubble'?'rubble':routePlant(s.route)==='tires'?'tires':routePlant(s.route)==='hazardous'?'sealed':routePlant(s.route)==='bio'?'organics':'boxes';
const shipmentCargo=(s:Shipment):RoadCargo=>({jobId:PARK_TRANSFER_ID,kind:shipmentKind(s),vehicle:s.vehicle});

type SortCycle={material:CustomerMaterial;amount:number;remaining:number};
export const sortingSeconds=(amount:number)=>2+amount*.5;
type Receipt={id:string;material:CustomerMaterial;amount:number;source:'manual'|'driver'};
type LegacyLedger={v:1,inbound:number[],stored:number[],released:number[],total:number[],recent:Receipt[]};
type LedgerSave=Omit<LegacyLedger,'v'>&{v:2,satellite:number[],sorting:number[],shipment:Shipment|null,cycle:SortCycle|null,dismantling:number,dismantleLeft:number,woodQueue:number,woodLeft:number,woodRaw:number,boardLeft:number,woodBoards:number,woodSold:number,plants:Record<PlantMaterial,PlantState>,research:ResearchState};
const zeros=()=>MATERIALS.map(()=>0);
const count=(n:unknown):n is number=>Number.isSafeInteger(n)&&Number(n)>=0&&Number(n)<=999999999;
const counts=(a:unknown)=>Array.isArray(a)&&a.length>=6&&a.length<=MATERIALS.length&&a.every(count);
const pad=(a:number[])=>MATERIALS.map((_,i)=>a[i]??0);
const blankPlants=()=>Object.fromEntries(plantMaterials.map(m=>[m,blankPlant(m)])) as Record<PlantMaterial,PlantState>;
const receiptValid=(x:unknown):x is Receipt=>{
 if(!x||typeof x!=='object')return false;
 const r=x as Receipt;
 return /^customer-[1-9][0-9]*$/.test(r.id)&&MATERIALS.includes(r.material)&&count(r.amount)&&r.amount>0&&r.amount<=24&&['manual','driver'].includes(r.source);
};
export class ParkWarehouse{
 private s:LedgerSave={v:2,inbound:zeros(),stored:zeros(),released:zeros(),total:zeros(),recent:[],satellite:zeros(),sorting:zeros(),shipment:null,cycle:null,dismantling:0,dismantleLeft:0,woodQueue:0,woodLeft:0,woodRaw:0,boardLeft:0,woodBoards:0,woodSold:0,plants:blankPlants(),research:blankResearch()};
 constructor(raw?:unknown){
  if(!raw||typeof raw!=='object')return;
  const r=raw as LedgerSave|LegacyLedger;
  if((r.v!==1&&r.v!==2)||![r.inbound,r.stored,r.released,r.total].every(counts)||!Array.isArray(r.recent)||r.recent.length>64||!r.recent.every(receiptValid)||new Set(r.recent.map(x=>x.id)).size!==r.recent.length)return;
  const woodQueue=r.v===2?r.woodQueue??0:0,woodLeft=r.v===2?r.woodLeft??0:0,woodRaw=r.v===2?r.woodRaw??0:0,boardLeft=r.v===2?r.boardLeft??0:0,woodBoards=r.v===2?r.woodBoards??0:0,woodSold=r.v===2?r.woodSold??0:0;
  const sortingRaw=r.v===2?r.sorting:zeros(),shipment=r.v===2?r.shipment:null,cycle=r.v===2?r.cycle:null,dismantling=r.v===2?r.dismantling??0:0,dismantleLeft=r.v===2?r.dismantleLeft??0:0;
  if(!counts(sortingRaw)||(r.v===2&&sortingRaw.length!==r.total.length)||![r.inbound,r.stored,r.released].every(a=>a.length===r.total.length))return;
  const satelliteRaw=r.v===2?r.satellite??zeros():zeros();if(!counts(satelliteRaw))return;const satellite=pad(satelliteRaw);
  if(satellite[MATERIALS.indexOf('hazardous')]||satellite.reduce((a,b)=>a+b,0)>satelliteCapacity)return;
  const sorting=pad(sortingRaw),plants=blankPlants();
  if(sorting.some((n,i)=>n&&!this.canRelease(MATERIALS[i]))||sorting.reduce((a,b)=>a+b,0)>sortingCapacity)return;
  if(shipment!==null&&(!shipment||(shipment.owner!==undefined&&(shipment.owner!=='shuttle'||shipment.route!=='receipt-storage'||shipment.vehicle!=='van'||!['metal','cardboard','plastic','mixed'].includes(shipment.material)))||!validRoutes.includes(shipment.route)||(isSatelliteRoute(shipment.route)?(!MATERIALS.includes(shipment.material)||shipment.material==='hazardous'):isDismantle(shipment.route)?shipment.material!=='wreck':isWood(shipment.route)?shipment.material!=='bulk':routePlant(shipment.route)?shipment.material!==routePlant(shipment.route):!this.canRelease(shipment.material))||!shipment.loaded||!count(shipment.amount)||shipment.amount<1||shipment.amount>shipmentLimit(shipment.vehicle,shipment.route,shipment.material)))return;
  if(satellite.reduce((a,b)=>a+b,0)+(shipment&&isSatelliteRoute(shipment.route)?shipment.amount:0)>satelliteCapacity)return;
  if(!count(dismantling)||dismantling+(shipment&&isDismantle(shipment.route)?shipment.amount:0)>dismantleCapacity||!Number.isFinite(dismantleLeft)||dismantleLeft<0||dismantleLeft>dismantleSeconds||dismantleLeft>0&&!dismantling)return;
  if(![woodQueue,woodRaw,woodBoards,woodSold].every(count)||woodQueue+(shipment&&isWood(shipment.route)?shipment.amount:0)>woodCapacity||woodRaw>woodRawCapacity||woodBoards+(boardLeft>0?1:0)>woodBoardCapacity||!Number.isFinite(woodLeft)||woodLeft<0||woodLeft>woodDismantleSeconds||woodLeft>0&&!woodQueue||!Number.isFinite(boardLeft)||boardLeft<0||boardLeft>woodBoardSeconds||r.released[MATERIALS.indexOf('bulk')]*2!==woodRaw+2*(woodBoards+woodSold+(boardLeft>0?1:0)))return;
  if(sorting.reduce((a,b)=>a+b,0)+(shipment?.route==='storage-sort'?shipment.amount:0)>sortingCapacity||r.stored.reduce((a,b)=>a+b,0)+(shipment?.route==='receipt-storage'?shipment.amount:0)>warehouseCapacity)return;
  if(cycle!==null&&(!cycle||!this.canRelease(cycle.material)||!count(cycle.amount)||!cycle.amount||cycle.amount>sortingBatch||cycle.amount>sorting[MATERIALS.indexOf(cycle.material)]||!Number.isFinite(cycle.remaining)||cycle.remaining<0||cycle.remaining>sortingSeconds(cycle.amount)))return;
  for(const m of plantMaterials){const state=r.v===2?r.plants?.[m]??blankPlant(m):blankPlant(m);if(!validPlant(m,state,r.released[MATERIALS.indexOf(m)]??0,shipment&&routePlant(shipment.route)===m?shipment.amount:0))return;plants[m]={...state,...(PLANTS[m].energyUnits?{energySent:state.energySent??0,energyPaid:state.energyPaid??0,energyJob:state.energyJob?{...state.energyJob}:null}:{}),...(m==='electronics'?{residueInternalOut:state.residueInternalOut??0}:{}),...(PLANTS[m].metalUnits?{metalSent:state.metalSent??0}:{}),...(PLANTS[m].residueCapacity?{residueSent:state.residueSent??0,residueJob:state.residueJob?{...state.residueJob}:null}:{})};}
  const research=r.v===2?r.research??blankResearch():blankResearch();if(!validResearch(research,plants))return;
  const internal=plants.electronics.residueInternalOut??0;
  if(internal>(r.total[MATERIALS.indexOf('hazardous')]??0)||shipment&&isResidueRoute(shipment.route)&&internal<shipment.amount)return;
  if(pad(r.total).some((n,i)=>n!==(r.inbound[i]??0)+(r.stored[i]??0)+(r.released[i]??0)+satellite[i]+sorting[i]+(MATERIALS[i]==='wreck'?dismantling:MATERIALS[i]==='bulk'?woodQueue:isPlant(MATERIALS[i])?plants[MATERIALS[i] as PlantMaterial].queue:0)+(shipment?.material===MATERIALS[i]?shipment.amount:0))||r.stored.reduce((a,b)=>a+b,0)>warehouseCapacity)return;
  this.s={v:2,inbound:pad(r.inbound),stored:pad(r.stored),released:pad(r.released),total:pad(r.total),recent:r.recent.map(x=>({...x})),satellite,sorting:[...sorting],shipment:shipment?{...shipment}:null,cycle:cycle?{...cycle}:null,dismantling,dismantleLeft,woodQueue,woodLeft,woodRaw,boardLeft,woodBoards,woodSold,plants,research:{...research,active:research.active?{...research.active}:null}};
 }
 snapshot():LedgerSave{
  const shipment=this.s.shipment,stored=[...this.s.stored],inbound=[...this.s.inbound],satellite=[...this.s.satellite];
  // RoadFleet snapshots rewind unfinished loading; do exactly the same for
  // custody, retaining the stock at its source on reload.
  if(shipment&&!shipment.loaded&&!isResidueRoute(shipment.route))({inbound,stored,satellite}[sourceBucket(shipment.route)])[MATERIALS.indexOf(shipment.material)]+=shipment.amount;
  return {v:2,inbound,stored,satellite,released:[...this.s.released],total:[...this.s.total],recent:this.s.recent.map(x=>({...x})),sorting:[...this.s.sorting],shipment:shipment?.loaded?{...shipment}:null,cycle:this.s.cycle?{...this.s.cycle}:null,dismantling:this.s.dismantling,dismantleLeft:this.s.dismantleLeft,woodQueue:this.s.woodQueue,woodLeft:this.s.woodLeft,woodRaw:this.s.woodRaw,boardLeft:this.s.boardLeft,woodBoards:this.s.woodBoards,woodSold:this.s.woodSold,plants:Object.fromEntries(plantMaterials.map(m=>[m,this.plant(m)])) as Record<PlantMaterial,PlantState>,research:this.research};
 }
 get used(){return this.s.stored.reduce((a,b)=>a+b,0)+(this.s.shipment&&(this.s.shipment.route==='receipt-storage'||(!isReceipt(this.s.shipment.route)&&!isSatelliteRoute(this.s.shipment.route)&&!isResidueRoute(this.s.shipment.route)&&!this.s.shipment.loaded))?this.s.shipment.amount:0);}
 get free(){return warehouseCapacity-this.used;}
 get satelliteUsed(){const s=this.s.shipment;return this.s.satellite.reduce((a,b)=>a+b,0)+(s&&isSatelliteRoute(s.route)?s.amount:0);}
 get satelliteFree(){return satelliteCapacity-this.satelliteUsed;}
 satelliteStock(material:CustomerMaterial){return this.s.satellite[MATERIALS.indexOf(material)]??0;}
 get sortingUsed(){return this.s.sorting.reduce((a,b)=>a+b,0);}
 get shipment(){return this.s.shipment?{...this.s.shipment}:null;}
 get cycle(){return this.s.cycle?{...this.s.cycle}:null;}
 balance(material:CustomerMaterial){const i=MATERIALS.indexOf(material),shipment=this.s.shipment;return {inbound:this.s.inbound[i]??0,stored:this.s.stored[i]??0,released:this.s.released[i]??0,total:this.s.total[i]??0,sorting:this.s.sorting[i]??0,dismantling:material==='wreck'?this.s.dismantling:0,woodQueue:material==='bulk'?this.s.woodQueue:0,transit:shipment?.material===material&&(!isResidueRoute(shipment.route)||shipment.loaded)?shipment.amount:0};}
 get dismantling(){return this.s.dismantling;}
 get dismantleLeft(){return this.s.dismantleLeft;}
 get dismantleFree(){const s=this.s.shipment;return dismantleCapacity-this.s.dismantling-(s&&isDismantle(s.route)?s.amount:0);}
 transferAmount(material:CustomerMaterial,vehicle:RoadVehicle,route:TransferRoute='storage-sort'){
  if(!validRoutes.includes(route)||this.s.shipment||(isSatelliteRoute(route)?material==='hazardous':isDismantle(route)?material!=='wreck':isWood(route)?material!=='bulk':routePlant(route)?material!==routePlant(route):!this.canRelease(material)))return 0;
  if(isSatelliteRoute(route))return Math.min(this.satelliteStock(material),satelliteLimit(vehicle,material));
  if(isResidueRoute(route))return this.s.plants.electronics.residueJob?0:Math.min(this.residueHeld('electronics'),transferLimit(vehicle,route),this.plantFree('hazardous'),999999999-this.balance('hazardous').total);
  return Math.min(isReceipt(route)?this.balance(material).inbound:this.balance(material).stored,transferLimit(vehicle,route),isDismantle(route)?this.dismantleFree:isWood(route)?this.woodFree:routePlant(route)?this.plantFree(routePlant(route)!):route==='receipt-storage'?this.free:sortingCapacity-this.sortingUsed);
 }
 reserveTransfer(material:CustomerMaterial,vehicle:RoadVehicle,route:TransferRoute='storage-sort',owner?:'shuttle'):RoadCargo|null{
  if(owner&&(vehicle!=='van'||route!=='receipt-storage'||!['metal','cardboard','plastic','mixed'].includes(material)))return null;
  const amount=this.transferAmount(material,vehicle,route);if(!amount)return null;
  if(!isResidueRoute(route))this.s[sourceBucket(route)][MATERIALS.indexOf(material)]-=amount;this.s.shipment={material,amount,vehicle,route,loaded:false,...(owner?{owner}:{} )};
  return shipmentCargo(this.s.shipment);
 }
 cancelLoading(owner?:'shuttle'){const s=this.s.shipment;if(!s||s.loaded||s.owner!==owner)return false;if(!isResidueRoute(s.route))this.s[sourceBucket(s.route)][MATERIALS.indexOf(s.material)]+=s.amount;this.s.shipment=null;return true;}
 completeLoading(c:RoadCargo,owner?:'shuttle'){const s=this.s.shipment;if(!s||s.loaded||s.owner!==owner||c.jobId!==PARK_TRANSFER_ID||c.vehicle!==s.vehicle||c.kind!==shipmentKind(s))return false;if(isResidueRoute(s.route)){const src=this.s.plants.electronics,i=MATERIALS.indexOf('hazardous');if(src.residueJob||this.residueHeld('electronics')<s.amount||this.s.total[i]+s.amount>999999999)return false;src.residueSent=(src.residueSent??0)+s.amount;src.residueInternalOut=(src.residueInternalOut??0)+s.amount;this.s.total[i]+=s.amount;}s.loaded=true;return true;}
 recoverShipment(){const s=this.s.shipment;if(!s)return false;if(!isResidueRoute(s.route)||s.loaded)this.s[isSatelliteRoute(s.route)?'satellite':'inbound'][MATERIALS.indexOf(s.material)]+=s.amount;this.s.shipment=null;return true;}
 get transferCargo():RoadCargo|null{const s=this.s.shipment;return s?.loaded&&!s.owner?shipmentCargo(s):null;}
 get shuttleCargo():RoadCargo|null{const s=this.s.shipment;return s?.loaded&&s.owner==='shuttle'?shipmentCargo(s):null;}
 completeUnloading(c:RoadCargo,owner?:'shuttle'){
  const s=this.s.shipment;if(!s?.loaded||s.owner!==owner||c.jobId!==PARK_TRANSFER_ID||c.vehicle!==s.vehicle||c.kind!==shipmentKind(s)||(s.route==='storage-sort'&&this.sortingUsed+s.amount>sortingCapacity)||(s.route==='receipt-storage'&&this.used>warehouseCapacity)||(isDismantle(s.route)&&this.s.dismantling+s.amount>dismantleCapacity)||(isWood(s.route)&&this.s.woodQueue+s.amount>woodCapacity)||(routePlant(s.route)&&this.s.plants[routePlant(s.route)!].queue+s.amount>PLANTS[routePlant(s.route)!].queueCapacity))return false;
  if(isSatelliteRoute(s.route))this.s.inbound[MATERIALS.indexOf(s.material)]+=s.amount;else if(isDismantle(s.route))this.s.dismantling+=s.amount;else if(isWood(s.route))this.s.woodQueue+=s.amount;else if(routePlant(s.route))this.s.plants[routePlant(s.route)!].queue+=s.amount;else this.s[s.route==='receipt-storage'?'stored':'sorting'][MATERIALS.indexOf(s.material)]+=s.amount;
  this.s.shipment=null;return true;
 }
 // Customer wreck directly unloaded in plot 12. Still requires the same
 // one-time Endgame payout and recorded receipt first.
 stageDeliveredWreck(){const i=MATERIALS.indexOf('wreck');if(this.dismantleFree<1||!this.s.inbound[i])return false;this.s.inbound[i]--;this.s.dismantling++;return true;}
 startDismantle(){if(!this.s.dismantling||this.s.dismantleLeft>0)return false;this.s.dismantleLeft=dismantleSeconds;return true;}
 tickDismantle(dt:number,works:Works){
  if(!this.s.dismantleLeft||!Number.isFinite(dt)||dt<=0)return false;
  const next=Math.max(0,this.s.dismantleLeft-dt);
  if(next>1e-6){this.s.dismantleLeft=next;return false;}
  // Hold finished cycle if its raw-material outputs have no storage room.
  if(works.stock[0]>999999987||works.stock[2]>999999995){this.s.dismantleLeft=.001;return false;}
  this.s.dismantleLeft=0;this.s.dismantling--;this.s.released[MATERIALS.indexOf('wreck')]++;
  works.recover('metal',12);works.recover('plastic',4);return true;
 }
 get woodQueue(){return this.s.woodQueue;}
 get woodFree(){const s=this.s.shipment;return woodCapacity-this.s.woodQueue-(s&&isWood(s.route)?s.amount:0);}
 get woodLeft(){return this.s.woodLeft;}
 get woodRaw(){return this.s.woodRaw;}
 get boardLeft(){return this.s.boardLeft;}
 get woodBoards(){return this.s.woodBoards;}
 get woodSold(){return this.s.woodSold;}
 stageDeliveredBulk(amount:number){const i=MATERIALS.indexOf('bulk');if(!count(amount)||!amount||amount>this.woodFree||amount>this.s.inbound[i])return false;this.s.inbound[i]-=amount;this.s.woodQueue+=amount;return true;}
 startWoodDismantle(){if(!this.s.woodQueue||this.s.woodLeft||this.s.woodRaw+2>woodRawCapacity)return false;this.s.woodLeft=woodDismantleSeconds;return true;}
 startWoodBoard(){if(this.s.boardLeft||this.s.woodRaw<2||this.s.woodBoards>=woodBoardCapacity)return false;this.s.woodRaw-=2;this.s.boardLeft=woodBoardSeconds;return true;}
 tickWood(dt:number,works:Works){
  if(!Number.isFinite(dt)||dt<=0)return false;
  let changed=false;
  if(this.s.woodLeft>0){this.s.woodLeft=Math.max(0,this.s.woodLeft-dt);if(this.s.woodLeft<=1e-6){
   if(this.s.woodRaw+2>woodRawCapacity||works.stock[0]>=999999999)this.s.woodLeft=.001;
   else{this.s.woodLeft=0;this.s.woodQueue--;this.s.released[MATERIALS.indexOf('bulk')]++;this.s.woodRaw+=2;works.recover('metal',1);changed=true;}
  }}
  if(this.s.boardLeft>0){this.s.boardLeft=Math.max(0,this.s.boardLeft-dt);if(this.s.boardLeft<=1e-6){this.s.boardLeft=0;this.s.woodBoards++;changed=true;}}
  return changed;
 }
 sellWoodBoard(){if(!this.s.woodBoards||this.s.woodSold>=999999999)return 0;this.s.woodBoards--;this.s.woodSold++;return woodBoardPrice;}
 plant(m:PlantMaterial){const s=this.s.plants[m];return {...s,...(s.energyJob?{energyJob:{...s.energyJob}}:{}),...(s.residueJob?{residueJob:{...s.residueJob}}:{})};}
 energyHeld(m:PlantMaterial){return this.s.released[MATERIALS.indexOf(m)]*PLANTS[m].energyUnits-(this.s.plants[m].energySent??0);}
 startEnergyFeed(m:PlantMaterial){const s=this.s.plants[m],amount=Math.min(6,this.energyHeld(m));if(!PLANTS[m].energyUnits||!amount||s.energyJob)return false;s.energyJob={amount,left:energySeconds(amount)};return true;}
 claimEnergy(m:PlantMaterial){const s=this.s.plants[m],n=(s.energySent??0)-(s.energyPaid??0);if(!n||!PLANTS[m].energyPrice)return 0;s.energyPaid=s.energySent;return n*PLANTS[m].energyPrice;}
 metalHeld(m:PlantMaterial){return this.s.released[MATERIALS.indexOf(m)]*PLANTS[m].metalUnits-(this.s.plants[m].metalSent??0);}
 sendPlantMetal(m:PlantMaterial,works:Works){const held=this.metalHeld(m),n=Math.min(held,999999999-works.stock[0]);if(n<=0)return 0;this.s.plants[m].metalSent=(this.s.plants[m].metalSent??0)+n;works.recover('metal',n);return n;}
 residueHeld(m:PlantMaterial){return PLANTS[m].residueCapacity?this.s.released[MATERIALS.indexOf(m)]-(this.s.plants[m].residueSent??0):0;}
 startResiduePickup(m:PlantMaterial){const s=this.s.plants[m],amount=this.residueHeld(m);if(!PLANTS[m].residueCapacity||!amount||s.residueJob||m==='electronics'&&isResidueRoute(this.s.shipment?.route))return false;s.residueJob={amount,left:RESIDUE_PICKUP_SECONDS};return true;}
 plantFree(m:PlantMaterial){const s=this.s.shipment;return PLANTS[m].queueCapacity-this.s.plants[m].queue-(s&&routePlant(s.route)===m?s.amount:0);}
 stagePlant(m:PlantMaterial,amount:number){const i=MATERIALS.indexOf(m);if(!count(amount)||!amount||amount>this.plantFree(m)||amount>this.s.inbound[i])return false;this.s.inbound[i]-=amount;this.s.plants[m].queue+=amount;return true;}
 startPlantFirst(m:PlantMaterial){const s=this.s.plants[m],c=PLANTS[m];if(!s.queue||s.firstLeft||s.raw+c.yield>c.rawCapacity||this.energyHeld(m)+c.energyUnits>c.energyCapacity||this.metalHeld(m)+c.metalUnits>c.metalCapacity||c.residueCapacity&&this.residueHeld(m)>=c.residueCapacity)return false;s.firstLeft=c.firstSeconds;return true;}
 startPlantSecond(m:PlantMaterial){const s=this.s.plants[m],c=PLANTS[m];if(s.secondLeft||s.raw<c.recipe||s.products>=c.productCapacity)return false;s.raw-=c.recipe;s.secondLeft=c.secondSeconds;return true;}
 get research(){const r=this.s.research;return {...r,active:r.active?{...r.active}:null};}
 researchReady(id:number){return Number.isSafeInteger(id)&&id>=0&&id<RESEARCH.length&&!this.s.research.active&&!(this.s.research.owned&(1<<id))&&RESEARCH[id].samples.every(([m,n])=>this.s.plants[m].products>=n);}
 startResearch(id:number){if(!this.researchReady(id))return false;for(const [m,n] of RESEARCH[id].samples){const s=this.s.plants[m];s.products-=n;s.researchUsed=(s.researchUsed??0)+n;}this.s.research.active={id,left:RESEARCH[id].seconds};return true;}
 autoEnabled(stage:0|1|2,m:PlantMaterial){const r=this.s.research,b=researchBit(m);return stage===2?m==='bio'&&r.autoEnergy:!!(b&&(stage===0?r.autoFirst:r.autoSecond)&b);}
 setPlantAuto(stage:0|1|2,m:PlantMaterial,enabled:boolean){const r=this.s.research,b=researchBit(m);if(!b||!Number.isInteger(stage)||stage<0||stage>2||typeof enabled!=='boolean'||!(r.owned&(1<<stage))||stage===2&&m!=='bio')return false;
  if(stage===2)r.autoEnergy=enabled;else{const k=stage===0?'autoFirst':'autoSecond';r[k]=enabled?r[k]|b:r[k]&~b;}return true;
 }
 tickPlants(dt:number){
  if(!Number.isFinite(dt)||dt<=0)return false;let changed=false;
  for(const m of plantMaterials){const s=this.s.plants[m],c=PLANTS[m];
   if(s.firstLeft>0){s.firstLeft=Math.max(0,s.firstLeft-dt);if(s.firstLeft<=1e-6){s.firstLeft=0;s.queue--;s.raw+=c.yield;this.s.released[MATERIALS.indexOf(m)]++;changed=true;}}
   if(s.energyJob){s.energyJob.left=Math.max(0,s.energyJob.left-dt);if(s.energyJob.left<=1e-6){s.energySent=(s.energySent??0)+s.energyJob.amount;s.energyJob=null;changed=true;}}
   if(s.residueJob){s.residueJob.left=Math.max(0,s.residueJob.left-dt);if(s.residueJob.left<=1e-6){s.residueSent=(s.residueSent??0)+s.residueJob.amount;s.residueJob=null;changed=true;}}
   if(s.secondLeft>0){s.secondLeft=Math.max(0,s.secondLeft-dt);if(s.secondLeft<=1e-6){s.secondLeft=0;s.products++;changed=true;}}
  }
  const r=this.s.research;if(r.active){r.active.left=Math.max(0,r.active.left-dt);if(r.active.left<=1e-6){r.owned|=1<<r.active.id;r.active=null;changed=true;}}
  // Start only after ticking the existing cycles. No double time credit in
  // the frame that a new automatic cycle begins, no automatic product sales.
  if(r.autoFirst||r.autoSecond)for(const m of RESEARCH_PLANTS){
   if(this.autoEnabled(0,m)&&this.startPlantFirst(m))changed=true;
   if(this.autoEnabled(1,m)&&this.startPlantSecond(m))changed=true;
  }
  if(r.autoEnergy&&this.startEnergyFeed('bio'))changed=true;
  return changed;
 }
 sellPlant(m:PlantMaterial){const s=this.s.plants[m];if(!PLANTS[m].price||!s.products||s.sold>=999999999)return 0;s.products--;s.sold++;return PLANTS[m].price;}
 handoverHazardous(){const s=this.s.plants.hazardous;if(!s.products||s.sold>=999999999)return false;s.products--;s.sold++;return true;}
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
 receive(offer:Pick<ContractOffer,'id'|'material'|'amount'>,source:Receipt['source'],location:'factory'|'satellite'='factory'){
  // Only call after Endgame's one-time completion returned a nonzero fee.
  // A bounded receipt journal additionally catches duplicate callbacks.
  const r:Receipt={id:offer.id,material:offer.material,amount:offer.amount,source},i=MATERIALS.indexOf(r.material);
  if(!receiptValid(r)||(location==='satellite'&&(r.material==='hazardous'||r.amount>this.satelliteFree))||this.s.recent.some(x=>x.id===r.id)||this.s.total[i]+r.amount+(r.material==='hazardous'&&this.s.shipment&&!this.s.shipment.loaded&&isResidueRoute(this.s.shipment.route)?this.s.shipment.amount:0)>999999999)return false;
  this.s[location==='satellite'?'satellite':'inbound'][i]+=r.amount;this.s.total[i]+=r.amount;
  this.s.recent.push(r);if(this.s.recent.length>64)this.s.recent.shift();return true;
 }
 store(material:CustomerMaterial,requested:number){
  if(material==='hazardous')return 0;
  const i=MATERIALS.indexOf(material);if(i<0||!count(requested)||!requested)return 0;
  const n=Math.min(requested,this.free,this.s.inbound[i]);this.s.inbound[i]-=n;this.s.stored[i]+=n;return n;
 }
 unstore(material:CustomerMaterial,requested:number){
  const i=MATERIALS.indexOf(material);if(i<0||!count(requested)||!requested)return 0;
  const n=Math.min(requested,this.s.stored[i]);this.s.stored[i]-=n;this.s.inbound[i]+=n;return n;
 }
 canRelease(material:CustomerMaterial){return ['metal','cardboard','plastic','mixed'].includes(material);}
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
export function renderWarehouse(root:HTMLElement,ledger:ParkWarehouse,mode:'receipt'|'storage'|'sorting',works:Works,commit:()=>void,transport?:{vehicle:RoadVehicle|null,selected:CustomerMaterial|null,choose:(material:CustomerMaterial|null,route:TransferRoute)=>void},extra?:(root:HTMLElement)=>void){
 const n=(tag:string,txt:string)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 const draw=()=>{
  const title=n('h3',mode==='receipt'?'Warenannahme / Waage':mode==='storage'?'Zwischenlager':'Sortierzentrum');
  const info=n('p','Lager belegt/reserviert: '+ledger.used+' / '+warehouseCapacity+' Einheiten · Gewichte geschätzt. Abholvergütung bleibt getrennt vom Materialbestand.');
  const flow=n('p',mode==='sorting'?'Sortierpuffer: '+ledger.sortingUsed+' / '+sortingCapacity+' · '+(ledger.cycle?'Charge läuft: '+ledger.cycle.remaining.toFixed(1)+' s. Menü schließen zum Verarbeiten.':'Warte auf angelieferte Fracht.'):mode==='storage'?'Eigener Transport: Charge wählen, Transporter oder Lkw auf die Lager-Ladebucht fahren, aussteigen und X drücken. Am Sortierzentrum 07 entladen.':'Ankommende Kundenfracht dem Lager zuweisen oder selbst fahren: an Waage 05 X zum Laden, Ladebucht 06 zum Entladen.');
  const rows=MATERIALS.map(material=>{
   const b=ledger.balance(material),row=document.createElement('article');
   row.style.cssText='padding:.55rem;border:1px solid #677e80;border-radius:.45rem;display:grid;gap:.4rem;margin:.35rem 0';
   row.append(n('strong',MATERIAL_NAMES[material]),n('span','Annahme '+b.inbound+' ('+(b.inbound*UNIT_KG[material]).toLocaleString('de-DE')+' kg) · Lager '+b.stored+' · Außenlager '+ledger.satelliteStock(material)+' · unterwegs '+b.transit+' · Sortierpuffer '+b.sorting+(material==='wreck'?' · Demontage '+b.dismantling:material==='bulk'?' · Holzannahme '+b.woodQueue:isPlant(material)?' · '+PLANTS[material].name+' '+ledger.plant(material).queue:'')+' · verarbeitet '+b.released));
   const btn=document.createElement('button');btn.type='button';
   if(mode==='receipt'){
    btn.textContent=material==='hazardous'?'Getrennt zur Sondermüllannahme 17 transportieren':'Einlagern · '+Math.min(b.inbound,ledger.free);btn.disabled=material==='hazardous'||!b.inbound||!ledger.free;
    btn.onclick=()=>{if(ledger.store(material,b.inbound)){commit();draw();}};
   }else if(mode==='sorting'){
    btn.textContent='Charge sortieren · '+Math.min(b.sorting,sortingBatch);btn.disabled=!b.sorting||!!ledger.cycle;
    btn.onclick=()=>{if(ledger.startSorting(material)){commit();draw();}};
   }else{
    btn.textContent=ledger.canRelease(material)?'Direkte interne Weitergabe zur Fertigung':(material==='wreck'?'Zur Autoverwertung 12 transportieren':isPlant(material)?'Zu '+PLANTS[material].name+' '+PLANTS[material].plot+' transportieren':'Zur Holz-/Sperrgutverwertung 14 transportieren');
    btn.disabled=!b.stored||!ledger.canRelease(material);
    btn.onclick=()=>{if(ledger.release(material,b.stored,works)){commit();draw();}};
   }
   row.append(btn);
   if(mode!=='sorting'&&transport&&(ledger.canRelease(material)||material==='wreck'||material==='bulk'||isPlant(material))){
    const route:TransferRoute=material==='wreck'?(mode==='receipt'?'receipt-dismantle':'storage-dismantle'):material==='bulk'?(mode==='receipt'?'receipt-wood':'storage-wood'):isPlant(material)?`${mode==='receipt'?'receipt':'storage'}-${material}`:(mode==='receipt'?'receipt-storage':'storage-sort');
    const plan=document.createElement('button');plan.type='button';
    const amount=transport.vehicle?ledger.transferAmount(material,transport.vehicle,route):0;
    plan.textContent=transport.selected===material?'Auswahl abbrechen':'Transport vorbereiten · '+amount+' Einheiten'+(material==='wreck'?' → 12':material==='bulk'?' → 14 · Lkw':isPlant(material)?' → '+PLANTS[material].plot+(material==='rubble'||material==='hazardous'?' · Lkw':''):'');
    plan.disabled=!amount&&transport.selected!==material;plan.onclick=()=>{const choice=transport.selected===material?null:material;transport.choose(choice,route);transport.selected=choice;draw();};row.append(plan);
   }
   if(mode==='storage'&&b.stored){
    const back=document.createElement('button');back.type='button';back.textContent='Zurück in Annahme / Zwischenpuffer';
    back.onclick=()=>{if(ledger.unstore(material,b.stored)){commit();draw();}};row.append(back);
   }
   return row;
  });
  root.replaceChildren(title,info,flow);if(extra)extra(root);root.append(...rows);
 };
 draw();
}

export function renderDismantle(root:HTMLElement,ledger:ParkWarehouse,works:Works,commit:()=>void){
 const n=(tag:string,txt:string)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 const draw=()=>{
  const b=ledger.balance('wreck'),left=ledger.dismantleLeft;
  const btn=document.createElement('button');btn.type='button';btn.textContent='Altfahrzeug demontieren';btn.disabled=!ledger.dismantling||!!left;
  btn.onclick=()=>{if(ledger.startDismantle()){commit();draw();}};
  root.replaceChildren(n('h3','Autoverwertung 12'),n('p','Annahme '+ledger.dismantling+' / '+dismantleCapacity+' Fahrzeuge · '+b.released+' demontiert.'),n('p','Je Altfahrzeug: 12 Metallreste, 4 Kunststoffeinheiten; nicht verwertbarer Rest erfasst (geschätzt '+(b.released*(UNIT_KG.wreck-12*UNIT_KG.metal-4*UNIT_KG.plastic)).toLocaleString('de-DE')+' kg, keine Verkaufsgutschrift). Dauer 10 s.'),n('p',left>0?'Demontage läuft · '+left.toFixed(1)+' s. Menü schließen.':'Altfahrzeug über Abschlepper / Pkw-Rampe in die Entladebucht bringen.'),btn,n('p','Gemeinsamer Fertigungsbestand: Metall '+works.stock[0]+' · Kunststoff '+works.stock[2]));
 };draw();
}


export function renderWood(root:HTMLElement,ledger:ParkWarehouse,works:Works,commit:()=>void,pay:(price:number)=>void){
 const n=(tag:string,txt:string)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 const draw=()=>{
  const make=document.createElement('button');make.type='button';make.textContent='Sperrgut demontieren';make.disabled=!ledger.woodQueue||!!ledger.woodLeft||ledger.woodRaw+2>woodRawCapacity;make.onclick=()=>{if(ledger.startWoodDismantle()){commit();draw();}};
  const board=document.createElement('button');board.type='button';board.textContent='Recyclingplatte herstellen';board.disabled=!!ledger.boardLeft||ledger.woodRaw<2||ledger.woodBoards>=woodBoardCapacity;board.onclick=()=>{if(ledger.startWoodBoard()){commit();draw();}};
  const sell=document.createElement('button');sell.type='button';sell.textContent='1 Platte verkaufen · $'+woodBoardPrice;sell.disabled=!ledger.woodBoards;sell.onclick=()=>{const price=ledger.sellWoodBoard();if(price){pay(price);commit();draw();}};
  const b=ledger.balance('bulk');
  root.replaceChildren(n('h3','Sperrgut / Holzverarbeitung 14'),n('p','Sperrgutannahme '+ledger.woodQueue+' / '+woodCapacity+' · '+b.released+' Einheiten demontiert. Einheiten geschätzt: 75 kg → 40 kg Holz, 30 kg Metall, 5 kg Reststoff.'),n('p','Reststoff geschätzt '+b.released*5+' kg · keine zusätzliche Abholvergütung. Metallbestand '+works.stock[0]),n('p',ledger.woodLeft?'Demontage läuft · '+ledger.woodLeft.toFixed(1)+' s. Menü schließen.':'Demontagelinie bereit · 8 s pro Einheit.'),make,n('p','Holzteile '+ledger.woodRaw+' / '+woodRawCapacity+' · 2 Holzteile → 1 Recyclingplatte (6 s). '+(ledger.boardLeft?'Läuft: '+ledger.boardLeft.toFixed(1)+' s.':'')+' Bestand '+ledger.woodBoards+' / '+woodBoardCapacity),board,sell);
 };draw();
}

export function renderPlant(root:HTMLElement,ledger:ParkWarehouse,m:PlantMaterial,works:Works,commit:()=>void,pay:(price:number)=>void,transport?:{vehicle:RoadVehicle|null,selected:boolean,choose:(selected:boolean)=>void}){
 const c=PLANTS[m],n=(tag:string,txt:string)=>{const e=document.createElement(tag);e.textContent=txt;return e;};
 const draw=()=>{const s=ledger.plant(m),b=ledger.balance(m);
  const btn=(label:string,disabled:boolean,action:()=>boolean)=>{const e=document.createElement('button');e.type='button';e.textContent=label;e.disabled=disabled;e.onclick=()=>{if(action()){commit();draw();}};return e;};
  root.replaceChildren(n('h3',c.name+' '+c.plot),n('p',c.input+' · Annahme '+s.queue+' / '+c.queueCapacity+' · verarbeitet '+b.released+' · Rückstand geschätzt '+b.released*(c.inputKg-c.yield*c.rawKg-c.metalUnits*UNIT_KG.metal-c.energyUnits*c.energyKg)+' kg.'),
   n('p',s.firstLeft?'Aufbereitung läuft · '+s.firstLeft.toFixed(1)+' s. Menü schließen.':c.inputKg+' kg → '+c.yield+' × '+c.rawKg+' kg '+c.intermediate+' ('+c.firstSeconds+' s).'),
   btn(c.first,!s.queue||!!s.firstLeft||s.raw+c.yield>c.rawCapacity||ledger.energyHeld(m)+c.energyUnits>c.energyCapacity||ledger.metalHeld(m)+c.metalUnits>c.metalCapacity||!!c.residueCapacity&&ledger.residueHeld(m)>=c.residueCapacity,()=>ledger.startPlantFirst(m)),
   n('p',c.intermediate+' '+s.raw+' / '+c.rawCapacity+' · '+c.recipe+' Einheiten → '+c.product+' ('+c.productKg+' kg, '+c.secondSeconds+' s)'+(s.secondLeft?' · läuft '+s.secondLeft.toFixed(1)+' s.':'')),
   btn(c.second,!!s.secondLeft||s.raw<c.recipe||s.products>=c.productCapacity,()=>ledger.startPlantSecond(m)),
   n('p',c.product+' '+s.products+' / '+c.productCapacity+(m==='hazardous'?' · übergeben ':' · verkauft ')+s.sold),
   m==='hazardous'?btn('Geprüftes Gebinde an Entsorgung übergeben',!s.products,()=>ledger.handoverHazardous()):btn('1 '+c.product+' verkaufen · $'+c.price,!s.products,()=>{const p=ledger.sellPlant(m);if(!p)return false;pay(p);return true;}));
  const automation=ledger.research;if(m!=='hazardous'){for(const [stage,label] of [[0,'Automatische Aufbereitung'],[1,'Automatische Fertigung'],...(m==='bio'?[[2,'Automatische Einspeisung']]:[])] as [0|1|2,string][]){if(automation.owned&(1<<stage))root.append(btn(label+(ledger.autoEnabled(stage,m)?' · AN':' · AUS'),false,()=>ledger.setPlantAuto(stage,m,!ledger.autoEnabled(stage,m))));}if(s.researchUsed)root.append(n('p','Forschungsproben entnommen: '+s.researchUsed+' (nicht verkauft).'));}
  if(c.energyUnits)root.append(n('p','Biogas-Energiepuffer: '+ledger.energyHeld(m)+' / '+c.energyCapacity+' Energieeinheiten (je '+c.energyKg+' kg Gasäquivalent in der Spielbilanz). Eingespeist: '+(s.energySent??0)+' · '+(s.energyJob?'Einspeisung läuft '+s.energyJob.left.toFixed(1)+' s. Menü schließen.':'Je Charge bis zu 6 Energieeinheiten, $'+c.energyPrice+' je eingespeister Energieeinheit.')),
   btn('Biogas-Energie einspeisen',!ledger.energyHeld(m)||!!s.energyJob,()=>ledger.startEnergyFeed(m)));
  if(c.metalUnits)root.append(n('p','Je aufbereiteter Charge '+c.metalUnits+' × '+UNIT_KG.metal+' kg Stahl. Stahlrückgewinnung: '+ledger.metalHeld(m)+' / '+c.metalCapacity+' Einheiten à '+UNIT_KG.metal+' kg · Metallfertigung '+works.stock[0]),btn('Stahl an Metallfertigung übergeben',!ledger.metalHeld(m)||works.stock[0]>=999999999,()=>!!ledger.sendPlantMetal(m,works)));
  if(c.residueCapacity){const mass=c.inputKg-c.yield*c.rawKg-c.metalUnits*UNIT_KG.metal-c.energyUnits*c.energyKg;root.append(n('p',c.residueLabel+': '+ledger.residueHeld(m)+' / '+c.residueCapacity+' Chargen ('+ledger.residueHeld(m)*mass+' kg). Abgegeben: '+(s.residueSent??0)*mass+' kg. '+(s.residueJob?'Abholung läuft · '+s.residueJob.left.toFixed(1)+' s; Menü schließen.':'Getrennte Abholung ohne Erlös.')),btn(m==='electronics'?'Versiegelte Reststoffbehälter abgeben':m==='rubble'?'Mineralische Reststoffe abgeben':m==='bio'?'Organische Restmasse abgeben':'Textil- und Gummireste abgeben',!ledger.residueHeld(m)||!!s.residueJob||m==='electronics'&&isResidueRoute(ledger.shipment?.route),()=>ledger.startResiduePickup(m)));}
  if(m==='electronics'&&transport){const amount=transport.vehicle?ledger.transferAmount('hazardous',transport.vehicle,'electronics-hazardous'):0;root.append(n('p','Intern verladen: '+(s.residueInternalOut??0)+' Gebinde · Ziel Sondermüll 17 (Lkw, kein Zusatzerlös).'),btn(transport.selected?'Transportauswahl abbrechen':'Versiegelten Transport vorbereiten · '+amount+' Gebinde → 17',!amount&&!transport.selected,()=>{transport.selected=!transport.selected;transport.choose(transport.selected);return true;}));}
  if(m==='hazardous')root.append(n('p','Gebinde bleiben geschlossen. Dokumentierte Übergabe ohne Verkauf oder zusätzliche Abholvergütung.'));
 };draw();
}

export function renderResearch(root:HTMLElement,ledger:ParkWarehouse,commit:()=>void){
 const n=(tag:string,txt:string)=>{const e=document.createElement(tag);e.textContent=txt;return e;};
 const draw=()=>{const r=ledger.research;
  const nodes:HTMLElement[]=[n('h3','Forschung & Entwicklung 02'),n('p','Echte Fertigprodukte als Proben einsetzen. Forschung läuft in aktiver Spielzeit. Neue Automatik bleibt bis zum Einschalten deaktiviert.')];
  RESEARCH.forEach((p,i)=>{
   const row=document.createElement('article');row.style.cssText='padding:.7rem;border:1px solid #617c79;border-radius:.45rem;margin:.45rem 0;display:grid;gap:.4rem';
   row.append(n('strong',p.name),n('p',p.detail),n('p',p.samples.map(([m,count])=>PLANTS[m].product+' '+ledger.plant(m).products+'/'+count).join(' · ')));
   const btn=document.createElement('button');btn.type='button';btn.textContent=r.owned&(1<<i)?'Erforscht':r.active?.id===i?'Läuft · '+r.active.left.toFixed(1)+' s':'Forschung starten · '+p.seconds+' s';btn.disabled=!ledger.researchReady(i);btn.onclick=()=>{if(ledger.startResearch(i)){commit();draw();}};row.append(btn);
   if(r.owned&(1<<i)){const which=i===2?['bio'] as const:RESEARCH_PLANTS;for(const m of which){const a=document.createElement('button');a.type='button';a.textContent=PLANTS[m].name+(ledger.autoEnabled(i as 0|1|2,m)?' · AN':' · AUS');a.onclick=()=>{if(ledger.setPlantAuto(i as 0|1|2,m,!ledger.autoEnabled(i as 0|1|2,m))){commit();draw();}};row.append(a);}}
   nodes.push(row);
  });
  root.replaceChildren(...nodes);
 };draw();
}

export function renderSatellite(root:HTMLElement,ledger:ParkWarehouse,vehicle:RoadVehicle|null,selected:CustomerMaterial|null,choose:(material:CustomerMaterial|null)=>void){
 const n=(tag:string,txt:string)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 const draw=()=>{
  const rows:HTMLElement[]=[];
  for(const material of MATERIALS){if(material==='hazardous')continue;
   const row=document.createElement('article');row.style.cssText='padding:.55rem;border:1px solid #677e80;border-radius:.45rem;display:grid;gap:.4rem;margin:.35rem 0';
   const amount=vehicle?ledger.transferAmount(material,vehicle,'satellite-receipt'):0;
   row.append(n('strong',MATERIAL_NAMES[material]),n('span',ledger.satelliteStock(material)+' Einheiten · '+(ledger.satelliteStock(material)*UNIT_KG[material]).toLocaleString('de-DE')+' kg'));
   const b=document.createElement('button');b.type='button';b.textContent=selected===material?'Transportauswahl aufheben':'Zur Warenannahme 05 transportieren · '+amount;b.disabled=!amount&&selected!==material;b.onclick=()=>{selected=selected===material?null:material;choose(selected);draw();};row.append(b);rows.push(row);
  }
  root.replaceChildren(n('h3','Außenlager · Satellitenhof'),n('p','Belegt/reserviert '+ledger.satelliteUsed+' / '+satelliteCapacity+' Einheiten. Keine automatische Weiterleitung oder doppelte Abholvergütung.'),n('p','Ladung auswählen, Fahrzeug in die gelbe Bucht stellen, seitlich aussteigen und X drücken. Zur Hauptfirma an die Warenannahme 05 fahren und dort entladen.'),...rows);
 };draw();
}
