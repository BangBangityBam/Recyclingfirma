import {GRID} from './conveyor-build';
import type {Shift} from './shift-store';
export const INTAKE_X=6.75, LEGACY_INTAKE_Z=7.5;
export const INTAKE_SIDE_ROWS=[9.45,10.95,12.45] as const;
export const validIntakeRow=(z:unknown):z is number=>typeof z==='number'&&(z===LEGACY_INTAKE_Z||INTAKE_SIDE_ROWS.some(row=>row===z));
/** Keep the already-saved placement stable. For older saves only migrate the
 * two floor controls to an unobstructed side row. Never displace stock,
 * player-built equipment, or parked vehicles to make the migration happen. */
export function selectIntakeRow(shift:Shift|null,prior?:number,trap?:unknown){
 if(validIntakeRow(prior))return prior;
 return INTAKE_SIDE_ROWS.find(z=>{
  const near=(x:number,y:number,rx:number,rz=rx)=>[INTAKE_X,INTAKE_X+1.6].some(a=>Math.abs(x-a)<rx&&Math.abs(y-z)<rz);
  if(shift?.belts?.some(c=>near(c[0]*GRID,c[1]*GRID,1.22,1.22)))return false;
  if(shift?.items.some(p=>p[0]==='loose'&&near(p[2],p[4],p[1]===12||p[1]===13?3.2:1.25)))return false;
  if(shift?.player&&near(shift.player[0],shift.player[1],.65))return false;
  if(shift?.tablet&&near(shift.tablet[0],shift.tablet[1],.65))return false;
  if(shift?.cart&&near(shift.cart[0],shift.cart[1],1.2))return false;
  if(shift?.utility&&near(shift.utility[0],shift.utility[1],2.25))return false;
  if(shift?.robots?.some(p=>near(p[0],p[1],1.1)))return false;
  if(trap&&typeof trap==='object'&&'x' in trap&&'z' in trap&&typeof trap.x==='number'&&typeof trap.z==='number'&&near(trap.x,trap.z,1.0))return false;
  return true;
 })??LEGACY_INTAKE_Z;
}
