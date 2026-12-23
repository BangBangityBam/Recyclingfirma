// The selected owned road vehicle uses its real travelled distance. Driver
// contracts retain their existing net-price abstraction; no retroactive fuel
// charge or wear on older saves and no simulated consumption while parked.
import type {RoadVehicle} from './road-fleet';
export const SERVICE_SPECS={
 van:{tank:60,litresPerKm:12,wearPerKm:1.2},
 tow:{tank:85,litresPerKm:17,wearPerKm:1.5},
 flatbed:{tank:100,litresPerKm:20,wearPerKm:1.5},
 truck:{tank:120,litresPerKm:24,wearPerKm:1.8}
} as const;
export const FUEL_PRICE=2,REPAIR_PRICE=2;
const keys=Object.keys(SERVICE_SPECS) as RoadVehicle[];
type VehicleState={fuel:number;condition:number;metres:number};
type FleetServiceSave={v:1,vehicles:Record<RoadVehicle,VehicleState>};
const finite=(n:unknown,max:number):n is number=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=max;
const defaults=(key:RoadVehicle):VehicleState=>({fuel:SERVICE_SPECS[key].tank,condition:100,metres:0});
export class FleetService{
 private vehicles=Object.fromEntries(keys.map(key=>[key,defaults(key)])) as Record<RoadVehicle,VehicleState>;
 constructor(raw?:unknown){
  if(!raw||typeof raw!=='object')return;
  const s=raw as FleetServiceSave;if(s.v!==1||!s.vehicles)return;
  for(const key of keys){
   const v=s.vehicles[key],spec=SERVICE_SPECS[key];
   if(v&&finite(v.fuel,spec.tank)&&finite(v.condition,100)&&finite(v.metres,1e12))this.vehicles[key]={fuel:v.fuel,condition:v.condition,metres:v.metres};
  }
 }
 snapshot():FleetServiceSave{return {v:1,vehicles:Object.fromEntries(keys.map(k=>[k,{...this.vehicles[k]}])) as FleetServiceSave};}
 state(key:RoadVehicle){return {...this.vehicles[key]};}
 travel(key:RoadVehicle,metres:number){
  // Only the actual movement measured in the active physics step. Invalid
  // or implausible jumps must never charge a relocated/saved vehicle.
  if(!keys.includes(key)||!Number.isFinite(metres)||metres<=0||metres>200)return;
  const v=this.vehicles[key],spec=SERVICE_SPECS[key];
  v.metres=Math.min(1e12,v.metres+metres);
  v.fuel=Math.max(0,v.fuel-metres*spec.litresPerKm/1000);
  v.condition=Math.max(0,v.condition-metres*spec.wearPerKm/1000);
 }
 factor(key:RoadVehicle){
  const v=this.vehicles[key],ratio=v.fuel/SERVICE_SPECS[key].tank;
  // Emergency crawl keeps the manual delivery route recoverable. It is
  // deliberately slow; no free full tank, no cash requirement to escape.
  const fuel=ratio<=0?.25:ratio<.05?.65:1;
  const wear=v.condition<25?.45:v.condition<50?.8:1;
  return Math.min(fuel,wear);
 }
 refuelCost(key:RoadVehicle){return Math.max(0,Math.ceil((SERVICE_SPECS[key].tank-this.vehicles[key].fuel)*FUEL_PRICE-1e-8));}
 repairCost(key:RoadVehicle){return Math.max(0,Math.ceil((100-this.vehicles[key].condition)*REPAIR_PRICE-1e-8));}
 refuel(key:RoadVehicle,cash:number){
  if(!Number.isSafeInteger(cash)||cash<=0)return 0;
  const cost=Math.min(cash,this.refuelCost(key));if(!cost)return 0;
  const v=this.vehicles[key];v.fuel=Math.min(SERVICE_SPECS[key].tank,v.fuel+cost/FUEL_PRICE);return cost;
 }
 repair(key:RoadVehicle,cash:number){
  if(!Number.isSafeInteger(cash)||cash<=0)return 0;
  const cost=Math.min(cash,this.repairCost(key));if(!cost)return 0;
  const v=this.vehicles[key];v.condition=Math.min(100,v.condition+cost/REPAIR_PRICE);return cost;
 }
}
export function renderFleetService(root:HTMLElement,service:FleetService,type:RoadVehicle,available:()=>boolean,cash:()=>number,charge:(cost:number)=>void){
 const n=(tag:string,txt:string)=>{const el=document.createElement(tag);el.textContent=txt;return el;};
 const draw=()=>{
  const value=service.state(type),cap=SERVICE_SPECS[type].tank;
  const label=n('h3','Tankstelle / Fahrzeugwartung 03');
  const condition=n('p','Tank '+value.fuel.toFixed(1)+' / '+cap+' l · Zustand '+value.condition.toFixed(1)+' % · Kilometer '+(value.metres/1000).toFixed(2));
  const hint=n('p',available()?'Fahrzeug steht in der Servicebucht. Teilbetankung / Teilreparatur auch mit weniger Geld möglich.':'Eigenes Straßenfahrzeug in die Servicebucht fahren, anhalten und aussteigen.');
  const fuel=document.createElement('button');fuel.textContent='Tanken · bis $'+service.refuelCost(type);fuel.disabled=!available()||!service.refuelCost(type)||cash()<1;
  fuel.onclick=()=>{if(!available())return;const cost=service.refuel(type,cash());if(cost){charge(cost);draw();}};
  const repair=document.createElement('button');repair.textContent='Reparieren · bis $'+service.repairCost(type);repair.disabled=!available()||!service.repairCost(type)||cash()<1;
  repair.onclick=()=>{if(!available())return;const cost=service.repair(type,cash());if(cost){charge(cost);draw();}};
  root.replaceChildren(label,condition,hint,n('p','Kraftstoff $'+FUEL_PRICE+'/l · Reparatur $'+REPAIR_PRICE+' je Prozentpunkt. Leerer Tank: langsamer Notlauf.'),fuel,repair);
 };draw();
}
