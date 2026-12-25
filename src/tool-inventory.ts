// A five-slot hotbar contains tools, not scrap. Ownership stays with the existing
// upgrade/save system; this module only remembers layout and selection.
export const TOOL_IDS=['magnet','trap','tablet','vacuum'] as const;
export type ToolId=typeof TOOL_IDS[number];
export type ToolSlot=ToolId|null;
export type ToolOwnership=Partial<Record<ToolId,boolean|number>>;
export const TOOL_SLOT_COUNT=5;
export type ToolInventorySave={slots:ToolSlot[],selectedSlot:number|null};

const slotIndex=(slot:unknown):number=>
 typeof slot==='number'&&Number.isInteger(slot)&&slot>=1&&slot<=TOOL_SLOT_COUNT?slot-1:-1;
const isTool=(value:unknown):value is ToolId=>
 typeof value==='string'&&(TOOL_IDS as readonly string[]).includes(value);
const owns=(owned:ToolOwnership,id:ToolId):boolean=>{
 const value=owned[id];
 return value===true||(typeof value==='number'&&Number.isFinite(value)&&value>0);
};

function readLayout(raw:unknown,owned:ToolOwnership):ToolSlot[]{
 const saved=raw&&typeof raw==='object'&&Array.isArray((raw as ToolInventorySave).slots)
  ?(raw as ToolInventorySave).slots:[];
 const slots:ToolSlot[]=Array.from({length:TOOL_SLOT_COUNT},()=>null);
 const used=new Set<ToolId>();
 for(let i=0;i<slots.length;i++){
  const tool=saved[i];
  if(!isTool(tool)||!owns(owned,tool)||used.has(tool))continue;
  slots[i]=tool;used.add(tool);
 }
 // Old saves have no inventory. Purchased tools join the first vacant slot,
 // but existing positions (including deliberate gaps) stay as saved.
 for(const id of TOOL_IDS){
  if(!owns(owned,id)||used.has(id))continue;
  const empty=slots.indexOf(null);
  if(empty!==-1){slots[empty]=id;used.add(id);}
 }
 return slots;
}

export class ToolInventory{
 private layout:ToolSlot[];
 private selected:number|null=null;
 constructor(owned:ToolOwnership,raw?:unknown){
  this.layout=readLayout(raw,owned);
  // A corrupt selected slot must never equip a different tool when migration
  // fills a missing item. Restore only if it held the same valid saved tool.
  if(raw&&typeof raw==='object'){
   const stored=raw as ToolInventorySave;
   const index=slotIndex(stored.selectedSlot);
   if(index>=0&&Array.isArray(stored.slots)&&isTool(stored.slots[index])&&
       this.layout[index]===stored.slots[index])this.selected=index+1;
  }
 }
 get slots():readonly ToolSlot[]{return [...this.layout];}
 get selectedSlot():number|null{return this.selected;}
 get selectedTool():ToolSlot{return this.selected===null?null:this.toolAt(this.selected);}
 toolAt(slot:number):ToolSlot{
  const index=slotIndex(slot);return index<0?null:this.layout[index];
 }
 /** Number keys and touch buttons both use one-based slot numbers. */
 select(slot:number):ToolSlot{
  const index=slotIndex(slot);
  if(index<0)return this.selectedTool;
  this.selected=this.layout[index]===null?null:index+1;
  return this.selectedTool;
 }
 clearSelection():void{this.selected=null;}
 /** Swap two slots, including empty slots. The equipped tool follows its slot. */
 swap(from:number,to:number):boolean{
  const a=slotIndex(from),b=slotIndex(to);
  if(a<0||b<0||a===b||this.layout[a]===this.layout[b])return false;
  [this.layout[a],this.layout[b]]=[this.layout[b],this.layout[a]];
  if(this.selected===from)this.selected=to;
  else if(this.selected===to)this.selected=from;
  return true;
 }
 /** Call after an upgrade purchase or when a save is replaced. */
 updateOwned(owned:ToolOwnership):void{
  const active=this.selectedTool;
  this.layout=readLayout({slots:this.layout},owned);
  const index=active===null?-1:this.layout.indexOf(active);
  this.selected=index<0?null:index+1;
 }
 toJSON():ToolInventorySave{return {slots:[...this.layout],selectedSlot:this.selected};}
}
