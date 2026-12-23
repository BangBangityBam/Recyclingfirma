import type {Shift} from './shift-store';
// All nine ramps have a dedicated 8.2 x 6.9 m work area and a 5.4 m
// approach to a transverse road. Coordinates are in the original world.
export const RAMP_SITES=[
 {label:'A1',x:45,z:-75.94,roadZ:-83.44},
 {label:'A2',x:45,z:-22.06,roadZ:-14.56},
 {label:'A3',x:79,z:-56.5,roadZ:-49},
 {label:'B1',x:39,z:37.64,roadZ:26.64},
 {label:'B2',x:51,z:96.86,roadZ:105.36},
 {label:'B3',x:90,z:58.5,roadZ:66},
 {label:'C1',x:173,z:-28.92,roadZ:-38.92},
 {label:'C2',x:157,z:42.92,roadZ:52.92},
 {label:'C3',x:202.5,z:-.5,roadZ:7},
] as const;
export function rampConflict(i:number,shift:Shift|null){
 if(!shift)return false;
 const p=RAMP_SITES[i];
 // Only the new physical supports and loading mats are reserved. Old
 // personal objects in this envelope force a legacy dock, not deletion.
 const inside=(x:number,z:number,m=.55)=>Math.abs(x-p.x)<4.1+m&&Math.abs(z-p.z)<3.45+m;
 return [shift.player,shift.cart,shift.utility,shift.tablet,...(shift.rigs??[])].some(q=>q&&inside(q[0],q[1],1.8))
 ||shift.items.some(([owner,,x,,z])=>owner==='loose'&&inside(x,z));
}
