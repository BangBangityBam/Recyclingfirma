const assert=require('node:assert/strict'), esbuild=require('esbuild');
const api={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:`
 export * from './empire-campus';
 export {outsideSpace} from './customer-world';
 export {yardInside} from './yard';
 export {shiftFrom} from './shift-store';
 export {ROAD_VEHICLES} from './road-fleet';
 `,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api,require);
const {PARK,PARK_ACCESS_X,PARK_PLOTS,PARK_ROADS,PARK_OFFICE,PARK_BUILDINGS,PARK_TERMINALS,STOCK_BAYS,PARK_STOCK_RACKS,parkSurface,parkBlocked,outsideSpace,yardInside,shiftFrom,ROAD_VEHICLES}=api.exports;
assert.equal(PARK_PLOTS.length,21);
assert.equal(new Set(PARK_PLOTS.map(p=>p.id)).size,21);
const overlap=(a,b)=>a.x<b.x+b.w-1e-5&&a.x+a.w>b.x+1e-5&&a.z<b.z+b.d-1e-5&&a.z+a.d>b.z+1e-5;
for(const a of PARK_PLOTS){
 for(const b of PARK_PLOTS)if(a!==b)assert(!overlap(a.lot,b.lot));
 for(const r of PARK_ROADS)assert(!overlap(a.lot,r),'plot extends into roadway');
 assert(a.apron.d>=30,'turning apron too short');
 assert(!overlap(a.apron,a.building));
 assert(parkSurface(a.entry.x,a.entry.z+4));
 assert(!yardInside(a.entry.x,a.entry.z+4,true,.3,true,false),'locked industry bypass');
}
for(const a of PARK_ROADS)for(const b of PARK_ROADS)if(a!==b)assert(!overlap(a,b),'stacked roadway surfaces');
assert.equal(PARK_BUILDINGS.length,20);assert.equal(PARK_TERMINALS.length,4);
const roadOk=(x,z,yaw,s)=>{
 const c=Math.cos(yaw),sn=Math.sin(yaw);
 for(const u of [-s.width/2,0,s.width/2])for(const v of [-s.depth/2,0,s.depth/2]){
  const X=x+c*u+sn*v,Z=z-sn*u+c*v;
  assert.equal(outsideSpace(X,Z,.09),true,'vehicle swept point '+[X,Z]);
 }
};
let samples=0;
for(const spec of Object.values(ROAD_VEHICLES)){
 // Run the original highway transition and each new road junction with
 // the four real vehicle footprints, including intersections at any yaw.
 for(let z=7.5;z>=PARK.z;z-=.5){roadOk(PARK_ACCESS_X,z,0,spec);samples++;}
 for(let row=0;row<=PARK.rows;row++){
  const z=PARK.z+row*PARK.dz;
  for(let x=PARK.x;x<=PARK.x+PARK.cols*PARK.dx;x+=.5){roadOk(x,z,Math.PI/2,spec);samples++;}
  for(let col=0;col<=PARK.cols;col++)for(let i=0;i<24;i++){roadOk(PARK.x+col*PARK.dx,z,i*Math.PI/12,spec);samples++;}
 }
 for(const p of PARK_PLOTS){
  const x=p.entry.x,z=p.lot.z+p.lot.d;
  // 12m road to a broad staging apron, no building or terminal in drive lane.
  for(let dz=0;dz<=9;dz+=.5){roadOk(x,z-dz,0,spec);samples++;}
 }
}
for(const [id,b] of Object.entries(STOCK_BAYS)){for(const x of [-5,0,5])for(const z of [-5,0,5])assert(outsideSpace(b.x+x,b.z+z,.1),'stock bay '+id+' blocked');}
for(const r of PARK_STOCK_RACKS)assert(parkBlocked(r.x,r.z,.1));
for(const b of PARK_BUILDINGS){assert(parkBlocked(b.x,b.z,.1));assert.equal(outsideSpace(b.x,b.z,.1),false);}
const p=PARK_PLOTS[1].entry;const saved=shiftFrom({v:1,items:[['loose',0,p.x,.4,p.z]],player:[p.x,p.z,0],cart:[p.x,p.z+8,0],utility:[p.x,p.z+12,0]});
assert.equal(saved.items.length,1);assert.deepEqual(saved.player,[p.x,p.z,0]);
console.log('PASS: 21 non-overlapping plots, 31m+ loading aprons, '+samples+' real vehicle footprint samples, 4 existing production terminals, 1 administration, gates and distant save coordinates');
