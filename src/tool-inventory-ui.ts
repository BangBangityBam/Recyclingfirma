import {TOOL_SLOT_COUNT,type ToolId,type ToolInventory,type ToolSlot} from './tool-inventory';
export type ToolInventoryUIActions={
 select:(slot:number)=>void;
 swap:(from:number,to:number)=>void;
 /** Route through game input/pause management before showing a modal. */
 open:()=>void;
 close:()=>void;
};
export type ToolInventoryUIStatus={
 trapDeployed?:boolean;
 hidden?:boolean;
};
const TEXT:Record<ToolId,string>={magnet:'Magnetpistole',trap:'Rattenfalle',tablet:'Tablet',vacuum:'Staubsauger-Gun'};
const SHORT_TEXT:Record<ToolId,string>={magnet:'Magnet',trap:'Falle',tablet:'Tablet',vacuum:'Staubsauger'};
export function hotbarLabel(slot:ToolSlot){return slot===null?'Leer':SHORT_TEXT[slot];}
const ns='http://www.w3.org/2000/svg';
function element<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',label=''){
 const e=document.createElement(tag);if(cls)e.className=cls;if(label)e.textContent=label;return e;
}
function icon(tool:ToolSlot,images:Record<ToolId,string>){
 if(tool){const img=element('img','ti-portrait');img.src=images[tool];img.alt='';img.draggable=false;return img;}
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const path=document.createElementNS(ns,'path');path.setAttribute('d','M8 12h8');svg.append(path);return svg;
}
export function slotLabel(slot:ToolSlot,deployed=false){
 return slot===null?'Leer':TEXT[slot]+(slot==='trap'&&deployed?' · Aufgestellt':'');
}
export function validSwap(from:unknown,to:unknown){
 return typeof from==='number'&&typeof to==='number'&&Number.isInteger(from)&&Number.isInteger(to)&&from>=1&&from<=TOOL_SLOT_COUNT&&to>=1&&to<=TOOL_SLOT_COUNT&&from!==to;
}
export class ToolInventoryUI{
 private slots:readonly ToolSlot[]=[];
 private selected:number|null=null;
 private deployed=false;
 private pending:number|null=null;
 private drag:number|null=null;
 private signature='';
 private hotButtons:HTMLButtonElement[]=[];
 private editButtons:HTMLButtonElement[]=[];
 private live:HTMLElement;
 private bar:HTMLElement;
 constructor(private host:HTMLElement,private dialog:HTMLDialogElement,private actions:ToolInventoryUIActions,private images:Record<ToolId,string>){
  this.bar=element('div','ti-bar');this.bar.setAttribute('role','group');this.bar.setAttribute('aria-label','Werkzeug-Schnellauswahl');
  const title=element('div','ti-title','Werkzeuge');
  const edit=element('button','ti-open','I');edit.type='button';edit.setAttribute('aria-label','Inventar öffnen (I)');edit.title='Inventar öffnen (I)';edit.addEventListener('click',()=>this.actions.open());
  const hotSlots=element('div','ti-hot-slots');
  for(let i=1;i<=TOOL_SLOT_COUNT;i++){
   const button=this.makeSlot(i,'ti-slot');
   button.addEventListener('click',()=>this.actions.select(i));
   this.hotButtons.push(button);hotSlots.append(button);
  }
  this.bar.append(title,hotSlots,edit);
  this.host.replaceChildren(this.bar);
  this.host.classList.add('ti-host');
  // Game document-level pointer handlers must not treat UI taps as world clicks.
  for(const type of ['pointerdown','pointerup','mousedown','mouseup','click','touchstart','touchend']){
   this.bar.addEventListener(type,e=>e.stopPropagation());
  }
  this.dialog.classList.add('ti-dialog');
  const heading=element('h2','','Inventar');
  const instruction=element('p','ti-instruction','Ziehe ein Werkzeug auf einen anderen Platz oder wähle zwei Plätze nacheinander aus. Die Nummern 1–5 gelten im Spiel.');
  const grid=element('div','ti-edit-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','Inventarplätze umordnen');
  for(let i=1;i<=TOOL_SLOT_COUNT;i++){
   const button=this.makeSlot(i,'ti-edit-slot');
   button.addEventListener('click',()=>this.pick(i));
   button.addEventListener('dragstart',e=>{
    if(this.slots[i-1]===null){e.preventDefault();return;}
    this.drag=i;this.pending=null;this.decoratePending();
    e.dataTransfer?.setData('text/plain',String(i));
    if(e.dataTransfer)e.dataTransfer.effectAllowed='move';
   });
   button.addEventListener('dragover',e=>{
    if(this.drag!==null&&validSwap(this.drag,i)){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='move';}
   });
   button.addEventListener('drop',e=>{
    if(this.drag===null)return;
    e.preventDefault();const from=this.drag;this.drag=null;this.performSwap(from,i);
   });
   button.addEventListener('dragend',()=>{this.drag=null;});
   this.editButtons.push(button);grid.append(button);
  }
  this.live=element('div','ti-feedback');this.live.setAttribute('role','status');this.live.setAttribute('aria-live','polite');
  const close=element('button','ti-close','Zurück zum Spiel');close.type='button';close.addEventListener('click',()=>this.actions.close());
  this.dialog.replaceChildren(heading,instruction,grid,this.live,close);
  this.dialog.addEventListener('close',()=>{this.pending=null;this.drag=null;this.decoratePending();});
  this.dialog.addEventListener('cancel',e=>{e.preventDefault();this.actions.close();});
 }
 /** Safe to call on each HUD refresh: unchanged snapshots do not modify DOM. */
 update(inventory:ToolInventory,status:ToolInventoryUIStatus={}){
  const slots=inventory.slots,selected=inventory.selectedSlot,deployed=!!status.trapDeployed;
  this.host.hidden=!!status.hidden;
  const next=JSON.stringify([slots,selected,deployed]);
  if(this.signature===next)return;
  this.signature=next;this.slots=slots;this.selected=selected;this.deployed=deployed;
  for(let i=1;i<=TOOL_SLOT_COUNT;i++){
   const tool=this.slots[i-1];
   this.renderSlot(this.hotButtons[i-1],i,tool);
   this.renderSlot(this.editButtons[i-1],i,tool);
   this.editButtons[i-1].draggable=tool!==null;
  }
  this.decoratePending();
 }
 open(){
  if(this.dialog.open)return;
  this.pending=null;this.drag=null;this.decoratePending();this.live.textContent='Wähle einen Platz zum Verschieben.';
  this.dialog.showModal();this.editButtons[0]?.focus();
 }
 close(){if(this.dialog.open)this.dialog.close();}
 get isOpen(){return this.dialog.open;}
 private makeSlot(i:number,cls:string){
  const button=element('button',cls);button.type='button';
  button.append(element('span','ti-number',String(i)),element('span','ti-icon'),element('span','ti-name'),element('span','ti-state'));
  return button;
 }
 private renderSlot(button:HTMLButtonElement,i:number,tool:ToolSlot){
  const deployed=tool==='trap'&&this.deployed,label=slotLabel(tool,deployed);
  button.querySelector('.ti-icon')!.replaceChildren(icon(tool,this.images));
  button.querySelector('.ti-name')!.textContent=this.hotButtons.includes(button)?hotbarLabel(tool):tool?TEXT[tool]:'Leer';
  button.querySelector('.ti-state')!.textContent=deployed?(this.hotButtons.includes(button)?'Aktiv':'Aufgestellt'):'';
  button.classList.toggle('ti-empty',tool===null);button.classList.toggle('ti-active',this.selected===i);
  button.classList.toggle('ti-deployed',deployed);
  button.setAttribute('aria-label','Platz '+i+': '+label+(this.selected===i?', ausgewählt':''));
  if(this.hotButtons.includes(button))button.setAttribute('aria-pressed',String(this.selected===i));
  button.title=label;
 }
 private pick(i:number){
  if(this.pending===i){this.pending=null;this.live.textContent='Auswahl aufgehoben.';}
  else if(this.pending===null){this.pending=i;this.live.textContent='Wähle den Zielplatz.';}
  else{const source=this.pending;this.performSwap(source,i);return;}
  this.decoratePending();
 }
 private performSwap(from:number,to:number){
  this.pending=null;this.decoratePending();
  if(!validSwap(from,to)||this.slots[from-1]===this.slots[to-1]){
   this.live.textContent='Keine Änderung.';return;
  }
  this.actions.swap(from,to);this.live.textContent='Plätze '+from+' und '+to+' getauscht.';
 }
 private decoratePending(){
  for(let i=1;i<=TOOL_SLOT_COUNT;i++){
   this.editButtons[i-1].classList.toggle('ti-pending',this.pending===i);
   this.editButtons[i-1].setAttribute('aria-pressed',String(this.pending===i));
  }
 }
}
