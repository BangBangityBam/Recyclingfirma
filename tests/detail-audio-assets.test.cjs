const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('esbuild');
const build=esbuild.buildSync({entryPoints:['src/mix.ts'],bundle:true,platform:'node',format:'cjs',write:false});
const m={exports:{}};new Function('module','exports',build.outputFiles[0].text)(m,m.exports);
const mix=new m.exports.Mix();
const names=['vehicle_tire','crane_drive','crane_hoist','crane_slew','claw_contact','claw_release',
 ...Array.from({length:4},(_,n)=>'asphalt_step_'+n),...Array.from({length:4},(_,n)=>'scrap_step_'+n),'robot_drive','robot_pickup','robot_drop'];
assert.equal(mix.names.length,50);assert.equal(new Set(mix.names).size,50);
for(const key of mix.names)assert(fs.existsSync('dist/audio/'+key+'.wav'),'missing '+key);
for(const [i,key] of names.entries()){
 assert(mix.names.includes(key),'manifest omission: '+key);
 const data=fs.readFileSync('dist/audio/'+key+'.wav');
 assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WAVE');
 assert.equal(data.readUInt16LE(20),1,'PCM');assert.equal(data.readUInt16LE(22),1,'mono');
 assert.equal(data.readUInt32LE(24),24000);assert.equal(data.readUInt16LE(34),16);
 assert.equal(data.toString('ascii',36,40),'data');
 const samples=[];for(let offset=44;offset<data.length;offset+=2)samples.push(data.readInt16LE(offset)/32768);
 const expected=[3.2,3.2,2.4,2.4,.45,.45,.36,.36,.36,.36,.36,.36,.36,.36,3.2,.32,.30][i];
 assert(Math.abs(samples.length/24000-expected)<.001);
 let peak=0,rms=0;for(const s of samples){peak=Math.max(peak,Math.abs(s));rms+=s*s;}
 rms=Math.sqrt(rms/samples.length);assert(peak<.8&&rms>.005&&rms<.09,'levels '+key);
 const seam=Math.abs(samples[0]-samples.at(-1));if(i<4||key==='robot_drive'){
  const derivatives=samples.slice(1).map((s,i)=>Math.abs(s-samples[i])).sort((a,b)=>a-b);
  assert(seam<derivatives[Math.floor(derivatives.length*.99)],'loop seam '+key);
 }else assert(samples[0]===0&&samples.at(-1)===0,'one-shot click '+key);
}
console.log('PASS: all 50 unique WAV assets present, 17 additional mono PCM clips correctly bounded and loop seams continuous / one-shot fades to zero');
