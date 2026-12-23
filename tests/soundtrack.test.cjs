const assert=require('node:assert/strict');
const esbuild=require('esbuild');
const {runInNewContext}=require('node:vm');
const fs=require('node:fs');
const mod={exports:{}};
const code=esbuild.buildSync({entryPoints:['src/soundtrack.ts'],bundle:true,format:'cjs',platform:'node',write:false}).outputFiles[0].text;
runInNewContext(code,{module:mod,exports:mod.exports});
const {Soundtrack,MUSIC_TRACKS,musicChoice}=mod.exports;
const html=fs.readFileSync('dist/index.html','utf8'),credits=fs.readFileSync('dist/audio/AUDIO-CREDITS.txt','utf8');
for(const track of MUSIC_TRACKS){assert(html.includes('value="'+track.id+'"'));assert(credits.includes(track.title));assert(fs.statSync('dist/'+track.src.slice(2)).size>100000);}
assert(html.includes('value="rotation"'));
const manifest=JSON.parse(fs.readFileSync('art/soundtrack-sources.json','utf8'));
const seconds=manifest.reduce((sum,t)=>sum+t.end-t.cue-4,0);assert(seconds>=3600&&seconds<=7200);assert.equal(MUSIC_TRACKS.length,manifest.length);
assert.equal(musicChoice('not-a-track'),'bossa-antigua');assert.equal(musicChoice(null),'bossa-antigua');
const make=()=>({paused:true,ended:false,currentTime:0,duration:400,plays:0,loads:0,play(){this.paused=false;this.plays++;return Promise.resolve()},pause(){this.paused=true},load(){this.ended=false;this.currentTime=0;this.loads++;}});
async function run(){
 const media=[],titles=[];
 const music=new Soundtrack(()=>{const a=make();media.push(a);return a;},title=>titles.push(title));
 music.setVolume(.23);assert.equal(media.length,0);
 music.start();await Promise.resolve();const [a,b]=media;
 assert.equal(media.length,2);assert.equal(a.src,'./audio/music-bossa-antigua.mp3');assert(!a.loop);assert.equal(a.volume,.23);assert(!a.paused);assert(b.paused);assert.equal(b.src,undefined);
 a.currentTime=42;music.setMuted(true);assert(a.paused);assert.equal(a.volume,0);
 music.setMuted(false);assert(!a.paused);assert.equal(a.currentTime,42);assert.equal(a.volume,.23);
 music.setVisible(false);assert(a.paused);music.setVisible(true);assert(!a.paused);
 music.setVolume(0);assert(a.paused);music.setVolume(.5);assert.equal(a.volume,.5);
 music.setTrack('funkorama');assert.match(a.src,/funkorama/);assert.equal(music.title,'Funkorama');
 a.currentTime=31;music.setVolume(.27);music.setTrack('funkorama');assert.equal(a.currentTime,31);
 music.setTrack('rotation');assert.equal(a.currentTime,31);
 a.currentTime=MUSIC_TRACKS.find(t=>t.src===a.src).end-17;a.ontimeupdate();assert.equal(b.preload,'auto');assert(b.paused);assert(b.src);
 a.currentTime=MUSIC_TRACKS.find(t=>t.src===a.src).end-4;a.ontimeupdate();assert(!b.paused);assert.equal(a.volume,.27);assert.equal(b.volume,0);
 b.currentTime=MUSIC_TRACKS.find(t=>t.src===b.src).cue+2;b.ontimeupdate();assert(Math.abs(a.volume-.27*Math.SQRT1_2)<1e-6);assert(Math.abs(b.volume-.27*Math.SQRT1_2)<1e-6);
 music.setMuted(true);assert(a.paused&&b.paused);assert.equal(a.volume,0);assert.equal(b.volume,0);
 music.setMuted(false);assert(!a.paused&&!b.paused);assert.equal(b.currentTime,MUSIC_TRACKS.find(t=>t.src===b.src).cue+2);
 music.setVisible(false);assert(a.paused&&b.paused);music.setVisible(true);assert(!a.paused&&!b.paused);
 b.currentTime=MUSIC_TRACKS.find(t=>t.src===b.src).cue+4;b.ontimeupdate();assert(a.volume<1e-8);assert.equal(b.volume,.27);
 const nextSrc=b.src;a.ended=true;a.paused=true;a.onended();assert.equal(b.src,nextSrc);assert.equal(music.title,MUSIC_TRACKS.find(t=>t.src===nextSrc).title);
 a.onended();assert.equal(music.title,MUSIC_TRACKS.find(t=>t.src===nextSrc).title);
 const seen=new Set([music.title]);let active=b,idle=a;
 for(let i=1;i<MUSIC_TRACKS.length;i++){
   active.currentTime=MUSIC_TRACKS.find(t=>t.src===active.src).end-4;active.ontimeupdate();assert(!idle.paused);
   idle.currentTime=MUSIC_TRACKS.find(t=>t.src===idle.src).cue+4;idle.ontimeupdate();assert(idle.volume>.26);active.ended=true;active.paused=true;active.onended();
   [active,idle]=[idle,active];
   assert(!seen.has(music.title));seen.add(music.title);
 }
 assert.equal(seen.size,MUSIC_TRACKS.length);
 music.setTrack('bossa-antigua');assert.match(active.src,/bossa-antigua/);assert(idle.paused);
 assert.equal(media.length,2);
 const gains=[],ctx={currentTime:12,destination:{},createGain:()=>({gain:{value:0,setTargetAtTime(...v){gains.push(v)}},connect(){}}),createMediaElementSource:()=>({connect(){}})};
 const webMedia=[];const web=new Soundtrack(()=>{const a=make();webMedia.push(a);return a;});
 web.setVolume(.18);web.start(ctx);assert(gains.some(g=>g[0]===.18));web.setMuted(true);assert.equal(gains.at(-1)[0],0);assert(webMedia.every(x=>x.paused));
 // Rejected autoplay does not wedge retries.
 let reject,attempts=0;const blocked=make();blocked.play=()=>{attempts++;return new Promise((_,r)=>{reject=r;})};
 let created=0;const pending=new Soundtrack(()=>created++===0?blocked:make());pending.start();pending.retry();assert.equal(attempts,1);reject(Error('autoplay'));await Promise.resolve();await Promise.resolve();pending.retry();assert.equal(attempts,2);
 console.log('PASS: default Bossa, explicit choices, two stream decks, 4s crossfades, full unique rotation, mute/hidden positions, independent gain, autoplay retry');
}
run().catch(error=>{console.error(error);process.exitCode=1;});
