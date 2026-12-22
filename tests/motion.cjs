// Run with node tests/motion.cjs. Keep production timing and count actual sound triggers.
const assert=require('node:assert/strict');
const T=require('three');
const {buildSync}=require('esbuild');
const bundle=buildSync({stdin:{contents:`
 export {ResidueLine} from './residue-line';
 export {Sorter} from './sorter';
 export {PaperLine} from './paper-line';
`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',external:['three'],write:false});
const output={exports:{}};
new Function('exports','require','module',bundle.outputFiles[0].text)(output.exports,require,output);
const {ResidueLine,Sorter,PaperLine}=output.exports;
function box(parent,x,y,z,w,h,d,color){
 const m=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color}));
 m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m;
}
const parcel=material=>({mesh:new T.Group(),kind:material==='paper'?5:6,material,volume:1});
for(const dt of [1/30,1/60,1/120]){
 for(const material of ['paper','plastic']){
  const line=new ResidueLine(new T.Scene(),box,material,0,0,0xffb420);
  for(let i=0;i<3;i++)assert(line.receive(parcel(material)));
  assert(line.start());assert(!line.start());
  const sounds=[];let count=0,low=Infinity;
  for(let t=0;t<3;t+=dt){
   count+=line.update(dt,s=>sounds.push(s)).length;
   low=Math.min(low,line.ram.position.y);
   if(t>2.05&&material==='plastic')assert(line.queue.every(e=>e.mesh.scale.y<.3));
  }
  assert.deepEqual(sounds,['bin_heavy','tick_2']);assert.equal(count,3);
  assert.equal(line.ram.position.y,1.5);assert(Math.abs(low-.72)<1e-5);
 }
 const sorter=new Sorter(new T.Scene(),box);
 for(const material of ['metal','paper']){
  assert(sorter.load(parcel(material)));let clicks=0;
  for(let t=0;t<5;t+=dt){
   sorter.update(dt,()=>false,()=>clicks++);
   if(t>1&&t<1.4)assert.equal(sorter.vane.rotation.y,material==='metal'?Math.PI/2:0);
  }
  assert.equal(clicks,1);assert(sorter.blocked);
  sorter.update(dt,()=>true);assert(!sorter.blocked);
 }
 for(const count of [1,2,3]){
  const line=new PaperLine(new T.Scene(),new T.Vector3(),box);
  for(let i=0;i<count;i++)assert(line.put(parcel('paper')));
  assert(line.start(false));let sounds=0,completed=0,high=0;
  for(let t=0;t<2.2;t+=dt){
   completed+=line.update(dt,()=>sounds++).length;
   high=Math.max(high,line.drum.position.y);
  }
  assert.equal(completed,count);assert.equal(sounds,count);assert(high>1.13);
 }
 console.log('PASS: press stroke, release, audio cues, drum, sorting branches and jam at '+1/dt+' Hz');
}
