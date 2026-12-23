/** The physical floor is solved by Cannon. A tiny resting penetration is
 * deliberate solver tolerance; snapping every substep reinjects energy into
 * overlapping dynamic bodies and prevents them from falling asleep. Virtual
 * pile supports have no floor body, so retain strict correction there. */
export const FLOOR_CONTACT_SLOP = .02;
export function contactLift(ground:number, lower:number){
  const penetration=ground-lower;
  return penetration>(ground===0?FLOOR_CONTACT_SLOP:0)?penetration:0;
}
