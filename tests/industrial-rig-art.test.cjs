const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},source=esbuild.buildSync({stdin:{contents:`
 export {Cart} from './cart';export {Utility} from './utility';
 export {IndustrialCrane} from './industrial-crane';export {ClawStation,BULK_LOAD} from './bulk-haul';
 export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',source)(api,require);
const {T,Cart,Utility,IndustrialCrane,ClawStation,BULK_LOAD}=api.exports;
const {Scene,Mesh,BoxGeometry,MeshLambertMaterial,Vector3,Box3}=T;
const geometry=new BoxGeometry(1,1,1);
const box=(parent,x,y,z,w,h,d,color)=>{const obj=new Mesh(geometry,new MeshLambertMaterial({color}));obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj;};
const scene=new Scene(),bounds=o=>new Box3().setFromObject(o,true),close=(a,b,tol=.0001)=>Math.abs(a-b)<tol;
const cart=new Cart(scene,box);cart.root.visible=true;cart.root.position.set(0,0,0);cart.root.rotation.y=0;
for(let yaw=0;yaw<Math.PI*2;yaw+=Math.PI/7)for(let roll=0;roll<Math.PI*2;roll+=Math.PI/16){
 for(const wheel of cart.wheels){wheel.rotation.y=yaw;wheel.rotation.x=roll;}
 cart.sync();
 for(let i=0;i<cart.wheels.length;i++){
  const wheel=cart.wheels[i],fork=cart.casterForks[i],wheelBox=bounds(wheel);
  assert(wheelBox.min.y>=-.0001&&wheelBox.min.y<.002,'grounded tyre');
  assert(wheelBox.max.y<.181,'caster remains entirely below underside of longitudinal frame (0.1835 m)');
  assert(close(fork.rotation.y,yaw)&&close(fork.rotation.x,0),'fork swivels, does not tumble');
  const topFork=bounds(fork.children[0]);assert(wheelBox.max.y<=topFork.min.y+.0001,'fixed steel fork stays above rotating rubber');
 }
}
const utility=new Utility(scene,box);utility.model.visible=true;utility.model.position.set(0,0,0);utility.model.rotation.y=0;utility.setBed(true);scene.updateMatrixWorld(true);
assert(utility.hasClawBed&&utility.cap===30);
const cab=bounds(utility.parkedVan),frontWall=bounds(utility.expandedBed.children[3]);
assert(cab.max.z<frontWall.min.z-.005,'cab no longer penetrates XL headboard');
assert(utility.setPickup(true)&&utility.cap===12);assert.equal(utility.pickupBody.children.filter(o=>o.name==='Rückleuchtengehäuse').length,2);
assert(utility.setPickup(false));utility.setBed(false);assert.equal(utility.cap,19);
for(const rig of [new IndustrialCrane(scene,box),new ClawStation(scene,box,BULK_LOAD,false)]){
 rig.panel.set(0,1.44,0);rig.heading=0;rig.slew=0;rig.reach=3.2;
 for(const h of [.75,1.8,2.9])for(const reach of [2,3.2,7.5])for(const yaw of [0,Math.PI/2,Math.PI]){
  rig.height=h;rig.reach=reach;rig.heading=yaw;rig.slew=.31;rig.updateRig();scene.updateMatrixWorld(true);
  const lead=rig.winchLead,leadEnd=lead.localToWorld(new Vector3(0,-.5,0)),drum=rig.turret.localToWorld(new Vector3(.54,2.408,.92));
  assert(leadEnd.distanceTo(drum)<.00001,'lead attached to drum at all reach and hoist states');
  const support=rig.turret.children.filter(o=>o.name==='Seiltrommel · Lagerbock');assert.equal(support.length,2);
  const center=rig.winch.position;
  assert(support.every(o=>close(o.position.y+o.scale.y/2,center.y)),'bearing center supports transverse drum');
  assert(rig.winch.children.filter(o=>o.name==='Seiltrommel · Wicklung').length===6);
  const pulley=rig.pulley.getWorldPosition(new Vector3());assert(pulley.distanceTo(new Vector3(rig.x,4.35,rig.z))<1e-6);
  assert(close(bounds(rig.cable).min.y,h),'hoisted tip unchanged');
 }
}
console.log('PASS: 1792 cart steering/roll combinations, caster frame clearance and separate forks; three yard cargo capacities, non-penetrating XL cab, two proper tail lamps; 54 hoist/reach/slew poses retain cable attachment and separate mounted winding drum');
