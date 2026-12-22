export type Achievements={
 cash:number; earnedMetal:number; earnedPaper:number; petsHelped:number; cartTours:number; jobsDone:number;
 claimed:number; bonusPallets:number; forkMetal:number; forkPaper:number; builtMetal:number; builtPaper:number; bulkDelivered:number;
};
export const PRODUCTION_BADGE=6;
const productionGoal={metal:6,paper:3,bulk:1} as const;
export const BADGES=[
 {id:0,name:'Der erste Würfel',goal:'1 Metallteil pressen',reward:'$5 Startbonus',amount:1,progress:(s:Achievements)=>s.earnedMetal},
 {id:1,name:'Gut sortiert',goal:'Je 5 Teile Metall und Karton abgeben',reward:'Eine zusätzliche Bonuspalette',amount:5,progress:(s:Achievements)=>Math.min(s.earnedMetal,s.earnedPaper)},
 {id:2,name:'Tierfreund',goal:'3 entlaufene Haustiere retten',reward:'Tierfreund-Schild für die Halle und $10',amount:3,progress:(s:Achievements)=>s.petsHelped},
 {id:3,name:'Volle Ladung',goal:'10 Volumen auf dem Wagen laden und korrekt entladen',reward:'Magnetschale: Rollwagen-Kapazität 12 statt 10',amount:1,progress:(s:Achievements)=>s.cartTours},
 {id:4,name:'Erster Auftrag',goal:'Einen Auftrag am Anlieferhof abschließen',reward:'$8 zusätzlich zum Auftragsbonus',amount:1,progress:(s:Achievements)=>s.jobsDone},
 {id:5,name:'Eigene Sortierlinie',goal:'Je ein Metall- und Kartonteil über eine eigene Weiche verkaufen',reward:'$12 Bandbau-Prämie',amount:1,
  progress:(s:Achievements)=>Math.min(s.forkMetal,s.forkPaper),
  progressText:(s:Achievements)=>'Metall '+Math.min(s.forkMetal,1)+'/1 · Karton '+Math.min(s.forkPaper,1)+'/1'},
 {id:PRODUCTION_BADGE,name:'Meisterschicht',goal:'Verkaufe 6 Metallteile und 3 Kartons über eigene Bänder und liefere 1 Sperrgutstück an der Annahme ab.',reward:'Meisterschicht-Plakette und $20',amount:3,
  progress:(s:Achievements)=>Number(s.builtMetal>=productionGoal.metal)+Number(s.builtPaper>=productionGoal.paper)+Number(s.bulkDelivered>=productionGoal.bulk),
  progressText:(s:Achievements)=>'Metall '+Math.min(s.builtMetal,productionGoal.metal)+'/6 · Karton '+Math.min(s.builtPaper,productionGoal.paper)+'/3 · Sperrgut '+Math.min(s.bulkDelivered,productionGoal.bulk)+'/1'}
] as const;
export const BADGE_MASK=BADGES.reduce((mask,badge)=>mask|(1<<badge.id),0);
export const money=(n:number)=>'$'+n;
export const hasBadge=(s:Achievements,id:number)=>!!(s.claimed&(1<<id));
export function redeem(s:Achievements,id:number){
 const badge=BADGES.find(b=>b.id===id);
 if(!badge||hasBadge(s,id)||badge.progress(s)<badge.amount)return false;
 s.claimed|=(1<<id);
 if(id===0)s.cash+=5;
 if(id===1)s.bonusPallets++;
 if(id===2)s.cash+=10;
 if(id===4)s.cash+=8;
 if(id===5)s.cash+=12;
 if(id===PRODUCTION_BADGE)s.cash+=20;
 return true;
}

export const descriptions:Record<number,string>={
 0:'$5 wurden direkt deinem Betriebskonto gutgeschrieben. Du kannst sie in der Werkstatt ausgeben.',
 1:'Du hast eine zusätzliche Palette mit Metall und Karton verdient. Ruf sie am normalen Stellplatz oder am Anlieferhof ab. Sie zählt nicht zur Wartezeit der normalen Lieferung.',
 2:'$10 wurden direkt gutgeschrieben. Das Tierfreund-Schild hängt jetzt hinten links in deiner Halle.',
 3:'Die Magnetschale vergrößert den Rollwagen von 10 auf 12 Volumen. Sie bleibt dauerhaft am Wagen.',
 4:'$8 wurden zusätzlich zu der normalen Auszahlung des Recyclingauftrags gutgeschrieben.',
 5:'$12 wurden deinem Betriebskonto gutgeschrieben. Metall und Karton sind über deine eigene Weiche an ihren jeweiligen Maschinen angekommen und verkauft worden.',
 [PRODUCTION_BADGE]:'Du hast Bandarbeit und eine manuelle Sperrgutlieferung kombiniert. $20 sind gutgeschrieben. Die Plakette hängt am Upgrade-Bildschirm.'
};
export function redeemReady(state:Achievements,id:number){
 const clicked=BADGES.find(b=>b.id===id);
 if(!clicked||hasBadge(state,id)||clicked.progress(state)<clicked.amount)return [] as (typeof BADGES)[number][];
 return BADGES.filter(b=>redeem(state,b.id));
}
