const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {YARD_RECEIVING_PANEL,yardReceiving,yardAimed,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--yard-receiving-panel';
const branch=String.raw`
 if(process.argv[2]==='--yard-receiving-panel'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
  const p=g.YARD_RECEIVING_PANEL;
  assert(!g.obstacles.allows(p.x,p.z,.15),'new panel must be solid');
  for(let x=21.5;x<23.9;x+=.2)assert(g.obstacles.allows(x,6.85,.9),'vehicle lane blocked');
  g.pos.set(p.x,0,p.z+1.6);r.face(p.x,1.02,p.z);assert(g.yardAimed(),'panel does not aim');
  const count=g.items.filter(i=>!i.gone).length;r.byId('action').onclick();
  assert(g.items.filter(i=>!i.gone).length>count,'actual E action did not order');
  assert(g.yardArrival.remaining(0)>0);
  console.log('PASS old Anlieferhof protected roadside ordering console, lane clearance, actual order adds material and existing cooldown');return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
