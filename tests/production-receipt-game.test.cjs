const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--production-receipt-game';
const branch=String.raw`
 if(process.argv[2]==='--production-receipt-game'){
  releaseAudio();releaseLateSound();const store=new Map(),r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.auto=0;g.save.job=0;g.rats.timer=1e5;
  const cash=g.save.cash,s=g.spawn(0,0,-4,.6);assert(g.deposit(s,true));r.tick(24);g.beginPress(true);
  const bale=g.press.getObjectByName('Metallpresse · verdichtetes Produkt');let seen=false;
  for(let k=0;g.state().cycle&&k<150;k++){r.tick(1);if(bale.visible){seen=true;const b=new g.T.Box3().setFromObject(bale),jaw=new g.T.Box3().setFromObject(g.piston);assert(b.max.y<=jaw.min.y+.002,'bale below jaw');assert(b.min.y>=g.pressBed-.001,'bale on bed');}}
  assert(seen,'compressed output visual');r.tick(30);
  const receipt=r.byId('productionReceipt');assert(s.gone&&g.save.cash===cash+s.value);assert(!receipt.hidden&&receipt.textContent.includes('+$'+s.value),receipt.textContent);
  r.tick(130);assert(receipt.hidden);assert.equal(g.save.cash,cash+s.value);
  g.persist();const again=await boot(store,()=>.43,'?playtest=1',true);again.tick(5);assert(again.byId('productionReceipt').hidden);assert.equal(again.runtime.save.cash,cash+s.value);assert.equal(again.runtime.save.sortDone,1);
  const a=again.runtime;a.save.auto=0;a.save.collectorOn=0;a.save.helperTask=0;a.rats.timer=1e5;
  const paper=a.spawn(5,0,-4,.6);assert.equal(paper.material,'paper');assert(a.deposit(paper,true));again.tick(24);a.beginPress(true);for(let k=0;a.state().cycle&&k<150;k++)again.tick(1);again.tick(3);
  assert(paper.gone&&a.save.cash===Math.max(0,cash+s.value-2));assert(again.byId('productionReceipt').hidden,'wrong material must not show positive receipt');
  assert.equal(a.save.sortDone,1,'wrong material not counted');
  const card=a.spawn(5,-4,-4,.6);assert(a.depositPaper(card,true));again.tick(24);assert(a.launchPaper(true));
  let bundleSeen=false;for(let k=0;a.paperLine.running&&k<200;k++){again.tick(1);const products=a.paperLine.root.children.filter(o=>o.name==='Karton · gepresstes Auslaufprodukt');if(products.some(o=>o.visible)){bundleSeen=true;assert(!card.mesh.visible);}}
  again.tick(15);assert(bundleSeen&&card.gone);assert.equal(a.save.sortDone,2);assert(again.byId('productionReceipt').textContent.includes('Karton'));
  console.log('PASS real metal press shows only actual credited payout, fades, reload never repeats, wrong material no positive reward');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
