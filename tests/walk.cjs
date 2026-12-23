// Walk a new profile to A with the normal movement, focus, hand and machine controls.
// Targets are selected from the scene. The player never teleports or receives starter funds.
const assert=require('node:assert/strict');
module.exports=async boot=>{
 let seed=98;
 const run=await boot(new Map(),()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),'');
 const g=run.runtime,action=()=>run.byId('action').onclick(),s=g.save;
 const distance=p=>Math.hypot(p.x-g.pos.x,p.z-g.pos.z);
 function straight(p,r){
  let stuck=0;
  for(let n=0;n<550&&distance(p)>r;n++){
   const before=distance(p);
   g.aim(Math.atan2(g.pos.x-p.x,g.pos.z-p.z),-.12);
   g.keys.add('KeyW');run.tick(1);g.keys.clear();
   if(before-distance(p)<.005)stuck++;else stuck=0;
   if(stuck>12)return false;
  }
  return distance(p)<=r;
 }
 function walk(p,r){
  if(straight(p,r))return true;
  // Find a detour using the same colliders as normal walking.
  const queue=[{x:g.pos.x,z:g.pos.z}],visited=new Set();
  for(let i=0;i<queue.length&&i<92000;i++){
   const here=queue[i];
   if(Math.hypot(here.x-p.x,here.z-p.z)<Math.max(.4,r)){
    const route=[];
    for(let a=here;a.prev;a=a.prev)route.push(a);
    for(const part of route.reverse())if(!straight(part,.094))return false;
    return straight(p,r);
   }
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const x=here.x+u*.45,z=here.z+v*.45,k=Math.round(x/.45)+':'+Math.round(z/.45);
    if(visited.has(k)||!g.yardInside(x,z,!!s.yard,0,!!s.depot,!!s.industry)||!g.obstacles.allows(x,z,.32,here))continue;
    visited.add(k);queue.push({x,z,prev:here});
   }
  }
  return false;
 }
 assert(!s.cash&&!s.yard);run.tick(30);
 for(const material of ['metal','paper','metal','paper','metal','paper','metal']){
  const paper=material==='paper',x=paper?-4.3:0,z=paper?-5.95:-6.2;
  const candidates=g.items.filter(a=>a.mode==='loose'&&!a.gone&&a.volume===1&&a.material===material&&a.mass<=2)
   .sort((a,b)=>distance(a.body.position)-distance(b.body.position));
  for(const item of candidates){
   if(item.gone||item.mode!=='loose')continue;
   const p=item.body.position;
   if(!walk(p,1.25))continue;
   run.face(p.x,p.y,p.z);run.tick(12);action();run.tick(7);
   if(g.state().held.some(a=>a.material!==material||a.volume>1)){run.byId('drop').onclick();run.tick(22)}
   if(g.state().held.length===2)break;
  }
  assert.equal(g.state().held.length,2);
  assert(walk({x,z:z+2.05},.18),'blocked on return '+JSON.stringify(g.pos));
  run.face(x,.88,z);run.tick(10);run.byId('drop').onclick();run.tick(23);
  assert(!g.state().held.length);action();run.tick(72);
  console.log(material,g.state().now.toFixed(1),s.cash,s.earnedMetal,s.earnedPaper);
 }
 assert(walk({x:-7.35,z:.66},.16));
 run.face(-9.25,1.53,.66);action();assert(run.byId('shop').open);
 const card=run.byId('upgrades').children[7];assert(!card.disabled);card.onclick();run.tick(80);
 assert(s.yard);console.log('PASS A including walking and gate',Math.round(g.state().now+2.45),'seconds');

 if(!process.argv.includes('--gates'))return;
 const w=g.works;
 function produce(){
  if(w.orders<3)w.shipOrder(s);
  for(const i of [0,1,2])if(w.made[i]<[8,8,5][i])w.start(s,i);
 }
 function move(x,z,r=.24){
  if(!walk({x,z},r))throw Error('Blocked walking to '+x+','+z+' at '+JSON.stringify(g.pos));
 }
 function trips(id,count){
  const l=g.lines[id],{x,z}=l.dock;
  function panel(side){
   move(x+side*2.5,z+2);
   run.face(x+side*2.5,1.1,z);run.tick(10);action();
  }
  for(let n=0;n<count;n++){
   while(g.lineWait(l)>0){produce();run.tick(15)}
   panel(1);
   assert.equal(g.padStock(l).length,8,'delivery '+id);
   for(let step=0;g.padStock(l).length;step++){
    assert(step<60,'line stalled '+id);
    if(!(s.yardLines&(1<<id)))panel(-1);
    produce();run.tick(15);
   }
  }
  console.log(l.dock.label,Math.round(g.state().now),s.cash,w.made,w.orders);
 }
 function checkout(keys){
  move(-7.35,.66);run.face(-9.25,1.53,.66);action();
  assert(run.byId('shop').open);
  for(const key of keys){
   const card=run.byId('upgrades').children[g.offerings.findIndex(o=>o.key===key)];
   assert(!card.disabled,key+' locked '+s.cash+' '+g.upgradeRequirements(key));
   card.onclick();assert(s[key]);
  }
  run.tick(80);
  console.log('PASS',keys.at(-1),Math.round(g.state().now+2.45*(1+s.depot+s.industry)),s.cash);
 }
 move(8,6.85);move(18,6.85);move(18,-10);
 trips(1,2);trips(0,9);
 move(18,-10);move(18,6.85);move(8,6.85);
 checkout(['utility','depot']);
 move(8,6.85);move(40,6.85);move(40,20);
 trips(3,1);trips(5,2);trips(4,2);
 while(s.cash<1773)trips(3,1);
 move(40,20);move(40,6.85);move(8,6.85);
 checkout(['depotPress','depotPressXL','industry']);
};
