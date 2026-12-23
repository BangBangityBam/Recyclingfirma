import type {Shift} from './shift-store';
import type {Rect} from './campus';
export const DEPOT_PRODUCTION={
 sector:'depot',name:'B · Metallproduktion',rect:{x:47.6,z:39.6,w:7.7,d:9.8},
 machine:{x:53.0,z:45.0},park:{x:53.0,z:42.45},approach:{x:53.0,z:26.64},
} as const;
export const DEPOT_LEGACY={machine:{x:31.8,z:9.75},park:{x:31.8,z:7.2}} as const;
export const BULK_PRODUCTION={
 sector:'depot',name:'B · Sperrgutverladung',rect:{x:63.0,z:30.6,w:13.2,d:9.6},
 home:{x:68.5,z:34.0},park:{x:67.56,z:34.0},receiving:{x:71.75,z:36.59},approach:{x:67.56,z:26.64}
} as const;
export const BULK_LEGACY={home:{x:36.4,z:6.85},park:{x:35.46,z:6.85},receiving:{x:39.65,z:9.44}} as const;
// A save with personal property in a planned machine footprint retains
// its legacy station rather than losing the property. Store the choice.
export function occupiedMachine(site:Rect,shift:Shift|null){
 if(!shift)return false;
 const inside=(x:number,z:number,m=.6)=>x>site.x-m&&x<site.x+site.w+m&&z>site.z-m&&z<site.z+site.d+m;
 return [shift.player,shift.cart,shift.utility,shift.tablet,...(shift.rigs??[])].some(p=>p&&inside(p[0],p[1],1.8))
 ||shift.items.some(([owner,,x,,z])=>owner==='loose'&&inside(x,z));
}
export const depotConflict=(s:Shift|null)=>occupiedMachine({x:DEPOT_PRODUCTION.machine.x-1.45,z:DEPOT_PRODUCTION.machine.z-1,w:2.9,d:2.1},s)||occupiedMachine({x:54.25,z:44.45,w:.9,d:.45},s);
export const bulkConflict=(s:Shift|null)=>occupiedMachine({x:BULK_PRODUCTION.home.x-4.5,z:BULK_PRODUCTION.home.z-1.8,w:2.6,d:3.6},s)||occupiedMachine({x:BULK_PRODUCTION.receiving.x-1.5,z:BULK_PRODUCTION.receiving.z-1,w:3,d:2},s);

// C's production cells are kept off the through roads (west row x119.08,
// central row x165 and cross-streets z-38.92/7.0/52.92).
export const C_METAL={sector:'industry',name:'C · Metall / Kfz',rect:{x:124,z:-34,w:30,d:10.5},approach:{x:128,z:-38.92},park:{x:149.5,z:-26.9}} as const;
export const C_RESIDUE={sector:'industry',name:'C · Papier / Kunststoff',rect:{x:154.5,z:-34,w:6.3,d:10.5},approach:{x:157,z:-38.92},park:{x:157,z:-26.8}} as const;
export const C_BULK={sector:'industry',name:'C · Sperrgutversand',rect:{x:124,z:12,w:21,d:10.2},approach:{x:132.25,z:7},park:{x:132.25,z:13.93}} as const;
export const C_SERVICES={sector:'industry',name:'C · Leitstand / Sortierspiel',rect:{x:149,z:12,w:11,d:10.2},approach:{x:154,z:7},park:{x:154,z:15}} as const;
export const INDUSTRY_NEW={
 crane:{x:128,z:-30},mix:{x:131.85,z:-28.63},supply:{x:135.7,z:-24.5},
 steel:{x:149,z:-25.5},car:{x:149.5,z:-30.3},carPanel:{x:151.8,z:-28.6},wreck:{x:135.4,z:-30.5},
 fiber:{x:157,z:-30.5},plastic:{x:157,z:-25.1},
 sofa:{x:130,z:17},sofaOrder:{x:137,z:20.5},bulkPark:C_BULK.park,
 jobs:{x:151.0,z:19.8},mini:{x:157.5,z:19.8}
} as const;
export const INDUSTRY_OLD={
 crane:{x:51.75,z:5.52},mix:{x:55.6,z:6.85},supply:{x:52.35,z:3.85},
 steel:{x:65.9,z:6.85},car:{x:68.15,z:6.72},carPanel:{x:70.16,z:8.54},wreck:{x:54,z:8.7},
 fiber:{x:70.75,z:3.54},plastic:{x:70.5,z:11.32},
 sofa:{x:58.85,z:10.92},sofaOrder:{x:57.2,z:11.71},bulkPark:{x:61.1,z:7.85},
 jobs:{x:51.6,z:10.85},mini:{x:59.8,z:3.47}
} as const;
export const industryConflict=(s:Shift|null)=>{
 const n=INDUSTRY_NEW;
 const footprints=[[n.crane,2.4,3.2],[n.car,2.8,2.7],[n.carPanel,.7,.55],[n.supply,.6,.6],[n.fiber,2,1.8],[n.plastic,2,1.8],[{x:n.sofa.x-3.2,z:n.sofa.z},2.4,3.2],[n.sofaOrder,.6,.5],[n.jobs,1.3,.4],[n.mini,1.25,.9],[{x:n.carPanel.x+1.3,z:n.carPanel.z},.9,.4],[{x:n.mini.x+1.15,z:n.mini.z},.9,.4],[{x:n.sofaOrder.x+1.2,z:n.sofaOrder.z},.9,.4]] as const;
 return footprints.some(([p,w,d])=>occupiedMachine({x:p.x-w/2,z:p.z-d/2,w,d},s));
};
