type Metal={material:string;volume:number};
export class DepotPress<S extends Metal>{
 readonly queue:S[]=[];
 private expanded=false;
 get capacity(){return this.expanded?30:19;}
 setExpanded(on:boolean){this.expanded=on;}
 get tierTime(){return this.expanded?1.65:2.4;}
 private countdown=0;
 private elapsed=0;
 private duration=2.4;
 running=false;
 get volume(){return this.queue.reduce((n,s)=>n+s.volume,0);}
 get progress(){return this.running?Math.min(1,this.elapsed/this.duration):0;}
 restoreProgress(progress:number){
  if(!Number.isFinite(progress)||progress<0||progress>=1||this.running||!this.queue.length)return false;
  this.running=true;this.countdown=0;this.duration=this.tierTime;this.elapsed=progress*this.duration;return true;
 }
 accept(s:S,manual=false){
  if(this.running||(!manual&&s.material!=='metal')||this.queue.includes(s)||this.volume+s.volume>this.capacity)return false;
  this.queue.push(s);this.countdown=this.queue.some(item=>item.material!=='metal')?5:manual?3:.48;return true;
 }
 startNow(){
  if(this.running||!this.queue.length)return false;
  this.countdown=0;return true;
 }
 tick(dt:number,onStart:()=>void,onFinish:(batch:S[])=>void){
  if(!this.queue.length)return;
  if(!this.running){
   this.countdown-=dt;if(this.countdown>0)return;
   this.running=true;this.elapsed=0;this.duration=this.tierTime;onStart();return;
  }
  this.elapsed+=dt;
  if(this.elapsed<this.duration)return;
  this.running=false;this.elapsed=0;onFinish(this.queue.splice(0));
 }
}
