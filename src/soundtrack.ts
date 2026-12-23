// Two streaming decks (current plus upcoming track). Audio is not
// decoded or downloaded by the startup sound-effect loading gate.
export const MUSIC_TRACKS=[
  {"id":"bossa-antigua","title":"Bossa Antigua","src":"./audio/music-bossa-antigua.mp3","cue":0.31,"end":281.54},
  {"id":"backed-vibes","title":"Backed Vibes","src":"./audio/music.mp3","cue":0,"end":224.04},
  {"id":"lobby-time","title":"Lobby Time","src":"./audio/music-lobby-time.mp3","cue":1.15,"end":189.69},
  {"id":"funkorama","title":"Funkorama","src":"./audio/music-funkorama.mp3","cue":0,"end":199.54},
  {"id":"aces-high","title":"Aces High","src":"./audio/music-aces-high.mp3","cue":0,"end":190.5},
  {"id":"acidjazz","title":"AcidJazz","src":"./audio/music-acidjazz.mp3","cue":0,"end":208.26},
  {"id":"as-i-figure","title":"As I Figure","src":"./audio/music-as-i-figure.mp3","cue":0,"end":212.51},
  {"id":"brightly-fancy","title":"Brightly Fancy","src":"./audio/music-brightly-fancy.mp3","cue":0,"end":132.25},
  {"id":"cattails","title":"Cattails","src":"./audio/music-cattails.mp3","cue":0,"end":156.51},
  {"id":"dd-groove","title":"DD Groove","src":"./audio/music-dd-groove.mp3","cue":1.15,"end":220.56},
  {"id":"dances-and-dames","title":"Dances and Dames","src":"./audio/music-dances-and-dames.mp3","cue":0.5,"end":143.58},
  {"id":"dirt-rhodes","title":"Dirt Rhodes","src":"./audio/music-dirt-rhodes.mp3","cue":0,"end":117.4},
  {"id":"eastminster","title":"Eastminster","src":"./audio/music-eastminster.mp3","cue":0.33,"end":400.61},
  {"id":"faster-does-it","title":"Faster Does It","src":"./audio/music-faster-does-it.mp3","cue":0,"end":180.93},
  {"id":"hustle","title":"Hustle","src":"./audio/music-hustle.mp3","cue":0,"end":118.77},
  {"id":"i-knew-a-guy","title":"I Knew a Guy","src":"./audio/music-i-knew-a-guy.mp3","cue":0,"end":161.3},
  {"id":"night-on-the-docks-sax","title":"Night on the Docks - Sax","src":"./audio/music-night-on-the-docks-sax.mp3","cue":0.94,"end":172.88},
  {"id":"off-to-osaka","title":"Off to Osaka","src":"./audio/music-off-to-osaka.mp3","cue":0,"end":106.99},
  {"id":"presenterator","title":"Presenterator","src":"./audio/music-presenterator.mp3","cue":0,"end":252.37},
  {"id":"private-eye","title":"Private Eye","src":"./audio/music-private-eye.mp3","cue":1.25,"end":70.81},
  {"id":"quasi-motion","title":"Quasi Motion","src":"./audio/music-quasi-motion.mp3","cue":0,"end":148.67},
  {"id":"radio-martini","title":"Radio Martini","src":"./audio/music-radio-martini.mp3","cue":0.68,"end":165.21},
  {"id":"rite-of-passage","title":"Rite of Passage","src":"./audio/music-rite-of-passage.mp3","cue":0,"end":278.44},
  {"id":"slow-burn","title":"Slow Burn","src":"./audio/music-slow-burn.mp3","cue":0,"end":225.18},
  {"id":"soporific","title":"Soporific","src":"./audio/music-soporific.mp3","cue":2.02,"end":288.42},
  {"id":"tikopia","title":"Tikopia","src":"./audio/music-tikopia.mp3","cue":0,"end":226.81},
  {"id":"winner-winner","title":"Winner Winner","src":"./audio/music-winner-winner.mp3","cue":0,"end":193.91}
] as const;
export type MusicChoice=typeof MUSIC_TRACKS[number]['id']|'rotation';
export function musicChoice(value:unknown):MusicChoice{
  return value==='rotation'?value:MUSIC_TRACKS.find(track=>track.id===value)?.id??'bossa-antigua';
}

