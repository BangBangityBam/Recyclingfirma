import {docks,type Dock} from './campus';

// Ramp deliveries share their sector timer with conventional deliveries.
// Existing timers keep their remaining time, including across reloads.
export const depotRampWait=16;
export const industryRampWait=(turbines:number)=>20-2*turbines;
export const stages=['Handbetrieb','Chargenautomatik','Vollautomatik'];
export const workshops=[
 ['Metallwaage','Kartonpresse','Handsortierung','Warenannahme'],
 ['Schrottpresse','Ballenpresse','Sortierband','Ballenlager'],
 ['Stahlwerk','Papierfabrik','Granulator','Versand']
];
const metals=[0,1,2,4,0,2,1,0],paper=[5,5,7,5,7,5,7,5];
export const lines=docks.map((dock,id)=>{
 const tier=Math.floor(id/3),channel=id%3;
 const material=channel===0?'Metall':channel===1?'Papier':tier===2?'Kunststoff':'Metall + Papier';
 const mix=channel===0?metals:channel===1?paper:tier===2?Array(8).fill(6):[0,5,1,7,2,5,4,5];
 const rate=1+tier*.5;
 return {id,dock,tier,channel,material,mix,name:workshops[tier][channel],rate,
  seconds:[2.4,1.8,1.2][tier],limit:[2,3,4][tier],
  accepts:(k:number)=>k>=0&&k<8&&(channel===0?k<5:channel===1?k===5||k===7:tier===2?k===6:k!==6),
  price:(value:number)=>Math.round(rate*value),
  sales:('sales'+dock.label) as 'salesA1'|'salesA2'|'salesA3'|'salesB1'|'salesB2'|'salesB3'|'salesC1'|'salesC2'|'salesC3'};
});
export type Line=typeof lines[number];
export function lineFor(d:Dock){return lines.find(l=>l.dock===d)!;}
export const insidePad=(d:Dock,p:{x:number,y:number,z:number})=>
 Math.abs(p.x-d.x)<2.17&&Math.abs(p.z-d.z)<2.04&&p.y>=-.1&&p.y<1.4;
