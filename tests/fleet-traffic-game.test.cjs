// Real game runtime traffic matrix; no teleports, artificial collision exemptions or clock shortcuts.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
source=source.replace('globalThis.inspect = {','globalThis.inspect = {warehouse,empire,roadFleet,autoFleet,dispatchFleet,dispatchFleet2,tickRoadFleet,renderCustomerJobs,ROAD_DISPATCH,');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--fleet-traffic-game';
const branch=String.raw`
 if(process.argv[2]==='--fleet-traffic-game'){
  releaseAudio();releaseLateSound();
  const cases=[
    ['same lane trucks',9,12,0,.25,false],
    ['opposing return and merge',0,3,18,.5,false],
    ['two ring crossings agricultural and trade',23,24,0,.5,false],
    ['ring slow follows fast',24,23,9,2,false],
    ['close main road and construction',0,16,0,2,false],
    ['logistics and other with scheduled truck',4,3,0,.5,true],
    ['scheduled truck first while second reaches logistics',10,11,18,.5,true],
    ['late crossing trailing return',25,1,100,1,false],
    ['fast van follows slow truck on shared ring',23,24,20,.5,false],
    ['fast van follows slow truck into construction crossroad',9,14,20,2,false],
    ['late slow truck and scheduled truck returns',3,16,75,2,true],
    ['two opposite sides crossing main road',12,16,10,1,false]
  ];
  const sat=(a,b)=>{
   if(!a?.model.visible||!b?.model.visible)return true;
   const ap=a.model.position,bp=b.model.position,ar=a.model.rotation.y,br=b.model.rotation.y,dx=ap.x-bp.x,dz=ap.z-bp.z;
   const ac=Math.cos(ar),as=Math.sin(ar),bc=Math.cos(br),bs=Math.sin(br),c=Math.abs(ac*bc+as*bs),s=Math.abs(as*bc-ac*bs),aw=a.spec.width/2,ad=a.spec.depth/2,bw=b.spec.width/2,bd=b.spec.depth/2;
   return Math.max(Math.abs(dx*ac-dz*as)-aw-bw*c-bd*s,Math.abs(dx*as+dz*ac)-ad-bw*s-bd*c,Math.abs(dx*bc-dz*bs)-bw-aw*c-ad*s,Math.abs(dx*bs+dz*bc)-bd-aw*s-ad*c)>=-1e-6;
  };
  const selected=Number(process.env.FLEET_CASE??-1);
  let passed=0;
  for(const [i,[label,t1,t2,delay,dt,scheduled]] of cases.entries()){
   if(selected>=0&&selected!==i)continue;
   const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime;
   g.pos.set(0,0,0);g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.save.cartonAutoOn=0;g.rats.timer=1e5;
   const e=g.empire,state=e.state;
   state.serial=30;state.offers=[];state.driverQueue=[{serial:21,template:t1},{serial:22,template:t2}];state.refreshRemaining=75;
   e.setAutomation(scheduled);const cash=g.save.cash;
   assert(e.startQueued(true,1));const a=e.driverJob;g.dispatchFleet.align(a);g.fitObstacles();
   // Start second after the specified elapsed time; actual simulation must respect both hulls.
   if(!delay){assert(e.startQueued(true,2));g.dispatchFleet2.align(e.secondDriverJob);g.fitObstacles();}
   let b=e.secondDriverJob,elapsed=0,blocked=0,previous=-1,stalled=0;
   if(delay)g.pos.set(330,0,34);
   for(;elapsed<1600;elapsed+=dt){
    if(delay&&elapsed>=delay&&g.pos.x===330)g.pos.set(0,0,0);
    if(!b&&elapsed>=delay){b=e.secondDriverJob;}
    g.tickRoadFleet(0,dt,0,0);
    if(!b&&e.secondDriverJob)b=e.secondDriverJob;
    assert(sat(g.dispatchFleet,g.dispatchFleet2),label+' driver overlap '+elapsed);
    if(scheduled&&g.autoFleet.spec){assert(sat(g.dispatchFleet,g.autoFleet),label+' line overlap first '+elapsed);assert(sat(g.dispatchFleet2,g.autoFleet),label+' line overlap second '+elapsed);}
    const rem=(e.driverJob?.remaining??0)+(e.secondDriverJob?.remaining??0);
    if(g.dispatchFleet.blocked||g.dispatchFleet2.blocked)blocked+=dt;
    if(Math.abs(rem-previous)<1e-6)stalled+=dt;else stalled=0;previous=rem;
    if(stalled>100&&!scheduled)break;
    if(e.driverCompleted===2)break;
   }
   assert.equal(e.driverCompleted,2,JSON.stringify({label,elapsed,blocked,a:e.driverJob,b:e.secondDriverJob,pos1:g.dispatchFleet.model.position,pos2:g.dispatchFleet2.model.position,queue:e.driverQueue}));
   assert(b);const net=a.netReward+b.netReward;assert.equal(e.driverRevenue,net);assert.equal(g.save.cash,cash+net+e.autoRevenue);
   for(const material of new Set([a,b].map(j=>j.material)))assert.equal(g.warehouse.balance(material).inbound,[a,b].filter(j=>j.material===material).reduce((sum,j)=>sum+j.amount,0));
   console.log('PASS',label,{elapsed,blocked,dt,net});passed++;
  }
  console.log('PASS completed traffic scenarios',passed);return;
 }
`;
const probe=new Module(file,module);probe.filename=file;probe.paths=module.paths;probe._compile(source.replace(marker,branch+marker),file);
