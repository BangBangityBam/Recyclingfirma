import type {ToolSlot} from './tool-inventory';

// One reversible pocket gesture. The outgoing displayed tool descends,
// is exchanged once at the pocket, then the requested tool rises. Rapid
// changes continue from the current height instead of restarting poses.
export class EquipmentMotion{
 item:ToolSlot=null;
 level=0;
 readonly seconds=.23;
 reset(item:ToolSlot){this.item=item;this.level=item?1:0;}
 advance(target:ToolSlot,seconds:number){
  let step=Math.max(0,Math.min(.75,Number.isFinite(seconds)?seconds:0))/this.seconds;
  if(this.item!==target&&this.item!==null){
   const spent=Math.min(step,this.level);this.level-=spent;step-=spent;
   if(this.level<=1e-8){this.level=0;this.item=null;}
  }
  if(this.item===null&&target!==null)this.item=target;
  if(this.item===target&&target!==null)this.level=Math.min(1,this.level+step);
  if(this.item===null)this.level=0;
  return this;
 }
}
