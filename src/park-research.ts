// Research requires real stored products, not money or arbitrary unlock flags.
// New automations are opt-in, never sell products, and reuse the same recipes.
import {PLANTS,type PlantMaterial,type PlantState} from './park-plants';
export const RESEARCH_PLANTS=['glass','electronics','rubble','tires','bio'] as const;
export const RESEARCH=[
 {name:'Automatische Aufbereitung',seconds:20,samples:[['glass',1],['electronics',1]],detail:'Erlaubt das automatische Starten der ersten Stufe spezialisierter Recyclinganlagen.'},
 {name:'Automatische Fertigung',seconds:24,samples:[['rubble',1],['tires',1]],detail:'Erlaubt automatische Fertigprodukte in der zweiten Stufe. Verkauf bleibt manuell.'},
 {name:'Intelligente Energieeinspeisung',seconds:18,samples:[['bio',1],['glass',1]],detail:'Erlaubt automatische Biogas-Einspeisung bei vollem oder teilweisem Energiepuffer.'}
] as const satisfies readonly {name:string,seconds:number,samples:readonly (readonly [PlantMaterial,number])[],detail:string}[];
export type ResearchState={owned:number,active:{id:number,left:number}|null,autoFirst:number,autoSecond:number,autoEnergy:boolean};
export const blankResearch=():ResearchState=>({owned:0,active:null,autoFirst:0,autoSecond:0,autoEnergy:false});
const mask=(1<<RESEARCH_PLANTS.length)-1;
export function researchBit(m:PlantMaterial){const i=RESEARCH_PLANTS.indexOf(m as typeof RESEARCH_PLANTS[number]);return i<0?0:1<<i;}
export function validResearch(r:ResearchState,plants:Record<PlantMaterial,PlantState>){
 const int=(v:number,max:number)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 if(!r||!int(r.owned,7)||!int(r.autoFirst,mask)||!int(r.autoSecond,mask)||typeof r.autoEnergy!=='boolean'||r.autoFirst&&!(r.owned&1)||r.autoSecond&&!(r.owned&2)||r.autoEnergy&&!(r.owned&4))return false;
 if(r.active!==null&&(!r.active||!int(r.active.id,RESEARCH.length-1)||r.owned&(1<<r.active.id)||!Number.isFinite(r.active.left)||r.active.left<=0||r.active.left>RESEARCH[r.active.id].seconds))return false;
 const expected:Partial<Record<PlantMaterial,number>>={};
 RESEARCH.forEach((p,i)=>{if(r.owned&(1<<i)||r.active?.id===i)for(const [m,n] of p.samples)expected[m]=(expected[m]??0)+n;});
 return Object.keys(PLANTS).every(key=>(plants[key as PlantMaterial].researchUsed??0)===(expected[key as PlantMaterial]??0));
}
