const assert=require('node:assert/strict');
const esbuild=require('esbuild');
const code=esbuild.buildSync({stdin:{contents:`
 export * from './yard';
 export * from './mobile-crane';
 export {Group,Mesh} from 'three';
 export * from './campus';
 export * from './yard-lines';
 export * from './shift-store';
 export * from './transport-route';
 export {HALL} from './hall';
 `,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const api={exports:{}};new Function('module',code)(api);
const {HALL,shiftFrom,districts,routeTo,yardInside}=api.exports;
const hall=(HALL.maxX-HALL.minX)*(HALL.maxZ-HALL.minZ);
for(const [i,{s,islands,docks}] of districts.entries()){
 const inside=(x,z,m=0)=>yardInside(x,z,true,m,i>=1,i>=2);
 const {lot,road}=s;
 assert(lot.w*lot.d/hall>3+i);
 for(const a of islands)assert(!inside(a.x+1,a.z+1));
 const cx=road.x+road.w/2,cz=road.z+road.d/2;
 for(const margin of [0,.12,.33,1.3]){
  for(let j=0;j<=120;j++){
   const x=i===2?71+j*.36:cx,z=i===2?cz:s.exit.z+(i===0?-1:1)*j*.16;
   assert(inside(x,z,margin),s.key+' road '+[x,z,margin]);
  }
 }
 for(const dock of docks){
  const {x,z}=dock;
  assert(!yardInside(x,z,i>=1,0,i===2,false));
  assert(inside(x,z,1.3));
  const point=[x,z,0],rig=[x,z,0,0,4];
  const data=shiftFrom({v:1,items:[['loose',5,x,.4,z]],player:point,utility:point,cart:point,rigs:[rig,rig,rig]});
  assert.deepEqual(data.player,point);assert.equal(data.items.length,1);assert.deepEqual(data.rigs[2],rig);
  assert(routeTo(dock,{x:0,z:-4},0).viaGate);
 }
}
console.log('PASS: nine cargo bays, gates, obstacle and access checks, foot/cart/vehicle/crane approaches, distant save positions');

const {MobileCrane,Group,Mesh}=api.exports;
for(const claw of [false,true]){
 const rig=new MobileCrane(new Group(),()=>new Mesh(),0,0,4,claw);
 const wall=(x,z,m)=>m!==1.3||x<=0;
 rig.move(.05,1,-1,wall,false);
 assert.equal(rig.panel.x,0);assert(rig.heading<-Math.PI/2);assert(rig.blocked);
 rig.move(.05,0,1,wall,false);
 assert(rig.panel.x<0);assert(!rig.blocked);
 const start=[0,0,-Math.PI/2,0,4];
 const edge=(x,z)=>x<=4.01;
 rig.restore(start,edge);
 rig.restore([1,0,-Math.PI/2,0,4],edge);
 assert.deepEqual(rig.pose(),start);
 rig.boomMode=true;
 rig.move(.05,1,-1,edge,false);
 assert.equal(rig.reach,4);assert(rig.slew<0);assert(rig.blocked);
 rig.restore(start,edge);
 rig.move(.05,1,1,(x,z)=>z<.01,false);
 assert.equal(rig.slew,0);assert(rig.reach<4);
 rig.restore(start,edge);
 rig.load={};rig.offset.set(.5,0,0);
 rig.move(.05,0,-1,x=>x<=4.51,false);
 assert.deepEqual(rig.pose(),start);assert(rig.blocked);
 rig.move(.05,0,1,x=>x<=4.51,false);
 assert(rig.reach<4);assert(!rig.blocked);
}
console.log('PASS: crane steering, boom recovery, load clearance and restored positions');
const {lines}=api.exports;
const values=[5,6,8,21,13,4,6,3];
assert.equal(lines.length,9);
assert.equal(new Set(lines.map(l=>l.sales)).size,9);
for(const l of lines){
 assert(l.mix.every(k=>l.accepts(k)));
 assert(!l.accepts(8)&&!l.accepts(11));
 const total=l.mix.reduce((n,k)=>n+l.price(values[k]),0);
 assert.equal(total,[56,29,47,86,45,72,112,58,96][l.id]);
 if(l.tier>0){
  const earlier=lines[l.id-3];
  assert(l.limit/l.seconds>earlier.limit/earlier.seconds);
  assert(l.price(5)>earlier.price(5));
 }
}
console.log('PASS: nine machine recipes, limits, material eligibility, revenue and throughput');

const {depotRampWait,industryRampWait,YARD_WAIT}=api.exports;
assert.deepEqual([0,1,2,3].map(industryRampWait),[20,18,16,14]);
const waits=[YARD_WAIT,depotRampWait,industryRampWait(0)];
const rate=l=>l.mix.reduce((sum,k)=>sum+l.price(values[k]),0)/waits[l.tier];
for(const l of lines.slice(3))assert(rate(l)>rate(lines[l.id-3]),l.dock.label);
console.log('PASS: revenue per delivery interval increases at all nine ramps, four wind park states');
