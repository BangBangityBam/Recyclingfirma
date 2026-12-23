const assert=require('node:assert/strict'),vm=require('node:vm'),esbuild=require('esbuild');
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.className='';this.textContent='';this.attrs={};}
 append(...children){this.children.push(...children);}
 replaceChildren(...children){this.children=[...children];}
 setAttribute(k,v){this.attrs[k]=v;}
 click(){if(!this.disabled)this.onclick?.();}
}
const document={createElement:tag=>new Element(tag)},mod={exports:{}};
vm.runInNewContext(esbuild.buildSync({entryPoints:['src/customer-job-ui.ts'],bundle:true,platform:'node',format:'cjs',write:false}).outputFiles[0].text,{document,module:mod,exports:mod.exports});
const {CustomerJobUI,renderCustomerMap}=mod.exports;
function descendants(n){return [n,...n.children.flatMap(descendants)];}
const find=(root,text)=>descendants(root).find(n=>n.tag==='button'&&n.textContent===text);
const text=(root)=>descendants(root).map(n=>n.textContent).join(' ');
const mount=new Element('div'),old=new Element('div');old.textContent='Alter Auftrag';mount.append(old);
const offers=[{id:'a',site:'residential',material:'mixed',amount:6,vehicle:'van',reward:76,distanceKm:.47},{id:'b',site:'construction',material:'bulk',amount:2,vehicle:'flatbed',reward:215,distanceKm:.91}];
const business=[{id:'roadLicense',label:'Straßenlizenz',detail:'Transporter',owned:false,allowed:false,cost:150,reason:'Industriehof erforderlich'},{id:'van',label:'Transporter',detail:'Kapazität 12',owned:true,allowed:false,cost:0,actionLabel:'Transporter bereitstellen',actionKey:'select:van'},{id:'driver',label:'Fahrer',detail:'3 Lieferungen',owned:false,allowed:true,cost:220}];
let state={offers:[...offers],active:null,business,manualCompleted:0,autoCompleted:0,lockedReason:'Lizenz erforderlich'},calls=[];
const ui=new CustomerJobUI(mount,{accept:id=>{calls.push('accept:'+id);const offer=state.offers.find(o=>o.id===id);state={...state,active:{...offer,phase:'accepted'},offers:state.offers.filter(o=>o.id!==id)};ui.render(state);return true;},reject:id=>{calls.push('reject:'+id);state={...state,offers:state.offers.filter(o=>o.id!==id)};ui.render(state);return true;},buy:key=>{calls.push('buy:'+key);state={...state,business:state.business.map(b=>b.id===key?{...b,owned:true}:b)};ui.render(state);return true;},action:key=>{calls.push('action:'+key);return true;}});
ui.render(state);
assert(mount.children[0]===old);assert(find(mount,'Annehmen').disabled);assert(find(mount,'Ablehnen').disabled);
assert(text(mount).includes('Lizenz erforderlich'));assert(text(mount).includes('0,47 km'));
find(mount,'Unternehmensausbau ansehen').click();assert(find(mount,'Kaufen · $150').disabled);assert(text(mount).includes('Industriehof erforderlich'));
find(mount,'Kaufen · $220').click();assert.equal(calls.at(-1),'buy:driver');assert(!find(mount,'Kaufen · $220'));
find(mount,'Transporter bereitstellen').click();assert.equal(calls.at(-1),'action:select:van');
state={...state,lockedReason:undefined};ui.render(state);find(mount,'Kundenaufträge').click();
find(mount,'Annehmen').click();assert.equal(calls.at(-1),'accept:a');assert(text(mount).includes('Aktiv · Wohngebiet'));assert(find(mount,'Annehmen').disabled);
let current=descendants(mount).find(n=>n.attrs['aria-current']==='step');assert.equal(current.textContent,'Abholen / laden');
state={...state,active:{...state.active,phase:'loaded'}};ui.render(state);
current=descendants(mount).find(n=>n.attrs['aria-current']==='step');assert.equal(current.textContent,'Zurück zur Firma');
find(mount,'Ablehnen').click();assert.equal(calls.at(-1),'reject:b');assert(!find(mount,'Ablehnen'));
state={...state,active:null,manualCompleted:1,lastPaid:'$76 ausgezahlt'};ui.render(state);assert(text(mount).includes('$76 ausgezahlt'));assert(!text(mount).includes('Aktiv · Wohngebiet'));
const plan=new Element('div');renderCustomerMap(plan,undefined,'supermarket');
const zones=descendants(plan).filter(n=>n.className==='customer-zone');assert.equal(zones.length,6);assert.equal(zones.filter(z=>z.dataset.active==='true').length,1);assert(text(plan).includes('Keine Navigation'));
assert.equal(mount.children[0],old);
console.log('PASS: legacy rows retained, lock states, upgrade purchase, deployment callback, accept/reject, progress, payout and standalone schematic region map');
{
 const mount=new Element('div');let state={offers:offers.map(x=>({...x,dispatchAllowed:true,driverReward:Math.floor(x.reward*.6)})),active:null,driverJob:null,business,manualCompleted:0,autoCompleted:0};
 const ui=new CustomerJobUI(mount,{accept:id=>{const o=state.offers.find(x=>x.id===id);state={...state,active:{...o,phase:'accepted'},offers:state.offers.filter(x=>x.id!==id)};ui.render(state);return true;},reject:()=>true,buy:()=>true,dispatch:id=>{const o=state.offers.find(x=>x.id===id);state={...state,driverJob:{...o,phase:'outbound',duration:100,remaining:100,netReward:o.driverReward},offers:state.offers.filter(x=>x.id!==id)};ui.render(state);return true;}});
 ui.render(state);assert(find(mount,'Selbst fahren'));assert(!find(mount,'Fahrer losschicken').disabled);assert(text(mount).includes('$45 netto'));
 // A manually accepted offer can coexist with a different delegated one.
 find(mount,'Selbst fahren').click();assert(text(mount).includes('Aktiv · Wohngebiet'));assert(find(mount,'Selbst fahren').disabled);assert(!find(mount,'Fahrer losschicken').disabled);
 find(mount,'Fahrer losschicken').click();assert(text(mount).includes('Aktiv · Wohngebiet'));assert(text(mount).includes('Fahrer unterwegs · Baustelle'));assert(text(mount).includes('$129 netto'));
 state={...state,driverJob:{...state.driverJob,phase:'returning',remaining:30},offers:[{...offers[0],id:'c',dispatchAllowed:true,driverReward:45}]};ui.render(state);
 assert(text(mount).includes('Rückfahrt zur Firma · noch 0:30 min'));assert(find(mount,'Fahrer losschicken').disabled);assert(find(mount,'Selbst fahren').disabled);
 assert.equal(descendants(mount).find(n=>n.tag==='progress').value,70);
 state={...state,active:null,driverJob:null,offers:[{...offers[0],dispatchAllowed:false,dispatchReason:'Fahrer freischalten',driverReward:45}]};ui.render(state);
 assert(find(mount,'Fahrer losschicken').disabled);assert(!find(mount,'Selbst fahren').disabled);assert(text(mount).includes('Fahrer freischalten'));
 console.log('PASS: independent manual/driver choices, lock and concurrent job display, net reward, real phase/countdown');
}
{
 const mount=new Element('div');
 const extended=[{id:'residential',name:'Wohngebiet',x:400,z:-65,roadZ:7.5},{id:'farm',name:'Landwirtschaftshof',x:1060,z:265,roadZ:200},{id:'tradepark',name:'Gewerbepark',x:1230,z:145,roadZ:200}];
 renderCustomerMap(mount,extended,'tradepark');
 const nodes=descendants(mount),roads=nodes.filter(n=>n.className==='customer-road'),markers=nodes.filter(n=>n.className==='customer-zone');
 assert.equal(roads.length,2);assert.equal(markers.length,3);assert(markers[2].dataset.active==='true');
 assert.notEqual(roads[0].style.top,roads[1].style.top);assert(nodes.filter(n=>n.className==='customer-spur').length>=5);assert(text(mount).includes('Gewerbepark'));
 console.log('PASS new ring map displays both roads, distinct southern destinations and active approximate region');
}
{
 const mount=new Element('div');
 const sites=[{id:'farm',name:'Landwirtschaftshof',x:1060,z:265,roadZ:200}];
 let selected;const ui=new CustomerJobUI(mount,{accept:()=>true,reject:()=>true,buy:()=>true,framework:id=>{selected=id;return true;}});
 const base={offers:[{...offers[0],site:'farm',frameworkMatch:true}],active:null,business:[],sites,manualCompleted:0,autoCompleted:0,frameworkRevenue:0,frameworks:[{id:'south',name:'Südring',bonus:90,state:'available',goals:[{site:'farm',material:'bio',amount:16,done:0}]}]};
 ui.render(base);assert(text(mount).includes('Passt zum aktiven Großauftrag'));find(mount,'Großaufträge').click();assert(text(mount).includes('0 / 16 Einheiten'));find(mount,'Großauftrag annehmen').click();assert.equal(selected,'south');
 ui.render({...base,frameworks:[{...base.frameworks[0],state:'active',goals:[{...base.frameworks[0].goals[0],done:8}]}]});assert(text(mount).includes('8 / 16'));find(mount,'Vertrag pausieren').click();assert.equal(selected,null);
 ui.render({...base,frameworkRevenue:90,frameworks:[{...base.frameworks[0],state:'complete',goals:[{...base.frameworks[0].goals[0],done:16}]}]});assert(text(mount).includes('Erhaltene Rahmenprämien: $90'));assert(!find(mount,'Großauftrag annehmen'));
 console.log('PASS dedicated framework tab, goal progress, active offer badge, pause and completed reward UI');
}
{
 const mount=new Element('div');let chosen,removed;
 const ui=new CustomerJobUI(mount,{accept:()=>true,reject:()=>true,buy:()=>true,queue:id=>{chosen=id;return true;},cancelQueued:id=>{removed=id;return true;},dispatch:()=>true});
 const one={...offers[0],queueAllowed:true,driverReward:45},two={...offers[1],queueAllowed:false,driverReward:129};
 ui.render({offers:[one,two],active:null,business:[],manualCompleted:0,autoCompleted:0,driverQueue:[{...one,id:'pending'}],driverQueueLimit:3,driverQueueStatus:'Fahrer wartet auf freie Abfahrt am Depot.'});
 assert(text(mount).includes('1 / 3 vorgemerkt'));assert(text(mount).includes('wartet auf freie Abfahrt'));
 const controls=descendants(mount).filter(n=>n.tag==='button'&&n.textContent==='Für Fahrer vormerken');assert.equal(controls.length,2);assert(!controls[0].disabled&&controls[1].disabled);
 controls[0].click();assert.equal(chosen,one.id);find(mount,'Vormerkung entfernen').click();assert.equal(removed,'pending');
 console.log('PASS disposition status, ordered pending list, reserve/cancel buttons and disabled full queue');
}
