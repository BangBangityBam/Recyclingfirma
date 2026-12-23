const assert=require('node:assert/strict'),T=require('three'),esbuild=require('esbuild');
const m={exports:{}};new Function('module','require',esbuild.buildSync({entryPoints:['src/park-shuttle-route.ts'],bundle:true,platform:'node',format:'cjs',external:['three'],write:false}).outputFiles[0].text)(m,require);
const {ParkShuttleRoute,SHUTTLE_BERTH,shuttleDuration,shuttlePose}=m.exports;
const route=new ParkShuttleRoute(new T.Scene());let checks=0;const same=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<1e-6&&Math.abs(Math.atan2(Math.sin(a.yaw-b.yaw),Math.cos(a.yaw-b.yaw)))<1e-6;
assert(same(shuttlePose(0,0),SHUTTLE_BERTH));
for(const leg of [0,1,2]){
 const end=shuttleDuration(leg);assert(same(shuttlePose(leg,end),leg===2?SHUTTLE_BERTH:shuttlePose(leg+1,0)),'discontinuous path '+leg);
 let prev=shuttlePose(leg,0);
 for(let t=0;t<=end;t+=.04){const q=shuttlePose(leg,t);assert(route.canAdvance({leg,elapsed:t,cargo:null},Math.min(.04,end-t)),'unreachable '+JSON.stringify({leg,t,q}));assert(Math.hypot(q.x-prev.x,q.z-prev.z)<.23);prev=q;checks++;}
 assert(!route.canAdvance({leg,elapsed:0,cargo:null},.5,()=>false));assert(route.blocked);
}
console.log('PASS physical closed shuttle route with smooth poses, real pavement checks, separate berth and blockage',checks);
