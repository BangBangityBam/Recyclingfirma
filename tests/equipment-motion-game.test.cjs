const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--equipment-motion-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {equipmentMotion,animateEquipment,selectedEquipment,equipmentModels,device,carriedTrap,');
const branch=String.raw`
 if(process.argv[2]==='--equipment-motion-game'){
  releaseAudio();releaseLateSound();const store=new Map(),r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.helper=0;g.save.collectorOn=0;g.save.chuteAutoOn=0;g.rats.timer=1e5;
  const select=t=>r.key('Digit'+(g.toolInventory.slots.indexOf(t)+1));
  const visible=()=>Object.entries(g.equipmentModels).filter(([id,o])=>o.visible).map(([id])=>id);
  const one=()=>assert(visible().length<=1,'no duplicate visual item');
  assert.equal(g.selectedEquipment(),null);select('magnet');assert(g.state().tool);r.tick(1);assert(g.equipmentMotion.level>0&&g.equipmentMotion.level<1);
  // Actual frame-clock draw, both palms follow exact anchors on the larger magnet.
  const palm=(s)=>g.gloves[s].getObjectByName('Handfläche mit Handrückenschutz').getWorldPosition(new g.T.Vector3());
  for(let i=0;i<14;i++){r.tick(1);one();assert.deepEqual(visible(),['magnet']);
   for(const [side,p] of [[0,[-.105,-.022,-.13]],[1,[.085,-.035,.052]]]){
    const anchor=g.device.localToWorld(new g.T.Vector3(...p));assert(palm(side).distanceTo(anchor)<1e-6,'both palms stay attached during draw');
   }
  }
  assert.equal(g.equipmentMotion.level,1);assert(g.device.scale.x>1);
  const original=g.device.position.clone();select('magnet');assert.equal(g.toolInventory.selectedTool,null);r.tick(5);assert(g.device.visible&&g.device.position.y<original.y);r.tick(11);assert.deepEqual(visible(),[]);
  // Switch is a single down/up gesture. The logical input changes at once,
  // but the displayed item changes only at the pocket and never doubles.
  select('magnet');r.tick(15);select('tablet');assert(g.tabletEquipped());
  const sequence=[];for(let i=0;i<31;i++){r.tick(1);one();const v=visible()[0]??'-';if(sequence.at(-1)!==v)sequence.push(v);}
  assert.deepEqual(sequence.filter(x=>x!=='-'),['magnet','tablet']);assert.equal(g.equipmentMotion.level,1);
  // Rapid reversal continues from current height and honours the last key.
  select('magnet');r.tick(3);select('tablet');r.tick(2);select('trap');r.tick(4);select('magnet');for(let i=0;i<35;i++){r.tick(1);one();}
  assert.deepEqual(visible(),['magnet']);assert.equal(g.toolInventory.selectedTool,'magnet');
  // Trap prop is never drawn while the only actual trap is on the ground.
  select('trap');r.tick(31);assert.deepEqual(visible(),['trap']);assert(g.rats.placeTrap(-20,4,0));r.tick(16);assert(!g.carriedTrap.visible&&g.rats.trapModel.visible);g.rats.takeTrap();r.tick(15);assert(g.carriedTrap.visible&&!g.rats.trapModel.visible);
  select('tablet');r.tick(31);g.persist();const again=await boot(store,()=>.43,'?playtest=1',true),a=again.runtime;assert(a.tabletEquipped()&&a.carriedTablet.visible&&a.equipmentMotion.level===1);
  console.log('PASS two hands on actual magnet throughout draw; reselect holsters, single switch, rapid reversal, no duplicated trap, selected tool reload');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
