const assert=require('node:assert/strict');
const esbuild=require('esbuild');
const {runInNewContext}=require('node:vm');
const mod={exports:{}};
const code=esbuild.buildSync({entryPoints:['src/soundtrack.ts'],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text;
runInNewContext(code,{module:mod,exports:mod.exports});
const {Soundtrack}=mod.exports;
let plays=0,pauses=0;
const media={paused:true,currentTime:42,play(){this.paused=false;plays++;return Promise.resolve()},pause(){this.paused=true;pauses++}};
const music=new Soundtrack(()=>media);
music.setVolume(.23);assert.equal(plays,0);
music.start();assert.equal(plays,1);assert.equal(media.src,'./audio/music.mp3');assert(media.loop);assert.equal(media.volume,.23);
music.setMuted(true);assert.equal(pauses,1);assert.equal(media.volume,0);
music.setMuted(false);assert.equal(plays,2);assert.equal(media.currentTime,42);assert.equal(media.volume,.23);
music.setVisible(false);assert(media.paused);music.setVisible(true);assert.equal(plays,3);
music.setVolume(0);assert(media.paused);music.setVolume(.5);assert.equal(media.volume,.5);assert.equal(plays,4);
music.setVolume(1.5);assert.equal(media.volume,1);music.setVolume(-.5);assert.equal(media.volume,0);
music.start();assert.equal(plays,4);assert(media.paused);
const gainCalls=[],ctx={currentTime:12,destination:{},createGain:()=>({gain:{value:0,setTargetAtTime(...v){gainCalls.push(v)}},connect(){}}),createMediaElementSource:()=>({connect(){}})};
let connected=0;
const m2={paused:true,play(){connected++;this.paused=false;return Promise.resolve()},pause(){this.paused=true}};
const web=new Soundtrack(()=>m2);web.setVolume(.18);web.start(ctx);assert.equal(connected,1);assert.equal(gainCalls.at(-1)[0],.18);web.setMuted(true);assert.equal(gainCalls.at(-1)[0],0);assert(m2.paused);
console.log('PASS: soundtrack independent volume, mute, hidden tab, no restart, zero volume, Web Audio gain, loop');

const {MUSIC_TRACKS,musicChoice}=mod.exports;
const fs=require('node:fs'),html=fs.readFileSync('dist/index.html','utf8'),credits=fs.readFileSync('dist/audio/AUDIO-CREDITS.txt','utf8');
for(const track of MUSIC_TRACKS){assert(html.includes('value="'+track.id+'"'));assert(credits.includes(track.title));assert(fs.statSync('dist/'+track.src.slice(2)).size>1000000);}
assert(html.includes('value="rotation"'));
assert.equal(MUSIC_TRACKS.length,4);
assert.equal(musicChoice('not-a-track'),'backed-vibes');assert.equal(musicChoice(null),'backed-vibes');
async function switches(){
 let created=0,plays=0,pauses=0,loads=0;const names=[];
 const el={paused:true,ended:false,currentTime:0,play(){this.paused=false;plays++;return Promise.resolve()},pause(){this.paused=true;pauses++;},load(){this.ended=false;this.currentTime=0;loads++;}};
 const player=new Soundtrack(()=>{created++;return el;},name=>names.push(name));
 player.setTrack('bossa-antigua');assert.equal(created,0);
 player.start();await Promise.resolve();assert.equal(created,1);assert.match(el.src,/bossa-antigua/);assert.equal(plays,1);assert(el.loop);
 el.currentTime=31;player.setVolume(.27);player.setTrack('bossa-antigua');assert.equal(loads,0);assert.equal(el.currentTime,31);
 player.setTrack('lobby-time');assert.equal(created,1);assert.equal(loads,1);assert.equal(plays,2);assert.equal(el.currentTime,0);
 player.setMuted(true);assert(el.paused);player.setTrack('funkorama');assert.equal(plays,2);assert(el.paused);assert.match(el.src,/funkorama/);
 player.setMuted(false);assert.equal(plays,3);
 player.setTrack('rotation');assert(!el.loop);assert.equal(loads,2);
 el.ended=true;el.paused=true;el.onended();assert.equal(player.title,'Backed Vibes');assert.equal(loads,3);assert.equal(plays,4);assert.equal(names.at(-1),'Backed Vibes');
 el.onended();assert.equal(loads,3,'stale end event ignored');
 for(const [i,track] of MUSIC_TRACKS.entries()){
  if(i===0)continue;
  el.ended=true;el.paused=true;el.onended();assert.equal(player.title,track.title);
 }
 player.setVisible(false);const count=plays;
 el.ended=true;el.onended();assert.equal(player.title,'Backed Vibes');assert(el.paused);assert.equal(plays,count);
 player.setVisible(true);assert.equal(plays,count+1);
 player.setTrack('invalid-file-path');assert.equal(player.choice,'backed-vibes');assert(el.loop);
 // Rejected play promises must not create a second media element or wedge retries.
 let reject;let attempts=0;
 const blocked={paused:true,ended:false,play(){attempts++;return new Promise((_,r)=>{reject=r;});},pause(){this.paused=true;},load(){}};
 const pending=new Soundtrack(()=>blocked);pending.start();pending.retry();assert.equal(attempts,1);
 reject(Error('autoplay'));await Promise.resolve();await Promise.resolve();pending.retry();assert.equal(attempts,2);
 pending.setTrack('lobby-time');assert.equal(attempts,3);
 pending.setMuted(true);assert(blocked.paused);
 console.log('PASS: four tracks, old settings fallback, single-element switching, rotation/loop, quiet hidden/muted switching, no stale ended events, autoplay retry');
}
switches().catch(error=>{console.error(error);process.exitCode=1;});
