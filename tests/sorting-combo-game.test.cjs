const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');const source=fs.readFileSync(file,'utf8'),marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--sorting-combo-game';
const branch=String.raw`
 if(process.argv[2]==='--sorting-combo-game'){
  releaseAudio();releaseLateSound();const store=new Map(),r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  const disable=a=>{a.save.collectorOn=0;a.save.helperTask=0;a.save.chuteAutoOn=0;a.save.cartonAutoOn=0;a.save.auto=0;a.save.job=0;a.rats.timer=1e5;};disable(g);
  const start=g.save.cash;let earned=0;
  for(let i=0;i<3;i++){const p=g.spawn(5,-4,-4,.6);earned+=p.value;assert(g.depositPaper(p,true));}
  r.tick(24);assert(g.launchPaper(true));r.tick(150);assert.equal(g.save.sortCombo,3);assert.equal(g.save.cash,start+earned);
  const automatic=g.spawn(0,0,-4,.6);earned+=automatic.value;assert(g.deposit(automatic,false));r.tick(24);g.beginPress(true);r.tick(150);assert.equal(g.save.sortCombo,3);assert.equal(g.save.cash,start+earned);
  for(let k=0;k<2;k++){const s=g.spawn(0,0,-4,.6);earned+=s.value;assert(g.deposit(s,true));}
  r.tick(24);g.beginPress(true);r.tick(10);g.persist();
  const again=await boot(store,()=>.43,'?playtest=1',true),a=again.runtime;disable(a);
  assert.equal(a.save.sortCombo,3);assert(a.state().load.every(s=>s.directSorted));again.tick(150);
  assert.equal(a.save.sortCombo,5);assert.equal(a.save.sortComboEarned,1);assert.equal(a.save.cash,start+earned+1);a.persist();
  const third=await boot(store,()=>.43,'?playtest=1',true);third.tick(3);assert.equal(third.runtime.save.cash,start+earned+1);assert.equal(third.runtime.save.sortCombo,5);
  console.log('PASS actual manual carton/metal combo crosses machines, excludes automatic deposit, reload mid-press credits exactly once');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
