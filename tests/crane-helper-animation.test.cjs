const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},source=esbuild.buildSync({stdin:{contents:`
 export {IndustrialCrane} from './industrial-crane';
 export {ClawStation,BULK_LOAD} from './bulk-haul';
 export {YardHelper} from './yard-helper';
 export * as T from 'three';
`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',source)(api,require);
const {T,IndustrialCrane,ClawStation,BULK_LOAD,YardHelper}=api.exports;
const {Scene,Mesh,BoxGeometry,MeshLambertMaterial,Vector3,Box3}=T;
const geometry=new BoxGeometry(1,1,1);
function box(parent,x,y,z,w,h,d,color){
 const obj=new Mesh(geometry,new MeshLambertMaterial({color}));obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj;
}
const scene=new Scene(),crane=new IndustrialCrane(scene,box),claw=new ClawStation(scene,box,BULK_LOAD);
const clear=()=>true, close=(a,b,eps=.0001)=>Math.abs(a-b)<eps;
for(const rig of [crane,claw]){
 const outer=rig.boomOuter,inner=rig.boomInner,glass=rig.cabGlass,cable=rig.cable,winch=rig.winch;
 assert(glass.visible);rig.setCabView(true);assert(!glass.visible);
 const levers=rig.controlLevers,grips=levers.map(l=>l.children.find(x=>x.name.startsWith('Kranfahrer · Griff')));
 assert(levers.length===2&&grips.every(g=>g.visible));
 const cam=new T.PerspectiveCamera(62,16/9,.09,100);
 let handChecks=0;
 for(const reach of [2,3,5.8,7.5])for(const boom of [false,true]){
  rig.reach=reach;rig.boomMode=boom;rig.updateRig();
  for(const steer of [-1,0,1]){rig.move(.06,steer,0,clear,false);rig.camera(cam);cam.updateMatrixWorld(true);scene.updateMatrixWorld(true);
   for(const [i,g] of grips.entries()){
    const contact=g.getObjectByName('Handfläche mit Handrückenschutz').getWorldPosition(new Vector3()),local=levers[i].worldToLocal(contact.clone());
    assert(Math.abs(local.y-.263)<1e-6&&Math.abs(local.z-.014)<1e-6,'palm tied to real lever knob');
    const ndc=contact.clone().project(cam);assert(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1&&ndc.z>-1&&ndc.z<1,'grip actually visible in cab '+JSON.stringify(ndc.toArray()));handChecks++;
   }
  }
 }
 assert(handChecks===48);rig.setCabView(false);assert(glass.visible&&grips.every(g=>!g.visible));
 for(const reach of [2,3,5.8,7.5])for(const heading of [-Math.PI/2,0,1.9]){
  rig.heading=heading;rig.slew=.36;rig.reach=reach;rig.height=1.9;rig.updateRig();scene.updateMatrixWorld(true);
  const end=rig.pulley.getWorldPosition(new Vector3());
  assert(close(end.x,rig.x)&&close(end.z,rig.z)&&close(end.y,4.35),'pulley equals physical hook axis');
  const capEnd=rig.boomRig.localToWorld(new Vector3(0,0,inner.position.z+inner.scale.z/2));
  assert(capEnd.distanceTo(end)<.0001,'telescope reaches the pulley');
  assert(outer.position.z+outer.scale.z/2>inner.position.z-inner.scale.z/2,'overlapping telescopic stages');
  const bounds=new Box3().setFromObject(cable,true);
  assert(close(bounds.min.y,rig.height)&&close(bounds.max.y,4.35),'rope connects load to pulley');
  for(const wheel of rig.wheels)assert(Math.abs(new Box3().setFromObject(wheel,true).min.y)<.003,'tire floor contact');
 }
 const short=rig.boomInner.scale.z;
 rig.reach=2;rig.updateRig();assert(short>rig.boomInner.scale.z+3,'inner profile extends instead of stretching body');
 const oldWinch=winch.rotation.x;rig.move(.08,0,0,clear,true);assert.notEqual(winch.rotation.x,oldWinch,'winch turns on hoist motion');
 rig.boomMode=false;rig.speed=0;
 const wheel0=rig.wheels[0],wheel3=rig.wheels[3],a=wheel0.rotation.x,b=wheel3.rotation.x;
 rig.move(.08,0,-1,()=>false,false);assert.equal(wheel0.rotation.x,a,'blocked motion cannot spin tires');
 rig.move(.08,1,0,clear,false);assert((wheel0.rotation.x-a)*(wheel3.rotation.x-b)<0,'pivot turns rotate opposite sides');
}
const initial=claw.jaws[0].pivot.rotation.z;
claw.closed=true;claw.sync();
assert.equal(claw.jaws[0].pivot.rotation.z,initial,'claw must not snap to target');
claw.move(.05,0,0,clear,true);const intermediate=claw.jaws[0].pivot.rotation.z;
for(let i=0;i<12;i++)claw.move(.05,0,0,clear,true);
const shut=claw.jaws[0].pivot.rotation.z;assert(Math.abs(shut)<Math.abs(intermediate)&&Math.abs(intermediate)<Math.abs(initial));
claw.closed=false;claw.sync();for(let i=0;i<12;i++)claw.move(.05,0,0,clear,false);
assert(close(claw.jaws[0].pivot.rotation.z,initial));
const helper=new YardHelper(scene,box);
helper.root.visible=true;helper.restoreProgress(2);
const leg0=helper.legs[0],leg1=helper.legs[1];
let raised=false,opposed=false;
for(let i=0;i<70;i++){
 helper.update(1/60,true,()=>[],()=>false);
 scene.updateMatrixWorld(true);
 for(const leg of helper.legs){
  const foot=new Box3().setFromObject(leg.boot,true);
  assert(foot.min.y>=-.002&&foot.min.y<=.16,'no floating or penetrating feet '+foot.min.y);
  raised||=foot.min.y>.05;
 }
 opposed||=Math.abs(leg0.hip.rotation.x-leg1.hip.rotation.x)>.35;
}
assert(raised&&opposed,'articulated opposite gait');
const load={mesh:new Mesh(geometry,new MeshLambertMaterial())};helper.restoreCargo(load);
helper.update(1/60,false,()=>[],()=>false);scene.updateMatrixWorld(true);
for(const leg of helper.legs)assert(Math.abs(new Box3().setFromObject(leg.boot,true).min.y)<.002,'paused helper stands grounded');
assert(helper.arms.every(a=>a.shoulder.rotation.x>.7&&a.elbow.rotation.x>.4),'hands bend to hold cargo');
assert(close(load.mesh.position.y,1.12),'old logical cargo position unchanged');
console.log('PASS: telescope geometry, pulley/hook alignment, rope, winch, actual imported tyres, blocked and pivot roll, animated claw, cabin glass, opposite grounded helper gait and cargo');
