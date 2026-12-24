const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');process.argv[2]='--machine-upgrade-cutscene';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {terminalView,localUpgrade:()=>localStation,depotPressTower,depotPressXLHeight,showMachineUpgrade,chuteExtension,roofAutoSwitch,cartonSwitch,terminalPathClear,');
const marker=" if(process.argv[2]==='--walking-contact'){";
const branch=String.raw`
 if(process.argv[2]==='--machine-upgrade-cutscene'){
  releaseAudio();releaseLateSound();const store=new Map([['recyclinghalle-01',JSON.stringify({cash:1400,yard:1,utility:1,depot:1,depotPress:1,auto:1,earnedMetal:8,earnedPaper:12})]]),r=await boot(store,()=>.43,'',true),g=r.runtime,T=g.T;
  const t=g.terminals.find(t=>t.name==='Lagerpresse');assert(t&&g.save.depotPress&&!g.save.depotPressXL);
  const aim=t=>{
   const direction=new T.Vector3(0,0,1).applyQuaternion(t.face.getWorldQuaternion(new T.Quaternion()));g.pos.copy(t.center).addScaledVector(direction,1.55);g.pos.y=0;g.camera.position.copy(g.pos).add(new T.Vector3(0,1.66,0));g.camera.lookAt(t.center);g.camera.updateMatrixWorld();assert.equal(g.aimTerminal()?.name,t.name);
  };
  const ball=o=>new T.Box3().setFromObject(o,true);
  const begin=()=>{aim(t);g.openShop();r.tick(26);assert.equal(g.terminalView.phase,'focused');};
  begin();
  const opts=g.stationOptions(t),tabs=r.byId('shopCategories').children;
  for(const tab of tabs){tab.onclick();const visible=r.byId('upgrades').children;assert(visible.every((b,i)=>b.hidden||Object.hasOwn(opts,g.offerings[i].key)),'category selection cannot reveal other-machine purchases');}
  tabs[0].onclick();assert.equal(r.byId('upgrades').children.filter(b=>!b.hidden).length,Object.keys(opts).length,'All restores only relevant local upgrades');
  const oldCash=g.save.cash,originalPos=g.pos.clone(),key='depotPressXL',index=g.offerings.findIndex(o=>o.key===key),buy=r.byId('upgrades').children[index];
  assert(!buy.hidden&&!buy.disabled);buy.onclick();assert.equal(g.save.cash,oldCash-68);assert.equal(g.depotPress.capacity,30);assert(g.terminalView.phase.startsWith('cut'));assert(g.depotPressTower.scale.y<.1);
  r.tick(45);assert(g.pos.distanceTo(originalPos)<.001);r.tick(100);assert.equal(g.terminalView.phase,'focused');assert.equal(g.depotPressTower.scale.y,1);
  const b=ball(g.depotPressTower);assert(Math.abs(b.min.y-2.81)<.001&&Math.abs(b.max.y-g.depotPressXLHeight)<.001&&b.max.y-b.min.y>1);assert(g.obstacles.supportHeight(g.depotMachine.x,g.depotMachine.z,4)>=b.max.y-.002);
  r.byId('close').onclick();r.tick(25);assert.equal(g.terminalView.phase,'idle');g.persist();
  const after=await boot(store,()=>.43,'',true);assert.equal(after.runtime.depotPress.capacity,30);assert.equal(after.runtime.depotPressTower.scale.y,1);assert.equal(after.runtime.save.cash,oldCash-68);
  // All subsequent variants use the real terminal purchase handler, not
  // synthetic direct scene calls. Escape during the cinematic restores
  // the exact final geometry and the already-purchased entitlement.
  let protectedReturns=0;
  const purchase=(name,key,check)=>{
   const station=g.terminals.find(v=>v.name===name);assert(station);aim(station);g.openShop();r.tick(26);assert.equal(g.terminalView.phase,'focused');
   const position=g.pos.clone(),terminalCamera=g.terminalView.camera.position.clone(),offering=g.offerings.find(o=>o.key===key),before=g.save.cash,tier=g.save[key],price=offering.cost[tier],button=r.byId('upgrades').children[g.offerings.indexOf(offering)];
   assert(!button.hidden&&!button.disabled,name+' '+key+' enabled');button.onclick();
   assert.equal(g.save.cash,before-price);assert.equal(g.save[key],tier+1);assert(g.terminalView.phase.startsWith('cut'),key+' has real cutaway');
   button.onclick();assert.equal(g.save.cash,before-price,'old control cannot charge twice');check(false);
   r.tick(12);const cutCamera=g.terminalView.camera.position.clone(),needsCut=cutCamera.distanceTo(terminalCamera)>28||!g.terminalPathClear(cutCamera,terminalCamera);r.byId('shop').fire('cancel');assert(!g.paused());
   if(needsCut){assert(g.terminalView.camera.position.distanceTo(terminalCamera)<.001,'interrupted obstructed/remote shot returns to terminal before player zoom');protectedReturns++;}
   r.tick(27);assert.equal(g.terminalView.phase,'idle');assert(g.pos.distanceTo(position)<.01);check(true);
  };
  purchase('Lagerpresse','utilityBed',end=>{assert(g.utility.expandedBed.visible);assert(end?g.utility.expandedBed.scale.x===1:g.utility.expandedBed.scale.x<1);});
  purchase('Dachtrichter','chuteUpgrade',end=>{assert(g.chuteExtension.visible);assert(end?g.chuteExtension.scale.y===1:g.chuteExtension.scale.y<1);});
  purchase('Sortierband','belt',()=>assert(g.sorter.root.visible));
  purchase('Dachtrichter','chuteAuto',()=>assert(g.roofAutoSwitch.visible));
  purchase('Kartonband','cartonAuto',()=>assert(g.cartonSwitch.visible));
  purchase('Sammler','collector',()=>assert(g.robots[0].root.visible));
  for(const [key,part] of [['collectorRack','rack'],['collectorHeavy','heavy'],['collectorDrive','drive'],['collectorReach','reach']])
   purchase('Sammler',key,end=>{const module=g.robots[0].cart.getObjectByName('Sammler · Upgrade '+part);assert(module.visible);assert(end?module.scale.x===1:module.scale.x<1);});
  assert(protectedReturns>0,'at least one actual paid cut is remote or obstructed');
  console.log('PASS '+protectedReturns+' protected camera returns; context-safe category tabs; actual 11 purchases: XL tower/genuine expanded load bed, roof/automation/sorting machinery, robot rack/drive/heavy/reach, single debit, Escape restores geometry and player, reload');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
