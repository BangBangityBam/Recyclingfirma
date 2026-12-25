const assert=require('node:assert/strict');
const path=require('node:path');
const esbuild=require('esbuild');
const bundled=esbuild.buildSync({
 stdin:{contents:"export {RatSystem} from './src/rats'; export {shiftFrom} from './src/shift-store'; export {selection} from './src/terminal'; export {Scene, Mesh, Group, BoxGeometry, MeshLambertMaterial} from 'three';",resolveDir:path.resolve(__dirname,'..'),loader:'ts'},
 bundle:true,write:false,format:'cjs',platform:'node',
 nodePaths:require.resolve.paths('three')
}).outputFiles[0].text;
const mod={exports:{}};
new Function('module','exports',bundled)(mod,mod.exports);
const {RatSystem,Scene,shiftFrom,selection,Mesh,Group,BoxGeometry,MeshLambertMaterial}=mod.exports;
const tick=1/60;
function fixture(path=0){
 const scene=new Scene(),rats=new RatSystem(scene),events={taken:[],escaped:[],follow:[],recovered:[],notes:[]};
 rats.next=path;rats.timer=0;
 let loot=[];
 const update=(frames=1)=>{
  for(let i=0;i<frames;i++)rats.update(tick,loot,
    id=>{events.taken.push(id);loot=loot.filter(l=>l.id!==id);return true;},
    id=>events.escaped.push(id),(id,x,z)=>events.follow.push({id,x,z}),
    (id,x,z)=>events.recovered.push({id,x,z}),text=>events.notes.push(text));
 };
 return {rats,events,scene,update,offer:(...items)=>{loot=items}};
}
function waitForCarry(f){
 for(let i=0;i<300&&f.rats.carriedLoot().length===0;i++)f.update();
 assert.equal(f.rats.carriedLoot().length,1);
 return f.rats.carriedLoot()[0];
}
{
 const f=fixture();
 f.offer({id:7,x:-6.2,z:7.1});
 const piece=waitForCarry(f);
 const calls=f.events.follow.length, rat=f.rats.rats[0];
 assert.equal(piece.id,7);
 assert.equal(f.rats.retrieve(7,()=>false),false);
 assert.equal(f.rats.carriedLoot().length,1);
 assert.equal(f.rats.retrieve(7,()=>true),true);
 assert.equal(f.rats.retrieve(7,()=>{throw Error('duplicate retrieve');}),false);
 assert.equal(f.rats.carriedLoot().length,0);
 assert.equal(rat.frightened,true);
 f.offer({id:8,x:piece.x,z:piece.z}); // tempting nearby second item must be ignored.
 f.update(180);
 assert.equal(f.rats.rats.length,0);
 assert(Math.hypot(rat.root.position.x+7.9,rat.root.position.z-8.67)<.25);
 assert.deepEqual(f.events.taken,[7]);
 assert.equal(f.events.follow.length,calls);
 assert.deepEqual(f.events.escaped,[]);
 assert.deepEqual(f.events.recovered,[]);
 assert.equal(f.rats.steals,0);
 assert.equal(f.rats.caught,0);
}
{
 const f=fixture(2);
 assert.equal(f.rats.placeTrap(-27,12),false);
 f.rats.setTrap(true,null);
 assert.equal(f.rats.trapPlacement,null);
 assert.equal(f.rats.placeTrap(NaN,0),false);
 assert.equal(f.rats.placeTrap(-27.5,12.4,.3),true);
 assert.deepEqual(f.rats.trapPlacement,{x:-27.5,z:12.4,yaw:.3});
 f.rats.setTrap(true); // unrelated upgrade doesn't reset location
 assert.equal(f.rats.trapPlacement.x,-27.5);
 f.offer({id:9,x:-25.7,z:12.4});
 f.update(300);
 assert.deepEqual(f.events.taken,[9]);
 assert.equal(f.events.recovered.length,1);
 assert.equal(f.events.recovered[0].id,9);
 assert.deepEqual(f.events.escaped,[]);
 assert.equal(f.rats.caught,1);
 assert.equal(f.rats.takeTrap(),true);
 assert.equal(f.rats.trapPlacement,null);
 f.rats.setTrap(true);
 assert.equal(f.rats.trapPlacement,null);
}
{
 const starts=[];
 for(let i=0;i<4;i++){
  const f=fixture(i),scene=f.scene;
  assert.equal(scene.children.filter(n=>n.name==='Rattengully').length,3);
  assert.equal(scene.children.filter(n=>n.name==='Rattenwandloch').length,1);
  f.offer({id:10,x:-6,z:7});
  f.update();
  const rat=f.rats.rats[0];
  starts.push([rat.root.position.x,rat.root.position.z].map(n=>n.toFixed(1)).join(','));
 }
 assert.equal(new Set(starts).size,4);
}
{
 // Old caller still has a functioning default trap and a false unlock removes it.
 const f=fixture();
 f.rats.setTrap(true);
 f.offer({id:3,x:-6.2,z:7.1});
 f.update(300);
 assert.equal(f.events.recovered.length,1);
 assert.equal(f.events.escaped.length,0);
 f.rats.setTrap(false);
 assert.equal(f.rats.trapPlacement,null);
}
{
 const pose=[0,0,0],shift={v:1,items:[['invalid',1,0,0,0],['loose',5,0,0,0],['hand',1,0,0,0,1],['loose',0,0,0,0]],player:pose,utility:pose,cart:pose};
 assert.deepEqual(shiftFrom(shift).ratRecoveryRows,[]);
 assert.deepEqual(shiftFrom({...shift,ratRecoveryRows:[0,1,2,2,10,2.5]}).ratRecoveryRows,[1]);
 // Same reusable outline pool changes from normal gold to recovered mint.
 const scene=new Scene(),piece=new Group();
 piece.add(new Mesh(new BoxGeometry(1,1,1),new MeshLambertMaterial()));
 const paint=selection(scene,true);paint(piece);
 assert.equal(scene.children.length,2);assert.equal(scene.children[0].material.color.getHex(),0xffcf28);
 paint(piece,true);
 assert.equal(scene.children.length,2);assert.equal(scene.children[0].material.color.getHex(),0x48efad);
 assert.equal(scene.children[1].material.color.getHex(),0xb6ffe2);
 paint();assert(scene.children.every(o=>!o.visible));
 const canvas=selection(scene,false);canvas(piece,true);assert.equal(scene.userData.focus,piece);assert.equal(scene.userData.focusRecovered,true);
 canvas();assert.equal(scene.userData.focusRecovered,false);
}
console.log('PASS: manual rat retrieval, rejected transfer, frightened return/no retarget, movable trap and one payout, four independent entries, legacy trap');
