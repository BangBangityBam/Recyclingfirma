const assert=require('node:assert/strict'),esbuild=require('esbuild');
const source=esbuild.buildSync({stdin:{contents:`
export * from './paving';export * from './campus';export * from './street-finish';export * from './empire-campus';export * from './park-lot-finish';export * as T from 'three';export * from './simple-renderer';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const m={exports:{}};class Recorder{constructor(){this.fills=[];this.fillStyle='';}scale(){}translate(){}fillRect(){this.fills.push(this.fillStyle);}beginPath(){}moveTo(){}lineTo(){}closePath(){}fill(){this.fills.push(this.fillStyle);}stroke(){}save(){}restore(){}rotate(){}fillText(){}}
global.CanvasRenderingContext2D=Recorder;global.document={createElement:()=>({width:0,height:0,style:{},ctx:new Recorder(),getContext(){return this.ctx;}})};
new Function('module','require',source)(m,require);const A=m.exports,{T}=A;
const bounds=mark=>{const x=mark.points.filter((_,i)=>i%2===0),z=mark.points.filter((_,i)=>i%2===1);return{x:Math.min(...x),z:Math.min(...z),w:Math.max(...x)-Math.min(...x),d:Math.max(...z)-Math.min(...z)};};
const overlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.00001&&Math.min(a.z+a.d,b.z+b.d)-Math.max(a.z,b.z)>.00001;
for(const {s,islands,docks} of A.districts){
 const marks=A.groundPlan(s,islands,docks),xs=[.09,.5,.91].map(t=>s.lot.x+s.lot.w*t),zs=[.09,.5,.91].map(t=>s.lot.z+s.lot.d*t);
 const lanes=marks.filter(x=>x.kind==='road');assert.equal(lanes.length,6);
 assert(marks.findIndex(x=>x.kind==='road')>marks.map(x=>x.kind).lastIndexOf('road-shoulder'),'shoulders may not cross asphalt');
 for(const lane of lanes){const r=bounds(lane);assert(r.x>s.lot.x&&r.z>s.lot.z&&r.x+r.w<s.lot.x+s.lot.w&&r.z+r.d<s.lot.z+s.lot.d,'road stubs lead to fence');}
 const dashed=marks.filter(x=>x.kind==='lane-dash').map(bounds),crosswalks=marks.filter(x=>x.kind==='crosswalk').map(bounds);
 assert.equal(crosswalks.length,14,'two purposeful crossings, not stripes at every junction');
 for(const d of dashed){assert(!crosswalks.some(c=>overlap(d,c)),'centerline overlaps crossing');for(const x of xs)for(const z of zs)assert(!overlap(d,{x:x-3.55,z:z-3.55,w:7.1,d:7.1}),'dash through junction');}
 for(const d of docks.filter(x=>x.relocated)){
  const z=d.roadZ+Math.sign(d.z-d.roadZ)*3.2,throat={x:d.x-2.55,z:z-.05,w:5.1,d:.1};
  assert(!marks.filter(m=>m.kind==='edge-line'||m.kind==='perimeter-edge').map(bounds).some(b=>overlap(b,throat)),d.label+' white line across loading entrance');
 }
 const entry=marks.find(m=>m.kind==='entry-road');assert(entry);
 const r=bounds(entry);
 if(s.key==='industry')assert(r.x===s.lot.x&&r.z<=s.road.z&&r.z+r.d>=s.road.z+s.road.d);
 else assert(r.x<=s.road.x&&r.x+r.w>=s.road.x+s.road.w);
 assert(marks.some(m=>m.kind==='perimeter-curve'),'rounded loop edge');
 console.log(s.code, dashed.length,'complete dashes outside junctions, three clear loading throats and two crossings');
}
const group=new T.Group();
const all=A.PARK_PLOTS.map(p=>{
 const marks=A.parkLotPaint(p,p.status==='parking'?A.PARK_FLEET_SLOTS:[]);
 const surface=A.parkLotSurface(group,p,marks,true);
 assert(surface.material.map&&surface.material.map.image.ctx.fills.length>marks.length-1);
 const fallback=A.parkLotSurface(group,p,marks,false);
 assert.equal(fallback.userData.groundPaint.length,marks.length);
 const drive=marks.find(x=>x.kind==='driveway');assert(drive&&drive.z+drive.d===p.lot.z+p.lot.d);
 for(const green of marks.filter(m=>m.kind.startsWith('green-'))){assert(!overlap(green,p.apron),'plant strip crosses working apron');assert(!overlap(green,drive),'plant strip crosses driveway');}
 return marks;
});assert.equal(all.length,21);
for(const [i,p] of A.PARK_PLOTS.entries()){
 const d=A.parkDriveways()[i];
 assert(d.z+d.d===p.lot.z+p.lot.d&&d.d===3,'only south/working frontage has driveway');
 const front=A.PARK_ROADS.find(r=>r.w>r.d&&r.z===p.lot.z+p.lot.d);
 const rear=A.PARK_ROADS.find(r=>r.w>r.d&&r.z+r.d===p.lot.z);
 const f=A.streetGaps(front,A.PARK_ROADS,A.parkDriveways()),b=A.streetGaps(rear,A.PARK_ROADS,A.parkDriveways());
 assert(f.negative.some(([a,b])=>a<d.x&&b>d.x+d.w),'front edge is interrupted at driveway');
 assert(!b.positive.some(([a,b])=>a<p.entry.x&&b>p.entry.x),'rear wall has no bogus driveway');
 assert(!f.center.some(([a,b])=>a<p.entry.x&&b>p.entry.x),'center line incorrectly removed at private drive');
}
console.log('PASS all 21 plot surfaces visible in both renderers; planting and walking strips preserve truck aprons and real driveways');
