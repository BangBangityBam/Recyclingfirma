const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export {LooseContacts} from './loose-contact';export {Obstacles} from './obstacles';export * as P from 'cannon-es';export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',code)(api,require);
const {LooseContacts,Obstacles,P,T}=api.exports,world=new P.World(),c=new LooseContacts(),list=[];
function add(x,y,z,w,h,d){
 const b=new P.Body({mass:7,position:new P.Vec3(x,y,z)});b.addShape(new P.Box(new P.Vec3(w/2,h/2,d/2)));world.addBody(b);
 const item={body:b,mode:'loose',gone:false};list.push(item);return item;
}
const washer=add(0,.325,0,.70,.65,.62),card=add(3,.075,0,.45,.15,.40),turned=add(6,.35,0,1,.70,.30);
turned.body.quaternion.setFromEuler(0,Math.PI/4,0);turned.body.aabbNeedsUpdate=true;
const flying=add(9,3.1,0,.55,.55,.55);
c.refresh(list);
assert(!c.allows(.40,0,.245,0,1.78,.21,{x:1,z:0}),'washer blocks walking at its real body edge');
assert(c.allows(0,0,.245,.80,2.58,0),'jump clears washer');
assert(Math.abs(c.support(0,0,.8)-.65)<.001);
assert.equal(c.support(0,0,.22),0,'walk never teleports onto tall loose item');
assert(c.allows(3,0,.245,0,1.78,.21));assert(Math.abs(c.support(3,0,.22)-.15)<.001);
assert(!c.allows(6,0,.1,0,1.78,.21));assert(c.allows(6.42,.42,.03,0,1.78,.21),'rotated actual box leaves clear corners of broad AABB');
assert(c.allows(9,0,.245,0,1.78,0),'airborne stock above head not a wall');
assert(c.allows(.22,0,.245,0,1.78,0,{x:0,z:0}),'overlapping old save can leave');
assert(!c.allows(0,0,.245,0,1.78,0,{x:.22,z:0}),'no deeper movement inside old overlap');
washer.mode='hand';c.refresh(list);assert(c.allows(0,0,.245,0,1.78,0));assert.equal(c.support(0,0,1),0);
const o=new Obstacles(world);o.add(0,4,1,1,.55);o.add(3,4,1,1,.5,undefined,true,true,2.4);
assert(!o.allowsAtHeight(0,4,.245,0,1.78,.21));assert(o.allowsAtHeight(0,4,.245,.66,2.4,0));
assert.equal(o.supportHeight(0,4,.8),.55);assert(!o.allowsAtHeight(3,4,.245,.8,2.5,.21),'raised visible press is taller than feed collider');
const vehicle=new T.Group();vehicle.position.set(7,0,4);vehicle.rotation.y=Math.PI/2;
o.add(0,0,1.8,2,.735,vehicle,false,false,.735,1);o.sync();assert(!o.allowsAtHeight(8,4,.245,0,1.78,.21));
assert.equal(o.supportHeight(8,4,.9),.735);
console.log('PASS: real loose box edges, rotated footprint, low steps, jump/support heights, removed cargo, safe escape and owner-offset static support');
