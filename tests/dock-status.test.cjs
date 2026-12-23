const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
export * from './dock-status';
export {Group,Box3} from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {dockStatus,buildDockIndicator,Group,Box3}=api.exports;
const base={stock:0,accepted:0,active:false,processing:false,progress:0,wait:0,waitTotal:12,blocked:false,arrivalRemaining:0};
assert.equal(dockStatus(base).delivery.label,'BEREIT');
assert.equal(dockStatus({...base,blocked:true}).delivery.label,'GESPERRT');
assert.equal(dockStatus({...base,stock:2}).delivery.detail,'Fläche belegt');
assert.equal(dockStatus({...base,wait:5.4}).delivery.detail,'6 s');
assert.equal(dockStatus({...base,wait:6}).delivery.progress,.5);
assert.equal(dockStatus({...base,stock:4,arrivalRemaining:.55}).delivery.label,'LIEFERUNG');
assert.equal(dockStatus({...base,stock:4,arrivalRemaining:.55}).delivery.progress,.5);
assert.equal(dockStatus({...base,stock:3}).work.label,'GESTÖRT');
assert.equal(dockStatus({...base,stock:3,accepted:2}).work.label,'START');
assert.equal(dockStatus({...base,active:true}).work.detail,'Material fehlt');
assert.equal(dockStatus({...base,stock:3,accepted:2,active:true}).work.detail,'Teile setzen');
assert.equal(dockStatus({...base,stock:3,accepted:2,active:true,processing:true,progress:.42}).work.detail,'42 %');
for(const webgl of [true,false]){
 const root=new Group(),update=buildDockIndicator(root,2.5,0,'LIEFERUNG',webgl,-.18),stand=root.children[0];
 const state=dockStatus({...base,arrivalRemaining:.55}).delivery;
 update(state,0);
 assert.equal(stand.userData.status,'LIEFERUNG');
 const lamp=stand.getObjectByName('Statusleuchte'),before=lamp.material.color.getHex();
 const bars=stand.children.filter(m=>m.name==='Fortschritt');assert.equal(bars.length,2);assert.equal(bars[0].scale.x,.365);
 update(state,.21);assert.notEqual(lamp.material.color.getHex(),before,'actual animated lamp');
 update(dockStatus({...base,blocked:true}).delivery,1);assert.equal(stand.userData.status,'GESPERRT');
 assert.equal(bars[0].scale.x,.004);
 // Support chain begins inside the console top at 1.40, board and lamp contact.
 root.updateMatrixWorld(true);const bounds=stand.children.slice(0,5).map(m=>new Box3().setFromObject(m));
 assert(bounds[1].max.x<2.84,'status screen does not enter the ramp pillar');
 assert(bounds[0].max.x>2.24,'neck seats inside the original console top');
 assert(bounds[0].min.y<1.40&&bounds[0].max.y>=bounds[1].min.y);
 for(let i=1;i<bounds.length;i++)assert(bounds[i].min.y<=bounds[i-1].max.y+.001);
}
console.log('PASS: real state precedence, exact cooldown/operation labels, progress motion, pulse and supported console assembly in both render modes');
