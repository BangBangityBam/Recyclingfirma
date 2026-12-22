export class Mix {
  context?: AudioContext;
  master?: GainNode;
  decoding?: Promise<unknown>;
  private firstSounds?: Promise<unknown>;
  private essential(key:string){
    return key.startsWith('step_')||['bin_light','bin_heavy','cardboard','lever','press_manual'].includes(key);
  }
  muted=false;
  volume=.70;
  buffers=new Map<string, AudioBuffer>();
  playing=0;
  cartLoop?:AudioBufferSourceNode;
  cartGain?:GainNode;
  cartSpeed=-1;
  names=[...Array.from({length:4},(_,i)=>'gravel_'+i),...Array.from({length:8},(_,i)=>'step_'+i),...Array.from({length:4},(_,i)=>'tick_'+i),'belt','cart','cardboard','bin_light','bin_heavy','lever','press_manual','press_auto',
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
      this.master.gain.value=this.muted?0:this.volume; this.master.connect(comp); comp.connect(this.context.destination);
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
  setVolume(value:number){
    this.volume=Math.max(0,Math.min(1,value));
    this.master?.gain.setTargetAtTime(this.muted?0:this.volume,this.context!.currentTime,.025);
  }
  mute(){
    this.muted=!this.muted;
    this.master?.gain.setTargetAtTime(this.muted?0:this.volume,this.context!.currentTime,.025);
    return this.muted;
  }
  private driveLoops=new Map<string,{source:AudioBufferSourceNode,level:GainNode,speed:number}>();
  drive(speed:number,pickup:boolean){
    const c=this.context;
    if(!c||c.state!=='running')return;
    const key=pickup?'pickup':'electric';
    const target=speed>.08?Math.min(1,speed/(pickup?7.4:5.4)):0;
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
  wheels(speed:number){
    const c=this.context, clip=this.buffers.get('cart');
    if(!c||!clip||c.state!=='running')return;
    const target=speed>.28?Math.min(speed/2.75,1):0;
    if(!this.cartLoop){
      if(!target)return;
      this.cartLoop=c.createBufferSource();this.cartGain=c.createGain();
      this.cartLoop.buffer=clip;this.cartLoop.loop=true;this.cartGain.gain.value=0;
      this.cartLoop.connect(this.cartGain);this.cartGain.connect(this.master!);this.cartLoop.start();
    }
    if(Math.abs(target-this.cartSpeed)<.025)return;
    this.cartSpeed=target;this.cartGain!.gain.setTargetAtTime(target*.27,c.currentTime,.045);
    if(target)this.cartLoop.playbackRate.setTargetAtTime(.80+target*.28,c.currentTime,.1);
  }
  beltLoop?:GainNode;
  previousBelt=-1;
  belt(target:number){
    const c=this.context, clip=this.buffers.get('belt');
    if(!c||!clip||c.state!=='running')return;
    if(!this.beltLoop){
      if(target===0)return;
      const source=c.createBufferSource();source.buffer=clip;source.loop=true;
      this.beltLoop=c.createGain();this.beltLoop.gain.value=0;
      source.connect(this.beltLoop);this.beltLoop.connect(this.master!);source.start();
    }
    if(target===this.previousBelt||target&&Math.abs(target-this.previousBelt)<.005)return;
    this.previousBelt=target;this.beltLoop.gain.setTargetAtTime(target,c.currentTime,.08);
  }
  play(key:string,gain=1,pan=0,rate=1) {
    const c=this.context, clip=this.buffers.get(key);
    if(!c||!clip||this.muted||c.state!=='running'||this.playing>=13) return;
    // Reserve four voices for controls and machines in a busy scrap pile.
    if(this.playing>=9&&(key.startsWith('tick_')||['bin_light','plastic','cardboard'].includes(key))&&gain<.35)return;
    const node=c.createBufferSource(), level=c.createGain(), stereo=c.createStereoPanner();
    node.buffer=clip; node.playbackRate.value=rate;
    level.gain.value=gain; stereo.pan.value=Math.max(-1,Math.min(1,pan));
    node.connect(level);level.connect(stereo);stereo.connect(this.master!);
    this.playing++;node.onended=()=>{this.playing--;node.disconnect();level.disconnect();stereo.disconnect();};
    node.start();
  }
}
