// A streamed backing track, independent of the effect mixer and loading gate.
// Starts on the user's Play click, sleeps in a hidden tab, never restarts its
// position on pause/unmute, and does not compete with the press/footstep decoder.
export class Soundtrack {
  private audio?: HTMLAudioElement;
  private level?: GainNode;
  private context?: AudioContext;
  private volume = .20;
  private muted = false;
  private visible = true;
  private started = false;
  constructor(private readonly makeAudio=()=>{
    if(typeof document==='undefined')return undefined;
    const element=document.createElement('audio');
    if(typeof element.play!=='function')return undefined;
    element.hidden=true;
    element.setAttribute('data-recycling-music','true');
    document.body.append(element);
    return element;
  }){}
  start(context?:AudioContext){
    if(!this.audio){
      const audio=this.makeAudio();
      if(!audio)return;
      audio.preload='none';
      audio.loop=true;
      audio.src='./audio/music.mp3';
      this.audio=audio;
      // Use Web Audio if available (including mobile browsers where the media
      // element volume property may not be adjustable). Keep effects separate.
      if(context&&typeof context.createMediaElementSource==='function'){
        try{
          const gain=context.createGain();
          gain.gain.value=this.volume;
          gain.connect(context.destination);
          context.createMediaElementSource(audio).connect(gain);
          this.level=gain;this.context=context;
        }catch{/* Media element fallback for unsupported Web Audio. */}
      }
    }
    this.started=true;
    this.sync();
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
      if(audio.paused)try{void audio.play().catch(()=>{});}catch{}
    }else if(!audio.paused)audio.pause();
  }
}
