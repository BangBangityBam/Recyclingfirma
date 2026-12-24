const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');process.argv[2]='--dock-press-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {cycles,poseDockCharge,dockPressPlan,dockSafetyClear,resetCycle,');
const marker=" if(process.argv[2]==='--walking-contact'){";
const branch=String.raw`
 if(process.argv[2]==='--dock-press-game'){
  releaseAudio();releaseLateSound();const store=new Map(),run=await boot(store,()=>.43,'?playtest=1',true),g=run.runtime,T=g.T;
  g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e6;g.pets.timer=1e6;g.save.yardLines=0;
  g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|'));for(const s of g.items){s.gone=true;s.mesh.visible=false;g.phys.removeBody(s.body);}
  const bb=o=>new T.Box3().setFromObject(o,true);const close=(a,b,msg,tol=.002)=>assert(Math.abs(a-b)<tol,msg+' '+a+' '+b);
  const prep=(r,l)=>{g.pos.set(l.dock.x-2.5,0,l.dock.z-1.7);g.utility.model.position.set(26,0,-15);g.fitObstacles();r.flushLock();};
  const waitCharge=(r,l)=>{for(let i=0;i<30&&!g.cycles[l.id].charge.length;i++)r.tick(1);assert(g.cycles[l.id].charge.length,l.dock.label+' failed to claim charge');};
  let poses=0,contacts=0,output=0;
  for(const l of g.lines){
   const d=l.dock,s=g.dockPressPlan(d);prep(run,l);assert(g.dockSafetyClear(l));assert(g.obstacles.allows(d.x,d.z,.8),'central pickup pad obstructed');
   for(const body of s.bodies)assert(!g.obstacles.allows(body.x,body.z,0),'physical outlet collider absent');
   const cargo=Array.from({length:l.limit},(_,i)=>{const a=g.spawn(l.mix[i],d.x+(i-1.5)*.93,d.z-.45,.30);a.body.velocity.setZero();a.body.angularVelocity.setZero();a.body.sleep();return a;});
   const cash=g.save.cash,expected=cargo.reduce((sum,a)=>sum+l.price(a.kind===6?6:a.value),0);
   g.switchLine(l);waitCharge(run,l);const c=g.cycles[l.id];assert.equal(c.charge.length,l.limit);
   assert(cargo.every(a=>a.mode==='dockPress'&&!a.body.world&&!a.gone),'charge retains exclusive ownership');
   const assembly=g.scene.getObjectByName('Rampenpresse · '+d.label);assert(assembly);
   for(let i=0;i<=100;i++){
    const t=i/100;g.poseDockCharge(l,t);assembly.updateWorldMatrix(true,true);
    for(const [j,a] of c.charge.entries()){
     const mesh=a.item.mesh,b=bb(mesh),plate=assembly.getObjectByName('Rampenpresse · Pressplatte '+j),rod=assembly.getObjectByName('Rampenpresse · Kolbenstange '+j),sleeve=assembly.getObjectByName('Rampenpresse · Zylindergehäuse '+j);
     assert((i<26||b.min.y>=.179)&&plate&&rod&&sleeve);const ph=bb(plate),rh=bb(rod),sh=bb(sleeve);
     if(t>=.26&&t<=.74)close(b.min.y,s.bed,'workpiece rests on real bed');
     if(t>=.41&&t<=.62){close(ph.min.y,b.max.y+.001,'head meets actual geometry');contacts++;}
     if(t<.26){const picker=assembly.getObjectByName('Rampenpresse · Zuführgreifer '+j);assert(picker.visible);const grip=picker.getWorldPosition(new T.Vector3());close(grip.x,mesh.position.x,'picker tracks real freight X');close(grip.z,mesh.position.z,'picker tracks real freight Z');close(grip.y,b.max.y+.10,'picker follows actual top');const cable=picker.getObjectByName('Hydraulikzylinder');close(bb(cable).max.y,4.05,'picker cable remains mounted');}

     assert(ph.min.y>=b.max.y-.002||Math.abs(mesh.position.z-s.pressZ)>.75,'plate penetrates piece');
     close(rh.min.y,ph.max.y,'rod remains on head');close(rh.max.y,sh.max.y-.03,'rod remains housed');
     for(let k=j+1;k<c.charge.length;k++)assert(!b.intersectsBox(bb(c.charge[k].item.mesh)),'workpieces overlap '+d.label);
     if(i===100){close(b.min.y,.18,'piece reaches container floor');assert(Math.abs(mesh.position.z-s.binZ)<.001);output++;}
     poses++;
    }
   }
   assert.equal(g.save.cash,cash,'render-only motion must not pay');
   // Interrupt one full automated charge before the actual timer finishes:
   // original bodies/rotations return once, no money or missing material.
   if(l.id===3){g.switchLine(l);assert(cargo.every(a=>a.mode==='loose'&&a.body.world&&!a.gone));assert.equal(g.save.cash,cash);g.switchLine(l);waitCharge(run,l);}
   for(let i=0;i<Math.ceil((l.seconds+.40)*60)&&!cargo.every(a=>a.gone);i++)run.tick(1);
   assert(cargo.every(a=>a.gone),d.label+' cycle failed');assert.equal(g.save.cash,cash+expected,d.label+' payout exactly once');
   const stock=g.scene.getObjectByName('Rampenpresse · Ausgabebestand '+d.label);assert.equal(stock.children.length,l.limit,'real flattened output visible');
   g.save.yardLines=0;run.tick(1);
  }
  console.log('PASS '+poses+' real dock charge geometry poses, '+contacts+' actual contact samples, '+output+' chute endpoints, 9 live cycles, interrupted physical custody and payouts');
  const l=g.lines[6];prep(run,l);for(const p of g.padStock(l)){p.gone=true;g.scene.remove(p.mesh);g.phys.removeBody(p.body);}
  const a=g.spawn(0,l.dock.x,l.dock.z,.25);a.body.velocity.setZero();a.body.angularVelocity.setZero();a.body.sleep();const cash=g.save.cash;
  g.switchLine(l);waitCharge(run,l);g.pos.set(l.dock.x,0,l.dock.z);run.tick(2);assert(a.mode==='loose'&&a.body.world&&!a.gone);assert.equal(g.save.cash,cash);
  prep(run,l);waitCharge(run,l);g.persist();const restored=await boot(store,()=>.43,'?playtest=1',true),h=restored.runtime;
  assert.equal(h.save.cash,cash);assert(h.padStock(h.lines[6]).some(p=>!p.gone&&p.kind===0),'reload preserves the still-unpaid physical piece');
  restored.tick(150);assert(h.save.cash>=cash+10);console.log('PASS safety interruption and saved in-flight material, no early charge');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
