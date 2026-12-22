const tips:Record<string,string>={
 Anlieferhof:'Bestelle Material an der Rampe. Starte die passende Linie am Schalter. Sie verarbeitet bis zu zwei Teile. Starte sie für jede weitere Ladung neu.',
 Umschlaglager:'Bestelle Nachschub an der Rampe. Schalte die Linie ein. Sie verarbeitet automatisch bis zu drei Teile pro Takt. Der Verkauf bringt den 1,5-fachen Erlös.',
 Industriehof:'Wähle Metall, Papier oder Kunststoff. Starte eine Linie. Sie bestellt und verkauft selbst. Bis zu vier Teile pro Takt bringen den doppelten Erlös.'
};
const DURATION=2.45, UNLATCH=1.08, DOOR_START=1.44, NOTICE=16;
export class AreaReveal {
 private elapsed=0;
 private remaining=0;
 private release:(()=>void)|null=null;
 private door:(t:number)=>void=()=>{};
 private finish:()=>void=()=>{};
 get active(){return this.release!==null;}
 constructor(private scene:HTMLElement,private label:HTMLElement,private notice:HTMLElement){
  scene.hidden=true;notice.hidden=true;
 }
 start(name:string,release:()=>void,door:(t:number)=>void,finish:()=>void){
  if(this.active)return false;
  this.elapsed=0;this.remaining=0;this.door=door;this.release=release;this.finish=finish;
  this.label.textContent=name;this.notice.hidden=true;this.scene.setAttribute('data-stage','locked');this.scene.hidden=false;
  return true;
 }
 tick(dt:number){
  if(!this.release){
   if(this.remaining>0&&(this.remaining-=dt)<=0){this.notice.hidden=true;this.notice.textContent='';}
   return;
  }
  const before=this.elapsed;this.elapsed+=dt;
  if(before<UNLATCH&&this.elapsed>=UNLATCH)this.scene.setAttribute('data-stage','open');
  if(before<DOOR_START&&this.elapsed>=DOOR_START){
   this.scene.setAttribute('data-stage','reveal');this.release();
  }
  if(this.elapsed>=DOOR_START)this.door(Math.min(1,(this.elapsed-DOOR_START)/.72));
  if(this.elapsed<DURATION)return;
  this.scene.hidden=true;this.release=null;this.finish();
  this.notice.textContent=this.label.textContent+' freigeschaltet\n'+tips[this.label.textContent!];this.notice.hidden=false;this.remaining=NOTICE;
 }
}
