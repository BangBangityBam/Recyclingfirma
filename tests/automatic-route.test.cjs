const T=require('three'),assert=require('node:assert/strict'),vm=require('node:vm'),esbuild=require('esbuild');
const mod={exports:{}};
vm.runInNewContext(esbuild.buildSync({entryPoints:['src/automatic-route.ts'],platform:'node',format:'cjs',bundle:true,external:['three'],write:false}).outputFiles[0].text,{module:mod,exports:mod.exports,require});
const {AutomaticRoute,automaticPose,AUTO_TRUCK_SPEC}=mod.exports;
const route=new AutomaticRoute(new T.Scene());
assert(!route.model.visible);
const start=route.poseAt(180),end=route.poseAt(0);
assert(Math.hypot(start.x-end.x,start.z-end.z)<1e-8);
assert(Math.abs(Math.atan2(Math.sin(start.yaw-end.yaw),Math.cos(start.yaw-end.yaw)))<1e-8);
assert.equal(start.status,'parked');assert.equal(end.status,'parked');
assert.equal(start.cargo,0);assert.equal(end.cargo,0);
let prev=start,maxJump=0,maxYaw=0,maxSpeed=0,travel=0;
const statuses=new Set();
function overlapsBay(p,x,z){const c=Math.cos(p.yaw),s=Math.sin(p.yaw),w=AUTO_TRUCK_SPEC.width/2,d=AUTO_TRUCK_SPEC.depth/2,dx=p.x-x,dz=p.z-z,bw=3.5,bd=4;return Math.abs(dx)<bw+w*Math.abs(c)+d*Math.abs(s)&&Math.abs(dz)<bd+w*Math.abs(s)+d*Math.abs(c)&&Math.abs(dx*c-dz*s)<w+bw*Math.abs(c)+bd*Math.abs(s)&&Math.abs(dx*s+dz*c)<d+bw*Math.abs(s)+bd*Math.abs(c);}
for(let n=0;n<=9000;n++){
 const remaining=180-n*.02,pose=route.poseAt(remaining);statuses.add(pose.status);
 if(!route.canAdvance(remaining,Math.min(.02,remaining)))throw Error('route off paved footprint '+JSON.stringify({remaining,pose,next:route.poseAt(remaining-.02)}));
 const delta=Math.hypot(pose.x-prev.x,pose.z-prev.z);travel+=delta;maxJump=Math.max(maxJump,delta);maxSpeed=Math.max(maxSpeed,pose.speed);
 maxYaw=Math.max(maxYaw,Math.abs(Math.atan2(Math.sin(pose.yaw-prev.yaw),Math.cos(pose.yaw-prev.yaw))));
 if(pose.status==='outbound')assert.equal(pose.cargo,0);
 if(pose.status==='returning')assert.equal(pose.cargo,1);
 if(pose.status==='loading'||pose.status==='unloading'||pose.status==='parked')assert.equal(pose.speed,0);
 // Manual collection bay continues available.
 assert(!overlapsBay(pose,1300,95),'satellite manual loading bay overlap');
 assert(!overlapsBay(pose,1180,7.5),'logistics manual loading bay overlap');
 prev=pose;
}
assert.equal(statuses.size,5);assert(maxJump<.10&&maxYaw<.075&&travel>400&&maxSpeed<4);
const around=95;route.align(around,true);const before=route.model.position.clone();
assert(route.model.visible);assert(!route.canAdvance(around,.5,()=>false));assert(route.blocked);assert(route.model.position.equals(before));assert.equal(route.remaining,around);
route.align(around,true);assert.equal(route.model.userData.status,'blocked');assert.equal(route.model.userData.speed,0);
assert(route.canAdvance(around,.5,()=>true));assert(!route.blocked);route.align(around-.5,true);assert(!route.model.position.equals(before)||route.model.userData.speed===0);
for(const remaining of [180,174,160,95,90,60,0]){
 const expected=automaticPose(remaining);route.align(remaining,true);
 assert.equal(route.model.position.x,expected.x);assert.equal(route.model.position.z,expected.z);assert.equal(route.model.rotation.y,expected.yaw);assert.equal(route.model.userData.cargo,expected.cargo);
}
route.align(80,false);assert(!route.model.visible);
console.log('PASS full route, every 20ms paved OBB, 5 states, no teleport, cargo, block/restore', {travel,maxJump,maxYaw,maxSpeed});
