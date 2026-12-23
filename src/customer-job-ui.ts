import {UNIT_KG} from './park-warehouse';
import type {FrameworkView,FrameworkId} from './framework-contracts';
import {CUSTOMER_RING,FACTORY_EXIT} from './customer-network';
import {ROAD_VEHICLES as ROAD_SPEEDS} from './road-fleet';
// Self-contained Auftragstafel extension. Does not own contracts, money or saves.
export type ContractId=string;
export type CustomerSite={id:string,name:string,x:number,z:number,roadZ?:number};
export type CustomerOffer={id:ContractId,site:string,material:string,amount:number,vehicle:string,reward:number,distanceKm:number,acceptAllowed?:boolean,acceptReason?:string,dispatchAllowed?:boolean,dispatchReason?:string,driverReward?:number;frameworkMatch?:boolean;queueAllowed?:boolean};
export type CustomerActive=CustomerOffer & {phase:'accepted'|'loaded'|'return'|'paid'};
export type CustomerDriverJob=CustomerOffer & {duration:number,remaining:number,netReward:number,phase?:'outbound'|'loading'|'returning'|'unloading',progress?:number};
export type BusinessChoice={id:string,label:string,detail:string,owned:boolean,allowed:boolean,cost:number,reason?:string,actionLabel?:string,actionEnabled?:boolean,actionKey?:string};
export type CustomerJobView={
 offers:readonly CustomerOffer[],active:CustomerActive|null,driverJob?:CustomerDriverJob|null,secondDriverJob?:CustomerDriverJob|null,secondDriverEnabled?:boolean,business:readonly BusinessChoice[],
 sites?:readonly CustomerSite[],manualCompleted:number,autoCompleted:number,
 frameworks?:FrameworkView[],frameworkRevenue?:number,driverQueue?:CustomerOffer[],driverQueueLimit?:number,driverQueueStatus?:string,lockedReason?:string,automationStatus?:string,lastPaid?:string
};
export type CustomerJobActions={
 accept:(id:ContractId)=>boolean,reject:(id:ContractId)=>boolean,
 buy:(key:string)=>boolean,framework?:(id:FrameworkId|null)=>boolean,queue?:(id:ContractId)=>boolean,cancelQueued?:(id:ContractId)=>boolean,dispatch?:(id:ContractId)=>boolean,action?:(key:string)=>boolean
};
const defaultSites:readonly CustomerSite[]=[
 {id:'residential',name:'Wohngebiet',x:400,z:-65},
 {id:'supermarket',name:'Supermarkt',x:620,z:95},
 {id:'construction',name:'Baustelle',x:810,z:-95},
 {id:'workshop',name:'Werkstatt',x:1000,z:82},
 {id:'logistics',name:'Logistikzentrum',x:1180,z:7.5},
 {id:'satellite',name:'Satellitenhof',x:1300,z:95}
];
const vehicles:Record<string,string>={van:'Transporter',tow:'Abschleppwagen',flatbed:'Tieflader',truck:'Lkw'};
const materials:Record<string,string>={metal:'Metall',steel:'Stahl',cardboard:'Karton',paper:'Papier',plastic:'Kunststoff',glass:'Glas',electronics:'Elektroschrott',rubble:'Bauschutt',tires:'Altreifen',hazardous:'Versiegelte Sondermüllgebinde',bio:'Biomüll',aluminium:'Aluminium',aluminum:'Aluminium',mixed:'Mischschrott',bulk:'Sperrgut',bulky:'Sperrgut',wreck:'Altfahrzeug',car:'Altfahrzeug',sofa:'Sofa'};
const css=`
.customer-empire{margin:1.25rem 0;padding-top:1rem;border-top:1px solid #5c7674;display:grid;gap:.65rem;min-width:0;color:#f7f6f2}
.customer-empire h3,.customer-empire h4,.customer-empire p{margin:.1rem 0}
.customer-empire h3{font-size:1.18rem;color:#e5eeea}
.customer-tabs,.customer-buttons{display:flex;gap:.5rem;flex-wrap:wrap}
.customer-tabs button{flex:1 1 9rem}
.customer-tabs button[aria-pressed="true"]{border-color:#ffd36c;color:#ffd36c;background:#354849}
.customer-empire button{min-height:44px;touch-action:pan-y;overflow-wrap:anywhere}
.customer-subpanel{display:grid;gap:.65rem;min-width:0}
.customer-card,.customer-active{border:1px solid #557370;background:#26383a;border-radius:.65rem;padding:.75rem;display:grid;gap:.35rem;min-width:0}
.customer-card strong,.customer-active strong{overflow-wrap:anywhere}
.customer-card header,.customer-active header{display:flex;gap:.4rem;justify-content:space-between;align-items:flex-start;flex-wrap:wrap}
.customer-value{color:#ffd36c;font-weight:800}
.customer-meta,.customer-caption{font-size:.83rem;color:#c4d8d2;line-height:1.45}
.customer-warning{color:#ffe09b;font-size:.86rem}
.customer-accept:not(:disabled){background:#ffda85;border-color:#ffda85;color:#1b2a2c}
.customer-active{border-color:#72c5a1;background:#243f39}.customer-driver{border-color:#8eafc8;background:#283e47}.customer-driver progress{width:100%;height:.7rem;accent-color:#8eafc8}.customer-delegate{border-color:#8eafc8;color:#cce6fa}.customer-delegate:not(:disabled){background:#354d5a}
.customer-steps{padding:0;list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.3rem;margin:.35rem 0;font-size:.76rem}
.customer-steps li{border-top:4px solid #657774;padding:.35rem .15rem;overflow-wrap:anywhere}
.customer-steps li[data-status="done"]{border-color:#72c5a1;color:#b9f3d2}
.customer-steps li[data-status="current"]{border-color:#ffd36c;color:#ffe09b;font-weight:bold}
.customer-map{position:relative;min-height:142px;aspect-ratio:2.7;border-radius:.6rem;border:1px solid #587471;overflow:hidden;background:repeating-linear-gradient(90deg,transparent 0 24px,#6f998a12 24px 25px),repeating-linear-gradient(0deg,#152a2c 0 24px,#6f998a22 24px 25px)}
.customer-road{position:absolute;height:7px;left:5%;right:5%;top:50%;transform:translateY(-50%);border:1px solid #839692;border-radius:3px;background:repeating-linear-gradient(90deg,#637a78 0 13px,#a5b9ae 13px 20px)}
.customer-spur{position:absolute;width:2px;background:#86a19a;transform:translateX(-50%)}
.customer-marker{position:absolute;background:#3c6662;border:1px solid #91b5a9;color:#f7f6f2;border-radius:50%;width:1.35rem;height:1.35rem;transform:translate(-50%,-50%);display:grid;place-items:center;font-size:.71rem;font-weight:800}
.customer-marker[data-active="true"]{color:#ffe09b;border-color:#ffe09b}.customer-zone{position:absolute;width:13%;height:26%;transform:translate(-50%,-50%);background:#6c9d8a33;border:1px dashed #91b5a9;border-radius:35%;pointer-events:none}.customer-zone[data-active="true"]{background:#ffd36c55;border:2px solid #ffd36c;box-shadow:0 0 6px #ffd36c66}
.customer-zone[data-driver="true"]{border:2px solid #8eafc8;background:#8eafc84a}.customer-zone[data-active="true"][data-driver="true"]{border-color:#ffd36c;box-shadow:0 0 0 2px #8eafc8}.customer-marker[data-base="true"]{background:#45555f;border-color:#9badbd;border-radius:.28rem}
.customer-legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr));gap:.25rem .6rem;padding:0;list-style:none;margin:.2rem 0;color:#c4d8d2;font-size:.8rem}
.customer-legend li[data-active="true"]{color:#ffe09b;font-weight:bold}
.customer-summary{display:flex;flex-wrap:wrap;gap:.3rem .8rem;font-size:.85rem;color:#c3e2d6}
.customer-status{font-size:.82rem;min-height:1em;color:#ffe09b}
@media(max-width:400px){.customer-card,.customer-active{padding:.55rem}.customer-steps{grid-template-columns:repeat(2,minmax(0,1fr))}.customer-marker{width:1.1rem;height:1.1rem;font-size:.65rem}.customer-buttons button{flex:1 1 auto}.customer-map{min-height:135px}}
`;
const node=(tag:string,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e;};
function estimate(o:CustomerOffer){
 const kg=UNIT_KG[o.material as keyof typeof UNIT_KG];
 const speed=ROAD_SPEEDS[o.vehicle as keyof typeof ROAD_SPEEDS]?.maxSpeed;
 return [kg?('ca. '+(kg*o.amount).toLocaleString('de-DE')+' kg'):'',speed&&o.distanceKm>0?('Fahrt mind. '+Math.max(1,Math.ceil(o.distanceKm*2000/speed/60))+' min hin/zurück ohne Verladung'):''].filter(Boolean).join(' · ');
}
const money=(x:number)=>'$'+x.toLocaleString('de-DE',{maximumFractionDigits:0});
const km=(x:number)=>x.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' km';
function button(label:string,action:()=>void,disabled=false,cls=''){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls;b.disabled=disabled;
 b.onclick=()=>{if(!b.disabled)action()};return b;
}
function map(sites:readonly CustomerSite[],active:string|undefined,driver?:string,driver2?:string){
 const box=node('div'),graph=node('div','customer-map');
 graph.setAttribute('role','img');graph.setAttribute('aria-label','Schematische Straßenübersicht; keine genaue Position und kein GPS-Ziel.');
 const extended=sites.some(s=>s.roadZ!==undefined&&s.roadZ!==FACTORY_EXIT.z);
 const xAt=(x:number)=>extended?5+90*Math.max(0,Math.min(1,(x-FACTORY_EXIT.x)/(CUSTOMER_RING.east-FACTORY_EXIT.x))):5+90*Math.max(0,Math.min(1,x/1300));
 const yAt=(z:number)=>extended?(z<FACTORY_EXIT.z?36-25*Math.min(1,(FACTORY_EXIT.z-z)/105):z<=CUSTOMER_RING.z?36+40*(z-FACTORY_EXIT.z)/(CUSTOMER_RING.z-FACTORY_EXIT.z):76+16*Math.min(1,(z-CUSTOMER_RING.z)/70)):50+35*Math.max(-1,Math.min(1,(z-7.5)/105));
 const road=node('div','customer-road');road.style.top=yAt(FACTORY_EXIT.z)+'%';graph.append(road);
 const connector=(x:number,y1:number,y2:number)=>{const spur=node('div','customer-spur');spur.style.left=x+'%';spur.style.top=Math.min(y1,y2)+'%';spur.style.height=Math.abs(y1-y2)+'%';graph.append(spur);};
 if(extended){graph.style.minHeight='220px';
  const secondary=node('div','customer-road');secondary.style.left=xAt(CUSTOMER_RING.west)+'%';secondary.style.right=(100-xAt(CUSTOMER_RING.east))+'%';secondary.style.top=yAt(CUSTOMER_RING.z)+'%';graph.append(secondary);
  for(const x of [CUSTOMER_RING.west,CUSTOMER_RING.east])connector(xAt(x),yAt(FACTORY_EXIT.z),yAt(CUSTOMER_RING.z));
 }
 const marker=(x:number,y:number,text:string,selected=false,base=false)=>{
  const m=node('span','customer-marker',text);m.style.left=x+'%';m.style.top=y+'%';m.dataset.active=String(selected);m.dataset.base=String(base);graph.append(m);
 };
 const legend=node('ul','customer-legend');
 marker(5,yAt(FACTORY_EXIT.z),'H',false,true);legend.append(node('li','','H · Recyclingfirma'));
 sites.forEach((site,i)=>{
  const x=xAt(site.x),y=yAt(site.z),junction=yAt(site.roadZ??FACTORY_EXIT.z);
  if(Math.abs(y-junction)>1)connector(x,junction,y);
  const zone=node('div','customer-zone');if(extended){zone.style.width='11%';zone.style.height='15%';}zone.style.left=x+'%';zone.style.top=y+'%';zone.dataset.active=String(site.id===active);zone.dataset.driver=String(site.id===driver||site.id===driver2);graph.append(zone);
  marker(x,y,String(i+1),site.id===active);
  const item=node('li','',(i+1)+' · '+site.name+(site.id===driver?' · Fahrer':site.id===driver2?' · Fahrer 2':''));item.dataset.active=String(site.id===active);legend.append(item);
 });
 box.append(graph,legend,node('p','customer-caption',extended?'Schematische Regionen an Hauptstraße und Südring. Keine Navigation, keine exakten Kundenpositionen.':'Schematische Regionen entlang der Straße. Keine Navigation, keine exakten Kundenpositionen.'));
 return box;
}
// For M/Hofplan. Pass a dedicated empty/mount element; no game or GPS state is changed.
export function renderCustomerMap(container:HTMLElement,sites:readonly CustomerSite[]=defaultSites,activeSiteId?:string){
 container.replaceChildren(node('style','',css),map(sites,activeSiteId));
}
export class CustomerJobUI{
 private readonly root=node('div','customer-empire');
 private readonly controls=node('div','customer-tabs');
 private readonly content=node('div','customer-subpanel');
 private readonly status=node('div','customer-status');
 private latest:CustomerJobView|null=null;
 private page:'jobs'|'business'|'frameworks'='jobs';
 private signature='';
 constructor(container:HTMLElement,private readonly actions:CustomerJobActions){
  const stylesheet=node('style','',css);
  this.root.append(stylesheet,node('h3','','Recycling Empire · Außenaufträge'),this.controls,this.content,this.status);
  this.status.setAttribute('role','status');
  container.append(this.root);
  this.tabs();
 }
 private tabs(){
  const pages:('jobs'|'business'|'frameworks')[]=this.actions.framework?['jobs','business','frameworks']:['jobs','business'];
  this.controls.replaceChildren(...pages.map(page=>{
   const b=button(page==='jobs'?'Kundenaufträge':page==='business'?'Unternehmen':'Großaufträge',()=>{this.page=page;this.tabs();this.draw();});
   b.setAttribute('aria-pressed',String(this.page===page));return b;
  }));
 }
 render(view:CustomerJobView){
  const rounded=(j?:CustomerDriverJob|null)=>j?{...j,remaining:Math.ceil(j.remaining),progress:undefined}:j;
  const signature=JSON.stringify({...view,driverJob:rounded(view.driverJob),secondDriverJob:rounded(view.secondDriverJob)});this.latest=view;
  if(signature===this.signature)return;
  this.signature=signature;this.draw();
 }
 private invoke(action:()=>boolean,hint:string){
  // The owning game validates the latest state and redraws after successful mutations.
  const ok=action();this.status.textContent=ok?'':hint;
 }
 private draw(){
  if(!this.latest)return;
  const view=this.latest;
  this.content.replaceChildren();
  this.status.textContent='';
  if(this.page==='frameworks'){
   this.content.append(node('p','customer-caption','Wähle einen mehrteiligen Rahmenvertrag aus. Nur tatsächlich angelieferte Kundenfracht zählt, sowohl selbst gefahren als auch per Fahrer. Beim regulären Angebotswechsel wird bei freiem Platz ein passender Auftrag bevorzugt. Die normalen Abholprämien bleiben unverändert.'));
   this.content.append(node('p','customer-summary','Erhaltene Rahmenprämien: '+money(view.frameworkRevenue??0)));
   for(const f of view.frameworks??[]){
    const card=node('article','customer-card'),head=node('header');head.append(node('strong','',f.name),node('span','customer-value',f.state==='complete'?'Erledigt · '+money(f.bonus):'Einmalbonus '+money(f.bonus)));card.append(head);
    for(const g of f.goals){const site=(view.sites??defaultSites).find(s=>s.id===g.site)?.name??g.site;
     card.append(node('span','customer-meta',site+' · '+(materials[g.material]??g.material)+' · '+g.done+' / '+g.amount+' Einheiten'));const bar=document.createElement('progress');bar.max=g.amount;bar.value=g.done;bar.setAttribute('aria-label',site+' '+(materials[g.material]??g.material));card.append(bar);}
    if(f.reason)card.append(node('p','customer-warning',f.reason));
    if(f.state!=='complete')card.append(button(f.state==='active'?'Vertrag pausieren':f.state==='paused'?'Vertrag fortsetzen':'Großauftrag annehmen',()=>this.invoke(()=>this.actions.framework!(f.state==='active'?null:f.id),'Vertrag aktuell nicht verfügbar.'),f.state==='locked',f.state==='active'?'':'customer-accept'));
    this.content.append(card);
   }
   return;
  }
  if(this.page==='business'){
   this.content.append(node('p','customer-caption','Straßennetz, Fuhrpark und Automatisierung.'));
   if(view.automationStatus)this.content.append(node('p','customer-summary',view.automationStatus));
   for(const entry of view.business){
    const card=node('article','customer-card'),head=node('header');
    head.append(node('strong','',entry.label),node('span','customer-value',entry.owned?'Freigeschaltet':money(entry.cost)));
    card.append(head,node('span','customer-meta',entry.detail));
    if(!entry.owned){
     if(!entry.allowed&&entry.reason)card.append(node('p','customer-warning',entry.reason));
     card.append(button('Kaufen · '+money(entry.cost),()=>this.invoke(()=>this.actions.buy(entry.id),'Freischaltung aktuell nicht möglich.'),!entry.allowed,'customer-accept'));
    }else if(entry.actionLabel&&this.actions.action){
     card.append(button(entry.actionLabel,()=>this.invoke(()=>this.actions.action!(entry.actionKey??entry.id),'Aktion aktuell nicht möglich.'),entry.actionEnabled===false));
    }
    this.content.append(card);
   }
   return;
  }
  const sites=view.sites??defaultSites;
  const siteName=(id:string)=>sites.find(s=>s.id===id)?.name??id;
  const info=(o:CustomerOffer)=>materials[o.material]??o.material;
  const vehicle=(o:CustomerOffer)=>vehicles[o.vehicle]??o.vehicle;
  this.content.append(node('div','customer-summary',`Manuell erledigt: ${view.manualCompleted} · Automatisch: ${view.autoCompleted}`));
  if(view.lastPaid)this.content.append(node('p','customer-caption',view.lastPaid));
  this.content.append(map(sites,view.active?.site,view.driverJob?.site,view.secondDriverJob?.site));
  if(view.lockedReason)this.content.append(node('p','customer-warning',view.lockedReason),button('Unternehmensausbau ansehen',()=>{this.page='business';this.tabs();this.draw();}));
  if(view.active){
   const a=view.active,active=node('article','customer-active'),head=node('header');
   head.append(node('strong','','Aktiv · '+siteName(a.site)),node('span','customer-value',money(a.reward)));
   active.append(head,node('div','customer-meta',a.amount+' × '+info(a)+' · '+vehicle(a)+' · '+km(a.distanceKm)+' einfache Strecke ab Firmendepot'));
   const phase=a.phase==='paid'?3:a.phase==='loaded'||a.phase==='return'?2:1;
   const steps=node('ol','customer-steps');
   ['Angenommen','Abholen / laden','Zurück zur Firma','Bezahlt'].forEach((label,i)=>{
    const li=node('li','',label);li.dataset.status=(i<phase||a.phase==='paid')?'done':i===phase?'current':'pending';
    if(i===phase&&a.phase!=='paid')li.setAttribute('aria-current','step');
    steps.append(li);
   });
   active.append(steps);this.content.append(active);
  }
  for(const [slot,a] of [[1,view.driverJob],[2,view.secondDriverJob]] as const){
   if(!a)continue;const card=node('article','customer-active customer-driver'),head=node('header');
   head.append(node('strong','',(slot===2?'Fahrer 2 unterwegs · ':'Fahrer unterwegs · ')+siteName(a.site)),node('span','customer-value',money(a.netReward)+' netto'));
   const remaining=Math.max(0,Math.ceil(a.remaining)),duration=Math.max(1,a.duration);
   const progress=document.createElement('progress');progress.max=duration;progress.value=Math.max(0,Math.min(duration,duration-a.remaining));progress.setAttribute('aria-label','Fortschritt Fahrerauftrag');
   const clock=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
   const driverPhase=a.phase?{outbound:'Hinfahrt zum Kunden',loading:'Beim Kunden · Abholung',returning:'Rückfahrt zur Firma',unloading:'Entladung im Firmendepot'}[a.phase]:'Abholung und Rückfahrt';
   card.append(head,node('div','customer-meta',a.amount+' × '+info(a)+' · '+vehicle(a)+' · '+km(a.distanceKm)+' einfache Strecke ab Firmendepot'),
    node('p','customer-meta',driverPhase+' · noch '+clock+' min'),progress,node('p','customer-caption','Auszahlung nach Rückkehr, abzüglich Fahrerlohn.'));
   this.content.append(card);
  }
  if(view.driverQueueLimit&&this.actions.queue&&this.actions.cancelQueued){
   const pending=view.driverQueue??[],queueCard=node('article','customer-card'),header=node('header');
   header.append(node('strong','',view.secondDriverEnabled?'Fahrer-Disposition · 2 Fahrer':'Fahrer-Disposition'),node('span','customer-value',pending.length+' / '+view.driverQueueLimit+' vorgemerkt'));queueCard.append(header,node('span','customer-meta',view.driverQueueStatus??'Vorgemerkte Aufträge starten bei freiem Fahrer und Depot.'));
   if(view.secondDriverEnabled)queueCard.append(node('span','customer-meta','Fahrer 1: '+(view.driverJob?'auf Tour':'frei')+' · Fahrer 2: '+(view.secondDriverJob?'auf Tour':'frei')));
   for(const [i,o] of pending.entries()){const row=node('div','customer-card');row.append(node('strong','',(i+1)+'. '+siteName(o.site)),node('span','customer-meta',o.amount+' × '+info(o)+' · '+vehicle(o)+' · '+money(o.driverReward??Math.floor(o.reward*.6))+' netto'),button('Vormerkung entfernen',()=>this.invoke(()=>this.actions.cancelQueued!(o.id),'Auftrag ist bereits gestartet oder nicht mehr vorgemerkt.')));queueCard.append(row);}
   this.content.append(queueCard);
  }
  if(!view.offers.length&&!view.lockedReason)this.content.append(node('p','customer-caption','Momentan keine offenen Kundenangebote.'));
  for(const offer of view.offers){
   const card=node('article','customer-card'),head=node('header'),controls=node('div','customer-buttons');
   head.append(node('strong','',siteName(offer.site)),node('span','customer-value',money(offer.reward)));
   card.append(head,node('div','customer-meta',offer.amount+' × '+info(offer)+' · '+km(offer.distanceKm)+' einfache Strecke ab Firmendepot'),node('div','customer-meta','Benötigtes Fahrzeug: '+vehicle(offer)),node('div','customer-meta',estimate(offer)));
   if(offer.frameworkMatch)card.append(node('strong','customer-value','Passt zum aktiven Großauftrag'));
   const locked=!!view.lockedReason||!!view.active||offer.acceptAllowed===false;
   if(locked)card.append(node('span','customer-warning',view.active?'Ein Kundenauftrag ist bereits aktiv.':offer.acceptReason??view.lockedReason??'Fahrzeug noch nicht freigeschaltet.'));
   controls.append(button(this.actions.dispatch?'Selbst fahren':'Annehmen',()=>this.invoke(()=>this.actions.accept(offer.id),'Angebot kann aktuell nicht angenommen werden.'),locked,'customer-accept'));
   if(this.actions.dispatch){
    const blocked=!!view.lockedReason||!!view.driverJob||offer.dispatchAllowed!==true;
    if(typeof offer.driverReward==='number')card.append(node('div','customer-meta','Erlös mit Fahrer: '+money(offer.driverReward)+' netto'));
    if(blocked)card.append(node('span','customer-warning',view.driverJob?'Der Fahrer erledigt bereits einen Kundenauftrag.':view.driverQueue?.length?'Vorgemerkte Aufträge haben Vorrang.':offer.dispatchReason??view.lockedReason??'Vertragsfahrer noch nicht verfügbar.'));
    controls.append(button('Fahrer losschicken',()=>this.invoke(()=>this.actions.dispatch!(offer.id),'Fahrer kann diesen Auftrag aktuell nicht übernehmen.'),blocked,'customer-delegate'));
   }
   if(this.actions.queue&&view.driverQueueLimit)controls.append(button('Für Fahrer vormerken',()=>this.invoke(()=>this.actions.queue!(offer.id),'Keine freie Vormerkung verfügbar.'),offer.queueAllowed!==true,'customer-delegate'));
   controls.append(button('Ablehnen',()=>this.invoke(()=>this.actions.reject(offer.id),'Angebot nicht mehr verfügbar.'),!!view.lockedReason));
   card.append(controls);this.content.append(card);
  }
 }
}
