// Two-stage plants share a bounded, saved custody model. Quantities are
// integer batches; mass is a documented estimate, not rigid-body weight.
export const PLANTS={
 glass:{plot:11,name:'Glasrecycling',input:'Altglas',intermediate:'Glasscherben',product:'Recyclingglas',first:'Altglas sortieren und brechen',second:'Recyclingglas herstellen',firstSeconds:7,secondSeconds:9,queueCapacity:18,rawCapacity:36,productCapacity:12,yield:2,recipe:2,inputKg:30,rawKg:14,productKg:28,price:22}
} as const;
export type PlantMaterial=keyof typeof PLANTS;
export const plantMaterials=Object.keys(PLANTS) as PlantMaterial[];
export const isPlant=(m:unknown):m is PlantMaterial=>typeof m==='string'&&Object.hasOwn(PLANTS,m);
export type PlantState={queue:number,firstLeft:number,raw:number,secondLeft:number,products:number,sold:number};
export const blankPlant=():PlantState=>({queue:0,firstLeft:0,raw:0,secondLeft:0,products:0,sold:0});
export function validPlant(m:PlantMaterial,s:PlantState,released:number,reserved:number){
 const c=PLANTS[m],count=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=999999999;
 return !!s&&[s.queue,s.raw,s.products,s.sold].every(count)&&s.queue+reserved<=c.queueCapacity&&s.raw<=c.rawCapacity&&s.products+Number(s.secondLeft>0)<=c.productCapacity&&Number.isFinite(s.firstLeft)&&s.firstLeft>=0&&s.firstLeft<=c.firstSeconds&&(!s.firstLeft||s.queue>0&&s.raw+c.yield<=c.rawCapacity)&&Number.isFinite(s.secondLeft)&&s.secondLeft>=0&&s.secondLeft<=c.secondSeconds&&released*c.yield===s.raw+c.recipe*(s.products+s.sold+Number(s.secondLeft>0));
}
