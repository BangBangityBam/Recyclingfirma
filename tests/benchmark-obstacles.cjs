// Opt-in benchmark: exact old point-query oracle on the live game harness.
// Run from repo root: node tests/benchmark-obstacles.cjs
// VM mock canvas, 360 synthetic-60Hz game frames; wall-clock CPU timings,
// not GPU or end-user FPS. Alternates query order to reduce timing bias.
const fs=require('node:fs');
const path=require('node:path');
const Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');
const marker=" if(process.argv[2]==='--walking-contact'){";
const source=fs.readFileSync(file,'utf8');
if(!source.includes(marker))throw Error('game harness marker changed');
process.argv[2]='--perf-probe';
const branch=String.raw`
 if(process.argv[2]==='--perf-probe'){
  releaseAudio();releaseLateSound();
  const run=await boot(new Map(),()=>.43,'?playtest=1',true),g=run.runtime;
  assert.equal(g.robots.length,5);g.save.collectorOn=1;g.save.chuteAutoOn=0;g.save.helperTask=0;g.save.helperSupply=0;g.rats.timer=1e5;
  // Shadow the previous linear point query on EXACT identical dynamic
  // pose/arguments inside the real five-robot pathfinder each time.
  const obs=g.obstacles,original=obs.allows.bind(obs),counts={calls:0,linear:0,indexed:0,maxLinear:0,maxIndexed:0};
  const linear=(x,z,pad,old,ignore)=>{
   const gap=(b,x,z)=>Math.max(Math.abs((x-b.x)*b.c-(z-b.z)*b.s)-b.w,Math.abs((x-b.x)*b.s+(z-b.z)*b.c)-b.d);
   for(const b of obs.blocks){
    if((ignore&&b.owner===ignore)||Math.abs(x-b.x)>b.w+b.d+pad*2||Math.abs(z-b.z)>b.w+b.d+pad*2)continue;
    const d=gap(b,x,z);if(d<pad&&(!old||d<gap(b,old.x,old.z)-1e-8))return false;
   }
   return true;
  };
  obs.allows=function(...args){
   let a,b,start;
   if(counts.calls%2===0){
    start=performance.now();a=linear(...args);let elapsed=performance.now()-start;counts.linear+=elapsed;counts.maxLinear=Math.max(counts.maxLinear,elapsed);
    start=performance.now();b=original(...args);elapsed=performance.now()-start;counts.indexed+=elapsed;counts.maxIndexed=Math.max(counts.maxIndexed,elapsed);
   }else{
    start=performance.now();b=original(...args);let elapsed=performance.now()-start;counts.indexed+=elapsed;counts.maxIndexed=Math.max(counts.maxIndexed,elapsed);
    start=performance.now();a=linear(...args);elapsed=performance.now()-start;counts.linear+=elapsed;counts.maxLinear=Math.max(counts.maxLinear,elapsed);
   }
   counts.calls++;assert.equal(a,b,'actual runtime shadow oracle mismatch '+JSON.stringify(args.slice(0,3)));return b;
  };
  run.tick(2);g.pos.set(-29,0,19);run.face(-17,1,5);
  for(let i=0;i<360;i++)run.tick(1);
  console.log('SHADOW_ORACLE '+JSON.stringify({...counts,blocks:obs.blocks.length}));
  return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;
probe._compile(source.replace(marker,branch+marker),file);
