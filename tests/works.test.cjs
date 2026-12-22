const assert=require('node:assert/strict');
const mod={exports:{}};
new Function('module',require('esbuild').buildSync({entryPoints:['src/works.ts'],bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod);
const {Works}=mod.exports;
const company={cash:0,yard:0,depot:0,industry:0};
let w=new Works();
w.recover('metal',3);w.recover('paper',3);
assert(!w.start(company,0));company.yard=1;
assert(w.start(company,0)&&w.start(company,1));
assert(!w.start(company,0));assert(!w.toggle(company,0));
w.tick(company,2);
w=new Works(JSON.parse(JSON.stringify(w)));
assert.equal(w.left[0],2);w.tick(company,2);
assert.equal(w.stock[3],1);assert(!w.start(company,2));
assert.equal(w.sell(company,0),19);assert.equal(w.sell(company,0),0);
assert.equal(company.cash,19);assert.equal(w.orders,1);
w=new Works(JSON.parse(JSON.stringify(w)));assert.equal(w.sell(company,0),0);
company.depot=1;company.industry=1;company.cash=5000;
w.recover('metal',30);w.recover('paper',30);w.recover('plastic',15);
for(let i=0;i<6;i++){assert(w.start(company,0));assert(w.start(company,1));w.tick(company,4);assert(w.start(company,2));w.tick(company,7);}
assert.equal(w.stock[5],6);
for(let i=0;i<3;i++){assert(w.start(company,3));w.tick(company,12);assert.equal(w.sell(company,3),128);}
for(const [i,cost] of [36,28,85,160,210].entries()){
 const cash=company.cash;
 assert(w.toggle(company,i));assert.equal(company.cash,cash-cost);
 assert(w.toggle(company,i));assert(w.toggle(company,i));assert.equal(company.cash,cash-cost);
}
const paid=company.cash;
w=new Works(JSON.parse(JSON.stringify(w)));
for(let j=0;j<90;j++)w.tick(company,1);
assert.equal(company.cash-paid,256);assert.equal(w.sent[3],5);
assert.equal(w.stock[2],0);assert.equal(w.stock[5],0);
assert(w.toggle(company,4));assert.equal(company.cash-paid,256);
console.log('PASS: production chain, upgrades, input costs, auto export, one-time bonus and reload');
const restore=x=>new Works(JSON.parse(JSON.stringify(x)));
const project=new Works({stock:[0,0,0,0,0,0,1],owned:31,automatic:31,priority:2});
const balance=company.cash;
project.tick(company,1);
assert.equal(company.cash,balance);
assert(!project.build({...company,industry:0}));
assert(project.build(company));assert(!project.build(company));
let park=restore(project);
assert.equal(park.speed,1.15);
park.stock=[3,0,3,0,0,2,2];
park.tick(company,1);
assert.equal(park.left[3],0);
assert.equal(park.stock[6],2);
park.tick(company,3.5);assert.equal(park.stock[3],1);
assert(park.build(company));
park=restore(park);
park.stock=[0,0,0,6,1,3,3];park.tick(company,1);
assert.equal(park.left[2],0);assert(park.build(company));assert(!park.build(company));
assert.equal(park.priority,0);assert.equal(restore(park).turbines,3);
assert.equal(company.cash,balance);
const order=new Works({stock:[0,0,0,1,4,0,0],priority:1,owned:31,automatic:31});
order.tick(company,1);assert.equal(order.left[2],0);
assert.equal(order.shipOrder(company),19);assert.equal(order.shipOrder(company),26);
assert.equal(order.stock[4],2);assert.equal(restore(order).shipOrder(company),0);
assert.equal(new Works({turbines:88,priority:8}).speed,1);
console.log('PASS: order protection, partial stocks, shipping, three wind farm stages, timed bonus, reload');
// An exact supply run must leave no hidden surplus or accidental export.
let chain=new Works({stock:[69,51,18,0,0,0,0],owned:31,automatic:31,priority:2});
const beforePark=company.cash;
for(let step=0;step<1200&&chain.turbines<3;step++){
 chain.tick(company,.25);
 if(chain.canBuild(company)){
  assert(chain.build(company));
  chain=restore(chain);
 }
}
assert.equal(chain.turbines,3);
assert.deepEqual(chain.made,[23,17,17,6]);
assert.deepEqual(chain.stock,[0,0,0,0,0,0,0]);
assert.equal(beforePark,company.cash);
assert.equal(chain.revenue,0);
const partial=new Works({orders:1,stock:[0,0,0,0,1,0,0],priority:1});
assert.equal(partial.shipOrder(company),7);
assert.equal(partial.reserve(1),1);
const rest=restore(partial);
rest.stock[4]=2;
assert.equal(rest.shipOrder(company),19);
assert.equal(rest.stock[4],1);
assert.equal(rest.orders,2);
console.log('PASS: full automatic supply to three turbines and partial delivery across reload');
