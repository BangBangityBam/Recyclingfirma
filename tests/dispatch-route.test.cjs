const T=require('three'),esbuild=require('esbuild'),vm=require('node:vm'),assert=require('node:assert/strict');
const mod={exports:{}};
vm.runInNewContext(esbuild.buildSync({entryPoints:['src/dispatch-route.ts'],bundle:true,platform:'node',format:'cjs',external:['three'],write:false}).outputFiles[0].text,{module:mod,exports:mod.exports,require,atob});
const {DispatchRoute,driverTripDuration,driverPhaseAt,DRIVER_BERTH,DRIVER_BERTH_2,DRIVER_CRUISE}=mod.exports;
const slot=process.argv.includes('--second-depot')?2:1;
const route=new DispatchRoute(new T.Scene(),slot),berth=slot===2?DRIVER_BERTH_2:DRIVER_BERTH;
assert(!route.model.visible);
const sites={residential:[400,-65],supermarket:[620,95],construction:[810,-95],workshop:[1000,82],logistics:[1180,7.5],farm:[1060,265],tradepark:[1230,145]};
const dim={van:[1.85,4.45],tow:[2.08,5.85],flatbed:[2.30,6.5],truck:[2.42,7.45]};
function overlapsBay(p,x,z,vehicle,bw=3.5,bd=4){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw),w=dim[vehicle][0]/2,d=dim[vehicle][1]/2,dx=p.x-x,dz=p.z-z;
 return Math.abs(dx)<bw+w*Math.abs(c)+d*Math.abs(s)&&Math.abs(dz)<bd+w*Math.abs(s)+d*Math.abs(c)&&Math.abs(dx*c-dz*s)<w+bw*Math.abs(c)+bd*Math.abs(s)&&Math.abs(dx*s+dz*c)<d+bw*Math.abs(s)+bd*Math.abs(c);
}
let samples=0,maxJump=0,maxYaw=0;
for(const [site,[x,z]] of Object.entries(sites)){
 // Largest truck OBB physically covers smaller vehicle variants. Check
 // every 40 ms with swept substeps <=12 ms plus every actual stop phase.
 for(const vehicle of ['truck','tow','flatbed','van']){
  const duration=driverTripDuration(site,vehicle,slot);
  const job={id:site+'-'+vehicle,site,vehicle,material:vehicle==='truck'?'bulk':'mixed',amount:8,duration,remaining:duration};
  const start=route.poseAt(job),end=route.poseAt(job,0);
  assert(Math.hypot(start.x-berth.x,start.z-berth.z)<1e-8);
  assert(Math.hypot(start.x-end.x,start.z-end.z)<1e-8);
  assert(Math.abs(start.yaw-end.yaw)<1e-8);
  let previous=start,phases=new Set();
  for(let remaining=duration;remaining>=-.04;remaining-=.04){
   job.remaining=Math.max(0,remaining);const q=route.poseAt(job);
   if(!route.canAdvance(job,Math.min(.04,job.remaining)))throw Error('outside paved area '+JSON.stringify({site,vehicle,remaining,q,next:route.poseAt(job,Math.max(0,remaining-.04))}));
   phases.add(q.phase);assert.equal(q.phase,driverPhaseAt(site,vehicle,job.remaining,job.duration,slot));
   assert(!overlapsBay(q,245,23,vehicle,3.73,1.21),'manual vehicle collision');
   const other=slot===1?DRIVER_BERTH_2:DRIVER_BERTH;assert(!overlapsBay(q,other.x,other.z,vehicle,3.73,1.21),'other driver berth collision');
   assert(!overlapsBay(q,x,z,vehicle),'manual site bay overlap: '+JSON.stringify({site,vehicle,q}));
   const jump=Math.hypot(q.x-previous.x,q.z-previous.z),yaw=Math.abs(Math.atan2(Math.sin(q.yaw-previous.yaw),Math.cos(q.yaw-previous.yaw)));
   maxJump=Math.max(maxJump,jump);maxYaw=Math.max(maxYaw,yaw);assert(jump<=DRIVER_CRUISE[vehicle]*.04+.001);
   if(q.phase==='outbound')assert(!q.cargo);
   if(q.phase==='returning')assert(q.cargo);
   if(q.phase==='loading'||q.phase==='unloading')assert.equal(q.speed,0);
   previous=q;samples++;
  }
  assert.equal(phases.size,4);
  // No state change on blocked sweep or disabled visibility.
  job.remaining=duration*.8;const state=route.align(job);assert(route.model.visible);assert.equal(route.spec.width,dim[vehicle][0]);
  assert(!route.canAdvance(job,.04,()=>false));assert(route.blocked);route.align(job);assert.equal(route.model.userData.status,'blocked');
  assert(route.canAdvance(job,.04,()=>true));assert(!route.blocked);
  route.align(job);assert.equal(route.model.position.x,state.x);assert.equal(route.model.position.z,state.z);
  route.align(null);assert(!route.model.visible);
 }
}
console.log('PASS driver '+slot+' seven customer sites, four vehicles, actual paved OBB, separate berths, 4 phases, smooth turn, cargo/status and blocked progress',{samples,maxJump,maxYaw});
if(slot===2)process.exit(0);
const rd=driverTripDuration('construction','truck');
const debrisJob={id:'customer-rubble',site:'construction',vehicle:'truck',material:'rubble',amount:6,duration:rd,remaining:rd/3};
while(driverPhaseAt(debrisJob.site,debrisJob.vehicle,debrisJob.remaining,debrisJob.duration)!=='returning'&&debrisJob.remaining>0)debrisJob.remaining-=.1;
assert(debrisJob.remaining>0);route.align(debrisJob);assert(route.model.userData.cargo);assert.equal(route.fleet.cargo.kind,'rubble');route.align(null);
console.log('PASS construction driver uses dedicated mineral cargo on return');
const tireDuration=driverTripDuration('workshop','van'),tireJob={id:'customer-tires',site:'workshop',vehicle:'van',material:'tires',amount:6,duration:tireDuration,remaining:tireDuration/3};
while(driverPhaseAt(tireJob.site,tireJob.vehicle,tireJob.remaining,tireJob.duration)!=='returning'&&tireJob.remaining>0)tireJob.remaining-=.1;
assert(tireJob.remaining>0);route.align(tireJob);assert(route.model.userData.cargo);assert.equal(route.fleet.cargo.kind,'tires');route.align(null);
console.log('PASS workshop driver uses tire cargo on return');
const sealedDuration=driverTripDuration('workshop','truck'),sealedJob={id:'customer-sealed',site:'workshop',vehicle:'truck',material:'hazardous',amount:8,duration:sealedDuration,remaining:sealedDuration/3};
while(driverPhaseAt(sealedJob.site,sealedJob.vehicle,sealedJob.remaining,sealedJob.duration)!=='returning'&&sealedJob.remaining>0)sealedJob.remaining-=.1;
assert(sealedJob.remaining>0);route.align(sealedJob);assert(route.model.userData.cargo);assert.equal(route.fleet.cargo.kind,'sealed');route.align(null);
console.log('PASS driver uses sealed containers for special-waste pickup');
const organicDuration=driverTripDuration('supermarket','van'),organicJob={id:'customer-bio',site:'supermarket',vehicle:'van',material:'bio',amount:8,duration:organicDuration,remaining:organicDuration/3};
while(driverPhaseAt(organicJob.site,organicJob.vehicle,organicJob.remaining,organicJob.duration)!=='returning'&&organicJob.remaining>0)organicJob.remaining-=.1;
assert(organicJob.remaining>0);route.align(organicJob);assert.equal(route.fleet.cargo.kind,'organics');route.align(null);
console.log('PASS driver uses organic cargo on return');
