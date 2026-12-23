// Lifetime counters keep unlocked gates, discounts and the final title stable across saves.
import type {Company,Works} from './works';
type Gate='yard'|'depot'|'industry'|'master';
type Goal={name:string,done:number,target:number};
const goal=(name:string,n:number,target:number):Goal=>({name,done:Math.min(n,target),target});
const used=(...sales:(number|undefined)[])=>sales.filter(n=>n&&n>0).length;
export function stage(c:Company,w:Works,key:Gate){
 let goals:Goal[],required:number,base:number,discount=0;
 switch(key){
  case 'yard':
   goals=[goal('Metall verarbeiten',c.earnedMetal??0,8),goal('Karton verarbeiten',c.earnedPaper??0,6)];
   required=2;base=45;break;
  case 'depot':
   goals=[
    goal('Verschiedene A-Linien nutzen',used(c.salesA1,c.salesA2,c.salesA3),2),
    goal('Barren und Kartons fertigen (je 2)',Math.min(w.made[0],2)+Math.min(w.made[1],2),4),
    goal('Hofauftrag abschließen',c.jobsDone??0,1)
   ];
   required=2;base=520;discount=120;break;
  case 'industry':
   goals=[
    goal('Verschiedene B-Linien nutzen',used(c.salesB1,c.salesB2,c.salesB3),3),
    goal('Ersatzteilkisten fertigen',w.made[2],5),
    goal('Werkaufträge liefern',w.orders,3),
    goal('Hofaufträge abschließen',c.jobsDone??0,3),
    goal('Teile vom Helfer abgeben lassen',c.helperDelivered??0,12)
   ];
   required=3;base=1650;discount=300;break;
  case 'master':
   goals=[
    goal('Werkaufträge liefern',w.orders,8),
    goal('Wracks pressen',c.carsProcessed??0,3),
    goal('Sperrgut abliefern',c.bulkDelivered??0,3),
    goal('Generatoren fertigen',w.made[3],10)
   ];
   required=2;base=0;break;
 }
 const completed=goals.filter(g=>g.done===g.target).length;
 const price=base-Math.max(0,completed-required)*discount;
 return {goals,completed,required,price,discount,ready:completed>=required&&(key!=='master'||!!c.industry&&w.turbines===3)};
}
export function nextStage(c:Company):Gate{
 return !c.yard?'yard':!c.depot?'depot':!c.industry?'industry':'master';
}
export function drawStage(root:HTMLElement,c:Company,w:Works){
 const key=nextStage(c),p=stage(c,w,key);
 const title={yard:'Anlieferhof A',depot:'Umschlaglager B',industry:'Industriehof C',master:'Meisterbetrieb'}[key];
 const head=document.createElement('strong'),hint=document.createElement('small');
 head.textContent=title+' · '+p.completed+'/'+p.required+' Ziele'+(key==='master'?' · Windräder '+w.turbines+'/3':' · $'+p.price);
 hint.textContent=key==='master'?(p.ready?'Meisterbetrieb erreicht! Jeder Generator bringt jetzt $160.':
  'Baue drei Windräder und erfülle zwei Ziele. Dann bringt jeder Generator $160 statt $128.'):
  key==='yard'?(p.ready?(c.cash>=p.price?'Wähle „Hof A öffnen“ am Tor oder „Anlieferhof erweitern“ in der Übersicht.':'Dir fehlen noch $'+(p.price-c.cash)+'. Verkaufe weitere Teile.'):
  'Verarbeite Metall und Karton. Der Bildschirm für Hof A steht links am grünen Tor.'):
  (key==='depot'?'Kaufe den Transporter. ':'Baue die Lagerpresse XL. ')+
  'Wähle '+p.required+' Ziele. Jedes weitere spart $'+p.discount+' beim Kauf.';
 const list=document.createElement('ul');
 for(const g of p.goals){
  const row=document.createElement('li');
  row.textContent=(g.done===g.target?'✓ ':'')+g.name+' · '+g.done+'/'+g.target;
  row.className=g.done===g.target?'met':'';
  list.append(row);
 }
 root.replaceChildren(head,hint,list);
}
