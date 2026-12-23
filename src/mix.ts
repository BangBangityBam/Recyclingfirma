export class Mix {
  context?: AudioContext;
  master?: GainNode;
  decoding?: Promise<unknown>;
  private firstSounds?: Promise<unknown>;
  private essential(key:string){
    return key.startsWith('step_')||['bin_light','bin_heavy','cardboard','lever','press_manual'].includes(key);
  }
  muted=false;
  private visible=true;
  private voices=new Map<AudioBufferSourceNode,{level:GainNode,stereo:StereoPannerNode}>();
  volume=.70;
  buffers=new Map<string, AudioBuffer>();
  playing=0;
  cartLoop?:AudioBufferSourceNode;
  cartGain?:GainNode;
  cartSpeed=-1;
  private cartCreak?:AudioBufferSourceNode;
  private cartMeters=0;
  private nextCreak=5.3;
  private creakCount=0;
  names=[...Array.from({length:4},(_,i)=>'gravel_'+i),...Array.from({length:8},(_,i)=>'step_'+i),...Array.from({length:4},(_,i)=>'tick_'+i),'belt','cart','cart_squeak','cardboard','bin_light','bin_heavy','lever','press_manual','press_auto',
    'electric','pickup','plastic','granulator','press_manual_1','press_manual_2','press_auto_1','press_auto_2'];
  private downloads?:Map<string,Promise<ArrayBuffer|null>>;
  prefetch(){
    this.downloads??=new Map(this.names.map(key=>[key,(async()=>{
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),8000);
      try{
        const response=await fetch('./audio/'+key+'.wav',{signal:controller.signal});
        return response.ok?await response.arrayBuffer():null;
      }catch{return null;}
      finally{clearTimeout(timeout);}
    })()]));
    return this.downloads;
  }
  async start(onProgress:(count:number)=>void=()=>{}) {
    if(!this.context){
      this.context=new AudioContext();
      this.master=this.context.createGain();
      const comp=this.context.createDynamicsCompressor();
      comp.threshold.value=-12; comp.ratio.value=3; comp.attack.value=.004; comp.release.value=.18;
      this.master.gain.value=this.muted||!this.visible?0:this.volume; this.master.connect(comp); comp.connect(this.context.destination);
      const downloads=this.prefetch();
      let settled=0;
      const decodes=this.names.map(async key=>{
        try{
          const data=await downloads.get(key);
          if(data)this.buffers.set(key,await this.context!.decodeAudioData(data));
        }finally{
          downloads.delete(key);
          onProgress(++settled);
        }
      });
      this.decoding=Promise.allSettled(decodes);
      this.firstSounds=Promise.allSettled(decodes.filter((_,i)=>this.essential(this.names[i])));
    }
    await this.context.resume();
    await this.firstSounds;
  }
  private syncMaster(){
    const c=this.context,master=this.master;
    if(c&&master)master.gain.setTargetAtTime(this.muted||!this.visible?0:this.volume,c.currentTime,.025);
  }
  resume(){
    const c=this.context;
    if(c&&c.state!=='running'&&c.state!=='closed'){
      // Mobile OS calls, Bluetooth changes and browser tab transitions may
      // suspend or interrupt a previously unlocked AudioContext.
      try{void c.resume().catch(()=>{});}catch{}
    }
  }
  private stopCreak(){
    const node=this.cartCreak;
    if(node){this.cartCreak=undefined;try{node.stop();}catch{}}
  }
  private endVoice(node:AudioBufferSourceNode,stop=false){
    const voice=this.voices.get(node);if(!voice)return;
    this.voices.delete(node);this.playing=this.voices.size;node.onended=null;
    if(stop)try{node.stop();}catch{}
    node.disconnect();voice.level.disconnect();voice.stereo.disconnect();
  }
  private stopTransient(){
    this.stopCreak();
    for(const node of this.voices.keys())this.endVoice(node,true);
  }
  private silence(level?:GainNode){
    const c=this.context;if(!c||!level)return;
    if(c.state==='running')level.gain.setTargetAtTime(0,c.currentTime,.012);
    else{
      // Audio time is frozen while suspended. Remove old gain automation
      // so it cannot become audible for one stale frame after resuming.
      level.gain.cancelScheduledValues?.(c.currentTime);
      level.gain.value=0;
    }
  }
  interrupt(){
    // Called synchronously on pause and page events; browsers can stop RAF
    // before the next frame is able to fade the vehicle or conveyor loops.
    this.stopTransient();
    this.cartSpeed=0;this.silence(this.cartGain);
    this.previousBelt=0;this.silence(this.beltLoop);
    for(const loop of this.driveLoops.values()){loop.speed=0;this.silence(loop.level);}
  }
  setVisible(value:boolean){
    this.visible=value;
    if(!value)this.interrupt();
    this.syncMaster();
  }
  setVolume(value:number){
    this.volume=Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
    if(this.volume===0)this.stopTransient();
    this.syncMaster();
  }
  mute(){
    this.muted=!this.muted;
    if(this.muted)this.stopTransient();
    this.syncMaster();
    return this.muted;
  }
  private driveLoops=new Map<string,{source:AudioBufferSourceNode,level:GainNode,speed:number}>();
  drive(speed:number,pickup:boolean){
    const c=this.context;
    if(!c)return;
    const key=pickup?'pickup':'electric';
    const target=speed>.08?Math.min(1,speed/(pickup?7.4:5.4)):0;
    if(!this.visible||c.state!=='running'){
      if(!target)for(const loop of this.driveLoops.values()){loop.speed=0;this.silence(loop.level);}
      return;
    }
    const clip=this.buffers.get(key);
    if(clip&&target&&!this.driveLoops.has(key)){
      const source=c.createBufferSource(),level=c.createGain();
      source.buffer=clip;source.loop=true;level.gain.value=0;
      source.connect(level);level.connect(this.master!);source.start();
      this.driveLoops.set(key,{source,level,speed:0});
    }
    for(const [name,loop] of this.driveLoops){
      const next=name===key?target:0;
      if(next===loop.speed||next&&loop.speed&&Math.abs(next-loop.speed)<.012)continue;
      loop.speed=next;
      loop.level.gain.setTargetAtTime(next?.13+.35*next:0,c.currentTime,.045);
      if(next)loop.source.playbackRate.setTargetAtTime(pickup?.72+.67*next:.54+.83*next,c.currentTime,.085);
    }
  }
  wheels(speed:number,dt=0){
    const c=this.context, clip=this.buffers.get('cart');
    if(!c||!clip)return;
    const target=speed>.18?Math.min(speed/2.75,1):0;
    if(!this.visible||c.state!=='running'){
      if(!target){this.stopCreak();this.cartSpeed=0;this.silence(this.cartGain);}
      return;
    }
    if(!this.cartLoop){
      if(!target)return;
      this.cartLoop=c.createBufferSource();this.cartGain=c.createGain();
      this.cartLoop.buffer=clip;this.cartLoop.loop=true;this.cartGain.gain.value=0;
      this.cartLoop.connect(this.cartGain);this.cartGain.connect(this.master!);this.cartLoop.start();
    }
    if(!target){
      // No tail of a squeak after hitting a wall, parking or pausing.
      this.stopCreak();
      if(this.cartSpeed!==0){this.cartSpeed=0;this.cartGain!.gain.setTargetAtTime(0,c.currentTime,.012);}
      return;
    }
    if(this.cartSpeed<=0||Math.abs(target-this.cartSpeed)>=.025){
      this.cartSpeed=target;
      this.cartGain!.gain.setTargetAtTime(target*.25,c.currentTime,.045);
      this.cartLoop.playbackRate.setTargetAtTime(.68+target*.42,c.currentTime,.1);
    }
    // Schedule creaks by actual distance (not time or held movement keys).
    this.cartMeters+=speed*Math.max(0,Math.min(.05,dt));
    const squeak=this.buffers.get('cart_squeak');
    if(this.cartMeters>=this.nextCreak&&squeak&&!this.cartCreak){
      this.cartMeters=0;
      const sequence=[10.4,8.8,14.1,9.3,12.2];
      this.nextCreak=sequence[this.creakCount++%sequence.length];
      if(this.muted||this.volume===0)return;
      const source=c.createBufferSource(),level=c.createGain();
      source.buffer=squeak;source.playbackRate.value=.87+target*.18;level.gain.value=.65;
      source.connect(level);level.connect(this.cartGain!);this.cartCreak=source;
      source.onended=()=>{source.disconnect();level.disconnect();if(this.cartCreak===source)this.cartCreak=undefined;};
      source.start();
    }
  }
  beltLoop?:GainNode;
  previousBelt=-1;
  belt(target:number){
    const c=this.context, clip=this.buffers.get('belt');
    if(!c||!clip)return;
    if(!this.visible||c.state!=='running'){
      if(!target){this.previousBelt=0;this.silence(this.beltLoop);}
      return;
    }
    if(!this.beltLoop){
      if(target===0)return;
      const source=c.createBufferSource();source.buffer=clip;source.loop=true;
      this.beltLoop=c.createGain();this.beltLoop.gain.value=0;
      source.connect(this.beltLoop);this.beltLoop.connect(this.master!);source.start();
    }
    if(target===this.previousBelt||target&&Math.abs(target-this.previousBelt)<.005)return;
    this.previousBelt=target;this.beltLoop.gain.setTargetAtTime(target,c.currentTime,.08);
  }
  stopVoice(node?:AudioBufferSourceNode){
    if(node)this.endVoice(node,true);
  }
  spatialVoice(node:AudioBufferSourceNode,gain:number,pan:number){
    const voice=this.voices.get(node),c=this.context;
    if(!voice||!c)return false;
    voice.level.gain.setTargetAtTime(gain,c.currentTime,.04);
    const p=Math.max(-1,Math.min(1,pan));
    if(voice.stereo.pan.setTargetAtTime)voice.stereo.pan.setTargetAtTime(p,c.currentTime,.04);
    else voice.stereo.pan.value=p;
    return true;
  }
  play(key:string,gain=1,pan=0,rate=1) {
    const c=this.context, clip=this.buffers.get(key);
    if(!c||!clip||!this.visible||this.muted||this.volume===0||c.state!=='running'||this.playing>=13) return;
    // Reserve four voices for controls and machines in a busy scrap pile.
    if(this.playing>=9&&(key.startsWith('tick_')||['bin_light','plastic','cardboard'].includes(key))&&gain<.35)return;
    const node=c.createBufferSource(), level=c.createGain(), stereo=c.createStereoPanner();
    node.buffer=clip; node.playbackRate.value=rate;
    level.gain.value=gain; stereo.pan.value=Math.max(-1,Math.min(1,pan));
    node.connect(level);level.connect(stereo);stereo.connect(this.master!);
    this.voices.set(node,{level,stereo});this.playing=this.voices.size;node.onended=()=>this.endVoice(node);
    try{node.start();return node;}catch{this.endVoice(node);}
  }
}
