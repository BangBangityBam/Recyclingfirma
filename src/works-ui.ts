import {drawStage} from './progression';
import {industryRampWait} from './yard-lines';
import {Works,goods,recipes,outputCapacity,type Company} from './works';

const motifs=[
 '<path fill="#84ccfa" d="M8 46 17 23 51 14 63 34 26 55Z"/><path fill="#d1f4ff" d="M17 23 35 31 51 14 32 9Z"/><path fill="#478ec9" d="M26 55 35 31 51 14 63 34Z"/>',
 '<path fill="#ffae45" d="M8 20 35 8 62 20 62 45 35 57 8 45Z"/><path fill="#ffdc7a" d="M8 20 35 8 62 20 35 33Z"/><path fill="#ce7128" d="M35 33 62 20 62 45 35 57Z"/><path fill="#fff1bc" d="M19 15 46 28 46 38 54 34 54 24 27 11Z"/>',
 '<path fill="#ffbe37" d="M8 19H62V53H8Z"/><path fill="#ff7351" d="M6 16H64V33H6Z"/><path d="M23 16V8H47V16M7 38H63"/><path fill="#fff8bd" d="M17 28H25V40H17ZM45 28H53V40H45Z"/>',
 '<rect x="5" y="9" width="60" height="46" rx="8" fill="#48dab2"/><path d="M12 19H24M12 25H24M12 31H24M12 37H24M12 43H24"/><circle cx="45" cy="32" r="17" fill="#183a53"/><path fill="#ffe164" stroke="none" d="M49 17 34 34H44L41 47 56 29H46Z"/>'
];
export function worksScreen(w:Works,c:Company,commit:()=>void,beforeAction:()=>void=()=>{}){
 const get=(id:string)=>document.getElementById(id)!;
 const root=get('worksGrid');
 const cards=recipes.map((r,i)=>{
  const el=document.createElement('article');
  el.innerHTML=`<div class="product"><svg viewBox="0 0 70 65" stroke="#122f46" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${motifs[i]}</svg><div><small>${r.area} · ${r.building}</small><h3>${goods[i+3]}</h3></div></div>
  <div class="recipe"></div><div class="process"><i></i></div><button class="make"></button><button class="sell"></button><button class="repeat"></button>`;
  root.append(el);
  const button=(k:string)=>el.querySelector<HTMLButtonElement>('.'+k)!;
  const make=button('make'),sell=button('sell'),repeat=button('repeat');
  make.onclick=()=>{beforeAction();if(w.start(c,i))commit();};
  sell.onclick=()=>{beforeAction();if(w.sell(c,i))commit();};
  repeat.onclick=()=>{beforeAction();if(w.toggle(c,i))commit();};
  return {el,make,sell,repeat,needs:el.querySelector('.recipe')!,bar:el.querySelector('i')!};
 });
 const ship=get('ship') as HTMLButtonElement,build=get('buildWind') as HTMLButtonElement;
 ship.onclick=()=>{beforeAction();if(w.shipOrder(c))commit();};
 build.onclick=()=>{beforeAction();if(w.build(c))commit();};
 const options=Array.from(get('reserve').querySelectorAll('button'));
 options.forEach((b,i)=>b.onclick=()=>{beforeAction();w.priority=i;commit();});
 const mills=get('mills');
 mills.innerHTML=[0,1,2].map(i=>`<g transform="translate(${28+47*i} ${i===1?25:38})"><path d="M-3 44L0 -3 3 44" fill="white"/><path stroke="white" stroke-width="5" d="M0 0V-21M0 0L18 10M0 0L-18 10"/><circle r="5" fill="#fa632f"/></g>`).join('');
 const dispatch=get('dispatch') as HTMLButtonElement;
 dispatch.onclick=()=>{beforeAction();if(w.toggle(c,4))commit();};
 function auto(button:HTMLButtonElement,i:number){
  const {cost,reason}=w.upgrade(c,i),on=!!(w.automatic&(1<<i));
  const name=i===4?'Auto-Export':'Automatik';
  button.disabled=!!reason||cost>c.cash;
  button.textContent=reason?name+' · '+reason:cost?name+' kaufen · $'+cost:name+(on?' an':' aus');
  button.setAttribute('aria-pressed',String(on));
  if(!on)return;
  const waiting=i===4?w.stock[6]>0&&w.stock[6]<=w.reserve(3):
   w.ready(c,i)&&recipes[i].needs.some(([k,n])=>k>=3&&w.stock[k]-w.reserve(k-3)<n);
  if(i<4&&w.outputFull(i)&&!w.left[i])button.textContent=name+' an · Sammelcontainer voll';
  else if(waiting)button.textContent=name+' an · reserviert';
 }
 const duration=(t:number)=>Number((t/w.speed).toFixed(1)).toString().replace('.',',')+' s';
 return (timersOnly=false)=>{
  for(const [i,k] of cards.entries()){
   if(w.left[i]){
    k.bar.style.width=(100-100*w.left[i]/recipes[i].seconds)+'%';
    k.make.textContent='Läuft · '+duration(w.left[i]);
   }else if(!timersOnly)k.bar.style.width='0%';
  }
  if(timersOnly)return;
  drawStage(get('workStage'),c,w);
  const o=w.order;
  const n=Math.min(o.count-w.progress,w.stock[o.index+3]);
  ship.disabled=!n||!w.unlocked(c,o.index);
  ship.textContent=n?'Liefern · '+n+' für $'+(w.price(c,o.index)*n+(n+w.progress===o.count?o.bonus:0)):'Liefern';
  get('parkTitle').textContent='Windpark · '+w.turbines+'/3 · +'+w.turbines*15+' % Tempo';
  get('parkCost').textContent=!c.industry?'Öffne Industriehof C für das Bauprojekt.':w.project?w.project.map((count,i)=>count?w.stock[i+3]+'/'+count+' '+goods[i+3]:'').filter(Boolean).join(' · '):'Alle vier Werkstätten arbeiten jetzt schneller.';
  if(c.industry)get('parkCost').textContent+=' · Nachschub an C-Rampen alle '+industryRampWait(w.turbines)+' s'+(w.project?' (Ausbau −2 s)':'');
  build.disabled=!w.canBuild(c);
  build.textContent=w.project?'Bauen · +15 %':'Fertig';
  Array.from(mills.children).forEach((m,i)=>m.setAttribute('opacity',i<w.turbines?'1':'.34'));
  options[2].disabled=!c.industry||!w.project;
  options.forEach((b,i)=>b.setAttribute('aria-pressed',String(w.priority===i)));
  get('reserveHelp').textContent=w.priority?'Automatik und Auto-Export lassen diese Menge im Lager. Du kannst sie von Hand nutzen.':'Automatik und Auto-Export dürfen den gesamten Vorrat nutzen.';
  get('worksCash').textContent='$'+c.cash;
  get('worksOrder').textContent='Auftrag '+(w.orders+1)+' · '+goods[o.index+3]+' verkaufen · '+w.progress+'/'+o.count+' · +$'+o.bonus+' Bonus';
  get('worksStock').textContent=goods.slice(0,3).map((g,i)=>g+' '+w.stock[i]).join('   /   ');
  get('worksSales').textContent='Exporterlös $'+w.revenue;
  for(const [i,k] of cards.entries()){
   const r=recipes[i],locked=!w.unlocked(c,i),busy=w.left[i]>0;
   k.el.className=locked?'locked':i===o.index?'order':'';
   k.needs.textContent=r.needs.map(([j,n])=>w.stock[j]+'/'+n+' '+goods[j]).join(' + ');

   k.make.disabled=!w.ready(c,i);
   if(!busy)k.make.textContent=locked?['Hof A öffnen','Hof A öffnen','Lager B öffnen','Industrie C öffnen'][i]:w.outputFull(i)?'Sammelcontainer voll':'Fertigen · '+duration(r.seconds);
   k.sell.disabled=locked||!w.stock[i+3];
   k.sell.textContent=w.stock[i+3]+'/'+outputCapacity[i]+' im Container · 1 verkaufen für $'+w.price(c,i);
   auto(k.repeat,i);
  }
  auto(dispatch,4);
 };
}
