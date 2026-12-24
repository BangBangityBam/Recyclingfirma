const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
process.argv[2]='--press-upgrade-live';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {terminalView,pressVisualHeight,capacity,');
const marker=" if(process.argv[2]==='--walking-contact'){";
const branch=String.raw`
 if(process.argv[2]==='--press-upgrade-live'){
  releaseAudio();releaseLateSound();const store=new Map([['recyclinghalle-01',JSON.stringify({cash:1000})]]),r=await boot(store,()=>.43,'',true),g=r.runtime,T=g.T;
  const bounds=()=>{g.scene.updateMatrixWorld(true);return new T.Box3().setFromObject(g.press,true);};
  const envelope=()=>{
   const h=g.pressVisualHeight(),b=bounds();
   assert(b.max.y>=h-.05&&b.max.y<=h+.015,'visible crown fits physical height');
   const body=g.obstacles.elevatedBodies().find(({body})=>Math.abs(body.position.x)<.001&&Math.abs(body.position.z+6.2)<.001&&Math.abs(body.position.y+body.shapes[0].halfExtents.y-h)<.001);
   assert(body,'actual collision envelope tracks current upgrade');
   return b.getSize(new T.Vector3());
  };
  const purchase=(key,expectedCap,mode)=>{
   const before=g.save.cash,old=g.save[key],oldHeight=g.pressVisualHeight(),oldCap=g.capacity(),offer=g.offerings.find(o=>o.key===key),price=offer.cost[old],activeCycle=g.state().cycle,oldLoad=[...g.state().load],oldVolume=g.state().volume;
   assert(g.aimFirstTerminal());g.openShop();r.tick(26);assert.equal(g.terminalView.phase,'focused');
   const button=r.byId('upgrades').children[g.offerings.indexOf(offer)];assert(!button.hidden&&!button.disabled,key);
   button.onclick();assert.equal(g.save[key],old+1);assert.equal(g.save.cash,before-price);assert.equal(g.capacity(),expectedCap);
   assert(g.pressVisualHeight()>oldHeight&&g.terminalView.phase.startsWith('cut'));
   assert.equal(g.state().load.length,oldLoad.length);assert(oldLoad.every((s,i)=>g.state().load[i]===s),'original physical items preserved');assert.equal(g.state().volume,oldVolume);assert.equal(g.state().cycle,activeCycle,'existing cycle is never restarted or accelerated mid-stroke');
   if(mode==='empty'){assert(g.press.scale.y<1,'idle machine grows during cutaway');}
   else assert.equal(g.press.scale.y,1,'no animation can distort live material');
   button.onclick();assert.equal(g.save.cash,before-price,'stale purchase cannot charge again');
   if(mode==='empty'){r.tick(145);assert.equal(g.terminalView.phase,'focused');}
   r.byId('shop').fire('cancel');r.tick(27);assert.equal(g.terminalView.phase,'idle');
   assert(g.press.scale.distanceTo(new T.Vector3(1,1,1))<1e-8);
   const dimensions=envelope();assert(dimensions.y>=oldHeight-.05);
   assert.equal(g.capacity(),expectedCap);if(key==='size')assert(expectedCap>oldCap);
  };
  // One actual starter-metal item in the chamber during both size and speed
  // purchases, then a reload mid-processing. No extra sold entry or payout.
  const s=g.spawn(0,0,-4,.6);assert(g.deposit(s,false));r.tick(25);assert.equal(g.state().load.length,1);
  purchase('size',8,'loaded');assert(!s.gone&&g.state().load.includes(s));g.beginPress(true);assert(g.state().cycle>0);
  purchase('speed',8,'active');
  // Finishing the close animation may advance the original press, but not
  // enough to finish the original 1.72s cycle.
  assert(!s.gone&&g.state().cycle>0);
  purchase('size',15,'active');g.persist();
  const oldSold=g.save.sold,oldCash=g.save.cash,price=s.value;
  const reload=await boot(store,()=>.43,'',true),h=reload.runtime;assert.equal(h.capacity(),15);assert.equal(h.save.speed,1);assert.equal(h.save.size,2);
  assert.equal(h.state().load.length,1);h.beginPress(true);reload.tick(180);
  assert.equal(h.save.sold,oldSold+1);assert.equal(h.save.cash,oldCash+price);assert.equal(h.state().load.length,0);
  h.persist();const final=await boot(store,()=>.43,'',true);final.tick(120);assert.equal(final.runtime.save.cash,oldCash+price);assert.equal(final.runtime.save.sold,oldSold+1);
  // Finish the original runtime's active work and purchase the last tiers
  // with an idle chamber, checking growth, exact physics and final capacity.
  r.tick(180);assert(s.gone);assert.equal(g.state().load.length,0);
  purchase('speed',15,'empty');purchase('auto',15,'empty');assert.equal(g.save.speed,2);assert.equal(g.save.auto,1);
  assert(g.press.getObjectByName('Ausbau · Automation'));g.persist();
  const lattice=new Map();
  for(let size=0;size<=2;size++)for(let speed=0;speed<=2;speed++)for(let auto=0;auto<=1;auto++){
   Object.assign(g.save,{size,speed,auto});g.showHopper();g.fitObstacles();
   assert.equal(g.capacity(),[4,8,15][size]);const d=envelope();
   lattice.set([size,speed,auto].join(','),d);
   if(size){const old=lattice.get([size-1,speed,auto].join(','));assert(d.x>old.x+.25&&d.y>old.y+.25&&d.z>old.z+.10,'capacity growth in three real dimensions');}
   if(speed)assert(d.y>lattice.get([size,speed-1,auto].join(',')).y+.10,'speed module increases physical crown');
   if(auto){assert(d.y>lattice.get([size,speed,0].join(',')).y+.25,'automation module increases physical crown');assert(g.press.getObjectByName('Ausbau · Automation'));}
  }
  assert.equal(lattice.size,18);
  console.log('PASS all five actual starter press purchases (4 -> 8 -> 15 volume), loaded size change, active speed/size change, exact live-item/cycle identity, single sale after reload, full idle growth and 18 real geometry/collision combinations');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
