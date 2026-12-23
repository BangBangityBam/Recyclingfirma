// A single streaming media element for the entire soundtrack. Audio is not
// decoded or downloaded by the startup sound-effect loading gate.
export const MUSIC_TRACKS=[
  {id:'backed-vibes',title:'Backed Vibes',src:'./audio/music.mp3'},
  {id:'bossa-antigua',title:'Bossa Antigua',src:'./audio/music-bossa-antigua.mp3'},
  {id:'lobby-time',title:'Lobby Time',src:'./audio/music-lobby-time.mp3'},
  {id:'funkorama',title:'Funkorama',src:'./audio/music-funkorama.mp3'}
] as const;
export type MusicChoice=typeof MUSIC_TRACKS[number]['id']|'rotation';
export function musicChoice(value:unknown):MusicChoice{
  return value==='rotation'?value:MUSIC_TRACKS.find(track=>track.id===value)?.id??'backed-vibes';
}
export class Soundtrack {
  private audio?: HTMLAudioElement;
  private level?: GainNode;
  private context?: AudioContext;
  private volume=.20;
  private muted=false;
  private visible=true;
  private started=false;
  private trackIndex=0;
  private selected:MusicChoice='backed-vibes';
  private pending?:Promise<void>;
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
  start(context?:AudioContext){
    if(!this.audio){
      const audio=this.makeAudio();
      if(!audio)return;
      audio.preload='none';
      audio.loop=this.selected!=='rotation';
      audio.src=MUSIC_TRACKS[this.trackIndex].src;
      audio.onended=()=>{
        // A queued ended event from a previous source must not skip a title.
        if(this.selected==='rotation'&&audio.ended){
          this.changeSource((this.trackIndex+1)%MUSIC_TRACKS.length);
          this.sync();
        }
      };
      this.audio=audio;
      // Use Web Audio for volume control on mobile where the HTML media
      // element volume may be fixed. This source and gain are created once.
      if(context&&typeof context.createMediaElementSource==='function'){
        try{
          const gain=context.createGain();
          gain.gain.value=this.volume;
          gain.connect(context.destination);
          context.createMediaElementSource(audio).connect(gain);
          this.level=gain;this.context=context;
        }catch{/* Native media volume fallback. */}
      }
    }
    this.started=true;
    this.onTitle(this.title);
    this.sync();
  }
  setTrack(value:unknown){
    const next=musicChoice(value);
    if(next===this.selected)return;
    this.selected=next;
    if(next!=='rotation')this.changeSource(MUSIC_TRACKS.findIndex(track=>track.id===next));
    if(this.audio)this.audio.loop=next!=='rotation';
    this.sync();
  }
  private changeSource(index:number){
    if(index===this.trackIndex)return;
    this.trackIndex=index;
    if(this.audio){
      // Pause and replace the same element; no simultaneous tracks or
      // disconnected Web Audio nodes when selections change rapidly.
      this.pending=undefined;
      this.audio.pause();
      this.audio.src=MUSIC_TRACKS[index].src;
      this.audio.load?.();
    }
    this.onTitle(this.title);
  }
  setVolume(value:number){
    this.volume=Number.isFinite(value)?Math.min(1,Math.max(0,value)):0;
    this.sync();
  }
  setMuted(value:boolean){this.muted=value;this.sync();}
  setVisible(value:boolean){this.visible=value;this.sync();}
  retry(){if(this.started)this.sync();}
  private sync(){
    const audio=this.audio;if(!audio)return;
    const audible=this.started&&this.visible&&!this.muted&&this.volume>0;
    const target=audible?this.volume:0;
    if(this.level&&this.context)this.level.gain.setTargetAtTime(target,this.context.currentTime,.06);
    else audio.volume=target;
    if(audible){
      if(audio.paused&&!this.pending)try{
        const playing=audio.play();
        if(playing&&typeof playing.then==='function'){
          this.pending=playing;
          void playing.then(()=>{if(this.pending===playing)this.pending=undefined;},
            ()=>{if(this.pending===playing)this.pending=undefined;});
        }
      }catch{/* Browser may require another user gesture; retry then. */}
    }else if(!audio.paused||this.pending){
      this.pending=undefined;
      audio.pause();
    }
  }
}
