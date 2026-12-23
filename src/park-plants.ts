// Two-stage plants share a bounded, saved custody model. Quantities are
// integer batches; mass is a documented estimate, not rigid-body weight.
export const PLANTS={
 glass:{plot:11,name:'Glasrecycling',input:'Altglas',intermediate:'Glasscherben',product:'Recyclingglas',first:'Altglas sortieren und brechen',second:'Recyclingglas herstellen',firstSeconds:7,secondSeconds:9,queueCapacity:18,rawCapacity:36,productCapacity:12,yield:2,recipe:2,inputKg:30,rawKg:14,productKg:28,price:22,firstSign:'BRECHEN / SORTIEREN',secondSign:'SCHMELZE / FORMEN',inputColor:0x829d69,productColor:0x8cbeb6,residueCapacity:0,residueLabel:'',metalUnits:0,metalCapacity:0},
 electronics:{plot:13,name:'Elektroschrott / Batterien',input:'Elektroschrott',intermediate:'Sortierte Bauteile',product:'Geprüfte Recyclingbauteile',first:'Elektroschrott getrennt erfassen',second:'Recyclingbauteile prüfen und bündeln',firstSeconds:8,secondSeconds:10,queueCapacity:16,rawCapacity:32,productCapacity:12,yield:2,recipe:2,inputKg:40,rawKg:15,productKg:30,price:36,firstSign:'GETRENNTE ERFASSUNG',secondSign:'BAUTEILPRÜFUNG',inputColor:0x687a8d,productColor:0x9db5a3,residueCapacity:24,residueLabel:'Versiegeltes Batterie-/Reststofflager',metalUnits:0,metalCapacity:0},
 rubble:{plot:15,name:'Bauschuttrecycling',input:'Bauschutt',intermediate:'Mineralisches Granulat',product:'Recycling-Baustoff',first:'Bauschutt brechen und sieben',second:'Recycling-Baustoff abfüllen',firstSeconds:11,secondSeconds:7,queueCapacity:12,rawCapacity:36,productCapacity:8,yield:3,recipe:3,inputKg:100,rawKg:30,productKg:90,price:42,firstSign:'BRECHER / SIEB',secondSign:'GRANULAT-ABFÜLLUNG',inputColor:0x8b8174,productColor:0xc5b69b,residueCapacity:18,residueLabel:'Mineralisches Reststofflager',metalUnits:0,metalCapacity:0},
 tires:{plot:16,name:'Reifen- und Gummiverwertung',input:'Altreifen',intermediate:'Gummigranulat',product:'Recycling-Gummimatte',first:'Altreifen aufbereiten und Stahl trennen',second:'Gummimatte formen',firstSeconds:9,secondSeconds:8,queueCapacity:16,rawCapacity:32,productCapacity:12,yield:2,recipe:2,inputKg:100,rawKg:30,productKg:60,price:38,firstSign:'REIFENAUFBEREITUNG',secondSign:'MATTENPRESSE',inputColor:0x343b39,productColor:0x485650,residueCapacity:20,residueLabel:'Textil- und Gummireste',metalUnits:1,metalCapacity:16},
 hazardous:{plot:17,name:'Sondermüll-Annahme',input:'Versiegelte Sondermüllgebinde',intermediate:'Kontrollierte Gebinde',product:'Dokumentierte Gebinde',first:'Gebinde und Annahmedokument prüfen',second:'Entsorgungsauftrag registrieren',firstSeconds:6,secondSeconds:8,queueCapacity:20,rawCapacity:20,productCapacity:12,yield:1,recipe:1,inputKg:10,rawKg:10,productKg:10,price:0,firstSign:'ANNAHMEKONTROLLE',secondSign:'DOKUMENTATION',inputColor:0xc69345,productColor:0xb9a36d,residueCapacity:0,residueLabel:'',metalUnits:0,metalCapacity:0}
} as const;
export type PlantMaterial=keyof typeof PLANTS;
export const plantMaterials=Object.keys(PLANTS) as PlantMaterial[];
export const isPlant=(m:unknown):m is PlantMaterial=>typeof m==='string'&&Object.hasOwn(PLANTS,m);
export type PlantState={queue:number,firstLeft:number,raw:number,secondLeft:number,products:number,sold:number,metalSent?:number,residueInternalOut?:number,residueSent?:number,residueJob?:{amount:number,left:number}|null};
export const RESIDUE_PICKUP_SECONDS=6;
export const blankPlant=(m?:PlantMaterial):PlantState=>({queue:0,firstLeft:0,raw:0,secondLeft:0,products:0,sold:0,...(m==='electronics'?{residueInternalOut:0}:{}),...(m&&PLANTS[m].metalUnits?{metalSent:0}:{}),...(m&&PLANTS[m].residueCapacity?{residueSent:0,residueJob:null}:{})});
export function validPlant(m:PlantMaterial,s:PlantState,released:number,reserved:number){
 const c=PLANTS[m],count=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=999999999;
 if(!s)return false;
 const metalSent=s.metalSent??0,metalHeld=released*c.metalUnits-metalSent;
 if(!count(metalSent)||metalHeld<0||metalHeld+Number(s.firstLeft>0)*c.metalUnits>c.metalCapacity)return false;
 const sent=s.residueSent??0,internal=s.residueInternalOut??0;
 if(!count(internal)||internal>sent||m!=='electronics'&&internal)return false;
 const job=s.residueJob??null,held=released-sent;
 if(!count(sent)||sent>released||(!c.residueCapacity&&(sent||job))||c.residueCapacity&&(held+Number(s.firstLeft>0)>c.residueCapacity||job&&(!count(job.amount)||job.amount<1||job.amount>held||!Number.isFinite(job.left)||job.left<=0||job.left>RESIDUE_PICKUP_SECONDS)))return false;
 return [s.queue,s.raw,s.products,s.sold].every(count)&&s.queue+reserved<=c.queueCapacity&&s.raw<=c.rawCapacity&&s.products+Number(s.secondLeft>0)<=c.productCapacity&&Number.isFinite(s.firstLeft)&&s.firstLeft>=0&&s.firstLeft<=c.firstSeconds&&(!s.firstLeft||s.queue>0&&s.raw+c.yield<=c.rawCapacity)&&Number.isFinite(s.secondLeft)&&s.secondLeft>=0&&s.secondLeft<=c.secondSeconds&&released*c.yield===s.raw+c.recipe*(s.products+s.sold+Number(s.secondLeft>0));
}
