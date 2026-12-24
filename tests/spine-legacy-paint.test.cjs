const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}};new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './wayfinding';export * from './production-yards';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api,require);
const {T,laneDashes,depotSpineDashes,industrySpineDashes,DEPOT_LEGACY,BULK_LEGACY,INDUSTRY_OLD}=api.exports;
const box=(p,x,y,z,w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;};
let checks=0;
for(const depot of [true,false])for(const bulk of [true,false])for(const industry of [true,false]){
 const root=new T.Group(),d=depotSpineDashes({depot,bulk}),c=industrySpineDashes(industry);
 laneDashes(root,box,6.85,d);laneDashes(root,box,6.85,c);
 const gaps=[[41.15,47.25]];
 if(!depot)gaps.push([DEPOT_LEGACY.park.x-1.875,DEPOT_LEGACY.park.x+1.875]);
 if(!bulk)gaps.push([BULK_LEGACY.park.x-1.575,BULK_LEGACY.park.x+1.575]);
 if(!industry)gaps.push([INDUSTRY_OLD.mix.x-2.325,INDUSTRY_OLD.mix.x+2.325],[INDUSTRY_OLD.steel.x-1.5,69.6]);
 for(const mark of root.children){
  const l=mark.position.x-mark.scale.x/2,r=mark.position.x+mark.scale.x/2;
  assert(gaps.every(([a,b])=>r<=a||l>=b),'paint crossed actual old pad');
  assert([...d,...c].some(([a,b])=>l>=a-1e-8&&r<=b+1e-8),'dash crosses section boundary');
  checks++;
 }
 if(industry)assert(root.children.some(m=>m.position.x>65&&m.position.x<69),'new layout should not retain outdated road gap');
}
console.log('PASS: 8 production-layout combinations, '+checks+' full-width paint marks avoid actual loading pads; no stale gaps for relocated stations');
