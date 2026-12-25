const assert=require('node:assert/strict');
const fs=require('node:fs');
const esbuild=require('esbuild');
const vm=require('node:vm');
const {performance}=require('node:perf_hooks');
const {createHash}=require('node:crypto');
const code=fs.readFileSync('src/game.ts','utf8');
const source=(process.argv[2]==='--campaign'?code.replace('const sightX=reveal.active','return;const sightX=reveal.active'):code)+`
globalThis.inspect = {vacuumDebug:()=>({vacuum,active:vacuumActive,tank:tankCount(vacuum),equipped:vacuumEquipped(),bagModel:suctionArt.root}),customerDecor:CUSTOMER_DECOR,plantWarehouse:warehouse,parkPlasticState:parkPlastic,intakeAimed,inHandRange,inHall,orderShipment,parkServiceProps:PARK_WORKSHOP_PROPS,parkRearProps:PARK_REAR_PROPS,parkLeftProps:PARK_LEFT_PROPS,roofSignArt:{plans:PARK_ROOF_SIGNS,bodies:PARK_ROOF_SIGN_BODIES},rackArt:{racks:PARK_STOCK_RACKS,motion:parkStockMotion},labArt:{bench:PARK_RESEARCH_BENCH,pump:PARK_FUEL_PUMP,motion:parkResearchMotion},yardCorners,floorDecor,looseContacts,ROAD_DISPATCH,cSite,STEEL_BAY,industrialJobs,industrySupply,miniPanel,carPanel,bulkOrder,seedIndustry,orderIndustrialMix,steelCount,productionLayout,depotMachine,depotDock,bulkSite,vanSpace,vehicleClearOfHelper,driveUnload,transportTarget,PARK_PLOTS,PARK_OFFICE,PARK_TERMINALS,PARK_BUILDINGS,PARK_MACHINES,dispatchAimed,parkTest:{empire,roadFleet,roadSpace,roadStrict,serviceZ,parkedFleet,PARK_VEHICLE_PAD,PARK_FLEET_PANEL,roadSelect},openPlan,performancePanel,qa,qaSession:()=>qaSession,atmosphere,hemisphere,sun,pressDelay:()=>autoWait,dayClock:()=>dayClock,setDayClock:t=>{dayClock=t;},stationOptions,terminals,takeInHand,benchRecipe,meshTriangles,touchesTriangles,cannonBoxes,penetration,worldBounds,P, acceptJob,handleCarPress,useResidue,restoreResidue,restoreDepotMetal,carBay:CAR_BAY,carState:()=>[carTime,!!carLoad],phys,obstacles,storageFootprints,compactStorageFootprints,roofFeedArt,roofAutoArt,intakeRow,intakeTarget,roofAutoTarget,cartonAutoArt,collectorArt,yardInside,showJobBoard,orderYard,works,offerings,upgradeRequirements,lineWait,supplyLine,switchLine,beginPress,launchPaper,setTool,T,BulkPile,controls,gripAimed,press,piston,shaft,pressBed,moveJaw,pullLever,animateHandles,clearSurfaces,lines,padStock,pos, camera, renderer, scene, keys, joy, items, save, bulkPile, robots, persist, collector, helper, builtBelts, beltBuffers, runBuiltBelts, storeBuffered, toggleBuiltBelts, planMarkers, mini, remainingFloor, rats, gate, depotGate, industryGate, crane, bulkLoader, bulkReceiver, fiberLine, plasticLine, reveal, depotPress, routeTo, groundTablet, carriedTablet, productionAward, mix:sound,stepSurface,footSound,  fleetDebug:()=>({owner:dockOwner?.id,leaving:dockLeaving,stuck:ownerStuck}),liveStock,depotPanel,depotControl,utilityAimed,vehicleCameras,walkCameras,walkAvatar,walkCameraClear,vehicleView,cameraClear,viewmodel,look,yardBay,pressBay,depotJaw,carRam,emit,craneCam,showHopper,fitObstacles,pressBack,METAL_OUTLET_Z,loadSorter,loadUtility,gloves,gloveFingers,armSleeves,handActions,hud,aimHand,handFocus,handMode,aimTerminal,toolInventory,selectToolSlot,trapFloor,trapAimed,tracked:()=>trackedAchievement,tabletEquipped:()=>tabletHeld,
  pileProfile:(webgl)=>{
   const testScene=new T.Scene(), pile=new BulkPile(testScene,types.slice(0,6),webgl);
   pile.addMixed(4000);const before=pile.encoded;
   const view=new T.Vector3(-20,2.6,6);
   pile.sync(view);
   const top=pile.pieces.reduce((a,b)=>a.y+a.ry>b.y+b.ry?a:b);
   const hit=pile.aimAt(new T.Ray(new T.Vector3(top.x,top.y+1.2,top.z),new T.Vector3(0,-1,0)),2);
   const matrices=pile.bodies.map(b=>b.instanceMatrix.version);
   pile.sync(view.set(0,2.6,6));
   if(pile.bodies.some((b,i)=>b.instanceMatrix.version!==matrices[i]))throw Error('camera changed pile');
   return [webgl?pile.bodies.reduce((n,b)=>n+b.count,0):pile.fallback.filter(m=>m.visible).length,!!hit,pile.encoded===before,pile.total];
  },
  state:()=>({chutePending,held,mag,load,volume,cycle,now,tool,active,running}), prefs, intake,cart,sorter,pets,yardArrival,sprint,utility,receiveInCart, shipCart,spawn,paperLine,depositPaper,deposit,
  aim:(direction,newPitch)=>{yaw=direction;pitch=newPitch;},
  tap:(code)=>{interact();},
  buy:renderShop, openShop, openAchievements, paused, cameraYaw:()=>yaw, aimFirstTerminal:()=>{const t=terminals[0],dir=V(0,0,1).applyQuaternion(t.face.getWorldQuaternion(new T.Quaternion()));pos.copy(t.center).addScaledVector(dir,1.55);pos.y=0;camera.position.copy(pos).add(V(0,1.66,0));camera.lookAt(t.center);camera.updateMatrixWorld();return aimTerminal()===t;}
};`;
const bundle=esbuild.buildSync({stdin:{contents:source,resolveDir:process.cwd()+'/src',loader:'ts'},bundle:true,write:false,platform:'browser'}).outputFiles[0].text;
const mock=new Proxy({}, {get(){return ()=>{};},set(){return true;}});
function el(tag){
 const handlers=new Map();
 const e={tag,style:{},dataset:{},hidden:false,open:false,className:'',children:[],
 append(...x){this.children.push(...x);this.firstElementChild=this.children[0]},replaceChildren(...x){this.children=[...x];this.firstElementChild=this.children[0]},
 getContext:k=>k==='2d'?mock:null,
 addEventListener(type,fn){if(!handlers.has(type))handlers.set(type,[]);handlers.get(type).push(fn)},
 fire(type,extra={}){for(const fn of handlers.get(type)||[])fn({preventDefault(){},stopPropagation(){},...extra});this['on'+type]?.({preventDefault(){},...extra});},
 setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false;this.fire('close')},
 focus(){this.fire('focus')},
 querySelectorAll(sel){const out=[];function visit(node){for(const child of node.children||[]){if(sel.startsWith('.')?child.className?.split(' ').includes(sel.slice(1)):child.tag===sel)out.push(child);visit(child);}}visit(this);return out;},
 querySelector(sel){return this.querySelectorAll(sel)[0]??null;}};
 // Minimal DOM parsing solely for the actual manufacturing buttons in
 // the frame timing harness; the game itself still builds its regular UI.
 if(['--frame-time','--empire-campus'].includes(process.argv[2])&&tag==='article'){
  Object.defineProperty(e,'innerHTML',{set(value){
   if(!value.includes('class="make"'))return;
   this.children=[];for(const k of ['recipe','make','sell','repeat']){const c=el(k==='recipe'?'div':'button');c.className=k;this.append(c);}this.append(el('i'));
  }});
 }
 e.classList={add(v){if(!e.className.split(' ').includes(v))e.className+=' '+v;},toggle(v,enabled){e.className=e.className.split(' ').filter(c=>c&&c!==v).concat(enabled?[v]:[]).join(' ');}};
 return e;
}
// Bootstrap gives the static loading screen a chance to paint, and shows a
// recovery link if the browser cannot load the main bundle.
{
 const queue=[], nodes=new Map(), handlers=new Map();let attached;
 const node=id=>{if(!nodes.has(id))nodes.set(id,el(id));return nodes.get(id);};
 const bootScript={addEventListener:(key,fn)=>handlers.set(key,fn)};
 vm.runInNewContext(fs.readFileSync('dist/boot.js','utf8'),{
  document:{getElementById:node,createElement:()=>bootScript,head:{append:script=>{attached=script;}}},
  window:{addEventListener(){}},requestAnimationFrame:fn=>queue.push(fn)
 });
 queue.shift()();assert(!attached);queue.shift()();assert.equal(attached.src,'./game.js?v='+createHash('sha256').update(fs.readFileSync('dist/game.js')).digest('hex').slice(0,16));
 node('startupRetry').hidden=true;handlers.get('error')();
 assert(!node('startupRetry').hidden);assert(node('startupProgress').hidden);
}
const els=new Map(), events=new Map(), callbacks=[], writes=new Map(), audioPlays=[];
const get=id=>{if(!els.has(id)){const e=el(id);e.append(el('i'));els.set(id,e);}return els.get(id)};
const node=()=>({connect(){},disconnect(){},gain:{value:1,setTargetAtTime(v){if(['--audio-lifecycle','--outdoor-audio','--detail-audio','--robot-audio'].includes(process.argv[2]))this.value=v;}},pan:{},threshold:{},ratio:{},attack:{},release:{},playbackRate:{setTargetAtTime(){}},start(){audioPlays.push(this.buffer.name);if(!['--audio-lifecycle','--outdoor-audio','--detail-audio'].includes(process.argv[2]))this.onended?.();},stop(){this.onended?.();}});
class AudioContext {
 state='running';destination=node();currentTime=0;
 createGain(){return node();}createDynamicsCompressor(){return node();}createBufferSource(){return node();}createStereoPanner(){return node();}
 async resume(){this.state='running';} async decodeAudioData(b){return {name:b.name}}
}
let releaseAudio,releaseLateSound;
const audioGate=new Promise(resolve=>{releaseAudio=resolve;});
const lateSoundGate=new Promise(resolve=>{releaseLateSound=resolve;});
// The legacy top-level frame harness must use the same virtual clock for input events and rAF as the isolated boot fixtures.
let stamp=performance.now()+2;
const context={atob,AbortController,setTimeout,clearTimeout,performance:{now:()=>stamp},console,Math:Object.create(Math),URLSearchParams,AudioContext,innerWidth:375,innerHeight:800,devicePixelRatio:1,location:{search:'?touch=1'},
 matchMedia:()=>({matches:true}), addEventListener:(key,cb)=>events.set(key,cb),
 document:{getElementById:get,createElement:el,body:el('body'),addEventListener(){},querySelectorAll:()=>[],exitPointerLock(){}},
 localStorage:{getItem:()=>null,setItem:(k,v)=>writes.set(k,v)},
 requestAnimationFrame:fn=>callbacks.push(fn),
 fetch:async name=>({ok:true,arrayBuffer:async()=>{await audioGate;if(name.endsWith("/press_auto.wav"))await lateSoundGate;return {name};}})};
vm.runInNewContext(bundle,context);
const g=context.inspect;
function frames(n){for(let i=0;i<n;i++){stamp+=1000/60;const f=callbacks.shift();assert(f);f(stamp);}}
function point(x,y,z) {
 const deltaX=x-g.pos.x,deltaZ=z-g.pos.z,deltaY=y-1.66;
 g.aim(Math.atan2(-deltaX,-deltaZ),Math.atan2(deltaY, Math.hypot(deltaX,deltaZ)));
 frames(2);
}
function key(code){events.get('keydown')({code,repeat:false,preventDefault(){}});events.get('keyup')({code});}
(async()=>{
 const campaign=process.argv[2]==='--campaign';
 const boot=async (storage, random=Math.random, search=context.location.search,desktop=false)=>{
  if(!process.argv[2]||process.argv[2]==='--campaign'){
   // The historical full-campaign script drives fixed v101 waypoints.
   // Explicitly exercise the supported legacy-placement fallback; the
   // new production-layout regression exercises default migrated sites.
   const key=search.includes('playtest=1')?'recyclinghalle-playtest-01':'recyclinghalle-01';
   const raw=storage.get(key);if(raw){const save=JSON.parse(raw);if(!save.productionLayout){save.productionLayout={depot:false,bulk:false,industry:false};if(!save.rampLayout)save.rampLayout=Array(9).fill(false);storage.set(key,JSON.stringify(save));}}
  }
  const dom=new Map(), queue=[], inputEvents=new Map();
  const byId=id=>{if(!dom.has(id)){const e=el(id);e.append(el('i'));if(['--frame-time','--empire-campus'].includes(process.argv[2])&&id==='reserve')e.append(el('button'),el('button'),el('button'));dom.set(id,e);}return dom.get(id);};
  // A fresh page needs a fresh body: QA/FPS/audio append elements with VM
  // callbacks. The top-level mock body must not retain finished worlds.
  const sandbox={...context,addEventListener:(key,cb)=>inputEvents.set(key,cb),location:{search,pathname:'/'},Math:Object.assign(Object.create(Math),{random}),document:{...context.document,body:el('body'),getElementById:byId,...(process.argv[2]==='--v100-tools'?{createElementNS:(ns,tag)=>el(tag)}:{})},requestAnimationFrame:fn=>queue.push(fn),
   localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}};
  const mediaElements=[];
  if(process.argv[2]==='--soundtrack-settings'){
   sandbox.document.createElement=tag=>{
    if(tag!=='audio')return el(tag);
    const media=Object.assign(el(tag),{paused:true,ended:false,currentTime:0,plays:0,loads:0,
      play(){this.paused=false;this.plays++;return Promise.resolve();},
      pause(){this.paused=true;},load(){this.ended=false;this.currentTime=0;this.loads++;}});
    mediaElements.push(media);return media;
   };
  }
  const lockCalls=[],docEvents=new Map(),pendingEvents=[];
  if(desktop){
   sandbox.matchMedia=()=>({matches:false});sandbox.innerWidth=1280;sandbox.innerHeight=720;
   sandbox.document.addEventListener=(name,fn)=>docEvents.set(name,fn);
   sandbox.document.exitPointerLock=()=>{if(sandbox.document.pointerLockElement){sandbox.document.pointerLockElement=null;pendingEvents.push('pointerlockchange');}};
   byId('view').requestPointerLock=()=>{lockCalls.push(Array.from(dom.entries()).filter(([id,e])=>e.open).map(([id])=>id));sandbox.document.pointerLockElement=byId('view');pendingEvents.push('pointerlockchange');return Promise.resolve();};
  }
  const flushLock=()=>{while(pendingEvents.length){docEvents.get(pendingEvents.shift())?.();}};
  let time=performance.now()+2,eventTime=time;
  // rAF and input-event performance.now share the deterministic fixture clock.
  sandbox.performance={now:()=>eventTime};
  vm.runInNewContext(bundle,sandbox);
  const tick=(n,ms=1000/(campaign?30:60))=>{for(let i=0;i<n;i++){time+=ms;eventTime=time;assert(queue.length);queue.shift()(time);}};
  tick(2);await byId('start').onclick();
  const face=(x,y,z)=>{const game=sandbox.inspect;game.aim(Math.atan2(game.pos.x-x,game.pos.z-z),Math.atan2(y-1.66,Math.hypot(x-game.pos.x,z-game.pos.z)));tick(2);};
  return {runtime:sandbox.inspect,mediaElements,byId,tick,advanceEvent:ms=>{eventTime+=ms;},face,lockCalls,flushLock,document:sandbox.document,dispatchDoc:(event)=>docEvents.get(event)?.(),dispatchWindow:(event)=>inputEvents.get(event)?.(),mouse:(dx)=>inputEvents.get('mousemove')({movementX:dx,movementY:0}),key:(code)=>{inputEvents.get('keydown')({code,repeat:false,preventDefault(){}});inputEvents.get('keyup')({code});}};
 };
 if(process.argv[2]==='--vm-dom-isolation'){
  releaseAudio();releaseLateSound();
  const a=await boot(new Map(),()=>.43,'?playtest=1'),b=await boot(new Map(),()=>.43,'?playtest=1');
  assert.notEqual(a.document.body,b.document.body);
  assert.notEqual(a.document.body,context.document.body);
  assert(a.document.body.children.includes(a.runtime.qa.launchButton));
  assert(b.document.body.children.includes(b.runtime.qa.launchButton));
  assert(!a.document.body.children.includes(b.runtime.qa.launchButton));
  assert(!b.document.body.children.includes(a.runtime.qa.launchButton));
  console.log('PASS: independent VM documents retain only their own QA/FPS callbacks');return;
 }
 if(process.argv[2]==='--roofline-sign-bodies'){
  releaseAudio();releaseLateSound();const {runtime:g}=await boot(new Map(),()=>.43,'?playtest=1',true);const {plans,bodies}=g.roofSignArt;assert(plans.length>=19&&bodies.length===plans.length*3);
  for(const p of plans){const o=g.scene.getObjectByName('Dachkantenbeschriftung · '+p.label);assert(o);const b=new g.T.Box3().setFromObject(o,true);assert(Math.abs(b.min.y-p.bottom)<.002&&b.max.y<=p.bottom+p.h+.002);const center=g.P.Vec3?new g.P.Vec3(p.x,p.bottom+p.h+.3,p.z):null,ray=new g.P.RaycastResult();assert(g.phys.raycastClosest(center,new g.P.Vec3(p.x,p.bottom-.05,p.z),{},ray));assert(Math.abs(ray.hitPointWorld.y-(p.bottom+1.815))<.005,'actual raised sign collider top');}
  const n=await boot(new Map(),()=>.43,'',true),p=plans[0];assert(n.runtime.obstacles.allowsAtHeight(p.x,p.z,.12,p.bottom+.3,p.bottom+.8,.05),'locked district must not gain raised sign collider');console.log('PASS '+plans.length+' mounted roof identifiers and actual raised collider raycasts; normal locked park unaffected');return;
 }
 if(process.argv[2]==='--yard-floor-tags'){
  releaseAudio();releaseLateSound();const {runtime:g}=await boot(new Map(),()=>.43,'?playtest=1',true);const names=['C · Metall / Kfz','C · Papier / Kunststoff','C · Sperrgutversand','C · Leitstand / Sortierspiel','B · Metallproduktion','B · Sperrgutverladung'];for(const name of names){const o=g.scene.getObjectByName(name);assert(o&&o.isMesh&&o.userData.floorPaint,name+' must be painted before real machine geometry');assert(o.position.y<.02&&o.scale.y<.01);}let hubs=0;g.scene.traverse(o=>{if(o.isMesh&&/ · (Ladehof|Materialfläche|Zufahrt)$/.test(o.name)&&o.scale.y<.01){assert(o.userData.floorPaint,o.name);hubs++;}});assert(hubs>=6);console.log('PASS actual six production ground zones and '+hubs+' freight surfaces use physical flat-paint render layer');return;
 }
 if(process.argv[2]==='--stockroom-rack-art'){
  releaseAudio();releaseLateSound();const {runtime:g}=await boot(new Map(),()=>.43,'?playtest=1',true),racks=g.rackArt.racks;assert.equal(racks.length,7);
  for(const r of racks){const group=g.scene.getObjectByName('Lagerregal · Sicherheitsrahmen '+r.good);assert(group&&group.children.length===16);const b=new g.T.Box3().setFromObject(group,true);assert(b.min.x>=r.x-r.w/2-.002&&b.max.x<=r.x+r.w/2+.002&&b.min.z>=r.z-r.d/2-.002&&b.max.z<=r.z+r.d/2+.002&&b.max.y<=r.h+.002);const stock=group.parent.children.filter(o=>o.isGroup&&o!==group);assert.equal(stock.length,6);for(const n of [0,3,6]){const v=Array(7).fill(0);v[r.good]=n*2;g.rackArt.motion(v);assert.equal(stock.filter(o=>o.visible).length,n);for(const item of stock.filter(o=>o.visible)){const bb=new g.T.Box3().setFromObject(item,true);for(const f of group.children){const fb=new g.T.Box3().setFromObject(f,true);assert(!fb.intersectsBox(bb),'fixed rack frame intersects real stock '+r.good+' '+f.name);}}}}
  console.log('PASS seven racks, zero/half/full actual stock unchanged, all fixed hardware inside existing frame and clear of goods');return;
 }
 if(process.argv[2]==='--lab-fuel-art'){
  releaseAudio();releaseLateSound();const {runtime:g}=await boot(new Map(),()=>.43,'?playtest=1',true);const bench=g.labArt.bench,pump=g.labArt.pump,lab=g.scene.getObjectByName('Forschung · Probenprüfstand'),details=g.scene.getObjectByName('Forschung · individuelle Testmodule'),service=g.scene.getObjectByName('Zapfsäule · Wartungsseite'),hose=g.scene.getObjectByName('Zapfsäule · wirklicher Schlauch');assert(lab&&details&&details.children.length>=18&&service&&hose&&hose.userData.lowPolySilhouette&&hose.userData.fallbackMaterial===hose.material,JSON.stringify({lab:!!lab,details:details?.children.length,service:!!service,hose:!!hose,low:hose?.userData.lowPolySilhouette,fallback:hose?.userData.fallbackMaterial===hose?.material}));for(const name of ['Probenaufbereitung · Probenschale','Fertigung · Montageplatte','Energie · Prüfmodul'])assert(details.getObjectByName(name));
  for(const [group,f] of [[details,bench],[service,pump],[hose,pump]]){const b=new g.T.Box3().setFromObject(group,true);assert(b.min.x>=f.x-f.w/2-.002&&b.max.x<=f.x+f.w/2+.002&&b.min.z>=f.z-f.d/2-.002&&b.max.z<=f.z+f.d/2+.002&&b.max.y<=f.h+.002,'mounted model extends beyond fixed collision footprint');}
  const before=details.children.map(o=>o.position.toArray());g.labArt.motion(1,2,.45);assert.deepEqual(details.children.map(o=>o.position.toArray()),before,'fixed lab modules must not move when research advances');g.labArt.motion(7,-1,0);console.log('PASS actual lab hardware within fixed bench, folded hose geometry in fallback and exact fuel envelope, research poses remain independent');return;
 }
 if(process.argv[2]==='--park-rear-props'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),g=run.runtime,props=g.parkRearProps;assert.equal(props.length,20);
  for(const p of props){assert(!g.obstacles.allowsAtHeight(p.x,p.z,.245,0,1.78,.18));assert(g.obstacles.allowsAtHeight(p.x,p.z+1.2,.245,0,1.78,.18));const hit=new g.P.RaycastResult();assert(g.phys.raycastClosest(new g.P.Vec3(p.x,p.h+.2,p.z),new g.P.Vec3(p.x,0,p.z),{},hit));assert(Math.abs(hit.hitPointWorld.y-p.h)<.002);assert.equal(g.phys.bodies.filter(b=>b.type===g.P.Body.STATIC&&Math.hypot(b.position.x-p.x,b.position.z-p.z)<.001&&Math.abs(b.position.y-p.h/2)<.001).length,1);}
  const normal=(await boot(new Map(),()=>.43,'',true)).runtime;for(const p of props)assert(normal.obstacles.allowsAtHeight(p.x,p.z,.245,0,1.78,.18));
  const p=props[0];g.persist();const key=[...store.keys()].find(k=>k.includes('recyclinghalle')&&JSON.parse(store.get(k)).shift);const sv=JSON.parse(store.get(key));sv.shift.player=[p.x,p.z,.5];sv.shift.items.push(['loose',5,p.x,.52,p.z]);store.set(key,JSON.stringify(sv));const v=(await boot(store,()=>.43,'?playtest=1',true)).runtime;
  assert(v.obstacles.allowsAtHeight(v.pos.x,v.pos.z,.245,0,1.78,.18));assert(Math.hypot(v.pos.x-p.x,v.pos.z-p.z)<3);
  const moved=v.items.find(s=>s.kind===5&&!s.gone&&s.mode==='loose'&&Math.hypot(s.body.position.x-p.x,s.body.position.z-p.z)<4);assert(moved);moved.body.updateAABB();const aa=moved.body.aabb;assert(aa.upperBound.x<=p.x-p.w/2||aa.lowerBound.x>=p.x+p.w/2||aa.upperBound.z<=p.z-p.d/2||aa.lowerBound.z>=p.z+p.d/2);
  console.log('PASS actual new 20 rear service fixtures with individual bodies, free player approaches, locked area absent, and old overlapping save preserved locally');return;
 }
 if(process.argv[2]==='--park-left-props'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),g=run.runtime,props=g.parkLeftProps;assert.equal(props.length,6);
  for(const p of props){assert(!g.obstacles.allowsAtHeight(p.x,p.z,.245,0,1.78,.18));assert(g.obstacles.allowsAtHeight(p.x,p.z+p.d/2+.65,.245,0,1.78,.18));const hit=new g.P.RaycastResult();assert(g.phys.raycastClosest(new g.P.Vec3(p.x,p.h+.2,p.z),new g.P.Vec3(p.x,0,p.z),{},hit));assert(Math.abs(hit.hitPointWorld.y-p.h)<.002);assert.equal(g.phys.bodies.filter(b=>b.type===g.P.Body.STATIC&&Math.hypot(b.position.x-p.x,b.position.z-p.z)<.001&&Math.abs(b.position.y-p.h/2)<.001).length,1);}
  const normal=(await boot(new Map(),()=>.43,'',true)).runtime;for(const p of props)assert(normal.obstacles.allowsAtHeight(p.x,p.z,.245,0,1.78,.18));
  const p=props[0];g.persist();const key=[...store.keys()].find(k=>k.includes('recyclinghalle')&&JSON.parse(store.get(k)).shift);const sv=JSON.parse(store.get(key));sv.shift.player=[p.x,p.z,.5];sv.shift.items.push(['loose',5,p.x,.52,p.z]);sv.roadFleet={type:'van',x:p.x,z:p.z,yaw:0,cargo:null};store.set(key,JSON.stringify(sv));const v=(await boot(store,()=>.43,'?playtest=1',true)).runtime;
  assert(v.obstacles.allowsAtHeight(v.pos.x,v.pos.z,.245,0,1.78,.18));assert(Math.hypot(v.pos.x-p.x,v.pos.z-p.z)<3);const rf=v.parkTest.roadFleet,rp=rf.pose;assert.equal(rf.type,'van');assert(Math.hypot(rp.x-p.x,rp.z-p.z)<8.1);assert.equal(rp.yaw,0);assert(v.parkTest.roadStrict(rp.x,rp.z,rf.spec.width,rf.spec.depth,rp.yaw,rp));
  const moved=v.items.find(s=>s.kind===5&&!s.gone&&s.mode==='loose'&&Math.hypot(s.body.position.x-p.x,s.body.position.z-p.z)<4);assert(moved);moved.body.updateAABB();const aa=moved.body.aabb;assert(aa.upperBound.x<=p.x-p.w/2||aa.lowerBound.x>=p.x+p.w/2||aa.upperBound.z<=p.z-p.d/2||aa.lowerBound.z>=p.z+p.d/2);
  // A valid loaded customer contract must remain carried by the same
  // vehicle, not reissued or paid during local parking recovery.
  const e=v.parkTest.empire,offer=e.offers.find(o=>o.vehicle==='van');assert(offer);assert(e.accept(offer.id,offer.vehicle));assert(e.loadAtSite(offer.site,offer.vehicle));
  const cargo={jobId:offer.id,vehicle:'van',kind:offer.material==='tires'?'tires':offer.material==='bio'?'organics':'boxes'};
  const other=props[1];assert(rf.restore({type:'van',x:other.x,z:other.z,yaw:0,cargo},()=>true));const cash=v.save.cash;v.persist();
  const loaded=(await boot(store,()=>.43,'?playtest=1',true)).runtime,lr=loaded.parkTest.roadFleet;assert.equal(loaded.save.cash,cash);assert.deepEqual(JSON.parse(JSON.stringify(lr.cargo)),cargo);assert.equal(loaded.parkTest.empire.active.phase,'loaded');assert.equal(loaded.parkTest.empire.active.id,offer.id);assert(Math.hypot(lr.pose.x-other.x,lr.pose.z-other.z)<8.1);
  console.log('PASS actual six left service fixtures with individual bodies, free player approaches, locked area absent, and old overlapping player, loose scrap and road vehicle save preserved locally');return;
 }
 if(process.argv[2]==='--park-service-colliders'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),g=run.runtime,props=g.parkServiceProps;assert.equal(props.length,42);
  const absent=props.filter(p=>g.obstacles.allowsAtHeight(p.x,p.z,.245,0,1.78,.18));
  assert.equal(absent.length,0,'visible park service props lacking walking collision: '+absent.length);
  for(const p of props){
   const model=g.scene.getObjectByName('Wartungsbereich · '+p.kind+' '+p.plot);assert(model);const box=new g.T.Box3().setFromObject(model,true);assert(box.min.x>=p.x-p.w/2-.001&&box.max.x<=p.x+p.w/2+.001&&box.min.z>=p.z-p.d/2-.001&&box.max.z<=p.z+p.d/2+.001&&box.max.y<=p.h+.001);
   const hit=new g.P.RaycastResult();assert(g.phys.raycastClosest(new g.P.Vec3(p.x,p.h+.2,p.z),new g.P.Vec3(p.x,0,p.z),{},hit));assert(Math.abs(hit.hitPointWorld.y-p.h)<.002,'missing matching physics at '+p.kind+' '+p.plot);
   assert.equal(g.phys.bodies.filter(b=>b.type===g.P.Body.STATIC&&Math.hypot(b.position.x-p.x,b.position.z-p.z)<.001&&Math.abs(b.position.y-p.h/2)<.001&&b.shapes.some(s=>s.halfExtents&&Math.abs(s.halfExtents.x-p.w/2)<.001&&Math.abs(s.halfExtents.z-p.d/2)<.001)).length,1);
   for(const side of [-1,1])assert(g.obstacles.allowsAtHeight(p.x,p.z+side*(p.d/2+.45),.245,0,1.78,.18),'side-strip approach blocked');
  }
  const sample=props.find(p=>p.kind==='cabinet');g.pos.set(sample.x,0,sample.z+sample.d/2+1.1);const drop=g.spawn(5,sample.x,sample.z,sample.h+.85);run.tick(100);drop.body.updateAABB();assert(!drop.gone&&drop.body.aabb.lowerBound.y>=sample.h-.035&&drop.body.aabb.lowerBound.y<sample.h+.10,'actual loose scrap did not rest on the cabinet '+drop.body.aabb.lowerBound.y);
  const normal=(await boot(new Map(),()=>.43,'',true)).runtime;for(const p of props)assert(normal.obstacles.allowsAtHeight(p.x,p.z,.245,0,1.78,.18),'locked park gained a collision');
  const p=props.find(p=>p.kind==='cabinet');g.persist();const key=[...store.keys()].find(k=>k.includes('recyclinghalle')&&JSON.parse(store.get(k)).shift);const sv=JSON.parse(store.get(key));sv.shift.player=[p.x,p.z,.5];sv.shift.tablet=[p.x,p.z+0.1,.2];sv.shift.items.push(['loose',0,p.x,.52,p.z]);store.set(key,JSON.stringify(sv));const re=await boot(store,()=>.43,'?playtest=1',true),v=re.runtime;
  assert(v.obstacles.allowsAtHeight(v.pos.x,v.pos.z,.245,0,1.78,.18),'old player inside cabinet');assert(Math.hypot(v.pos.x-p.x,v.pos.z-p.z)<3,'legacy player unnecessarily teleported away '+JSON.stringify({p,pos:v.pos.toArray(),key,industry:v.save.industry}));
  if(v.save.tablet){assert(v.obstacles.allows(v.groundTablet.position.x,v.groundTablet.position.z,.12));assert(Math.hypot(v.groundTablet.position.x-p.x,v.groundTablet.position.z-p.z)<3);}
  const moved=v.items.find(s=>s.kind===0&&!s.gone&&s.mode==='loose'&&Math.hypot(s.body.position.x-p.x,s.body.position.z-p.z)<4);assert(moved,'saved material lost');moved.body.updateAABB();const aa=moved.body.aabb;assert(aa.upperBound.x<=p.x-p.w/2||aa.lowerBound.x>=p.x+p.w/2||aa.upperBound.z<=p.z-p.d/2||aa.lowerBound.z>=p.z+p.d/2,'saved item intersects physical cabinet');
  console.log('PASS all 42 visible park service fixtures have one physical body each, clear side paths, locked area absent and legacy save material/player/tablet retained');return;
 }
 if(process.argv[2]==='--yard-service-corners'){
  releaseAudio();releaseLateSound();const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),g=run.runtime;
  assert.equal(g.yardCorners.length,6);const normal=await boot(new Map(),()=>.43,'',true);for(const p of normal.runtime.yardCorners){assert(normal.runtime.obstacles.allows(p.x,p.z,.2),'locked yard must not gain a collider');const model=normal.runtime.scene.getObjectByName('Hofausstattung · '+p.kind);let visible=true;for(let n=model;n;n=n.parent)if(!n.visible)visible=false;assert(!visible,'locked yard decoration visible');}
  for(const p of g.yardCorners){const model=g.scene.getObjectByName('Hofausstattung · '+p.kind),b=new g.T.Box3().setFromObject(model,true);assert(Math.abs(b.min.y)<.002);assert(Math.abs(b.max.y-p.h)<.002);assert(Math.abs(b.max.x-b.min.x-p.w)<.002&&Math.abs(b.max.z-b.min.z-p.d)<.002);assert(!g.obstacles.allows(p.x,p.z,.22),'new equipment missing physical collider');const ray=new g.P.RaycastResult();assert(g.phys.raycastClosest(new g.P.Vec3(p.x,p.h+.3,p.z),new g.P.Vec3(p.x,0,p.z),{},ray));assert(Math.abs(ray.hitPointWorld.y-p.h)<.002);const road=p.sector.lot.z+p.sector.lot.d*.09;for(const offset of [-4,0,4])assert(g.obstacles.allowsAtHeight(p.x+offset,road,1.1,0,1.5,.15),'north ring-road obstruction');}
  const p=g.yardCorners[2];g.persist();const saveKey=[...store.keys()].find(k=>k.includes('recyclinghalle')&&JSON.parse(store.get(k)).shift);assert(saveKey);const sv=JSON.parse(store.get(saveKey));sv.shift.player=[p.x,p.z,0];sv.shift.items.push(['loose',0,p.x,.52,p.z]);store.set(saveKey,JSON.stringify(sv));const reload=await boot(store,()=>.43,'?playtest=1',true);const v=reload.runtime;assert(!v.yardCorners.some(f=>f.kind===p.kind));assert(v.items.some(o=>o.mode==='loose'&&Math.hypot(o.body.position.x-p.x,o.body.position.z-p.z)<1.0));console.log('PASS six real yard fixtures with exact grounded bodies, north ring-road clearance and existing save player/items kept');return;
 }
 if(process.argv[2]==='--residue-detail-art'){
  releaseAudio();releaseLateSound();const {runtime:g}=await boot(new Map(),()=>.43,'?playtest=1',true);for(const [line,kind] of [[g.fiberLine,'Papierlinie · Faserkassetten'],[g.plasticLine,'Kunststofflinie · Antriebskassetten']]){const group=line.root.getObjectByName(kind);assert(group&&group.children.length>12);for(const o of group.children){const bb=new g.T.Box3().setFromObject(o,true);const inv=line.root.matrixWorld.clone().invert();bb.applyMatrix4(inv);assert(bb.min.x>=-.975-.002&&bb.max.x<=.975+.002&&bb.min.z>=-.83-.002&&bb.max.z<=.83+.002&&bb.max.y<=1.95);assert(bb.max.z<-.55||bb.min.x>.87||bb.max.x<-.87,'auxiliary detail intersects loading bay');}}
  console.log('PASS both real material-specific legacy residue lines: fixed decorations inside footprint and outside working bed');return;
 }
 if(process.argv[2]==='--west-wall-services'){
  releaseAudio();releaseLateSound();for(const search of ['', '?playtest=1']){const {runtime:g}=await boot(new Map(),()=>.43,search,true);const root=g.scene.getObjectByName('Starthalle · Westwandversorgung');assert(root&&root.children.length===3);for(const o of root.children){const b=new g.T.Box3().setFromObject(o,true),c=b.getCenter(new g.T.Vector3());assert(b.min.y>2.10&&b.max.y<3.30);assert(Math.abs(b.min.x+33.34)<.002,'must be attached to west wall');for(const z of [-18,-8,3,14,22])assert(b.max.z<z-.30||b.min.z>z+.30,'fixture overlaps hall steel pillar');assert(g.obstacles.allowsAtHeight(c.x+.28,c.z,.245,0,1.78,.18));assert(!g.obstacles.allowsAtHeight(c.x,c.z,.1,b.min.y,b.max.y,0));const ray=new g.P.RaycastResult();assert(g.phys.raycastClosest(new g.P.Vec3(c.x,b.max.y+.25,c.z),new g.P.Vec3(c.x,b.min.y-.15,c.z),{},ray));assert(Math.abs(ray.hitPointWorld.y-b.max.y)<.20);}}
  console.log('PASS three grounded-to-wall industrial services, actual body raycasts, free standing-height west aisle in both modes');return;
 }
 if(process.argv[2]==='--heavy-machine-art'){
  releaseAudio();releaseLateSound();const {runtime:g}=await boot(new Map(),()=>.43,'?playtest=1',true);
  const magnets=g.crane.head.children.filter(o=>o.name.endsWith('/ crane-magnet'));assert.equal(magnets.length,1,'one visual magnet shell, no overlapping duplicates');
  for(const reach of [2,4,7.5])for(const slew of [-1,0,1]){g.crane.reach=reach;g.crane.slew=slew;g.crane.sync();g.scene.updateMatrixWorld(true);const b=new g.T.Box3().setFromObject(magnets[0],true);assert(Math.abs(b.min.y-g.crane.tip)<.002,'magnet contact face stays at exact lift tip');}
  for(const [name,center,w,d] of [['Lagerpresse · Wartungsaufbau',g.depotMachine,1.23,.84],['Kfz-Presse · Wartungsaufbau',g.carBay,1.40,1.32]]){const root=g.scene.getObjectByName(name);assert(root&&root.children.length>12,name);for(const o of root.children){const b=new g.T.Box3().setFromObject(o,true);assert(b.min.x>=center.x-w-.001&&b.max.x<=center.x+w+.001&&b.min.z>=center.z-d-.001&&b.max.z<=center.z+d+.001,name+' '+o.name+' '+JSON.stringify([b.min,b.max]));assert(b.min.y>=0);assert(name.startsWith('Lager')? b.min.z>=center.z+.80-.002 : b.max.z<=center.z-1.22+.003,'fixed details remain outside moving load path');}}
  console.log('PASS actual depot and car press service assemblies, fixed envelopes and one magnet with exact contact through nine poses');return;
 }
 if(process.argv[2]==='--hall-floor-decor'){
  releaseAudio();releaseLateSound();
  const storage=new Map(),run=await boot(storage,()=>.43,'',true),g=run.runtime;
  assert.equal(g.floorDecor.length,4);const root=g.scene.getObjectByName('Starthalle · Ecklager');assert(root&&root.children.length===4);
  for(const f of g.floorDecor){const model=root.children.find(o=>o.name==='Hallenecke · '+f.kind),bb=new g.T.Box3().setFromObject(model);assert(bb.min.x>=f.x-f.w/2-.001&&bb.max.x<=f.x+f.w/2+.001&&bb.min.z>=f.z-f.d/2-.001&&bb.max.z<=f.z+f.d/2+.001&&bb.max.y<=f.h+.001);assert(Math.abs(bb.min.y)<.001);assert(!g.obstacles.allows(f.x,f.z,.2));assert(g.obstacles.allowsAtHeight(f.x,f.z+(f.z<0?1.6:-1.6),.245,0,1.78,.18));}
  for(const f of g.floorDecor){const p={x:f.x,z:f.z,w:f.w,d:f.d,h:f.h};let own=0;for(const {body,owner} of g.obstacles.elevatedBodies()){if(owner||body.type!==g.P.Body.STATIC||!body.shapes[0]?.halfExtents)continue;const H=body.shapes[0].halfExtents,c=body.position;if(Math.abs(c.x-p.x)<.002&&Math.abs(c.z-p.z)<.002&&Math.abs(H.x*2-p.w)<.002&&Math.abs(H.z*2-p.d)<.002&&Math.abs(H.y*2-p.h)<.002){own++;continue;}const dx=p.w/2+H.x-Math.abs(p.x-c.x),dz=p.d/2+H.z-Math.abs(p.z-c.z),dy=Math.min(p.h,c.y+H.y)-Math.max(0,c.y-H.y);assert(!(dx>.005&&dz>.005&&dy>.005),'floor furniture overlaps existing static obstacle '+JSON.stringify({kind:f.kind,center:[c.x,c.y,c.z],half:[H.x,H.y,H.z]}));}assert.equal(own,1,'one exact body per prop');}
  assert(g.remainingFloor()>0);g.bulkPile.addMixed(Math.max(0,g.remainingFloor()-1));const savedPileCount=g.bulkPile.total;for(const f of g.floorDecor)assert(!g.bulkPile.pieces.some(p=>Math.abs(p.x-f.x)<f.w/2+.6&&Math.abs(p.z-f.z)<f.d/2+.6),'bulk pile intrudes into new floor rack');
  const saveKey='recyclinghalle-01';g.persist();const saved=JSON.parse(storage.get(saveKey));const f=g.floorDecor[0],g2=g.floorDecor.find(p=>p.kind==='workbench');saved.shift.items.push(['loose',0,f.x,.5,f.z],['loose',0,g2.x,.5,g2.z]);saved.shift.player=[f.x+1,f.z,0];storage.set(saveKey,JSON.stringify(saved));
  const reload=await boot(storage,()=>.43,'',true),v=reload.runtime;assert.equal(v.floorDecor.length,2);for(const prop of [f,g2]){assert(!v.floorDecor.some(p=>p.kind===prop.kind));assert(v.items.some(s=>s.mode==='loose'&&Math.hypot(s.body.position.x-prop.x,s.body.position.z-prop.z)<.7));assert(v.obstacles.allows(prop.x,prop.z,.2));}assert.equal(v.bulkPile.total,savedPileCount);console.log('PASS actual hall corner props with physical bodies, initial/max pile clearance, old save material preserved and conflicting new fixture omitted');return;
 }
 if(process.argv[2]==='--hall-service-fixtures'){
  releaseAudio();releaseLateSound();
  for(const search of ['', '?playtest=1']){
   const run=await boot(new Map(),()=>.43,search,true),g=run.runtime;
   const root=g.scene.children.find(o=>o.name==='Starthalle · Werkstatt und Wandversorgung');assert(root&&root.children.length===8);
   for(const group of root.children){const b=new g.T.Box3().setFromObject(group),c=b.getCenter(new g.T.Vector3());assert(!g.obstacles.allowsAtHeight(c.x,c.z,.1,b.min.y,b.max.y,0));assert(g.obstacles.allowsAtHeight(c.x,c.z,.1,0,.75,0));
    const inside=c.z+(c.z<0?1:-1)*.95;assert(g.obstacles.allowsAtHeight(c.x,inside,.245,0,1.78,.18));
    const ray=new g.P.RaycastResult();assert(g.phys.raycastClosest(new g.P.Vec3(c.x,b.max.y+.15,c.z),new g.P.Vec3(c.x,b.min.y-.15,c.z),{},ray));assert(Math.abs(ray.hitPointWorld.y-b.max.y)<.01);
   }
   const before=g.remainingFloor();g.persist();assert.equal(g.remainingFloor(),before);
  }
  console.log('PASS actual normal/playtest hall decoration colliders, path clearance, real body raycasts and unchanged saved floor stock');return;
 }
 if(process.argv[2]==='--driver-sign-collision'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;
  for(const x of [290,341]){
   const z=42,side=x+1.5;assert(g.obstacles.allowsAtHeight(side,z,.20,0,1.78,.18));
   assert(!g.obstacles.allowsAtHeight(side,z,.20,.65,2.43,.18));assert(!g.obstacles.allowsAtHeight(x,z,.20,0,1.78,.18));
   const ray=new g.P.RaycastResult();assert(g.phys.raycastClosest(new g.P.Vec3(side,4,z),new g.P.Vec3(side,0,z),{},ray));assert(Math.abs(ray.hitPointWorld.y-2.95)<1e-6);
  }
  const normal=await boot(new Map(),()=>.43,'',true);assert(normal.runtime.obstacles.allowsAtHeight(291.5,42,.20,.65,2.43,.18));
  console.log('PASS actual playable world installs elevated sign boards, open walking below, mast blocking and no early locked-area collider');return;
 }
 if(process.argv[2]==='--road-cab-seat'){
  releaseAudio();releaseLateSound();const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,f=g.parkTest.roadFleet,at=g.parkTest.PARK_VEHICLE_PAD;
  for(const type of ['van','truck']){
   assert(f.restore({type,x:at.x,z:at.z,yaw:0,cargo:null},g.parkTest.roadStrict));const s=f.spec;g.fitObstacles();
   g.pos.set(at.x+s.width/2+.6,0,at.z+s.seatZ);run.face(at.x,1.1,at.z);run.byId('action').onclick();assert(f.driving);run.tick(3);
   const p=f.model.localToWorld(new g.T.Vector3(-s.width*.19,s.seatY,s.seatZ));assert(g.camera.position.distanceTo(p)<.025,'actual cab view must sit behind the steering wheel');
   f.speed=0;run.byId('action').onclick();assert(!f.driving);
  }
  console.log('PASS real first-person road cab camera on driver seat for van/truck; other camera modes and vehicle poses remain independent');return;
 }
 if(process.argv[2]==='--customer-service-art'){
  releaseAudio();releaseLateSound();const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),g=run.runtime;assert.equal(g.customerDecor.length,8);
  for(const p of g.customerDecor){assert(!g.obstacles.allowsAtHeight(p.x,p.z,.245,0,1.78,.18));const rr=new g.P.RaycastResult();assert(g.phys.raycastClosest(new g.P.Vec3(p.x,p.h+.3,p.z),new g.P.Vec3(p.x,0,p.z),{},rr));assert(Math.abs(rr.hitPointWorld.y-p.h)<.002);assert.equal(g.phys.bodies.filter(b=>b.type===g.P.Body.STATIC&&Math.hypot(b.position.x-p.x,b.position.z-p.z)<.001&&Math.abs(b.position.y-p.h/2)<.001).length,1);}
  const normal=(await boot(new Map(),()=>.43,'',true)).runtime;for(const p of g.customerDecor)assert(normal.obstacles.allowsAtHeight(p.x,p.z,.245,0,1.78,.18));
  const p=g.customerDecor.find(p=>p.kind==='residential');g.persist();const key='recyclinghalle-playtest-01',sv=JSON.parse(store.get(key));sv.shift.player=[p.x,p.z,0];sv.shift.items.push(['loose',5,p.x,.5,p.z]);store.set(key,JSON.stringify(sv));const re=(await boot(store,()=>.43,'?playtest=1',true)).runtime;
  assert(re.obstacles.allowsAtHeight(re.pos.x,re.pos.z,.245,0,1.78,.18));assert(Math.hypot(re.pos.x-p.x,re.pos.z-p.z)<4);
  const piece=re.items.find(s=>s.kind===5&&!s.gone&&s.mode==='loose'&&Math.hypot(s.body.position.x-p.x,s.body.position.z-p.z)<4);assert(piece);piece.body.updateAABB();const a=piece.body.aabb;assert(a.upperBound.x<=p.x-p.w/2||a.lowerBound.x>=p.x+p.w/2||a.upperBound.z<=p.z-p.d/2||a.lowerBound.z>=p.z+p.d/2);
  console.log('PASS eight real customer decor bodies, locked region unchanged, old save item and player retained near original pose');return;
 }
 if(process.argv[2]==='--park-cycle-visual-resume'){
  releaseAudio();releaseLateSound();const storage=new Map(),run=await boot(storage,()=>.43,'?playtest=1',true),g=run.runtime,w=g.plantWarehouse;
  assert(w.receive({id:'customer-9081',material:'wreck',amount:1},'driver'));assert(w.stageDeliveredWreck());assert(w.startDismantle());
  assert(w.receive({id:'customer-9082',material:'bulk',amount:3},'driver'));assert(w.stageDeliveredBulk(3));assert(w.startWoodDismantle());
  g.works.stock[2]+=10;assert(g.parkPlasticState.start('granulate',g.works));
  const at=g.PARK_PLOTS[11].entry;g.pos.set(at.x,0,at.z+2);run.face(at.x,1.44,at.z);run.tick(60);
  const check=v=>{assert(v.scene.getObjectByName('Betriebsanzeige · autoverwertung').userData.running);assert(v.scene.getObjectByName('Betriebsanzeige · holz 0').userData.running);assert(!v.scene.getObjectByName('Betriebsanzeige · holz 1').userData.running);assert(v.scene.getObjectByName('Autoverwertung · tatsächliches Wrack').visible);assert(v.scene.getObjectByName('Fester Puffer · Holz 0 0').visible);assert.equal(v.scene.getObjectByName('Betriebslinse · Kunststoff 0').material.color.getHex(),0x62d79b);};
  check(g);g.persist();const cash=g.save.cash,remaining=[w.dismantleLeft,w.woodLeft,g.parkPlasticState.remaining('granulate')];
  const re=await boot(storage,()=>.43,'?playtest=1',true),v=re.runtime;check(v);assert.equal(v.save.cash,cash);
  const restored=[v.plantWarehouse.dismantleLeft,v.plantWarehouse.woodLeft,v.parkPlasticState.remaining('granulate')];restored.forEach((n,i)=>assert(Math.abs(n-remaining[i])<.10));
  v.pos.set(0,0,4);re.face(0,1,0);re.tick(900);assert.equal(v.plantWarehouse.dismantleLeft,0);assert.equal(v.plantWarehouse.woodLeft,0);assert.equal(v.parkPlasticState.remaining('granulate'),0);
  v.pos.set(at.x,0,at.z+2);re.face(at.x,1.44,at.z);assert(!v.scene.getObjectByName('Betriebsanzeige · autoverwertung').userData.running);assert(!v.scene.getObjectByName('Betriebsanzeige · holz 0').userData.running);assert.equal(v.scene.getObjectByName('Betriebslinse · Kunststoff 0').material.color.getHex(),0xa7a9a5);
  console.log('PASS saved wreck, wood and plastic cycles show actual stock and operation upon first render; timers and cash unchanged, offscreen completion visible on re-entry');return;
 }
 if(process.argv[2]==='--plant-indicator-resume'){
  releaseAudio();releaseLateSound();const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),g=run.runtime,w=g.plantWarehouse;
  assert(w.receive({id:'customer-9921',material:'electronics',amount:6},'driver'));assert(w.stagePlant('electronics',6));assert(w.startPlantFirst('electronics'));
  const at=g.PARK_PLOTS[12].entry;g.pos.set(at.x,0,at.z+2);run.face(at.x,1.44,at.z);run.tick(120);assert(w.plant('electronics').firstLeft>0);assert(g.scene.getObjectByName('Betriebsanzeige · electronics 0').userData.running);g.persist();
  const re=await boot(store,()=>.43,'?playtest=1',true),v=re.runtime;assert(v.plantWarehouse.plant('electronics').firstLeft>0);
  assert(v.scene.getObjectByName('Betriebsanzeige · electronics 0').userData.running,'saved active lamp must be visible on the first rendered frame');
  assert(!v.scene.getObjectByName('Betriebsanzeige · electronics 1').userData.running);
  re.tick(510);assert.equal(v.plantWarehouse.plant('electronics').firstLeft,0);assert(!v.scene.getObjectByName('Betriebsanzeige · electronics 0').userData.running);
  console.log('PASS real resumed electronics cycle shows correct first-frame status and returns to idle once complete');return;
 }
 if(process.argv[2]==='--bonus-pallet-capacity'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'',true),g=run.runtime;g.save.bonusPallets=1;
  const fill=target=>{while(g.inHall()<target){const n=g.items.length;g.spawn(5,-24+(n%8)*.64,3+Math.floor(n/8)*.22,.55);}};
  const aimed=()=>{g.pos.set(g.intakeTarget.x,0,g.intakeRow-3.32);run.face(g.intakeTarget.x,.38,g.intakeRow);assert(g.intakeAimed()&&!g.inHandRange());};
  // Recreate the late-shift 101 active body state of the failed CI,
  // independent of random settling of an earlier 500-piece delivery.
  fill(101);aimed();assert(g.inHall()>90&&g.liveStock()<=120);
  const before=g.liveStock(),old=new Set(g.items);run.key('KeyE');
  assert.equal(g.save.bonusPallets,0);assert.equal(g.liveStock(),before+8);assert.equal(g.state().chutePending,0);
  assert.equal(g.items.filter(s=>!old.has(s)&&!s.gone).length,8);
  // When actually at the global body limit the bonus is retained, with
  // no accidental 500-piece delivery. It is not silently discarded.
  g.save.bonusPallets=1;fill(124);aimed();assert(g.liveStock()>120);const blocked=g.liveStock();run.key('KeyE');
  assert.equal(g.save.bonusPallets,1);assert.equal(g.state().chutePending,0);assert.equal(g.liveStock(),blocked);
  g.persist();const saved=JSON.parse(store.get('recyclinghalle-01'));assert.equal(saved.bonusPallets,1);assert.equal(saved.shift.chutePending,0);
  const r=await boot(store,()=>.43,'',true),v=r.runtime;assert.equal(v.save.bonusPallets,1);assert.equal(v.state().chutePending,0);
  for(let cycle=0;cycle<4&&v.liveStock()>120;cycle++){
   while(!v.paperLine.full){const piece=v.items.find(s=>!s.gone&&s.mode==='loose'&&s.material==='paper'&&s.volume===1);assert(piece);assert(v.depositPaper(piece));}
   r.tick(25);assert(v.launchPaper());r.tick(150);
  }
  assert(v.liveStock()<=120,'actual processing must free room for the retained reward');
  v.pos.set(v.intakeTarget.x,0,v.intakeRow-3.32);r.face(v.intakeTarget.x,.38,v.intakeRow);assert(v.intakeAimed()&&!v.inHandRange());const pre=v.liveStock();r.key('KeyE');
  assert.equal(v.save.bonusPallets,0);assert.equal(v.liveStock(),pre+8);assert.equal(v.state().chutePending,0);
  v.persist();const final=JSON.parse(store.get('recyclinghalle-01'));assert.equal(final.bonusPallets,0);
  console.log('PASS 101 active hall bodies receive eight real bonus pieces once; global capacity holds reward without initiating a 500-part order; reload, processing and exactly-once payout verified');return;
 }
 if(process.argv[2]==='--park-fleet'){
  releaseAudio();releaseLateSound();
  const store=new Map(),r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const v=g.parkTest,parked=()=>v.parkedFleet.filter(e=>e.vehicle.model.visible);
  assert.equal(parked().length,3);assert(!parked().some(e=>e.type==='van'));
  for(const e of parked()){const p=e.vehicle.model.position;assert(!g.obstacles.allows(p.x,p.z,.1));}
  const d=v.PARK_VEHICLE_PAD,p=v.PARK_FLEET_PANEL;
  assert(v.roadFleet.restore({type:'van',x:d.x,z:d.z,yaw:0,cargo:null},v.roadStrict));g.fitObstacles();
  g.pos.set(p.x,0,p.z+1.65);r.face(p.x,1.44,p.z);r.byId('action').onclick();assert(r.byId('jobMenu').open);
  const flatten=e=>[e,...(e.children??[]).flatMap(flatten)];
  const business=flatten(r.byId('customerJobs')).find(e=>e.tag==='button'&&e.textContent==='Unternehmen');assert(business);business.onclick();
  const switchTruck=flatten(r.byId('customerJobs')).find(e=>e.tag==='button'&&e.textContent==='Lkw einsetzen');assert(switchTruck&&!switchTruck.disabled);switchTruck.onclick();
  assert.equal(v.roadFleet.type,'truck');assert.equal(v.roadFleet.pose.x,d.x);assert.equal(v.roadFleet.pose.z,d.z);assert.equal(parked().length,3);assert(!parked().some(e=>e.type==='truck'));assert(parked().some(e=>e.type==='van'));
  r.byId('jobBack').onclick();g.persist();
  const rr=await boot(store,()=>.43,'?playtest=1',true),gg=rr.runtime,w=gg.parkTest;
  assert.equal(w.roadFleet.type,'truck');assert.equal(w.roadFleet.pose.x,d.x);assert.equal(w.parkedFleet.filter(e=>e.vehicle.model.visible).length,3);
  assert(!w.parkedFleet.find(e=>e.type==='truck').vehicle.model.visible);
  gg.pos.set(0,0,4);assert(!w.roadSelect('van'));
  const normal=await boot(new Map(),()=>.43,'',true);assert(!normal.runtime.parkTest.parkedFleet.some(e=>e.vehicle.model.visible));
  console.log('PASS: actual new fleet selection UI, three physical inactive owned vehicles without duplicate active model, save/reload, no remote-switch exploit, lock in normal game');return;
 }
 if(process.argv[2]==='--empire-campus'){
  releaseAudio();releaseLateSound();
  const storage=new Map(),r=await boot(storage,()=>.43,'?playtest=1',true),g=r.runtime;
  r.flushLock();r.tick(2);
  assert(g.pos.x<10.35,'start must remain inside original hall');
  const service=g.terminals.slice(0,9);
  assert(service.every((t,i)=>t.center.z===service[0].center.z&&Math.abs(t.center.x-(2*i-8))<.001));
  for(const t of service){
   const d=new g.T.Vector3(0,0,1).applyQuaternion(t.face.getWorldQuaternion(new g.T.Quaternion()));
   const a=t.center.clone().addScaledVector(d,1.55);
   assert(g.obstacles.allows(a.x,a.z,.3),'service gallery obstructed '+t.name);
  }
  // Actual office uses the same job UI, not a separate economy.
  const o=g.PARK_OFFICE;g.pos.set(o.x,0,o.z+2);
  r.face(o.x,1.44,o.z);assert(g.dispatchAimed());r.byId('action').onclick();
  assert(r.byId('jobMenu').open&&!r.byId('customerJobs').hidden);r.byId('jobBack').onclick();r.flushLock();
  assert(!g.obstacles.allows(o.x,o.z,.25));
  for(const b of [...g.PARK_BUILDINGS,...g.PARK_MACHINES]){
   assert(!g.obstacles.allows(b.x,b.z,.25));
   assert(g.phys.bodies.some(p=>Math.abs(p.position.x-b.x)<.001&&Math.abs(p.position.z-b.z)<.001));
  }
  const plots=g.PARK_PLOTS;
  const f=g.parkTest.roadFleet;
  assert(f.restore({type:'truck',x:308,z:7.5,yaw:0,cargo:null},g.parkTest.roadStrict));
  g.fitObstacles();g.pos.set(310,0,7.5+f.spec.seatZ);
  assert(f.enter(g.pos));
  let steps=0;
  while(f.pose.z>-218&&steps++<1500)f.update(.1,.8,0,g.parkTest.roadSpace);
  assert(f.pose.z<=-218,'truck cannot drive to new park '+JSON.stringify(f.pose));
  for(let i=0;i<50;i++)f.update(.1,0,0,g.parkTest.roadSpace);
  // The truck stays in the new district across a save, with old economy unchanged.
  assert(f.exit((x,z)=>g.yardInside(x,z,true,.3,true,true)));g.fitObstacles();

  for(const p of plots){
   assert(g.yardInside(p.entry.x,p.entry.z+5,true,.3,true,true));
   assert(g.obstacles.allows(p.entry.x,p.entry.z+5,.3));
  }
  for(const t of g.PARK_TERMINALS){
   g.pos.set(t.x,0,t.z+1.55);r.face(t.x,1.46,t.z);
   assert.equal(g.aimTerminal()?.recipe,t.recipe);
  }
  const mill=g.PARK_TERMINALS[0];g.pos.set(mill.x,0,mill.z+1.55);r.face(mill.x,1.46,mill.z);
  r.byId('action').onclick();assert(r.byId('works').open);
  const make=r.byId('worksGrid').children.find(el=>el.tag==='article').querySelector('.make');
  const stock=g.works.stock[0],made=g.works.made[0];assert(!make.disabled);make.onclick();
  assert.equal(g.works.stock[0],stock-3);r.tick(252);assert.equal(g.works.made[0],made+1);
  r.byId('workClose').onclick();r.flushLock();
  g.pos.set(o.x,0,o.z+3);r.face(o.x,1.44,o.z);
  g.openPlan();assert(r.byId('yardPlan').open&&!r.byId('empireParkMap').hidden);assert(r.byId('empireParkMap').children.length===4);r.byId('closePlan').onclick();r.flushLock();
  const material=g.spawn(0,o.x+5,o.z+5,.5),cash=g.save.cash;
  g.persist();const r2=await boot(storage,()=>.43,'?playtest=1',true),gg=r2.runtime;
  assert.equal(gg.save.cash,cash);assert(Math.abs(gg.pos.z-(o.z+3))<.01);
  assert(gg.items.some(s=>!s.gone&&Math.abs(s.body.position.z-(o.z+5))<.1),'park scrap disappeared on reload');
  assert(gg.parkTest.empire.vehicles.length===4);assert.equal(gg.parkTest.roadFleet.type,'truck');assert(gg.parkTest.roadFleet.pose.z<-218);
  const beforeMigration=JSON.parse(storage.get('recyclinghalle-playtest-01'));
  delete beforeMigration.layoutVersion;delete beforeMigration.serviceGalleryZ;
  beforeMigration.shift.belts=[[0,-11,0]];
  const saved=JSON.stringify(beforeMigration),migrateStore=new Map([['recyclinghalle-playtest-01',saved]]);
  const migrated=await boot(migrateStore,()=>.43,'?playtest=1',true),mg=migrated.runtime;
  assert.notEqual(mg.parkTest.serviceZ,-18.4);assert(mg.builtBelts.data.some(c=>c[0]===0&&c[1]===-11));
  mg.persist();assert.equal(migrateStore.get('recyclinghalle-playtest-01-v101-layout-backup'),saved);
  const normal=await boot(new Map(),()=>.43,'',true);assert(normal.runtime.pos.x<10.35);
  assert(!normal.runtime.yardInside(o.x,o.z+2,false,.3,false,false));
  console.log('PASS: actual game starts in hall, nine aligned reachable screens, real administration and four recipe terminals, truck drives to park, 21 accessible plots, physical building and machine colliders, map, remote player/truck/scrap save reload, locked normal game');return;
 }
 if(process.argv[2]==='--performance-panel'){
  releaseAudio();releaseLateSound();
  const play=await boot(new Map(),()=>.43,'?playtest=1',true),g=play.runtime;
  assert(g.performancePanel&&!g.performancePanel.enabled);
  play.tick(3);assert.equal(g.performancePanel.reportData(),null);
  play.key('F3');assert(g.performancePanel.enabled);play.tick(63);
  let report=g.performancePanel.reportData();
  assert(report.timing.samples>=55);assert(Math.abs(report.timing.averageFPS-60)<.001);
  assert.equal(report.metrics.backend,'Canvas 2D');assert.equal(report.metrics.drawCalls,null);
  assert.equal(report.metrics.triangles,null);assert.equal(report.metrics.jsHeap,null);
  assert(report.metrics.visible.meshes>0);assert(report.metrics.physics.total>0);
  assert(report.metrics.physics.awake<=report.metrics.physics.dynamic);
  assert.equal(report.metrics.area,'Starthalle');
  assert(report.metrics.resolution.width>0);assert(report.metrics.resolution.height>0);
  play.key('KeyP');play.tick(1);report=g.performancePanel.reportData();
  assert.equal(report.state,'paused');assert.equal(report.timing,null);
  play.key('F3');assert(!g.performancePanel.enabled);assert.equal(g.performancePanel.reportData(),null);
  const normal=await boot(new Map(),()=>.43,'',true);
  assert.equal(normal.runtime.performancePanel,null);normal.key('F3');normal.tick(2);
  assert.equal(normal.runtime.performancePanel,null);
  console.log('PASS: actual playtest entry F3 toggles, 60Hz frame sampling, valid fallback metrics, pause and normal-mode exclusion');return;
 }
 if(process.argv[2]==='--diagnostic-interruption'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;
  run.key('F3');run.tick(63);let report=g.performancePanel.reportData();
  assert(Math.abs(report.timing.averageFPS-60)<.001);
  run.document.hidden=true;run.dispatchDoc('visibilitychange');run.tick(1,30000);
  run.document.hidden=false;run.dispatchDoc('visibilitychange');run.tick(1);
  report=g.performancePanel.reportData();
  console.log('F3 resumed snapshot',report?.timing);
  assert(!report?.timing||report.timing.worstMs<20,'background time included in active F3 sampling');
  run.tick(63);report=g.performancePanel.reportData();
  assert(Math.abs(report.timing.averageFPS-60)<.001);assert(report.timing.worstMs<20);
  run.tick(1,250);run.tick(50);report=g.performancePanel.reportData();
  assert(Math.abs(report.timing.worstMs-250)<.001,'real foreground hitch was discarded');
  run.dispatchWindow('pagehide');run.document.hidden=true;run.tick(1,30000);run.document.hidden=false;run.dispatchWindow('pageshow');run.tick(1);
  report=g.performancePanel.reportData();assert(!report?.timing||report.timing.worstMs<20);
  run.tick(63);assert(Math.abs(g.performancePanel.reportData().timing.averageFPS-60)<.001);
  const activeBefore=g.state().now;run.tick(1,61000);assert.equal(g.state().now,activeBefore);assert.equal(g.performancePanel.reportData().timing,null);
  run.key('F3');run.key('F4');assert(g.qa.open);
  g.qa.startBenchmark();run.tick(40);assert(g.qa.report.measurements.length===32);
  run.document.hidden=true;run.dispatchDoc('visibilitychange');run.tick(1,30000);
  run.document.hidden=false;run.dispatchDoc('visibilitychange');run.tick(1);
  assert.equal(g.qa.report.measurements.length,0,'F4 did not restart its measurement and warmup');
  run.tick(9);run.tick(1,250);run.tick(290);assert.equal(g.qa.report.measurements.length,252);
  assert.equal(g.qa.report.areas.Halle.samples,42);assert.equal(g.qa.report.settings.interruptionRestarts,1);assert(Math.abs(g.qa.report.summary.maxFrameMs-250)<.001);
  assert(g.qa.report.measurements.every(m=>m.frameMs<251&&m.frameMs>0),'F4 JSON contains background time');
  console.log('PASS: F3 visibility/page interruption and real 250ms hitch; F4 restarts 8-frame warmup, 252-sample export and retains real foreground hitch');return;
 }
 if(process.argv[2]==='--main-upgrade-display'){
  releaseAudio();releaseLateSound();
  for(const mode of ['', '?playtest=1']){
   const run=await boot(new Map(),()=>.43,mode,true),g=run.runtime;
   const screen=g.scene.getObjectByName('Upgrade-Bildschirm · Kategorien');assert(screen&&screen.userData.display&&screen.material.map);
   const tablets=[];g.scene.traverse(o=>{if(o.name==='Tablet · Maschinenübersicht')tablets.push(o);});assert.equal(tablets.length,2);assert.equal(tablets[0].material,tablets[1].material);assert(tablets.every(t=>t.userData.display));
   const bounds=new g.T.Box3().setFromObject(screen,true);
   assert(bounds.min.z>=.66-1.915/2&&bounds.max.z<=.66+1.915/2);
   assert(bounds.min.y>=1.56-1.075/2&&bounds.max.y<=1.94+.001);
   assert(Math.abs(screen.position.x+9.296)<.001);
   g.pos.set(-7.35,0,.66);run.face(-9.25,1.53,.66);run.byId('action').onclick();
   assert(run.byId('shop').open);assert.equal(run.byId('shopTitle').textContent,'Upgrade-Bildschirm');
   assert(run.byId('shopCategories').children.length>=6);run.byId('close').onclick();
  }
  console.log('PASS: real fixed readable upgrade screen in original physical bounds, same E action and categories in normal and playtest');return;
 }
 if(process.argv[2]==='--frame-time'){
  releaseAudio();releaseLateSound();const baseline=process.env.FRAME_BASELINE==='1';
  for(const fps of [60,12,2,1,.5]){
   const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
   g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.save.yardLines=0;
   g.works.turbines=0;g.works.automatic=0;g.works.stock[0]=3;g.works.stock[1]=3;
   run.tick(3);run.byId('workButton').onclick();assert(run.byId('works').open);
   const cards=run.byId('worksGrid').children.filter(o=>o.tag==='article');assert.equal(cards.length,4);
   const initial=g.works.made.slice(0,2);for(const c of cards.slice(0,2))c.querySelector('.make').onclick();
   assert.equal(g.works.left[0],4);assert.equal(g.works.left[1],4);
   let frames=0;while(g.works.left.slice(0,2).some(t=>t>0)&&frames++<fps*12)run.tick(1,1000/fps);
   assert.equal(g.works.made[0],initial[0]+1);assert.equal(g.works.made[1],initial[1]+1);
   const seconds=frames/fps;
   console.log('WORKS dialog Barren/Karton',fps,'FPS:',seconds,'seconds');
   if(baseline){if(fps===2)assert(seconds>=8&&seconds<=8.5);}else assert(seconds>=4-1/fps&&seconds<=4+1/fps+1e-5);
   run.byId('workClose').onclick();g.pos.set(-3,0,16);g.aim(0,0);
   const start=g.state().now,day=g.dayClock(),z=g.pos.z;
   const step=g.phys.step.bind(g.phys),render=g.renderer.render.bind(g.renderer);let physicalCalls=0,renderCalls=0,maxPhysicsDt=0;
   g.phys.step=(fixed,dt,substeps)=>{physicalCalls++;maxPhysicsDt=Math.max(maxPhysicsDt,dt);return step(fixed,dt,substeps);};
   g.renderer.render=(...args)=>{renderCalls++;return render(...args);};
   g.keys.add('KeyW');run.tick(fps*2,1000/fps);g.keys.clear();
   assert.equal(renderCalls,fps*2,'scene rendered more than once per display frame');
   if(!baseline){assert(physicalCalls<=8*fps*2);assert(maxPhysicsDt<=1/30+1e-8);}
   g.phys.step=step;g.renderer.render=render;
   const elapsed=g.state().now-start;
   console.log('ACTIVE game',fps,'FPS simulation:',+elapsed.toFixed(3),'day:',+(g.dayClock()-day).toFixed(3),'distance:',+(z-g.pos.z).toFixed(3));
   if(!baseline)assert(Math.abs(elapsed-2)<1e-6);
   if(!baseline&&fps>=2)assert(Math.abs(z-g.pos.z)>7.9,'swept kinematic movement stays real time down to two FPS');
   if(baseline&&fps===12)assert(Math.abs(elapsed-.84)<1e-6);
   if(!baseline){
    g.save.auto=0;g.save.speed=0;const metal=g.spawn(0,0,-4,1.1);
    assert(g.deposit(metal));run.tick(24);g.beginPress(true);assert(g.state().cycle);
    let pressFrames=0;const startCash=g.save.cash;
    while(g.state().cycle&&pressFrames++<fps*5)run.tick(1,1000/fps);
    assert(!g.state().cycle&&metal.gone&&g.save.cash===startCash+metal.value);
    assert(pressFrames/fps>=1.72-1/fps&&pressFrames/fps<=1.72+1/fps+1e-6,'press should follow real active seconds');
    console.log('PRESS',fps,'FPS:',pressFrames/fps,'seconds (1.72 s nominal)');
   }
   if(fps===2&&!baseline){
    g.works.stock[0]=3;run.byId('workButton').onclick();cards[0].querySelector('.make').onclick();run.byId('workClose').onclick();
    const active=g.state().now;run.tick(2,500);assert(Math.abs(g.works.left[0]-3)<1e-6);
    run.byId('pauseButton').onclick();const paused=g.state().now;run.tick(4,500);assert.equal(g.state().now,paused);assert(Math.abs(g.works.left[0]-3)<1e-6);
    run.byId('resume').onclick();run.document.hidden=true;run.tick(4,500);assert.equal(g.state().now,paused);assert(Math.abs(g.works.left[0]-3)<1e-6);
    run.document.hidden=false;run.tick(6,500);assert.equal(g.works.left[0],0);assert(Math.abs(g.state().now-active-4)<1e-6);
   }
  }
  if(!baseline){
   const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
   g.works.automatic=0;g.works.turbines=0;g.works.stock[0]=3;g.works.stock[1]=3;
   run.tick(2);run.byId('workButton').onclick();
   const cards=run.byId('worksGrid').children.filter(o=>o.tag==='article');
   cards[0].querySelector('.make').onclick();run.advanceEvent(1000);cards[1].querySelector('.make').onclick();
   const check=(a,b)=>{assert(Math.abs(g.works.left[0]-a)<1e-6);assert(Math.abs(g.works.left[1]-b)<1e-6);};
   check(3,4);run.tick(1,2000);check(2,3);
   run.byId('workClose').onclick();run.advanceEvent(500);run.byId('pauseButton').onclick();check(1.5,2.5);
   run.tick(1,2000);check(1.5,2.5);
   run.advanceEvent(1000);run.byId('resume').onclick();const now=g.state().now;
   run.tick(1,2000);check(.5,1.5);assert(Math.abs(g.state().now-now-1)<1e-6);
   run.tick(1,2000);check(0,0);
   console.log('PASS: 0.5 FPS staggered recipe clicks, partial-frame pause/resume, no pre-click or paused credit');
  }
  console.log('PASS: actual manufacturing UI, Barren and Karton at 60/12/2/1/0.5 FPS; real press payout, active elapsed, bounded physics, pause and hidden intervals');return;
 }
 if(process.argv[2]==='--atmosphere'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1'),g=run.runtime;
  await g.mix.decoding;const a=g.atmosphere;g.save.collectorOn=0;g.save.helperTask=0;
  g.pos.set(16,0,7);run.tick(2);const first=a.cloudModels[0].position.clone();
  assert(a.weather.daylight>.95);assert(a.lamps.filter(l=>l.area>0).every(l=>l.lens.color.getHex()!==0xffffff));
  run.tick(120);assert(a.cloudModels[0].position.distanceTo(first)>.12,'moving clouds');
  g.setDayClock(525);run.tick(2);assert(a.weather.daylight<.1);assert(g.sun.intensity<.5);assert(a.lamps.some(l=>l.area===1&&l.lens.color.getHex()===0xffffff));
  g.save.yardLights=0;run.tick(1);const brightness=a.brightness;g.save.yardLights=2;run.tick(1);assert(a.brightness>brightness+.10);
  g.setDayClock(900+590);run.tick(2);assert(a.weather.rain>.9&&a.weather.storm&&a.puddles.every(m=>m.visible));assert(g.mix.driveLoops.get('rain').speed>.2);
  g.setDayClock(900+569);run.tick(2);assert(a.weather.lightning>.1&&a.bolt.visible);g.setDayClock(900+570.5);run.tick(2);assert(audioPlays.some(n=>n.includes('thunder')));
  g.pos.set(-4,0,5);run.tick(1);assert(g.mix.driveLoops.get('rain').speed<.07,'indoor rain muffled');
  g.setDayClock(900+675);run.tick(2);assert(a.weather.rain===0&&a.weather.wet>.1);assert(a.puddles.some(m=>m.visible));
  g.setDayClock(900+820);run.tick(2);assert(a.weather.wet===0&&a.puddles.every(m=>!m.visible));
  g.setDayClock(4*900+525);run.tick(2);assert(a.weather.moon===1);g.persist();
  const reload=await boot(store,()=>.43,'?playtest=1');reload.tick(2);assert(Math.abs(reload.runtime.dayClock()-g.dayClock())<.15);
  console.log('PASS: live moving clouds, day/night tones, lit floodlights, lighting upgrades, rare rain thunder, muffled indoor audio, puddle linger and dry, lunar phases and saved time');return;
 }
 if(process.argv[2]==='--press-delay'){
  releaseAudio();releaseLateSound();const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.auto=1;g.save.size=0;g.save.pressBatch=0;g.save.speed=0;g.showHopper();g.fitObstacles();
  const put=()=>assert(g.deposit(g.spawn(0,0,-4,1)));
  put();run.tick(94);assert(!g.state().cycle);assert(g.pressDelay()>1);
  put();run.tick(120);assert(!g.state().cycle,'new part resets wait');assert(!run.byId('press').textContent.includes('Start in'));
  for(let j=0;j<100&&!g.state().cycle;j++)run.tick(1);assert(g.state().cycle);
  run.tick(120);assert.equal(g.state().load.length,0);
  for(let j=0;j<4;j++)put();for(let j=0;j<48&&!g.state().cycle;j++)run.tick(1);assert(g.state().cycle,'full load starts without 3-second wait');
  console.log('PASS: hidden three-second delay after last settled input, reset on next input, immediate full batch');return;
 }
 if(process.argv[2]==='--park-plan-game'){
  releaseAudio();releaseLateSound();
  const normal=await boot(new Map(),()=>.43,'',true);normal.flushLock();
  normal.key('KeyM');assert(normal.byId('yardPlan').open);assert(!normal.byId('yardOverview').hidden);
  assert(normal.byId('customerRegionMap').hidden&&normal.byId('empireParkMap').hidden);
  assert(normal.byId('yardGoals').children.some(el=>el.textContent.includes('Ziele')));
  normal.byId('closePlan').onclick();normal.flushLock();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true);run.flushLock();
  run.key('KeyM');assert(run.byId('yardPlan').open);
  run.byId('planParkTab').onclick();assert(!run.byId('empireParkMap').hidden);assert(run.byId('yardOverview').hidden&&run.byId('customerRegionMap').hidden);
  assert(run.byId('empireParkMap').children[2].textContent.includes('21 von 21'));
  run.byId('planRegionTab').onclick();assert(!run.byId('customerRegionMap').hidden&&run.byId('empireParkMap').hidden);
  run.byId('planYardTab').onclick();assert(!run.byId('yardOverview').hidden&&run.byId('customerRegionMap').hidden);
  run.byId('closePlan').onclick();run.flushLock();
  console.log('PASS locked normal map plus all three independent map tabs and active park status');return;
 }
 if(process.argv[2]==='--road-map-camera'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,f=g.parkTest.roadFleet;
  assert(f.restore({type:'van',x:165,z:7,yaw:0,cargo:null},g.parkTest.roadStrict));g.fitObstacles();
  const p=f.pose;g.pos.set(p.x+f.spec.width/2+.6,0,p.z+f.spec.seatZ);
  run.face(p.x,1.1,p.z);run.byId('action').onclick();assert(f.driving);
  const angles=[],map=run.byId('siteMap');
  const ctx=new Proxy({}, {get(_,name){return name==='rotate'?a=>angles.push(a):()=>{};},set(){return true;}});
  map.getContext=()=>ctx;run.tick(3);g.hud();assert(!map.hidden);
  run.key('KeyV');run.tick(2);assert.equal(g.vehicleCameras.mode,'chase');
  run.key('KeyV');run.tick(2);assert.equal(g.vehicleCameras.mode,'orbit');angles.length=0;
  const heading=g.cameraYaw();g.vehicleCameras.look(180,0,.005);run.tick(1);g.hud();
  const direction=g.vehicleView().getWorldDirection(new g.T.Vector3()),yaw=Math.atan2(-direction.x,-direction.z);
  assert(Math.abs(yaw-heading)>.5);assert.equal(g.cameraYaw(),heading);
  assert(angles.length>=2,'district map was not redrawn after changing actual orbit view');
  assert(Math.abs(angles.at(-1)+yaw)<.001,'map player arrow does not match actual view');
  run.key('KeyV');run.tick(2);g.hud();assert.equal(g.vehicleCameras.mode,'cab');
  assert(Math.abs(angles.at(-1)+g.cameraYaw())<.001,'map did not restore cab heading');
  console.log('PASS: physical road van, district map follows orbit camera and restores cab heading');return;
 }
 if(process.argv[2]==='--walking-contact'){
  releaseAudio();releaseLateSound();const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;
  // Clear automation while preserving the actual world and material physics.
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;
  const center={x:2.2,z:12.4};
  for(const item of g.items)if(!item.gone&&Math.hypot(item.body.position.x-center.x,item.body.position.z-center.z)<3){item.gone=true;g.phys.removeBody(item.body);g.scene.remove(item.mesh);}
  const washer=g.spawn(3,center.x,center.z,.40);
  washer.body.updateAABB();washer.body.position.y-=washer.body.aabb.lowerBound.y-.006;
  washer.body.aabbNeedsUpdate=true;washer.body.updateAABB();washer.body.sleep();washer.mesh.position.copy(washer.body.position);
  g.pos.set(center.x,0,center.z-1.35);g.aim(0,0);
  g.keys.add('KeyS');run.tick(26);g.keys.clear();
  assert(g.pos.z<center.z-.40,'player passed through the washing machine');
  assert(g.pos.z>center.z-.95,'player stopped too far from real box');
  // With exactly the same approach, jump and advance once the feet
  // clear the visible object. Land on the actual top, not a floor proxy.
  run.key('Space');g.keys.add('KeyS');
  let entered=false;
  for(let i=0;i<55;i++){run.tick(1);if(g.pos.z>center.z-.08){entered=true;break;}}
  g.keys.clear();assert(entered,'could not jump over the low washer edge');
  run.tick(55);washer.body.updateAABB();assert(Math.abs(g.pos.y-washer.body.aabb.upperBound.y)<.055,'player did not land on the actual washer');
  const top=g.pos.y;g.keys.add('KeyS');run.tick(30);g.keys.clear();run.tick(45);
  assert(g.pos.y<top-.35&&g.pos.y<.15,'stepping off the washer must fall to floor');
  // V102 intentionally removed the isolated old crate and its hitbox.
  assert(g.obstacles.allowsAtHeight(4.05,-12.8,.245,0,1.78,.21),'ghost collision at removed crate');
  // Use the remaining real low hall obstacle instead: the safety cone
  // at the press. Walking contact must block; jumping must clear it.
  g.pos.set(4.12,0,-6.89);g.aim(0,0);g.keys.add('KeyA');run.tick(22);g.keys.clear();
  assert(g.pos.x>3.18&&g.pos.x<3.6,'player did not stop at static cone: '+g.pos.x);
  run.key('Space');g.keys.add('KeyA');let arrived=false;
  for(let i=0;i<55;i++){run.tick(1);if(g.pos.x<3.04){arrived=true;break;}}
  g.keys.clear();assert(arrived,'cone was not jumpable');run.tick(40);assert(Math.abs(g.pos.y-.52)<.055,'cone landing height '+g.pos.y);
  // Real built belt deck and rim (not invisible ghost) have a Cannon
  // hitbox, and the center top supports the player at belt surface height.
  const cell=[4,8,0];if(!g.builtBelts.has(cell))assert(g.builtBelts.add(cell));g.fitObstacles();
  assert(Math.abs(g.obstacles.supportHeight(6.4,12.8,.5)-.257)<.001);
  assert(!g.obstacles.allowsAtHeight(6.4,12.8,.245,0,1.78,.21));
  assert(g.obstacles.allowsAtHeight(6.4,12.8,.245,.40,2.18,0));
  assert(g.phys.bodies.some(b=>Math.abs(b.position.x-6.4)<.01&&Math.abs(b.position.z-12.8)<.01&&Math.abs(b.position.y-.257/2)<.01));
  assert(g.builtBelts.remove(cell));g.fitObstacles();assert.equal(g.obstacles.supportHeight(6.4,12.8,.5),0);
  // Use the actual transporter controls on a clear outdoor road.
  // A washer positioned in its travel lane blocks the full chassis, not
  // merely a few wheel samples. Reverse movement remains possible.
  const vehicle=g.utility;vehicle.model.position.set(53,0,-32);vehicle.model.rotation.y=0;vehicle.sync();g.obstacles.sync();
  g.pos.set(54.65,0,-32);run.face(53,.96,-32);run.byId('action').onclick();assert(vehicle.driving);
  const roadWasher=g.spawn(3,53,-36.5,.4);roadWasher.body.updateAABB();roadWasher.body.position.y-=roadWasher.body.aabb.lowerBound.y-.006;roadWasher.body.aabbNeedsUpdate=true;roadWasher.body.sleep();
  g.keys.add('KeyW');run.tick(100);g.keys.clear();
  const stopped=vehicle.model.position.z;assert(stopped>-35.5&&stopped<-32.6,'vehicle failed to stop at loose washer: '+stopped);
  g.keys.add('KeyS');run.tick(45);g.keys.clear();assert(vehicle.model.position.z>stopped+.25,'vehicle cannot reverse from loose collision');
  console.log('PASS: actual WASD washer obstruction, jump onto washer and cone, fall off, constructed belt collision/support and removal, chassis blocks washer and reverses');return;
 }
 if(process.argv[2]==='--depth-geometry'){
  releaseAudio();releaseLateSound();const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,T=g.T;
  const get=(name)=>{const r=[];g.scene.traverse(o=>{if(o.name===name)r.push(o);});return r;};
  const bounds=o=>new T.Box3().setFromObject(o,true);
  const overlap=(a,b,axis)=>Math.min(a.max[axis],b.max[axis])-Math.max(a.min[axis],b.min[axis]);
  // No same-facing coplanar overlaps in these formerly flickering parts.
  const assertDisjointFaces=(meshes,label)=>{
   const boxes=meshes.map(bounds);
   for(let i=0;i<boxes.length;i++)for(let j=0;j<i;j++){
    const a=boxes[i],b=boxes[j];
    for(const axis of ['x','y','z'])for(const side of ['min','max']){
     const other=['x','y','z'].filter(x=>x!==axis);
     assert(!(Math.abs(a[side][axis]-b[side][axis])<.0001&&other.every(k=>overlap(a,b,k)>.0001)),label+' '+i+'/'+j+' exterior face '+axis);
    }
   }
  };
  assert(g.camera.near>=.085&&g.camera.far<=80,'improved depth range');
  const parts=['Lagerpresse · Sockel','Lagerpresse · Rückwand','Lagerpresse · Seitenstütze'].flatMap(get);
  assert.equal(parts.length,4);assertDisjointFaces(parts,'depot press');
  const sleeves=get('Dachtrichter · oberer Materialschacht')[0].children;
  const slabs=get('Hallendecke · Ausschnitt');
  assertDisjointFaces([...sleeves.slice(0,4),...slabs],'ceiling sleeve');
  const sturz=get('Hallenwand · Sturz');assert(sturz.length);for(const m of sturz)assert(bounds(m).max.y<=Math.min(...slabs.map(b=>bounds(b).min.y))+.00001,'fascia intersects roof slab');
  assertDisjointFaces(get('Dachflansch'),'roof flange corners');
  const leverBase=bounds(g.cartonAutoArt.root.children[0]),terminalBase=bounds(g.terminals.find(t=>t.name==='Kartonband').face.parent.children[0]);
  assert(overlap(leverBase,terminalBase,'x')<=0||overlap(leverBase,terminalBase,'z')<=0,'carton auto lever base overlaps upgrade board');
  const shutters=g.roofFeedArt.shutters.map(s=>s.group);
  assertDisjointFaces(shutters,'roof shutter closed');
  const wall=get('Hallenwand West · Stoßkante')[0],original=g.phys.bodies.find(b=>Math.abs(b.position.x-wall.position.x)<1e-4&&Math.abs(b.position.y-wall.position.y)<1e-4&&b.shapes[0].halfExtents?.z>20);
  assert(original);assert(Math.abs(wall.scale.z-(2*original.shapes[0].halfExtents.z-.32))<1e-6);
  console.log('PASS: targeted 3D coplanar surface audit: press, roof shaft, shutter, hall corner; preserved collision wall and camera depth precision');return;
 }
 if(process.argv[2]==='--robot-pickup-route'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;
  run.flushLock();run.tick(4);
  g.save.collectorRack=0;g.save.collectorHeavy=0;g.save.collectorDrive=0;g.save.collectorReach=0;for(const b of g.robots)b.upgrades={rack:false,heavy:false,drive:false,reach:false};
  g.save.collectorOn=1;g.save.chuteAutoOn=0;g.save.helperTask=0;g.save.helperSupply=0;g.save.yardLines=0;g.rats.timer=1000;
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.pos.set(-31,0,20);
  for(const [i,[x,z]] of [[-18,-4],[-24,12],[-26,14],[-28,10],[-24,17]].entries())g.robots[i].position(x,z,0,0);
  g.obstacles.sync();
  const heavy=g.spawn(3,-15,-4.65,.35),target=g.spawn(2,-13.65,-4.65,.22);
  for(const item of [heavy,target]){item.body.velocity.setZero();item.body.angularVelocity.setZero();item.body.sleep();}
  let picked=false,claimed=false;
  for(let i=0;i<1250&&!target.gone&&target.mode!=='belt'&&target.mode!=='inbin';i++){
   run.tick(1);
   claimed||=g.robots.some(b=>b.claim===target);
   picked||=g.robots.some(b=>b.load===target);
   for(const bot of g.robots){
    const p=bot.point,b=heavy.body.aabb;
    const gap=Math.max(b.lowerBound.x-p.x,p.x-b.upperBound.x,b.lowerBound.z-p.z,p.z-b.upperBound.z);
    assert(gap>.64,'pickup path clips heavy visible scrap');
   }
  }
  assert(claimed&&picked,'a goal survives collision clearance of its own body');
  assert(target.gone||target.mode==='belt'||target.mode==='inbin','collected target delivered');
  console.log('PASS: actual loose target claimed and approached around substantial obstacle without driving through either, then delivered');
  return;
 }
 if(process.argv[2]==='--robot-upgrades'){
  releaseAudio();releaseLateSound();
  const storage=new Map(),run=await boot(storage,()=>.43,'?playtest=1',true),g=run.runtime;
  run.flushLock();run.tick(4);
  g.save.collectorOn=0;g.save.chuteAutoOn=0;g.save.helperTask=0;g.save.helperSupply=0;g.save.yardLines=0;g.rats.timer=1000;
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.pos.set(-31,0,20);
  const bots=g.robots;assert.equal(bots.length,5);
  const a=bots[0],b=bots[1];
  a.position(-10,0,0,0);b.position(-16,0,0,0);g.obstacles.sync();
  const spawn=(kind,x,z)=>{const item=g.spawn(kind,x,z,.25);item.body.velocity.setZero();item.body.angularVelocity.setZero();item.body.sleep();return item;};
  const first=spawn(0,-10.95,0),second=spawn(5,-10.95,.52),heavy=spawn(4,-16.9,0);
  g.save.collectorOn=1;
  for(let i=0;i<180&&(!a.load||!b.load);i++)run.tick(1);
  assert.equal(a.cargo.length,2,'real double pickup');
  assert(a.cargo.includes(first)&&a.cargo.includes(second));
  assert.equal(b.load,heavy,'real heavier pickup');
  assert.equal(b.cargo.length,1);
  const d=a.cargo[0].mesh.position.distanceTo(a.cargo[1].mesh.position);assert(d>.35);
  g.save.collectorOn=0;g.persist();
  const again=await boot(storage,()=>.43,'?playtest=1',true),r=again.runtime;
  assert.deepEqual(Array.from(r.robots[0].cargo,s=>s.kind).sort(),[0,5]);assert.equal(r.robots[1].load.kind,4);
  assert.equal(r.robots[0].motionSpeed,0);
  r.save.collectorOn=1;r.save.helperTask=0;r.save.chuteAutoOn=0;r.rats.timer=1000;
  let heavySpeed=0;
  for(let i=0;i<1700&&r.robots.slice(0,2).some(bot=>bot.load);i++){
   again.tick(1);if(r.robots[1].load)heavySpeed=Math.max(heavySpeed,r.robots[1].motionSpeed);
  }
  assert(heavySpeed>1&&heavySpeed<4.1,'heavy chassis slower: '+heavySpeed);
  assert(!r.robots[0].load&&!r.robots[1].load,'three pieces handed off sequentially');
  // Legacy valid save migrates without silently granting purchases.
  const legacy=await boot(new Map([['recyclinghalle-01',JSON.stringify({cash:123,collector:1,belt:1,yard:1})]]),()=>.43);
  assert.equal(legacy.runtime.save.cash,123);assert.equal(legacy.runtime.save.collectorRack,0);
  console.log('PASS: actual double/heavy pickup, visible separate load, saved robot IDs, slower heavy travel, sequential unload and old save migration');
  return;
 }
 if(process.argv[2]==='--robot-traffic'){
  releaseAudio();releaseLateSound();
  const storage=new Map(),run=await boot(storage,()=>.43,'?playtest=1',true),g=run.runtime;
  run.flushLock();run.tick(4);
  g.save.collectorOn=1;g.save.chuteAutoOn=0;g.save.helperTask=0;g.save.helperSupply=0;g.save.yardLines=0;g.rats.timer=1000;
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.pos.set(-31,0,20);
  const bots=g.robots;assert.equal(bots.length,5);
  const park=(poses,game=g)=>{for(const [i,[x,z]] of poses.entries())game.robots[i].position(x,z,0,0);game.obstacles.sync();};
  const load=(bot,kind,game=g)=>{const item=game.spawn(kind,bot.point.x,bot.point.z,.35);item.mode='collector';game.phys.removeBody(item.body);bot.restore(item);return item;};
  park([[-18,-4],[-14,2],[-11,7],[-8,12],[-21,8]]);
  const heavy=g.spawn(3,-15,-4.65,.35);heavy.body.velocity.setZero();heavy.body.angularVelocity.setZero();heavy.body.sleep();
  const cargo=load(bots[0],0);let nearest=Infinity,moved=false;
  for(let i=0;i<900&&bots[0].load;i++){
   run.tick(1);const p=bots[0].point,b=heavy.body.aabb;
   const gap=Math.max(b.lowerBound.x-p.x,p.x-b.upperBound.x,b.lowerBound.z-p.z,p.z-b.upperBound.z);
   nearest=Math.min(nearest,gap);moved||=bots[0].motionSpeed>.5;
   assert(gap>.64,'robot drives through visible washer body: '+gap);
  }
  assert(moved&&!bots[0].load&&cargo.mode!=='collector','reachable delivery around obstacle');
  assert(nearest<2.8,'test route actually approached loose obstacle');
  run.tick(60);
  // Five loaded robots approaching one station. Force an occupied sorter inlet
  // with actual queue entries, then verify preserved cargo and release.
  park([[4.55,-6.85],[6.25,-7.55],[7.95,-5.7],[4.75,-3.75],[8.15,-9.85]]);
  for(const bot of bots){if(!bot.load)load(bot,bot.id%2?5:0);}
  const originals=Array.from(bots,bot=>bot.load.kind);
  const originalUpdate=g.sorter.update.bind(g.sorter);g.sorter.update=()=>{};
  for(let i=0;i<16;i++){
   const item=g.spawn(0,0,0,.2);item.mode='belt';g.phys.removeBody(item.body);
   if(!g.sorter.load(item)){item.gone=true;item.mesh.visible=false;break;}
  }
  assert(g.sorter.queue.length>0);
  const separated=game=>{for(const a of game.robots)for(const b of game.robots)if(a!==b)assert(a.point.distanceTo(b.point)>1.38,'robot overlap');};
  for(let i=0;i<90;i++){run.tick(1);separated(g);}
  assert.deepEqual(Array.from(bots,bot=>bot.load?.kind),originals,'blocked sorter preserves every load');
  g.save.collectorOn=0;g.persist();
  const poses=bots.map(bot=>bot.point.clone());
  const resumed=await boot(storage,()=>.43,'?playtest=1',true),r=resumed.runtime;
  resumed.tick(3);assert.deepEqual(Array.from(r.robots,bot=>bot.load?.kind),originals);
  for(const [i,b] of r.robots.entries())assert(b.point.distanceTo(poses[i])<.06,'queued robot position reload');
  // Free the occupied staging area, then let the actual frame pipeline run.
  for(const e of r.sorter.queue){e.item.gone=true;e.item.mesh.visible=false;}r.sorter.queue.splice(0);
  r.save.collectorOn=1;r.save.chuteAutoOn=0;r.save.helperTask=0;r.save.helperSupply=0;r.rats.timer=1000;
  for(const item of r.items)if(item.mode==='loose'){item.gone=true;item.mesh.visible=false;}
  assert(r.bulkPile.restore(r.bulkPile.encoded.split('|').map(()=> '').join('|')));
  let previous=5,transitions=0;
  for(let i=0;i<1700&&r.robots.some(bot=>bot.load);i++){
   resumed.tick(1);separated(r);
   const count=r.robots.filter(bot=>bot.load).length;if(count<previous)transitions+=previous-count;previous=count;
  }
  assert.equal(r.robots.filter(bot=>bot.load).length,0,'all five queued robots eventually unload');
  assert.equal(transitions,5,'each robot unloads once');
  console.log('PASS: actual washer avoidance and delivery, five collision-free loaded robots wait on blocked sorter, cargo/position reload, sequential eventual handoff');
  return;
 }
 if(process.argv[2]==='--npc-graphics'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;
  run.flushLock();run.tick(8);
  const bounds=(m,k)=>[m.position[k]-m.scale[k]/2,m.position[k]+m.scale[k]/2];
  const overlap=(a,b,k)=>Math.min(bounds(a,k)[1],bounds(b,k)[1])-Math.max(bounds(a,k)[0],bounds(b,k)[0]);
  const sideFace=(a,b)=>overlap(a,b,'y')>.007&&overlap(a,b,'z')>.007&&[-1,1].some(sign=>Math.abs(a.position.x+sign*a.scale.x/2-b.position.x-sign*b.scale.x/2)<.003);
  const pairSafe=(group,label)=>{const boxes=group.children.filter(m=>m.isMesh&&m.geometry.type==='BoxGeometry');for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++)assert(!sideFace(boxes[i],boxes[j]),label+' coplanar overlapping faces '+i+'/'+j);};
  const h=g.helper;h.arms.forEach(a=>pairSafe(a.elbow,'Hofhelfer sleeve/glove'));
  h.legs.forEach(a=>pairSafe(a.boot,'Hofhelfer boot/toe'));
  const owner=g.pets.ownerArt;owner.arms.forEach(a=>pairSafe(a.elbow,'owner sleeve/hand'));
  owner.legs.forEach(a=>pairSafe(a.boot,'owner boot/toe'));
  for(const bot of g.robots){
   const frame=bot.cart.children.find(x=>x.isGroup&&x.children.some(m=>m.scale?.x===.84));
   assert(frame);assert(!sideFace(frame.children[0],frame.children[1]),'robot shell side coplanarity');
  }
  // Trigger the helper through actual walking, with one carried item and
  // poses from both sides of the gait. Ownership and cargo anchor stay intact.
  g.save.yardLines=0;g.save.helperSupply=0;g.save.helperTask=1;g.rats.timer=1000;
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.utility.model.position.set(23,0,10);g.utility.sync();g.obstacles.sync();g.pos.set(12,0,9.5);h.restoreProgress(0);
  const stock=g.spawn(0,19.43,6.41,.15);stock.body.velocity.setZero();stock.body.angularVelocity.setZero();stock.body.sleep();
  run.tick(75);assert.equal(h.cargo,stock);const initial=h.progress;assert(initial>0);
  for(let i=0;i<90;i++){run.tick(1);h.arms.forEach(a=>pairSafe(a.elbow,'animated helper hand'));}
  assert(h.progress>initial);assert.equal(h.cargo,stock);assert(Number.isFinite(stock.mesh.position.y));
  // Actual event spawn must not place or animate a pet inside a newly
  // placed obstacle (same clearance callback as the wandering owner).
  g.obstacles.add(16.1,9.7,1.4,1.4,1.2);g.obstacles.sync();
  g.pets.timer=0;run.tick(1);assert(g.pets.active);
  for(let i=0;i<60;i++){run.tick(1);assert(g.pets.free(g.pets.root.position.x,g.pets.root.position.z),'pet walking through obstacle');}
  console.log('PASS: helper hand/boot, rescue owner hand/boot, robot shell overlap audit, actual helper gait and cargo, pet obstacle-safe event');
  return;
 }
 if(process.argv[2]==='--soundtrack-settings'){
  releaseAudio();releaseLateSound();
  const prefkey='recyclinghalle-settings-01';
  const prefs=new Map([[prefkey,JSON.stringify({volume:70,music:25,sensitivity:100,bob:true,lowRes:false})]]);
  const run=await boot(prefs,()=>.43,'?playtest=1',true),g=run.runtime,[a,b]=run.mediaElements;
  assert.equal(run.mediaElements.length,2);assert.equal(run.byId('musicTrackSetting').value,'bossa-antigua');assert.match(a.src,/bossa-antigua/);
  assert.equal(a.volume,.25);assert.equal(a.plays,1);assert(b.paused);assert(!a.loop);
  const choose=value=>{run.byId('musicTrackSetting').value=value;run.byId('musicTrackSetting').onchange();};
  choose('funkorama');assert.match(a.src,/funkorama/);assert.equal(run.byId('currentMusic').textContent,'Funkorama');assert.equal(JSON.parse(prefs.get(prefkey)).musicTrack,'funkorama');
  a.currentTime=55;run.byId('musicSetting').value='35';run.byId('musicSetting').oninput();assert.equal(a.currentTime,55);assert.equal(a.volume,.35);assert.equal(g.mix.volume,.70);
  run.byId('mute').onclick();assert(a.paused);const plays=a.plays;choose('lobby-time');assert(a.paused);assert.equal(a.plays,plays);
  run.byId('mute').onclick();assert(!a.paused);assert.equal(a.plays,plays+1);
  run.dispatchWindow('pagehide');assert(a.paused);run.dispatchWindow('pageshow');assert(!a.paused);
  choose('rotation');assert(!a.loop);a.duration=180;a.currentTime=170;a.ontimeupdate();assert(b.paused);assert(b.src);
  a.currentTime=176;a.ontimeupdate();assert(!b.paused);b.currentTime=2;b.ontimeupdate();
  assert(Math.abs(a.volume-.35*Math.SQRT1_2)<.0001);assert(Math.abs(b.volume-.35*Math.SQRT1_2)<.0001);
  run.dispatchWindow('pagehide');assert(a.paused&&b.paused);run.dispatchWindow('pageshow');assert(!a.paused&&!b.paused);assert.equal(b.currentTime,2);
  b.currentTime=4;b.ontimeupdate();a.ended=true;a.paused=true;a.onended();assert.equal(run.byId('currentMusic').textContent,'Funkorama');assert.equal(b.volume,.35);
  assert.equal(JSON.parse(prefs.get(prefkey)).musicTrack,'rotation');assert.equal(run.mediaElements.length,2);
  const mobile=await boot(prefs,()=>.43,'?playtest=1&touch=1');
  assert.equal(mobile.byId('musicTrackSetting').value,'rotation');assert.equal(mobile.mediaElements.length,2);assert(!mobile.mediaElements[0].loop);assert.equal(mobile.mediaElements[0].volume,.35);
  mobile.byId('musicTrackSetting').value='bossa-antigua';mobile.byId('musicTrackSetting').onchange();
  assert.match(mobile.mediaElements[0].src,/bossa-antigua/);assert.equal(JSON.parse(prefs.get(prefkey)).musicTrack,'bossa-antigua');
  const reopened=await boot(prefs,()=>.43,'?playtest=1');assert.match(reopened.mediaElements[0].src,/bossa-antigua/);
  assert.equal(reopened.byId('musicTrackSetting').value,'bossa-antigua');
  console.log('PASS: actual game Bossa default, legacy prefs, volume independent, mute, pagehide/pageshow, crossfade and rotation, mobile and reload, two streaming decks');return;
 }
 if(process.argv[2]==='--claw-obstacles'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime,c=g.bulkLoader;
  g.pos.set(c.panel.x,0,c.panel.z+1.88);run.face(c.panel.x,c.panel.y,c.panel.z);run.byId('action').onclick();run.tick(3);
  assert(g.pos.distanceTo(c.panel.clone().setY(0))<.01);
  // Real solid machine proxy directly below the lowered head; even though
  // its origin is outside the chassis, all jaw segments must stop above it.
  const post=new g.P.Body({mass:0,position:new g.P.Vec3(c.x,.64,c.z)});
  post.addShape(new g.P.Box(new g.P.Vec3(.48,.64,.48)));g.phys.addBody(post);
  run.byId('drop').onclick();let steps=0;
  while(c.phase==='descending'&&steps++<90)run.tick(1);
  assert.equal(c.phase,'closing');assert.equal(c.contactTarget,null);assert(c.height>1.40,'claw must stop above machine, not ground');
  for(const box of c.hitBoxes())assert(g.penetration(box,g.cannonBoxes(post)[0])<.008,'lowering steel penetrates solid prop');
  run.tick(150);assert.equal(c.phase,'idle');assert(!c.load);g.phys.removeBody(post);
  // Actual overhead cross-member: the returning head must stop below
  // it, then resume automatically once the space clears.
  run.byId('drop').onclick();
  for(let i=0;i<110&&c.phase!=='returning';i++)run.tick(1);
  assert.equal(c.phase,'returning');
  const overhead=new g.P.Body({mass:0,position:new g.P.Vec3(c.x,1.72,c.z)});
  overhead.addShape(new g.P.Box(new g.P.Vec3(.86,.10,.86)));g.phys.addBody(overhead);
  run.tick(90);assert.equal(c.phase,'returning');assert(c.height<1.66&&c.height>1,'hoist travelled through overhead obstacle');
  assert(c.hitBoxes().every(box=>g.penetration(box,g.cannonBoxes(overhead)[0])<.008));
  g.phys.removeBody(overhead);run.tick(100);assert.equal(c.phase,'idle');assert.equal(c.jawFraction,1);
  // Test boom slew into an elevated narrow obstacle without moving the carrier.
  // Position outside the initial head but in its true swept path.
  const wall=new g.P.Body({mass:0,position:new g.P.Vec3(c.x,1.55,c.z+.95)});
  wall.addShape(new g.P.Box(new g.P.Vec3(.45,1.55,.11)));g.phys.addBody(wall);
  assert(c.hitBoxes().every(box=>g.penetration(box,g.cannonBoxes(wall)[0])<.008));
  run.byId('tool').onclick();assert(c.boomMode);
  const startZ=c.z;g.keys.add('KeyD');run.tick(35);g.keys.clear();
  assert(c.blocked&&c.z<startZ+.85,'slewing through elevated machine wall');
  assert(c.hitBoxes().every(box=>g.penetration(box,g.cannonBoxes(wall)[0])<.009),'swept jaw crossed collider');
  // Moving away still works, and an unrelated obstacle never becomes cargo.
  g.keys.add('KeyA');run.tick(18);g.keys.clear();assert(c.z<startZ+.35);assert(!c.load);
  console.log('PASS: real claw machine contact height, empty return after solid prop, overhead hoist blocked, elevated sweep blocked, collision-free escape');return;
 }
 if(process.argv[2]==='--claw-contact'){
  releaseAudio();releaseLateSound();
  const storage=new Map(),run=await boot(storage,()=>.43,'?playtest=1'),g=run.runtime;
  const enter=(r,c)=>{const {x,y,z}=c.panel;r.runtime.pos.set(x,0,z+1.88);r.face(x,y,z);r.byId('action').onclick();r.tick(2);assert(r.runtime.pos.distanceTo(c.panel.clone().setY(0))<.01);};
  const press=r=>r.byId('drop').onclick();
  const wait=(r,predicate,max=150)=>{let n=0;while(!predicate()&&n++<max)r.tick(1);assert(predicate(),'state transition timed out');return n;};
  const place=(r,c,kind)=>{
   const s=r.runtime.spawn(kind,c.x,c.z,.8);r.tick(45);
   // Fixture settles the actual spawned body; its mesh/collision geometry
   // remains the production model used by the real contact ray.
   s.body.position.x=c.x;s.body.position.z=c.z;s.body.velocity.setZero();s.body.angularVelocity.setZero();s.body.aabbNeedsUpdate=true;r.tick(2);return s;
  };
  const pick=(r,c,s)=>{
   const contactSounds=audioPlays.filter(id=>id.endsWith('/claw_contact.wav')).length;
   assert.equal(c.phase,'idle');const old=c.height;press(r);
   assert.equal(c.phase,'descending');assert(!c.closed);assert.equal(c.jawFraction,1);
   let descent=0;
   while(c.phase==='descending'&&descent++<100){
    assert(!c.closed&&!c.load);assert.equal(c.jawFraction,1);assert.notEqual(s.mode,'claw');assert.equal(audioPlays.filter(id=>id.endsWith('/claw_contact.wav')).length,contactSounds);r.tick(1);
   }
   assert.equal(c.phase,'closing');assert(c.closed&&!c.load);
   assert.equal(audioPlays.filter(id=>id.endsWith('/claw_contact.wav')).length,contactSounds+1,'contact sound must fire exactly at touch');
   assert(c.contactTarget===s,'the real open jaw probes did not touch the intended model');
   assert(c.height<=old+.4&&c.height>=.3);
   let close=0;while(c.phase==='closing'&&close++<50){assert(!c.load);r.tick(1);}
   assert.equal(c.phase,'holding');assert.equal(c.load,s);assert.equal(s.mode,'claw');assert(c.jawsSettled);
   assert(close>1,'object must not snap into the jaws at first contact');
   assert(s.mesh.position.distanceTo(c.head.position.clone().add(c.offset))<.001);
   assert(!c.hitBoxes(true).some(box=>r.runtime.touchesTriangles(box,r.runtime.meshTriangles(s.mesh))),'jaw steel penetrates held model');
   const relative=c.head.quaternion.clone().invert().multiply(s.mesh.quaternion);
   r.tick(25);
   assert(Math.abs(relative.dot(c.head.quaternion.clone().invert().multiply(s.mesh.quaternion)))>.99999);

  };
  const c=g.bulkLoader;enter(run,c);
  const sofa=place(run,c,11);pick(run,c,sofa);
  // Real release control into the same existing transporter bed.
  g.utility.model.position.set(sofa.mesh.position.x,0,sofa.mesh.position.z-.94);
  g.utility.model.rotation.y=0;g.utility.sync();press(run);
  assert(!c.load);assert.equal(sofa.mode,'utility');assert(g.utility.cargo.includes(sofa));
  // Position the loaded vehicle at the receiving station as a test fixture
  // instead of replaying the entire drive corridor.
  const receiver=g.bulkReceiver;
  g.utility.model.position.set(receiver.x,0,receiver.z-.94);g.utility.sync();
  g.persist();
  wait(run,()=>c.height>=2.449&&c.jawFraction===1);
  // No target: open to floor, close first, lift empty, reopen automatically.
  press(run);let steps=0;
  while(c.phase==='descending'&&steps++<80){assert.equal(c.jawFraction,1);assert(!c.closed);run.tick(1);}
  assert.equal(c.phase,'closing');assert.equal(c.contactTarget,null);assert(c.height<1);assert(steps>15);
  wait(run,()=>c.phase==='returning');assert(c.closed&&!c.load);wait(run,()=>c.phase==='idle'&&c.jawFraction===1);
  // Off-centre actual model: find a settled chair placement where the
  // legacy centre ray misses but an open steel jaw probe directly hits.
  const offsetChair=place(run,c,12),yaw=c.heading+c.slew;
  const probes=c.openSamples.map(p=>[p.x*Math.cos(yaw)+p.z*Math.sin(yaw),-p.x*Math.sin(yaw)+p.z*Math.cos(yaw)]);
  const far=probes.slice().sort((a,b)=>Math.hypot(...b)-Math.hypot(...a))[0],len=Math.hypot(...far);
  const ray=new g.T.Raycaster(new g.T.Vector3(),new g.T.Vector3(0,-1,0),0,6);
  const hit=(x,z)=>{ray.ray.origin.set(x,5,z);offsetChair.mesh.updateMatrixWorld(true);return ray.intersectObject(offsetChair.mesh,true).length>0;};
  let found=false;
  for(let d=.65;d<1.55;d+=.035){
   offsetChair.body.position.x=offsetChair.mesh.position.x=c.x+d*far[0]/len;
   offsetChair.body.position.z=offsetChair.mesh.position.z=c.z+d*far[1]/len;
   offsetChair.body.aabbNeedsUpdate=true;offsetChair.body.velocity.setZero();offsetChair.body.angularVelocity.setZero();
   if(!hit(c.x,c.z)&&probes.some(([x,z])=>hit(c.x+x,c.z+z))){found=true;break;}
  }
  assert(found,'fixture needs a genuine off-centre triangle hit');
  offsetChair.body.sleep();assert(!hit(c.x,c.z),'old centre ray must miss');
  pick(run,c,offsetChair);press(run);assert.equal(offsetChair.mode,'loose');
  offsetChair.gone=true;g.phys.removeBody(offsetChair.body);g.scene.remove(offsetChair.mesh);
  wait(run,()=>c.height>=2.449&&c.jawFraction===1);
  // Rapid double press cancels without latching any owner.
  press(run);run.tick(5);press(run);assert.equal(c.phase,'idle');assert(!c.closed&&!c.load);
  wait(run,()=>c.height>=2.449&&c.jawFraction===1);press(run);run.tick(6);g.persist();
  const reload=await boot(storage,()=>.43,'?playtest=1');assert.equal(reload.runtime.bulkLoader.phase,'idle');
  assert(!reload.runtime.bulkLoader.closed&&!reload.runtime.bulkLoader.load);
  // Both stations use the same machine, with different actual scrap sizes.
  const other=reload.runtime.bulkReceiver;
  const hauled=reload.runtime.utility.cargo.find(s=>s.kind===11);assert(hauled&&hauled.mode==='utility');
  const aim=(r,c,x,z)=>{
   const dx=c.panel.x-x,dz=c.panel.z-z;
   c.reach=Math.hypot(dx,dz);c.slew=Math.atan2(dx,dz)-c.heading;c.updateRig();r.tick(2);
  };
  aim(reload,other,hauled.mesh.position.x,hauled.mesh.position.z);enter(reload,other);
  pick(reload,other,hauled);assert.equal(reload.runtime.utility.cargo.length,0);
  const relativeBefore=other.head.quaternion.clone().invert().multiply(hauled.mesh.quaternion);
  aim(reload,other,reload.runtime.bulkSite.receiving.x,reload.runtime.bulkSite.receiving.z);
  assert(Math.abs(relativeBefore.dot(other.head.quaternion.clone().invert().multiply(hauled.mesh.quaternion)))>.9999,'cargo remains fixed relative to the fingers during slew');
  assert(!other.hitBoxes(true).some(box=>reload.runtime.touchesTriangles(box,reload.runtime.meshTriangles(hauled.mesh))),'slew made the jaws penetrate held sofa');
  const before=reload.runtime.save.bulkDelivered;
  press(reload);assert.equal(hauled.mode,'loose');reload.tick(100);
  assert.equal(reload.runtime.save.bulkDelivered,before+1);assert(hauled.gone);
  wait(reload,()=>other.height>=2.449&&other.jawFraction===1);
  // Move the empty transporter clear and aim back toward an empty floor.
  reload.runtime.utility.model.position.set(reload.runtime.bulkSite.receiving.x+2.25,0,reload.runtime.bulkSite.home.z-.35);reload.runtime.utility.sync();
  aim(reload,other,reload.runtime.bulkSite.home.x,reload.runtime.bulkSite.home.z);
  const armchair=place(reload,other,12);pick(reload,other,armchair);press(reload);assert.equal(armchair.mode,'loose');
  armchair.gone=true;reload.runtime.phys.removeBody(armchair.body);reload.runtime.scene.remove(armchair.mesh);
  wait(reload,()=>other.height>=2.449&&other.jawFraction===1);
  const escaped=place(reload,other,12);press(reload);wait(reload,()=>other.phase==='closing');
  escaped.body.position.z+=3;escaped.mesh.position.copy(escaped.body.position);escaped.body.aabbNeedsUpdate=true;
  wait(reload,()=>other.phase==='returning');assert(!other.load&&escaped.mode==='loose');
  escaped.gone=true;reload.runtime.phys.removeBody(escaped.body);reload.runtime.scene.remove(escaped.mesh);
  wait(reload,()=>other.phase==='idle'&&other.jawFraction===1);
  const wardrobe=place(reload,other,13);pick(reload,other,wardrobe);
  reload.runtime.persist();
  const saved=await boot(storage,()=>.43,'?playtest=1');
  assert.equal(saved.runtime.items.filter(s=>!s.gone&&s.kind===13).length,1,'no duplicated cargo across reload');
  assert.equal(saved.runtime.bulkReceiver.phase,'idle');assert(!saved.runtime.bulkReceiver.load);
  console.log('PASS: both actual claw controls, open descent, model contact then animated ownership, empty ground return, rapid cancellation, three sizes, actual vehicle loading/unloading, moved target, off-centre jaw contact and safe reload');return;
 }
 if(process.argv[2]==='--hall-controls'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1'),g=run.runtime;
  const controls=[[g.roofAutoArt,'chuteAutoOn'],[g.cartonAutoArt,'cartonAutoOn'],[g.collectorArt,'collectorOn']];
  for(const [art,key] of controls){
   g.save[key]=0;art.set(false,0,true);const point=art.point();
   assert(point.y>1.20&&point.y<1.50,'lever too low or high');
   g.pos.set(point.x,0,point.z-1.45);run.face(point.x,point.y,point.z);run.byId('action').onclick();assert.equal(g.save[key],1,'actual grip did not toggle '+key);
   run.tick(14);assert(art.arm.rotation.z<-.50);assert.equal(art.root.getObjectByName(art.root.name.replace(' · Bedienhebel',' · ON')).material.color.getHex(),0x63efac);
   const p=art.point();run.face(p.x,p.y,p.z);run.byId('action').onclick();assert.equal(g.save[key],0,'second grip actuation did not stop '+key);
   run.tick(14);assert(art.arm.rotation.z>.50);
  }
  const lever=g.roofFeedArt.lever,point=lever.point();
  g.pos.set(point.x,0,point.z-1.45);run.face(point.x,point.y,point.z);run.byId('action').onclick();
  assert.equal(g.state().chutePending,499,'waist-height lever must release exactly one initial part');
  run.tick(3);assert(lever.arm.rotation.x<-.30,'manual lever does not visibly actuate');run.tick(20);assert(Math.abs(lever.arm.rotation.x)<.001);
  g.persist();const re=await boot(store,()=>.43,'?playtest=1');assert(re.runtime.state().chutePending>0);
  assert.equal(JSON.parse(store.get('recyclinghalle-playtest-01')).intakeRow,g.intakeRow);assert.equal(re.runtime.intakeRow,g.intakeRow);
  assert.equal(g.roofFeedArt.control.position.z,g.intakeRow);assert.equal(g.roofAutoArt.root.position.z,g.intakeRow);
  assert(g.obstacles.blocks.some(b=>b.x===g.intakeTarget.x&&b.z===g.intakeRow));assert(g.obstacles.blocks.some(b=>b.x===g.roofAutoTarget.x&&b.z===g.intakeRow));
  const root=g.scene.getObjectByName('Starthalle · Fensterfassade'),floor=g.scene.getObjectByName('Starthalle · Betonboden');
  assert(root&&floor&&g.scene.getObjectByName('Starthalle · Lüftungskanäle'));
  // Original collision body continuity even where there is a high window.
  assert(g.phys.bodies.some(b=>Math.abs(b.position.x+33.5)<.001&&b.shapes[0]?.halfExtents?.y>3));
  console.log('PASS: real aimed manual and automatic lever grips, visible ON/OFF poses, lamps, exact roof delivery, reload, new hall meshes and unchanged full wall collider');return;
 }
 if(process.argv[2]==='--roof-feed-art'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime,art=g.roofFeedArt;
  g.save.chuteAutoOn=0;g.save.collectorOn=0;
  const bounds=o=>new g.T.Box3().setFromObject(o,true);
  assert.equal(art.shutters.length,16);assert.equal(art.extension.visible,true);
  assert(art.shutters.every(s=>s.group.visible&&Math.abs(s.group.position.z-s.closedZ)<1e-6));
  const staticEnvelope=bounds(art.root);
  assert(staticEnvelope.min.y>=5.53&&staticEnvelope.min.y<5.63,'visible lip is not at the actual release height');
  const center=art.root.position;
  g.scene.updateMatrixWorld(true);
  const overlap=(a,b,c,d)=>Math.min(b,d)-Math.max(a,c)>1e-3;
  g.scene.traverse(o=>{
   if(!['Hallendecke · Ausschnitt','Dachträger · Freispannung','Deckenleuchte'].includes(o.name))return;
   const b=bounds(o);
   if(o.name==='Hallendecke · Ausschnitt'){
    assert(!(overlap(b.min.x,b.max.x,center.x-1.88,center.x+1.88)&&overlap(b.min.z,b.max.z,center.z-1.62,center.z+1.62)),'ceiling slab blocks shaft');
   }else assert(!(overlap(b.min.x,b.max.x,center.x-2.3,center.x+2.3)&&overlap(b.min.z,b.max.z,center.z-1.65,center.z+1.65)),'ceiling beam or light intersects feeder');
  });
  assert(bounds(art.root).max.y<=7.251,'hopper goes through ceiling');
  const walls=[];art.root.traverse(o=>{if(o.name==='Fester Trichter · Stahlwand')walls.push(o);});
  assert.equal(walls.length,4,'fixed tapered body has four walls');
  assert(walls.every(o=>bounds(o).min.y>5.54&&bounds(o).max.y<=7.25),'fixed hopper is above actual release');
  const apertureHits=()=>{
   g.scene.updateMatrixWorld(true);const meshes=[];art.root.traverseVisible(o=>{if(o.isMesh)meshes.push(o);});
   const result=[];
   for(const x of [-1.26,-.64,0,.64,1.26])for(const z of [-1.21,-.6,0,.6,1.21]){
    const ray=new g.T.Raycaster(new g.T.Vector3(center.x+x,5.53,center.z+z),new g.T.Vector3(0,1,0),0,.31);
    result.push(ray.intersectObjects(meshes,false).length>0);
   }
   return result;
  };
  assert(apertureHits().every(Boolean),'closed shutter does not cover the square outlet');
  const before=g.state().chutePending,cash=g.save.cash;
  g.pos.set(g.intakeTarget.x,0,g.intakeRow-2.2);run.face(g.intakeTarget.x,.38,g.intakeRow);run.byId('action').onclick();
  assert.equal(before,0);assert.equal(g.state().chutePending,499,'manual button no longer releases first item');
  const first=g.items.filter(s=>s.roof&&!s.gone).at(-1);assert(first);
  first.body.updateAABB();
  assert(Math.abs(first.body.aabb.upperBound.y-(5.54-.085))<.02,'first part should emerge directly below the mouth');
  assert(first.body.aabb.lowerBound.x>=center.x-1.27&&first.body.aabb.upperBound.x<=center.x+1.27);
  run.tick(10);assert(g.state().chutePending<499);assert.equal(g.save.cash,cash);
  assert(art.shutters.every(s=>!s.group.visible),'feeder not fully open during real delivery');
  assert(apertureHits().every(hit=>!hit),'open throat blocks part of the square material outlet');
  const openEnvelope=bounds(art.root);
  assert(openEnvelope.min.y>=5.53,'moving shutters intrude into release envelope');
  assert(openEnvelope.min.x>=staticEnvelope.min.x-.001&&openEnvelope.max.x<=staticEnvelope.max.x+.001&&openEnvelope.min.z>=staticEnvelope.min.z-.001&&openEnvelope.max.z<=staticEnvelope.max.z+.001,'opening expands the external silhouette');
  for(const shutter of art.shutters){
   const b=bounds(shutter.group),cz=art.root.position.z;
   assert(b.min.z>cz+1.22,'stowed lamella remains in material aperture');
  }
  const drive=art.drives[0],q=drive.quaternion.clone();run.tick(8);assert(Math.abs(q.dot(drive.quaternion))<.999,'drive does not turn while material is flowing');
  const count=g.state().chutePending;art.update(.25,count,true);const idle=drive.quaternion.clone();art.update(.25,count,true);
  assert(Math.abs(idle.dot(drive.quaternion))>.999999,'motor turns against back pressure');
  assert.equal(art.lamps[0].material.color.getHex(),0xf18a42);assert(art.shutters.every(s=>!s.group.visible));
  art.update(.01,0,true);for(let i=0;i<16;i++)art.update(.052,0,true);art.update(.15,0,true);
  assert(art.shutters.some(s=>s.group.visible)&&art.shutters.some(s=>Math.abs(s.group.position.z-s.closedZ)>.001),'roll gate has no eased close pose');
  assert(bounds(art.root).min.y>=5.53,'intermediate close intrudes in release envelope');
  art.update(.75,0,false);assert(art.shutters.every(s=>s.group.visible&&Math.abs(s.group.position.z-s.closedZ)<1e-6));
  assert.equal(art.lamps[0].material.color.getHex(),0x69dd9a);
  art.pulse();art.update(.03,0,true);
  assert(art.shutters.some(s=>s.group.visible&&s.group.position.z>s.closedZ+.001),'opening must animate');
  assert(bounds(art.root).min.y>=5.53,'intermediate opening intrudes in release envelope');
  art.update(.08,0,true);assert(art.shutters.every(s=>!s.group.visible),'bonus delivery not visible');
  console.log('PASS: real crosshair delivery, 500-part order unchanged, compact fixed tapered hopper, internally rolled steel shutter, fixed silhouette and fully clear release envelope, motors follow actual material flow and backpressure, eased idle close, bonus and lamp states');return;
 }
 if(process.argv[2]==='--roof-base-lanes'){
  releaseAudio();releaseLateSound();
  const key='recyclinghalle-01',store=new Map([[key,JSON.stringify({cash:50,shift:{v:1,items:[],player:[0,-3.75,0],cart:[6.25,4.1,0],utility:[17.25,7,0]}})]]);
  const run=await boot(store,()=>.5),g=run.runtime;
  assert.equal(g.save.chuteUpgrade,0);assert.equal(g.items.length,0);
  g.rats.timer=1e6;
  const before=g.remainingFloor();
  g.pos.set(g.intakeTarget.x,0,g.intakeRow-2.2);run.face(g.intakeTarget.x,.38,g.intakeRow);run.byId('action').onclick();
  assert.equal(g.state().chutePending,499);assert.equal(g.remainingFloor(),before-500);
  const reload=await boot(store,()=>.5),r=reload.runtime;r.rats.timer=1e6;
  assert.equal(r.items.length,1);
  assert.equal(r.state().chutePending,499);
  reload.tick(35);
  assert(r.items.length>=19&&r.items.length<=23,'base mouth throughput after reload: '+r.items.length);
  assert(r.items.some(s=>s.body.position.y<4)&&r.items.some(s=>s.body.position.y>5));
  assert(r.items.every(s=>s.body.angularVelocity.length()>0));
  assert.equal(r.items.length+r.state().chutePending,500);
  let elapsed=35;
  while(r.state().chutePending&&elapsed<4200){reload.tick(30);elapsed+=30;}
  assert.equal(r.state().chutePending,0,'standard chute must release all 500 within 70 seconds');
  assert.equal(r.remainingFloor(),before-500);assert.equal(r.save.cash,50);
  r.persist();const saved=await boot(store,()=>.5);
  assert.equal(saved.runtime.state().chutePending,0);assert.equal(saved.runtime.remainingFloor(),before-500);
  console.log('PASS: standard roof mouth short-term throughput, real falling geometry, complete 500-part batch in '+(elapsed/60).toFixed(1)+' s, count and reload');return;
 }
 if(process.argv[2]==='--roof-mouth-batch'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1'),g=run.runtime;
  g.save.chuteAutoOn=0;g.save.collectorOn=0;g.save.helper=0;g.rats.timer=1e6;
  const before=g.remainingFloor();
  g.pos.set(g.intakeTarget.x,0,g.intakeRow-2.2);run.face(g.intakeTarget.x,.38,g.intakeRow);run.byId('action').onclick();
  assert.equal(g.state().chutePending,499);assert.equal(g.remainingFloor(),before-500);
  run.tick(30);
  assert(g.state().chutePending<=475,'expanded chute must retain its short-term throughput, pending '+g.state().chutePending);
  let elapsed=30;
  while(g.state().chutePending&&elapsed<4200){run.tick(30);elapsed+=30;}
  assert.equal(g.state().chutePending,0,'all 500 pieces must leave the new real mouth within 70 seconds');
  assert.equal(g.remainingFloor(),before-500,'delivery size and cap conserved');
  g.persist();const restored=await boot(store,()=>.43,'?playtest=1'),r=restored.runtime;
  assert.equal(r.state().chutePending,0);assert.equal(r.remainingFloor(),before-500);
  console.log('PASS: complete 500-part delivery using new mouth and horizontal clearance lanes in '+(elapsed/60).toFixed(1)+' seconds, conserved stock/cap and reload');return;
 }
 if(process.argv[2]==='--campus-storage'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  const props=g.storageFootprints;assert(props.length>=36);
  assert(g.compactStorageFootprints.length>=10);
  for(const f of props){
   assert(!g.obstacles.allows(f.x,f.z,.1,undefined),'visible stock has a walk collider '+f.id);
   assert(!g.obstacles.allowsFootprint(f.x,f.z,1.64,3.15,0,{x:f.x+8,z:f.z,yaw:0}),'vehicle can pass through storage '+f.id);
   assert([[f.x+f.w/2+1,f.z],[f.x-f.w/2-1,f.z],[f.x,f.z+f.d/2+1],[f.x,f.z-f.d/2-1]].some(([x,z])=>g.obstacles.allows(x,z,.25,{x:f.x,z:f.z})),'old overlap can escape '+f.id);
   assert(g.phys.bodies.some(b=>Math.abs(b.position.x-f.x)<.001&&Math.abs(b.position.z-f.z)<.001),'physical collider missing '+f.id);
  }
  for(const l of g.lines){
   const p=l.dock;assert(g.obstacles.allows(p.x,p.z,.6,undefined),'loading pad blocked '+p.label);
   const {x,z,w,d}=p.sector.lot;
   for(const u of [.09,.50,.91]){
    for(const t of [.14,.27,.39,.61,.73,.86]){
     assert(g.obstacles.allows(x+w*u,z+d*t,.65,undefined),'new storage intersects painted lane '+[x+w*u,z+d*t]);
     assert(g.obstacles.allows(x+w*t,z+d*u,.65,undefined),'new storage intersects painted cross lane '+[x+w*t,z+d*u]);
    }
   }
  }
  for(const f of g.compactStorageFootprints){
   assert(!g.obstacles.allows(f.x,f.z,.1,undefined),'behind-fence stock still has collider '+f.id);
   assert(g.phys.bodies.some(b=>Math.abs(b.position.x-f.x)<.001&&Math.abs(b.position.z-f.z)<.001),'compact collider missing '+f.id);
  }
  // Both physical job boards now face the player approaching from the lane,
  // and retain the original usable positions and interaction behavior.
  const boards=[];g.scene.traverse(o=>{if(o.name==='Festes Schild · AUFTRÄGE')boards.push(o);});
  assert.equal(boards.length,7); // Yard, industry, park and four faces on the roadside dispatch.
  const road=g.ROAD_DISPATCH,dispatch=boards.filter(o=>Math.abs(o.position.x-road.x)<.5&&Math.abs(o.position.z-road.z)<.5);
  assert.equal(dispatch.length,4);
  for(const [dx,dz,yaw] of [[.406,0,Math.PI/2],[-.406,0,-Math.PI/2],[0,.326,0],[0,-.326,Math.PI]])assert(dispatch.some(o=>Math.abs(o.position.x-road.x-dx)<1e-6&&Math.abs(o.position.z-road.z-dz)<1e-6&&Math.abs(o.rotation.y-yaw)<1e-6),'roadside board face '+yaw);
  // Industrial cabinet art now owns its rigid plaque as a child. World
  // coordinates and the original interaction point, not the internal
  // parent-relative transform, are the actual gameplay contract.
  const parkOffice=g.PARK_OFFICE;
  assert(boards.some(o=>{const p=o.getWorldPosition(new g.T.Vector3());return Math.abs(p.x-parkOffice.x)<1e-6&&Math.abs(p.z-parkOffice.z-.201)<1e-6&&Math.abs(p.y-1.44)<1e-6;}));
  assert(boards.some(o=>o.position.x===13.35&&o.rotation.y===0&&o.position.z>3.45));
  assert(boards.some(o=>o.position.x===g.cSite.jobs.x&&o.rotation.y===Math.PI&&o.position.z<g.cSite.jobs.z));
  g.pos.set(13.35,0,5.18);run.face(13.35,1.16,3.45);run.byId('action').onclick();assert(run.byId('jobMenu').open);run.byId('jobBack').onclick();
  g.pos.set(g.cSite.jobs.x,0,g.cSite.jobs.z-1.50);run.face(g.cSite.jobs.x,1.16,g.cSite.jobs.z);run.byId('action').onclick();assert(run.byId('jobMenu').open);run.byId('jobBack').onclick();
  const land=g.scene.getObjectByName('Durchgehendes Außengelände');assert(land?.userData.terrain);
  // Cast downward from representative visible gaps between the original
  // floor slabs (near keep-out fences and around the big lots). A continuous
  // terrain surface lies below the floor at each point rather than sky.
  g.scene.updateMatrixWorld(true);
  const bounds=new g.T.Box3().setFromObject(land,true);
  for(const [x,z] of [[13,0],[32,-5],[33,15],[82,22],[106,-18],[225,67],[-40,18]]){
   const ray=new g.T.Raycaster(new g.T.Vector3(x,2.6,z),new g.T.Vector3(0,-1,0),0,5);
   assert(ray.intersectObject(land).length&&bounds.max.y<-.4,'ground not rendered in visible gap '+[x,z]);
  }
  // Actual walk against one of the visible storage stacks: the player
  // must stop before it and can turn back into the lane.
  const f=props.find(p=>p.sector.code==='A'&&p.id.startsWith('A-S1-'));
  g.pos.set(f.x+f.w/2+1.4,0,f.z);run.face(f.x,1.0,f.z);
  g.keys.add('KeyW');run.tick(60);g.keys.clear();
  assert(g.pos.x>=f.x+f.w/2+.12,'player walked through storage rack');
  g.keys.add('KeyS');run.tick(24);g.keys.clear();assert(g.pos.x>f.x+f.w/2+.7);
  console.log('PASS: actual outdoor props physically block foot and vehicle, overlap can escape, all ramps, through-lanes and cross lanes stay open');return;
 }
 if(process.argv[2]==='--vehicle-motion-art'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime,v=g.utility;
  g.save.helper=0;g.fitObstacles();g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|'));
  v.model.position.set(-20,0,-12);v.model.rotation.y=0;v.sync();
  g.pos.set(-20,0,-10);run.face(-20,.96,-12);run.byId('action').onclick();assert(v.driving);
  g.keys.add('KeyD');run.tick(30);g.keys.clear();
  assert(v.tires.filter(t=>t.front).every(t=>t.carrier.rotation.y<-.35));
  assert(v.tires.filter(t=>!t.front).every(t=>t.carrier.rotation.y===0));
  assert(v.steeringWheel.rotation.z< -1.4,'cab steering ring turns');
  run.key('KeyV');run.tick(2);assert.equal(g.vehicleCameras.mode,'chase');
  assert(v.tires.filter(t=>t.front).every(t=>t.carrier.rotation.y<-.2),'same wheel steering in outside view');
  g.keys.add('KeyW');run.tick(30);g.keys.clear();const roll=v.tires[0].carrier.rotation.x;
  assert(Math.abs(roll)>.2,'tyres actually roll');
  run.tick(5);assert.equal(v.brakeMaterial.color.getHex(),0xff3120,'brake lamps while decelerating');
  run.tick(45);assert.equal(v.brakeMaterial.color.getHex(),0x973c31,'brake lights return to idle');
  g.keys.add('KeyS');run.tick(20);assert.equal(v.reverseMaterial.color.getHex(),0xfff4d2,'reverse lights during actual reverse');
  g.keys.clear();run.tick(50);assert.equal(v.reverseMaterial.color.getHex(),0xa59e81);
  for(const t of v.tires){const b=new g.T.Box3().setFromObject(t.van,true);assert(b.min.y>=-.003&&b.min.y<.02,'steered tire stays on ground');}
  run.byId('action').onclick();assert(!v.driving);
  console.log('PASS: front steering, cab steering-ring animation, rolling tyres, brake/reverse lamps, ground contact and camera continuity');
  return;
 }
 if(process.argv[2]==='--helper-standard-parking'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,v=g.utility,h=g.helper;
  run.flushLock();run.tick(6);
  g.save.helperTask=1;g.save.helperSupply=0;g.save.helperFeed=0;g.save.yardLines=0;g.rats.timer=1000;
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.pos.set(12.2,0,10.1);
  v.setBed(true);v.model.position.set(16.25,0,6.86);v.model.rotation.y=Math.PI/2;v.sync();g.obstacles.sync();
  h.restoreProgress(0);const stock=g.spawn(0,19.43,6.41,.15);
  stock.body.velocity.setZero();stock.body.angularVelocity.setZero();stock.body.sleep();
  const delivered=g.save.helperDelivered;
  for(let i=0;i<1500&&g.save.helperDelivered===delivered;i++)run.tick(1);
  assert.equal(g.save.helperDelivered,delivered+1,'standard parked XL transporter must not indefinitely block the yard helper');
  assert(v.model.position.distanceTo(new g.T.Vector3(16.25,0,6.86))<.001,'delivery without moving default van');
  // Canonical progress remains stable across the detour: old save positions
  // beyond the outdoor section keep the same location on the hall route.
  const originalYardLength=Math.hypot(19.43-17.1,6.41-6.85)+(17.1-(10.35+1.6));
  const saved=originalYardLength+1.1;h.restoreProgress(saved);
  assert.equal(h.progress,saved);
  assert(Math.abs(h.root.position.x-(10.35+1.6-1.1))<.001&&Math.abs(h.root.position.z-6.85)<.001);
  console.log('PASS: helper completes real delivery with default parked XL van, legacy canonical progress preserved');
  return;
 }
 if(process.argv[2]==='--helper-detour'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,v=g.utility,h=g.helper;
  run.flushLock();run.tick(6);g.save.helperTask=1;g.save.helperSupply=0;g.save.helperFeed=0;g.save.yardLines=0;g.save.collectorOn=0;g.save.chuteAutoOn=0;g.rats.timer=1000;
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.pos.set(12.2,0,10.1);
  v.setBed(true);v.model.position.set(17.5,0,6.85);v.model.rotation.y=0;v.sync();g.obstacles.sync();
  h.restoreProgress(0);
  const stock=g.spawn(0,19.43,6.41,.15);stock.body.velocity.setZero();stock.body.angularVelocity.setZero();stock.body.sleep();
  const delivered=g.save.helperDelivered;
  let gap=Infinity,usedDetour=false;
  for(let i=0;i<2400&&g.save.helperDelivered===delivered;i++){
   run.tick(1);const p=h.root.position,d=new g.T.Vector3(p.x-v.model.position.x,0,p.z-v.model.position.z).applyQuaternion(v.model.quaternion.clone().invert());
   gap=Math.min(gap,Math.max(Math.abs(d.x)-.94,-1.31-d.z,d.z-1.98));usedDetour||=!!h.detour||!!h.offPath;
  }
  assert(usedDetour,'blocked route uses local bypass');
  assert(gap>.45,'walkable detour does not enter physical truck');
  assert.equal(g.save.helperDelivered,delivered+1,'actual helper delivery without moving parked truck; state '+h.state+' at '+h.root.position.toArray()+' p='+h.progress);
  console.log('PASS: helper safely detours around permanently obstructing XL truck and delivers same cargo');
  return;
 }
 if(process.argv[2]==='--helper-vehicle-clearance'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,v=g.utility,h=g.helper;
  run.flushLock();run.tick(8);g.save.helperSupply=0;g.save.helperTask=1;g.save.yardLines=0;g.rats.timer=1000;
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.pos.set(13.1,0,8.8);
  v.setBed(true);v.model.position.set(17.5,0,6.85);v.model.rotation.y=0;v.sync();g.obstacles.sync();
  h.restoreProgress(0);
  const stock=g.spawn(0,19.43,6.41,.15);stock.body.velocity.setZero();stock.body.angularVelocity.setZero();stock.body.sleep();
  const gap=(x,z)=>{
   const d=new g.T.Vector3(x-v.model.position.x,0,z-v.model.position.z).applyQuaternion(v.model.quaternion.clone().invert());
   return Math.max(Math.abs(d.x)-.94,-1.31-d.z,d.z-(v.hasClawBed?1.98:1.31));
  };
  let nearest=Infinity;for(let i=0;i<130;i++){run.tick(1);nearest=Math.min(nearest,gap(h.root.position.x,h.root.position.z));}
  assert.equal(h.cargo,stock);assert(nearest>.45,'helper never intersects parked truck along its route');
  assert(gap(h.root.position.x,h.root.position.z)>.45,'helper must not walk through parked truck');
  assert.equal(h.state,'obstructed');const blocked=h.progress;run.tick(35);assert.equal(h.progress,blocked);
  v.model.position.set(22.8,0,10.1);v.sync();g.obstacles.sync();run.tick(40);assert(h.progress>blocked+.5);assert.equal(h.cargo,stock);
  // Loaded helper can also be parked without losing cargo; an old invalid
  // saved position has to snap to a safe point on its existing route.
  g.save.helperTask=0;h.restoreProgress(0);
  v.model.position.set(19.43,0,6.41);v.model.rotation.y=0;v.sync();g.obstacles.sync();
  run.tick(2);assert(gap(h.root.position.x,h.root.position.z)>.45);assert.equal(h.cargo,stock);
  // The rear of a reversing XL truck may not pass through a paused helper.
  v.model.position.set(16.5,0,6.41);v.model.rotation.y=Math.PI/2;v.sync();g.obstacles.sync();h.restoreProgress(0);
  g.pos.set(16.5,0,8.3);run.face(16.5,.96,6.41);run.byId('action').onclick();assert(v.driving);
  g.keys.add('KeyS');run.tick(115);g.keys.clear();run.tick(25);
  assert(gap(h.root.position.x,h.root.position.z)>.45,'XL rear cannot reverse into helper');
  assert(v.model.position.x>16.5,'truck can still approach instead of being frozen');
  console.log('PASS: helper waits for parked transporter, resumes with same cargo, safe migration of old overlap, actual XL reverse stops before helper');
  return;
 }
 if(process.argv[2]==='--vehicle-graphics'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,v=g.utility;
  run.flushLock();run.tick(4);
  const bb=o=>new g.T.Box3().setFromObject(o,true);
  v.model.position.set(0,0,4);v.model.rotation.y=0;v.sync();
  for(const pickup of [false,true]){
   assert(v.setPickup(pickup));const axle=v.tires.map(t=>t.carrier.position.z);
   v.driving=true;
   assert.deepEqual(v.tires.map(t=>t.carrier.position.z),axle,'axles cannot shift when entering cab');
   v.setExternalView(true);
   assert.deepEqual(v.tires.map(t=>t.carrier.position.z),axle,'axles cannot shift in chase/orbit');
   for(let i=0;i<32;i++){
    for(const t of v.tires)t.carrier.rotation.x=i*Math.PI/16;
    for(const t of v.tires){const b=bb(pickup?t.pickup:t.van);assert(b.min.y>=-.001&&b.min.y<.014,'tyre floor contact: '+b.min.y);}
   }
   v.setExternalView(false);
   if(pickup){assert(v.pickupInterior.visible,'pickup cab has physical roof and pillars');v.setExternalView(true);assert(!v.pickupInterior.visible);}
   v.driving=false;v.setExternalView(false);
  }
  assert(v.setPickup(false));v.setBed(true);
  const deck=g.scene.getObjectByName('Ladezone Anlieferhof · Boden');
  assert(deck&&bb(deck).max.y<.006,'drive-through pad flush with physics floor');
  const cones=[];g.scene.traverse(o=>{if(o.name==='Ladezone · Schutzkegel')cones.push(o)});
  assert.equal(cones.length,0,'obsolete loose traffic cones were removed');
  assert(g.compactStorageFootprints.length>0,'organized exterior stock replaces loose decorations');
  // Actual game entry, orbit selection and backwards driving onto the pad.
  g.save.helper=0;g.fitObstacles(); // park the helper so the test isolates fixed scenery
  v.model.position.set(16.65,0,7.10);v.model.rotation.y=Math.PI/2;v.sync();
  g.pos.set(16.65,0,8.75);run.face(16.65,.96,7.10);run.byId('action').onclick();assert(v.driving);
  run.key('KeyV');run.key('KeyV');assert.equal(g.vehicleCameras.mode,'orbit');
  g.keys.add('KeyS');run.tick(68);g.keys.clear();run.tick(30);
  assert(v.model.position.x>17.74,'XL transporter can back into loading zone');
  // A chase camera clipped by the west hall wall must select a safe outside
  // position, not sit inside the cab or bed.
  const p=new g.T.Vector3(-32.4,0,4);
  const view=g.vehicleCameras.update({position:p,heading:-Math.PI/2},g.camera.aspect,g.cameraClear);
  assert(view.position.distanceTo(p.clone().setY(1.05))>2.1,'wall-safe outside camera must stay outside vehicle');
  console.log('PASS: fixed axles and grounded tyres in all camera modes, pickup cab roof, flush yard deck, removed obsolete cones, actual XL reversing, wall-safe outside view');
  return;
 }
 if(process.argv[2]==='--depot-console'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  assert(g.depotPanel.distanceTo(g.depotControl)>3,'console must not stand in actual loading bay');
  g.pos.set(g.depotPanel.x,0,g.depotPanel.z-1.65);run.face(g.depotPanel.x,g.depotPanel.y,g.depotPanel.z);
  const start=g.liveStock();run.byId('action').onclick();
  assert.equal(g.liveStock()-start,14,'physical moved console still calls the delivery');
  assert(g.obstacles.allows(g.depotControl.x,g.depotControl.z,.30));
  assert(!g.obstacles.allows(g.depotPanel.x,g.depotPanel.z,.30),'console solid outside driving lane');
  console.log('PASS: moved depot console physically outside full truck loading area; actual interaction and delivery still work');
  return;
 }
 if(process.argv[2]==='--vehicle-entry-target'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  const v=g.utility;g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|'));
  v.model.position.set(-20,0,-8);v.model.rotation.y=0;v.sync();
  g.pos.set(-20,0,-11.35);run.face(-15,1,-8);assert(!g.utilityAimed(),'look next to vehicle');
  run.face(-20,.96,-8);assert(g.utilityAimed(),'vehicle front reachable although center more than 3m away');
  run.byId('action').onclick();assert(v.driving,'actual entry action');run.byId('action').onclick();assert(!v.driving);
  // Old saved positions can be inside a parked van. The carton station
  // remains operable when looking outward, instead of entering the van.
  g.save.cartonAutoOn=0;
  for(let i=0;i<3;i++)assert(g.depositPaper(g.spawn(5,-4.3,-5.95,.6)));
  run.tick(20);v.model.position.set(-4.3,0,-3.75);v.sync();
  g.pos.set(-4.3,0,-3.75);run.face(-4.3,.77,-5.95);
  assert(!g.utilityAimed());run.byId('action').onclick();assert(g.paperLine.running&&!v.driving);
  run.tick(135);assert.equal(g.paperLine.load.length,0);
  console.log('PASS: exact visible vehicle hull interaction at reach; missing target and outward station ray do not enter');
  return;
 }
 if(process.argv[2]==='--carton-feed-geometry'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  g.save.cartonAutoOn=0;g.save.helperTask=0;g.save.collectorOn=0;
  const cargo=[];
  for(const k of [5,5,5]){const s=g.spawn(k,-4.3,-5.9,.5);assert(g.depositPaper(s));cargo.push(s);}
  run.tick(22);
  const getBoxes=()=>cargo.map(s=>new g.T.Box3().setFromObject(s.mesh,true));
  const check=(boxes,level)=>{
   for(const [i,b] of boxes.entries()){
    assert(Math.abs(b.min.y-level)<.018,'carton must rest on feed bed: '+b.min.y);
    for(const a of boxes.slice(0,i)){
     const depths=['x','y','z'].map(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k]));
     assert(depths.some(d=>d<=.001),'carton geometry intersects its neighbour');
    }
   }
  };
  check(getBoxes(),.7125);const before=g.save.cash;
  assert(g.launchPaper());run.tick(48);check(getBoxes(),.7125);
  run.tick(100);assert(cargo.every(s=>s.gone));assert.equal(g.save.cash-before,12);
  cargo.length=0;
  for(const k of [7,2,5]){const s=g.spawn(k,-4.3,-5.9,.5);assert(g.depositPaper(s,true));cargo.push(s);}
  run.tick(22);check(getBoxes(),.7125);const mixed=g.save.cash;
  assert(g.launchPaper());run.tick(48);check(getBoxes(),.7125);
  run.tick(100);assert(cargo.every(s=>s.gone));assert.equal(g.save.cash-mixed,5);
  console.log('PASS: cardboard, thin paper and wide accidental mis-sort remain supported and separated on feed and conveyor; payout and penalty retained');
  return;
 }
 if(process.argv[2]==='--long-shift-stock'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  g.save.auto=0;g.save.helperTask=0;g.save.collectorOn=0;g.rats.timer=1000;
  const initial=g.liveStock(),cash=g.save.cash,sold=g.save.sold,metal=g.save.earnedMetal;
  for(let batch=0;batch<40;batch++){
   for(let i=0;i<15;i++){const piece=g.spawn(0,0,-4,1);assert(g.deposit(piece));}
   run.tick(18);g.beginPress(true);assert(g.state().cycle>0);
   run.tick(55);assert.equal(g.state().load.length,0);
  }
  assert.equal(g.save.cash-cash,3000);
  assert.equal(g.save.sold-sold,600);assert.equal(g.save.earnedMetal-metal,600);
  assert(g.liveStock()<=initial+2,'completed scrap is no longer live');
  assert(g.items.length<=365,'retired metal must not grow the object table: '+g.items.length);
  console.log('PASS: 600 parts through real press cycles; indexed stock '+g.items.length+', live stock '+g.liveStock()+', earnings exact');
  return;
 }
 if(process.argv[2]==='--walking-cameras'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;run.flushLock();run.tick(2);
  const button=run.byId('vehicleCamera'),cross=run.byId('cross');
  assert(!button.hidden&&button.textContent.includes('Ich-Perspektive'));
  assert.equal(g.walkCameras.mode,'first');assert.equal(g.vehicleView(),g.camera);assert(!g.walkAvatar.root.visible);
  g.pos.set(0,0,2);g.aim(0,-.12);run.tick(3);
  const aim=g.camera.getWorldDirection(new g.T.Vector3()),yaw=g.cameraYaw();
  const slot=g.toolInventory.slots.indexOf('magnet')+1;run.key('Digit'+slot);run.tick(17);
  const device=g.viewmodel.getObjectByName('Handmagnet');assert(device.visible&&g.state().tool);
  const original=device.getWorldPosition(new g.T.Vector3()),hand=g.gloves[0].getWorldPosition(new g.T.Vector3());
  run.key('KeyV');run.tick(2);
  assert.equal(g.walkCameras.mode,'chase');assert.equal(g.vehicleView(),g.walkCameras.camera);
  assert(g.walkAvatar.root.visible&&g.viewmodel.visible&&device.visible);
  assert(device.getWorldPosition(new g.T.Vector3()).distanceTo(original)<.015);
  assert(g.gloves[0].getWorldPosition(new g.T.Vector3()).distanceTo(hand)<.015);
  assert(g.camera.getWorldDirection(new g.T.Vector3()).distanceTo(aim)<1e-6&&g.cameraYaw()===yaw);
  assert(!cross.hidden&&Number.isFinite(parseFloat(cross.style.left)));
  const beforeWalk=g.pos.clone(),chase=g.vehicleView().position.clone();
  g.keys.add('KeyW');run.tick(20);g.keys.clear();assert(g.pos.distanceTo(beforeWalk)>.2);
  assert(g.vehicleView().position.distanceTo(chase)>.2,'chase follows actual worker');
  g.look(40,12);run.tick(2);assert.notEqual(g.cameraYaw(),yaw,'chase keeps ordinary mouse aiming');
  button.onclick();run.tick(2);assert.equal(g.walkCameras.mode,'orbit');
  const bodyYaw=g.cameraYaw(),bodyAim=g.camera.getWorldDirection(new g.T.Vector3()),before=g.vehicleView().position.clone();
  assert(cross.hidden);g.look(240,45);run.tick(2);assert(g.vehicleView().position.distanceTo(before)>.25);
  assert.equal(g.cameraYaw(),bodyYaw);assert(g.camera.getWorldDirection(new g.T.Vector3()).distanceTo(bodyAim)<1e-6);
  const target=g.pos.clone().add(new g.T.Vector3(0,1.18,0)),d=g.vehicleView().position.distanceTo(target);
  run.byId('view').fire('wheel',{deltaY:300});run.tick(2);assert(g.vehicleView().position.distanceTo(target)>d);
  const active=g.state().active,mag=g.state().mag.length;
  for(const click of [0,2])run.byId('view').onpointerdown({pointerType:'mouse',button:click,pointerId:1,clientX:30,clientY:30,preventDefault(){}});
  assert(g.state().active===active&&g.state().mag.length===mag,'orbit clicks cannot toggle/release the collector');
  assert(g.walkAvatar.root.visible&&device.visible);
  // From the front, the actual held collector is framed, and the body
  // sleeves join the same animated glove rig instead of a floating prop.
  g.walkCameras.look(600,0,.005);run.tick(2);const orbit=g.vehicleView();
  const toolScreen=device.getWorldPosition(new g.T.Vector3()).project(orbit);
  assert(Math.abs(toolScreen.x)<1&&Math.abs(toolScreen.y)<1&&Math.abs(toolScreen.z)<1);
  const sleeves=g.walkAvatar.root.children.filter(o=>o.name==='Spieler · Oberärmel');
  for(const [i,arm] of sleeves.entries()){
   const end=arm.localToWorld(new g.T.Vector3(0,.5,0)),cuff=g.gloves[i].localToWorld(new g.T.Vector3(0,-.065,.37));
   assert(end.distanceTo(cuff)<.04,'external work-jacket sleeve meets the real glove');
  }
  button.onclick();run.tick(3);assert.equal(g.walkCameras.mode,'first');assert.equal(g.vehicleView(),g.camera);assert(!g.walkAvatar.root.visible&&!cross.hidden&&device.visible);
  // Camera switches never affect the actor's physical collision pose.
  const p=new g.T.Vector3(9,1,1),outside=new g.T.Vector3(14,3,1),safe=g.walkCameraClear(p,outside);
  assert(safe.x<10.35&&safe.x>9,'walking external camera clips before the hall barrier');
  const machineNear=new g.T.Vector3(0,1.5,-4),machineFar=new g.T.Vector3(0,1.5,-8);
  const machineSafe=g.walkCameraClear(machineNear,machineFar);
  assert(machineSafe.z>-6.2,'walking external camera clips before real press envelope');
  const mobile=await boot(new Map(),()=>.43,'?playtest=1&touch=1'),m=mobile.runtime;
  mobile.byId('vehicleCamera').onclick();mobile.tick(2);assert.equal(m.walkCameras.mode,'chase');
  mobile.byId('vehicleCamera').onclick();mobile.tick(2);const mp=m.vehicleView().position.clone(),myaw=m.cameraYaw();m.look(100,80);mobile.tick(2);
  assert.equal(m.walkCameras.mode,'orbit');assert(m.vehicleView().position.distanceTo(mp)>.2&&m.cameraYaw()===myaw);assert.equal(mobile.lockCalls.length,0);
  mobile.byId('vehicleCamera').onclick();mobile.tick(3);assert.equal(m.walkCameras.mode,'first');
  console.log('PASS: walking first-person, camera button/chase follow and unchanged aim, independent orbit look/zoom/click safety, actual equipped tool and visible worker, wall clip, mobile cycle');
  return;
 }
 if(process.argv[2]==='--vehicle-cameras'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;run.flushLock();
  run.tick(4);const button=run.byId('vehicleCamera'),v=g.utility;
  assert(!button.hidden,'camera control available on foot');
  v.model.position.set(14.5,0,6.85);v.model.rotation.y=-Math.PI/2;v.sync();
  g.pos.set(14.5,0,8.75);run.face(14.5,.96,6.85);run.byId('action').onclick();run.tick(3);
  assert(v.driving&&!button.hidden);assert.equal(g.vehicleCameras.mode,'cab');
  assert.equal(g.vehicleView(),g.camera);assert(!g.viewmodel.visible);assert(v.model.getObjectByName('Fahrer · Lenkradgriffe').visible);assert(v.vanCab.visible&&!v.parkedVan.visible);
  run.key('KeyV');run.tick(2);assert.equal(g.vehicleCameras.mode,'chase');
  const chase=g.vehicleView();assert.notEqual(chase,g.camera);assert(chase.position.distanceTo(v.model.position)>3);
  assert(v.parkedVan.visible&&!v.vanCab.visible&&!g.viewmodel.visible);
  const oldVehicle=v.model.position.clone(),oldCamera=chase.position.clone();
  g.keys.add('KeyW');run.tick(24);g.keys.clear();assert(v.model.position.distanceTo(oldVehicle)>.1);
  assert(chase.position.distanceTo(oldCamera)>.1,'chase follows vehicle');
  button.onclick();run.tick(2);assert.equal(g.vehicleCameras.mode,'orbit');
  const before=g.vehicleView().position.clone();g.look(270,70);run.tick(2);
  assert(g.vehicleView().position.distanceTo(before)>.3,'orbit rotates and elevates');
  assert(v.driving,'orbit rotation must not exit vehicle');
  const dist=g.vehicleView().position.distanceTo(v.model.position);
  run.byId('view').fire('wheel',{deltaY:300});run.tick(2);
  assert(g.vehicleView().position.distanceTo(v.model.position)>dist,'wheel zoom');
  run.byId('view').onpointerdown({pointerType:'mouse',button:0,pointerId:1,clientX:40,clientY:40,preventDefault(){}});
  assert(v.driving,'orbit pointer press cannot eject');
  run.tick(50);button.onclick();run.tick(2);assert.equal(g.vehicleCameras.mode,'cab');
  assert(v.vanCab.visible&&!g.viewmodel.visible&&v.model.getObjectByName('Fahrer · Lenkradgriffe').visible);run.byId('action').onclick();run.tick(3);
  assert(!v.driving&&!button.hidden&&g.viewmodel.visible&&!run.byId('cross').hidden);
  assert(v.setPickup(true));g.pos.set(v.model.position.x,0,v.model.position.z+1.6);run.face(v.model.position.x,.96,v.model.position.z);
  run.byId('action').onclick();assert(v.driving&&v.isPickup);
  run.key('KeyV');run.tick(2);assert(v.parkedPickup.visible&&!v.pickupHood.visible);
  run.key('KeyV');run.tick(2);assert.equal(g.vehicleCameras.mode,'orbit');
  run.byId('action').onclick();run.tick(4);assert(!v.driving&&!button.hidden&&v.parkedPickup.visible);
  // Real crane controls and projection in all three modes.
  const c=g.crane;g.pos.set(c.panel.x,0,c.panel.z+1.88);run.face(c.panel.x,c.panel.y,c.panel.z);run.byId('action').onclick();run.tick(4);
  assert(c.working&&!button.hidden);
  for(const mode of ['chase','orbit','cab']){
   button.onclick();run.tick(3);assert.equal(g.vehicleCameras.mode,mode);
   assert.equal(g.vehicleView(),mode==='cab'?g.craneCam:g.vehicleCameras.camera);
   const cross=run.byId('cross');assert(Number.isFinite(parseFloat(cross.style.left))&&Number.isFinite(parseFloat(cross.style.top)));
  }
  const target=new g.T.Vector3(9,1,1),outside=new g.T.Vector3(14,3,1),safe=g.cameraClear(target,outside);
  assert(safe.x<10.35&&safe.x>9,'external camera clips before hall wall');
  run.byId('action').onclick();run.tick(4);assert(!c.working&&!button.hidden&&g.viewmodel.visible);
  const claw=g.bulkLoader;g.pos.set(claw.panel.x,0,claw.panel.z+1.88);run.face(claw.panel.x,claw.panel.y,claw.panel.z);
  run.byId('action').onclick();run.tick(3);assert(!button.hidden);button.onclick();run.tick(3);
  assert.equal(g.vehicleCameras.mode,'chase');assert.equal(g.vehicleView(),g.vehicleCameras.camera);
  button.onclick();run.tick(3);assert.equal(g.vehicleCameras.mode,'orbit');
  run.byId('action').onclick();run.tick(4);assert(!button.hidden&&g.viewmodel.visible);
  // Touch button and swipe: no pointer lock and no accidental interaction.
  const mobile=await boot(new Map(),()=>.43,'?playtest=1&touch=1'),m=mobile.runtime;
  m.utility.model.position.set(18,0,7.5);m.utility.sync();
  m.pos.set(18,0,9.4);mobile.face(18,.96,7.5);mobile.byId('action').onclick();mobile.tick(4);
  const cam=mobile.byId('vehicleCamera');cam.onclick();cam.onclick();mobile.tick(3);
  const pos=m.vehicleView().position.clone();m.look(100,80);mobile.tick(2);
  assert.equal(m.vehicleCameras.mode,'orbit');assert(m.vehicleView().position.distanceTo(pos)>.2);assert(m.utility.driving);assert.equal(mobile.lockCalls.length,0);
  console.log('PASS: PC cab/chase/orbit and zoom, active full cab model, camera follows movement, no accidental exit, real crane camera projection, collision clip, mobile orbit control');
  return;
 }
 if(process.argv[2]==='--dock-status'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.42,'?playtest=1'),g=run.runtime;
  const move=(l,side)=>{const {x,z}=l.dock;g.pos.set(x+side*2.5,0,z+2);run.face(x+side*2.5,1.1,z);};
  const consoleAt=(l,delivery)=>{const {x,z}=l.dock;let panel;g.scene.traverse(obj=>{if(obj.name===(delivery?'LIEFERUNG':'START / STOPP')+' · Statuspult'&&Math.abs(obj.position.x-(x+(delivery?2.5:-2.5)))<.001&&Math.abs(obj.position.z-z)<.001)panel=obj;});assert(panel);return panel.userData;};
  const a=g.lines[0],a2=g.lines[1],c=g.lines[8];
  move(a,1);run.tick(14);assert.equal(consoleAt(a,true).status,'BEREIT');
  g.pos.set(a.dock.x,0,a.dock.z);run.tick(14);assert.equal(consoleAt(a,true).status,'GESPERRT');
  move(a,1);run.tick(10);assert.equal(consoleAt(a,true).status,'BEREIT');
  const cash=g.save.cash;run.byId('action').onclick();run.tick(10);
  assert.equal(g.padStock(a).length,8);assert.equal(consoleAt(a,true).status,'LIEFERUNG');
  move(a2,1);run.tick(10);assert.equal(consoleAt(a2,true).status,'WARTEN');assert(/^[0-9]+ s$/.test(consoleAt(a2,true).detail));
  move(a,-1);run.tick(84);assert.equal(consoleAt(a,true).status,'GESPERRT');
  assert.equal(consoleAt(a,false).status,'START');
  run.byId('action').onclick();run.tick(25);assert.equal(consoleAt(a,false).status,'LÄUFT');
  run.tick(190);assert.equal(g.padStock(a).length,6);assert(g.save.cash>cash);assert.equal(consoleAt(a,false).status,'START');
  move(c,1);run.tick(12);assert.equal(consoleAt(c,true).status,'BEREIT');
  g.spawn(0,c.dock.x,c.dock.z,.32);run.tick(10);assert.equal(consoleAt(c,false).status,'GESTÖRT');
  console.log('PASS: actual A1 delivery/processing controls, real obstruction and A2 shared cooldown, C3 wrong material status, unchanged sales');
  return;
 }
 if(process.argv[2]==='--late-economy'){
  releaseAudio();releaseLateSound();
  const storage=new Map(),run=await boot(storage,()=>.42,'?playtest=1'),g=run.runtime;
  const action=(i,side)=>{
   const {x,z}=g.lines[i].dock;g.pos.set(x+side*2.5,0,z+2);run.face(x+side*2.5,1.1,z);
   run.byId('action').onclick();
  };
  assert(g.acceptJob(g.save,1));const balance=g.save.cash,oldJobs=g.save.jobsDone;
  action(0,1);action(0,-1);run.tick(212);
  assert.equal(g.save.jobMetal,2,'the ordinary metal contract must credit sold parts');
  // Process the same delivery in three manual batches, once per actual sale.
  action(0,-1);run.tick(180);assert.equal(g.save.jobMetal,4);
  action(0,-1);run.tick(180);assert.equal(g.save.jobsDone,oldJobs+1);assert.equal(g.save.job,0);
  assert.equal(g.save.cash-balance,g.save.salesA1+19);
  assert(g.acceptJob(g.save,5)); // Named depot press contract: ramp B1 is not the press.
  action(3,1);action(3,-1);run.tick(400);assert.equal(g.save.jobMetal,0);
  // Stage real queue items then start both industrial lines, the car press, and the depot press.
  for(const [line,kind] of [[g.fiberLine,5],[g.plasticLine,6]]){
   for(let i=0;i<3;i++){const item=g.spawn(kind,line.point.x,line.point.z,.3);assert(g.restoreResidue(line,item));g.phys.removeBody(item.body);}
   g.useResidue(line);assert(line.running);
  }
  const wreck=g.spawn(8,g.carBay.x,g.carBay.z,.6);g.handleCarPress();assert(g.carState()[0]>0);
  const depotItem=g.spawn(0,42.8,6,.4);assert(g.restoreDepotMetal(depotItem));g.phys.removeBody(depotItem.body);
  g.depotPress.startNow();
  run.tick(50);assert(g.depotPress.running);
  const before=[g.fiberLine.progress,g.plasticLine.progress,g.carState()[0],g.depotPress.progress];
  const cash=g.save.cash,raw=g.works.stock.slice(),cars=g.save.carsProcessed,plastic=g.save.plasticProcessed,paper=g.save.earnedPaper;
  g.persist();
  const restored=await boot(storage,()=>.42,'?playtest=1'),r=restored.runtime;
  assert(r.fiberLine.running&&r.plasticLine.running&&r.carState()[1]&&r.depotPress.running);
  const after=[r.fiberLine.progress,r.plasticLine.progress,r.carState()[0],r.depotPress.progress];
  for(let i=0;i<4;i++)assert(Math.abs(before[i]-after[i])<.00001,[before,after]);
  assert.equal(r.save.cash,cash);
  restored.tick(240);
  assert(!r.fiberLine.running&&!r.plasticLine.running&&!r.carState()[1]&&!r.depotPress.running);
  assert.equal(r.save.carsProcessed,cars+1);
  assert.equal(r.save.earnedPaper,paper+3);assert.equal(r.save.plasticProcessed,plastic+3);
  assert.deepEqual(Array.from(r.works.stock.slice(0,3)),[raw[0]+5,raw[1]+3,raw[2]+5]);
  const paid=r.save.cash;r.persist();
  const twice=await boot(storage,()=>.42,'?playtest=1');twice.tick(250);
  assert.equal(twice.runtime.save.cash,paid);
  assert.equal(twice.runtime.save.carsProcessed,cars+1);
  console.log('PASS: normal ramp contracts, dedicated source restrictions, four live machine cycles restored with one-time payouts');
  return;
 }
 if(process.argv[2]==='--robot-audio'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,m=g.mix;await m.decoding;run.flushLock();
  assert.equal(m.buffers.size,52);assert.equal(g.robots.length,5);
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.yardLines=0;g.rats.timer=1e7;g.pets.timer=1e7;
  // Empty hall with accessible real stock, not mocked robot positions.
  for(const [x,z] of [[3.5,-12.5],[3,-15],[6,-15.5],[8.5,-16],[4,-17],[1.5,-14.5]]) {
   const scrap=g.spawn(5,x,z,.15);scrap.body.velocity.setZero();scrap.body.angularVelocity.setZero();scrap.body.sleep();
  }
  g.pos.set(2.6,0,-9.5);g.aim(0,0);
  g.save.collectorOn=0;run.tick(6);
  const gain=id=>m.driveLoops.get('robot_'+id)?.speed??0;
  assert(g.robots.every(b=>!gain(b.id)));
  const playing=[];const original=m.play.bind(m);m.play=(key,gain,pan,rate)=>{if(key.startsWith('robot_'))playing.push([key,gain,pan,rate]);return original(key,gain,pan,rate);};
  g.save.collectorOn=1;
  const moved=new Set(),audible=new Set();
  for(let i=0;i<360;i++){
   const before=g.robots.map(bot=>bot.point.clone());
   run.tick(1);
   for(const [index,bot] of g.robots.entries()){
    const travel=Math.hypot(bot.point.x-before[index].x,bot.point.z-before[index].z);
    if(travel>.002){moved.add(bot.id);if(gain(bot.id)>0)audible.add(bot.id);}
    else assert.equal(gain(bot.id),0,'stopped/blocked robot must fade to zero');
   }
   assert(g.robots.reduce((sum,b)=>sum+gain(b.id),0)<=.86,'fleet gain budget');
   if(audible.size>=3&&playing.some(a=>a[0]==='robot_pickup')&&playing.some(a=>a[0]==='robot_drop'))break;
  }
  assert(moved.size>=3&&audible.size>=3,'real nearby robots moved and sounded');
  assert(playing.some(a=>a[0]==='robot_pickup'),'actual pickup cue');
  assert(playing.some(a=>a[0]==='robot_drop'),'actual drop cue');
  g.pos.set(-30,0,20);run.tick(2);assert(g.robots.every(b=>!gain(b.id)),'far robots must be silent');
  g.save.collectorOn=0;run.tick(20);assert(g.robots.every(b=>!gain(b.id)));
  // All five may be within earshot at once. Distinct reusable sources,
  // different stereo positions, normalized combined gain, no repeating cues.
  const all=g.robots.map(b=>({id:b.id,speed:5.1,gain:1,pan:b.id*.35-.7}));
  m.robotFleet(all);
  const loopCount=m.driveLoops.size;
  assert(g.robots.every(b=>gain(b.id)>0));
  assert(new Set(g.robots.map(b=>m.driveLoops.get('robot_'+b.id).source)).size===5);
  assert(g.robots.reduce((sum,b)=>sum+gain(b.id),0)<=.82+1e-9);
  assert.equal(m.driveLoops.get('robot_0').stereo.pan.value,-.7);
  assert.equal(m.driveLoops.get('robot_4').stereo.pan.value,.7);
  m.robotFleet(all);assert.equal(m.driveLoops.size,loopCount);
  run.byId('pauseButton').onclick();assert(g.robots.every(b=>gain(b.id)===0&&m.driveLoops.get('robot_'+b.id).level.gain.value===0));
  run.byId('resume').onclick();m.robotFleet(all);
  run.byId('mute').onclick();assert(g.robots.every(b=>gain(b.id)===0));
  m.robotFleet(all);assert(g.robots.every(b=>gain(b.id)===0),'muted fleet stays silent');
  run.byId('mute').onclick();m.robotFleet(all);assert(g.robots.every(b=>gain(b.id)>0));
  run.document.hidden=true;run.dispatchDoc('visibilitychange');assert(g.robots.every(b=>gain(b.id)===0));
  console.log('PASS: actual collector motion, blocked/idle silence, pickup/drop transitions, far fade, five distinct limited/panned reusable motors, pause/mute/visibility silence');
  return;
 }
 if(process.argv[2]==='--detail-audio'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,m=g.mix;await m.decoding;run.flushLock();
  assert.equal(m.buffers.size,52);
  for(const [x,z,h,surface] of [[0,0,0,'step_'],[-21,0,.6,'scrap_step_'],[17,6.85,0,'asphalt_step_'],[13,10.6,0,'step_'],[53,-40,0,'asphalt_step_'],[34,-40,0,'step_']]){
   assert.equal(g.stepSurface(x,z,h),surface,JSON.stringify([x,z,h]));
  }
  // Isolate real walk/drive controls from background delivery and helper.
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.save.helperTask=0;g.save.yardLines=0;g.rats.timer=1000;g.pets.timer=1000;
  const footsteps=()=>audioPlays.filter(k=>k.includes('step_'));
  g.pos.set(-25,0,15);g.aim(0,0);const count=footsteps().length;
  g.keys.add('KeyW');run.tick(45);g.keys.clear();assert(footsteps().length>count);
  const stopped=footsteps().length;run.tick(75);assert.equal(footsteps().length,stopped,'standing has no footsteps');
  g.pos.set(-25,0,-23.95);g.aim(0,0);g.keys.add('KeyW');run.tick(120);g.keys.clear();
  assert.equal(footsteps().length,stopped,'held input against wall has no footsteps');
  const v=g.utility;
  function enter(pickup){
   assert(v.setPickup(pickup));v.model.position.set(13.9,0,6.85);v.model.rotation.y=-Math.PI/2;v.speed=0;v.sync();
   g.pos.set(13.9,0,8.7);run.face(13.9,.96,6.85);run.byId('action').onclick();run.tick(3);assert(v.driving);
  }
  enter(false);
  const before=v.model.position.clone();
  g.keys.add('KeyW');run.tick(32);g.keys.clear();assert(v.model.position.distanceTo(before)>.2);
  assert(m.driveLoops.get('electric').speed>0);assert(m.driveLoops.get('vehicle_tire').speed>0);
  run.tick(120);assert.equal(m.driveLoops.get('electric').speed,0);assert.equal(m.driveLoops.get('vehicle_tire').speed,0);
  run.byId('action').onclick();assert(!v.driving);
  enter(true);g.keys.add('KeyW');run.tick(32);g.keys.clear();
  assert(m.driveLoops.get('pickup').speed>0);assert.equal(m.driveLoops.get('electric').speed,0);
  assert(m.driveLoops.get('vehicle_tire').speed>0);
  run.byId('pauseButton').onclick();assert.equal(m.driveLoops.get('pickup').speed,0);assert.equal(m.driveLoops.get('vehicle_tire').speed,0);
  run.byId('resume').onclick();run.tick(100);run.byId('action').onclick();assert(!v.driving);
  // Each motion sound has one reusable source. Mute / visibility / pause
  // cannot leave a running texture with a stale positive gain.
  m.rigMotion(2,3,1,.6,.7,.3,-.4,true);const loops=m.driveLoops.size;
  for(const key of ['crane_drive','crane_hoist','crane_slew'])assert(m.driveLoops.get(key).speed>0);
  assert.equal(m.driveLoops.get('crane_hoist').stereo.pan.value,-.4);
  m.rigMotion(2,3,1,.6,.7,.3,-.4,true);assert.equal(m.driveLoops.size,loops);
  m.rigMotion(0,0,0);for(const key of ['crane_drive','crane_hoist','crane_slew'])assert.equal(m.driveLoops.get(key).speed,0);
  console.log('PASS: real distance-triggered walking, wall and idle silence, road/pile material cues, transporter and pickup engine/tire distinction, reusable crane loops, spatial pan, pause silence');
  return;
 }
 if(process.argv[2]==='--outdoor-audio'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,m=g.mix;
  await m.decoding;run.flushLock();g.save.yardLines=0;
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  for(const item of g.items){item.gone=true;item.mesh.visible=false;}
  g.rats.timer=1000;
  const sounds=[];const original=m.play.bind(m);m.play=(key,gain,pan,rate)=>{sounds.push({key,gain,pan,rate});return original(key,gain,pan,rate);};
  const rig=g.crane;
  g.pos.set(rig.panel.x,0,rig.panel.z+1.88);run.face(rig.panel.x,rig.panel.y,rig.panel.z);
  run.byId('action').onclick();assert(rig.working);
  run.byId('tool').onclick();assert(rig.boomMode);
  rig.reach=7.5;rig.sync();run.tick(30);
  sounds.length=0;const head=rig.head.position.clone();
  g.keys.add('KeyW');run.tick(55);g.keys.clear();
  assert(rig.head.position.distanceTo(head)<1e-5,'boom physically stationary at hard stop');
  assert.equal(m.driveLoops.get('crane_slew')?.speed??0,0,'blocked boom must not make movement sounds');
  // Actual vertical motion (no keyboard input) must produce the hydraulic cue.
  sounds.length=0;run.byId('drop').onclick();assert(rig.powered);const y=rig.height;run.tick(18);
  assert(rig.height<y-.5);assert(m.driveLoops.get('crane_hoist')?.speed>0,'actual hoist motion plays dedicated sample');
  run.tick(65);assert.equal(m.driveLoops.get('crane_hoist')?.speed,0,'hoist limit is silent');
  // The game uses the crane camera as the listener, not the old on-foot view.
  rig.camera(g.craneCam);const right=new g.T.Vector3(1,0,0).applyQuaternion(g.craneCam.quaternion);
  const source=g.craneCam.position.clone().addScaledVector(right,3);
  sounds.length=0;g.emit('tick_0',source,1);
  assert(sounds.at(-1).pan>.65,'sound to the crane-cab right must pan right');
  assert(sounds.at(-1).gain>.48&&sounds.at(-1).gain<.54);
  sounds.length=0;g.emit('tick_0',new g.T.Vector3(17,1,6),.8);
  assert.equal(sounds.length,0,'distant yard sound must not occupy an audible voice');
  run.byId('action').onclick();assert(!rig.working);
  m.interrupt();
  // Start and stop real outdoor production lines at the green control panels
  // in each of the three available areas. The in-flight machine clip is owned
  // by its cycle and stops immediately, not when its WAV would have ended.
  for(const [id,clip] of [[0,'press_manual'],[3,'press_auto'],[6,'press_auto_1']]){
   m.interrupt();
   const l=g.lines[id],d=l.dock;const stock=g.spawn(0,d.x,d.z,.16);
   stock.body.velocity.setZero();stock.body.angularVelocity.setZero();stock.body.sleep();
   g.pos.set(d.x-2.5,0,d.z+1.65);run.face(d.x-2.5,1.14,d.z);
   run.byId('action').onclick();assert(g.save.yardLines&(1<<l.id));run.tick(18);
   const pressVoice=()=>[...m.voices.keys()].find(n=>n.buffer.name.endsWith('/'+clip+'.wav'));
   assert(pressVoice(),'production sample started in area '+l.tier);
   run.byId('action').onclick();assert(!(g.save.yardLines&(1<<l.id)));
   assert(!pressVoice(),'stopped production must cancel its sample immediately in area '+l.tier);
   // Re-enable the line and leave before the machine has completed: its
   // positional clip must no longer occupy one of the nearby voice slots.
   run.tick(60);run.byId('action').onclick();run.tick(18);assert(pressVoice());
   g.pos.set(-20,0,4);run.tick(3);assert(!pressVoice(),'leaving area stops far machine audio');
   g.pos.set(d.x-2.5,0,d.z+1.65);run.face(d.x-2.5,1.14,d.z);
   if(g.save.yardLines&(1<<l.id))run.byId('action').onclick();
   assert(!(g.save.yardLines&(1<<l.id)));
  }
  console.log('PASS: blocked boom silence, real hoist sound, cab spatial panning, far-yard silence, green-panel machine start/stop and positional fade in A/B/C');
  return;
 }
 if(process.argv[2]==='--audio-lifecycle'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime,m=g.mix;
  await m.decoding;run.document.hidden=false;run.flushLock();
  // Seed active effects to drive actual user-facing pause/visibility handlers
  // without needing to navigate to all three separate machines in one frame.
  const startEffects=()=>{m.wheels(2,.02);m.drive(3,false);m.rigMotion(3,2,1);m.belt(.11);m.play('press_manual');};
  const silent=()=>{
   assert.equal(m.cartGain.gain.value,0);
   assert.equal(m.driveLoops.get('electric').level.gain.value,0);
   for(const key of ['vehicle_tire','crane_drive','crane_hoist','crane_slew'])assert.equal(m.driveLoops.get(key).level.gain.value,0,key);
   assert.equal(m.beltLoop.gain.value,0);
   assert.equal(m.playing,0);
  };
  startEffects();assert(m.cartGain.gain.value>0);assert(m.playing>0);
  run.document.hidden=true;run.dispatchDoc('visibilitychange');silent();
  m.play('step_0');assert.equal(m.playing,0);assert.equal(m.master.gain.value,0);
  run.document.hidden=false;run.dispatchDoc('visibilitychange');assert(m.master.gain.value>0);silent();
  startEffects();run.byId('pauseButton').onclick();silent(); // no animation frame required
  run.byId('resume').onclick();startEffects();m.context.state='suspended';
  m.drive(0,false);m.wheels(0);m.belt(0);assert.equal(m.cartGain.gain.value,0);assert.equal(m.driveLoops.get('electric').level.gain.value,0);assert.equal(m.beltLoop.gain.value,0);
  run.document.hidden=true;run.dispatchDoc('visibilitychange');silent();
  run.document.hidden=false;run.dispatchDoc('visibilitychange');run.key('KeyW');
  assert.equal(m.context.state,'running');silent();
  startEffects();run.byId('mute').onclick();assert.equal(m.master.gain.value,0);assert.equal(m.playing,0);
  run.byId('mute').onclick();assert(m.master.gain.value>0);
  startEffects();run.dispatchWindow('pagehide');silent();assert.equal(m.master.gain.value,0);
  run.dispatchWindow('pageshow');assert(m.master.gain.value>0);
  console.log('PASS: actual game pause, hidden tab, pagehide, mute, and audio context recovery without stale effects');
  return;
 }
 if(process.argv[2]==='--pointer-lock-resume'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;
  const click=id=>run.byId(id).onclick();
  const resume=(old)=>{assert.equal(run.lockCalls.length,old+1);assert.equal(run.document.pointerLockElement,run.byId('view'));assert.equal(run.lockCalls.at(-1).length,0);run.flushLock();assert(!g.paused());const y=g.cameraYaw();run.mouse(15);assert.notEqual(g.cameraYaw(),y);};
  run.flushLock();assert.equal(run.lockCalls.length,1);
  assert(g.aimFirstTerminal());g.openShop();assert(run.byId('shop').open);assert.equal(run.document.pointerLockElement,null);
  let old=run.lockCalls.length;click('close');resume(old);
  click('pauseButton');run.flushLock();assert(run.byId('pause').open);
  run.byId('settings').showModal();old=run.lockCalls.length;click('settingsBack');assert.equal(run.lockCalls.length,old);assert(run.byId('pause').open);
  click('resume');resume(old);
  run.key('KeyQ');assert(run.byId('quickMenu').open);old=run.lockCalls.length;
  click('quickAchievements');assert.equal(run.lockCalls.length,old);assert(run.byId('achievements').open);
  click('achievementBack');resume(old);
  for(const [open,close] of [['planButton','closePlan']]){
   click(open);old=run.lockCalls.length;click(close);resume(old);
  }
  run.byId('works').showModal();run.document.exitPointerLock();run.flushLock();old=run.lockCalls.length;click('workClose');resume(old);
  run.key('KeyQ');old=run.lockCalls.length;run.byId('quickMenu').fire('cancel');resume(old);
  click('pauseButton');old=run.lockCalls.length;click('toMenu');assert.equal(run.lockCalls.length,old);assert(!run.byId('overlay').hidden);
  run.byId('settings').showModal();click('settingsBack');assert.equal(run.lockCalls.length,old);
  // Simulate a browser refusing lock on a gesture. Normal cursor movement
  // over the view must still resume looking without another click.
  const free=await boot(new Map(),()=>.43,'?playtest=1',true),f=free.runtime;
  free.flushLock();assert(f.aimFirstTerminal());f.openShop();free.flushLock();
  free.byId('view').requestPointerLock=()=>Promise.reject(new Error('denied'));
  free.byId('close').onclick();assert(!f.paused()&&!free.document.pointerLockElement);assert.equal(free.byId('view').style.cursor,'none','no visible cursor even with denied native lock');
  const before=f.cameraYaw(),move=x=>free.byId('view').onpointermove({pointerType:'mouse',pointerId:1,clientX:x,clientY:300});
  move(500);move(552);assert.notEqual(f.cameraYaw(),before);
  free.byId('pauseButton').onclick();assert.equal(free.byId('view').style.cursor,'','menu cursor returns');const pausedYaw=f.cameraYaw();move(610);assert.equal(f.cameraYaw(),pausedYaw);
  const touch=await boot(new Map(),()=>.43,'?playtest=1&touch=1',true);assert.equal(touch.lockCalls.length,0);touch.byId('works').showModal();touch.byId('workClose').onclick();assert.equal(touch.lockCalls.length,0);assert.equal(touch.byId('view').style.cursor,'');
  console.log('PASS: desktop actual modal handlers reacquire pointer lock, immediate mouse look, nested modal Escape and home guards, denied pointer lock fallback moves view without click, touch never captures');
  return;
 }
 if(process.argv[2]==='--control-guide'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),g=run.runtime;run.flushLock();run.tick(4);g.hud();
  const el=run.byId('keys'),toggle=run.byId('detailedGuide');assert(!toggle.checked);assert(el.textContent.length<90);
  toggle.checked=true;toggle.onchange();g.hud();assert(el.textContent.includes('1–5 Werkzeug'));assert(el.textContent.length>150);
  assert(JSON.parse(store.get('recyclinghalle-settings-01')).detailedGuide);
  const reload=await boot(store,()=>.43,'?playtest=1',true);assert(reload.byId('detailedGuide').checked);reload.runtime.hud();assert(reload.byId('keys').textContent.includes('1–5 Werkzeug'));
  reload.byId('detailedGuide').checked=false;reload.byId('detailedGuide').onchange();reload.runtime.hud();
  assert(reload.byId('keys').textContent.length<90);assert(!JSON.parse(store.get('recyclinghalle-settings-01')).detailedGuide);
  const detail=reload.byId('hudDetails'),hud=reload.byId('hud');detail.onclick();assert.equal(hud.dataset.expanded,'true');assert.equal(detail['aria-expanded'],'true');detail.onclick();assert.equal(hud.dataset.expanded,'false');
  console.log('PASS: guide option defaults compact, changes in actual HUD, persists across reload and can be reset');return;
 }
 if(process.argv[2]==='--playtest-qa'){
  releaseAudio();releaseLateSound();
  const normalStore=new Map(),normal=await boot(normalStore,()=>.43,'',true);normal.flushLock();
  assert(!normal.runtime.qa);normal.key('F4');assert(!normal.runtime.qaSession());
  normal.runtime.persist();const normalBefore=Array.from(normalStore.entries());
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),g=run.runtime;run.flushLock();run.tick(4);g.persist();
  const before=Array.from(store.entries());assert(before.some(([k])=>k.includes('playtest')));
  run.key('F4');assert(g.qa.open);assert(g.qaSession());assert(g.paused());run.flushLock();
  const btn=label=>g.qa.panel.children.flatMap(e=>e.children??[]).find(e=>e.textContent===label);
  const control=id=>g.qa.panel.children.flatMap(e=>e.children??[]).find(e=>e.id===id);
  const teleport=control('qaTeleportTarget');assert(teleport.children.length>=28);
  // Every area and dynamic equipment destination has a safe standing point.
  for(let i=0;i<teleport.children.length;i++){
   teleport.value=String(i);btn('Ansehen').onclick();assert(g.qa.status.textContent.startsWith('Teleport'),teleport.children[i].textContent);
   assert(g.yardInside(g.pos.x,g.pos.z,true,.245,true,true));
   const label=teleport.children[i].textContent;
   const rig=label==='Magnetkran'?g.crane:label==='Krallenkran Beladung'?g.bulkLoader:label==='Krallenkran Entladung'?g.bulkReceiver:null;
   if(rig)assert(Math.hypot(g.pos.x-rig.panel.x,g.pos.z-rig.panel.z)>=4.49,'QA camera needs a visible equipment overview');
  }
  const pos=g.pos.clone(),time=g.state().now;
  btn('Freie Kamera starten').onclick();run.tick(2);
  const cam=g.qa.view.position.clone();run.dispatchWindow('blur');btn('Freie Kamera starten').onclick();
  g.qa.key({code:'KeyW',preventDefault(){}});run.tick(10);g.qa.release('KeyW');
  assert(g.qa.view.position.distanceTo(cam)>.1);assert(g.pos.distanceTo(pos)<.001);assert.equal(g.state().now,time);
  control('qaHour').value='0';g.qa.panel.children.flatMap(e=>e.children??[]).filter(e=>e.textContent==='Setzen')[0].onclick();
  control('qaWeather').value='rain';control('qaWeather').onchange();run.tick(2);assert.equal(g.atmosphere.weather.rain,1);assert.equal(g.atmosphere.weather.hour,0);
  btn('Kollisionsboxen ein/aus').onclick();run.tick(1);assert(g.qa.showBoxes);assert(g.qa.overlay.children.length>0);
  control('qaScrapCount').value='500';g.qa.panel.children.flatMap(e=>e.children??[]).filter(e=>e.textContent==='Setzen')[1].onclick();assert(g.bulkPile.total<=500);
  control('qaScrapCount').value='12000';g.qa.panel.children.flatMap(e=>e.children??[]).filter(e=>e.textContent==='Setzen')[1].onclick();assert(g.bulkPile.total+g.liveStock()<=10000);
  control('qaScrapCount').value='500';g.qa.panel.children.flatMap(e=>e.children??[]).filter(e=>e.textContent==='Setzen')[1].onclick();
  btn('Benchmark starten').onclick();run.tick(301);assert.equal(g.qa.report.measurements.length,252);assert(g.qa.report.summary.averageFrameMs>0);
  assert.equal(g.qa.report.areas.Halle.samples,42);assert.equal(g.qa.report.areas.Industrie.samples,42);assert.equal(g.qa.report.areas["Industriepark Nord"].samples,42);assert.equal(g.qa.report.areas["Industriepark Süd"].samples,42);assert.equal(g.qa.report.settings.weather,'clear');assert.equal(g.qa.weather,'rain');assert(g.qa.showBoxes);
  btn('JSON exportieren').onclick();assert(g.qa.reportText.value.includes('p95FrameMs'));
  // Depart QA in a real district so the independent 2D minimap must
  // appear even though this test runtime uses the lightweight renderer.
  const a1=teleport.children.findIndex(o=>o.textContent.startsWith('A1 ·'));assert(a1>=0);
  teleport.value=String(a1);btn('Ansehen').onclick();assert(g.qa.status.textContent.startsWith('Teleport · A1'));
  run.key('F4');assert(!g.qa.open);run.flushLock();run.tick(5);g.persist();
  assert(!run.byId('siteMap').hidden,'Canvas fallback must retain the district minimap');
  assert.equal(run.byId('playtestBadge').textContent,'QA · NICHT GESPEICHERT');assert.equal(g.qa.launchButton.textContent,'QA · F4');assert.equal(g.qa.launchButton.dataset.session,'isolated');
  assert.deepEqual(Array.from(store.entries()),before,'existing playtest slot never overwritten by QA');
  assert.deepEqual(Array.from(normalStore.entries()),normalBefore,'normal slot untouched');
  console.log('PASS: playtest-only F4, safe all-target teleport, frozen free camera, weather/time, debug collision boxes, capped scrap, reproducible measurement/export, both saved slots untouched');return;
 }
 if(process.argv[2]==='--two-hand-carry'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'',true),g=run.runtime;run.flushLock();run.tick(10);g.rats.timer=1000;
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  for(const item of g.items)if(item.mode==='loose'){item.gone=true;item.mesh.visible=false;}
  g.pos.set(-20,0,4);const item=g.spawn(2,-20,2.5,.15);
  run.tick(12);const click=side=>run.byId('view').onpointerdown({pointerType:'mouse',button:side*2,preventDefault(){}});
  const rest=g.gloves.map(a=>a.position.clone());
  run.face(item.mesh.position.x,item.mesh.position.y,item.mesh.position.z);assert.equal(g.aimHand()?.scrap,item);
  click(1);assert.equal(item.mode,'hand');assert.equal(g.state().held.length,1);
  run.tick(5);assert(g.handActions.every(a=>a?.kind==='grab'&&a.item===item));
  assert(g.gloves.every((a,i)=>a.position.distanceTo(rest[i])>.07));assert(g.gloveFingers.every(f=>f.rotation.x<0));
  run.tick(25);assert(g.gloveFingers.every(f=>f.rotation.x<-.25));
  assert(Math.abs(g.gloves[0].position.x+g.gloves[1].position.x)<.001);
  assert(Math.abs(g.gloves[0].position.z-g.gloves[1].position.z)<.001);
  assert(g.gloves.every(a=>a.position.z<-.08));assert(item.mesh.position.distanceTo(item.body.position)<.001);
  // Either button unloads the same piece once and both hands follow through.
  g.aim(0,-.72);run.tick(2);click(0);assert.equal(item.mode,'loose');assert.equal(g.state().held.length,0);
  run.tick(5);assert(g.handActions.every(a=>a?.kind==='put'));
  run.tick(24);assert(g.gloves.every((a,i)=>a.position.distanceTo(rest[i])<.001));assert(g.gloveFingers.every(f=>f.rotation.x===0));
  console.log('PASS: a two-handed part starts both animations, occupies exactly one item, bilateral matched grip and single left/right release');return;
 }
 if(process.argv[2]==='--cart-footprint'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  g.rats.timer=1000;
  for(const item of g.items)if(item.mode==='loose'){item.gone=true;item.mesh.visible=false;}
  g.cart.root.position.set(-20,0,-8);g.cart.root.rotation.y=0;g.cart.sync();g.pos.set(-20,0,-6.58);
  const scrap=g.spawn(2,-19.45,-9.38,.16);run.tick(10);scrap.body.sleep();
  run.face(-20,.78,-8);run.byId('action').onclick();assert(g.cart.pushing);g.aim(0,0);
  const initial=g.cart.root.position.clone();g.keys.add('KeyW');run.tick(60);g.keys.clear();
  const stopped=g.cart.root.position.clone();
  assert(stopped.z<initial.z-.1&&stopped.z>-8.9,'cart corner must stop at object, not pass it: '+stopped.z);
  assert(Math.abs(scrap.body.position.x+19.45)<.10&&Math.abs(scrap.body.position.z+9.38)<.10,'scrap not shoved through by wagon');
  g.keys.add('KeyW');run.tick(16);g.keys.clear();assert(g.cart.root.position.distanceTo(stopped)<.015);
  g.keys.add('KeyS');run.tick(30);g.keys.clear();assert(g.cart.root.position.z>stopped.z+.8,'retreat from contact');
  console.log('PASS: complete cart front corner stops before actual off-centre scrap; no continued penetration; reverse works');return;
 }
 if(process.argv[2]==='--hand-motion'){
  releaseAudio();releaseLateSound();
  const prepare=async(search)=>{
   const run=await boot(new Map(),()=>.43,search,search===''),g=run.runtime;run.flushLock();
   run.tick(10);g.rats.timer=1000;
   assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
   for(const item of g.items)if(item.mode==='loose'){item.gone=true;item.mesh.visible=false;}
   g.pos.set(-20,0,4);
   const a=g.spawn(1,-20,2.5,.15),b=g.spawn(1,-19.4,2.5,.15);
   run.tick(12);return {run,g,a,b};
  };
  const {run,g,a,b}=await prepare('');
  const click=(side)=>run.byId('view').onpointerdown({pointerType:'mouse',button:side*2,preventDefault(){}});
  const aim=(item)=>run.face(item.mesh.position.x,item.mesh.position.y,item.mesh.position.z);
  const rests=g.gloves.map(arm=>arm.position.clone());aim(a);
  assert.equal(g.aimHand()?.scrap,a);
  click(0);assert.equal(a.mode,'hand');assert.equal(a.hand,0);
  run.tick(5);assert(g.gloves[0].position.distanceTo(rests[0])>.06);
  assert(g.gloves[1].position.distanceTo(rests[1])<.001);
  assert(g.armSleeves[0].visible);
  assert(g.gloveFingers[0].rotation.x<0);
  // While the left arm is still moving, grab a different exact part with the right.
  aim(b);assert.equal(g.aimHand()?.scrap,b);click(1);
  assert.equal(b.mode,'hand');assert.equal(b.hand,1);assert.equal(g.state().held.length,2);
  run.tick(4);assert(g.gloves[1].position.distanceTo(rests[1])>.06);
  assert(g.handActions[0]&&g.handActions[1]);
  assert(g.gloves[0].position.distanceTo(rests[0])>.06);
  // Return each hand independently to the original carry posture.
  run.tick(26);
  for(const [i,item] of [a,b].entries()){
   assert(g.gloves[i].position.distanceTo(rests[i])<.001);
   assert(!g.armSleeves[i].visible);
   assert(g.gloveFingers[i].rotation.x<-.25,'closed grip throughout carry');
   assert(item.mesh.position.distanceTo(item.body.position)<.001);
  }
  // Drop is immediate, and only the arm whose slot released animates.
  g.aim(0,-.72);run.tick(2);click(0);
  assert.equal(a.mode,'loose');assert.equal(b.mode,'hand');assert.equal(g.state().held.length,1);
  run.tick(5);assert.equal(g.handActions[0]?.kind,'put');
  assert(g.gloves[0].position.distanceTo(rests[0])>.06);
  assert(g.gloves[1].position.distanceTo(rests[1])<.001);
  run.tick(22);assert(g.gloves[0].position.distanceTo(rests[0])<.001);assert.equal(g.gloveFingers[0].rotation.x,0);assert(g.gloveFingers[1].rotation.x<-.25);
  // A station accepts the piece immediately but the free hand still finishes
  // the put gesture. The right-hand lever reach is not replaced by the new one.
  g.pos.set(0,0,-3.75);run.face(0,.9,-6.2);click(1);
  assert.equal(b.mode,'inbin');assert.equal(g.state().held.length,0);
  run.tick(5);assert.equal(g.handActions[1]?.kind,'put');
  run.tick(24);
  const leverArm=g.controls[0].getObjectByName('Schalthebel');
  const grip=leverArm.localToWorld(new g.T.Vector3(0,.49,0));
  run.face(grip.x,grip.y,grip.z);assert.equal(g.gripAimed(),g.controls[0]);
  click(0);run.tick(8);
  assert(g.gloves[1].position.distanceTo(rests[1])>.06);
  assert(!g.handActions[1]);assert(leverArm.rotation.x>.28);
  run.tick(36);assert(g.gloves[1].position.distanceTo(rests[1])<.001);
  // Mobile invokes exactly the same ownership and animation path.
  const m=await prepare('?touch=1');m.run.face(m.a.mesh.position.x,m.a.mesh.position.y,m.a.mesh.position.z);
  assert.equal(m.g.aimHand()?.scrap,m.a);
  m.run.byId('rightHand').onclick();assert.equal(m.a.mode,'hand');assert.equal(m.a.hand,1);
  m.run.tick(5);assert.equal(m.g.handActions[1]?.kind,'grab');
  m.run.byId('rightHand').onclick();assert.equal(m.a.mode,'loose');
  m.run.tick(5);assert.equal(m.g.handActions[1]?.kind,'put');
  assert.equal(m.g.state().held.length,0);
  // A browser emits pointerdown only for the FIRST pressed mouse button.
  // The second button fires pointermove, and only emits a compatibility
  // mousedown if pointerdown wasn't cancelled. Test both possible sequences.
  const c=await prepare(''),v=c.run.byId('view'),world=c.g;
  const down=(side,buttons,first)=>{
   const event={button:side*2,buttons,pointerType:'mouse',pointerId:1,clientX:30,clientY:40};
   if(first)v.fire('pointerdown',event);
   v.fire('mousedown',event);
  };
  const up=(side,buttons,last)=>{
   const event={button:side*2,buttons,pointerType:'mouse',pointerId:1};
   v.fire('mouseup',event);if(last)v.fire('pointerup',event);
  };
  const lone=(side)=>{down(side,side===0?1:2,true);up(side,0,true);};
  const grab=(item,side)=>{c.run.face(item.mesh.position.x,item.mesh.position.y,item.mesh.position.z);assert.equal(world.aimHand()?.scrap,item);lone(side);};
  const unloadChord=first=>{down(first,first===0?1:2,true);down(1-first,3,false);up(first,first===0?2:1,false);up(1-first,0,true);};
  grab(c.a,0);grab(c.b,1);assert.equal(world.state().held.length,2);
  world.aim(0,-.72);c.run.tick(2);unloadChord(0);
  assert.equal(world.state().held.length,0,'left then right chord must release both hands');
  assert.equal(c.a.mode,'loose');assert.equal(c.b.mode,'loose');
  c.run.tick(4);assert(world.handActions.every(a=>a?.kind==='put'));
  // Remove the dropped props from the way and repeat the real button sequence
  // in reversed order. The second press must not depend on click timing or on
  // which mouse button first established the pointer.
  for(const item of [c.a,c.b]){item.gone=true;item.mesh.visible=false;world.phys.removeBody(item.body);}
  const d=world.spawn(1,-20,2.5,.15),e=world.spawn(1,-19.4,2.5,.15);c.run.tick(12);
  grab(d,0);grab(e,1);
  world.aim(0,-.72);c.run.tick(2);unloadChord(1,true);
  assert.equal(world.state().held.length,0,'right then left chord must release both hands');
  assert.equal(d.mode,'loose');assert.equal(e.mode,'loose');
  for(const item of [d,e]){item.gone=true;item.mesh.visible=false;world.phys.removeBody(item.body);}
  // Both buttons can already be in the first mouse report; no additional
  // button transition is then required to unload both hands.
  const togetherA=world.spawn(1,-20,2.5,.15),togetherB=world.spawn(1,-19.4,2.5,.15);c.run.tick(12);
  grab(togetherA,0);grab(togetherB,1);
  world.aim(0,-.72);c.run.tick(2);down(0,3,true);up(0,2,false);up(1,0,true);
  assert.equal(world.state().held.length,0,'initial report containing both buttons must unload both hands');
  for(const item of [togetherA,togetherB]){assert.equal(item.mode,'loose');item.gone=true;item.mesh.visible=false;world.phys.removeBody(item.body);}
  // Two hands can also share one physical item. The second button must not
  // become a pickup or new action after that item was already placed.
  const heavy=world.spawn(2,-20,2.5,.15),spare=world.spawn(1,-19.4,2.5,.15);c.run.tick(12);
  grab(heavy,1);assert.equal(world.state().held.length,1);
  c.run.face(spare.mesh.position.x,spare.mesh.position.y,spare.mesh.position.z);
  assert.equal(world.aimHand()?.scrap,spare);
  unloadChord(1);
  assert.equal(heavy.mode,'loose');assert.equal(spare.mode,'loose');
  assert.equal(world.state().held.length,0,'shared object must be released once with no accidental reacquisition');
  // With one press slot remaining, the second click cannot bypass capacity.
  for(const item of [heavy,spare]){item.gone=true;item.mesh.visible=false;world.phys.removeBody(item.body);}
  const f=world.spawn(1,-20,2.5,.15),h=world.spawn(1,-19.4,2.5,.15);c.run.tick(12);
  grab(f,0);grab(h,1);
  for(let i=0;i<3;i++)assert(world.deposit(world.spawn(1,0,-4,1)));
  assert.equal(world.state().volume,3);
  world.pos.set(0,0,-3.75);c.run.face(0,.9,-6.2);unloadChord(0);
  assert.equal(world.state().volume,4);assert.equal(f.mode,'inbin');assert.equal(h.mode,'hand');
  assert.deepEqual(Array.from(world.state().held),[h]);
  console.log('PASS: exact mouse pickup, independent hand animation and drops, both real mouse-chord orders, no duplicate shared-item pickup, station capacity respected, mobile per-hand control');
  return;
 }
 if(process.argv[2]==='--round-machine-motion'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),m=run.runtime;
  const same=(a,b)=>Math.abs(a.dot(b))>1-1e-8;
  const axis=(w)=>new m.T.Vector3(0,0,1).applyQuaternion(w.quaternion);
  const real=w=>{assert.equal(w.name,'Antriebsrolle');assert.equal(w.geometry.type,'CylinderGeometry');assert(w.geometry.index&&w.geometry.getAttribute('color')&&w.userData.fallbackMaterial);};
  const sorter=m.sorter.rollers[0],paper=m.paperLine.rollers[0];
  for(const list of [m.sorter.rollers,m.paperLine.rollers,m.mini.rollers])for(const wheel of list){real(wheel);assert.equal(wheel.geometry,sorter.geometry);}
  const q0=sorter.quaternion.clone(),a0=axis(sorter),paperQ=paper.quaternion.clone();
  m.sorter.update(.1,()=>true);assert(same(q0,sorter.quaternion),'idle roller turns');
  const metal=m.spawn(0,4.56,-8.68,1);assert(m.loadSorter(metal));m.sorter.update(.05,()=>false);
  assert(!same(q0,sorter.quaternion)&&axis(sorter).distanceTo(a0)<1e-7);
  assert(sorter.quaternion.z<0,'sorter drives with longitudinal travel');
  const p=m.spawn(5,-4.3,-5.95,1);assert(m.depositPaper(p));
  m.save.cartonAutoOn=0;run.tick(20);assert(m.paperLine.start(false));
  const motor=m.paperLine.root.getObjectByName('Walzenmotor · Gehäuse'),motorQ=motor.quaternion.clone();
  m.paperLine.update(.1);assert(!same(paperQ,paper.quaternion)&&paper.quaternion.z>0,'carton rollers rotate toward output');
  assert(same(motorQ,motor.quaternion)&&motor.parent===m.paperLine.root,'bolted motor casing rotates');
  assert(m.paperLine.drum.rotation.z>0,'compactor rolls toward outlet');
  for(const _ of Array(25))m.paperLine.update(.1);
  const stopped=paper.quaternion.clone();m.paperLine.update(.1);assert(same(stopped,paper.quaternion),'empty carton line turns');
  const testCell=[22,22,1];assert(m.builtBelts.add(testCell));
  const frame=m.builtBelts.root.children.at(-1),wheel=frame.children.find(o=>o.name==='Antriebsrolle');real(wheel);
  const parked=wheel.quaternion.clone(),axle=axis(wheel);
  m.builtBelts.beginMotion();m.builtBelts.animate(.1,false);assert(same(parked,wheel.quaternion));m.builtBelts.animate(.1,true);assert(same(parked,wheel.quaternion),'empty built belt stays still');m.builtBelts.markTravel(testCell,false,1.65);m.builtBelts.animate(.1,true);
  assert(!same(parked,wheel.quaternion)&&axis(wheel).distanceTo(axle)<1e-7,'built belt axle changes direction');
  const paused=wheel.quaternion.clone();m.builtBelts.animate(.1,false);assert(same(paused,wheel.quaternion));
  const mini=m.mini.rollers[0],miniQ=mini.quaternion.clone(),miniAxis=axis(mini);m.mini.begin(false);m.mini.update(.05);
  assert(!same(miniQ,mini.quaternion)&&axis(mini).distanceTo(miniAxis)<1e-7);
  m.mini.close();const miniIdle=mini.quaternion.clone();m.mini.update(.1);assert(same(miniIdle,mini.quaternion));
  assert.equal(m.shaft.geometry.type,'CylinderGeometry');assert(m.shaft.userData.fallbackMaterial);
  console.log('PASS: real shared round machine rollers, stationary axles, opposite flow direction, static motor, off/pause behavior, mini conveyor and round hydraulic press');return;
 }
 if(process.argv[2]==='--built-belt-art'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),m=run.runtime;
  run.flushLock();m.save.helper=0;m.save.collector=0;m.save.roofAuto=0;
  m.rats.timer=1e5;
  for(const s of m.items){s.gone=true;s.mesh.visible=false;m.phys.removeBody(s.body);}
  const main=[-10,-5,0,1],idle=[-12,-5,0],buffer=[-2,-4,3,2];
  for(const c of [main,idle,buffer])assert(m.builtBelts.add(c));
  const [junction,unused,storage]=m.builtBelts.root.children;
  const motion=(o)=>o.children.filter(c=>c.name==='Antriebsrolle');
  const [straight,branch]=[motion(junction).filter(o=>!o.userData.beltBranch),motion(junction).filter(o=>o.userData.beltBranch)];
  const empty=motion(unused)[0],idleQ=empty.quaternion.clone(),q0=straight[0].quaternion.clone(),q1=branch[0].quaternion.clone();
  const same=(a,b)=>Math.abs(a.dot(b))>1-1e-8;
  m.runBuiltBelts();m.builtBelts.animate(.05,true);assert(same(q0,straight[0].quaternion)&&same(q1,branch[0].quaternion));
  const metal=m.spawn(0,-16,-8,.45);m.runBuiltBelts();m.builtBelts.animate(.05,true);
  assert(!same(q0,straight[0].quaternion)&&same(q1,branch[0].quaternion)&&same(idleQ,empty.quaternion),'real metal drives only its straight module');
  metal.gone=true;m.phys.removeBody(metal.body);
  const paper=m.spawn(5,-16,-8,.45),metalStop=straight[0].quaternion.clone();
  m.runBuiltBelts();m.builtBelts.animate(.05,true);
  assert(same(metalStop,straight[0].quaternion)&&!same(q1,branch[0].quaternion)&&paper.body.velocity.x>0,'real paper drives only transverse rollers');
  m.toggleBuiltBelts();const paused=branch[0].quaternion.clone();m.runBuiltBelts();m.builtBelts.animate(.05,!m.save.builtBeltsPaused);assert(same(paused,branch[0].quaternion));
  m.toggleBuiltBelts();paper.gone=true;m.phys.removeBody(paper.body);
  // Real output to a full carton box must stop the last module. Loaded
  // buffer cannot be sold while blocked; all four diverse parts stay grounded.
  m.save.cartonAutoOn=0;for(let i=0;i<3;i++)assert(m.depositPaper(m.spawn(5,-4.3,-5.95,1)));
  const blockedCell=m.builtBelts.at(-3.2,-6.4);
  for(const kind of [5,7,0,2])assert(m.storeBuffered(blockedCell,m.spawn(kind,-3.2,-6.4,.45)));
  const box=(mesh)=>new m.T.Box3().setFromObject(mesh,true);
  const stock=m.beltBuffers.get(blockedCell).queue;
  for(let i=0;i<stock.length;i++){
   const a=box(stock[i].mesh);assert(Math.abs(a.min.y-.265)<.002,'buffer material rests on deck');
   for(let j=0;j<i;j++){const b=box(stock[j].mesh);assert(['x','z'].some(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k])<=.001),'buffer parts do not intersect');}
  }
  m.persist();const restored=await boot(store,()=>.43,'?playtest=1&touch=1'),r=restored.runtime;
  const queue=[...r.beltBuffers.values()][0].queue;assert.equal(queue.length,4);assert.equal(r.paperLine.load.length,3);
  for(const s of queue)assert(Math.abs(new r.T.Box3().setFromObject(s.mesh,true).min.y-.265)<.002);
  restored.tick(15);assert.equal([...r.beltBuffers.values()][0].queue.length,4,'full exit keeps buffer stocked');
  assert.equal(r.builtBelts.count,3);
  // Place a direct ordinary output into the occupied carton box.
  const last=[-3,-3,0];assert(r.builtBelts.add(last));
  const end=r.builtBelts.root.children.at(-1),roller=motion(end)[0],phase=roller.quaternion.clone();
  const outgoing=r.spawn(5,-4.8,-5.4,.40);r.runBuiltBelts();r.builtBelts.animate(.05,true);
  assert.equal(outgoing.mode,'loose');assert(same(phase,roller.quaternion),'full carton box stops final belt roller');
  console.log('PASS: live metal and paper routing animate only relevant rollers, pause, mixed grounded buffer, desktop and touch reload, blocked output remains stationary');return;
 }
 if(process.argv[2]==='--sorter-queue'){
  releaseAudio();releaseLateSound();
  const store=new Map(),run=await boot(store,()=>.43,'?playtest=1'),g=run.runtime;
  g.save.auto=0;g.save.pressBatch=0;g.save.size=0;g.showHopper();g.fitObstacles();g.save.cartonAutoOn=0;g.save.collectorOn=0;g.save.helperTask=0;
  for(let i=0;i<2;i++)assert(g.deposit(g.spawn(2,0,-4,1)));
  for(let i=0;i<3;i++)assert(g.depositPaper(g.spawn(5,-4.3,-4,1)));
  run.tick(30);const cash=g.save.cash;
  const verify=(r)=>{
   const es=r.sorter.queue,bs=es.map(e=>new r.T.Box3().setFromObject(e.item.mesh,true));
   for(let i=0;i<bs.length;i++)for(let j=0;j<i;j++){
    const a=bs[i],b=bs[j],x=Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x),z=Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z);
    assert(x<.001||z<.001,`cargo overlap: ${i},${j}: ${x} ${z}`);
   }
   assert(r.sorter.volume<=r.sorter.capacity);assert.equal(es.length,new Set(es.map(e=>e.item)).size);
  };
  const kinds=[0,5,1,0,2,5,1,5,0,5,1],queued=[];
  for(const k of kinds){
   const p=g.spawn(k,4.8,-6.5,.6);let steps=0;
   while(!g.sorter.canLoad(p)&&steps++<300){run.tick(2);verify(g);}
   assert(g.sorter.canLoad(p),'available branch or inlet never opens');assert(g.loadSorter(p));queued.push(p);verify(g);
  }
  assert.equal(g.sorter.volume,12);assert.equal(g.sorter.queue.length,11);
  for(let i=0;i<140;i++){run.tick(2);verify(g);}
  assert.equal(g.sorter.waitingMetal,1);assert.equal(g.sorter.waitingPaper,1);assert(!g.sorter.moving);assert.equal(g.save.cash,cash);
  assert(g.sorter.queue.some(e=>e.t>1.75)&&g.sorter.queue.some(e=>e.t<1.75),'queue must extend into actual upstream rollers');
  const blocked=g.spawn(0,4.5,-6.8,.44),before=blocked.mesh.position.clone();
  assert(!g.sorter.canLoad(blocked)&&!g.loadSorter(blocked));assert(blocked.mesh.position.equals(before)&&blocked.mode==='loose','rejected item was moved or consumed');
  g.persist();const original=g.sorter.queue.map(e=>[e.item.kind,e.t,e.item.mesh.position.toArray()]);
  const reload=await boot(store,()=>.43,'?playtest=1'),r=reload.runtime;
  r.save.size=0;r.save.auto=0;r.save.cartonAutoOn=0;r.save.collectorOn=0;r.save.helperTask=0;r.showHopper();r.fitObstacles();
  assert.equal(r.sorter.volume,12);assert.equal(r.sorter.queue.length,11);verify(r);
  for(const [i,e] of r.sorter.queue.entries()){assert.equal(e.item.kind,original[i][0]);assert(Math.abs(e.t-original[i][1])<.006,'queue changed progress on reload');assert(e.item.mesh.position.distanceTo(new r.T.Vector3(...original[i][2]))<.020);}
  const paperBefore=r.sorter.queue.filter(e=>e.item.material==='paper').length;
  r.launchPaper(true);for(let i=0;i<175;i++){reload.tick(1);verify(r);}
  assert(r.sorter.queue.filter(e=>e.item.material==='paper').length<paperBefore,'free branch did not recover independently');assert.equal(r.sorter.waitingMetal,1);
  r.beginPress(true);
  for(let i=0;i<400;i++){
   reload.tick(2);verify(r);
   if(!r.state().cycle&&r.state().load.length)r.beginPress(true);
   if(!r.paperLine.running&&r.paperLine.load.length)r.launchPaper(true);
   if(!r.sorter.queue.length&&!r.state().load.length&&!r.paperLine.load.length)break;
  }
  const expected=queued.reduce((sum,p)=>sum+p.value,0)+2*g.items.find(p=>p.kind===2).value+3*4;
  assert.equal(r.sorter.queue.length,0);assert.equal(r.state().load.length,0);assert.equal(r.paperLine.load.length,0);
  assert.equal(r.save.cash,cash+expected,'all pieces paid exactly once');r.persist();const again=await boot(store,()=>.43,'?playtest=1');again.tick(120);assert.equal(again.runtime.save.cash,cash+expected);
  // Old saves without progress can contain twelve overlapping pieces.
  const legacy=await boot(new Map(),()=>.43,'?playtest=1'),h=legacy.runtime;h.save.collectorOn=0;
  for(let i=0;i<12;i++){const p=h.spawn(1,4.56,-8.68,1);assert(h.sorter.restore(p),'legacy queue must retain all twelve pieces');p.mode='belt';h.phys.removeBody(p.body);}
  verify(h);assert.equal(h.sorter.volume,12);
  console.log('PASS: variable-size eleven-piece / twelve-volume physical FIFO jam, both branch heads blocked, rejected inlet preserves cargo, exact reload poses, complete recovery and no replayed payout, twelve-piece legacy migration');return;
 }
 if(process.argv[2]==='--sorter-grounding'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),m=run.runtime;
  const bb=o=>new m.T.Box3().setFromObject(o);
  const post=m.sorter.root.children.filter(o=>o.name==='Sortierband · Stütze');
  assert(post.length>=12,'the middle of the sorter has no supports');
  for(const p of post){const b=bb(p);assert(Math.abs(b.min.y)<1e-6&&b.max.y>.55,'post must meet floor and conveyor frame');}
  const paths=m.sorter.outPaths;
  for(const path of [paths.metal,paths.paper])for(const curve of path.curves){
   const d=curve.v2.clone().sub(curve.v1),p=curve.v1.clone().lerp(curve.v2,.5);
   const frame=m.sorter.root.children.find(o=>o.type==='Group'&&o.position.distanceTo(p)<1e-6);
   assert(frame);const up=new m.T.Vector3(0,1,0).applyQuaternion(frame.quaternion);
   assert(up.y>.97&&Math.abs(up.dot(d))<1e-6,'sloped track must follow cargo and face up');
  }
  const checkAt=(kind,t,material)=>{
   const item=m.spawn(kind,4.56,-8.68,1);assert(m.loadSorter(item));
   const entry=m.sorter.queue[0];entry.t=t;m.sorter.update(0,()=>false);
   const path=material==='paper'&&t>1.75?paths.paper:paths.metal;
   const common=paths.metal.curves[0].getLength()/paths.metal.getLength();
   const u=t<=1.75?t/1.75*common:material==='paper'?(t-1.75)/(4.35-1.75):common+(1-common)*(t-1.75)/(2.55-1.75);
   const point=path.getPointAt(u),tangent=path.getTangentAt(u).normalize(),across=tangent.clone().cross(new m.T.Vector3(0,1,0)).normalize(),up=across.clone().cross(tangent);
   item.mesh.updateWorldMatrix(true,true);
   let min=Infinity,max=-Infinity;
   item.mesh.traverse(obj=>{if(obj.type!=='Mesh')return;const b=obj.geometry.boundingBox??(obj.geometry.computeBoundingBox(),obj.geometry.boundingBox);
    for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const p=obj.localToWorld(new m.T.Vector3(x,y,z));const h=p.sub(point).dot(up);min=Math.min(h,min);max=Math.max(h,max);}
   });
   assert(Math.abs(min+.041)<.01,`kind ${kind}, t=${t}: support gap/penetration ${min+.041}`);
   assert(max>min);m.sorter.queue.splice(0);item.gone=true;
  };
  for(const t of [.4,1.3,1.92,2.42])for(const k of [0,2,3,4])checkAt(k,t,'metal');
  for(const t of [.4,1.3,2.5,3.9,4.2])for(const k of [5,7])checkAt(k,t,'paper');
  console.log('PASS: supported sorter frames, upward facing sloped geometry, six material silhouettes grounded through both physical branches');return;
 }
 if(process.argv[2]==='--machine-geometry'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),m=run.runtime;
  const bb=(o)=>new m.T.Box3().setFromObject(o);
  const sort=m.sorter.root;
  for(let tier=0;tier<3;tier++){
   m.save.size=tier;
   m.showHopper();m.fitObstacles();m.scene.updateMatrixWorld(true);
   const back=m.pressBack(tier),chute=bb(m.sorter.metalChute);
   assert(chute.max.z<back&&back-chute.max.z<.025,'separated transfer chute at tier '+tier);
   assert(Math.abs(chute.min.z-(m.METAL_OUTLET_Z+.06))<.001);
   const straightFrame=sort.children.find(c=>c.type==='Group'&&Math.abs(c.position.x)<.001&&Math.abs(c.position.z-(-8.12+m.METAL_OUTLET_Z)/2)<.001);
   assert(straightFrame,'metal outlet roller module missing');
   assert(bb(straightFrame).max.z<back,'roller frame crosses press tier '+tier);
   const y=1.1,z=back+.09;
   const rearBlockers=[];
   m.press.traverse(o=>{if(o.type!=='Mesh')return;const b=bb(o);
    if(b.min.x<0&&b.max.x>0&&b.min.y<y&&b.max.y>y&&b.min.z<z&&b.max.z>z)rearBlockers.push(o);
   });
   assert.equal(rearBlockers.length,0,'rear intake is obstructed');
  }
  for(const key of ['Kenney Factory Kit / scanner-high','Kenney Factory Kit / machine-window-bar','Kenney Factory Kit / screen-hanging-wide'])
   assert(!m.scene.getObjectByName('Starthalle · Kenney').getObjectByName(key),'unrelated decor remains: '+key);
  const carton=m.scene.getObjectByName('Kartonstation');assert(carton);
  const paperBlockers=[];carton.traverse(o=>{if(o.type!=='Mesh')return;const b=bb(o);
   if(b.min.x<-5.01&&b.max.x>-5.01&&b.min.y<.74&&b.max.y>.74&&b.min.z<-5.95&&b.max.z>-5.95)paperBlockers.push(o);
  });
  assert.equal(paperBlockers.length,0,'carton side opening crosses belt load height');
  m.save.auto=0;
  const metal=m.spawn(0,4.56,-8.68,1),paper=m.spawn(5,4.56,-8.68,1);
  assert(m.loadSorter(metal)&&m.loadSorter(paper));run.tick(310);
  assert(m.state().load.includes(metal)&&m.paperLine.load.includes(paper),'both sorter outlets still deliver');
  assert.equal(m.sorter.volume,0);
  console.log('PASS: three press widths, separated roller frame and adjustable receiver, unobstructed rear opening, removal of decorative ghost machines, live metal and carton sorting');
  return;
 }
 if(process.argv[2]==='--crane-traffic'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime,c=g.crane;
  // V102 relocated the crane from the old spine into C's dedicated yard.
  // Set up this isolated traffic scenario on its real adjacent cross street.
  c.panel.set(125,1.44,7);c.heading=-Math.PI/2;c.updateRig();g.fitObstacles();
  g.pos.set(c.panel.x,0,c.panel.z+1.88);run.face(c.panel.x,c.panel.y,c.panel.z);
  run.byId('action').onclick();assert(c.working);
  const start=c.panel.x,vanX=start+4.75;
  g.utility.model.position.set(vanX,0,c.panel.z);g.utility.model.rotation.y=0;g.utility.sync();
  g.obstacles.sync();
  g.keys.add('KeyW');run.tick(110);g.keys.clear();
  assert(c.panel.x>start+.5&&c.panel.x<vanX-2.2,'carrier must stop before parked van: '+c.panel.x);
  const stopped=c.panel.x;
  g.keys.add('KeyS');run.tick(32);g.keys.clear();assert(c.panel.x<stopped-.4,'must be able to reverse away');
  run.byId('tool').onclick();assert(c.boomMode);
  const reach=c.reach;g.keys.add('KeyW');run.tick(25);g.keys.clear();assert(c.reach>reach,'boom can extend over parked vehicle');
  console.log('PASS: actual crane carrier stops before vehicle, reverses, boom stays independently operable');
  return;
 }
 if(process.argv[2]==='--safe-cab-exit'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  const c=g.crane;
  c.panel.set(61,1.44,7.5);c.heading=-Math.PI/2;c.updateRig();
  g.pos.set(61,0,9.38);run.face(61,1.44,7.5);run.byId('action').onclick();
  assert(c.working,'entered actual magnet crane');
  // Park the actual transporter beside the preferred cab exit.
  g.utility.model.position.set(61,0,9.65);g.utility.model.rotation.y=0;g.utility.sync();g.obstacles.sync();
  run.byId('action').onclick();run.tick(2);
  assert(!c.working,'another exit is available');
  assert(g.obstacles.allows(g.pos.x,g.pos.z,.245),'must not exit inside transporter');
  // When all exits are blocked, leaving the cab would put the player inside the rig.
  g.pos.set(61,0,5.62);run.face(61,1.44,7.5);run.byId('action').onclick();
  assert(c.working);
  for(const [x,z] of [[61,5.35],[58.85,7.5],[63.15,7.5]])g.obstacles.add(x,z,1.2,1.2,2,undefined,false);
  g.obstacles.sync();
  run.byId('action').onclick();run.tick(2);
  assert(c.working,'must remain in cab when every exit is blocked');
  // Claw crane must honor exactly the same exit protection and retain its load.
  const clawRun=await boot(new Map(),()=>.43,'?playtest=1'),cg=clawRun.runtime,k=cg.bulkLoader;
  k.panel.set(61,1.44,7.5);k.heading=-Math.PI/2;k.updateRig();
  cg.pos.set(61,0,9.38);clawRun.face(61,1.44,7.5);clawRun.byId('action').onclick();
  clawRun.tick(2);assert(cg.pos.distanceTo(k.panel.clone().setY(0))<.01,'entered claw crane');
  for(const [x,z] of [[61,9.65],[61,5.35],[58.85,7.5],[63.15,7.5]])cg.obstacles.add(x,z,1.2,1.2,2,undefined,false);
  clawRun.byId('action').onclick();clawRun.tick(2);
  assert(cg.pos.distanceTo(k.panel.clone().setY(0))<.01,'claw crane remains occupied');
  // A small obstacle that intersects only the player's radius must not be
  // accepted as a safe van exit by the old .12 m vehicle-only check.
  const vehicle=await boot(new Map(),()=>.43,'?playtest=1'),vg=vehicle.runtime,v=vg.utility;
  v.model.position.set(18,0,7.5);v.model.rotation.y=0;v.sync();
  vg.pos.set(18,0,9.5);vehicle.face(18,.96,7.5);vehicle.byId('action').onclick();assert(v.driving);
  vg.obstacles.add(19.55,7.5,.22,.3,1,undefined,false);
  vg.obstacles.sync();vehicle.byId('action').onclick();vehicle.tick(2);
  assert(!v.driving&&vg.obstacles.allows(vg.pos.x,vg.pos.z,.245),'van exit avoids side obstacle');
  console.log('PASS: magnet and claw crane exit guards; vehicle exit respects player clearance');
  return;
 }
 if(process.argv[2]==='--station-approach'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;
  // Approach the real conveyor intake, not the removed decorative scanner.
 for(const [x,z,front] of [[4.56,-7.1,-8.04],[-4.3,-3.8,-5.1],[0,-3.75,-4.85],[8.15,6.35,5.30],[19.43,8.7,6.86],[g.cSite.fiber.x,g.cSite.fiber.z+2.06,g.cSite.fiber.z+1.03]]){
   g.pos.set(x,0,z);g.aim(0,0);g.keys.add('KeyW');run.tick(42);g.keys.clear();
   assert(g.pos.z>front-.05&&g.pos.z<front+.25,'actual machine approach at '+[x,z,g.pos.z]);
  }
  console.log('PASS: six actual machine approaches stop at solid footprints');
  return;
 }
 if(process.argv[2]==='--intake-migration'){
  releaseAudio();releaseLateSound();
  const store=new Map(),a=await boot(store,()=>.43,'?playtest=1'),g=a.runtime;g.persist();
  const key='recyclinghalle-playtest-01',old=JSON.parse(store.get(key));delete old.intakeRow;
  // Controlled migration fixture: unrelated seed stock stays outside the candidate rows.
  old.shift.items=old.shift.items.filter(p=>p[0]!=='loose'||p[2]<4||p[2]>11||p[4]<7||p[4]>15);
  old.shift.belts=[];old.shift.robots=[];old.shift.player=[6.75,9.45,0];old.shift.items.push(['loose',0,8.35,.5,10.95]);store.set(key,JSON.stringify(old));
  const b=await boot(store,()=>.43,'?playtest=1'),m=b.runtime;
  assert.equal(m.intakeRow,12.45);assert(Math.hypot(m.pos.x-6.75,m.pos.z-9.45)<.05);
  assert(m.items.some(s=>!s.gone&&s.kind===0&&Math.hypot(s.body.position.x-8.35,s.body.position.z-10.95)<.1));
  m.persist();assert.equal(JSON.parse(store.get(key)).intakeRow,12.45);
  const c=await boot(store,()=>.43,'?playtest=1');assert.equal(c.runtime.intakeRow,12.45);
  console.log('PASS: old save chooses unoccupied control row without moving player or stock; identical row persists across reload');
  return;
 }
 if(process.argv[2]==='--utility-gate'){
  releaseAudio();releaseLateSound();
  const r=await boot(new Map(),()=>.43,'?playtest=1'),g=r.runtime,v=g.utility;
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  g.save.helperTask=0;g.save.collectorOn=0;g.save.yardLines=0;g.fitObstacles();
  const blocked=(z)=>{const result=[];for(let x=16.5;x>=7.5;x-=.05)if(!v.fits(x,z,Math.PI/2,g.vanSpace)||!g.vehicleClearOfHelper(x,z,Math.PI/2))result.push(+x.toFixed(2));return result;};
  // The control island is now physically outside the marked route.
  const center=blocked(6.86),side=blocked(6.25);
  assert.equal(center.length,0,'marked centerline must be passable across the gate');
  assert.equal(side.length,0,'parallel lane clears the full XL footprint');
  v.model.position.set(16.25,0,6.86);v.model.rotation.y=Math.PI/2;v.sync();g.fitObstacles();
  g.pos.set(16.25,0,8.45);r.face(16.25,.96,6.86);r.byId('action').onclick();assert(v.driving);
  g.keys.add('KeyW');for(let i=0;i<240&&v.model.position.x>7.5;i++)r.tick(1);g.keys.clear();
  assert(v.model.position.x<=7.5,'drive from yard through actual gate using marked centerline');
  console.log('PASS: moved hopper controls clear marked centerline; real XL vehicle drives through gate');
  return;
 }
 if(process.argv[2]==='--utility-loaded-return'){
  releaseAudio();releaseLateSound();
  for(const [large,ms] of [[false,1000/60],[false,1000/53],[true,1000/20],[true,500]]){
   const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime,v=g.utility;
   assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
   g.save.helperTask=0;g.save.collectorOn=0;g.save.yardLines=0;g.save.utilityBed=large?1:0;v.setBed(large);
   v.model.position.set(17.882166666667615,0,6.86);v.model.rotation.y=Math.PI/2;v.sync();
   g.cart.pushing=false;g.cart.root.position.set(12.6,0,6.86);g.cart.root.rotation.y=0;g.cart.sync();g.fitObstacles();
   const metal=g.spawn(0,18.9,6.75,.45),card=g.spawn(5,19.35,6.25,.5);assert(g.loadUtility(metal)&&g.loadUtility(card));
   g.pos.set(17.88,0,8.45);run.face(17.88,.96,6.86);run.byId('action').onclick();assert(v.driving);
   g.keys.add('KeyW');for(let i=0;i<Math.ceil(4500/ms);i++)run.tick(1,ms);g.keys.clear();
   assert(v.model.position.x>10&&Math.abs(v.speed)<.15,'actual cart must stop loaded transporter');const stop=v.model.position.clone();
   assert(!g.vehicleClearOfHelper(stop.x-.15,stop.z,v.model.rotation.y)||!v.fits(stop.x-.15,stop.z,v.model.rotation.y,g.vanSpace),'true blockage');
   g.cart.root.position.set(8.15,0,4.35);g.cart.root.rotation.y=-.25;g.cart.sync();g.fitObstacles();
   assert(g.vehicleClearOfHelper(stop.x-.15,stop.z,v.model.rotation.y)&&v.fits(stop.x-.15,stop.z,v.model.rotation.y,g.vanSpace),'parked empty cart must free route');
   g.keys.add('KeyW');let ticks=0;for(;ticks<Math.ceil(5000/ms)&&v.model.position.x>=10;ticks++)run.tick(1,ms);g.keys.clear();
   assert(v.model.position.x<10,'real loaded return blocked after parking cart '+JSON.stringify({large,ms,stop:stop.toArray(),now:v.model.position.toArray(),speed:v.speed}));assert(v.cargo.includes(metal)&&v.cargo.includes(card));
   console.log('RETURN PASS',JSON.stringify({large,ms,from:stop.x,to:v.model.position.x,ticks,speed:v.speed}));
  }
  console.log('PASS both real van configurations, four frame budgets, true cart obstruction and loaded return after parking');return;
 }
 if(process.argv[2]==='--cart-gate'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  const push=(x,z,yaw,key,n)=>{
   g.cart.pushing=false;g.pos.set(x,0,z);g.aim(yaw,0);
   g.cart.root.position.set(x-Math.sin(yaw)*1.42,0,z-Math.cos(yaw)*1.42);
   g.cart.root.rotation.y=yaw;g.cart.sync();run.tick(2);
   run.face(g.cart.handle.x,g.cart.handle.y,g.cart.handle.z);
   run.byId('action').onclick();assert(g.cart.pushing,'engage actual cart');
   g.aim(yaw,0);g.keys.add(key);run.tick(n);g.keys.clear();
  };
  push(8.7,6.85,-Math.PI/2,'KeyW',110);
  assert(g.pos.x>12&&g.cart.root.position.x>13.4,'forward through gate');
  push(13.5,6.85,Math.PI/2,'KeyW',110);
  assert(g.pos.x<9&&g.cart.root.position.x<7.6,'centerline return clears relocated hopper switches');
  push(13.5,6.55,Math.PI/2,'KeyW',110);
  assert(g.pos.x<9&&g.cart.root.position.x<7.6,'return through gate');
  push(9.0,6.55,0,'KeyD',85);
  assert(g.pos.x>12.7&&g.cart.root.position.x>12.7,'sideways through gate next to terminal');
  console.log('PASS: actual cart engagement and travel through gate in both directions, including lateral approach');
  return;
 }
 if(process.argv[2]==='--yard-machine-loads'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  const box=m=>new g.T.Box3().setFromObject(m,true);
  const near=(a,b,t=.012)=>Math.abs(a-b)<=t;
  if(!process.argv.includes('--residue-only')&&!process.argv.includes('--car-only')&&!process.argv.includes('--depot-only')){
   const ramp={x:[17.74,22.66],z:[5.22,8.22],y:.002};
   const stripeClear=(stripe,isYard)=>{
    const b=box(stripe),c=b.getCenter(new g.T.Vector3());
    const raised=isYard&&c.x>ramp.x[0]&&c.x<ramp.x[1]&&c.z>ramp.z[0]&&c.z<ramp.z[1];
    if(raised)assert(b.min.x>=ramp.x[0]-.003&&b.min.z>=ramp.z[0]-.003&&b.max.x<=ramp.x[1]+.003&&b.max.z<=ramp.z[1]+.003,'stripe crosses platform edge');
    assert(near(b.min.y,raised?ramp.y:!isYard&&g.productionLayout.depot?.012:0,.004),'loading-zone stripe must touch surface: '+b.min.y);
   };
   g.yardBay.stripes.forEach(s=>stripeClear(s,true));g.pressBay.stripes.forEach(s=>stripeClear(s,false));
  }
  const check=(queue,ram,bed,label)=>{
   const boxes=queue.map(i=>box(i.mesh));
   for(const [i,a] of boxes.entries()){
    assert(a.min.x>=bed[0]-.003&&a.max.x<=bed[1]+.003&&a.min.z>=bed[2]-.003&&a.max.z<=bed[3]+.003,label+' cargo outside machine '+i);
    assert(a.min.y>=bed[4]-.003,label+' cargo intersects bed '+i+' bottom='+a.min.y);
    if(a.min.y>bed[4]+.012)assert(boxes.some((b,j)=>i!==j&&near(a.min.y,b.max.y)&&a.min.x<b.max.x&&a.max.x>b.min.x&&a.min.z<b.max.z&&a.max.z>b.min.z),label+' unsupported floating cargo '+i+' bottom='+a.min.y);
    for(let j=i+1;j<boxes.length;j++){
     const b=boxes[j],overlap=['x','y','z'].map(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k]));
     assert(overlap.some(d=>d<=.0015),label+' overlapping cargo '+i+','+j);
    }
    assert(box(ram).min.y>=a.max.y-.003,label+' moving platen penetrates cargo '+i);
   }
  };
  const add=(kinds,addOne)=>{
   for(const kind of kinds){const s=g.spawn(kind,30,5,1);assert(addOne(s));g.phys.removeBody(s.body);}
  };
  if(!process.argv.includes('--residue-only')&&!process.argv.includes('--car-only')){
   const before=g.save.cash,bed=[g.depotMachine.x-.97,g.depotMachine.x+.97,g.depotMachine.z-.69,g.depotMachine.z+.61,.54];
   add([4,4,3,3,0,1,2,2,2,2],s=>g.restoreDepotMetal(s,true));assert.equal(g.depotPress.volume,28);
   const expected=g.depotPress.queue.reduce((sum,s)=>sum+s.value,0);
   check(g.depotPress.queue,g.depotJaw,bed,'depot');g.depotPress.startNow();
   for(let i=0;i<150&&g.depotPress.queue.length;i++){run.tick(1);check(g.depotPress.queue,g.depotJaw,bed,'depot-compression');}
   assert.equal(g.depotPress.queue.length,0);assert.equal(g.save.cash,before+expected);
  }
  if(!process.argv.includes('--depot-only')&&!process.argv.includes('--car-only')){
   for(const [line,kinds,bed] of [[g.fiberLine,[5,7,7],[g.cSite.fiber.x-.64,g.cSite.fiber.x+.64,g.cSite.fiber.z-.50,g.cSite.fiber.z+.55,.49]],[g.plasticLine,[6,6,6],[g.cSite.plastic.x-.64,g.cSite.plastic.x+.64,g.cSite.plastic.z-.55,g.cSite.plastic.z+.50,.49]]]){
    const before=g.save.cash;
    add(kinds,s=>g.restoreResidue(line,s));check(line.queue,line.ram,bed,'residue '+line.accepts);
    const expected=line.queue.reduce((sum,s)=>sum+s.value,0);
    assert(line.start());
    for(let i=0;i<190&&line.queue.length;i++){run.tick(1);check(line.queue,line.ram,bed,'residue-compression '+line.accepts);}
    assert.equal(line.queue.length,0);if(line.accepts==='paper')assert(g.save.cash>=before);
   }
  }
  if(!process.argv.includes('--depot-only')&&!process.argv.includes('--residue-only')){
   for(const kind of [8,9,10]){
    for(const i of g.items)if(i.kind>=8&&i.kind<=10&&!i.gone){i.gone=true;g.phys.removeBody(i.body);g.scene.remove(i.mesh);}
    const before=g.save.cash,wreck=g.spawn(kind,g.carBay.x,g.carBay.z,.65);
    g.handleCarPress();assert.equal(wreck.mode,'carPress');
    const grounded=()=>{const b=box(wreck.mesh);assert(near(b.min.y,.484,.008),'car '+kind+' intersects or floats above bed: '+b.min.y);assert(box(g.carRam).min.y>=b.max.y-.003,'car platen penetrates hull');};
    grounded();
    for(let i=0;i<240&&!wreck.gone;i++){run.tick(1);if(!wreck.gone)grounded();}
    assert(wreck.gone);assert.equal(g.save.cash,before+wreck.value);
   }
  }
  console.log('PASS: depot XL mixed cargo, moving depot/fiber/plastic platens stay clear, paper and all 3 wrecks stay grounded through compression, payouts preserved');
  return;
 }

 if(process.argv[2]==='--cargo-visuals'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  const bb=m=>new g.T.Box3().setFromObject(m,true);
  const clear=vehicle=>{for(const s of vehicle.cargo.splice(0)){g.scene.remove(s.mesh);s.gone=true;}};
  const nonIntersect=(cargo,bed,label)=>{
   const boxes=cargo.map(s=>bb(s.mesh));
   for(const [i,a] of boxes.entries()){
    assert(a.min.x>=bed[0]-.002&&a.max.x<=bed[1]+.002,label+' cargo extends beyond side rail '+i);
    assert(a.min.z>=bed[2]-.002&&a.max.z<=bed[3]+.002,label+' cargo extends beyond platform '+i);
    assert(a.min.y>=bed[4]-.002,label+' cargo clips bed '+i);
    for(let j=i+1;j<boxes.length;j++){
     const b=boxes[j];
     const depth=['x','y','z'].map(k=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k]));
     assert(depth.some(d=>d<=.001),label+' interpenetrating scrap '+i+','+j+' overlap '+depth.join(','));
    }
    if(a.min.y>bed[4]+.01){
     const center=a.getCenter(new g.T.Vector3()),supported=boxes.some((b,j)=>i!==j&&Math.abs(a.min.y-b.max.y)<.011&&center.x>=b.min.x-.001&&center.x<=b.max.x+.001&&center.z>=b.min.z-.001&&center.z<=b.max.z+.001);
     // Some irregular shapes bridge two neighboring loads; test the
     // geometry overlap condition separately, not their exact vertices.
     assert(supported||boxes.some((b,j)=>i!==j&&Math.abs(a.min.y-b.max.y)<.011&&a.min.x<b.max.x&&a.max.x>b.min.x&&a.min.z<b.max.z&&a.max.z>b.min.z)||label==='cart-tray',label+' scrap floating without support');
    }
   }
  };
  g.cart.root.position.set(0,0,0);g.cart.root.rotation.y=0;
  for(let step=0;step<16;step++){
   for(const w of g.cart.wheels)w.rotation.x=step*Math.PI/32;
   g.cart.sync();for(const w of g.cart.wheels){const b=bb(w);assert(b.min.y>=-.0001&&b.min.y<.004,'rolling tyre penetrates floor: '+b.min.y);}
  }
  const fill=(kinds,receive)=>{for(const k of kinds)assert(receive(g.spawn(k,-25,-10,1)));};
  for(const [isTray,kinds] of [[false,[4,4,4,0]],[false,[3,2,1,0]],[false,Array(10).fill(5)],[true,Array(12).fill(1)]]){
   g.cart.setTray(isTray);fill(kinds,g.receiveInCart);g.cart.sync();
   nonIntersect(g.cart.cargo,[-.47,.47,-.61,.64,.38],isTray?'cart-tray':'cart');
   assert(g.cart.volume<=g.cart.capacity);
   clear(g.cart);
  }
  g.utility.model.position.set(0,0,0);g.utility.model.rotation.y=0;g.utility.setPickup(false);g.utility.setBed(false);
  fill([4,4,4,4,3,0],g.loadUtility);g.utility.sync();
  nonIntersect(g.utility.cargo,[-.64,.64,.25,1.12,.685],'van');clear(g.utility);
  assert(g.utility.setPickup(true));fill([3,4,4],g.loadUtility);g.utility.sync();
  nonIntersect(g.utility.cargo,[-.64,.64,.21,1.14,.665],'pickup');clear(g.utility);
  assert(g.utility.setPickup(false));g.utility.setBed(true);
  fill([4,4,4,4,3,3,0,0,0,0,0,0],g.loadUtility);g.utility.sync();
  nonIntersect(g.utility.cargo,[-.8,.8,.105,1.79,.735],'van-xl');
  assert.equal(g.utility.volume,30);
  const first=g.utility.cargo[0],before=first.mesh.position.clone();
  g.utility.model.position.set(10,0,2);g.utility.sync();
  assert(first.mesh.position.distanceTo(before.clone().add(new g.T.Vector3(10,0,2)))<.001,'load must follow vehicle');
  console.log('PASS: round cart tyres stay above floor at 16 roll angles, mixed cargo no clipping in cart/base+tray, van, pickup, XL; load follows vehicle');
  return;
 }

 if(process.argv[2]==='--cart-audio'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1'),g=run.runtime;
  await g.mix.decoding;assert.equal(g.mix.buffers.size,52);
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  g.cart.root.position.set(-20,0,-8);g.cart.root.rotation.y=0;g.cart.sync();
  g.pos.set(-20,0,-6.5);run.face(-20,.78,-8);
  run.byId('action').onclick();assert(g.cart.pushing);
  const creaks=()=>audioPlays.filter(name=>name.endsWith('/cart_squeak.wav')).length;
  const before=creaks();run.tick(10);
  assert(!g.mix.cartLoop);assert.equal(creaks(),before);
  g.keys.add('KeyW');run.tick(80);
  assert(g.mix.cartSpeed>.9);
  assert.equal(creaks(),before,'a short roll should not squeak');
  run.tick(65);assert(creaks()>before,'after sufficient real movement a quiet creak should play');
  const afterRolling=creaks();g.keys.clear();run.tick(100);
  assert.equal(g.mix.cartSpeed,0);assert.equal(creaks(),afterRolling);
  // Place at the north wall. Input is still held; the cart cannot advance.
  g.cart.root.position.set(-20,0,-23.7);g.cart.sync();g.pos.set(-20,0,-22.28);
  g.aim(0,0);g.keys.add('KeyW');run.tick(60);
  const blocked=g.cart.root.position.clone();const afterBlocked=creaks();
  run.tick(120);assert(g.cart.root.position.distanceTo(blocked)<.001);
  assert.equal(g.mix.cartSpeed,0);assert.equal(creaks(),afterBlocked);
  g.keys.clear();g.keys.add('KeyS');run.tick(18);assert(g.mix.cartSpeed>.5);
  run.byId('pauseButton').onclick();run.tick(5);assert.equal(g.mix.cartSpeed,0);
  const paused=creaks();run.tick(90);assert.equal(creaks(),paused);
  console.log('PASS: real cart action, short roll, distance-gated squeak, stationary and wall silence, pause silence');
  return;
 }
 if(process.argv[2]==='--crafting'){
  releaseAudio();releaseLateSound();
  const storage=new Map(),run=await boot(storage,()=>.43,'',true),g=run.runtime;
  const aimStation=(r,name)=>{const gg=r.runtime,t=gg.terminals.find(x=>x.name===name),dir=new gg.T.Vector3(0,0,1).applyQuaternion(t.face.getWorldQuaternion(new gg.T.Quaternion()));gg.pos.copy(t.center).addScaledVector(dir,1.55);gg.pos.y=0;gg.camera.position.copy(gg.pos).add(new gg.T.Vector3(0,1.66,0));gg.camera.lookAt(t.center);gg.camera.updateMatrixWorld();assert(gg.aimTerminal()===t,name);};
  g.save.cash=200;aimStation(run,'Gully');run.key('KeyU');assert(run.byId('shop').open);
  let cards=run.byId('upgrades').children.filter(b=>!b.hidden);
  assert(cards.length>=5);const blueprint=cards.find(b=>b.children[0].textContent==='Lebendfalle');assert(blueprint&&!blueprint.disabled);blueprint.onclick();
  assert.equal(g.save.trap,1);assert.equal(g.save.trapCrafted,0);assert(!g.toolInventory.slots.includes('trap'));assert(!g.rats.trapPlacement);
  run.byId('close').onclick();
  run.key('KeyC');assert(run.byId('craftDialog').open);
  const recipeCards=run.byId('craftRecipes').children;assert.equal(recipeCards.length,4);
  assert(recipeCards.some(c=>c.children[0].textContent.includes('Sortierweiche')));
  assert(recipeCards.some(c=>c.children[0].textContent.includes('Materialpuffer')));
  const trap=recipeCards.find(c=>c.children[0].textContent==='Lebendfalle');assert(trap);trap.children.at(-1).onclick();assert.equal(g.save.craftMode,1);
  run.key('KeyC');assert(!run.byId('craftDialog').open);
  const addMetal=r=>{
   const gg=r.runtime;const item=gg.spawn(0,-6.65,-6.52,.4);gg.takeInHand(item,true,0);
   gg.pos.set(-6.65,0,-6.52);r.face(-6.65,.87,-8.12);r.byId('action').onclick();return item;
  };
  assert(addMetal(run).gone);assert.equal(g.save.trapPieces,1);assert(!g.toolInventory.slots.includes('trap'));
  assert(addMetal(run).gone);assert.equal(g.save.trapPieces,2);assert(!g.toolInventory.slots.includes('trap'));
  g.persist();const resumed=await boot(storage,()=>.43,'',true),r=resumed.runtime;
  assert.equal(r.save.trapCrafted,0);assert.equal(r.save.trapPieces,2);assert(!r.toolInventory.slots.includes('trap'));
  assert(addMetal(resumed).gone);assert.equal(r.save.trapCrafted,1);assert.equal(r.save.trapPieces,0);assert(r.toolInventory.slots.includes('trap'));assert(!r.rats.trapPlacement,'craft must not deploy trap automatically');
  r.persist();const done=await boot(storage,()=>.43,'',true);assert(done.runtime.toolInventory.slots.includes('trap'));assert(!done.runtime.rats.trapPlacement);
  const legacy=await boot(new Map([['recyclinghalle-01',JSON.stringify({trap:1,cash:42})]]),()=>.43,'');
  assert.equal(legacy.runtime.save.cash,42);assert.equal(legacy.runtime.save.trapCrafted,1);assert(legacy.runtime.toolInventory.slots.includes('trap'));
  const touchRun=await boot(new Map(),()=>.43,'?touch=1');touchRun.byId('quickMenuButton').onclick();touchRun.byId('quickCraft').onclick();assert(touchRun.byId('craftDialog').open);
  touchRun.byId('craftBack').onclick();assert(!touchRun.byId('craftDialog').open);
  for(const t of g.terminals){
   if(t.name==='Sammler'||t.name==='Hofhelfer')continue; // separately extended by robot/worker patch
   const opt=g.stationOptions(t);assert(Object.keys(opt).length>=5,t.name);
   assert(Object.keys(opt).every(key=>g.offerings.some(o=>o.key===key)),t.name+' invalid key');
  }
  aimStation(done,'Gully');done.key('KeyU');cards=done.byId('upgrades').children.filter(b=>!b.hidden);
  const light=cards.find(b=>b.children[0].textContent==='Hallenbeleuchtung');assert(light&&!light.disabled);
  const cash=done.runtime.save.cash;light.onclick();assert.equal(done.runtime.save.hallLights,1);assert.equal(done.runtime.save.cash,cash-18);
  cards=done.byId('upgrades').children.filter(b=>!b.hidden);cards.find(b=>b.children[0].textContent==='Hallenbeleuchtung').onclick();assert.equal(done.runtime.save.hallLights,2);assert.equal(done.runtime.save.cash,cash-60);
  assert(done.runtime.upgradeRequirements('yardLights').length);done.runtime.persist();
  const lightSaved=await boot(storage,()=>.43,'');assert.equal(lightSaved.runtime.save.hallLights,2);
  console.log('PASS: actual C inventory/Craft menu, physical 3-metal trap recipe and partial reload, legacy owners, mobile navigation, contextual options and real lighting purchase/restore');return;
 }

 if(process.argv[2]==='--vacuum'){
  releaseAudio();releaseLateSound();
  const base={cash:1000,magnet:3,vacuum:1,shift:{v:1,items:[['loose',0,-2,.4,0],['loose',5,-1.75,.34,0],['loose',2,-2.35,.38,0]],player:[-2,3,0],cart:[-4.8,4.8,0],utility:[15,5,0],cartTour:false,vacuum:{mode:0,counts:[249,0,0,0,0,0,0,0]}}};
  const key='recyclinghalle-01',storage=new Map([[key,JSON.stringify(base)]]);
  const run=await boot(storage,()=>.43,'',true),g=run.runtime;
  assert(g.save.vacuum===1&&g.save.magnet===3);
  const slot='Digit'+(g.toolInventory.slots.indexOf('vacuum')+1);
  const metal=g.items.find(s=>s.kind===0&&!s.gone),carton=g.items.find(s=>s.kind===5&&!s.gone),rare=g.items.find(s=>s.kind===2&&!s.gone);rare.rare=1;
  const cash=g.save.cash;
  run.key(slot);assert(g.vacuumDebug().equipped);run.face(metal.body.position.x,metal.body.position.y,metal.body.position.z);run.key('KeyE');run.tick(18);
  const sack=g.items.find(s=>s.kind===14&&!s.gone);
  assert(sack,'full tank should spawn physical sack '+JSON.stringify(g.vacuumDebug().vacuum));assert.equal(sack.sack[0],250);
  assert(metal.gone&&!carton.gone&&!rare.gone);assert.equal(g.save.cash,cash);assert.equal(g.vacuumDebug().tank,0);
  run.key('KeyR');assert.equal(g.vacuumDebug().vacuum.mode,1);run.face(carton.body.position.x,carton.body.position.y,carton.body.position.z);run.tick(20);assert(carton.gone);assert.equal(g.vacuumDebug().tank,1);
  run.key(slot);assert(!g.vacuumDebug().equipped);
  const pt=sack.body.position;g.pos.set(pt.x,0,pt.z+1.4);run.face(pt.x,pt.y,pt.z);
  run.byId('leftHand').onclick();assert(g.state().held.includes(sack),'two-hand sack pickup');assert.equal(sack.volume,2);
  g.pos.set(0,0,-3.7);run.face(0,1,-6.2);run.key('KeyE');assert.equal(g.state().load.length,4);assert.equal(g.state().volume,4);assert.equal(sack.sack[0],246);assert(g.state().held.includes(sack));assert.equal(g.save.cash,cash);
  run.key('KeyE');assert.equal(sack.sack[0],246,'full station cannot remove additional contents');
  // Operate the real press lever with the sack still held, then refill it.
  run.tick(20);
  const arm=g.controls[0].getObjectByName('Schalthebel');const lever=arm.localToWorld(new g.T.Vector3(0,.49,0));
  let aimedLever=false;
  for(const [dx,dz] of [[0,1.4],[1.4,0],[-1.4,0],[.85,1.35],[-.85,1.35]]){g.pos.set(lever.x+dx,0,lever.z+dz);run.face(lever.x,lever.y,lever.z);if(g.gripAimed()===g.controls[0]){aimedLever=true;break;}}
  assert(aimedLever,'real press lever must be accessible');run.key('KeyE');assert(g.state().cycle>0);assert(g.state().held.includes(sack)&&sack.sack[0]===246);
  run.tick(140);assert.equal(g.state().load.length,0);assert(g.save.cash>cash);const afterPress=g.save.cash;
  g.pos.set(0,0,-3.7);run.face(0,1,-6.2);run.key('KeyE');assert.equal(g.state().volume,4);assert.equal(sack.sack[0],242);assert.equal(g.save.cash,afterPress);
  g.persist();const restarted=await boot(storage,()=>.43,'',true),n=restarted.runtime;
  const restored=n.state().held.find(s=>s.kind===14);assert(restored);assert.equal(restored.sack[0],242);assert.equal(n.state().volume,4);assert.equal(n.vacuumDebug().vacuum.counts[5],1);assert.equal(n.save.cash,afterPress);
  // A near-empty legitimate saved sack vanishes only when the last piece is accepted.
  const save=JSON.parse(storage.get(key));save.shift.items=save.shift.items.filter(x=>x[0]!=='press');const bagRow=save.shift.items.findIndex(x=>x[1]===14);save.shift.sackRows=[[bagRow,[2,0,0,0,0,0,0,0]]];
  storage.set(key,JSON.stringify(save));const final=await boot(storage,()=>.43,'',true),f=final.runtime;const last=f.state().held.find(s=>s.kind===14);assert(last);
  f.pos.set(0,0,-3.7);final.face(0,1,-6.2);final.key('KeyE');assert(last.gone&&!f.state().held.includes(last));assert.equal(f.state().load.length,2);
  f.persist();assert(!JSON.parse(storage.get(key)).shift.items.some(r=>r[1]===14));

  const tierSave=JSON.parse(JSON.stringify(base));tierSave.shift.items=[];tierSave.shift.vacuum={mode:0,counts:[123,0,0,0,0,0,0,0]};
  const tierStorage=new Map([[key,JSON.stringify(tierSave)]]),upgrade=await boot(tierStorage,()=>.43,'?touch=1'),ug=upgrade.runtime;
  ug.save.magnet=2;assert(ug.upgradeRequirements('vacuum').length);ug.save.magnet=3;
  const terminal=ug.terminals.find(t=>t.name==='Werkzeuge');assert(terminal);
  const direction=new ug.T.Vector3(0,0,1).applyQuaternion(terminal.face.getWorldQuaternion(new ug.T.Quaternion()));
  ug.pos.copy(terminal.center).addScaledVector(direction,1.55);ug.pos.y=0;ug.camera.position.copy(ug.pos).add(new ug.T.Vector3(0,1.66,0));ug.camera.lookAt(terminal.center);ug.camera.updateMatrixWorld();
  assert(ug.aimTerminal()===terminal);upgrade.key('KeyU');assert(upgrade.byId('shop').open);
  const button=upgrade.byId('upgrades').children.find(b=>!b.hidden&&b.children[0].textContent.includes('Staubsauger'));assert(button&&!button.disabled);button.onclick();
  assert.equal(ug.save.vacuum,2);assert.equal(ug.vacuumDebug().tank,123);upgrade.byId('close').onclick();
  upgrade.key('Digit'+(ug.toolInventory.slots.indexOf('vacuum')+1));ug.hud();assert(!upgrade.byId('vacuumMaterial').hidden);
  upgrade.byId('vacuumMaterial').onclick();assert.equal(ug.vacuumDebug().vacuum.mode,1);assert.equal(ug.vacuumDebug().vacuum.counts[0],123);
  ug.persist();const tierReload=await boot(tierStorage,()=>.43,'?touch=1');assert.equal(tierReload.runtime.save.vacuum,2);assert.equal(tierReload.runtime.vacuumDebug().vacuum.counts[0],123);
  // Actual matching machine limits for all other selectable material kinds.
  const aimMachine=(r,p,target)=>{const gg=r.runtime;for(const [dx,dz] of [[0,2.1],[0,-2.1],[2.1,0],[-2.1,0],[1.4,1.4],[-1.4,1.4]]){gg.pos.set(p.x+dx,0,p.z+dz);r.face(p.x,p.y,p.z);if(gg.handFocus().station===target&&!gg.gripAimed())return true;}return false;};
  for(const [kind,station] of [[5,'paper'],[7,'fiber'],[6,'plastic']]){
   const counts=[0,0,0,0,0,0,0,0];counts[kind]=5;
   const data={...base,shift:{...base.shift,items:[['hand',14,-2,1,3,0]],sackRows:[[0,counts]],vacuum:{mode:0,counts:[0,0,0,0,0,0,0,0]}}};
   const store=new Map([['recyclinghalle-playtest-01',JSON.stringify(data)]]),r=await boot(store,()=>.43,'?playtest=1',true),x=r.runtime,bag=x.state().held[0];assert(bag?.sack);
   x.pos.set(0,0,-3.7);r.face(0,1,-6.2);r.key('KeyE');assert.equal(bag.sack[kind],5,'wrong material rejected');
   const line=station==='paper'?x.paperLine:station==='fiber'?x.fiberLine:x.plasticLine;
   assert(aimMachine(r,line.point,station),station+' station aim');r.key('KeyE');
   const queued=station==='paper'?line.load:line.queue;assert.equal(queued.length,line.capacity);assert.equal(queued.every(s=>s.kind===kind),true);
   assert.equal(bag.sack[kind],5-line.capacity);assert(x.state().held.includes(bag));
  }
  console.log('PASS vacuum actual inventory/key/touch, exact full physical sack, protected rare loot, two-hand pickup, capacity-bound unload, compatible/rejected four materials, real lever cycle while bag held, tier purchase/partial tank and held-bag reload, empty sack removed');
  return;
 }
 if(process.argv[2]==='--v100-tools'){
  releaseAudio();releaseLateSound();
  const storage=new Map();
  const run=await boot(storage,()=>.43,'?playtest=1'),g=run.runtime;
  run.tick(2);
  const initial=Array.from(g.toolInventory.slots);assert.equal(initial.filter(Boolean).length,4);
  run.key('KeyI');assert(run.byId('inventoryDialog').open);
  const edit=run.byId('inventoryDialog').querySelectorAll('.ti-edit-slot');assert.equal(edit.length,5);
  const portraits=edit.map((button,i)=>({item:initial[i],image:button.querySelector('.ti-portrait')}));
  for(const {item,image} of portraits){
   if(!item){assert(!image);continue;}
   assert(image.src.startsWith('data:image/svg+xml,'));
   const svg=decodeURIComponent(image.src.split(',')[1]);assert((svg.match(/<path /g)||[]).length>12,item);
   if(process.argv.includes('--dump-portraits'))fs.writeFileSync('/tmp/v100-'+item+'.svg',svg);
  }
  edit[0].fire('dragstart');edit[4].fire('dragover');edit[4].fire('drop');
  const result=initial.slice();[result[0],result[4]]=[result[4],result[0]];
  assert.deepEqual(Array.from(g.toolInventory.slots),result);
  run.byId('inventoryDialog').querySelector('.ti-close').fire('click');
  assert(!run.byId('inventoryDialog').open);
  const slot=tool=>'Digit'+(result.indexOf(tool)+1);
  run.key(slot('magnet'));assert(g.state().tool);
  run.key(slot('tablet'));assert(g.tabletEquipped()&&!g.state().tool);
  run.key('KeyE');assert(run.byId('tabletOverview').open);assert(!run.byId('shop').open);
  const rows=run.byId('tabletMachineList').children;
  assert(rows.length>=7);assert.equal(rows[0].children[0].textContent,'Metallpresse');
  const money=g.save.cash;run.byId('tabletOverviewClose').onclick();assert.equal(g.save.cash,money);
  run.key(slot('tablet'));assert(!g.tabletEquipped());
  run.key('KeyQ');assert(run.byId('quickMenu').open);
  run.byId('quickAchievements').onclick();assert(run.byId('achievements').open);
  const nodes=run.byId('achievementGraph').querySelectorAll('.am-node');assert.equal(nodes.length,7);
  nodes[0].fire('pointerenter');assert(run.byId('achievementGraph').querySelector('.am-goal').textContent);
  nodes[0].fire('click');assert.equal(g.tracked(),0);
  run.byId('achievementBack').onclick();assert(!run.byId('trackedAchievement').hidden);
  let spot=null;
  for(let z=-4;z<9&&!spot;z+=.5)for(let x=-8;x<9;x+=.5)if(g.trapFloor(x,z)&&g.trapFloor(x,z+1.25)){spot=[x,z];break;}
  assert(spot);
  g.pos.set(spot[0],0,spot[1]+1.25);run.face(spot[0],.23,spot[1]);
  run.key(slot('trap'));run.key('KeyE');assert(g.rats.trapPlacement);
  const placed=g.rats.trapPlacement;
  assert(Math.abs(placed.x-spot[0])<.01&&Math.abs(placed.z-spot[1])<.01);
  const next=await boot(storage,()=>.43,'?playtest=1');const n=next.runtime;
  assert.deepEqual(Array.from(n.toolInventory.slots),result);assert.equal(n.tracked(),0);
  assert(n.rats.trapPlacement);
  n.pos.set(placed.x,0,placed.z+1.25);next.face(placed.x,.23,placed.z);
  assert(n.trapAimed());next.key(slot('trap'));next.key('KeyE');assert.equal(n.rats.trapPlacement,null);
  assert.deepEqual(Array.from(n.toolInventory.slots),result);
  console.log('PASS: V100 connected inventory drag, number selection, tablet read-only machine view, Q achievement graph and hover, tracked HUD, trap placement/reload/collection');
  return;
 }
 if(process.argv[2]==='--rat-retrieval'){
  releaseAudio();releaseLateSound();
  const storage=new Map(),run=await boot(storage,()=>.43,''),g=run.runtime;
  run.tick(30);
  assert(g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|')));
  // Disable existing loose items so the rat has exactly one intended pickup.
  for(const item of g.items)if(item.mode==='loose')item.gone=true;
  const stolen=g.spawn(1,-6.2,7.1,.15),baseValue=stolen.value;
  const cash=g.save.cash;g.rats.setTrap(false);g.rats.timer=0;g.rats.next=0;
  for(let t=0;t<240&&stolen.mode!=='rat';t++)run.tick(1);
  assert.equal(stolen.mode,'rat');assert(!stolen.body.world);
  const rat=g.rats.rats[0];
  run.tick(6);
  g.pos.set(stolen.mesh.position.x,0,stolen.mesh.position.z+1.4);
  run.face(stolen.mesh.position.x,stolen.mesh.position.y,stolen.mesh.position.z);
  g.camera.lookAt(stolen.mesh.position);g.camera.updateMatrixWorld();g.hud();assert.match(run.byId('focusLabel').textContent,/Ratte.*×2/);
  run.byId('view').onpointerdown({pointerType:'mouse',button:2,preventDefault(){}});
  assert.equal(stolen.mode,'hand');assert.equal(stolen.hand,1);assert.equal(stolen.ratRecovered,true);assert.equal(stolen.value,baseValue*2);
  assert(stolen.body.world);assert(g.state().held.includes(stolen));
  assert.equal(rat.frightened,true);assert.equal(g.rats.carriedLoot().length,0);
  const decoy=g.spawn(0,rat.root.position.x,rat.root.position.z,.15);
  run.tick(130);assert.equal(g.rats.rats.length,0);
  assert.equal(decoy.mode,'loose');
  assert.equal(g.save.cash,cash);assert.equal(g.rats.steals,0);assert.equal(g.rats.caught,0);
  run.byId('view').onpointerdown({pointerType:'mouse',button:2,preventDefault(){}});
  assert.equal(stolen.mode,'loose');assert(stolen.body.world);
  // The same recovered physical part can be stolen again. The trap still
  // rescues it, but cannot repeatedly earn a capture bonus or multiply value.
  decoy.gone=true;
  g.rats.setTrap(true);g.rats.timer=0;g.rats.next=0;
  stolen.body.position.set(-6.2,.15,7.1);stolen.body.velocity.setZero();stolen.body.angularVelocity.setZero();stolen.body.aabbNeedsUpdate=true;stolen.body.wakeUp();
  for(let t=0;t<420&&g.rats.caught===0;t++)run.tick(1);
  assert.equal(g.rats.caught,1);assert.equal(stolen.mode,'loose');assert.equal(stolen.value,baseValue*2);assert.equal(g.save.cash,cash);
  // Aim at previously rescued cargo and then save it as loose stock.
  for(let t=0;t<30;t++)run.tick(1);
  g.pos.set(stolen.mesh.position.x,0,stolen.mesh.position.z+1.35);
  run.face(stolen.mesh.position.x,stolen.mesh.position.y,stolen.mesh.position.z);
  g.camera.lookAt(stolen.mesh.position);g.camera.updateMatrixWorld();g.hud();
  assert.match(run.byId('focusLabel').textContent,/Gerettet ×2/);
  g.persist();
  const loaded=await boot(storage,()=>.43,''),r=loaded.runtime;
  const recovered=r.items.find(s=>s.ratRecovered&&!s.gone);
  assert(recovered);assert.equal(recovered.value,baseValue*2);
  assert.equal(r.items.filter(s=>!s.gone&&s.ratRecovered).length,1);
  // A recovered part must retain its bonus when dropped onto the physical
  // pile; the ordinary compressed pile representation cannot store flags.
  r.rats.timer=1000;
  recovered.body.position.set(-20,.25,6);recovered.body.velocity.setZero();recovered.body.angularVelocity.setZero();recovered.body.aabbNeedsUpdate=true;recovered.body.wakeUp();recovered.roof=true;
  const ordinary=r.spawn(1,-21,6,.25);ordinary.roof=true;ordinary.body.velocity.setZero();ordinary.body.angularVelocity.setZero();
  for(let t=0;t<150&&!ordinary.gone;t++)loaded.tick(1);
  assert(ordinary.gone,'ordinary roof steel compacts normally');
  assert(!recovered.gone&&recovered.ratRecovered&&recovered.value===baseValue*2,'marked loot must never be compacted into an unmarked pile item');
  // Press the restored part normally, consuming it for its enhanced price.
  const revenue=r.save.manualRevenue,sold=r.save.sold;
  assert(r.deposit(recovered,true));loaded.tick(24);r.beginPress(true);
  for(let t=0;t<180&&!recovered.gone;t++)loaded.tick(1);
  assert(recovered.gone);assert.equal(r.save.manualRevenue-revenue,baseValue*2);assert.equal(r.save.sold-sold,1);
  // New trap catches still pay $5, and award ×2 on sale rather than on capture.
  const fresh=r.spawn(0,-6.2,7.1,.15),freshValue=fresh.value,trapBefore=r.save.cash;
  for(const item of r.items)if(item!==fresh&&item.mode==='loose')item.gone=true;
  r.rats.setTrap(true);r.rats.timer=0;r.rats.next=0;
  for(let t=0;t<420&&r.rats.caught===0;t++)loaded.tick(1);
  assert.equal(r.rats.caught,1);assert.equal(fresh.ratRecovered,true);assert.equal(fresh.value,freshValue*2);assert.equal(r.save.cash-trapBefore,5);
  console.log('PASS: actual aimed rat cargo pickup, ×2 value, re-steal trap without repeated bonus, aimed rescued cargo label, persisted value and exact sale, first trap capture earns $5 and doubled value');
  return;
 }
 if(campaign){releaseAudio();releaseLateSound();return require(process.argv.includes('--walk')?'./walk.cjs':'./campaign.cjs')(boot);}
 if(process.argv[2]==='--pace'){
  releaseAudio();releaseLateSound();
  return require('./pace.cjs')(boot,process.argv.slice(3));
 }
 get('overlay').hidden=true;get('game').inert=true;
 await get('start').onclick();assert(!g.state().running);
 frames(1);assert.equal(get('startup').hidden,false);assert(!g.state().running);
 frames(1);assert(get('startup').hidden);assert(!get('overlay').hidden);assert(!get('game').inert);
 get('firstShiftHome').onclick();assert(get('firstShift').open);
 assert.equal(get('firstMetal').textContent,'0 / 1');assert.equal(get('firstPaper').textContent,'0 / 3');
 assert.equal(get('firstUpgrade').textContent,'0 / 1');
 const roadmap=(id,name)=>get(id).children.find(line=>line.children[0].textContent===name).children[1].textContent;
 assert.match(roadmap('firstShiftRoadmap','Automatisierung'),/Automatik.*noch.*35/);
 assert.match(roadmap('firstShiftRoadmap','Firmengelände'),/Anlieferhof.*noch.*45/);
 get('firstShiftBack').onclick();
 const start=get('start').onclick();
 assert(!get('startup').hidden);assert(get('game').inert);assert(!g.state().running);
 const beforeStart=g.pos.clone();g.keys.add('KeyW');frames(8);
 assert.equal(g.state().now,0);assert(g.pos.equals(beforeStart));
 releaseAudio();await start;assert(!get('firstShift').open);
 assert(get('startup').hidden);assert(!get('game').inert);assert(!g.keys.size);assert(g.state().running);
 assert(g.mix.buffers.has('step_0'));assert(!g.mix.buffers.has('press_auto'));
 assert.equal(get('overlay').hidden,true);
 releaseLateSound();await g.mix.decoding;assert.equal(g.mix.buffers.size,52);
 // Wayfinding is stationary scenery, even when the existing door moves.
 const arms=[];
 g.scene.traverse(o=>{if(o.name==='Schalthebel')arms.push(o)});
 assert.equal(arms.length,15);
 for(const arm of arms)g.pullLever(arm.parent);
 g.animateHandles(.22);assert(arms.every(a=>a.rotation.x>1.8));
 g.animateHandles(.67);assert(arms.every(a=>a.rotation.x===.28));
 console.log('PASS: 15 levers travel and return');
 const faces=[];
 const markings=[];
 g.scene.traverse(o=>{if(o.userData.flatSign)faces.push(o);if(o.name==='Markierung Fahrweg')markings.push(o);});
 assert.deepEqual(faces.map(o=>o.name),['ANLIEFERHOF','STARTHALLE','UMSCHLAGLAGER','ANLIEFERHOF','INDUSTRIEHOF','UMSCHLAGLAGER']);
 for(let i=0;i<faces.length;i+=2){
  const [out,back]=faces.slice(i,i+2);
  assert(out.position.x<back.position.x);assert.equal(out.rotation.y,-Math.PI/2);assert.equal(back.rotation.y,Math.PI/2);
  assert(out.geometry.index.count>18&&back.geometry.index.count>18);
  assert.equal(out.position.z,6.85);
 }
 assert(markings.length>=12);
 // The initial layout now moves C's loading pads off that road. Compare the
 // entire visible dash width against actual current footprints, not old
 // X-only bounds (which incorrectly forbid normal road markings in C).
 const gaps=[[17.74,22.66],[41.15,47.25]];
 if(!g.productionLayout.depot)gaps.push([g.depotDock.x-1.875,g.depotDock.x+1.875]);
 if(!g.productionLayout.bulk)gaps.push([g.bulkSite.park.x-1.575,g.bulkSite.park.x+1.575]);
 if(!g.productionLayout.industry)gaps.push([53.275,57.925],[64.4,69.6]);
 for(const mark of markings){const x=mark.position.x,w=mark.scale.x/2;assert(gaps.every(([a,b])=>x+w<=a||x-w>=b),'mark on actual loading pad '+x);}
 for(const mark of markings){assert.equal(mark.position.z,6.85);assert(mark.position.y<.09);}
 assert(g.gate.body.world&&g.depotGate.body.world&&g.industryGate.body.world);
 for(const [webgl,cap] of [[false,150],[true,4000]]){
  assert.deepEqual(Array.from(g.pileProfile(webgl)),[cap,true,true,4000]);
 }

 // Keyboard moves the camera, and boots play on distance, not elapsed time.
 g.keys.add('KeyW');frames(30);g.keys.clear();assert(g.pos.z<3);
 assert(audioPlays.some(n=>n.includes('step_')));
 const footCount=audioPlays.filter(n=>n.includes('step_')).length;
 frames(18);assert.equal(audioPlays.filter(n=>n.includes('step_')).length,footCount);
 const a=g.items.find(s=>s.mode==='loose'&&s.volume===1);
 const second=g.items.find(s=>s!==a&&s.mode==='loose'&&s.volume===1);
 const third=g.items.find(s=>s!==a&&s!==second&&s.mode==='loose'&&s.volume===1);
 const big=g.items.find(s=>s.mode==='loose'&&s.volume===2);
 function hold(s,method){
  g.pos.set(s.body.position.x,0,s.body.position.z+1.35);point(s.body.position.x,s.body.position.y,s.body.position.z);
  if(method==='touch')get('action').onclick();else key('KeyE');
 }
 hold(a,'touch');assert.equal(g.state().held[0],a);
 hold(big,'key');assert.equal(g.state().held.length,1);
 hold(second,'key');assert.equal(g.state().held[1],second);frames(2);
 assert(a.body.position.distanceTo(second.body.position)>.40);
 hold(third,'touch');assert.equal(g.state().held.length,2);
 g.pos.set(0,0,-4);point(0,.9,-6.2);get('drop').onclick();frames(20);
 assert.equal(g.state().volume,2);assert.equal(g.state().held.length,0);assert.equal(g.state().cycle,0);assert.equal(g.save.cash,0);
 get('action').onclick();assert(g.state().cycle>0);frames(108);
 assert.equal(g.save.cash,a.value+second.value);assert.equal(g.state().volume,0);
 hold(big,'touch');assert.equal(g.state().held[0],big);
 hold(third,'key');assert.equal(g.state().held.length,1);
 key('KeyX');assert.equal(g.state().held.length,0);
 assert(audioPlays.some(n=>n.includes('bin_light')));assert(audioPlays.some(n=>n.includes('press_manual')));
 assert(writes.has('recyclinghalle-01'));
 // Actual pause stops simulation; the settings sliders save without resetting game progress.
 const originalRender=g.renderer.render.bind(g.renderer);let graphicsFrames=0;
 g.renderer.render=(...args)=>{graphicsFrames++;return originalRender(...args);};
 const nativeCanvas=g.renderer.domElement,nativePixels=nativeCanvas.width*nativeCanvas.height;
 key('KeyP');assert(get('pause').open);const pausedAt=g.state().now;frames(15);assert.equal(g.state().now,pausedAt);
 assert.equal(graphicsFrames,1,'the pause screen does not re-render a static 3D world');
 get('volumeSetting').value='34';get('volumeSetting').oninput();assert.equal(g.mix.volume,.34);
 get('lookSetting').value='130';get('lookSetting').oninput();assert.equal(g.prefs.sensitivity,130);
 get('bobSetting').checked=false;get('bobSetting').onchange();assert.equal(g.prefs.bob,false);
 const lowRes=get('lowResSetting');lowRes.checked=true;lowRes.onchange();
 assert.equal(g.prefs.lowRes,true);assert(nativeCanvas.width*nativeCanvas.height/nativePixels<.57);
 assert.equal(g.camera.aspect,375/800);frames(15);assert.equal(graphicsFrames,2,'paused resize redraws once');
 assert.equal(JSON.parse(writes.get('recyclinghalle-settings-01')).lowRes,true);
 assert.equal(JSON.parse(writes.get('recyclinghalle-settings-01')).volume,34);
 lowRes.checked=false;lowRes.onchange();assert.equal(nativeCanvas.width*nativeCanvas.height,nativePixels);
 get('resume').onclick();frames(5);assert(g.state().now>pausedAt);assert.equal(graphicsFrames,7);
 g.renderer.render=originalRender;
 function runPaper(useFixtures=false){
  if(useFixtures)while(!g.paperLine.full)g.depositPaper(g.spawn(5,-4.3,-3.1,.55));
  g.pos.set(-4.3,0,-3.75);point(-4.3,.77,-5.95);frames(18);
  assert(g.paperLine.full);assert(!g.paperLine.running);
  get('action').onclick();assert(g.paperLine.running);frames(125);assert.equal(g.paperLine.load.length,0);
 }
 const paper=g.items.find(s=>s.material==='paper'&&!s.gone);
 assert(paper);hold(paper,'touch');assert(g.state().held.includes(paper));
 g.pos.set(-4.3,0,-3.75);point(-4.3,.77,-5.95);
 const beforePaper=g.save.cash;get('action').onclick();frames(22);
 assert.equal(g.save.cash,beforePaper);assert(!paper.gone);assert.equal(g.paperLine.load.length,1);
 get('action').onclick();frames(40);assert(g.paperLine.running);assert(!paper.gone);
 frames(90);assert.equal(g.save.cash,beforePaper+4);assert(!g.paperLine.start(false));assert(paper.gone);assert(audioPlays.some(n=>n.includes('cardboard')));
 const beforeIntake=new Set(g.items);g.pos.set(g.intakeTarget.x,0,g.intakeRow-2.2);point(g.intakeTarget.x,.38,g.intakeRow);get('action').onclick();
 frames(4);
 const arrivals=g.items.filter(s=>s.roof&&!beforeIntake.has(s));
 assert.equal(arrivals.length+g.state().chutePending,500);
 assert(arrivals.some(s=>s.material==='paper'));
 const firstBatch=g.state().chutePending;get('action').onclick();assert.equal(g.state().chutePending,firstBatch);
 // Let the full delivery finish before testing stationary magnet audio.
 frames(1100);assert.equal(g.state().chutePending,0);
 // The locked gate cannot be crossed.
 g.aim(0,0);g.pos.set(9.53,0,6.8);g.keys.add('KeyD');frames(16);g.keys.clear();assert(g.pos.x<9.61);
 // Upgrade via same visible shop buttons, then confirm automatic pressing.
 g.save.cash=200;g.pos.set(0,0,3);frames(2);key('KeyU');assert(!get('shop').open);
 g.pos.set(-7.35,0,.66);point(-9.25,1.53,.66);key('KeyU');assert(get('shop').open);
 assert(get('upgrades').children.find(b=>b.children[0].textContent.startsWith('Betriebs-Tablet kaufen')).disabled);
 assert.match(roadmap('shopRoadmap','Automatisierung'),/Automatik/);
 const lockedCarton=get('upgrades').children.find(b=>b.children[0].textContent.startsWith('Sortierband'));
 assert(lockedCarton.disabled);assert.match(lockedCarton.children[2].textContent,/Automatikpresse kaufen.*Metall [0-9]+\/8.*Karton 1\/6/);
 const buttons=get('upgrades').children;
 for(const text of ['Magnetwerkzeug','Größerer Trichter','Schnellere Presse','Bauplan: Lebendfalle','Automatik','Rollwagen','Sortierband','Anlieferhof erweitern']){
  let b=get('upgrades').children.find(b=>b.children[0].textContent.startsWith(text));
  if(text==='Sortierband'){
   assert(b.disabled);b.onclick();assert.equal(g.save.belt,0);
   assert.match(roadmap('shopRoadmap','Automatisierung'),/Metall [0-9]+\/8.*Karton 1\/6/);
   g.save.earnedMetal=8;g.save.earnedPaper=6;g.buy();
   b=get('upgrades').children.find(b=>b.children[0].textContent.startsWith(text));
   assert.match(roadmap('shopRoadmap','Automatisierung'),/Sortierband/);
  }
  assert(b&&!b.disabled,text);b.onclick();
 }
 // The purchase closes the shop and freezes world time and input during the reveal.
 assert(!get('shop').open);assert(g.reveal.active);assert(!get('areaReveal').hidden);
 g.buy();assert.match(roadmap('shopRoadmap','Firmengelände'),/Elektrotransporter/);
 assert.equal(get('areaReveal')['data-stage'],'locked');assert.equal(get('areaName').textContent,'Anlieferhof');
 assert(g.gate.body.world);assert(g.gate.mesh.visible);assert(get('areaNotice').hidden);
 const frozenTime=g.state().now,frozenX=g.pos.x,afterUnlockCash=g.save.cash;
 g.keys.add('KeyD');key('KeyP');get('action').onclick();get('drop').onclick();frames(72);
 assert.equal(g.state().now,frozenTime);assert.equal(g.pos.x,frozenX);assert(!get('pause').open);
 assert.equal(get('areaReveal')['data-stage'],'open');
 frames(39);assert.equal(get('areaReveal')['data-stage'],'reveal');assert(g.gate.mesh.position.y>2.65);
 frames(34);g.keys.clear();assert(g.reveal.active);assert.equal(g.state().now,frozenTime);frames(4);assert(!g.reveal.active);assert(get('areaReveal').hidden);
 assert(g.state().now-frozenTime<.05);assert.equal(g.pos.x,frozenX);assert.equal(g.save.cash,afterUnlockCash);
 assert(!g.gate.body.world);assert(!g.gate.mesh.visible);assert(!get('areaNotice').hidden);
 assert.match(get('areaNotice').textContent,/Anlieferhof.*\n.*zwei Teile/);
 frames(208);assert(!get('areaNotice').hidden);assert(g.state().now>frozenTime);
 get('close').onclick();assert.equal(g.save.magnet,1);assert.equal(g.save.trap,1);assert.equal(g.save.trapCrafted,0);assert(!g.rats.trap);
 const b=g.spawn(0,3.65,1.8,.29);frames(14);
 g.pos.set(b.body.position.x,0,b.body.position.z+1.25);point(b.body.position.x,b.body.position.y,b.body.position.z);
 get('action').onclick();frames(20);assert(g.state().mag.includes(b));
 // No repeat clatter when the player stands still.
 frames(76);assert(g.state().mag.includes(b));
 const count=audioPlays.filter(n=>n.includes('tick_')).length;
 frames(70);assert.equal(audioPlays.filter(n=>n.includes('tick_')).length,count);
 g.pos.set(0,0,-4);for(const item of g.state().mag)item.body.position.set(0,1.15,-5.3);point(0,.9,-6.2);key('KeyX');assert(g.state().volume>0);frames(340);
 assert.equal(g.state().volume,0);assert(audioPlays.some(n=>n.includes('press_auto')));
 // Reopening the optional starter card reflects real progress without another payout.
 const beforeGuide=g.save.cash;key('KeyP');get('firstShiftPause').onclick();assert(get('firstShift').open);
 assert.equal(get('firstMetal')['data-done'],'true');assert.equal(get('firstPaper')['data-done'],'true');
 assert.equal(get('firstUpgrade')['data-done'],'true');assert.equal(g.save.cash,beforeGuide);
 get('firstShiftBack').onclick();get('resume').onclick();
 // Mixed freight loads to one wagon but each station accepts only its material.
 assert.equal(g.save.cart,1);assert(g.cart.root.visible);
 key('KeyF');
 const freight=g.items.filter(s=>!s.gone&&s.mode==='loose'&&s.volume===1);
 const card=freight.find(s=>s.material==='paper'), metal=freight.find(s=>s.material==='metal');
 hold(card,'touch');hold(metal,'key');
 const park=g.cart.handle.clone();
 g.pos.set(park.x,0,park.z+1.85);point(park.x,park.y,park.z);get('action').onclick();
 assert.equal(g.cart.cargo.length,2);assert.equal(g.state().held.length,0);
 get('action').onclick();assert(g.cart.pushing);
 frames(2);const oldCart=g.cart.root.position.clone();g.keys.add('KeyW');frames(14);g.keys.clear();
 assert(g.cart.root.position.distanceTo(oldCart)>.25);assert(g.mix.cartSpeed>.28);
 frames(7);assert.equal(g.mix.cartSpeed,0);
 g.pos.set(-4.3,0,-3.23);point(-4.3,.77,-5.95);assert(g.cart.pushing);
 get('action').onclick();frames(24);assert(g.paperLine.load.includes(card));assert.deepEqual([...g.cart.cargo],[metal]);
 g.pos.set(0,0,-3.17);point(0,.90,-6.2);assert(g.cart.pushing);
 get('action').onclick();frames(340);assert.equal(g.cart.cargo.length,0);assert(metal.gone);
 g.pos.set(4,0,-2);point(4,1,-4.4);key('KeyE');assert(!g.cart.pushing);runPaper(true);assert(card.gone);
 // Upgraded mixed infeed automatically sorts both materials.
 // Stable, unobscured targets; the old wide cone could take a different part.
 const testPaper=g.spawn(5,6.25,1.2,.10);
 const testMetal=g.spawn(0,5.85,2.15,.14);frames(32);
 hold(testPaper,'touch');hold(testMetal,'key');assert.equal(g.state().held.length,2);
 g.pos.set(4.56,0,-6.66);point(4.56,.88,-8.68);get('action').onclick();
 assert.equal(g.sorter.volume,2);
 assert.equal(g.state().held.length,0);
 const beforeSorter=g.save.cash;
 frames(185);assert(testMetal.mode==='inbin'&&!testPaper.gone);assert(g.sorter.moving);
 frames(345);assert(g.paperLine.load.includes(testPaper));assert.equal(g.sorter.volume,0);assert.equal(g.save.cash,beforeSorter+testMetal.value);
 runPaper(true);assert(testPaper.gone);
 assert.equal(g.save.forkMetal+g.save.forkPaper,0);
 assert.equal(g.mix.previousBelt,0);
 // Pet alerts have no location, rescue requires approaching, reward is paid once.
 // Earlier integrated phases can leave an already-active random dog.
 // Expire that fixture through the real timer before explicitly spawning
 // the deterministic cat; timer=0 alone does not replace an active pet.
 if(g.pets.active){g.pets.remaining=.001;frames(2);assert(!g.pets.active&&!g.pets.owner.visible);}
 context.Math.random=()=>.2;g.pets.timer=0;frames(2);delete context.Math.random;const baseSearch=g.save.yard?60:45,expectedSearch=baseSearch+Math.min(85,Math.ceil(Math.max(0,g.pets.distance-20)/2));assert(g.pets.active&&g.pets.remaining<=expectedSearch&&g.pets.remaining>expectedSearch-.1, 'search deadline matches unlocked areas and exact route distance');assert.equal(g.pets.kind,'Katze');assert(!get('petClock').hidden);assert(get('petTitle').textContent.includes('Haustier'));
 assert(!get('petDetail').textContent.includes('Presse'));assert(!get('petDetail').textContent.includes('Anlieferung'));
 g.save.petsHelped=2;const beforePet=g.save.cash, target=g.pets.target.clone();
 g.pos.set(target.x,0,target.z+(target.z>8?-4:4));point(target.x,target.y,target.z);key('KeyE');
 assert.equal(g.save.cash,beforePet);assert(g.pets.active);
 // Out-of-range interaction can pick up nearby scrap instead of the pet.
 if(g.state().held.length)get('drop').onclick();
 assert.equal(g.state().held.length,0);
 g.pos.set(target.x,0,target.z+(target.z>8?-1.29:1.29));point(target.x,target.y,target.z);
 get('action').onclick();assert(g.pets.carrying&&g.pets.owner.visible);assert.equal(g.save.cash,beforePet);
 const owner=g.pets.target.clone();assert(owner.distanceTo(target)>2);
 g.pos.set(owner.x,0,owner.z+1.3);point(owner.x,owner.y,owner.z);
 const petReward=g.pets.reward;get('action').onclick();assert(!g.pets.active&&g.pets.owner.visible&&g.pets.owner.getObjectByName('Sprechblase · Danke').visible);assert.equal(g.save.cash-beforePet,petReward);
 const savedPetCash=g.save.cash;get('action').onclick();
 assert.equal(g.save.cash,savedPetCash);assert.equal(g.pets.rescued,1);
 frames(138);assert(!g.pets.owner.visible);g.pets.timer=0;frames(3);assert(g.pets.active);g.pets.remaining=.01;frames(3);
 assert(!g.pets.active&&!g.pets.root.visible&&get('petClock').hidden);assert.equal(g.pets.rescue(),0);assert.equal(g.save.cash,savedPetCash);

 // Unlocking moves the physical gate, then a real route crosses into the yard.
 assert.equal(g.save.yard,1);g.cart.pushing=false;if(g.state().held.length)get('drop').onclick();g.pos.set(9.3,0,6.8);g.aim(0,0);g.keys.add('KeyD');frames(58);g.keys.clear();
 assert(g.pos.x>12.8);assert(audioPlays.some(n=>n.includes('asphalt_step_')));
 g.pos.set(9.4,0,6.8);g.aim(0,0);g.cart.pushing=true;
 g.keys.add('KeyD');frames(58);g.keys.clear();assert(g.cart.root.position.x>11.7);
 g.cart.pushing=false;
 g.pos.set(13.35,0,5.18);point(13.35,1.16,3.45);get('action').onclick();
 assert(get('jobMenu').open);get('jobs').children[1].onclick();
 assert.equal(g.save.job,2);assert(!get('jobMenu').open);
 // The optional contract supplies its material and survives ordinary persistence.
 g.pos.set(19.15,0,7.18);point(20.65,.44,7.18);const beforeYard=new Set(g.items);key('KeyE');
 const inbound=g.items.filter(s=>!beforeYard.has(s)&&s.material==='paper');assert.equal(inbound.length,6);
 const prevJobs=g.save.jobsDone,prevMoney=g.save.cash,prevCombo=g.save.sortComboEarned;
 for(let i=0;i<inbound.length;i++){
  hold(inbound[i],i%2?'key':'touch');assert.equal(g.state().held.length,1);
  g.pos.set(-4.3,0,-3.75);point(-4.3,.77,-5.95);get('drop').onclick();frames(22);
  if(g.paperLine.full)runPaper();
 }
 // V102.29 added two earned sorting-combo dollars for this deterministic shift.
 assert.equal(g.save.sortComboEarned-prevCombo,2);assert.equal(g.save.cash,prevMoney+41+2);assert.equal(g.save.jobsDone,prevJobs+1);assert.equal(g.save.job,0);
 assert.equal(JSON.parse(writes.get('recyclinghalle-01')).jobsDone,prevJobs+1);
 // Reward claims are optional and idempotent; progress also gives an extra pallet.
 key('KeyH');assert(get('achievements').open);
 const claim=n=>get('achievementList').children[n].children[3];
 const beforeClaim=g.save.cash;
 assert(!claim(0).disabled);assert(claim(3).disabled);
 const staleClaim=claim(0).onclick;staleClaim();
 assert.equal(g.save.cash,beforeClaim+23);assert.equal(g.save.bonusPallets,1);
 assert([0,1,2,4].every(i=>claim(i).disabled));
 assert(get('rewardReceipt').open);
 assert.equal(get('rewardCount').textContent,'4 Belohnungen erhalten');
 const cards=get('rewardCards').children;assert.equal(cards.length,4);
 cards[1].onclick();assert(get('rewardDetailBody').textContent.includes('Palette'));
 assert.equal(cards[1]['aria-pressed'],'true');assert.equal(cards[0]['aria-pressed'],'false');
 cards[2].onclick();assert(get('rewardDetailBody').textContent.includes('Schild'));
 staleClaim();assert.equal(g.save.cash,beforeClaim+23);assert.equal(g.save.bonusPallets,1);
 get('rewardReceiptClose').onclick();get('achievementBack').onclick();
 // Banked bonus shipment can be called immediately at the original bay
 // (despite cooldown). A random previous 500-piece batch can leave more
 // than 120 awake bodies: actually process cardboard if capacity needs
 // clearing, rather than deleting stock or expecting a prohibited load.
 for(let i=0;i<4&&g.liveStock()>120;i++){
  while(!g.paperLine.full){const piece=g.items.find(s=>!s.gone&&s.mode==='loose'&&s.material==='paper'&&s.volume===1);assert(piece);assert(g.depositPaper(piece));}
  frames(25);assert(g.launchPaper());frames(150);
 }
 assert(g.liveStock()<=120,'bonus requires eight real active-body spaces');
 const lever=g.roofFeedArt.lever.point();let bonusApproach=false;
 for(const [dx,dz] of [[0,-3.1],[0,-2.4],[1.3,-2.2],[-1.3,-2.2],[2.3,0],[-2.3,0],[0,2.3]]){
  const x=lever.x+dx,z=lever.z+dz;
  if(!g.obstacles.allowsAtHeight(x,z,.245,0,1.78,.18)||g.bulkPile.height(x,z)>.12)continue;
  g.pos.set(x,0,z);point(lever.x,lever.y,lever.z);
  if(g.intakeAimed()&&!g.inHandRange()){bonusApproach=true;break;}
 }
 assert(bonusApproach,'actual manual lever must have an unobstructed approach');
 const beforeGift=g.liveStock();key('KeyE');assert.equal(g.liveStock(),beforeGift+8);assert.equal(g.save.bonusPallets,0);
 // Full shipment is a gameplay condition, not something the shop sells.
 const full=Array.from({length:10},(_,i)=>g.spawn(i%2,1+i*.22,4,.55));
 assert.equal(full.length,10);
 for(const item of full)assert(g.receiveInCart(item));
 assert.equal(g.cart.volume,10);assert.equal(g.shipCart(()=>false),0);
 assert.equal(g.save.cartTours,0);
 // Ship via the actual band action rather than delete cargo.
 g.pos.set(4.56,0,-6.66);point(4.56,.88,-8.68);g.cart.pushing=true;get('action').onclick();
 assert(g.cart.volume>0&&g.cart.volume<10,'physical inlet accepts only available space');assert.equal(g.save.cartTours,0);
 // A full trolley is unloaded incrementally as the physical inlet clears.
 for(let i=0;i<200&&g.cart.volume;i++){
  frames(12);
  if(!g.state().cycle&&g.state().load.length)g.beginPress(true);
  if(!g.paperLine.running&&g.paperLine.load.length)g.launchPaper(true);
  g.pos.set(4.56,0,-6.66);point(4.56,.88,-8.68);g.cart.pushing=true;get('action').onclick();
 }
 assert.equal(g.cart.volume,0);assert.equal(g.save.cartTours,1);g.cart.pushing=false;
 key('KeyH');assert(!claim(3).disabled);claim(3).onclick();assert.equal(g.cart.capacity,12);assert(g.cart.tray.visible);assert.equal(get('rewardCards').children.length,1);
 get('rewardReceiptClose').onclick();get('achievementBack').onclick();
 // Let the previous cart shipment finish before testing a separate vehicle delivery.
 for(let i=0;i<280&&(g.sorter.queue.length||g.state().load.length||g.state().cycle);i++)frames(12);
 assert(!g.sorter.queue.length&&!g.state().load.length&&!g.state().cycle);
 // Held Shift, independent release, immediate restart and opt-in toggle.
 const downShift=code=>events.get('keydown')({code,repeat:false,preventDefault(){}});
 const upShift=code=>events.get('keyup')({code});
 // Sprint measurement must be on a genuinely clear corridor. Random
 // starter scrap and the unrelated cart/robot tests may occupy x=0.
 // Prefer the unused north-west aisle and check its complete swept path.
 const sprintLane=[[-31,-18],[-31,0],[-31,20],[7,20],[0,5]].find(([x,z])=>Array.from({length:19},(_,i)=>z-i*.20).every(q=>g.yardInside(x,q,!!g.save.yard,.30,!!g.save.depot,!!g.save.industry)&&g.obstacles.allowsAtHeight(x,q,.30,0,1.78,.18)&&g.looseContacts.allows(x,q,.30,0,1.78,.18)&&g.bulkPile.height(x,q)<.20));
 assert(sprintLane,'no actual clear hall lane for sprint fixture');g.aim(0,0);g.pos.set(sprintLane[0],0,sprintLane[1]);downShift('ShiftLeft');
 g.keys.add('KeyW');frames(30);g.keys.delete('KeyW');assert(g.pos.z<sprintLane[1]-3.0,'held sprint distance on verified clear lane '+JSON.stringify({sprintLane,end:g.pos.toArray()}));
 frames(200);assert(g.sprint.active);
 downShift('ShiftRight');upShift('ShiftLeft');assert(g.sprint.active);
 upShift('ShiftRight');assert(!g.sprint.active);
 downShift('ShiftLeft');assert(g.sprint.active);upShift('ShiftLeft');
 const toggle=get('toggleSprint');toggle.checked=true;toggle.onchange();
 key('ShiftLeft');assert(g.sprint.active);key('ShiftLeft');assert(!g.sprint.active);
 get('sprint').onclick();assert(g.sprint.active);events.get('blur')();assert(!g.sprint.active);
 toggle.checked=false;toggle.onchange();
 // The new 19-volume transporter can be purchased after the yard, driven across the gate, and unloaded.
 g.save.cash+=100;g.pos.set(-7.35,0,.66);point(-9.25,1.53,.66);key('KeyU');assert(get('shop').open);
 get('upgrades').children.find(b=>b.children[0].textContent.startsWith('Elektrotransporter')).onclick();
 get('close').onclick();assert.equal(g.save.utility,1);assert(g.utility.model.visible);
 g.pos.set(16.25,0,8.45);point(16.25,.96,6.86);get('action').onclick();assert(g.utility.driving);
 g.keys.add('KeyS');frames(43);g.keys.clear();frames(30);assert(g.utility.model.position.x>17.2);
 // Simulate the next delivery by placing test materials at the existing loading pad.
 const carriedMetal=g.spawn(0,18.9,6.75,.45), carriedCard=g.spawn(5,19.35,6.25,.5);frames(16);
 get('drop').onclick();assert(g.utility.cargo.includes(carriedMetal)&&g.utility.cargo.includes(carriedCard));
 // The earlier cart-shipping fixture teleports only the player to the
 // belt and never parks the cart; its physical chassis can still occupy
 // the yard traffic lane. Keep that collision, then park the empty cart
 // in its actual hall parking place to isolate the independent vehicle tour.
 const beforeReturn=g.utility.model.position.clone();
 const oldCartPose=g.cart.root.position.clone(),oldCartYaw=g.cart.root.rotation.y;
 g.keys.add('KeyW');for(let i=0;i<151&&g.utility.model.position.x>=10;i++)frames(1);g.keys.clear();
 if(g.utility.model.position.x>=10){
  assert(Math.abs(g.utility.speed)<.15,'vehicle must already be stopped by an obstruction');
  const hit=g.utility.model.position.clone();
  const nextX=hit.x-.15;
  assert(!g.vehicleClearOfHelper(nextX,hit.z,g.utility.model.rotation.y)||!g.utility.fits(nextX,hit.z,g.utility.model.rotation.y,g.vanSpace),'blocked return must have a physical collision');
  assert(g.utility.cargo.includes(carriedMetal)&&g.utility.cargo.includes(carriedCard));
  assert(Math.abs(oldCartPose.x-(hit.x-1.31))<1.4&&Math.abs(oldCartPose.z-hit.z)<1.5,'earlier cart in route: '+JSON.stringify({cart:oldCartPose.toArray(),vehicle:hit.toArray(),yaw:oldCartYaw}));
  g.cart.root.position.set(8.15,0,4.35);g.cart.root.rotation.y=-.25;g.cart.sync();g.fitObstacles();
  assert(g.vehicleClearOfHelper(nextX,hit.z,g.utility.model.rotation.y)&&g.utility.fits(nextX,hit.z,g.utility.model.rotation.y,g.vanSpace),'parking the cart must free the actual vehicle hull');
  // Restarting from a collision is a fresh acceleration from rest. Give
  // the actual physical crossing four virtual seconds instead of treating
  // a tiny timing variation at the gate threshold as a blocked vehicle.
  g.keys.add('KeyW');for(let i=0;i<240&&g.utility.model.position.x>=10;i++)frames(1);
 }else g.keys.add('KeyW');
 assert(g.utility.model.position.x<10,'yard return stops at '+JSON.stringify({vehicle:g.utility.model.position.toArray(),start:beforeReturn.toArray(),cart:g.cart.root.position.toArray(),speed:g.utility.speed,nextFits:g.utility.fits(g.utility.model.position.x-.10,g.utility.model.position.z,g.utility.model.rotation.y,g.vanSpace),nextHull:g.vehicleClearOfHelper(g.utility.model.position.x-.10,g.utility.model.position.z,g.utility.model.rotation.y)}));get('action').onclick();assert(g.utility.driving);
 g.keys.clear();frames(40);assert(Math.abs(g.utility.speed)<.15);get('action').onclick();assert(!g.utility.driving);
 // Known stationary in-hall docking point: reject other materials and retain them for blue box.
 g.utility.driving=true;g.utility.model.position.set(0,0,-3.45);g.utility.model.rotation.y=0;frames(4);key('KeyQ');
 assert(!g.utility.cargo.includes(carriedMetal));assert(g.utility.cargo.includes(carriedCard));
 g.utility.driving=false;
 // A rat takes only the offered scrap; check escape and trap recovery.
 for(const enabled of [false,true]){
  g.rats.rats=[];g.rats.timer=0;g.rats.next=0;g.rats.setTrap(false);g.rats.setTrap(enabled);
  let take=0,leave=0,restore=0;
  for(let j=0;j<480;j++)g.rats.update(1/60,take?[]:[{x:-6.2,z:7.1,id:0}],()=>{take++;return true;},()=>leave++,()=>{},()=>restore++,()=>{});
  assert.equal(take,1);assert.equal(leave,enabled?0:1);assert.equal(restore,enabled?1:0);
 }
 // Real reload regression: create new runtime instances over the same browser storage.
 const worldStorage=new Map();
 const snapshot={v:1,items:[
  ['press',0,0,1,-6.2],
  ['paper',5,-4.3,.8,-5.95],['paper',5,-4.3,.8,-5.95],['paper',5,-4.3,.8,-5.95],
  ['utility',3,17.25,1,7.0],['utility',5,17.25,1,7.1],
  ['cart',0,6.25,1,4.1],['sorter',5,4.56,1,-8.68],['loose',1,1,.5,2]
 ],player:[0,-3.75,0],cart:[6.25,4.1,0],utility:[17.25,7,0],cartTour:true};
 const saveKey='recyclinghalle-01';
 worldStorage.set(saveKey, JSON.stringify({cash:100,cart:1,utility:1,yard:1,belt:1,shift:snapshot}));
 // Keep independent VM worlds scoped to their acceptance scenario. Only
 // plain serialized fixture data crosses a phase boundary. This lets V8
 // collect finished runtimes instead of retaining dozens of worlds in one async frame.
 let pileEncoded,emptyPile,haulStore;
 const legacyPhase=async(name,body)=>{
  await body();
  if(global.gc)global.gc();
  console.log('PASS legacy phase:',name,'· heap',Math.round(process.memoryUsage().heapUsed/1024**2)+' MiB');
 };
 function yardButton(run,i,side){
  const {x,z}=run.runtime.lines[i].dock;
  run.runtime.pos.set(x+side*2.5,0,z+2);run.face(x+side*2.5,1.1,z);
  run.byId('action').onclick();
 }
 function steelTrip(run){
  const x=run.runtime;
  x.pos.set(21.95,0,7.18);run.face(20.65,.44,7.18);
  const start=x.items.length;run.byId('action').onclick();
  const shipment=x.items.slice(start);assert.equal(shipment.length,6);assert(shipment.every(s=>s.material==='metal'));
  x.utility.model.position.set(19.4,0,6.85);x.utility.model.rotation.y=-Math.PI/2;x.utility.driving=true;run.tick(2);
  run.byId('drop').onclick();assert.equal(x.utility.cargo.length,6);
  x.joy.y=-5.4/x.utility.maxSpeed;run.tick(141);x.joy.y=0;run.tick(36);
  assert(Math.abs(x.utility.model.position.x-31.8)<1.55);
  run.byId('drop').onclick();assert.equal(x.depotPress.queue.length,6);
 }
 function steelBoard(run){
  run.runtime.pos.set(13.35,0,5.05);run.face(13.35,1.16,3.45);run.byId('action').onclick();
  assert(run.byId('jobMenu').open);
  return run.byId('jobs').children[4];
 }
 function enterRig(run,rig){
  const {x,y,z}=rig.panel;
  run.runtime.pos.set(x,0,z+1.88);run.face(x,y,z);run.byId('action').onclick();
 }
 function boomTo(run,rig,x,z){
  if(!rig.boomMode)run.byId('tool').onclick();
  assert(rig.boomMode);
  const reach=Math.hypot(rig.panel.x-x,rig.panel.z-z);
  const yaw=Math.atan2(rig.panel.x-x,rig.panel.z-z);
  const delta=yaw-rig.heading-rig.slew;
  applyDrive(run,reach>rig.reach?'KeyW':'KeyS',Math.round(Math.abs(reach-rig.reach)*60/2.15));
  applyDrive(run,delta>0?'KeyA':'KeyD',Math.round(Math.abs(delta)*60*rig.reach/2.4));
  assert(Math.hypot(rig.x-x,rig.z-z)<.08,'Ausleger bei '+rig.x+','+rig.z+' statt '+x+','+z);
 }
 function positionMaterial(s,x,z){s.body.position.set(x,.42,z);s.body.velocity.setZero();s.body.angularVelocity.setZero();s.body.wakeUp();}
 const carPanelAt=run=>{run.runtime.pos.set(70.16,0,7.10);run.face(70.16,1.05,8.54);run.byId('action').onclick();};
 function carryResidue(run,s){
  run.runtime.pos.set(s.body.position.x,0,s.body.position.z+1.36);
  run.face(s.body.position.x,s.body.position.y,s.body.position.z);
  run.byId('action').onclick();assert(run.runtime.state().held.includes(s));
 }
 const fiberAt=run=>{run.runtime.pos.set(70.75,0,5.18);run.face(70.75,.82,3.54);};
 const plasticAt=run=>{run.runtime.pos.set(70.5,0,9.64);run.face(70.5,.82,11.32);};
 const productionRow=run=>run.byId('achievementList').children.find(el=>el.children[0].textContent==='Meisterschicht');
 function waitClawLift(run,claw){
  let frames=0;while((claw.phase!=='holding'||claw.height<2.449)&&frames++<180)run.tick(1);
  assert.equal(claw.phase,'holding');assert(claw.height>=2.449,'claw must finish lifting safely');
 }
 function applyDrive(run,code,n){run.runtime.keys.add(code);run.tick(n);run.runtime.keys.clear();}
 function sendFurniture(run,kind){
  const game=run.runtime;
  game.pos.set(57.2,0,10.14);run.face(57.2,.84,11.71);run.byId('action').onclick();
  assert(run.byId('bulkMenu').open);run.byId('bulkOrder'+kind).onclick();
  const item=game.items.find(s=>!s.gone&&s.kind===kind);assert(item&&item.material==='bulk');
  positionMaterial(item,39.65,9.44);run.tick(50);assert(item.gone);
 }
 function useFleetPult(run){
  run.runtime.pos.set(15.68,0,8.65);run.face(15.68,.90,9.96);run.byId('action').onclick();
 }
 function task(run,n){
  run.runtime.pos.set(12.52,0,8.11);run.face(12.52,.92,9.80);run.byId('action').onclick();
  assert(run.byId('helperMenu').open);run.byId('helperTask'+n).onclick();assert(!run.byId('helperMenu').open);
 }
 function supplyPanel(run){
  run.runtime.pos.set(12.52,0,8.11);run.face(12.52,.92,9.80);run.byId('action').onclick();
  assert(run.byId('helperMenu').open);
 }
 function cartonToggle(run){
  run.runtime.pos.set(-5.98,0,-3.64);run.face(-5.98,.88,-5.12);run.byId('action').onclick();
 }
 function addCarton(game,n){for(let i=0;i<n;i++)assert(game.depositPaper(game.spawn(5,-4.3,-3.5,.52)));}
 const hallPanel=run=>{
  run.runtime.pos.set(-7.35,0,.66);run.face(-9.25,1.53,.66);run.byId('action').onclick();
  assert(run.byId('shop').open);assert.equal(run.byId('shopTitle').textContent,'Upgrade-Bildschirm');
 };
 const mouse=(run,button)=>run.byId('view').onpointerdown({pointerType:'mouse',button,preventDefault(){}});
 const aimPiece=(run,s)=>{run.runtime.pos.set(s.body.position.x,0,s.body.position.z+1.55);run.face(s.body.position.x,s.body.position.y,s.body.position.z);};
 await legacyPhase('manual press',async()=>{
 // Every lever should win over the bin behind it, including a moving handle.
 const manualRun=await boot(new Map(),()=>.43,''),manual=manualRun.runtime;
 const clickHandle=()=>{
  const arm=manual.controls[0].getObjectByName('Schalthebel');
  const point=arm.localToWorld(new manual.T.Vector3(0,.49,0));
  manual.pos.set(point.x,0,point.z+1.65);manualRun.face(point.x,point.y,point.z);
  assert(manual.gripAimed()===manual.controls[0],'aim at actual grip');
  manualRun.byId('view').onpointerdown({pointerType:'mouse',button:0,preventDefault(){}});
 };
 clickHandle();assert(!manual.state().cycle);
 for(const kind of [0,1,2])assert(manual.deposit(manual.spawn(kind,0,-4)));
 manualRun.tick(24);
 const slots=manual.state().load.map(s=>new manual.T.Box3().setFromObject(s.mesh));
 for(const [i,b] of slots.entries()){
  assert(Math.abs(b.min.y-manual.pressBed)<1e-5,'floating press load');
  assert(!slots.slice(0,i).some(v=>b.intersectsBox(v)),'overlapping press load');
 }
 const funds=manual.save.cash;
 clickHandle();assert(manual.state().cycle>0);assert(!manual.state().held.length);
 for(let i=0;i<110;i++){
  manualRun.tick(1);
  const rod=new manual.T.Box3().setFromObject(manual.shaft);
  assert(rod.min.y<=manual.piston.position.y+.181&&rod.max.y>=2.28,'detached piston');
  for(const item of manual.state().load){
   const b=new manual.T.Box3().setFromObject(item.mesh);
   assert(Math.abs(b.min.y-manual.pressBed)<1e-5,'press load lifts during stroke');
   assert(b.max.y<=manual.piston.position.y-.115+1e-5,'jaw crosses load');
  }
 }
 assert.equal(manual.save.cash,funds+19);assert(!manual.state().load.length);
 console.log('PASS: direct grip, empty interlock, bed contact, rod travel, crush clearance and payout');
 });
 await legacyPhase('yard and batch identity',async()=>{
 // Gate A: process a single portion, leave the rest available for pickup.
 const yardStore=new Map(), yardRun=await boot(yardStore,()=>.42,'?playtest=1');
 const r82=yardRun.runtime;
 const yardCash=r82.save.cash;
 yardButton(yardRun,0,1);assert.equal(r82.padStock(r82.lines[0]).length,8);
 yardButton(yardRun,0,-1);yardRun.tick(212);
 assert.equal(r82.save.salesA1,11);assert.equal(r82.save.yardLines,0);
 assert.equal(r82.padStock(r82.lines[0]).length,6);
 // B processes delivered stock, but refuses a foreign paper part.
 yardButton(yardRun,3,1);
 const bayB=r82.lines[3].dock;
 const rejected=r82.spawn(5,bayB.x,bayB.z+1.7,.3);
 yardButton(yardRun,3,-1);yardRun.tick(400);
 assert(!rejected.gone);assert.equal(r82.padStock(r82.lines[3]).length,1);
 const payout=r82.lines[3].mix.reduce((v,k)=>v+Math.round([5,6,8,21,13][k]*1.5),0);
 assert.equal(r82.save.salesB1,payout);assert.equal(r82.save.cash,yardCash+11+payout);
 // C supplies real parts. Switch to another line and retain the inbound cooldown.
 yardButton(yardRun,8,-1);yardRun.tick(228);
 assert.equal(r82.save.salesC3,96);assert.equal(r82.save.plasticProcessed,8);
 yardButton(yardRun,6,-1);assert.equal(r82.save.yardLines,8+64);
 r82.persist();
 const yardAgain=await boot(yardStore,()=>.42,'?playtest=1');
 yardAgain.tick(65);
 assert.equal(yardAgain.runtime.save.yardLines,72);
 assert.equal(yardAgain.runtime.save.cash,yardCash+11+payout+96);
 assert.equal(yardAgain.runtime.padStock(yardAgain.runtime.lines[6]).length,0);
 yardButton(yardAgain,6,-1);assert.equal(yardAgain.runtime.save.yardLines,8);
 console.log('PASS: manual yard portion, batch payouts, rejected stock, automatic supply, interlock and reload');
 // A fresh item must not inherit another item's near-complete processing time.
 const swapStore=new Map(),swapRun=await boot(swapStore,()=>.42,'?playtest=1');
 const y83=swapRun.runtime,b83=y83.lines[3].dock;
 const first83=y83.spawn(5,b83.x-1.9,b83.z,.2);
 const metal83=y83.spawn(1,b83.x+.6,b83.z,.2);
 yardButton(swapRun,3,-1);swapRun.tick(78);
 const late83=y83.spawn(0,b83.x-.5,b83.z,.2);
 swapRun.tick(52);
 assert(metal83.gone&&!late83.gone,'the second item waits for its own cycle');
 assert.equal(y83.save.salesB1,9);
 y83.pos.set(b83.x-1.9,0,b83.z+1.49);
 swapRun.face(first83.body.position.x,first83.body.position.y,first83.body.position.z);
 y83.tap();assert.equal(y83.state().held[0],first83);
 assert.equal(y83.save.yardLines,8,'grabbing beside the console must not stop the line');
 swapRun.tick(6);y83.persist();
 const carried83=await boot(swapStore,()=>.42,'?playtest=1');
 carried83.tick(180);
 const hand83=carried83.runtime.state().held;
 assert.equal(hand83.length,1);assert.equal(hand83[0].kind,5);
 assert(hand83[0].body.world);
 // The physical dock press cannot cycle while the reloaded player
 // stands in its safety area. The same unpaid metal resumes once the
 // player has stepped aside; the held rejected cardboard stays intact.
 assert.equal(carried83.runtime.save.salesB1,9);
 carried83.runtime.pos.set(b83.x-3.5,0,b83.z+1.49);carried83.tick(180);
 assert.equal(carried83.runtime.save.salesB1,17);
 carried83.byId('place').onclick();assert.equal(hand83[0].mode,'loose');
 // Park just beyond the pad with the rear overlapping the delivery grid.
 const c83=carried83.runtime.lines[8].dock;
 carried83.runtime.utility.model.position.set(c83.x,0,c83.z+2.4);
 carried83.runtime.utility.model.rotation.y=0;
 yardButton(carried83,8,-1);carried83.tick(30);
 assert.equal(carried83.runtime.padStock(carried83.runtime.lines[8]).length,0);
 carried83.runtime.utility.model.position.z+=3;
 carried83.tick(20);
 assert.equal(carried83.runtime.padStock(carried83.runtime.lines[8]).length,8);
 console.log('PASS: batch identity, keypad targeting, hand reload, delivery clearance');
 });
 await legacyPhase('save and graphic preferences',async()=>{
 const graphicsPrefs=new Map([['recyclinghalle-settings-01',JSON.stringify({volume:70,sensitivity:100,bob:true,lowRes:true})]]);
 const graphicsReload=await boot(graphicsPrefs,()=>.43);
 assert(graphicsReload.byId('lowResSetting').checked);assert(graphicsReload.runtime.renderer.domElement.width<375);
 const shift1=await boot(worldStorage);
 assert(!shift1.byId('lowResSetting').checked);
 assert(!shift1.runtime.reveal.active);assert(shift1.byId('areaReveal').hidden);assert(!shift1.runtime.gate.body.world);
 assert.equal(shift1.runtime.utility.cargo.length,2);assert.equal(shift1.runtime.cart.cargo.length,1);
 assert.equal(shift1.runtime.paperLine.load.length,3);assert.equal(shift1.runtime.state().load.length,1);
 shift1.face(0,.9,-6.2);shift1.byId('action').onclick();shift1.tick(45);
 assert.equal(shift1.runtime.save.cash,100);
 const shift2=await boot(worldStorage);
 assert.equal(shift2.runtime.state().load.length,1);assert.equal(shift2.runtime.save.cash,100);
 shift2.face(0,.9,-6.2);shift2.byId('action').onclick();shift2.tick(106);
 assert.equal(shift2.runtime.save.cash,105);assert.equal(shift2.runtime.state().load.length,0);
 shift2.runtime.pos.set(-4.3,0,-3.8);shift2.face(-4.3,.77,-5.95);
 shift2.byId('action').onclick();shift2.tick(124);assert.equal(shift2.runtime.save.cash,117);
 const shift3=await boot(worldStorage);
 assert.equal(shift3.runtime.save.cash,117);assert.equal(shift3.runtime.state().load.length,0);
 assert(shift3.runtime.paperLine.load.length<=1);assert.equal(shift3.runtime.utility.cargo.length,2);
 assert.equal(shift3.runtime.cart.cargo.length,1);shift3.tick(155);assert.equal(shift3.runtime.save.cash,117);
 const old=await boot(new Map([[saveKey,JSON.stringify({cash:88,magnet:1})]]));
 assert.equal(old.runtime.save.cash,88);assert.equal(old.runtime.save.magnet,1);assert.equal(old.runtime.items.length,64);
 });
 await legacyPhase('fleet contract',async()=>{
 // Drive loading and real processing for the fleet contract; reload just before payout.
 const fleetStorage=new Map([[saveKey,JSON.stringify({cash:0,auto:1,size:2,yard:1,shift:{...snapshot,items:[]}})]]);
 const fleet=await boot(fleetStorage), f=fleet.runtime;
 const openBoard=()=>{f.pos.set(13.35,0,5.05);fleet.face(13.35,1.16,3.45);fleet.byId('action').onclick();assert(fleet.byId('jobMenu').open);};
 openBoard();
 assert(fleet.byId('jobs').children[3].disabled);
 fleet.byId('jobs').children[3].onclick();assert.equal(f.save.job,0);
 fleet.byId('jobBack').onclick();f.save.utility=1;
 openBoard();assert(!fleet.byId('jobs').children[3].disabled);
 fleet.byId('jobs').children[3].onclick();assert.equal(f.save.job,4);
 function loadDelivery(){
  f.pos.set(21.95,0,7.18);fleet.face(20.65,.44,7.18);
  // A hall replenishment can still be falling while the transport order
  // is booked; count only the actual yard delivery, not global appends.
  const yardParts=()=>f.items.filter(s=>s.mode==='loose'&&!s.gone&&s.body.position.x>17.75&&s.body.position.x<21.25&&s.body.position.z>5.14&&s.body.position.z<7.71);
  const before=yardParts().length;fleet.byId('action').onclick();
  assert.equal(yardParts().length-before,12);
  f.utility.driving=true;f.utility.model.position.set(19.4,0,7.2);fleet.tick(3);fleet.byId('drop').onclick();
  assert.equal(f.utility.cargo.length,12);assert.equal(f.utility.volume,18);
 }
 function paperBatch(launch=true){
  f.utility.driving=true;f.utility.model.position.set(-4.3,0,-3.75);fleet.tick(2);fleet.byId('drop').onclick();fleet.tick(24);
  assert.equal(f.paperLine.load.length,3);
  f.utility.driving=false;f.pos.set(-4.3,0,-3.75);
  if(launch){fleet.face(-4.3,.77,-5.95);fleet.byId('action').onclick();fleet.tick(135);}
 }
 function pressBatch(){
  f.utility.driving=true;f.utility.model.position.set(0,0,-3.45);
  fleet.tick(3);fleet.byId('drop').onclick();fleet.tick(285);
  assert(!f.utility.cargo.some(s=>s.material==='metal'));
  f.utility.driving=false;
 }
 loadDelivery();pressBatch();paperBatch();paperBatch();
 assert.equal(f.save.jobMetal,6);assert.equal(f.save.jobPaper,6);assert.equal(f.save.cash,77);
 fleet.tick(740);
 loadDelivery();pressBatch();paperBatch();paperBatch(false);
 assert.equal(f.save.jobMetal,12);assert.equal(f.save.jobPaper,9);assert.equal(f.save.cash,142);
 fleet.tick(140);
 const finish=await boot(fleetStorage);
 assert.equal(finish.runtime.save.job,4);assert.equal(finish.runtime.save.jobMetal,12);
 assert.equal(finish.runtime.paperLine.load.length,3);
 finish.face(-4.3,.77,-5.95);finish.byId('action').onclick();finish.tick(135);
 assert.equal(finish.runtime.save.cash,244);assert.equal(finish.runtime.save.jobsDone,1);
 assert.equal(finish.runtime.save.job,0);
 const paid=await boot(fleetStorage);paid.tick(170);assert.equal(paid.runtime.save.cash,244);assert.equal(paid.runtime.save.jobsDone,1);
 });
 await legacyPhase('depot gate and payout',async()=>{
 // Second gate is closed on purchase and stays open on reload. Drive it on controls.
 const depotStorage=new Map([[saveKey,JSON.stringify({cash:550,salesA1:56,salesA2:29,jobsDone:1,utility:1,yard:1,shift:{...snapshot,items:[],utility:[21.6,6.85,-Math.PI/2]}})]]);
 const depot=await boot(depotStorage), d=depot.runtime;
 assert(d.depotGate.body.world);d.pos.set(23.5,0,6.85);d.aim(0,0);
 d.keys.add('KeyD');depot.tick(18);d.keys.clear();assert(d.pos.x<24);
 d.pos.set(-7.35,0,.66);depot.face(-9.25,1.53,.66);d.openShop();
 const depotUpgrade=depot.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith('Umschlaglager'));
 assert(depotUpgrade&&!depotUpgrade.disabled);depotUpgrade.onclick();const depotFrozen=d.state().now;
 assert.equal(depot.byId('areaName').textContent,'Umschlaglager');assert(!depot.byId('areaReveal').hidden);
 depot.tick(130);assert(d.reveal.active);assert.equal(d.state().now,depotFrozen);
 depot.tick(20);assert(!d.reveal.active);assert(!d.depotGate.body.world);
 assert.match(depot.byId('areaNotice').textContent,/Umschlaglager.*\n.*drei Teile/);assert.equal(d.save.cash,30);
 d.pos.set(21.6,0,5.40);depot.face(21.6,.96,6.85);depot.byId('action').onclick();assert(d.utility.driving);
 d.joy.y=-5.4/d.utility.maxSpeed;depot.tick(263);d.joy.y=0;depot.tick(45);
 assert(d.utility.model.position.x>43&&d.utility.model.position.x<46);assert(Math.abs(d.utility.speed)<.15);
 depot.byId('action').onclick();assert(!d.utility.driving);
 const stock=d.items.length;
 d.pos.set(44.7,0,8.3);depot.face(44.7,.86,9.95);depot.byId('action').onclick();assert.equal(d.items.length-stock,14);
 d.utility.driving=true;depot.tick(2);depot.byId('drop').onclick();assert.equal(d.utility.cargo.length,14);assert.equal(d.utility.volume,19);
 depot.tick(154);
 const depotReload=await boot(depotStorage);
 assert.equal(depotReload.runtime.save.depot,1);assert(!depotReload.runtime.reveal.active);
 assert(!depotReload.runtime.depotGate.body.world);assert(depotReload.runtime.utility.model.position.x>43);
 assert.equal(depotReload.runtime.utility.cargo.length,d.utility.cargo.length);
 // Upgrade and use the depot's separate metal dock, then reload an unpaid batch.
 const dp=depotReload.runtime;
 dp.save.cash=110;dp.pos.set(-7.35,0,.66);depotReload.face(-9.25,1.53,.66);dp.openShop();
 const pressUpgrade=depotReload.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith('Lagerpresse'));
 assert(pressUpgrade&&!pressUpgrade.disabled);pressUpgrade.onclick();depotReload.byId('close').onclick();
 assert.equal(dp.save.depotPress,1);assert.equal(dp.save.cash,55);
 dp.utility.model.rotation.y=Math.PI/2;dp.utility.driving=true;
 dp.joy.y=-5.4/dp.utility.maxSpeed;depotReload.tick(145);dp.joy.y=0;depotReload.tick(38);
 assert(Math.abs(dp.utility.model.position.x-31.8)<1.6);assert(Math.abs(dp.utility.speed)<.15);
 depotReload.byId('drop').onclick();
 assert.equal(dp.depotPress.queue.length,7);assert.equal(dp.utility.cargo.length,7);
 assert(dp.utility.cargo.every(s=>s.material==='paper'));assert.equal(dp.save.cash,55);
 depotReload.tick(54);assert(dp.depotPress.running);assert.equal(dp.save.cash,55);
 const pendingDepot=await boot(depotStorage), pd=pendingDepot.runtime;
 assert.equal(pd.depotPress.queue.length,7);assert.equal(pd.utility.cargo.length,7);assert.equal(pd.save.cash,55);
 pendingDepot.tick(195);assert.equal(pd.depotPress.queue.length,0);assert.equal(pd.save.cash,108);assert.equal(pd.save.earnedMetal,7);
 const processedDepot=await boot(depotStorage);processedDepot.tick(200);
 assert.equal(processedDepot.runtime.save.cash,108);assert.equal(processedDepot.runtime.depotPress.queue.length,0);
 assert.equal(processedDepot.runtime.utility.cargo.length,7);
 });
 await legacyPhase('steel contract',async()=>{
 // The steel contract needs the outlet press, not just any metal sale.
 const steelStorage=new Map([[saveKey,JSON.stringify({cash:0,utility:1,yard:1,depot:1,shift:{...snapshot,items:[['press',0,0,1,-6.2]]}})]]);
 const steel=await boot(steelStorage), st=steel.runtime;
 const steelLocked=steelBoard(steel);assert(steelLocked.disabled);
 steelLocked.onclick();assert.equal(st.save.job,0);
 steel.byId('jobBack').onclick();st.save.depotPress=1;
 const steelReady=steelBoard(steel);assert(!steelReady.disabled);steelReady.onclick();assert.equal(st.save.job,5);
 st.pos.set(0,0,-3.75);steel.face(0,.9,-6.2);steel.byId('action').onclick();steel.tick(122);
 assert.equal(st.save.cash,5);assert.equal(st.save.jobMetal,0);

 steelTrip(steel);assert.equal(st.save.jobMetal,0);
 steel.tick(193);assert.equal(st.save.jobMetal,6);assert.equal(st.save.cash,66);
 const steelResume=await boot(steelStorage);
 assert.equal(steelResume.runtime.save.job,5);assert.equal(steelResume.runtime.save.jobMetal,6);
 steelResume.tick(725);steelTrip(steelResume);steelResume.tick(193);
 assert.equal(steelResume.runtime.save.cash,215);assert.equal(steelResume.runtime.save.jobsDone,1);
 assert.equal(steelResume.runtime.save.job,0);
 const steelPaid=await boot(steelStorage);steelPaid.tick(200);assert.equal(steelPaid.runtime.save.cash,215);
 });
 await legacyPhase('pet rescue',async()=>{
 // After the company has three areas, the first alert stays vague, and the
 // later hint names only the area. It never repeats or pays by itself.
 const huntStorage=new Map([[saveKey,JSON.stringify({cash:20,utility:1,yard:1,depot:1,shift:{...snapshot,items:[]}})]]);
 const hunt=await boot(huntStorage,()=>.94), h=hunt.runtime;
 h.pets.timer=0;hunt.tick(2);
 assert(h.pets.active&&h.pets.target.x>24&&h.pets.remaining>59&&h.pets.remaining<=145);
 assert(!hunt.byId('petDetail').textContent.includes('Umschlaglager'));
 const startOwner=h.pets.owner.position.clone();h.pets.age=17.85;hunt.tick(12);
 assert(h.pets.owner.position.distanceTo(startOwner)>.02);
 assert(!hunt.byId('petDetail').textContent.includes('Umschlaglager'));
 assert.equal(h.save.cash,20);
 hunt.tick(355);assert(hunt.byId('petNotice').hidden);
 const t=h.pets.target.clone();h.pos.set(t.x,0,t.z+1.42);hunt.face(t.x,t.y,t.z);hunt.byId('action').onclick();
 assert(h.pets.carrying&&h.pets.owner.visible);assert.match(hunt.byId('petClock').textContent,/^Rückgabe · [0-9]+ s$/);assert.equal(h.save.cash,20);
 const npc=h.pets.target.clone(),reward=h.pets.reward;h.pos.set(npc.x,0,npc.z+1.3);hunt.face(npc.x,npc.y,npc.z);hunt.byId('action').onclick();
 assert(!h.pets.active&&h.pets.owner.visible);assert.equal(h.save.cash,20+reward);
 hunt.byId('action').onclick();assert.equal(h.save.cash,20+reward);
 const small=await boot(new Map(),()=>.94);
 small.runtime.pets.timer=0;small.tick(2);small.runtime.pets.age=18;small.tick(2);
 assert.equal(small.byId('petTitle').textContent,'Haustier auf dem Gelände');
 assert(small.runtime.pets.target.x<10);
 });
 await legacyPhase('tablet',async()=>{
 // Tablet purchase migrates ownership into the five-slot inventory. No remote upgrade shortcut.
 const tabStore=new Map([[saveKey,JSON.stringify({cash:100,yard:1,shift:{...snapshot,items:[]}})]]);
 const tab=await boot(tabStore), tGame=tab.runtime;
 tGame.pos.set(-7.35,0,.66);tab.face(-9.25,1.53,.66);tab.byId('action').onclick();
 assert.equal(tab.byId('shopTitle').textContent,'Upgrade-Bildschirm');
 const buyTablet=tab.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith('Betriebs-Tablet kaufen'));
 const buy=buyTablet.onclick;buy();buy();assert.equal(tGame.save.cash,68);
 tab.byId('close').onclick();assert(!tGame.groundTablet.visible);
 const tabletSlot=tGame.toolInventory.slots.indexOf('tablet')+1;assert(tabletSlot>0);
 tGame.selectToolSlot(tabletSlot);assert(tGame.carriedTablet.visible);
 tGame.pos.set(15,0,8.15);tab.byId('action').onclick();assert(tab.byId('tabletOverview').open);
 assert(!tab.byId('shop').open);assert.equal(tGame.save.cash,68);
 tab.byId('tabletOverviewClose').onclick();tab.byId('drop').onclick();assert(!tGame.carriedTablet.visible);
 const tabAgain=await boot(tabStore);assert.equal(tabAgain.runtime.toolInventory.slots[tabletSlot-1],'tablet');
 assert(!tabAgain.runtime.groundTablet.visible);
 });
 await legacyPhase('XL bed, press and drive guidance',async()=>{
 // Keep all onboard freight while installing the visible larger bed and reloading.
 const wideRows=[3,3,4,2,2].map(n=>['utility',n,31.8,1,6.85]);
 const wideStore=new Map([[saveKey,JSON.stringify({cash:150,utility:1,yard:1,depot:1,shift:{...snapshot,items:wideRows,utility:[46.7,6.85,Math.PI/2]}})]]);
 const wide=await boot(wideStore), w=wide.runtime;
 assert.equal(w.utility.volume,19);assert.equal(w.utility.cap,19);
 w.pos.set(-7.35,0,.66);wide.face(-9.25,1.53,.66);wide.byId('action').onclick();
 const upgradeBed=()=>wide.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith('Großes Ladebett'));
 assert(upgradeBed().disabled);upgradeBed().onclick();assert.equal(w.save.cash,150);
 wide.byId('close').onclick();w.utility.model.position.set(31.8,0,6.85);
 wide.byId('action').onclick();assert(!upgradeBed().disabled);upgradeBed().onclick();wide.byId('close').onclick();
 assert.equal(w.save.utilityBed,1);assert.equal(w.save.cash,71);
 assert(w.utility.expandedBed.visible);assert.equal(w.utility.cap,30);assert.equal(w.utility.volume,19);
 // Two extra loose items fit at the depot loading pad, including a large appliance.
 w.utility.model.position.set(44.25,0,6.85);
 w.spawn(3,44.8,6.43,.51);w.spawn(4,43.6,7.25,.51);w.spawn(2,43.8,5.85,.51);w.spawn(0,45.02,5.85,.51);
 w.utility.driving=true;wide.tick(3);wide.byId('drop').onclick();assert.equal(w.utility.volume,30);
 assert.equal(w.utility.cargo.length,8);
 w.joy.y=-5.4/w.utility.maxSpeed;wide.tick(303);w.joy.y=0;wide.tick(34);
 assert(w.utility.model.position.x<23);assert(w.utility.model.position.x>15);
 wide.tick(140);
 const wideReload=await boot(wideStore);
 assert.equal(wideReload.runtime.utility.cap,30);assert.equal(wideReload.runtime.utility.volume,30);
 assert(wideReload.runtime.utility.expandedBed.visible);
 // Scaled processing station accepts all 30 volume in one batch and
 // loads safely in-progress after restarting the browser.
 const xlr=wideReload.runtime;
 xlr.save.cash=155;xlr.pos.set(-7.35,0,.66);wideReload.face(-9.25,1.53,.66);
 wideReload.byId('action').onclick();
 const pressButton=(name)=>wideReload.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith(name));
 assert(pressButton('Lagerpresse XL').disabled);
 pressButton('Lagerpresse bauen').onclick();assert.equal(xlr.depotPress.capacity,19);
 pressButton('Lagerpresse XL').onclick();assert.equal(xlr.depotPress.capacity,30);assert.equal(xlr.save.cash,32);
 wideReload.byId('close').onclick();xlr.utility.model.position.set(31.8,0,6.85);xlr.utility.driving=true;
 wideReload.tick(2);wideReload.byId('drop').onclick();assert.equal(xlr.depotPress.volume,30);
 assert.equal(xlr.utility.volume,0);wideReload.tick(38);assert.equal(xlr.save.cash,32);
 const xlResume=await boot(wideStore);
 assert.equal(xlResume.runtime.depotPress.capacity,30);assert.equal(xlResume.runtime.depotPress.volume,30);
 xlResume.tick(136);assert.equal(xlResume.runtime.depotPress.volume,0);
 assert.equal(xlResume.runtime.save.cash,145);assert.equal(xlResume.runtime.save.earnedMetal,8);
 const xlPaid=await boot(wideStore);xlPaid.tick(145);assert.equal(xlPaid.runtime.save.cash,145);
 // The driving aid routes through the exits, never through the hall wall.
 const east=xr=>xr.runtime.routeTo({x:0,z:-2},{x:44.7,z:6.85},-Math.PI/2);
 const routeEast=east(wideReload);
 assert(routeEast.viaGate);assert(routeEast.next.x>10&&routeEast.next.x<12);
 assert.equal(routeEast.next.z,6.85);assert(routeEast.metres>44);
 const routeWest=g.routeTo({x:39,z:7},{x:-4,z:-4},Math.PI/2);
 assert(routeWest.viaGate);assert(routeWest.next.x>22&&routeWest.next.x<24);
 const same=g.routeTo({x:25,z:6.85},{x:31.8,z:6.85},-Math.PI/2);
 assert(!same.viaGate);assert(Math.abs(same.angle)<.001);
 const guidance=await boot(new Map([[saveKey,JSON.stringify({utility:1,yard:1,depot:1,depotPress:1,job:5,
  shift:{...snapshot,items:[['utility',0,1,1,1],['utility',5,1,1,1]]}})]]));
 const guided=guidance.runtime;guidance.tick(5);assert(guidance.byId('driveRoute').hidden);
 guided.utility.driving=true;guidance.tick(5);assert(!guidance.byId('driveRoute').hidden);
 assert(guidance.byId('routeText').textContent.startsWith('Lagerpresse'));assert(guidance.byId('routeText').textContent.includes('EXIT-Tor'));
 guided.utility.model.position.set(31.8,0,6.85);guided.utility.speed=2;guidance.tick(5);
 assert.equal(guidance.byId('freightState').textContent,'Anhalten zum Abladen');
 assert.equal(guidance.byId('freightState')['data-state'],'stop');assert(guidance.byId('drop').disabled);
 guidance.byId('drop').onclick();assert.equal(guided.utility.cargo.length,2);
 guided.utility.speed=0;guidance.tick(5);
 assert.equal(guidance.byId('freightState').textContent,'Bereit zum Abladen');assert(!guidance.byId('drop').disabled);
 assert.equal(guidance.byId('routeText').textContent,'Lagerpresse · Abladen');assert(guidance.byId('routeArrow').hidden);
 guidance.byId('drop').onclick();guidance.tick(5);
 assert(guidance.byId('routeText').textContent.startsWith('Kartonbox'));
 });
 await legacyPhase('XL console',async()=>{
 // The optional XL console produces one intact load, only with both upgrades.
 const xs=new Map([[saveKey,JSON.stringify({cash:5,utility:1,yard:1,depot:1,utilityBed:1,depotPress:1,
  shift:{...snapshot,items:[]}})]]);
 const x=await boot(xs), xi=x.runtime;
 const targetXL=run=>{run.runtime.pos.set(19.05,0,9.73);run.face(20.75,1.13,9.73);run.byId('action').onclick();};
 targetXL(x);assert(x.byId('hint').textContent.includes('XL'));assert.equal(xi.items.length,0);
 xi.save.depotPressXL=1;xi.depotPress.setExpanded(true);
 // A loose piece already on the receiving pallet prevents another load.
 const obstruct=xi.spawn(0,18.35,5.64,.51);x.tick(24);targetXL(x);assert.equal(xi.items.length,1);
 obstruct.gone=true;targetXL(x);
 assert.equal(xi.items.length,13);const arrived=xi.items.slice(1);
 assert.equal(arrived.reduce((v,s)=>v+s.volume,0),30);assert(arrived.every(s=>s.material==='metal'));
 assert.equal(xi.save.cash,5);
 const xr=await boot(xs);
 assert.equal(xr.runtime.items.length,12);targetXL(xr);assert.equal(xr.runtime.items.length,12);
 const xv=xr.runtime;
 xv.utility.model.position.set(19.4,0,6.85);xv.utility.model.rotation.y=-Math.PI/2;xv.utility.driving=true;xr.tick(2);
 xr.byId('drop').onclick();assert.equal(xv.utility.volume,30);
 xv.joy.y=-5.4/xv.utility.maxSpeed;xr.tick(141);xv.joy.y=0;xr.tick(36);
 assert(Math.abs(xv.utility.model.position.x-31.8)<1.55);
 xr.byId('drop').onclick();assert.equal(xv.depotPress.volume,30);assert.equal(xv.utility.volume,0);
 assert.equal(xv.save.cash,5);xr.tick(150);
 assert.equal(xv.save.cash,127);assert.equal(xv.save.earnedMetal,12);
 const xp=await boot(xs);xp.tick(154);assert.equal(xp.runtime.save.cash,127);
 });
 await legacyPhase('starter hall and chute',async()=>{
 // The enlarged hall really has loose stock outside the original rectangle,
 // and its roof delivery fans out under the physics simulation.
 const floorStart=await boot(new Map(),()=>.5), fsGame=floorStart.runtime;
 assert.equal(fsGame.items.length,64);
 const paperOnFloor=fsGame.items.filter(s=>s.material==='paper').length;
 assert(paperOnFloor>=20&&paperOnFloor<=28);
 assert(new Set(fsGame.items.map(s=>Math.round(s.body.quaternion.x*100))).size>20);
 assert(fsGame.items.some((a,i)=>fsGame.items.slice(i+1).some(b=>Math.hypot(a.body.position.x-b.body.position.x,a.body.position.z-b.body.position.z)<.47&&Math.abs(a.body.position.y-b.body.position.y)>.17)));
 const exterior=fsGame.items.filter(p=>p.body.position.x<-11||Math.abs(p.body.position.z)>12);
 assert(exterior.length>=15);
 // The original route crossed the upgrade screen. Verify the screen and then walk past it.
 fsGame.pos.set(-8,0,0);fsGame.aim(0,0);fsGame.keys.add('KeyA');floorStart.tick(35);fsGame.keys.clear();
 assert(fsGame.pos.x>-9.05&&fsGame.pos.x<-8.8);
 fsGame.pos.set(-9.3,0,-1);fsGame.aim(0,0);fsGame.keys.add('KeyA');floorStart.tick(165);fsGame.keys.clear();
 assert(fsGame.pos.x<-19);fsGame.pos.set(-32.70,0,0);fsGame.keys.add('KeyA');floorStart.tick(24);fsGame.keys.clear();
 assert(fsGame.pos.x>-33.01);
 const chuteStorage=new Map([[saveKey,JSON.stringify({cash:50,shift:{...snapshot,items:[]}})]]);
 const chute=await boot(chuteStorage,()=>.5), cg=chute.runtime;
 cg.pos.set(cg.intakeTarget.x,0,cg.intakeRow-2.2);chute.face(cg.intakeTarget.x,.38,cg.intakeRow);chute.byId('action').onclick();
 assert.equal(cg.items.length,1);
 assert.equal(cg.state().chutePending,499);
 assert(cg.items[0].body.position.y>=5.2);
 assert.equal(cg.save.cash,50);
 const flight=await boot(chuteStorage,()=>.5), cf=flight.runtime;
 assert.equal(cf.items.length,1);
 assert.equal(cf.state().chutePending,499);
 assert.equal(cf.items[0].body.angularVelocity.length(),cg.items[0].body.angularVelocity.length());
 assert(Math.abs(cf.items[0].body.quaternion.x-cg.items[0].body.quaternion.x)<.001);
 flight.tick(35);
 assert(cf.items.length>=19&&cf.items.length<=23);
 assert(cf.items.some(s=>s.body.position.y<4)&&cf.items.some(s=>s.body.position.y>5));
 assert(cf.items.every(s=>s.body.angularVelocity.length()>0));
 assert.equal(cf.items.length+cf.state().chutePending,500);
 });
 await legacyPhase('roof upgrade',async()=>{
 // The roof upgrade is optional, stays purely mixed metal/cardboard,
 // and never breaks the worst-case count the save format can keep.
 const rufStore=new Map([[saveKey,JSON.stringify({cash:65,shift:{...snapshot,items:[]}})]]);
 const ruf=await boot(rufStore,()=>.43), rv=ruf.runtime;
 rv.pos.set(-7.35,0,.66);ruf.face(-9.25,1.53,.66);ruf.byId('action').onclick();
 const roofBuy=ruf.byId('upgrades').children.find(x=>x.children[0].textContent.startsWith('Dachtrichter ausbauen'));
 assert(roofBuy&&!roofBuy.disabled);
 roofBuy.onclick();ruf.byId('close').onclick();
 assert.equal(rv.save.chuteUpgrade,1);assert.equal(rv.save.cash,23);
 rv.pos.set(rv.intakeTarget.x,0,rv.intakeRow-2.2);ruf.face(rv.intakeTarget.x,.38,rv.intakeRow);ruf.byId('action').onclick();
 assert.equal(rv.items.length,1);ruf.tick(30);assert(rv.items.length>=25&&rv.items.filter(s=>s.material==='paper').length>=8);rv.persist();
 assert.equal(rv.intake.request(40,98,120,true).length,0);
 assert.equal(rv.intake.request(40,82,112,true).length,16);
 assert.equal(rv.save.cash,23);
 const loadedRoof=await boot(rufStore);
 assert.equal(loadedRoof.runtime.save.chuteUpgrade,1);assert.equal(loadedRoof.runtime.items.length,rv.items.length);
 });
 await legacyPhase('starter bulk pile and cap',async()=>{
 // Thousands of independent pieces are represented by static stacks until
 // picked; only the small active set uses physics.
 const bigStore=new Map();
 const bigPile=await boot(bigStore,()=>.43), pb=bigPile.runtime;
 assert.equal(pb.bulkPile.total+pb.items.length,4000);assert.equal(pb.items.length,64);
 assert.equal(createHash("sha256").update(pb.bulkPile.encoded).digest("hex"),"a8f5e854aeaebf25ee7d30c86efb08837366c1eb634b3938aefb6b586a4f69d7","starter pile layout stays identical");
 assert(pb.bulkPile.height(-20,6)>1.1);
 pb.pos.set(-10,0,9);pb.aim(0,0);pb.keys.add('KeyA');bigPile.tick(133);pb.keys.clear();
 assert(pb.pos.x<-17.5);assert(pb.pos.y>.65);
 // Pick a single exposed item by the ordinary interact control, without
 // turning the rest of the pile into simulation bodies.
 let picked=false;
 for(const [x,z] of [[-20,6],[-19.7,7],[-19.2,5],[-17.7,7],[-18.2,6],[-24,4]]){
  const piece=pb.bulkPile.nearbyLight(x,z,1.6);if(!piece)continue;
  pb.pos.set(piece.x,0,piece.z+1.0);bigPile.tick(32);
  pb.aim(0,Math.atan2(piece.y-pb.camera.position.y,1.0));bigPile.tick(3);
  const before=pb.bulkPile.total;
  bigPile.byId('action').onclick();
  if(pb.bulkPile.total===before-1){picked=true;break;}
 }
 assert(picked);assert.equal(pb.state().held.length,1);
 bigPile.byId('drop').onclick();assert.equal(pb.state().held.length,0);
 // Exactly 500 ordered pieces survive a reload during a delivery.
 pb.pos.set(pb.intakeTarget.x,0,pb.intakeRow-2.2);bigPile.face(pb.intakeTarget.x,.38,pb.intakeRow);
 const found=pb.items.filter(s=>!s.gone).length+pb.bulkPile.total;
 bigPile.byId('action').onclick();
 const middle=JSON.parse(bigStore.get(saveKey)).shift;
 assert(middle.chutePending>=470);
 const bigReload=await boot(bigStore,()=>.43), br=bigReload.runtime;
 bigReload.tick(1020);
 assert.equal(br.items.filter(s=>!s.gone).length+br.bulkPile.total,found+500);
 const headroom=br.remainingFloor();
 br.bulkPile.addMixed(headroom-17);
 assert.equal(br.remainingFloor(),17);
 br.pos.set(br.intakeTarget.x,0,br.intakeRow-2.2);bigReload.face(br.intakeTarget.x,.38,br.intakeRow);
 br.intake.cooldownUntil=0;bigReload.byId('action').onclick();bigReload.tick(185);
 assert.equal(br.remainingFloor(),0);
 assert.equal(br.bulkPile.total+br.items.filter(s=>!s.gone).length,10000);
 const capped=await boot(bigStore);
 assert.equal(capped.runtime.remainingFloor(),0);
 pileEncoded=pb.bulkPile.encoded;
 });
 await legacyPhase('magnet crane and car press',async()=>{
 // Separate industrial area, visible gate reveal, and a genuinely operable
 // steel-only crane. Paper and plastics are right under the same magnet.
 const ironStore=new Map([[saveKey,JSON.stringify({cash:1775,salesB1:86,salesB2:45,salesB3:72,works:{orders:3,made:[8,8,5,0]},yard:1,depot:1,utility:1,depotPress:1,depotPressXL:1,
    shift:{...snapshot,items:[],pile:pileEncoded}})]]);
 const iron=await boot(ironStore,()=>.46), fcr=iron.runtime;
 assert(fcr.industryGate.body.world);assert.equal(fcr.items.length,0);
 fcr.pos.set(47.7,0,6.85);fcr.aim(0,0);fcr.keys.add('KeyD');iron.tick(12);fcr.keys.clear();assert(fcr.pos.x<48);
 fcr.pos.set(-7.35,0,.66);iron.face(-9.25,1.53,.66);iron.byId('action').onclick();
 const permit=iron.byId('upgrades').children.find(x=>x.children[0].textContent.startsWith('Industriehof'));
 assert(permit&&!permit.disabled);permit.onclick();assert(fcr.reveal.active);
 assert.equal(iron.byId('areaName').textContent,'Industriehof');
 iron.tick(158);assert.match(iron.byId('areaNotice').textContent,/Industriehof.*\n.*vier Teile/);assert(!fcr.reveal.active);assert(!fcr.industryGate.body.world);
 assert.equal(fcr.save.cash,125);assert.equal(fcr.items.filter(s=>s.material==='plastic').length,2);
 fcr.pos.set(46.5,0,6.85);fcr.aim(0,0);fcr.keys.add('KeyD');iron.tick(61);fcr.keys.clear();assert(fcr.pos.x>49.9&&fcr.pos.x<50.03); // through gate, stopped by the parked crane
 enterRig(iron,fcr.crane);assert(fcr.crane.working);
 const metals=fcr.items.filter(s=>s.kind===3||s.kind===4);
 const residue=fcr.items.filter(s=>s.kind===6||s.kind===7||s.kind===5||s.kind===1);
 residue.forEach((s,i)=>positionMaterial(s,55.3+(i%3-1)*.28,6.85+(Math.floor(i/3)-.6)*.29));
 metals.forEach((s,i)=>positionMaterial(s,58.0+i,9.2));
 iron.byId('drop').onclick();iron.tick(32);assert.equal(fcr.crane.load,null);
 assert(residue.every(s=>s.mode==='loose'));
 positionMaterial(metals[0],fcr.crane.x,fcr.crane.z);iron.tick(14);
 assert.equal(fcr.crane.load,metals[0]);assert.equal(metals[0].mode,'crane');
 const offset=metals[0].mesh.position.x-fcr.crane.x;
 // The nonmagnetic pieces were deliberately under the magnet for the pickup test.
 // Relocate them outside the driving lane before the separate straight-drive test.
 residue.forEach((s,i)=>positionMaterial(s,55.3+i*.8,10.2));
 iron.tick(24);
 applyDrive(iron,'KeyW',174);iron.tick(24);
 assert(fcr.crane.panel.x>61&&fcr.crane.x>65&&fcr.crane.x<67.3);
 assert(Math.abs(metals[0].mesh.position.x-fcr.crane.x-offset)<.001);
 assert(metals[0].mesh.position.y>2.0);
 iron.byId('drop').onclick();assert.equal(fcr.crane.load,null);iron.tick(80);
 assert(metals[0].body.position.x>64.4&&metals[0].body.position.x<67.4);assert(metals[0].body.position.y<.8);
 iron.byId('action').onclick();assert(!fcr.crane.working);assert.equal(fcr.save.cash,125);
 const steelReload=await boot(ironStore,()=>.46);
 assert.equal(steelReload.runtime.save.industry,1);assert(!steelReload.runtime.industryGate.body.world);
 assert.equal(steelReload.runtime.items.filter(s=>s.material==='plastic').length,2);
 assert.equal(steelReload.runtime.items.length,10);
 // The vehicle press is not a shop payout. A real wreck must arrive
 // via the crane, and an interrupted pressing cycle never duplicates money.
 const cp=steelReload.runtime;
 cp.pos.set(-7.35,0,.66);steelReload.face(-9.25,1.53,.66);steelReload.byId('action').onclick();
 const carOffer=()=>steelReload.byId('upgrades').children.find(x=>x.children[0].textContent.startsWith('Kfz-Presse'));
 assert(carOffer().disabled);carOffer().onclick();assert.equal(cp.save.carPress,0);
 steelReload.byId('close').onclick();
 const extraSteel=cp.items.filter(s=>(s.kind===3||s.kind===4)&&s.body.position.x<63).slice(0,2);
 extraSteel.forEach((s,i)=>positionMaterial(s,65.0+i*1.38,5.85));steelReload.tick(75);assert.equal(cp.save.craneDone,1);
 // Clear the travel lane after verifying the steel delivery area.
 extraSteel.forEach((s,i)=>positionMaterial(s,65.0+i*1.38,9.8));steelReload.tick(20);
 cp.pos.set(-7.35,0,.66);steelReload.face(-9.25,1.53,.66);steelReload.byId('action').onclick();
 assert(!carOffer().disabled);carOffer().onclick();steelReload.byId('close').onclick();
 assert.equal(cp.save.carPress,1);assert.equal(cp.save.cash,30);
 carPanelAt(steelReload);const wreck=cp.items.find(s=>s.kind===8);assert(wreck&&!wreck.gone);assert.equal(cp.save.cash,30);
 enterRig(steelReload,cp.crane);assert(cp.crane.working);
 applyDrive(steelReload,'KeyS',134);steelReload.tick(30);
 boomTo(steelReload,cp.crane,wreck.body.position.x,wreck.body.position.z);
 steelReload.byId('drop').onclick();steelReload.tick(90);assert.equal(cp.crane.load,wreck);
 boomTo(steelReload,cp.crane,54.2,6.72);
 steelReload.byId('tool').onclick();applyDrive(steelReload,'KeyW',229);steelReload.tick(28);
 steelReload.byId('drop').onclick();steelReload.tick(70);assert.equal(wreck.mode,'loose');
 assert(Math.hypot(wreck.body.position.x-68.15,wreck.body.position.z-6.72)<.92);
 steelReload.byId('action').onclick();assert(!cp.crane.working);
 carPanelAt(steelReload);assert.equal(wreck.mode,'carPress');steelReload.tick(70);assert.equal(cp.save.cash,30);
 const interrupted=await boot(ironStore);
 assert(interrupted.runtime.items.some(s=>s.kind===8&&s.mode==='carPress'));
 assert.equal(interrupted.runtime.save.cash,30);
 carPanelAt(interrupted);interrupted.tick(215);
 assert.equal(interrupted.runtime.save.cash,100);assert.equal(interrupted.runtime.save.carsProcessed,1);
 const afterCar=await boot(ironStore);afterCar.tick(225);
 assert.equal(afterCar.runtime.save.cash,100);assert.equal(afterCar.runtime.save.carsProcessed,1);
 });
 await legacyPhase('paper and plastic batches',async()=>{
 // Both industrial streams allow removal of a mis-sort before starting. An unpaid
 // batch and its elapsed processing time survive reload and pay exactly once.
 const sortStore=new Map([[saveKey,JSON.stringify({cash:50,yard:1,depot:1,utility:1,depotPress:1,depotPressXL:1,industry:1,
   shift:{...snapshot,items:[],pile:pileEncoded}})]]);
 const bulkSort=await boot(sortStore,()=>.42), rs=bulkSort.runtime;
 const p0=rs.spawn(6,70.05,6.55,.42);
 bulkSort.tick(22);carryResidue(bulkSort,p0);fiberAt(bulkSort);bulkSort.byId('action').onclick();
 assert.deepEqual([...rs.fiberLine.queue],[p0]);assert(!rs.state().held.includes(p0));
 bulkSort.byId('retrieve').onclick();
 assert.equal(rs.fiberLine.queue.length,0);assert(rs.state().held.includes(p0));assert.equal(rs.save.cash,50);
 plasticAt(bulkSort);bulkSort.byId('drop').onclick();assert.equal(rs.plasticLine.queue.length,1);
 bulkSort.byId('action').onclick();assert(!rs.plasticLine.running);
 for(const kind of [6,6,5,7,5]){
  const s=rs.spawn(kind,70.05,6.55,.47);bulkSort.tick(22);carryResidue(bulkSort,s);
  if(kind===6)plasticAt(bulkSort);else fiberAt(bulkSort);
  bulkSort.byId('action').onclick();assert(!rs.state().held.length);
 }
 assert.equal(rs.plasticLine.queue.length,3);assert.equal(rs.fiberLine.queue.length,3);assert.equal(rs.save.cash,50);
 fiberAt(bulkSort);bulkSort.byId('action').onclick();bulkSort.tick(23);
 plasticAt(bulkSort);bulkSort.byId('action').onclick();bulkSort.tick(35);
 assert(rs.fiberLine.running&&rs.plasticLine.running);assert.equal(rs.save.cash,50);rs.persist();
 const sorted=await boot(sortStore), sd=sorted.runtime;
 assert.equal(sd.fiberLine.queue.length,3);assert.equal(sd.plasticLine.queue.length,3);
 assert(sd.fiberLine.running&&sd.plasticLine.running);
 assert(sd.fiberLine.progress>0&&sd.plasticLine.progress>0);
 sorted.tick(171);
 assert.equal(sd.save.cash,79);assert.equal(sd.save.plasticProcessed,3);assert.equal(sd.save.earnedPaper,3);
 const alreadyPaid=await boot(sortStore);alreadyPaid.tick(180);assert.equal(alreadyPaid.runtime.save.cash,79);
 const rr=alreadyPaid.runtime;
 rr.pos.set(50.67,0,3.85);alreadyPaid.face(52.35,1.02,3.85);alreadyPaid.byId('action').onclick();
 assert.equal(rr.items.length,12);const dispatched=await boot(sortStore);
 dispatched.runtime.pos.set(50.67,0,3.85);dispatched.face(52.35,1.02,3.85);dispatched.byId('action').onclick();
 assert.equal(dispatched.runtime.items.length,12);
 });
 await legacyPhase('industrial contract',async()=>{
 // Optional dual-stream contract is local to the industrial machines.
 const doubleStore=new Map([[saveKey,JSON.stringify({cash:0,yard:1,depot:1,utility:1,depotPress:1,depotPressXL:1,industry:1,
   shift:{...snapshot,items:[['paper',5,-4.3,.8,-5.95],['paper',5,-4.3,.8,-5.95],['paper',5,-4.3,.8,-5.95]],pile:pileEncoded}})]]);
 const double=await boot(doubleStore), dh=double.runtime;
 dh.pos.set(51.6,0,9.35);double.face(51.6,1.16,10.85);double.byId('action').onclick();
 assert(double.byId('jobMenu').open);const doubleJob=double.byId('jobs').children[5];
 assert(!doubleJob.disabled);doubleJob.onclick();assert.equal(dh.save.job,6);
 dh.pos.set(-4.3,0,-3.75);double.face(-4.3,.77,-5.95);double.byId('action').onclick();double.tick(133);
 assert.equal(dh.save.jobPaper,0);assert.equal(dh.save.cash,12);
 function readyDouble(run){
  for(const kind of [6,7,6,7,6,7]){
   const s=run.runtime.spawn(kind,70.05,6.55,.47);run.tick(21);carryResidue(run,s);
   if(kind===6)plasticAt(run);else fiberAt(run);run.byId('action').onclick();assert(!run.runtime.state().held.length);
  }
 }
 const startDouble=run=>{fiberAt(run);run.byId('action').onclick();plasticAt(run);run.byId('action').onclick();};
 readyDouble(double);startDouble(double);double.tick(179);
 assert.equal(dh.save.jobPaper,3);assert.equal(dh.save.jobPlastic,3);assert.equal(dh.save.cash,39);
 const doubleAgain=await boot(doubleStore);assert.equal(doubleAgain.runtime.save.jobPlastic,3);
 readyDouble(doubleAgain);startDouble(doubleAgain);doubleAgain.tick(178);
 assert.equal(doubleAgain.runtime.save.job,0);assert.equal(doubleAgain.runtime.save.cash,108);
 assert.equal(doubleAgain.runtime.save.jobsDone,1);
 const doublePaid=await boot(doubleStore);doublePaid.tick(180);
 assert.equal(doublePaid.runtime.save.cash,108);assert.equal(doublePaid.runtime.save.jobsDone,1);
 });
 await legacyPhase('wreck contract',async()=>{
 // The optional wreck contract counts three actual completed cycles,
 // distinguishes the three vehicle models, and restores a partially run cycle.
 const wreckStore=new Map([[saveKey,JSON.stringify({cash:0,yard:1,depot:1,utility:1,depotPress:1,depotPressXL:1,
   industry:1,craneDone:1,carPress:1,shift:{...snapshot,items:[],pile:pileEncoded}})]]);
 const series=await boot(wreckStore), sq=series.runtime;
 sq.pos.set(51.6,0,9.35);series.face(51.6,1.16,10.85);series.byId('action').onclick();
 assert(series.byId('jobMenu').open);const offerSeries=series.byId('jobs').children[6];
 assert(!offerSeries.disabled);offerSeries.onclick();assert.equal(sq.save.job,7);
 function bringWreck(run,kind){
  carPanelAt(run);
  const s=run.runtime.items.find(s=>s.kind===kind&&!s.gone);
  assert(s);assert(run.runtime.items.filter(s=>s.kind>=8&&!s.gone).length===1);
  // Place the wreck above the physical press bed, as a crane would lower it.
  positionMaterial(s,68.15,6.72);s.body.position.y=1.15;run.tick(60);carPanelAt(run);assert.equal(s.mode,'carPress');
 }
 bringWreck(series,8);assert.equal(sq.save.jobWrecks,0);series.tick(214);
 assert.equal(sq.save.jobWrecks,1);assert.equal(sq.save.cash,70);
 bringWreck(series,9);series.tick(90);
 const seriesMid=await boot(wreckStore);
 assert.equal(seriesMid.runtime.save.jobWrecks,1);assert(seriesMid.runtime.items.some(s=>s.kind===9&&s.mode==='carPress'));
 carPanelAt(seriesMid);seriesMid.tick(215);
 assert.equal(seriesMid.runtime.save.jobWrecks,2);assert.equal(seriesMid.runtime.save.cash,140);
 bringWreck(seriesMid,10);seriesMid.tick(214);
 assert.equal(seriesMid.runtime.save.cash,275);assert.equal(seriesMid.runtime.save.job,0);
 const seriesPaid=await boot(wreckStore);seriesPaid.tick(219);
 assert.equal(seriesPaid.runtime.save.jobsDone,1);assert.equal(seriesPaid.runtime.save.cash,275);
 // Cancelling requires explicit confirmation and never removes earned
 // money, produced material, or lifetime counters.
 const cancelGame=seriesPaid.runtime;
 cancelGame.pos.set(51.6,0,9.35);seriesPaid.face(51.6,1.16,10.85);seriesPaid.byId('action').onclick();
 seriesPaid.byId('jobs').children[6].onclick();
 seriesPaid.byId('action').onclick();assert(seriesPaid.byId('jobMenu').open);
 seriesPaid.byId('jobCancel').onclick();assert.equal(cancelGame.save.job,7);
 seriesPaid.byId('jobKeep').onclick();assert.equal(cancelGame.save.job,7);
 seriesPaid.byId('jobCancel').onclick();seriesPaid.byId('jobCancelConfirm').onclick();
 assert.equal(cancelGame.save.job,0);assert.equal(cancelGame.save.cash,275);assert.equal(cancelGame.save.carsProcessed,3);
 });
 await legacyPhase('two-claw transport and achievement',async()=>{
 // At both ends a mechanical claw is required. The loaded transporter
 // drives through the industry gate; the sofa is not sold by a normal dock.
 haulStore=new Map([[saveKey,JSON.stringify({cash:160,yard:1,depot:1,utility:1,utilityBed:1,depotPress:1,depotPressXL:1,claimed:63,builtMetal:6,builtPaper:3,
   industry:1,shift:{...snapshot,items:[],pile:pileEncoded,utility:[61.1,7.85,Math.PI/2]}})]]);
 const haul=await boot(haulStore), fh=haul.runtime;
 fh.openAchievements();
 assert(productionRow(haul).children[3].disabled);assert(!fh.productionAward.visible);
 assert.match(productionRow(haul).children[1].textContent,/Metall 6[/]6 · Karton 3[/]3 · Sperrgut 0[/]1/);
 haul.byId('achievementBack').onclick();
 fh.pos.set(-7.35,0,.66);haul.face(-9.25,1.53,.66);haul.byId('action').onclick();
 const clawOffer=haul.byId('upgrades').children.find(x=>x.children[0].textContent.startsWith('Krallenkräne'));
 assert(clawOffer&&!clawOffer.disabled);clawOffer.onclick();haul.byId('close').onclick();
 assert.equal(fh.save.bulkLicense,1);assert.equal(fh.save.cash,50);
 fh.pos.set(57.2,0,10.14);haul.face(57.2,.84,11.71);haul.byId('action').onclick();
 assert(haul.byId('bulkMenu').open);haul.byId('bulkOrder11').onclick();
 const sofa=fh.items.find(s=>s.kind===11);assert(sofa&&sofa.mode==='loose');
 assert.equal(sofa.material,'bulk');assert.equal(fh.save.cash,50);
 enterRig(haul,fh.bulkLoader);
 haul.byId('drop').onclick();waitClawLift(haul,fh.bulkLoader);assert.equal(fh.bulkLoader.load,sofa);assert.equal(sofa.mode,'claw');
 boomTo(haul,fh.bulkLoader,62.14,7.89);
 haul.byId('drop').onclick();assert.equal(fh.bulkLoader.load,null);assert(fh.utility.cargo.includes(sofa));assert.equal(sofa.mode,'utility');
 assert.equal(fh.save.cash,50);haul.byId('action').onclick();
 fh.pos.set(61.1,0,9.2);haul.face(61.1,.96,7.85);haul.byId('action').onclick();assert(fh.utility.driving);
 haul.runtime.joy.y=-5.4/haul.runtime.utility.maxSpeed;haul.tick(307);haul.runtime.joy.y=0;haul.tick(38);
 assert(fh.utility.model.position.x<37&&fh.utility.model.position.x>34.15);
 assert(fh.utility.cargo.includes(sofa));assert(haul.byId('routeText').textContent.includes('Sperrgut-Entladekran'));
 haul.byId('drop').onclick();assert(fh.utility.cargo.includes(sofa));haul.byId('action').onclick();assert(!fh.utility.driving);
 const far=await boot(haulStore), fr=far.runtime;
 const hauled=fr.utility.cargo.find(s=>s.kind===11);assert(hauled);assert.equal(fr.save.cash,50);
 enterRig(far,fr.bulkReceiver);
 const bedfr=fr.utility.cargo.find(s=>s.kind===11).mesh.position;
 boomTo(far,fr.bulkReceiver,bedfr.x,bedfr.z);
 far.byId('drop').onclick();waitClawLift(far,fr.bulkReceiver);
 assert.equal(fr.bulkReceiver.load,hauled);assert.equal(fr.utility.cargo.length,0);
 boomTo(far,fr.bulkReceiver,39.65,9.44);
 far.byId('drop').onclick();assert.equal(fr.save.cash,50);
 far.tick(89);assert.equal(fr.save.cash,108);assert.equal(fr.save.bulkDelivered,1);
 const haulDone=await boot(haulStore);haulDone.tick(170);
 assert.equal(haulDone.runtime.save.cash,108);assert.equal(haulDone.runtime.save.bulkDelivered,1);
 assert(!haulDone.runtime.items.some(x=>x.kind===11&&!x.gone));
 const masterStore=new Map(haulStore);
 const master=await boot(masterStore), masterGame=master.runtime;
 masterGame.openAchievements();
 assert.equal(masterGame.save.cash,108);assert(!masterGame.productionAward.visible);
 assert.match(productionRow(master).children[1].textContent,/Sperrgut 1[/]1/);
 const masterButton=productionRow(master).children[3];
 assert(!masterButton.disabled);masterButton.onclick();
 assert.equal(masterGame.save.cash,128);assert.equal(masterGame.save.claimed,127);
 assert(masterGame.productionAward.visible);
 assert.equal(master.byId('rewardCards').children.length,1);
 assert.match(master.byId('rewardDetailBody').textContent,/Upgrade-Bildschirm/);
 masterButton.onclick();assert.equal(masterGame.save.cash,128);
 const masterReload=await boot(masterStore);masterReload.runtime.openAchievements();
 assert(masterReload.runtime.productionAward.visible);assert.equal(masterReload.runtime.save.cash,128);
 assert(productionRow(masterReload).children[3].disabled);
 const missingCartonSave=JSON.parse(haulStore.get(saveKey));missingCartonSave.builtPaper=2;
 const missingCarton=await boot(new Map([[saveKey,JSON.stringify(missingCartonSave)]]),()=>.43,'?touch=1');
 missingCarton.runtime.openAchievements();
 assert.match(productionRow(missingCarton).children[1].textContent,/Karton 2[/]3 · Sperrgut 1[/]1/);
 assert(productionRow(missingCarton).children[3].disabled);assert(!missingCarton.runtime.productionAward.visible);

 });
 await legacyPhase('playtest isolation',async()=>{
 // Playtest mode maxes machines and removes gates without touching
 // normal money, normal unlocks, or the normal save key.
 const normalLedger=JSON.stringify({cash:88,magnet:1});
 const modesStorage=new Map([[saveKey,normalLedger]]);
 const everything=await boot(modesStorage,()=>.42,'?touch=1&playtest=1'), all=everything.runtime;
 assert.equal(all.save.cash,1000);assert.equal(all.save.magnet,3);
 for(const key of ['yard','depot','industry','carPress','bulkLicense','tablet','belt','utilityBed'])assert.equal(all.save[key],1,key);
 assert(!all.gate.body.world&&!all.depotGate.body.world&&!all.industryGate.body.world);
 assert(all.utility.model.visible&&all.bulkLoader.root.visible);
 assert(!everything.byId('playtestBadge').hidden);
 assert.equal(everything.byId('playtestLink').href,'/?touch=1');
 all.save.cash=771;everything.tick(145);
 assert.equal(modesStorage.get(saveKey),normalLedger);
 assert.equal(JSON.parse(modesStorage.get('recyclinghalle-playtest-01')).cash,771);
 const testAgain=await boot(modesStorage,()=>.42,'?playtest=1');
 assert.equal(testAgain.runtime.save.cash,771);
 const normalAgain=await boot(modesStorage,()=>.42,'?touch=1');
 assert.equal(normalAgain.runtime.save.cash,88);assert.equal(normalAgain.runtime.save.magnet,1);assert.equal(normalAgain.runtime.save.industry,0);
 assert(normalAgain.runtime.industryGate.body.world);assert(normalAgain.byId('playtestBadge').hidden);
 assert(normalAgain.byId('playtestLink').href.includes('playtest=1'));
 });
 await legacyPhase('collector payout',async()=>{
 // A manual operator gets full value, while the later collector leaves
 // heavy scrap alone and earns only the marked automation rate after processing.
 emptyPile=pileEncoded.split('|').map(()=> '').join('|');
 const botStore=new Map([[saveKey,JSON.stringify({cash:270,yard:1,auto:1,belt:1,
  shift:{...snapshot,pile:emptyPile,items:[['loose',3,-12.1,.56,5.23],['loose',0,-12.65,.25,5.34]]}})]]);
 const automation=await boot(botStore,()=>.42), ab=automation.runtime;
 ab.pos.set(-7.35,0,.66);automation.face(-9.25,1.53,.66);automation.byId('action').onclick();
 const buyCollector=automation.byId('upgrades').children.find(x=>x.children[0].textContent.startsWith('Kleinteile-Sammler'));
 assert(buyCollector&&!buyCollector.disabled);buyCollector.onclick();automation.byId('close').onclick();
 assert.equal(ab.save.collector,1);assert.equal(ab.save.collectorOn,0);assert.equal(ab.save.cash,205);
 assert(ab.collector.root.visible);
 ab.pos.set(7.35,0,-7.25);automation.face(7.35,.99,-8.91);automation.byId('action').onclick();
 assert.equal(ab.save.collectorOn,1);
 automation.tick(430);assert(ab.collector.load&&ab.collector.load.kind===0);
 assert.equal(ab.save.cash,205);assert(ab.items.some(x=>x.kind===3&&x.mode==='loose'&&!x.gone));
 const abRestart=await boot(botStore);
 assert(abRestart.runtime.collector.load&&abRestart.runtime.collector.load.auto);
 // The physical route includes the obstacle detour and a separated sorter ingress.
 for(let i=0;i<900&&abRestart.runtime.save.earnedMetal<1;i++)abRestart.tick(1);
 assert.equal(abRestart.runtime.save.cash,210);
 assert.equal(abRestart.runtime.save.earnedMetal,1);
 // Stop after the specific test piece: an empty hall can trigger a
 // legitimate emergency roof delivery that the collector can pick up.
 abRestart.runtime.pos.set(7.35,0,-7.25);abRestart.face(7.35,.99,-8.91);abRestart.byId('action').onclick();
 assert.equal(abRestart.runtime.save.collectorOn,0);
 const autoPaid=await boot(botStore);autoPaid.tick(400);
 assert.equal(autoPaid.runtime.save.cash,210);
 assert(autoPaid.runtime.items.some(x=>x.kind===3&&x.mode==='loose'&&!x.gone));
 });
 await legacyPhase('five robots',async()=>{
 // Five independent robot purchases, reservations and loaded save slots.
 const robotStore=new Map([[saveKey,JSON.stringify({cash:1500,yard:1,belt:1,auto:1,
  shift:{...snapshot,pile:emptyPile,items:[[-15,-15],[4,12],[7,14],[-7,11],[-14,3],[-16,-16],[-13,0],[4,-18]].map(([x,z])=>['loose',5,x,.22,z])}})]]);
 const garage=await boot(robotStore,()=>.43),fg=garage.runtime;
 fg.pos.set(-7.35,0,.66);garage.face(-9.25,1.53,.66);garage.byId('action').onclick();
 const offerBot=()=>garage.byId('upgrades').children.find(b=>b.children[0].textContent.includes('Kleinteile-Sammler'));
 for(const cost of [65,65,65,65,35]){
  const cash=fg.save.cash;assert(!offerBot().disabled);offerBot().onclick();
  assert.equal(fg.save.cash,cash-cost);
 }
 assert.equal(fg.save.collector,5);assert(offerBot().disabled);offerBot().onclick();assert.equal(fg.robots.length,5);
 garage.byId('machineCollectorSwitch').onclick();garage.byId('close').onclick();
 let activeClaims=0;
 for(let n=0;n<140;n++){
  garage.tick(4);
  const claims=fg.robots.map(r=>r.claim).filter(Boolean);
  assert.equal(new Set(claims).size,claims.length);
  activeClaims=Math.max(activeClaims,claims.length);
  for(const a of fg.robots)for(const b of fg.robots)if(a!==b)assert(a.point.distanceTo(b.point)>1.39);
  if(fg.robots.filter(b=>b.load).length>=3)break;
 }
 assert(activeClaims>=3);
 const cargoKinds=fg.robots.map(b=>b.load?.kind??-1);
 assert(cargoKinds.filter(k=>k===5).length>=3);
 fg.save.collectorOn=0;fg.persist();
 const pausedFleet=await boot(robotStore,()=>.43),fleetBack=pausedFleet.runtime;
 pausedFleet.tick(25);assert.equal(fleetBack.robots.length,5);
 for(const [i,b] of fleetBack.robots.entries()){
  assert.equal(b.load?.kind??-1,cargoKinds[i]);assert(b.point.distanceTo(fg.robots[i].point)<.01);
 }
 assert.equal(fleetBack.items.filter(s=>s.kind===5&&!s.gone).length,8);
 fleetBack.save.collectorOn=1;pausedFleet.tick(540);
 assert(fleetBack.sorter.queue.length||fleetBack.paperLine.load.length);
 });
 await legacyPhase('belt plan resume',async()=>{
 // Complete missing belt sections after a reload. Preserve occupied cells and kit balances on failure.
 for(const [dir,kits,expected] of [[3,3,4],[1,3,1],[3,2,1]]){
  const startPlan=await boot(new Map([[saveKey,JSON.stringify({cash:75,yard:1,auto:1,belt:1,bandbau:1,beltKits:kits,
   shift:{...snapshot,pile:emptyPile,items:[],belts:[[3,-5,dir]]}})]]),()=>.43,'');
  const worker=startPlan.runtime;
  worker.pos.set(-7.35,0,.66);startPlan.face(-9.25,1.53,.66);worker.openShop();
  for(let i=0;i<2;i++)startPlan.byId('buildMetalPlan').onclick();
  assert.equal(worker.builtBelts.at(4.8,-8)[2],dir);
  assert.equal(worker.builtBelts.count,expected);
  assert.equal(worker.save.beltKits,kits-(expected-1));assert.equal(worker.save.cash,75);
 }
 });
 await legacyPhase('crafting and conveyor',async()=>{
 // Craft using real held scrap, place three directed modules by aiming,
 // then watch a single piece follow a turn from the custom start to its end.
 const beltStore=new Map([[saveKey,JSON.stringify({cash:95,yard:1,auto:1,belt:1,
   shift:{...snapshot,items:[],pile:emptyPile}})]]);
 const builder=await boot(beltStore,()=>.42), by=builder.runtime;
 by.pos.set(-7.35,0,.66);builder.face(-9.25,1.53,.66);builder.byId('action').onclick();
 const workbenchOffer=builder.byId('upgrades').children.find(x=>x.children[0].textContent.startsWith('Förderband-Werkbank'));
 assert(!workbenchOffer.disabled);workbenchOffer.onclick();assert.equal(by.save.beltKits,4);workbenchOffer.onclick();assert.equal(by.save.beltKits,4);builder.byId('close').onclick();assert.equal(by.save.cash,30);
 for(let i=0;i<6;i++){
  const part=by.spawn(0,-3.6,1.70,.39);builder.tick(22);carryResidue(builder,part);
  by.pos.set(-6.65,0,-6.57);builder.face(-6.65,.87,-8.12);builder.byId('action').onclick();
  assert(part.gone);assert(!by.state().held.length);
 }
 assert.equal(by.save.beltKits,7);assert.equal(by.save.cash,30);
 builder.byId('buildMode').onclick();
 function setBand(px,pz,x,z){
  by.pos.set(px,0,pz);builder.face(x,0,z);builder.byId('action').onclick();
 }
 setBand(1.5,0,3.2,0);setBand(4.8,-1.72,4.8,0);setBand(4.8,-.2,4.8,1.6);
 assert.equal(by.builtBelts.count,3);assert.equal(by.save.beltKits,4);
 assert.deepEqual(JSON.parse(JSON.stringify(by.builtBelts.data)),[[2,0,1],[3,0,2],[3,1,2]]);
 by.pos.set(1.5,0,0);builder.face(3.2,0,0);builder.tick(5);
 assert.match(builder.byId('beltRoute').textContent,/3 Stücke.*Offenes Ende/);
 assert.equal(builder.byId('beltRoute')['data-state'],'warning');
 assert.deepEqual(JSON.parse(JSON.stringify(by.builtBelts.trace([2,0,1]).end)),[3,1,2]);
 by.builtBelts.add([3,2,3]);by.builtBelts.add([2,2,0]);by.builtBelts.add([2,1,0]);
 builder.tick(5);assert.match(builder.byId('beltRoute').textContent,/Kreislauf/);
 assert(by.builtBelts.trace([2,0,1]).loop);
 for(const cell of [[3,2,3],[2,2,0],[2,1,0]])by.builtBelts.remove(cell);
 builder.tick(5);assert.match(builder.byId('beltRoute').textContent,/Offenes Ende/);
 builder.byId('buildMode').onclick();const testPart=by.spawn(0,3.2,.02,.34);
 builder.tick(220);
 assert(testPart.body.position.x>4.15&&testPart.body.position.x<5.5);
 assert(testPart.body.position.z>1.7);assert(testPart.auto);assert.equal(by.save.cash,30);
 const beltReload=await boot(beltStore);
 assert.equal(beltReload.runtime.builtBelts.count,3);assert.equal(beltReload.runtime.save.beltKits,4);
 beltReload.byId('buildMode').onclick();beltReload.runtime.pos.set(4.8,0,-.2);
 beltReload.face(4.8,0,1.6);beltReload.byId('drop').onclick();
 assert.equal(beltReload.runtime.builtBelts.count,2);assert.equal(beltReload.runtime.save.beltKits,5);
 const machineFeed=await boot(new Map([[saveKey,JSON.stringify({cash:20,yard:1,auto:1,belt:1,bandbau:1,
   shift:{...snapshot,items:[['loose',0,4.8,.33,-8]],pile:emptyPile,belts:[[3,-5,0]]}})]]));
 const inputPart=machineFeed.runtime.items[0];
 machineFeed.byId('buildMode').onclick();machineFeed.runtime.pos.set(4.8,0,-6.2);
 machineFeed.face(4.8,0,-8);machineFeed.tick(5);
 assert.match(machineFeed.byId('beltRoute').textContent,/Sortierband.*angeschlossen/);
 for(let i=0;i<machineFeed.runtime.sorter.capacity;i++){
  const temp=machineFeed.runtime.spawn(0,8,0,.4);temp.mode='belt';
  assert(machineFeed.runtime.sorter.restore(temp));
 }
 const syntheticMachineUpdate=machineFeed.runtime.sorter.update;machineFeed.runtime.sorter.update=function(dt){return syntheticMachineUpdate.call(this,dt,()=>false);};
 machineFeed.tick(4);assert.match(machineFeed.byId('beltRoute').textContent,/Annahme belegt/);machineFeed.runtime.sorter.update=syntheticMachineUpdate;
 for(const e of machineFeed.runtime.sorter.queue.splice(0))e.item.gone=true;
 machineFeed.byId('buildMode').onclick();assert(machineFeed.byId('beltRoute').hidden);
 for(let i=0;i<650&&!inputPart.gone;i++)machineFeed.tick(1);
 assert(inputPart.gone);assert(inputPart.auto);assert.equal(machineFeed.runtime.save.cash,25);
 assert.equal(machineFeed.runtime.save.earnedMetal,1);
 });
 await legacyPhase('mis-sort',async()=>{
 // Wrong material is accepted by hand. The signal and deduction happen
 // only after processing, and the rejected material earns no milestone.
 const badStore=new Map([[saveKey,JSON.stringify({cash:22,shift:{...snapshot,items:[],pile:emptyPile}})]]);
 const bad=await boot(badStore), bq=bad.runtime;
 const badPaper=bq.spawn(5,-2.65,1.9,.42);bad.tick(20);carryResidue(bad,badPaper);
 bq.pos.set(0,0,-3.94);bad.face(0,.90,-6.2);bad.byId('drop').onclick();bad.tick(26);
 assert.equal(bq.state().load.length,1);assert.equal(badPaper.mode,'inbin');
 assert.equal(bq.save.cash,22);assert(bad.byId('missortFlash').hidden);
 const badAgain=await boot(badStore), bf=badAgain.runtime;
 assert.equal(bf.state().load[0].kind,5);badAgain.face(0,.90,-6.2);
 badAgain.byId('action').onclick();badAgain.tick(108);
 assert.equal(bf.save.cash,20);assert.equal(bf.save.earnedMetal,0);
 assert(!badAgain.byId('missortFlash').hidden);badAgain.tick(32);
 assert(badAgain.byId('missortFlash').hidden);
 for(const kind of [0,5,5]){
  const s=bf.spawn(kind,-2.65,1.9,.42);badAgain.tick(19);carryResidue(badAgain,s);
  bf.pos.set(-4.3,0,-3.75);badAgain.face(-4.3,.77,-5.95);badAgain.byId('drop').onclick();badAgain.tick(23);
 }
 assert.equal(bf.paperLine.load.length,3);assert.equal(bf.save.cash,20);
 badAgain.byId('action').onclick();badAgain.tick(126);
 assert.equal(bf.save.cash,26);assert.equal(bf.save.earnedPaper,2);assert(!badAgain.byId('missortFlash').hidden);
 const noDoubleFine=await boot(badStore);noDoubleFine.tick(180);
 assert.equal(noDoubleFine.runtime.save.cash,26);assert(noDoubleFine.byId('missortFlash').hidden);
 });
 await legacyPhase('magnet hand',async()=>{
 // A magnet purchase must leave the loaded hand usable.
 const loaded=await boot(new Map([[saveKey,JSON.stringify({cash:15,shift:{...snapshot,pile:emptyPile,
  items:[['hand',0,0,.6,-3,0]]}})]]),()=>.43,'');
 loaded.runtime.pos.set(-7.35,0,.66);loaded.face(-9.25,1.53,.66);
 loaded.runtime.openShop();loaded.byId('upgrades').children[0].onclick();
 assert.equal(loaded.runtime.save.magnet,1);assert.equal(loaded.runtime.save.cash,0);
 assert.equal(loaded.runtime.state().held.length,1);assert(!loaded.runtime.state().tool);
 });
 await legacyPhase('sort mini-game',async()=>{
 // Six accessible bins, frozen main world, real combo threshold,
 // bounded one-time payout, voluntary replay and a purchased faster tier.
 const miniStore=new Map([[saveKey,JSON.stringify({cash:100,yard:1,depot:1,utility:1,depotPress:1,depotPressXL:1,
   industry:1,shift:{...snapshot,items:[],pile:emptyPile}})]]);
 const miniTest=await boot(miniStore,()=>.36), mg=miniTest.runtime;
 mg.pos.set(59.8,0,5.22);miniTest.face(59.8,1.02,3.47);miniTest.byId('action').onclick();
 assert(mg.mini.open&&mg.mini.running);
 const names=['Stahl','Alu','Kunststoff','Papier','Karton','Glas'];
 names.forEach((name,i)=>assert(miniTest.byId('miniBin'+i)['aria-label'].includes(name)));
 const frozen=mg.state().now;
 function miniVote(wrong=false){
  miniTest.tick(99);assert(mg.mini.ready);
  const i=wrong?(mg.mini.kind+1)%6:mg.mini.kind;
  miniTest.byId('miniBin'+i).onclick();
 }
 miniVote();assert.equal(mg.mini.combo,1);assert.equal(mg.mini.earnings,1);
 miniVote();assert.equal(mg.mini.combo,2);assert.equal(mg.mini.earnings,3);
 miniVote(true);assert.equal(mg.mini.combo,0);assert.equal(mg.save.cash,100);
 for(let i=0;i<10;i++)miniVote();
 assert(mg.mini.won&&!mg.mini.running);assert.equal(mg.mini.best,10);
 assert.equal(mg.save.cash,120);assert.equal(mg.save.miniWins,1);
 assert(miniTest.byId('miniResultTitle').textContent.startsWith('Glückwunsch'));
 assert.equal(mg.state().now,frozen);
 miniTest.tick(100);assert.equal(mg.save.cash,120);
 miniTest.byId('miniAgain').onclick();assert(mg.mini.running);assert.equal(mg.mini.earnings,0);
 miniTest.byId('miniExit').onclick();assert(!mg.mini.open);assert.equal(mg.save.cash,120);
 mg.pos.set(-7.35,0,.66);miniTest.face(-9.25,1.53,.66);miniTest.byId('action').onclick();
 const fast=miniTest.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith('Minispiel:'));
 assert(fast&&!fast.disabled);fast.onclick();assert.equal(mg.save.cash,70);assert.equal(mg.save.miniUpgrade,1);
 miniTest.byId('close').onclick();const miniAgain=await boot(miniStore);assert.equal(miniAgain.runtime.save.cash,70);
 mg.pos.set(59.8,0,5.22);miniTest.face(59.8,1.02,3.47);miniTest.byId('action').onclick();
 assert(mg.mini.fast&&mg.mini.running);
 for(let i=0;i<12;i++)miniVote();
 assert(mg.mini.won);assert.equal(mg.mini.earnings,36);assert.equal(mg.save.cash,106);
 miniTest.byId('miniFast').onclick();
 for(let i=0;i<24;i++)miniVote(true);
 assert(!mg.mini.won&&!mg.mini.running);assert.equal(mg.save.cash,106);
 miniTest.byId('miniAgain').onclick();assert(!mg.mini.fast);
 miniTest.byId('miniExit').onclick();assert.equal((await boot(miniStore)).runtime.save.cash,106);
 });
 await legacyPhase('furniture circuit',async()=>{
 // The furniture circuit counts each cargo type only once, while
 // repeat deliveries still pay their normal delivery fee.
 const furniture=await boot(haulStore), fm=furniture.runtime;
 fm.pos.set(51.6,0,9.35);furniture.face(51.6,1.16,10.85);furniture.byId('action').onclick();
 assert(furniture.byId('jobMenu').open);assert(!furniture.byId('jobs').children[7].disabled);
 furniture.byId('jobs').children[7].onclick();assert.equal(fm.save.job,8);
 sendFurniture(furniture,12);assert.equal(fm.save.jobBulkMask,2);assert.equal(fm.save.cash,152);
 const fret=await boot(haulStore);assert.equal(fret.runtime.save.jobBulkMask,2);
 sendFurniture(fret,12);assert.equal(fret.runtime.save.jobBulkMask,2);assert.equal(fret.runtime.save.cash,196);
 sendFurniture(fret,13);assert.equal(fret.runtime.save.jobBulkMask,6);assert.equal(fret.runtime.save.cash,272);
 sendFurniture(fret,11);assert.equal(fret.runtime.save.job,0);assert.equal(fret.runtime.save.cash,376);
 const fl=await boot(haulStore);fl.tick(150);assert.equal(fl.runtime.save.cash,376);assert.equal(fl.runtime.save.jobsDone,1);
 });
 await legacyPhase('combined contract',async()=>{
 // The combined contract accepts only the depot press and one sofa.
 const businessStore=new Map([[saveKey,JSON.stringify({cash:0,yard:1,depot:1,utility:1,utilityBed:1,depotPress:1,depotPressXL:1,industry:1,bulkLicense:1,
   shift:{...snapshot,items:[['press',0,0,1,-6.2]],pile:emptyPile,utility:[61.1,7.85,Math.PI/2]}})]]);
 const trade=await boot(businessStore), tr=trade.runtime;
 steelBoard(trade);const tradeOffer=trade.byId('jobs').children[9];
 assert(!tradeOffer.disabled);assert.match(tradeOffer.children[1].textContent,/8 Teile Metall.*1 Sofa/);
 tradeOffer.onclick();assert.equal(tr.save.job,10);
 tr.pos.set(0,0,-3.75);trade.face(0,.9,-6.2);trade.byId('action').onclick();trade.tick(125);
 assert.equal(tr.save.cash,5);assert.equal(tr.save.jobMetal,0);
 sendFurniture(trade,12);assert.equal(tr.save.cash,49);assert.equal(tr.save.jobBulkMask,0);
 tr.pos.set(21.95,0,7.18);trade.face(20.65,.44,7.18);
 const tradeStock=tr.items.length;trade.byId('action').onclick();const tradeCargo=tr.items.slice(tradeStock);
 assert.equal(tradeCargo.length,8);const tradeSteel=tradeCargo.reduce((sum,s)=>sum+s.value,0);
 tr.utility.model.position.set(19.4,0,6.85);tr.utility.model.rotation.y=-Math.PI/2;tr.utility.driving=true;
 trade.tick(2);trade.byId('drop').onclick();assert.equal(tr.utility.cargo.length,8);
 trade.runtime.joy.y=-5.4/trade.runtime.utility.maxSpeed;trade.tick(141);trade.runtime.joy.y=0;trade.tick(36);trade.byId('drop').onclick();
 assert.equal(tr.depotPress.queue.length,8);assert.equal(tr.save.jobMetal,0);assert.equal(tr.save.cash,49);
 trade.tick(192);
 assert.equal(tr.save.jobMetal,8);assert.equal(tr.save.cash,49+tradeSteel);assert.equal(tr.save.job,10);
 const tradeResume=await boot(businessStore), td=tradeResume.runtime;tradeResume.tick(18);
 assert.equal(td.save.jobMetal,8);assert.equal(td.save.jobBulkMask,0);
 assert.match(tradeResume.byId('jobHud').textContent,/Lagerpresse: 8\/8 Metall.*0\/1 Sofa/);
 // Begin the cargo leg with the truck already parked at the loading crane.
 td.utility.model.position.set(61.1,0,7.85);td.utility.model.rotation.y=Math.PI/2;
 td.pos.set(57.2,0,10.14);tradeResume.face(57.2,.84,11.71);tradeResume.byId('action').onclick();
 assert.match(tradeResume.byId('bulkOrder11').textContent,/Auftrag braucht/);
 tradeResume.byId('bulkOrder11').onclick();
 const tradeSofa=td.items.find(s=>s.kind===11&&!s.gone);assert(tradeSofa);
 enterRig(tradeResume,td.bulkLoader);
 tradeResume.byId('drop').onclick();waitClawLift(tradeResume,td.bulkLoader);assert.equal(td.bulkLoader.load,tradeSofa);
 boomTo(tradeResume,td.bulkLoader,62.14,7.89);
 tradeResume.byId('drop').onclick();assert(td.utility.cargo.includes(tradeSofa));tradeResume.byId('action').onclick();
 td.pos.set(61.1,0,9.2);tradeResume.face(61.1,.96,7.85);tradeResume.byId('action').onclick();assert(td.utility.driving);
 tradeResume.runtime.joy.y=-5.4/tradeResume.runtime.utility.maxSpeed;tradeResume.tick(307);tradeResume.runtime.joy.y=0;tradeResume.tick(38);tradeResume.byId('action').onclick();assert(!td.utility.driving);
 enterRig(tradeResume,td.bulkReceiver);
 const bedtd=td.utility.cargo.find(s=>s.kind===11).mesh.position;
 boomTo(tradeResume,td.bulkReceiver,bedtd.x,bedtd.z);
 tradeResume.byId('drop').onclick();waitClawLift(tradeResume,td.bulkReceiver);
 assert.equal(td.bulkReceiver.load,tradeSofa);
 boomTo(tradeResume,td.bulkReceiver,39.65,9.44);
 tradeResume.byId('drop').onclick();assert.equal(td.save.cash,49+tradeSteel);tradeResume.tick(89);
 assert.equal(td.save.cash,49+tradeSteel+58+48);assert.equal(td.save.job,0);assert.equal(td.save.jobsDone,1);
 const tradePaid=await boot(businessStore);tradePaid.tick(155);
 assert.equal(tradePaid.runtime.save.cash,49+tradeSteel+58+48);assert.equal(tradePaid.runtime.save.jobsDone,1);
 });
 await legacyPhase('pickup purchase and swap',async()=>{
 // Buy the second vehicle from the actual shop. Use the yard station,
 // verify both the restrictions and a keyboard drive, then reload with firstCargo.
 const fleetStore=new Map([[saveKey,JSON.stringify({cash:125,yard:1,depot:1,utility:1,utilityBed:1,
  shift:{...snapshot,items:[],pile:emptyPile,utility:[22,7,-Math.PI/2]}})]]);
 const pickupRun=await boot(fleetStore), fv=pickupRun.runtime;
 fv.pos.set(-7.35,0,.66);pickupRun.face(-9.25,1.53,.66);pickupRun.byId('action').onclick();
 const buyPickup=pickupRun.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith('Pickup freischalten'));
 assert(buyPickup&&!buyPickup.disabled);buyPickup.onclick();assert.equal(fv.save.cash,77);assert(fv.save.pickup);pickupRun.byId('close').onclick();
 useFleetPult(pickupRun);assert(!fv.utility.isPickup); // Too far from the bay.
 fv.utility.model.position.set(15.68,0,7.73);
 const firstCargo=fv.spawn(0,15,7,.55);assert(fv.utility.receive(firstCargo));firstCargo.mode='utility';
 useFleetPult(pickupRun);assert(!fv.utility.isPickup);assert.equal(fv.utility.cargo.length,1);
 fv.utility.ship(()=>true);firstCargo.gone=true;
 useFleetPult(pickupRun);assert(fv.utility.isPickup);assert(!fv.utility.expandedBed.visible);
 assert(!fv.utility.hasClawBed);assert.equal(fv.utility.cap,12);
 assert(!fv.utility.receive({material:'bulk',volume:1}));assert(!fv.utility.receive({volume:13}));
 fv.pos.set(15.68,0,6.7);pickupRun.face(15.68,.96,7.73);pickupRun.byId('action').onclick();assert(fv.utility.driving);
 fv.keys.add('KeyW');pickupRun.tick(63);fv.keys.clear();
 assert(fv.utility.model.position.x>18);assert(fv.utility.speed>5.4);
 pickupRun.tick(57);pickupRun.byId('action').onclick();assert(!fv.utility.driving);
 const payload=fv.spawn(0,17,7,.55);assert(fv.utility.receive(payload));payload.mode='utility';
 pickupRun.tick(155);const fleetAgain=await boot(fleetStore),fa=fleetAgain.runtime;
 assert(fa.utility.isPickup);assert.equal(fa.utility.cap,12);assert.equal(fa.utility.cargo.length,1);assert.equal(fa.save.cash,77);
 fa.utility.model.position.set(15.68,0,7.73);useFleetPult(fleetAgain);assert(fa.utility.isPickup);
 fa.utility.ship(()=>true);useFleetPult(fleetAgain);
 assert(!fa.utility.isPickup);assert(fa.utility.expandedBed.visible);assert(fa.utility.hasClawBed);assert.equal(fa.utility.cap,30);
 });
 await legacyPhase('pickup contract',async()=>{
 // A normal transporter can process the same metal but cannot earn
 // the pickup bonus. The pickup's bonus pays once at the depot drop-off.
 const shortStore=new Map([[saveKey,JSON.stringify({cash:0,utility:1,yard:1,depot:1,depotPress:1,
   shift:{...snapshot,items:[],pile:emptyPile,utility:[15.68,7.73,-Math.PI/2]}})]]);
 const shortRun=await boot(shortStore),sr=shortRun.runtime;
 steelBoard(shortRun);
 assert(shortRun.byId('jobs').children[8].disabled);
 shortRun.byId('jobs').children[8].onclick();assert.equal(sr.save.job,0);
 shortRun.byId('jobBack').onclick();sr.save.pickup=1;
 steelBoard(shortRun);const shortOffer=shortRun.byId('jobs').children[8];
 assert(!shortOffer.disabled);shortOffer.onclick();assert.equal(sr.save.job,9);
 steelTrip(shortRun);assert.equal(sr.save.jobMetal,0);shortRun.tick(190);
 assert.equal(sr.save.job,9);assert.equal(sr.save.jobsDone,0);
 const steelMoney=sr.save.cash;assert(steelMoney>0);
 const shortAgain=await boot(shortStore),sa=shortAgain.runtime;
 sa.utility.model.position.set(15.68,0,7.73);useFleetPult(shortAgain);assert(sa.utility.isPickup);
 shortAgain.tick(725);sa.pos.set(21.95,0,7.18);shortAgain.face(20.65,.44,7.18);
 const beforeNew=sa.items.length;shortAgain.byId('action').onclick();
 const delivery=sa.items.slice(beforeNew);
 assert.equal(delivery.length,6);
 const deliveryValue=delivery.reduce((total,item)=>total+item.value,0);
 sa.utility.model.position.set(19.4,0,6.85);sa.utility.model.rotation.y=-Math.PI/2;
 sa.utility.driving=true;sa.utility.speed=2;shortAgain.tick(5);
 assert.equal(shortAgain.byId('freightState').textContent,'Anhalten zum Laden');assert(shortAgain.byId('drop').disabled);
 shortAgain.byId('drop').onclick();assert.equal(sa.utility.cargo.length,0);
 sa.utility.speed=0;shortAgain.tick(5);
 assert.equal(shortAgain.byId('freightState').textContent,'Bereit zum Laden');assert(!shortAgain.byId('drop').disabled);
 shortAgain.byId('drop').onclick();assert.equal(sa.utility.cargo.length,6);assert(sa.utility.volume<=12);
 sa.joy.y=-7.4/sa.utility.maxSpeed;
 for(let steps=0;steps<155&&sa.utility.model.position.x<29.2;steps++)shortAgain.tick(1);
 sa.joy.y=0;shortAgain.tick(58);
 assert(Math.hypot(sa.utility.model.position.x-31.8,sa.utility.model.position.z-7.2)<1.9);
 shortAgain.byId('drop').onclick();assert.equal(sa.utility.cargo.length,0);
 assert.equal(sa.save.cash,steelMoney+24);assert.equal(sa.save.job,0);assert.equal(sa.save.jobsDone,1);
 const shortPaid=await boot(shortStore);shortPaid.tick(220);
 assert.equal(shortPaid.runtime.save.cash,steelMoney+24+deliveryValue);
 assert.equal(shortPaid.runtime.save.jobsDone,1);
 });
 await legacyPhase('helper assignment',async()=>{
 // The helper is bought only after a sorting shift, pauses mid-route,
 // crosses the gate without teleporting, retries a full belt and persists a single load.
 const helperStore=new Map([[saveKey,JSON.stringify({cash:100,earnedMetal:8,earnedPaper:5,yard:1,belt:1,auto:1,
  shift:{...snapshot,items:[['loose',0,19.35,.35,6.39],['loose',5,19.70,.39,6.65],['loose',3,19.65,.64,7.15]],pile:emptyPile}})]]);
 const helperRun=await boot(helperStore),hv=helperRun.runtime;
 hv.pos.set(-7.35,0,.66);helperRun.face(-9.25,1.53,.66);helperRun.byId('action').onclick();
 const helperOffer=()=>helperRun.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith('Hofhelfer anstellen'));
 assert(helperOffer().disabled);helperOffer().onclick();assert(!hv.save.helper);
 hv.save.earnedPaper=6;hv.buy();assert(!helperOffer().disabled);helperOffer().onclick();helperRun.byId('close').onclick();
 assert(hv.helper.root.visible);assert.equal(hv.save.helperTask,0);assert.equal(hv.save.cash,24);
 task(helperRun,1);helperRun.tick(165);
 assert(hv.helper.cargo);assert.equal(hv.helper.cargo.kind,0);assert(hv.helper.root.position.x<18&&hv.helper.root.position.x>10.35);
 const helperPicked=hv.helper.cargo;
 task(helperRun,0);const pausedHelperX=hv.helper.root.position.x;helperRun.tick(95);
 assert.equal(hv.helper.root.position.x,pausedHelperX);assert.equal(hv.helper.cargo,helperPicked);assert.equal(hv.save.cash,24);
 const helperReload=await boot(helperStore),hr=helperReload.runtime;
 assert.equal(hr.helper.root.position.x,pausedHelperX);assert.equal(hr.save.helperTask,0);
 assert.equal(hr.helper.cargo.kind,0);assert.equal(hr.items.filter(item=>item.kind===0&&!item.gone).length,1);
 task(helperReload,1);
 // The real outdoor detour takes longer than the old straight route.
 for(let i=0;i<500&&hr.helper.root.position.x>=10.35;i++)helperReload.tick(1);
 assert(hr.helper.root.position.x<10.35);assert(hr.helper.cargo);assert.equal(hr.save.cash,24);
 for(let attempts=0;attempts<170&&(hr.helper.root.position.x>5.92||hr.helper.root.position.z> -6.78)&&hr.helper.cargo;attempts++)helperReload.tick(5);
 assert(hr.helper.cargo);
 for(let i=0;i<hr.sorter.capacity;i++){
  const temp=hr.spawn(0,8,0,.45);temp.mode='belt';assert(hr.sorter.restore(temp));
 }
 const syntheticHelperUpdate=hr.sorter.update;hr.sorter.update=function(dt){return syntheticHelperUpdate.call(this,dt,()=>false);};
 helperReload.tick(84);hr.sorter.update=syntheticHelperUpdate;
 assert.equal(hr.helper.state,'blocked');assert(hr.helper.cargo);assert.equal(hr.save.cash,24);
 for(const e of hr.sorter.queue.splice(0))e.item.gone=true;
 helperReload.tick(42);assert(!hr.helper.cargo);assert(hr.sorter.queue.some(e=>e.item.auto));assert.equal(hr.save.cash,24);
 for(let i=0;i<650&&hr.save.cash===24;i++)helperReload.tick(1);assert.equal(hr.save.cash,29);assert.equal(hr.save.earnedMetal,9);
 const helperPaid=await boot(helperStore);helperPaid.tick(220);assert.equal(helperPaid.runtime.save.cash,29);
 assert(helperPaid.runtime.items.some(item=>item.kind===5&&!item.gone&&item.mode==='loose'));
 assert(helperPaid.runtime.items.some(item=>item.kind===3&&!item.gone&&item.mode==='loose'));
 });
 await legacyPhase('mixed helper',async()=>{
 // The mixed assignment skips cardboard while its box is full, then
 // switches to it once the player starts the carton belt. The delivery count
 // records handoffs, not payouts, and survives resume without a duplicate.
 const mixedStaffStore=new Map([[saveKey,JSON.stringify({cash:10,yard:1,auto:1,belt:1,helper:1,helperLast:1,
  shift:{...snapshot,pile:emptyPile,items:[
   ['loose',0,19.45,.34,6.41],['loose',5,19.59,.40,6.41],
   ['paper',5,-4.3,.75,-5.95],['paper',5,-4.3,.75,-5.95],['paper',5,-4.3,.75,-5.95]
  ]}})]]);
 const mixedStaff=await boot(mixedStaffStore), hf=mixedStaff.runtime;
 task(mixedStaff,3);mixedStaff.tick(90);
 assert(hf.helper.cargo&&hf.helper.cargo.material==='metal');assert.equal(hf.save.helperDelivered,0);
 assert(hf.paperLine.start(false));
 for(let i=0;i<500&&hf.save.helperDelivered<2;i++)mixedStaff.tick(6);
 assert.equal(hf.save.helperDelivered,2);assert.equal(hf.save.helperLast,2);
 for(let i=0;i<300&&hf.save.cash<27;i++)mixedStaff.tick(1);
 assert.equal(hf.save.cash,27); // 10 start + 12 manual cartons + 5 automatic metal.
 const mixedPaid=await boot(mixedStaffStore);mixedPaid.tick(325);
 assert.equal(mixedPaid.runtime.save.helperTask,3);assert.equal(mixedPaid.runtime.save.helperDelivered,2);
 assert.equal(mixedPaid.runtime.paperLine.load.length,1);
 assert.equal(mixedPaid.runtime.save.cash,27); // Last delivered carton is not processed yet.
 });
 await legacyPhase('automatic supply',async()=>{
 // Automatic supply is opt-in, shares the manual delivery cooldown,
 // runs only with a task and respects contract/stock limits through reload.
 const restockStore=new Map([[saveKey,JSON.stringify({cash:30,yard:1,auto:1,belt:1,helper:1,bonusPallets:1,
  shift:{...snapshot,items:[],pile:emptyPile}})]]);
 const restockRun=await boot(restockStore), sf=restockRun.runtime;
 supplyPanel(restockRun);assert.equal(restockRun.byId('helperSupply')['aria-pressed'],'false');
 restockRun.byId('helperSupply').onclick();
 assert.equal(restockRun.byId('helperSupplyState').textContent,'Nachschub: Wartet · Helfer pausiert');
 restockRun.byId('helperClose').onclick();restockRun.tick(90);assert.equal(sf.items.length,0);
 task(restockRun,3);restockRun.tick(3);
 assert.equal(sf.items.length,4);assert.equal(sf.items.filter(item=>item.material==='paper').length,2);
 assert.equal(sf.save.cash,30);assert.equal(sf.save.bonusPallets,1);
 const initialSaved=JSON.parse(restockStore.get(saveKey));assert(initialSaved.shift.yardWait>11);
 const restockReload=await boot(restockStore), restockState=restockReload.runtime;
 assert.equal(restockState.save.helperSupply,1);assert.equal(restockState.items.length,4);
 for(const item of restockState.items)item.gone=true;
 restockReload.tick(130);assert.equal(restockState.items.length,4);
 // A contract blocks a refill even after the cooldown expires.
 restockState.save.job=1;restockReload.tick(725);assert.equal(restockState.items.length,4);assert.equal(restockState.save.bonusPallets,1);
 restockState.save.job=0;restockReload.tick(55);assert.equal(restockState.items.length,8);
 assert.equal(restockState.save.cash,30);assert.equal(restockState.save.bonusPallets,1);
 supplyPanel(restockReload);restockReload.byId('helperSupply').onclick();restockReload.byId('helperClose').onclick();
 for(const item of restockState.items)item.gone=true;
 restockReload.tick(740);assert.equal(restockState.items.length,8);
 const restockOff=await boot(restockStore);assert.equal(restockOff.runtime.save.helperSupply,0);
 });
 await legacyPhase('carton automation',async()=>{
 // The later carton upgrade is opt-in. Full batches wait in manual mode,
 // settle before auto-start, and pay only once after an interrupted cycle.
 const cartonStore=new Map([[saveKey,JSON.stringify({cash:70,earnedPaper:11,yard:1,auto:1,belt:1,
  shift:{...snapshot,items:[],pile:emptyPile}})]]);
 const cartonRun=await boot(cartonStore),ca=cartonRun.runtime;
 ca.pos.set(-7.35,0,.66);cartonRun.face(-9.25,1.53,.66);cartonRun.byId('action').onclick();
 const cartonOffer=()=>cartonRun.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith('Karton-Automatik'));
 assert(cartonOffer().disabled);cartonOffer().onclick();assert.equal(ca.save.cash,70);
 ca.save.earnedPaper=12;ca.buy();assert(!cartonOffer().disabled);cartonOffer().onclick();cartonRun.byId('close').onclick();
 assert.equal(ca.save.cash,12);assert.equal(ca.save.cartonAutoOn,0);
 addCarton(ca,2);cartonToggle(cartonRun);assert.equal(ca.save.cartonAutoOn,1);
 cartonRun.tick(85);assert.equal(ca.paperLine.load.length,2);assert(!ca.paperLine.running);assert.equal(ca.save.cash,12);
 addCarton(ca,1);cartonRun.tick(72);assert(ca.paperLine.running);assert.equal(ca.save.cash,12);
 cartonToggle(cartonRun);assert.equal(ca.save.cartonAutoOn,0);assert(ca.paperLine.running);
 const cartonResume=await boot(cartonStore), crr=cartonResume.runtime;
 assert(crr.paperLine.running);assert.equal(crr.save.cartonAutoOn,0);assert.equal(crr.save.cash,12);
 cartonResume.tick(138);assert.equal(crr.save.cash,24);assert(!crr.paperLine.running);
 const cartonPaid=await boot(cartonStore), cartonCleared=cartonPaid.runtime;
 cartonPaid.tick(150);assert.equal(cartonCleared.save.cash,24);
 addCarton(cartonCleared,3);cartonPaid.tick(155);assert(cartonCleared.paperLine.full);assert(!cartonCleared.paperLine.running);
 cartonCleared.pos.set(-4.3,0,-3.75);cartonPaid.face(-4.3,.77,-5.95);cartonPaid.byId('action').onclick();
 assert(cartonCleared.paperLine.running);cartonPaid.tick(138);assert.equal(cartonCleared.save.cash,36);
 });
 await legacyPhase('belt branch and achievement',async()=>{
 // The player places a left branch with R in build mode. A full carton
 // box stops the paper piece on its branch while metal reaches the press.
 const weaveStore=new Map([[saveKey,JSON.stringify({cash:38,yard:1,auto:1,belt:1,bandbau:1,beltKits:2,claimed:31,
  shift:{...snapshot,pile:emptyPile,belts:[[-1,-3,0],[-1,-4,1],[-2,-4,3]],items:[
   ['paper',5,-4.3,.75,-5.95],['paper',5,-4.3,.75,-5.95],['paper',5,-4.3,.75,-5.95]
  ]}})]]);
 const weaveRun=await boot(weaveStore),wv=weaveRun.runtime;
 // One unrelated distant stock piece prevents the emergency roof refill
 // from introducing random material into this exact accounting scenario.
 wv.bulkPile.addMixed(1);
 weaveRun.byId('reportHome').onclick();assert(weaveRun.byId('shiftReport').open);
 assert.match(weaveRun.byId('reportManual').textContent,/^0 Teile/);
 assert.match(weaveRun.byId('reportAuto').textContent,/^0 Teile/);
 assert.match(weaveRun.byId('reportBottleneck').textContent,/Kartonbox ist voll/);
 weaveRun.byId('reportBack').onclick();assert(!weaveRun.byId('shiftReport').open);
 weaveRun.byId('buildMode').onclick();
 weaveRun.byId('beltVariant').onclick();weaveRun.byId('beltVariant').onclick();
 assert.equal(weaveRun.byId('beltVariant').textContent,'Weiche links');
 wv.pos.set(-5,0,-4.8);weaveRun.face(-3.2,0,-4.8);weaveRun.tick(5);
 assert.match(weaveRun.byId('beltRoute').textContent,/Metall.*Metallpresse.*Karton.*Kartonbox.*belegt/);
 weaveRun.byId('action').onclick();assert.equal(wv.save.beltKits,0);
 assert.deepEqual(JSON.parse(JSON.stringify(wv.builtBelts.at(-3.2,-4.8))),[-2,-3,1,-1]);
 weaveRun.byId('buildMode').onclick();
 const paperFork=wv.spawn(5,-3.2,-4.83,.44);
 const metalFork=wv.spawn(0,-3.28,-4.76,.35);
 for(let i=0;i<850&&!metalFork.gone;i++)weaveRun.tick(1);
 assert(metalFork.gone&&metalFork.auto&&metalFork.forkRouted);assert.equal(wv.save.cash,43);
 assert.equal(wv.save.forkMetal,1);assert.equal(wv.save.forkPaper,0);
 assert.equal(wv.paperLine.load.length,3);
 assert(!paperFork.gone&&paperFork.auto&&paperFork.forkRouted&&paperFork.mode==='loose');
 assert(paperFork.body.position.z< -5.8&&paperFork.body.position.x< -3.35);
 const weaveAgain=await boot(weaveStore), wr=weaveAgain.runtime;
 assert.equal(wr.builtBelts.count,4);assert.equal(wr.builtBelts.at(-3.2,-4.8)[3],-1);
 assert.equal(wr.save.cash,43);assert.equal(wr.items.filter(item=>item.mode==='loose'&&item.material==='paper'&&item.forkRouted).length,1);
 wr.openAchievements();
 const lockedLine=weaveAgain.byId('achievementList').children.find(row=>row.children[0].textContent==='Eigene Sortierlinie');
 assert.match(lockedLine.children[1].textContent,/Metall 1[/]1 · Karton 0[/]1/);assert(lockedLine.children[3].disabled);
 lockedLine.children[3].onclick();assert.equal(wr.save.cash,43);weaveAgain.byId('achievementBack').onclick();
 wr.pos.set(-4.3,0,-3.75);weaveAgain.face(-4.3,.77,-5.95);weaveAgain.byId('action').onclick();
 assert(wr.paperLine.running);weaveAgain.tick(230);
 assert.equal(wr.save.manualPieces,3);assert.equal(wr.save.manualRevenue,12);
 assert.equal(wr.save.autoPieces,1);assert.equal(wr.save.autoRevenue,5);
 weaveAgain.byId('pauseButton').onclick();assert(weaveAgain.byId('pause').open);
 weaveAgain.byId('reportPause').onclick();assert(weaveAgain.byId('shiftReport').open);
 assert.match(weaveAgain.byId('reportManual').textContent,/^3 Teile.*12/);
 assert.match(weaveAgain.byId('reportAuto').textContent,/^1 Teil.*5/);
 assert.doesNotMatch(weaveAgain.byId('reportBottleneck').textContent,/Kartonbox ist voll/);
 weaveAgain.byId('reportBack').onclick();assert(weaveAgain.byId('pause').open);
 weaveAgain.byId('resume').onclick();
 assert.equal(wr.save.cash,55);assert.equal(wr.paperLine.load.length,1);
 weaveAgain.byId('buildMode').onclick();wr.pos.set(-5,0,-4.8);
 weaveAgain.face(-3.2,0,-4.8);weaveAgain.byId('drop').onclick();
 assert.equal(wr.save.beltKits,2);assert.equal(wr.builtBelts.count,3);
 const shiftAgain=await boot(weaveStore);
 assert.equal(shiftAgain.runtime.save.manualRevenue,12);
 assert.equal(shiftAgain.runtime.save.autoRevenue,5);
 assert.equal(shiftAgain.runtime.save.manualPieces+shiftAgain.runtime.save.autoPieces,4);
 assert.equal(shiftAgain.runtime.save.forkMetal,1);
 assert.equal(shiftAgain.runtime.save.forkPaper,0);
 const taggedPaper=shiftAgain.runtime.paperLine.load.find(s=>s.forkRouted);
 assert(taggedPaper);
 const earnedLine=shiftAgain.runtime;
 for(let i=0;i<2;i++)assert(earnedLine.depositPaper(earnedLine.spawn(5,-4.3,-3.4,.5)));
 earnedLine.pos.set(-4.3,0,-3.75);shiftAgain.face(-4.3,.77,-5.95);shiftAgain.tick(20);
 shiftAgain.byId('action').onclick();assert(earnedLine.paperLine.running);shiftAgain.tick(150);
 assert(taggedPaper.gone);assert.equal(earnedLine.save.forkPaper,1);assert.equal(earnedLine.save.cash,67);
 earnedLine.openAchievements();
 const rewardLine=shiftAgain.byId('achievementList').children.find(row=>row.children[0].textContent==='Eigene Sortierlinie');
 assert.match(rewardLine.children[1].textContent,/Metall 1[/]1 · Karton 1[/]1/);
 assert(!rewardLine.children[3].disabled);rewardLine.children[3].onclick();
 assert.equal(earnedLine.save.cash,79);assert.equal(earnedLine.save.claimed,63);
 assert.match(shiftAgain.byId('rewardDetailTitle').textContent,/Bandbau-Prämie/);
 rewardLine.children[3].onclick();assert.equal(earnedLine.save.cash,79);
 const linePaid=await boot(weaveStore);linePaid.runtime.openAchievements();
 const claimedLine=linePaid.byId('achievementList').children.find(row=>row.children[0].textContent==='Eigene Sortierlinie');
 assert(claimedLine.children[3].disabled);claimedLine.children[3].onclick();assert.equal(linePaid.runtime.save.cash,79);
 });
 await legacyPhase('belt buffer',async()=>{
 // A physical buffer keeps four unpaid pieces across reload; the fifth
 // waits on the floor, and reclaimed storage never destroys what is in it.
 const bufferStore=new Map([[saveKey,JSON.stringify({cash:60,yard:1,belt:1,bandbau:1,beltKits:3,
  shift:{...snapshot,pile:emptyPile,items:Array.from({length:3},()=>['paper',5,-4.3,.75,-5.95])}})]]);
 const pbuf=await boot(bufferStore), buf=pbuf.runtime;
 pbuf.byId('buildMode').onclick();
 for(let i=0;i<3;i++)pbuf.byId('beltVariant').onclick();
 assert.equal(pbuf.byId('beltVariant').textContent,'Puffer');
 buf.pos.set(-1.5,0,-6.4);pbuf.face(-3.2,0,-6.4);pbuf.byId('action').onclick();
 const cellBuf=buf.builtBelts.at(-3.2,-6.4);
 assert.deepEqual(JSON.parse(JSON.stringify(cellBuf)),[-2,-4,3,2]);assert.equal(buf.save.beltKits,0);
 pbuf.byId('buildMode').onclick();
 const tracked=[];
 for(let i=0;i<5;i++){tracked.push(buf.spawn(5,-3.2,-6.4,.46));pbuf.tick(25);}
 assert.equal(buf.beltBuffers.get(cellBuf).queue.length,4);
 assert.equal(new Set(buf.beltBuffers.get(cellBuf).queue.map(s=>s.mesh.position.toArray().join(','))).size,4);
 assert.equal(tracked[4].mode,'loose');assert.equal(buf.save.cash,60);
 const heldSnapshot=JSON.parse(bufferStore.get(saveKey));
 assert.equal(heldSnapshot.shift.items.filter(row=>row[0]==='buffer').length,4);
 const removalStore=new Map([[saveKey,bufferStore.get(saveKey)]]);
 const clearing=await boot(removalStore), cl=clearing.runtime;
 const heldBefore=[...cl.beltBuffers.values()][0].queue.slice();
 assert.equal(heldBefore.length,4);clearing.byId('buildMode').onclick();
 cl.pos.set(-1.5,0,-6.4);clearing.face(-3.2,0,-6.4);clearing.byId('drop').onclick();
 assert.equal(cl.save.beltKits,3);assert.equal(cl.builtBelts.count,0);
 assert(heldBefore.every(s=>s.mode==='loose'&&!s.gone));assert.equal(cl.save.cash,60);
 const resumedBuffer=await boot(bufferStore), rb=resumedBuffer.runtime;
 assert.equal([...rb.beltBuffers.values()][0].queue.length,4);
 rb.pos.set(-4.3,0,-3.75);resumedBuffer.face(-4.3,.77,-5.95);resumedBuffer.byId('action').onclick();
 resumedBuffer.tick(220);
 assert.equal(rb.save.cash,72);assert.equal(rb.paperLine.load.length,3);
 assert.equal([...rb.beltBuffers.values()][0].queue.length,1);
 assert(rb.paperLine.load.every(s=>s.auto));
 resumedBuffer.byId('action').onclick();resumedBuffer.tick(220);
 assert.equal(rb.save.cash,84);assert.equal(rb.paperLine.load.length,1);assert.equal(rb.beltBuffers.size,0);
 const paidBuffer=await boot(bufferStore);paidBuffer.tick(100);
 assert.equal(paidBuffer.runtime.save.cash,84);assert.equal(paidBuffer.runtime.paperLine.load.length,1);
 });
 await legacyPhase('roof automation',async()=>{
 // Trichter-Automatik is opt-in, shares the manual cooldown, and does
 // not consume reward pallets or exceed the existing 10,000 floor cap.
 const roofAutoStore=new Map([[saveKey,JSON.stringify({cash:100,yard:1,belt:1,bonusPallets:1,shift:{...snapshot,pile:emptyPile,items:[]}})]]);
 const hatch=await boot(roofAutoStore,()=>.5), hatchRuntime=hatch.runtime;
 hatchRuntime.pos.set(-7.35,0,.66);hatch.face(-9.25,1.53,.66);hatchRuntime.openShop();
 const roofOption=()=>hatch.byId('upgrades').children.find(button=>button.children[0].textContent.startsWith('Trichter-Automatik'));
 assert(roofOption().disabled);roofOption().onclick();assert.equal(hatchRuntime.save.chuteAuto,0);
 // Make the prerequisite an existing upgrade while exercising the real purchase.
 hatchRuntime.save.chuteUpgrade=1;hatchRuntime.buy();assert(!roofOption().disabled);roofOption().onclick();
 hatch.byId('close').onclick();assert.equal(hatchRuntime.save.cash,36);assert.equal(hatchRuntime.save.chuteAutoOn,0);
 hatch.tick(120);assert.equal(hatchRuntime.items.length+hatchRuntime.bulkPile.total,0);
 hatchRuntime.bulkPile.addMixed(260);
 function roofSwitch(run){
  run.runtime.pos.set(run.runtime.roofAutoTarget.x,0,run.runtime.intakeRow-1.95);run.face(run.runtime.roofAutoTarget.x,.66,run.runtime.intakeRow);run.byId('action').onclick();
 }
 roofSwitch(hatch);assert.equal(hatchRuntime.save.chuteAutoOn,1);
 hatch.tick(120);assert.equal(hatchRuntime.items.length+hatchRuntime.bulkPile.total,260);
 hatchRuntime.bulkPile.restore(emptyPile);
 hatch.tick(40);
 const falling=JSON.parse(roofAutoStore.get(saveKey));
 assert(falling.shift.chutePending>0);assert(falling.shift.chuteWait>=4);
 assert.equal(falling.bonusPallets,1);
 const hatchReload=await boot(roofAutoStore,()=>.5), hatchResumed=hatchReload.runtime;
 hatchReload.tick(150);assert.equal(hatchResumed.items.filter(s=>!s.gone).length+hatchResumed.bulkPile.total+hatchResumed.state().chutePending,500);
 assert.equal(hatchResumed.save.chuteAutoOn,1);assert.equal(hatchResumed.save.bonusPallets,1);
 assert(hatchResumed.intake.cooldownUntil>hatchResumed.state().now);
 hatchReload.tick(650);
 assert.equal(hatchResumed.state().chutePending,0);
 assert.equal(hatchResumed.items.filter(s=>!s.gone).length+hatchResumed.bulkPile.total,500);
 const beforeOff=hatchResumed.items.filter(s=>!s.gone).length+hatchResumed.bulkPile.total;
 roofSwitch(hatchReload);assert.equal(hatchResumed.save.chuteAutoOn,0);
 const hatchOff=await boot(roofAutoStore,()=>.5), hatchDisabled=hatchOff.runtime;
 hatchOff.tick(420);assert.equal(hatchDisabled.items.filter(s=>!s.gone).length+hatchDisabled.bulkPile.total,beforeOff);
 assert.equal(hatchDisabled.save.chuteAutoOn,0);assert.equal(hatchDisabled.save.cash,36);
 hatchDisabled.pos.set(hatchDisabled.intakeTarget.x,0,hatchDisabled.intakeRow-2.2);hatchOff.face(hatchDisabled.intakeTarget.x,.38,hatchDisabled.intakeRow);hatchOff.byId('action').onclick();
 assert.equal(hatchDisabled.save.bonusPallets,0);assert.equal(hatchDisabled.items.filter(s=>!s.gone).length+hatchDisabled.bulkPile.total,beforeOff+8);
 });
 await legacyPhase('machine panel and tablet',async()=>{
 // The same controls work on the physical hall screen and carried
 // tablet, but not from a stale menu callback after putting it down.
 const panelStore=new Map([[saveKey,JSON.stringify({cash:42,yard:1,belt:1,cartonAuto:1,chuteUpgrade:1,chuteAuto:1,collector:1,tablet:1,
  shift:{...snapshot,pile:emptyPile,items:[]}})]]);
 const panelRun=await boot(panelStore), panelGame=panelRun.runtime;
 hallPanel(panelRun);assert(!panelRun.byId('shopMachines').hidden);
 for(const machine of ['Roof','Carton','Collector']){
  assert(!panelRun.byId('machine'+machine).hidden);assert.equal(panelRun.byId('machine'+machine+'Switch').textContent,'Aus');
 }
 panelRun.byId('machineCartonSwitch').onclick();assert.equal(panelGame.save.cartonAutoOn,1);
 assert.equal(panelRun.byId('machineCartonSwitch').textContent,'Ein');
 assert.equal(panelRun.byId('machineCartonSwitch')['aria-pressed'],'true');
 const panelTime=panelGame.state().now;panelRun.tick(45);assert.equal(panelGame.state().now,panelTime);
 panelRun.byId('close').onclick();
 addCarton(panelGame,3);panelRun.tick(68);assert(panelGame.paperLine.running);assert.equal(panelGame.save.cash,42);
 hallPanel(panelRun);assert.match(panelRun.byId('machineCartonDetail').textContent,/laufende Ladung/);
 panelRun.byId('machineCartonSwitch').onclick();assert(panelGame.paperLine.running);assert.equal(panelGame.save.cartonAutoOn,0);
 panelRun.tick(50);assert.equal(panelGame.save.cash,42);
 panelRun.byId('close').onclick();panelRun.tick(145);assert.equal(panelGame.save.cash,54);assert(!panelGame.paperLine.running);
 cartonToggle(panelRun);assert.equal(panelGame.save.cartonAutoOn,1);
 hallPanel(panelRun);assert.equal(panelRun.byId('machineCartonSwitch').textContent,'Ein');
 panelRun.byId('close').onclick();
 // Remote overview cannot modify settings: use the hall panel instead.
 panelGame.selectToolSlot(panelGame.toolInventory.slots.indexOf('tablet')+1);
 panelGame.pos.set(16,0,8.15);panelRun.byId('action').onclick();
 assert(panelRun.byId('tabletOverview').open&&!panelRun.byId('shop').open);
 panelRun.byId('tabletOverviewClose').onclick();panelRun.byId('drop').onclick();
 hallPanel(panelRun);
 panelRun.byId('machineRoofSwitch').onclick();panelRun.byId('machineCollectorSwitch').onclick();
 assert.equal(panelGame.save.chuteAutoOn,1);assert.equal(panelGame.save.collectorOn,1);
 assert.equal(panelGame.save.cash,54);
 const staleRoofSwitch=panelRun.byId('machineRoofSwitch').onclick;
 panelRun.byId('close').onclick();staleRoofSwitch();assert.equal(panelGame.save.chuteAutoOn,1);
 panelGame.pos.set(16,0,8.15);panelGame.openShop();assert(!panelRun.byId('shop').open);
 const resumedPanel=await boot(panelStore);
 assert.equal(resumedPanel.runtime.save.cash,54);
 hallPanel(resumedPanel);
 for(const machine of ['Roof','Carton','Collector'])assert.equal(resumedPanel.byId('machine'+machine+'Switch').textContent,'Ein');
 const normalPanelSave=panelStore.get(saveKey);
 const sandboxPanel=await boot(panelStore,()=>.5,'?touch=1&playtest=1');
 hallPanel(sandboxPanel);assert.equal(sandboxPanel.byId('machineRoofSwitch').textContent,'Aus');
 sandboxPanel.byId('machineCollectorSwitch').onclick();
 assert.equal(sandboxPanel.runtime.save.collectorOn,1);assert.equal(panelStore.get(saveKey),normalPanelSave);
 });
 await legacyPhase('helper own line',async()=>{
 // Own line is an explicit target. A broken route never consumes or
 // abandons a part that the helper already picked up.
 const helperFeedStore=new Map([[saveKey,JSON.stringify({cash:26,yard:1,auto:1,belt:1,helper:1,bandbau:1,
  shift:{...snapshot,pile:emptyPile,belts:[[3,-5,3],[2,-5,3],[1,-5,3],[0,-5,2]],items:[
   ['loose',0,19.45,.34,6.41],['loose',5,19.67,.39,6.41]
  ]}})]]);
 const feedRun=await boot(helperFeedStore), feedGame=feedRun.runtime;
 supplyPanel(feedRun);assert(!feedRun.byId('helperFeed').hidden);
 feedRun.byId('helperFeed').onclick();assert.equal(feedGame.save.helperFeed,1);
 assert.match(feedRun.byId('helperFeedStatus').textContent,/Metall: bereit · Karton: kein passender Ausgang/);
 feedRun.byId('helperClose').onclick();task(feedRun,3);feedRun.tick(100);
 assert.equal(feedGame.helper.cargo?.kind,0);assert.equal(feedGame.save.helperDelivered,0);
 assert(feedGame.builtBelts.remove([0,-5,2]));
 for(let i=0;i<250&&feedGame.helper.state!=='blocked';i++)feedRun.tick(5);
 assert.equal(feedGame.helper.state,'blocked');assert.equal(feedGame.helper.cargo?.kind,0);
 feedRun.tick(155);assert.equal(feedGame.save.cash,26);assert.equal(feedGame.save.helperDelivered,0);
 const feedReload=await boot(helperFeedStore), feedResumed=feedReload.runtime;
 assert.equal(feedResumed.save.helperFeed,1);assert.equal(feedResumed.helper.cargo?.kind,0);
 assert.equal(feedResumed.items.filter(s=>s.kind===0&&!s.gone).length,1);
 assert(feedResumed.builtBelts.add([0,-5,2]));
 for(let i=0;i<80&&feedResumed.save.helperDelivered<1;i++)feedReload.tick(5);
 assert.equal(feedResumed.save.helperDelivered,1);assert(!feedResumed.helper.cargo);
 assert.equal(feedResumed.save.cash,26);assert.equal(feedResumed.sorter.queue.length,0);
 for(let i=0;i<180&&feedResumed.save.cash===26;i++)feedReload.tick(5);
 assert.equal(feedResumed.save.cash,31);assert.equal(feedResumed.save.earnedMetal,1);
 const feedPaid=await boot(helperFeedStore);feedPaid.tick(160);
 assert.equal(feedPaid.runtime.save.cash,31);assert.equal(feedPaid.runtime.save.helperDelivered,1);
 assert(feedPaid.runtime.items.some(s=>s.material==='paper'&&!s.gone&&s.mode==='loose'));
 supplyPanel(feedPaid);feedPaid.byId('helperFeed').onclick();
 assert.equal(feedPaid.runtime.save.helperFeed,0);
 assert.match(feedPaid.byId('helperFeedStatus').textContent,/festes Sortierband/);
 });
 await legacyPhase('guided metal belt',async()=>{
 // Build the optional four-piece route through the real controls.
 // A conflicting tile is never replaced, and switching off leaves the band.
 const guideKitStore=new Map([[saveKey,JSON.stringify({cash:100,yard:1,belt:1,auto:1,helper:1,helperFeed:1,bandbau:1,beltKits:3,size:2,
  shift:{...snapshot,pile:emptyPile,belts:[[3,-5,0]],items:[['loose',0,19.45,.34,6.41]]}})]]);
 const blueprintRun=await boot(guideKitStore,()=>.43), guideGame=blueprintRun.runtime;
 blueprintRun.byId('buildMode').onclick();blueprintRun.byId('beltPlan').onclick();blueprintRun.tick(12);
 assert(guideGame.planMarkers.every(marker=>marker.visible));
 assert.match(blueprintRun.byId('beltPlanStatus').textContent,/falsch belegt/);
 function aimAtPlanCell(x,z){
  guideGame.pos.set(1.6*x,0,1.6*z+2);blueprintRun.face(1.6*x,0,1.6*z);
 }
 aimAtPlanCell(3,-5);blueprintRun.byId('action').onclick();
 assert.equal(guideGame.builtBelts.at(4.8,-8)[2],0);assert.equal(guideGame.save.beltKits,3);
 blueprintRun.byId('drop').onclick();assert.equal(guideGame.save.beltKits,4);
 for(const [x,z] of [[3,-5],[2,-5],[1,-5],[0,-5]]){
  aimAtPlanCell(x,z);blueprintRun.byId('action').onclick();blueprintRun.tick(8);
 }
 assert.equal(guideGame.save.beltKits,0);
 assert.deepEqual(JSON.parse(JSON.stringify(guideGame.builtBelts.data)),[[3,-5,3],[2,-5,3],[1,-5,3],[0,-5,2]]);
 assert.match(blueprintRun.byId('beltPlanStatus').textContent,/Bauplan vollständig/);
 assert(guideGame.planMarkers.every(marker=>!marker.visible));
 blueprintRun.byId('beltPlan').onclick();assert.equal(blueprintRun.byId('beltPlan').textContent,'Plan: Gemischt');
 blueprintRun.byId('beltPlan').onclick();assert(blueprintRun.byId('beltPlanStatus').hidden);
 blueprintRun.byId('buildMode').onclick();assert(blueprintRun.byId('beltPlan').hidden);
 task(blueprintRun,1);
 for(let i=0;i<350&&guideGame.save.cash===100;i++)blueprintRun.tick(6);
 assert.equal(guideGame.save.cash,105);assert.equal(guideGame.save.helperDelivered,1);
 const guideReload=await boot(guideKitStore,()=>.43);guideReload.tick(50);
 assert.equal(guideReload.runtime.save.cash,105);assert.equal(guideReload.runtime.builtBelts.count,4);
 assert(guideReload.runtime.planMarkers.every(marker=>!marker.visible));
 });
 await legacyPhase('mixed blueprint',async()=>{
 // Expand the first route to a separate carton leg without replacing it
 // automatically. A real batch completes both material paths.
 const twoPlanStore=new Map([[saveKey,JSON.stringify({cash:30,yard:1,belt:1,auto:1,bandbau:1,beltKits:4,size:2,
  shift:{...snapshot,pile:emptyPile,belts:[[3,-5,3],[2,-5,3],[1,-5,3],[0,-5,2]],
  items:[['paper',5,-4.3,.75,-5.95],['paper',5,-4.3,.75,-5.95]]}})]]);
 const twoPlan=await boot(twoPlanStore,()=>.43), twoGame=twoPlan.runtime;
 assert.equal(twoGame.save.builtMetal,0);assert.equal(twoGame.save.builtPaper,0);
 twoPlan.byId('buildMode').onclick();twoPlan.byId('beltPlan').onclick();twoPlan.byId('beltPlan').onclick();twoPlan.tick(14);
 assert.match(twoPlan.byId('beltPlanStatus').textContent,/Metall \+ Karton 3[/]7.*Weiche/);
 const aimDuo=(x,z)=>{twoGame.pos.set(1.6*x,0,1.6*z+2);twoPlan.face(1.6*x,0,1.6*z);};
 aimDuo(0,-5);twoPlan.byId('action').onclick();assert.equal(twoGame.save.beltKits,4);
 assert.equal(twoGame.builtBelts.at(0,-8).length,3);
 twoPlan.byId('drop').onclick();assert.equal(twoGame.save.beltKits,5);
 for(const [x,z] of [[0,-5],[-1,-5],[-2,-5],[-2,-4]]){
  aimDuo(x,z);twoPlan.byId('action').onclick();twoPlan.tick(9);
 }
 assert.match(twoPlan.byId('beltPlanStatus').textContent,/Bauplan vollständig.*Metall \+ Karton/);
 assert.equal(twoGame.save.beltKits,0);assert.equal(twoGame.builtBelts.count,7);
 assert.deepEqual(JSON.parse(JSON.stringify(twoGame.builtBelts.at(0,-8))),[0,-5,2,1]);
 twoPlan.byId('buildMode').onclick();
 const twoMetal=twoGame.spawn(0,4.8,-8,.44);
 for(let i=0;i<180&&!twoMetal.gone;i++)twoPlan.tick(5);
 assert(twoMetal.gone&&twoMetal.forkRouted&&twoMetal.builtRouted);assert.equal(twoGame.save.cash,35);
 assert.equal(twoGame.save.builtMetal,1);assert.equal(twoGame.save.builtRevenue,5);
 const twoCard=twoGame.spawn(5,4.8,-8,.44);
 for(let i=0;i<250&&!twoGame.paperLine.load.includes(twoCard);i++)twoPlan.tick(5);
 assert(twoGame.paperLine.load.includes(twoCard)&&twoCard.forkRouted&&twoCard.builtRouted);assert.equal(twoGame.save.cash,35);
 assert.equal(twoGame.save.builtPaper,0);assert.equal(twoGame.save.builtRevenue,5);
  twoPlan.tick(145);const twoResume=await boot(twoPlanStore,()=>.43), twoResumed=twoResume.runtime;
 assert.equal(twoResumed.builtBelts.count,7);
 assert(twoResumed.paperLine.load.some(s=>s.forkRouted&&s.builtRouted));
 twoResumed.pos.set(-4.3,0,-3.75);twoResume.face(-4.3,.77,-5.95);twoResume.byId('action').onclick();twoResume.tick(175);
 assert.equal(twoResumed.save.cash,47);assert.equal(twoResumed.save.forkMetal,1);assert.equal(twoResumed.save.forkPaper,1);
 const ownCounts=await boot(twoPlanStore,()=>.43,'?touch=1');ownCounts.tick(175);
 assert.equal(ownCounts.runtime.save.cash,47);
 ownCounts.byId('reportPause').onclick();
 assert(!ownCounts.byId('reportBuilt').hidden);
 assert.match(ownCounts.byId('reportBuiltTotals').textContent,/^1 Metall · 1 Karton · .*9$/);
 assert.match(ownCounts.byId('reportAuto').textContent,/^2 Teile · .*9$/);
 assert.match(ownCounts.byId('reportManual').textContent,/^2 Teile · .*8$/);
 ownCounts.byId('reportBack').onclick();

 });
 await legacyPhase('press batching',async()=>{
 // A press with the existing upgrade starts in the original mode,
 // can collect more, and can always finish a partial load by the lever.
 const batchStore=new Map([[saveKey,JSON.stringify({cash:50,yard:1,tablet:1,auto:1,
  shift:{...snapshot,pile:emptyPile,items:[]}})]]);
 const batchRun=await boot(batchStore,()=>.43), batchGame=batchRun.runtime;
 batchGame.bulkPile.addMixed(40);
 const oneBatchPart=run=>{const game=run.runtime,s=game.spawn(0,2,-3,.5);assert(game.deposit(s));return s;};
 assert.equal(batchGame.save.pressBatch,0);
 oneBatchPart(batchRun);batchRun.tick(60);assert(!batchGame.state().cycle);
 assert.doesNotMatch(batchRun.byId('press').textContent,/Start in/);
 for(let i=0;i<200&&!batchGame.state().cycle;i++)batchRun.tick(1);assert(batchGame.state().cycle>0);batchRun.tick(5);
 assert.match(batchRun.byId('press').textContent,/läuft [0-9],[0-9] s/);
 batchRun.tick(115);assert.equal(batchGame.save.cash,55);
 assert.doesNotMatch(batchRun.byId('press').textContent,/läuft|Start in/);
 hallPanel(batchRun);assert.equal(batchRun.byId('machinePressSwitch').textContent,'Sofort');
 batchRun.byId('machinePressSwitch').onclick();
 assert.equal(batchGame.save.pressBatch,1);assert.equal(batchRun.byId('machinePressSwitch').textContent,'Sammeln');
 batchRun.byId('close').onclick();
 oneBatchPart(batchRun);batchRun.tick(72);assert(!batchGame.state().cycle);assert.equal(batchGame.save.cash,55);
 assert.doesNotMatch(batchRun.byId('press').textContent,/Start in/);
 oneBatchPart(batchRun);batchRun.tick(55);assert(!batchGame.state().cycle);
 oneBatchPart(batchRun);batchRun.tick(55);assert(batchGame.state().cycle>0);
 batchRun.tick(120);assert.equal(batchGame.save.cash,70);assert.equal(batchGame.state().load.length,0);
 oneBatchPart(batchRun);batchRun.tick(140);assert(!batchGame.state().cycle);
 for(let i=0;i<100&&!batchGame.state().cycle;i++)batchRun.tick(1);assert(batchGame.state().cycle>0);assert.equal(batchGame.save.cash,70);
 const waitReload=await boot(batchStore,()=>.43);
 assert.equal(waitReload.runtime.save.pressBatch,1);
 assert.equal(waitReload.runtime.state().load.length,1);assert.equal(waitReload.runtime.save.cash,70);
 waitReload.tick(145);assert.equal(waitReload.runtime.save.cash,75);
 oneBatchPart(waitReload);waitReload.tick(32);assert(!waitReload.runtime.state().cycle);
 waitReload.runtime.pos.set(0,0,-3.75);waitReload.face(0,.9,-6.2);waitReload.byId('action').onclick();
 assert(waitReload.runtime.state().cycle>0);assert.equal(waitReload.runtime.save.cash,75);
 waitReload.byId('action').onclick();waitReload.tick(135);assert.equal(waitReload.runtime.save.cash,80);
 const pressPaid=await boot(batchStore,()=>.43);pressPaid.tick(240);
 assert.equal(pressPaid.runtime.save.cash,80);assert.equal(pressPaid.runtime.state().load.length,0);
 hallPanel(pressPaid);
 pressPaid.byId('machinePressSwitch').onclick();assert.equal(pressPaid.runtime.save.pressBatch,0);
 const restoredDefault=await boot(batchStore);assert.equal(restoredDefault.runtime.save.pressBatch,0);
 });
 await legacyPhase('dual helper cargo',async()=>{
 // Two genuine pieces travel together; a missing carton leg does not hold
 // up metal and each owner survives reload without paying twice.
 const helperPairRoute=[[3,-5,3],[2,-5,3],[1,-5,3],[0,-5,2,1],[-1,-5,3],[-2,-5,2],[-2,-4,3]];
 const helperPairStore=new Map([[saveKey,JSON.stringify({cash:90,yard:1,belt:1,auto:1,bandbau:1,helper:1,helperFeed:1,helperDelivered:3,
  shift:{...snapshot,pile:emptyPile,belts:helperPairRoute,items:[
   ['loose',0,19.40,.30,6.41],['loose',5,19.75,.33,6.41],['loose',3,19.65,.65,7.15],
   ['paper',5,-4.3,.75,-5.95],['paper',5,-4.3,.75,-5.95]
  ]}})]]);
 const helperPairRun=await boot(helperPairStore,()=>.43,'?touch=1'), helperPairGame=helperPairRun.runtime;
 hallPanel(helperPairRun);
 const helperPairUpgrade=()=>helperPairRun.byId('upgrades').children.find(b=>b.children[0].textContent.startsWith('Hofhelfer: Doppelgriff'));
 assert(helperPairUpgrade().disabled);helperPairUpgrade().onclick();assert(!helperPairGame.save.helperRack);
 helperPairGame.save.helperDelivered=4;helperPairGame.buy();assert(!helperPairUpgrade().disabled);
 helperPairUpgrade().onclick();assert.equal(helperPairGame.save.cash,35);assert.equal(helperPairGame.save.helperRack,1);
 helperPairRun.byId('close').onclick();task(helperPairRun,3);helperPairRun.tick(145);
 assert.equal(helperPairGame.helper.load.length,2);assert.equal(helperPairGame.helper.load[0].kind,0);assert.equal(helperPairGame.helper.load[1].kind,5);
 assert(helperPairGame.helper.load[0].mesh.position.distanceTo(helperPairGame.helper.load[1].mesh.position)>.4);
 task(helperPairRun,0);
 assert.equal(JSON.parse(helperPairStore.get(saveKey)).shift.items.filter(([owner])=>owner==='helper').length,2);
 const helperPairResume=await boot(helperPairStore,()=>.43,''), helperPairResumed=helperPairResume.runtime;
 assert.equal(helperPairResumed.helper.load.length,2);assert.equal(helperPairResumed.save.helperRack,1);
 assert(helperPairResumed.builtBelts.remove([-2,-4,3]));
 task(helperPairResume,3);
 for(let i=0;i<450&&helperPairResumed.save.cash===35;i++)helperPairResume.tick(5);
 assert.equal(helperPairResumed.save.cash,40);
 assert.equal(helperPairResumed.save.helperDelivered,5);
 assert.equal(helperPairResumed.helper.load.length,1);assert.equal(helperPairResumed.helper.cargo.kind,5);
 task(helperPairResume,0);
 const helperPairAfter=await boot(helperPairStore,()=>.43), helperPairRest=helperPairAfter.runtime;
 assert.equal(helperPairRest.save.cash,40);assert.equal(helperPairRest.helper.load.length,1);assert.equal(helperPairRest.helper.cargo.kind,5);
 assert(helperPairRest.builtBelts.add([-2,-4,3]));
 task(helperPairAfter,3);
 for(let i=0;i<250&&!helperPairRest.paperLine.full;i++)helperPairAfter.tick(5);
 assert(helperPairRest.paperLine.full);assert.equal(helperPairRest.save.helperDelivered,6);assert(!helperPairRest.helper.cargo);
 assert(helperPairRest.items.some(s=>s.kind===3&&s.mode==='loose'&&!s.gone));
 helperPairAfter.tick(60);helperPairRest.pos.set(-4.3,0,-3.75);helperPairAfter.face(-4.3,.77,-5.95);helperPairAfter.byId('action').onclick();
 helperPairAfter.tick(175);assert.equal(helperPairRest.save.cash,52);
 const helperPairPaid=await boot(helperPairStore,()=>.43);helperPairPaid.tick(170);
 assert.equal(helperPairPaid.runtime.save.cash,52);assert.equal(helperPairPaid.runtime.save.helperDelivered,6);
 const helperPairTest=await boot(new Map(),()=>.43,'?touch=1&playtest=1');
 assert.equal(helperPairTest.runtime.save.helperRack,1);assert.equal(helperPairTest.runtime.save.helperTask,0);
 });
 await legacyPhase('sorter feedback',async()=>{
 // The actual blocked branches reach the in-world hint, machine menu and
 // shift report independently without changing what the sorter processes.
 const jamStore=new Map([[saveKey,JSON.stringify({cash:60,yard:1,belt:1,shift:{...snapshot,pile:emptyPile,items:[
  ['press',2,0,1,-6.2],['press',2,0,1,-6.2],
  ['paper',5,-4.3,.75,-5.95],['paper',5,-4.3,.75,-5.95],['paper',5,-4.3,.75,-5.95],
  ['sorter',0,4.56,1,-8.68],['sorter',5,4.56,1,-8.68]
 ]}})]]);
 const jam=await boot(jamStore,()=>.43,'?touch=1'), jamGame=jam.runtime;
 jam.tick(290);
 assert.equal(jamGame.sorter.waitingMetal,1);assert.equal(jamGame.sorter.waitingPaper,1);assert.equal(jamGame.save.cash,60);
 jamGame.pos.set(4.56,0,-6.6);jam.face(4.56,.88,-8.68);jam.tick(8);
 assert.match(jam.byId('hint').textContent,/Metall wartet:.*Zieh den Hebel.*Karton wartet:.*Starte das Band an der Box/);
 hallPanel(jam);assert(!jam.byId('machineSorter').hidden);
 assert.match(jam.byId('machineSorterDetail').textContent,/Metall wartet:.*Karton wartet:/);
 jam.byId('close').onclick();
 jamGame.pos.set(-4.3,0,-3.75);jam.face(-4.3,.77,-5.95);jam.byId('action').onclick();jam.tick(8);
 jam.byId('reportPause').onclick();
 assert.match(jam.byId('reportBottleneck').textContent,/Karton wartet: Das Kartonband läuft/);
 jam.byId('reportBack').onclick();jam.tick(150);
 assert.equal(jamGame.sorter.waitingPaper,0);assert.equal(jamGame.sorter.waitingMetal,1);assert.equal(jamGame.save.cash,72);
 assert.equal(jamGame.paperLine.load.length,1);
 jamGame.pos.set(0,0,-3.75);jam.face(0,.9,-6.2);jam.byId('action').onclick();jam.tick(9);
 jam.byId('reportPause').onclick();assert.match(jam.byId('reportBottleneck').textContent,/^Metall wartet: Die Presse läuft[.]$/);
 jam.byId('reportBack').onclick();jam.tick(150);
 assert.equal(jamGame.sorter.waitingMetal,0);assert(!jamGame.sorter.blocked);
 hallPanel(jam);assert.match(jam.byId('machineSorterDetail').textContent,/0[/]12 Volumen · Bereit/);
 });
 await legacyPhase('belt pause and resume',async()=>{
 // Own belts pause independently with both buffered and in-flight parts.
 const pausedBandStore=new Map([[saveKey,JSON.stringify({cash:30,yard:1,belt:1,bandbau:1,auto:1,helper:1,helperTask:1,helperFeed:1,tablet:1,
  shift:{...snapshot,pile:emptyPile.replace("|","00000000|"),helperProgress:4,belts:[[3,-5,3,2],[2,-5,3],[1,-5,3],[0,-5,2]],items:[
   ['buffer',0,4.8,.5,-8],['loose',1,2.95,.38,-8],['helper',0,18,1.12,6.4],['sorter',2,4.56,1,-8.68]
  ]}})]]);
 const stopBand=await boot(pausedBandStore,()=>.43,'?touch=1'), stopState=stopBand.runtime;
 hallPanel(stopBand);
 const stopButton=stopBand.byId('machineBuiltSwitch');
 assert.equal(stopButton.textContent,'Pausieren');stopButton.onclick();
 assert.equal(stopState.save.builtBeltsPaused,1);assert.equal(stopButton.textContent,'Fortsetzen');
 assert.equal(stopButton['aria-pressed'],'true');stopBand.byId('close').onclick();
 stopState.pos.set(3.2,0,-5.9);stopBand.face(3.2,0,-8);stopBand.tick(8);
 assert.match(stopBand.byId('hint').textContent,/Eigenes Förderband pausiert/);
 const stillOnBelt=stopState.items.find(s=>s.kind===1);
 const stoppedX=stillOnBelt.body.position.x;stopBand.tick(820);
 assert(Math.abs(stillOnBelt.body.position.x-stoppedX)<.06);
 assert.equal(stopState.save.cash,38);assert.equal(stopState.save.helperDelivered,0);assert.equal(stopState.save.builtRevenue,0);
 assert.equal(stopState.helper.state,'blocked');assert(stopState.helper.cargo);
 assert.equal([...stopState.beltBuffers.values()].flatMap(v=>v.queue).length,1);
 supplyPanel(stopBand);assert.match(stopBand.byId('helperFeedStatus').textContent,/eigene Förderbänder pausiert/);
 stopBand.byId('helperClose').onclick();
 const resumeBand=await boot(pausedBandStore,()=>.43,''), resumeBands=resumeBand.runtime;
 assert.equal(resumeBands.save.builtBeltsPaused,1);assert.equal(resumeBands.save.cash,38);
 assert.equal(resumeBands.helper.load.length,1);assert.equal([...resumeBands.beltBuffers.values()].flatMap(v=>v.queue).length,1);
 assert.equal(resumeBands.items.filter(s=>s.kind===1&&!s.gone).length,1);
 hallPanel(resumeBand);
 resumeBand.byId('machineBuiltSwitch').onclick();assert.equal(resumeBands.save.builtBeltsPaused,0);
 assert.equal(resumeBand.byId('machineBuiltSwitch').textContent,'Pausieren');resumeBand.byId('close').onclick();
 // Two pieces worth $5 each and one worth $6, in addition to the prior $38.
 const beltSales=5+6+5;
 for(let i=0;i<350&&resumeBands.save.builtMetal<3;i++)resumeBand.tick(5);
 assert.equal(resumeBands.save.cash,38+beltSales);assert.equal(resumeBands.save.helperDelivered,1);
 const settledBand=await boot(pausedBandStore,()=>.43);settledBand.tick(190);
 assert.equal(settledBand.runtime.save.cash,38+beltSales);assert.equal(settledBand.runtime.save.builtBeltsPaused,0);
 assert.equal(settledBand.runtime.save.builtMetal,3);assert.equal(settledBand.runtime.save.builtRevenue,beltSales);
 assert(!settledBand.runtime.helper.cargo);assert.equal(settledBand.runtime.beltBuffers.size,0);
 });
 await legacyPhase('pile geometry',async()=>{
 // Every base layer pose must clear the floor, including simplified far meshes.
 const surfaceRun=await boot(new Map(),()=>.46),surface=surfaceRun.runtime;
 const T88=surface.T,pile88=surface.bulkPile;
 const bounds88=new T88.Box3(),rotation88=new T88.Euler();
 const matrix88=new T88.Matrix4();
 for(let kind=0;kind<6;kind++){
  const loose=surface.spawn(kind,0,0);
  assert(loose.mesh.children[0].geometry===pile88.proxies[kind].geometry);
 }
 const beforeSupport=pile88.encoded;
 pile88.restore('0'+'|'.repeat(pile88.cols.length-1));
 const supportPart=pile88.pieces[0];
 const onTop=surface.spawn(0,supportPart.x,supportPart.z,0);
 onTop.body.aabbNeedsUpdate=true;surface.clearSurfaces(onTop);
 const initialY=onTop.body.position.y;
 onTop.body.sleep();assert(pile88.take(supportPart));surface.clearSurfaces(onTop);
 assert.equal(onTop.body.sleepState,0);surfaceRun.tick(35);
 assert(onTop.body.position.y<initialY-.08);
 assert(pile88.restore(beforeSupport));
 for(const pile of [pile88,new surface.BulkPile(new T88.Scene(),pile88.specs,true)]){
 assert(pile.restore(beforeSupport));
 for(const count of [pile.total,10000]){
  pile.addMixed(count-pile.total);
  pile.sync(new T88.Vector3(-20,2,6));
  for(const p of pile.pieces){
   const y=p.y,lower=p.support;
   pile.land(p);
   assert(y>=p.shape.down&&p.y===y&&lower===p.support);
   assert(lower?lower.above.has(p):y===p.shape.down);
  }
 }
 const base=pile.pieces.find(p=>p.above.size);
 const child=[...base.above][0],oldY=child.y;
 assert(pile.take(base)&&child.y<oldY);
 for(let i=0;i<80;i++)pile.sync(new T88.Vector3(),.02);
 assert.equal(child.drawY,child.y);
 for(let i=0;i<40;i++)assert(pile.take(pile.pieces[0]));
 const poses=pile.pieces.map(p=>p.y);
 assert(pile.restore(pile.encoded,pile.layout));
 assert.deepEqual(pile.pieces.map(p=>p.y),poses);
 }
 console.log('PASS: pile supports, falling, save and reload at capacity');
 assert.equal(pile88.settle(6,-20,6),false);
 for(let kind=0;kind<14;kind++){
  const s=surface.spawn(kind,0,0),b=s.body;
  for(let n=0;n<24;n++){
   b.quaternion.setFromEuler(n*.38,n*.83,n*.71);
   b.position.set(n%2?-33.30:0,-.08,n%2?0:(n%4?24.3:-24.3));
   b.previousPosition.set(-5,.8,0);b.aabbNeedsUpdate=true;
   surface.clearSurfaces(s);
   s.mesh.position.copy(b.position);s.mesh.quaternion.copy(b.quaternion);
   bounds88.setFromObject(s.mesh);
   assert(bounds88.min.y>=-1e-5,'floor '+kind);
   assert(bounds88.min.x>=-33.34001&&bounds88.min.z>=-24.34001&&bounds88.max.z<=24.34001,'wall '+kind);
  }
 }
 console.log('PASS: entire pile, 14 models in 24 tilted floor and wall poses each');
 });
 await legacyPhase('precise pickup and recovery',async()=>{
 // Exact near-vs-in-line pickup, true mouse drop, and pre-cycle recovery from both bins.
 const precisionStore=new Map([[saveKey,JSON.stringify({cash:45,yard:1,auto:1,shift:{...snapshot,pile:emptyPile.replace("|","00000000|"),items:[
  ['loose',5,3.00,.14,2.00],['loose',0,3.30,.20,2.62],['loose',0,5.12,.13,1.03]
 ]}})]]);
 const preciseRun=await boot(precisionStore,()=>.43,'');const precise=preciseRun.runtime;
 preciseRun.tick(42);
 const chosen=precise.items.find(s=>s.kind===5);
 const decoy=precise.items.find(s=>s.kind===0&&s.body.position.x<4);
 aimPiece(preciseRun,chosen);mouse(preciseRun,0);
 assert.equal(precise.state().held[0],chosen);assert.equal(decoy.mode,'loose');
 preciseRun.tick(5);mouse(preciseRun,0);
 assert.equal(chosen.mode,'loose');assert.equal(precise.state().held.length,0);
 assert(chosen.body.velocity.length()<2.0);
 preciseRun.tick(62);aimPiece(preciseRun,chosen);mouse(preciseRun,0);
 assert.equal(precise.state().held[0],chosen);
 precise.pos.set(0,0,-3.75);preciseRun.face(0,.9,-6.2);mouse(preciseRun,0);
 assert.equal(chosen.mode,'inbin');assert.equal(precise.state().load.length,1);
 preciseRun.tick(65);
 assert(!precise.state().cycle);assert.equal(precise.save.cash,45);
 mouse(preciseRun,2);assert.equal(chosen.mode,'hand');assert.equal(precise.state().load.length,0);assert.equal(precise.state().volume,0);
 preciseRun.tick(5);precise.pos.set(2,0,-2);preciseRun.face(2,.65,-3);mouse(preciseRun,2);
 preciseRun.tick(25);
 const wrongForCarton=precise.items.find(s=>s.kind===0&&s.body.position.x>4);
 aimPiece(preciseRun,wrongForCarton);mouse(preciseRun,0);assert.equal(precise.state().held[0],wrongForCarton);
 precise.pos.set(-4.3,0,-3.75);preciseRun.face(-4.3,.77,-5.95);mouse(preciseRun,0);preciseRun.tick(24);
 assert(precise.paperLine.load.includes(wrongForCarton));
 preciseRun.byId('rightHand').onclick();assert.equal(wrongForCarton.hand,1);
 assert.equal(precise.paperLine.load.length,0);assert.equal(precise.state().held[0],wrongForCarton);
 const preciseAgain=await boot(precisionStore,()=>.43,'?touch=1');preciseAgain.tick(180);
 assert.equal(preciseAgain.runtime.save.cash,45);assert.equal(preciseAgain.runtime.paperLine.load.length,0);
 assert.equal(preciseAgain.runtime.state().load.length,0);
 assert.equal(preciseAgain.runtime.items.filter(s=>!s.gone&&s.kind===0).length,2);
 // Both input paths must return the exact piece, before and after a reload.
 const processing=[
  ['press',0,.9,-6.2,5],['paper',-4.3,.77,-5.95,0],
  ['depotPress',31.8,1,9.75,5],['industryFiber',70.75,.82,3.54,6],
  ['industryPlastic',70.5,.82,11.32,5]
 ];
 for(const touch of [false,true]){
  const mode=touch?'?touch=1':'';
  for(const [owner,x,y,z,kind] of processing){
   const store=new Map([[saveKey,JSON.stringify({cash:49,industry:1,depot:1,depotPress:1,depotPressXL:1,utility:1,yard:1,
    shift:{...snapshot,items:[['loose',kind,2,.22,2]],pile:pileEncoded}})]]);
   const run=await boot(store,()=>.46,mode);
   run.tick(22);
   const obj=run.runtime.items[0];
   aimPiece(run,obj);if(touch)run.byId('leftHand').onclick();else mouse(run,0);
   assert.equal(run.runtime.state().held[0],obj,owner+' target');
   const aim=r=>{r.runtime.pos.set(x,0,z+(z>8?-2:2));r.face(x,y,z);};
   aim(run);if(touch)run.byId('leftHand').onclick();else mouse(run,0);
   const saved=JSON.parse(store.get(saveKey));
   assert.equal(saved.shift.items[0][0],owner);
   const resume=await boot(store,()=>.46,mode);
   aim(resume);resume.tick(10);
   if(touch){assert(!resume.byId('rightHand').hidden);resume.byId('rightHand').onclick();}
   else mouse(resume,2);
   assert.equal(resume.runtime.state().held[0]?.kind,kind,owner+' removal');assert.equal(resume.runtime.state().held[0].hand,1);
   assert.equal(resume.runtime.save.cash,49);
   assert.equal(JSON.parse(store.get(saveKey)).shift.items[0][0],'hand');
  }
 }
 });
 await legacyPhase('multi-hand processing and reload',async()=>{
 // A deposit must keep the other hand assigned, even over a save/load.
 for(const touch of [false,true]){
  const mode=touch?'?touch=1':'';
  const storage=new Map([[saveKey,JSON.stringify({shift:{...snapshot,pile:emptyPile,items:[
   ['hand',0,0,.6,-3,1],['hand',5,0,.6,-3,0],['paper',5,-4.3,.8,-5.95]
  ]}})]]);
  const use=(run,side)=>touch?run.byId(side?'rightHand':'leftHand').onclick():mouse(run,side*2);
  const hand=(run,side)=>run.runtime.state().held.find(s=>s.hand===side);
  const workshop=new Map([[saveKey,JSON.stringify({yard:1,belt:1,bandbau:1,shift:{...snapshot,pile:emptyPile,items:[
   ['hand',0,0,.6,-3,0],['hand',0,0,.6,-3,1]
  ]}})]]);
  const work=await boot(workshop,()=>.46,mode);
  work.runtime.pos.set(-6.65,0,-6.52);work.face(-6.65,.87,-8.12);
  const left=hand(work,0),kits=work.runtime.save.beltKits;
  use(work,1);
  assert.equal(work.runtime.save.benchPieces,1);
  assert.equal(hand(work,0),left);assert(!hand(work,1));
  use(work,0);
  assert.equal(work.runtime.save.beltKits,kits+1);
  assert(!hand(work,0));
  const first=await boot(storage,()=>.46,mode);
  const aimBox=run=>{run.runtime.pos.set(-4.3,0,-3.75);run.face(-4.3,.77,-5.95);};
  aimBox(first);
  assert.equal(hand(first,0).kind,5);assert.equal(hand(first,1).kind,0);
  use(first,0);first.tick(30);
  assert(!hand(first,0));assert.equal(hand(first,1).kind,0);
  assert.equal(first.runtime.paperLine.load.length,2);
  const second=await boot(storage,()=>.46,mode);aimBox(second);
  assert(!hand(second,0));assert.equal(hand(second,1).kind,0);
  use(second,0);assert.equal(hand(second,0).kind,5);assert.equal(hand(second,1).kind,0);
  assert.equal(second.runtime.paperLine.load.length,1);
  use(second,0);second.tick(28);second.byId('action').onclick();
  assert(second.runtime.paperLine.running);
  use(second,0);assert(!hand(second,0));assert.equal(hand(second,1).kind,0);
  const third=await boot(storage,()=>.46,mode);third.tick(135);
  assert.equal(third.runtime.save.cash,8);assert.equal(third.runtime.paperLine.load.length,0);
  const last=await boot(storage,()=>.46,mode);last.tick(12);
  assert.equal(last.runtime.save.cash,8);assert.equal(hand(last,1).kind,0);
 }
 });
 await legacyPhase('misload deductions',async()=>{
 // Loading errors only affect the settlement. Never count a wrong item.
 const fees=new Map([[saveKey,JSON.stringify({cash:50,industry:1,depot:1,depotPress:1,depotPressXL:1,utility:1,yard:1,
  shift:{...snapshot,items:[['industryFiber',6,70,.8,3],['industryFiber',5,70,.8,3],['industryFiber',7,70,.8,3],
  ['industryPlastic',5,70,.8,11],['industryPlastic',6,70,.8,11],['industryPlastic',6,70,.8,11],
  ['depotPress',5,31,.8,9]],pile:pileEncoded}})]]);
 const feeRun=await boot(fees);
 fiberAt(feeRun);feeRun.byId('action').onclick();feeRun.byId('retrieve').onclick();
 assert.equal(feeRun.runtime.fiberLine.queue.length,3);assert(feeRun.runtime.fiberLine.running);
 plasticAt(feeRun);feeRun.byId('action').onclick();feeRun.tick(460);
 assert.equal(feeRun.runtime.save.cash,50+7+12-6);
 assert.equal(feeRun.runtime.save.sold,4);assert.equal(feeRun.runtime.save.plasticProcessed,2);
 const paidOnce=await boot(fees);paidOnce.tick(15);assert.equal(paidOnce.runtime.save.cash,63);
 });
 await legacyPhase('walking and magnet clearance',async()=>{
 // A miss must not grab a nearby item. An off-centre hit must remain off-centre.
 const grabRun=await boot(new Map(),()=>.43,'?playtest=1'),machine=grabRun.runtime.crane;
 const walk=grabRun.runtime;
 walk.save.collectorOn=0;walk.save.helperTask=0;
 // Approach the real conveyor intake, not the removed decorative scanner.
 // New playtest profiles use the expanded production layout; aim at the
 // actual active fiber machine, not its removed historical coordinates.
 const fiber=walk.cSite.fiber;
 for(const [x,z,front] of [[4.56,-7.1,-8.04],[-4.3,-3.8,-5.1],[0,-3.75,-4.85],[8.15,6.35,5.30],[19.43,8.7,6.86],[fiber.x,fiber.z+2.06,fiber.z+1.06]]){
  walk.pos.set(x,0,z);walk.aim(0,0);applyDrive(grabRun,'KeyW',42);
  assert(walk.pos.z>front-.05&&walk.pos.z<front+.25,'blocked at '+[x,z,walk.pos.z]);
 }
 // A pre-migration save can still choose the legacy position; retain that
 // identical collision guarantee on the supported older layout too.
 const oldIndustry=await boot(new Map([['recyclinghalle-playtest-01',JSON.stringify({productionLayout:{depot:false,bulk:false,industry:false},rampLayout:Array(9).fill(false)})]]),()=>.43,'?playtest=1');
 const oldWalk=oldIndustry.runtime,oldFiber=oldWalk.cSite.fiber;
 assert.equal(oldFiber.x,70.75);oldWalk.save.collectorOn=0;oldWalk.save.helperTask=0;
 oldWalk.pos.set(oldFiber.x,0,oldFiber.z+2.06);oldWalk.aim(0,0);applyDrive(oldIndustry,'KeyW',42);
 assert(oldWalk.pos.z>oldFiber.z+1.01&&oldWalk.pos.z<oldFiber.z+1.31,'legacy fiber clearance '+oldWalk.pos.z);
 walk.pos.set(5.42,0,-10.68);walk.save.collectorOn=1;grabRun.tick(12);
 assert(walk.collector.point.distanceTo(walk.pos)>=1);
 const fromDock=walk.collector.point.clone();
 walk.pos.set(8.9,0,-5);
 for(let t=0;t<180&&walk.collector.point.distanceTo(fromDock)<=1;t++)grabRun.tick(1);
 assert(walk.collector.point.distanceTo(fromDock)>1);
 walk.save.collectorOn=0;
 enterRig(grabRun,machine);
 assert(machine.working);
 const ferrous=grabRun.runtime.items.filter(s=>s.kind===3||s.kind===4);
 ferrous.forEach((s,i)=>positionMaterial(s,58+i*.9,4));
 const edge=ferrous[0];positionMaterial(edge,machine.x+.68,machine.z);
 edge.body.quaternion.set(0,0,0,1);
 grabRun.byId('drop').onclick();grabRun.tick(46);assert.equal(machine.load,null);
 positionMaterial(edge,machine.x+.18,machine.z);
 grabRun.tick(3);assert.equal(machine.load,edge);
 const gap=edge.mesh.position.x-machine.x;
 assert(gap>.1&&gap<.25);
 applyDrive(grabRun,'KeyW',48);grabRun.tick(22);
 assert(Math.abs(edge.mesh.position.x-machine.x-gap)<.001);
 const dropX=edge.mesh.position.x;grabRun.byId('drop').onclick();
 assert(Math.abs(edge.body.position.x-dropX)<.001);
 });
 await legacyPhase('multi-task reload and quota',async()=>{
 // Reload in the same frame with three independent tasks in progress.
 const tasks95=new Map([[saveKey,JSON.stringify({cash:40,magnet:1,shift:{...snapshot,items:snapshot.items.slice(0,4)}})]]);
 const a95=await boot(tasks95,()=>.2,''), aGame=a95.runtime;
 aGame.beginPress(true);assert(aGame.launchPaper());
 aGame.pets.timer=0;a95.tick(2);aGame.pets.pickup();a95.tick(75);
 const before95=aGame.pets.remaining,owner95=aGame.pets.owner.position.clone(),distance95=aGame.pets.distance,kind95=aGame.pets.kind;
 // Pet payout is intentionally distance-based now. Calculate the exact
 // expected reward from the immutable spawn-to-owner distance before saving.
 const reward95=(kind95==='Katze'?15:18)+Math.min(45,Math.floor(Math.max(0,distance95-8)*.45));
 assert.equal(aGame.pets.reward,reward95);const priorRescues95=aGame.save.petsHelped;
 const height95=aGame.piston.position.y;
 aGame.persist();
 const b95=await boot(tasks95,()=>.2,''), bGame=b95.runtime;
 console.log('Reload: press, belt, pet',bGame.state().cycle,bGame.paperLine.elapsed,bGame.pets.carrying);
 assert(bGame.state().cycle>0);assert(Math.abs(bGame.piston.position.y-height95)<.001);
 assert(bGame.paperLine.elapsed>1.2);assert.equal(bGame.save.cash,40);
 assert(bGame.pets.carrying&&bGame.pets.owner.visible);
 assert.equal(bGame.pets.remaining,before95);assert(bGame.pets.owner.position.equals(owner95));assert.equal(bGame.pets.distance,distance95);assert.equal(bGame.pets.kind,kind95);assert.equal(bGame.pets.reward,reward95);
 bGame.setTool();assert(!bGame.state().tool);
 b95.tick(52);assert.equal(bGame.save.cash,57);
 const dest95=bGame.pets.target.clone();
 bGame.pos.set(dest95.x,0,dest95.z+1.3);b95.face(dest95.x,dest95.y,dest95.z);
 b95.byId('action').onclick();assert.equal(bGame.save.cash,57+reward95);assert.equal(bGame.save.petsHelped,priorRescues95+1);
 const c95=await boot(tasks95,()=>.2,'');c95.tick(150);
 assert.equal(c95.runtime.save.cash,57+reward95);assert.equal(c95.runtime.save.petsHelped,priorRescues95+1);assert(!c95.runtime.pets.active);
 console.log('PASS: resume press, paper line and pet return, no duplicate rewards');
 const storeWrite=tasks95.set;
 tasks95.set=()=>{throw new Error('quota exceeded')};
 c95.runtime.persist();assert.equal(c95.byId('saveError').hidden,false);
 tasks95.set=storeWrite;c95.runtime.persist();assert.equal(c95.byId('saveError').hidden,true);
 });
 console.log('PASS: five robots, distinct claims, collision avoidance, fleet cargo reload, touch and WASD, hand carry, manual press, payout and save, upgrades, magnet stillness, automatic press, rat theft and live trap, held sprint and toggle, manual partial-load paper belt, paper sorting, delivery cooldown, pause and saved settings, mixed-material cart and sorter, proximity pet rescue, yard gate, freeze and timed unlock notice, contract payout, batched rewards, receipt details, physical bonus and utility transport, full reload with no replayed payout, two fleet trips and one contract bonus after reload, depot cutscene and drive/loading across the new gate, depot press cargo routing and exactly one payout across reload, two steel trips and outlet-only progress, moving pet owner and unmarked return, physical tablet carry/drop and reload, visible 30-volume bed and full XL press across reload, depot drive wayfinding, optional XL order and full single-trip payout, enlarged hall and roof scatter after reload, optional starter checklist, 64 mixed pieces and expanded roof with stock cap, walkable 4,000-piece pile, capped 500-piece deliveries, crane ignores nonmagnetic stock and releases steel, crane-fed car press and single reload-safe payout, separate paper/plastic batches and mixed replenishment, industrial double-stream contract and three-model wreck contract with reload, two-claw sofa transport over a real drive and no repeat payout, all-unlocked independent playtest mode and full-price collector output across reload, crafted conveyor with working turn, durable layout and machine handoff, manual mis-sort flash and one-time fee, six-bin sorter mini-game, combo cap and no duplicate reward, varied furniture and distinct-type contract, pickup purchase, parking swap, speed, freight and reload, pickup courier route and one-time bonus, moving and parked states at freight bays, open loop attached and blocked conveyor feedback, assigned yard helper across gate pause full belt and reload plus mixed delivery and persistent handoff count, opt-in automatic supply and reload-safe limits, opt-in carton starter and single reload-safe payout, separate sorting branches with full carton box, shift report with separate cash and item counts after reload, combined contract with real steel and crane routes and one reload-safe bonus, buildable four-part buffer with reload, safe reclaim and automatic feeding, custom sort-line badge rewards verified branch sales once despite reload, opt-in 500-piece roof automation and reload-safe shared cooldown, hall and tablet automation control with shared physical switches and isolated playtest, helper with custom line, rerouting, blocked cargo reload and no duplicate payment, optional guided metal belt and mixed blueprint with distinct real product paths, selectable automatic press batching with time limit and manual override, two helper parts per trip with partial blocked handoff and reload, independent sorter status hints and recovery, independently pausing own belts with retained cargo and reload, own-belt sales distinct from other sales and counted once, production badge uses both systems and pays once across reload, crosshair matching, mouse drop and reload-safe removal before processing, 52 sound assets');
})().catch(e=>{console.error(e);process.exitCode=1});
