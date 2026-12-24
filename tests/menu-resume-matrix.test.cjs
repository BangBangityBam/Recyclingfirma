const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');process.argv[2]='--menu-resume-matrix';
source=source.replace("process.argv[2]==='--v100-tools'?{createElementNS","(process.argv[2]==='--v100-tools'||process.argv[2]==='--menu-resume-matrix')?{createElementNS");
source=source.replace('globalThis.inspect = {','globalThis.inspect = {bulkOrderAimed,claimAchievement,');
const marker=" if(process.argv[2]==='--walking-contact'){";
const branch=String.raw`
 if(process.argv[2]==='--menu-resume-matrix'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime;
  r.flushLock();let closes=0;
  const click=id=>r.byId(id).onclick(),cancel=id=>r.byId(id).fire('cancel');
  const resume=(id,close)=>{
   assert(r.byId(id).open&&g.paused(),id+' open');assert.equal(r.document.pointerLockElement,null,id+' releases capture');
   r.flushLock();const old=r.lockCalls.length;close();assert(!r.byId(id).open&&!g.paused(),id+' closed');
   assert.equal(r.lockCalls.length,old+1,id+' reacquires synchronously');assert.equal(r.lockCalls.at(-1).length,0);
   assert.equal(r.byId('view').style.cursor,'none');r.flushLock();
   const yaw=g.cameraYaw();r.mouse(7);assert.notEqual(g.cameraYaw(),yaw,id+' mouse movement without click');closes++;
  };
  const aim=(x,y,z,px,pz)=>{g.pos.set(px,0,pz);r.face(x,y,z);};
  // Inventory, including keyboard toggle, nested menu shortcut and native Escape.
  r.key('KeyI');resume('inventoryDialog',()=>r.key('KeyI'));
  r.key('KeyQ');click('quickInventory');resume('inventoryDialog',()=>cancel('inventoryDialog'));
  // Tablet is a real selected, owned, physical viewmodel.
  g.selectToolSlot(g.toolInventory.slots.indexOf('tablet')+1);assert(g.tabletEquipped());r.key('KeyU');
  assert(r.byId('tabletMachineList').children.length>5);resume('tabletOverview',()=>click('tabletOverviewClose'));
  assert(g.tabletEquipped());r.key('KeyU');resume('tabletOverview',()=>cancel('tabletOverview'));g.selectToolSlot(g.toolInventory.slots.indexOf('tablet')+1);assert(!g.tabletEquipped());
  r.key('KeyC');resume('craftDialog',()=>r.key('KeyC'));
  r.key('KeyQ');click('quickCraft');resume('craftDialog',()=>click('craftBack'));
  click('planButton');resume('yardPlan',()=>cancel('yardPlan'));
  // VM fixture cannot parse Works innerHTML; its actual browser open is covered by responsive-ui.py.
  r.byId('works').showModal();r.document.exitPointerLock();resume('works',()=>click('workClose'));
  g.showJobBoard();resume('jobMenu',()=>click('jobBack'));
  aim(12.52,.92,9.80,12.52,8.11);click('action');resume('helperMenu',()=>click('helperClose'));
  // Playtest starts with pre-seeded bulky stock; remove fixture stock so the real order menu becomes available.
  for(const s of g.items)if(s.kind>=11&&s.kind<=13&&!s.gone){s.gone=true;s.mesh.visible=false;g.phys.removeBody(s.body);}
  {const p=g.bulkOrder;aim(p.x,p.y,p.z,p.x,p.z-1.57);assert(g.bulkOrderAimed());click('action');}resume('bulkMenu',()=>cancel('bulkMenu'));
  // The reward receipt is layered over the real achievements menu, so
  // closing the receipt must not prematurely restore controls.
  g.save.earnedMetal=Math.max(1,g.save.earnedMetal);r.key('KeyH');assert(r.byId('achievements').open);r.flushLock();const rewardLock=r.lockCalls.length;
  g.claimAchievement(0);assert(r.byId('rewardReceipt').open);click('rewardReceiptClose');
  assert(r.byId('achievements').open&&g.paused());assert.equal(r.lockCalls.length,rewardLock);resume('achievements',()=>click('achievementBack'));
  // Minigame is a real separate view rather than an HTML dialog.
  {const p=g.miniPanel;aim(p.x,p.y,p.z,p.x,p.z+1.75);click('action');assert(g.mini.open&&g.paused());assert.equal(r.document.pointerLockElement,null);r.flushLock();const old=r.lockCalls.length;
   click('miniExit');assert(!g.mini.open&&!g.paused());assert.equal(r.lockCalls.length,old+1);assert.equal(r.byId('view').style.cursor,'none');r.flushLock();const yaw=g.cameraYaw();r.mouse(7);assert.notEqual(g.cameraYaw(),yaw);closes++;}
  // Nested pause screens must leave cursor visible and input paused until
  // the outer pause closes. Their own return must not recapture the mouse.
  click('pauseButton');r.flushLock();const n=r.lockCalls.length;
  for(const [open,id,close] of [['firstShiftPause','firstShift','firstShiftBack'],['reportPause','shiftReport','reportBack']]){
   click(open);assert(r.byId(id).open);click(close);assert(!r.byId(id).open&&r.byId('pause').open&&g.paused());assert.equal(r.lockCalls.length,n);assert.equal(r.byId('view').style.cursor,'');
  }
  resume('pause',()=>click('resume'));
  // Browser may deny capture, still hide cursor and respond to movement.
  r.key('KeyI');r.flushLock();r.byId('view').requestPointerLock=()=>Promise.reject(new Error('denied'));cancel('inventoryDialog');assert(!g.paused()&&!r.document.pointerLockElement&&r.byId('view').style.cursor==='none');
  const y=g.cameraYaw();for(const x of [400,450])r.byId('view').onpointermove({pointerType:'mouse',pointerId:1,clientX:x,clientY:300});assert.notEqual(g.cameraYaw(),y);
  const touch=await boot(new Map(),()=>.43,'?playtest=1&touch=1',true),t=touch.runtime;
  touch.byId('quickMenuButton').onclick();touch.byId('quickInventory').onclick();assert(touch.byId('inventoryDialog').open);touch.byId('inventoryDialog').fire('cancel');assert(!t.paused()&&touch.lockCalls.length===0);
  t.selectToolSlot(t.toolInventory.slots.indexOf('tablet')+1);touch.byId('action').onclick();assert(touch.byId('tabletOverview').open);touch.byId('tabletOverviewClose').onclick();assert(!t.paused()&&touch.lockCalls.length===0&&touch.byId('view').style.cursor==='');
  assert.equal(closes,14);console.log('PASS '+closes+' actual menu exits including physical tablet, inventory, crafting, map, works, jobs, helper and bulk; nested reward receipt, sorting minigame, nested pause reports, denied pointer lock and mobile inventory/tablet');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
