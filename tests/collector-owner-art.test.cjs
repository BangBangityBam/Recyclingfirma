const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},source=esbuild.buildSync({stdin:{contents:`
 export {SmallCollector} from './small-collector';
 export {RescueOwnerArt} from './rescue-owner';
 export {PetRescue} from './pet-rescue';
 export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',source)(api,require);
const {T,SmallCollector,RescueOwnerArt,PetRescue}=api.exports;
const scene=new T.Scene(),cube=new T.BoxGeometry(1,1,1);
const box=(parent,x,y,z,w,h,d,color)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color}));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;};
const bot=new SmallCollector(scene,box,0),wheels=bot.wheels;
assert.equal(wheels.length,4);
for(const {pivot} of wheels)assert(pivot.children[0].name.includes('Kenney Car Kit'));
for(let t=0;t<20;t++){
 for(const {pivot} of wheels){pivot.rotation.x=t*Math.PI/10;scene.updateMatrixWorld(true);
 assert(Math.abs(new T.Box3().setFromObject(pivot,true).min.y)<.005,'grounded tire');}
}
const obj={mesh:new T.Group()};scene.add(obj.mesh);box(obj.mesh,.03,.06,-.03,.30,.14,.25,0x777777);
const goal={x:bot.point.x+2.7,z:bot.point.z,key:{},valid:()=>true,take:()=>obj};
const before=bot.point.clone();
for(let i=0;i<22;i++)bot.update(1/60,true,()=>0,()=>true,()=>[goal],()=>false);
assert(bot.point.distanceTo(before)>.7);
const phases=wheels.map(({pivot})=>pivot.rotation.x);
bot.update(1/60,true,()=>0,()=>false,()=>[goal],()=>false);
assert.deepEqual(wheels.map(({pivot})=>pivot.rotation.x),phases,'blocked wheels remain static');
for(let i=0;i<150&&!bot.load;i++)bot.update(1/60,true,()=>0,()=>true,()=>[goal],()=>false);
assert.equal(bot.load,obj);
function checkLoad(){scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(obj.mesh,true);
assert(Math.abs(b.min.y-bot.point.y-.624)<.001,'cargo rests on deck');
assert(Math.abs((b.min.x+b.max.x)/2-bot.point.x)<.055);assert(Math.abs((b.min.z+b.max.z)/2-bot.point.z)<.055);}
checkLoad();
for(let i=0;i<24;i++){bot.update(1/60,true,()=>0,()=>true,()=>[goal],()=>false);checkLoad();}
const still=wheels.map(({pivot})=>pivot.rotation.x);bot.update(.1,false,()=>0,()=>true,()=>[],()=>false);
assert.deepEqual(wheels.map(({pivot})=>pivot.rotation.x),still);assert(!bot.lamp.visible);checkLoad();
const restored=new SmallCollector(scene,box,1),flat={mesh:new T.Group()};scene.add(flat.mesh);box(flat.mesh,0,0,0,.4,.044,.28,0xab9876);restored.restore(flat);
scene.updateMatrixWorld(true);assert(Math.abs(new T.Box3().setFromObject(flat.mesh,true).min.y-.624)<.001,'thin paper on deck after reload');
const low=new SmallCollector(scene,box,2,false);
for(const {pivot} of low.wheels){
 assert(pivot.children[0].geometry.index.count/3<=48,'low-poly fallback wheel');
 for(let t=0;t<16;t++){pivot.rotation.x=t*Math.PI/8;scene.updateMatrixWorld(true);
  assert(Math.abs(new T.Box3().setFromObject(pivot,true).min.y)<.006);}
}
const owner=new T.Group();scene.add(owner);const art=new RescueOwnerArt(owner,box);
let lifted=false;
for(let i=0;i<80;i++){art.pose(i/60,i/60,true);scene.updateMatrixWorld(true);
 for(const {boot} of art.legs){const y=new T.Box3().setFromObject(boot,true).min.y;assert(y>=-.001&&y<=.071,'owner foot floor '+y);lifted||=y>.025;}
}
assert(lifted);
art.pose(0,0,false);scene.updateMatrixWorld(true);
for(const {boot} of art.legs)assert(Math.abs(new T.Box3().setFromObject(boot,true).min.y)<.001);
const waving=art.arms[1].elbow.rotation.z;art.pose(0,.4,false);assert.notEqual(art.arms[1].elbow.rotation.z,waving);
const pet=new PetRescue(scene,box,new T.Group(),()=>true);pet.timer=0;pet.update(.02,()=>{},true);assert(pet.active&&pet.owner.visible);
const snapshot=pet.snapshot();
const other=new PetRescue(scene,box,new T.Group(),()=>true);other.restore(snapshot,true);assert(other.active);
assert(other.owner.position.distanceTo(pet.owner.position)<.001);
other.pickup();assert.equal(other.rescue(),other.reward);assert(other.owner.visible&&other.owner.getObjectByName('Sprechblase · Danke').visible);other.update(2.3,()=>{},true);assert(!other.owner.visible);
console.log('PASS: CC0 wheels ground/roll/block/pause, loaded cargo deck contact including thin paper and reload, owner grounded gait and waving elbow, pet rescue restore and payout');
for(const webgl of [false,true]){const bot=new SmallCollector(scene,box,3,webgl);const keys=['rack','heavy','drive','reach'];assert(keys.every(k=>!bot.cart.getObjectByName('Sammler · Upgrade '+k).visible));
 for(const key of keys){bot.upgrades[key]=true;bot.update(.02,false,()=>0,()=>true,()=>[],()=>false);for(const k of keys)assert.equal(bot.cart.getObjectByName('Sammler · Upgrade '+k).visible,bot.upgrades[k]);}
 scene.updateMatrixWorld(true);for(const key of keys){const g=bot.cart.getObjectByName('Sammler · Upgrade '+key),b=new T.Box3().setFromObject(g,true);assert(b.min.x>=bot.point.x-.54&&b.max.x<=bot.point.x+.54&&b.min.z>=bot.point.z-.585&&b.max.z<=bot.point.z+.585&&b.min.y>=0&&b.max.y<.624,'fixed upgrade art stays inside body and below the real load tray');if(webgl)assert(g.children.length<=2);}
 const item={mesh:new T.Group(),mass:1,volume:1};box(item.mesh,0,.1,0,.55,.2,.47,0x778888);assert(bot.restore(item));scene.add(item.mesh);scene.updateMatrixWorld(true);const cargo=new T.Box3().setFromObject(item.mesh,true);for(const k of keys)assert(!cargo.intersectsBox(new T.Box3().setFromObject(bot.cart.getObjectByName('Sammler · Upgrade '+k),true)));assert.equal(bot.capacity,2);assert.equal(bot.reach,1.55);
}
console.log('PASS four actual collector upgrade visibility states, both renderers, no extra collider size or cargo overlap');
