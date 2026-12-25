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
   for(const [side,name] of [[0,'Magnet · linker Stützpunkt'],[1,'Magnet · rechter Griffpunkt']]){
    const anchor=g.device.getObjectByName(name).getWorldPosition(new g.T.Vector3());assert(palm(side).distanceTo(anchor)<1e-6,'both palms stay attached during draw');
   }
  }
  assert.equal(g.equipmentMotion.level,1);assert(g.device.scale.x>1);
  // The palm datums flank two distinct physical grips, rather than both
  // gloves being crammed beside the same housing in the ready pose.
  const left=g.device.getObjectByName('Magnet · linker Stützpunkt'),right=g.device.getObjectByName('Magnet · rechter Griffpunkt');
  const front=g.device.getObjectByName('Magnet · Vordergriff'),rear=g.device.getObjectByName('Magnet · Hintergriff');
  assert(front&&rear&&left&&right&&right.position.z-left.position.z>.24);
  assert(left.position.y<front.position.y-front.scale.y*.5&&Math.abs(left.position.z-front.position.z)<front.scale.z*.5);
  assert(right.position.x>rear.position.x+rear.scale.x*.5&&Math.abs(right.position.z-rear.position.z)<rear.scale.z*.5);
  const outwardLeft=new g.T.Vector3(0,1,0).applyQuaternion(g.gloves[0].quaternion);
  assert(outwardLeft.y<0,'left hand supports the front grip from below');
  assert(g.device.getObjectByName('Magnet · Hauptgehäuse').scale.z>.35,'industrial tool long enough for two separate hands');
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