type Deck={audio:HTMLAudioElement;index:number;level?:GainNode;pending?:Promise<void>;cue:number};
const FADE=4,PRELOAD=18;
export class Soundtrack {
  private decks:Deck[]=[];
  private context?: AudioContext;
  private volume=.20;
  private muted=false;
  private visible=true;
  private started=false;
  private trackIndex=0;
  private selected:MusicChoice='bossa-antigua';
  private active=0;
  private fading=false;
  constructor(private readonly makeAudio=()=>{
    if(typeof document==='undefined')return undefined;
    const element=document.createElement('audio');
    if(typeof element.play!=='function')return undefined;
    element.hidden=true;
    element.setAttribute('data-recycling-music','true');
    document.body.append(element);
    return element;
  },private readonly onTitle:(title:string)=>void=()=>{}){}
  get title(){return MUSIC_TRACKS[this.trackIndex].title;}
  get choice(){return this.selected;}
  private get audible(){return this.started&&this.visible&&!this.muted&&this.volume>0;}
  private get current(){return this.decks[this.active];}
  private get standby(){return this.decks[1-this.active];}
  private next(){return (this.trackIndex+1)%MUSIC_TRACKS.length;}
  start(context?:AudioContext){
    if(!this.decks.length){
      this.context=context;
      for(let i=0;i<2;i++){
        const audio=this.makeAudio();if(!audio)break;
        audio.preload='none';audio.loop=false;
        const deck:Deck={audio,index:-1,cue:0};
        if(context&&typeof context.createMediaElementSource==='function'){
          try{
            const gain=context.createGain();gain.gain.value=0;
            const source=context.createMediaElementSource(audio);
            source.connect(gain);gain.connect(context.destination);deck.level=gain;
          }catch{/* Native media volume fallback. */}
        }
        audio.ontimeupdate=()=>this.advance(deck);
        audio.onloadedmetadata=()=>this.seekCue(deck);
        audio.onplaying=()=>this.advance(deck);
        audio.onended=()=>{
          if(deck!==this.current||!audio.ended)return;
          this.finish();
        };
        this.decks.push(deck);
      }
      if(!this.decks.length)return;
      this.load(this.current,this.trackIndex,'none');
    }
    this.started=true;this.onTitle(this.title);this.sync();
  }
  setTrack(value:unknown){
    const next=musicChoice(value);
    if(next===this.selected)return;
    this.selected=next;
    // A specific selection is the starting title, not an endless repeat.
    // Choosing sequential playback keeps the current title and its position.
    if(next!=='rotation'){
      const index=MUSIC_TRACKS.findIndex(track=>track.id===next);
      if(index!==this.trackIndex){
        this.fading=false;
        if(this.standby)this.stop(this.standby);
        this.trackIndex=index;
        if(this.current)this.load(this.current,index,'auto');
        this.onTitle(this.title);
      }
    }
    this.sync();
  }
  private stop(deck:Deck){
    const pending=deck.pending;deck.pending=undefined;
    if(!deck.audio.paused||pending)deck.audio.pause();
  }
  private load(deck:Deck,index:number,preload:'none'|'auto'){
    if(deck.index===index&&!deck.audio.ended)return;
    this.stop(deck);
    deck.audio.preload=preload;
    deck.index=index;
    deck.cue=('cue' in MUSIC_TRACKS[index]?Number(MUSIC_TRACKS[index].cue):0)||0;
    deck.audio.src=MUSIC_TRACKS[index].src;deck.audio.load?.();
    this.seekCue(deck);
  }
  private seekCue(deck:Deck){
    if(deck.cue>0&&deck.audio.currentTime<deck.cue)try{deck.audio.currentTime=deck.cue;}catch{}
  }
  private play(deck:Deck){
    if(!deck.audio.paused||deck.pending)return;
    try{
      const playing=deck.audio.play();
      if(playing&&typeof playing.then==='function'){
        deck.pending=playing;
        // Ignore stale play promises after source replacement, mute or hide.
        void playing.then(()=>{if(deck.pending===playing)deck.pending=undefined;},
          ()=>{if(deck.pending===playing)deck.pending=undefined;});
      }
    }catch{/* Retry when the browser receives another user gesture. */}
  }
  private gain(deck:Deck,amount:number){
    const target=this.audible?this.volume*amount:0;
    if(deck.level&&this.context)deck.level.gain.setTargetAtTime(target,this.context.currentTime,.035);
    else deck.audio.volume=target;
  }
  private mix(){
    if(!this.current)return;
    // Drive equal-power crossfade with incoming media time, not wall time.
    // Muting/visibility freezes both decks, preserving the overlap position.
    const t=this.fading&&this.standby?Math.min(1,Math.max(0,(this.standby.audio.currentTime-this.standby.cue)/FADE)):0;
    this.gain(this.current,Math.cos(t*Math.PI/2));
    if(this.standby)this.gain(this.standby,Math.sin(t*Math.PI/2));
  }
  private advance(deck:Deck){
    if(!this.audible||!this.current||!this.standby)return;
    if(deck!==this.current&&deck!==this.standby)return;
    const a=this.current.audio,track=MUSIC_TRACKS[this.trackIndex];
    const cutoff='end' in track?Math.min(a.duration,Number(track.end)):a.duration;
    const remaining=cutoff-a.currentTime;
    if(Number.isFinite(remaining)&&remaining<=PRELOAD&&!this.fading){
      this.load(this.standby,this.next(),'auto');
      if(remaining<=FADE){
        this.fading=true;this.mix();this.play(this.standby);
      }
    }
    if(this.fading){
      this.mix();
      // If an authored file has trailing silence, finish at its measured
      // audible cutoff rather than waiting for the redundant silent tail.
      if(remaining<=0&&this.standby.audio.currentTime>this.standby.cue)this.finish();
    }
  }
  private finish(){
    const old=this.current,next=this.next();
    if(this.standby){
      this.load(this.standby,next,'auto');
      this.stop(old); this.active=1-this.active;
    }else this.load(old,next,'auto');
    this.trackIndex=next;this.fading=false;
    this.onTitle(this.title);this.sync();
  }
  setVolume(value:number){
    this.volume=Number.isFinite(value)?Math.min(1,Math.max(0,value)):0;
    this.sync();
  }
  setMuted(value:boolean){this.muted=value;this.sync();}
  setVisible(value:boolean){this.visible=value;this.sync();}
  retry(){if(this.started)this.sync();}
  private sync(){
    if(!this.current)return;
    this.mix();
    if(this.audible){
      this.play(this.current);
      if(this.fading&&this.standby)this.play(this.standby);
    }else for(const deck of this.decks)this.stop(deck);
  }
}
