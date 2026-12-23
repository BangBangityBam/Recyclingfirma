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
export const depotConflict=(s:Shift|null)=>occupiedMachine({x:DEPOT_PRODUCTION.machine.x-1.45,z:DEPOT_PRODUCTION.machine.z-1,w:2.9,d:2.1},s);
export const bulkConflict=(s:Shift|null)=>occupiedMachine({x:BULK_PRODUCTION.home.x-4.5,z:BULK_PRODUCTION.home.z-1.8,w:2.6,d:3.6},s)||occupiedMachine({x:BULK_PRODUCTION.receiving.x-1.5,z:BULK_PRODUCTION.receiving.z-1,w:3,d:2},s);
