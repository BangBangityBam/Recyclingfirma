// Track separate inputs so releasing one Shift key cannot cancel the other.
export class Sprint {
 private held=new Set<string>();
 private latched=false;
 get active(){return this.latched||this.held.size>0;}
 press(input:string,toggle:boolean){
  if(toggle)this.latched=!this.latched;
  else this.held.add(input);
 }
 release(input:string){this.held.delete(input);}
 reset(){this.held.clear();this.latched=false;}
}
