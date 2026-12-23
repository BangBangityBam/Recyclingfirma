// Presentation only: rewards and eligibility remain owned by achievements.ts.
import {BADGES,hasBadge,type Achievements} from './achievements';
export type AchievementId=(typeof BADGES)[number]['id'];
export type AchievementMapActions={
 onTrack:(id:AchievementId|null)=>void;
 onClaim:(id:AchievementId)=>void;
};
type Group='work'|'logistics'|'help'|'automation';
type Node={id:AchievementId; x:number;y:number;group:Group; icon:string};
const GROUPS:ReadonlyArray<{key:Group;label:string;x:number}>=[
 {key:'work',label:'Verarbeitung',x:13},{key:'logistics',label:'Logistik',x:37},
 {key:'help',label:'Hilfe',x:61},{key:'automation',label:'Automatisierung',x:85},
];
export const ACHIEVEMENT_NODES:readonly Node[]=[
 {id:0,x:13,y:28,group:'work',icon:'cube'},
 {id:1,x:13,y:72,group:'work',icon:'sort'},
 {id:3,x:37,y:28,group:'logistics',icon:'cart'},
 {id:4,x:37,y:72,group:'logistics',icon:'clipboard'},
 {id:2,x:61,y:50,group:'help',icon:'paw'},
 {id:5,x:85,y:28,group:'automation',icon:'belt'},
 {id:6,x:85,y:72,group:'automation',icon:'award'},
];
// Connections describe related work, never extra unlock requirements.
export const ACHIEVEMENT_EDGES:readonly (readonly [AchievementId,AchievementId])[]=[
 [0,1],[3,4],[5,6],[1,4],[4,6],[2,4],
];
const icons:Record<string,string>={
 cube:'M12 2 21 7v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10',
 sort:'M3 5h8l-3 3m3-3L8 2 M21 19h-8l3 3m-3-3 3-3 M4 11h6v9H4z M14 4h6v9h-6z',
 cart:'M2 4h3l3 11h11l3-8H7 M9 19h.01 M18 19h.01',
 clipboard:'M8 4H4v18h16V4h-4 M8 2h8v5H8z M8 12h8 M8 16h6',
 paw:'M5 9c-2-2 0-5 2-4s2 4 0 5 M10 6c-1-3 2-5 3-3s1 4-1 4 M16 8c0-3 4-3 4 0s-3 4-4 0 M4 14c-4 1-2 5 1 5s5-3 7-2 3 4 6 3 4-4 1-6-5-6-8-4-4 4-7 4',
 belt:'M3 6h18v12H3z M3 10h18 M3 14h18 M7 8h.01 M12 8h.01 M17 8h.01 M7 16h.01 M12 16h.01 M17 16h.01',
 award:'M12 2 15 6l5 1-1 5 2 5-5 1-4 4-4-4-5-1 2-5-1-5 5-1z M8 12l3 3 5-6',
};
export function validTrackedAchievement(value:unknown):AchievementId|null{
 return BADGES.some(b=>b.id===value)?value as AchievementId:null;
}
export function toggleTrackedAchievement(current:unknown,target:unknown):AchievementId|null{
 const id=validTrackedAchievement(target);
 return id===null?validTrackedAchievement(current):validTrackedAchievement(current)===id?null:id;
}
export function achievementViews(save:Achievements){
 return BADGES.map(b=>{
  const raw=b.progress(save);
  const progress=Math.max(0,Math.min(b.amount,Number.isFinite(raw)?raw:0));
  const claimed=hasBadge(save,b.id);
  const ready=!claimed&&progress>=b.amount;
  return {id:b.id,name:b.name,goal:b.goal,reward:b.reward,progress,
    total:b.amount,progressText:'progressText' in b?b.progressText(save):progress+'/'+b.amount,
    claimed,ready};
 });
}
type AchievementView=ReturnType<typeof achievementViews>[number];
const svgNS='http://www.w3.org/2000/svg';
function make<K extends keyof HTMLElementTagNameMap>(tag:K,cls='',value=''){
 const e=document.createElement(tag);if(cls)e.className=cls;if(value)e.textContent=value;return e;
}
function iconSvg(icon:string){
 const svg=document.createElementNS(svgNS,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const p=document.createElementNS(svgNS,'path');p.setAttribute('d',icons[icon]);svg.append(p);return svg;
}
export class AchievementMap{
 private views:AchievementView[]=[];
 private tracked:AchievementId|null=null;
 private shown:AchievementId|null=null;
 private nodes=new Map<AchievementId,HTMLButtonElement>();
 private title:HTMLElement;
 private goal:HTMLElement;
 private progress:HTMLProgressElement;
 private progressText:HTMLElement;
 private reward:HTMLElement;
 private status:HTMLElement;
 private claim:HTMLButtonElement;
 private track:HTMLButtonElement;
 constructor(private container:HTMLElement,private actions:AchievementMapActions){
  const map=make('div','achievement-map');const scroll=make('div','am-scroll');
  const graph=make('div','am-graph');graph.setAttribute('role','group');graph.setAttribute('aria-label','Erfolgsübersicht – freie Auswahl');
  const wires=document.createElementNS(svgNS,'svg');wires.classList.add('am-wires');wires.setAttribute('viewBox','0 0 100 100');wires.setAttribute('preserveAspectRatio','none');wires.setAttribute('aria-hidden','true');
  for(const [from,to] of ACHIEVEMENT_EDGES){
   const a=ACHIEVEMENT_NODES.find(n=>n.id===from)!,b=ACHIEVEMENT_NODES.find(n=>n.id===to)!;
   const path=document.createElementNS(svgNS,'path');const mx=(a.x+b.x)/2;
   path.setAttribute('d','M '+a.x+' '+a.y+' L '+mx+' '+a.y+' L '+mx+' '+b.y+' L '+b.x+' '+b.y);
   path.setAttribute('vector-effect','non-scaling-stroke');wires.append(path);
  }
  graph.append(wires);
  for(const group of GROUPS){
   const label=make('div','am-group',group.label);label.style.left=group.x+'%';graph.append(label);
  }
  for(const n of ACHIEVEMENT_NODES){
   const button=make('button','am-node am-'+n.group);
   button.type='button';button.style.left=n.x+'%';button.style.top=n.y+'%';
   button.append(iconSvg(n.icon),make('span','am-node-name'),make('span','am-node-status'));
   button.addEventListener('pointerenter',()=>this.show(n.id));
   button.addEventListener('focus',()=>this.show(n.id));
   button.addEventListener('click',()=>this.toggle(n.id));
   this.nodes.set(n.id,button);graph.append(button);
  }
  scroll.append(graph);map.append(scroll);
  const panel=make('section','am-detail');panel.setAttribute('aria-label','Erfolgsdetails');
  this.title=make('strong','am-title');this.goal=make('p','am-goal');
  this.progress=document.createElement('progress');this.progress.setAttribute('aria-label','Fortschritt');
  this.progressText=make('span','am-progress-text');this.reward=make('p','am-reward');
  this.status=make('span','am-status');this.status.setAttribute('aria-live','polite');
  const actionsRow=make('div','am-actions');
  this.track=make('button','am-track','Verfolgen');this.track.type='button';
  this.track.addEventListener('click',()=>{if(this.shown!==null)this.toggle(this.shown);});
  this.claim=make('button','am-claim','Belohnungen abholen');this.claim.type='button';
  this.claim.addEventListener('click',()=>{
   const id=this.shown,v=this.views.find(a=>a.id===id);
   if(id!==null&&v?.ready)this.actions.onClaim(id);
  });
  actionsRow.append(this.track,this.claim);
  panel.append(this.title,this.goal,this.progress,this.progressText,this.reward,this.status,actionsRow);
  map.append(panel);this.container.replaceChildren(map);
 }
 /** Call on open, after progress, after tracking or claiming, and after save reload. */
 update(save:Achievements,tracked:unknown=null){
  this.views=achievementViews(save);this.tracked=validTrackedAchievement(tracked);
  for(const v of this.views){
   const node=this.nodes.get(v.id)!;
   node.dataset.state=v.claimed?'claimed':v.ready?'ready':'progress';
   node.setAttribute('aria-pressed',String(v.id===this.tracked));
   node.setAttribute('aria-label',v.name+'. '+v.goal+'. '+v.progressText+'. '+v.reward);
   node.querySelector('.am-node-name')!.textContent=v.name;
   node.querySelector('.am-node-status')!.textContent=v.claimed?'✓':v.ready?'!':v.progress+'/'+v.total;
  }
  this.show(this.shown??this.tracked??ACHIEVEMENT_NODES[0].id);
 }
 private toggle(id:AchievementId){
  this.tracked=toggleTrackedAchievement(this.tracked,id);
  for(const [nodeId,node] of this.nodes)node.setAttribute('aria-pressed',String(nodeId===this.tracked));
  this.show(id);
  this.actions.onTrack(this.tracked);
 }
 private show(id:AchievementId){
  const v=this.views.find(a=>a.id===id);if(!v)return;this.shown=id;
  for(const [nodeId,node] of this.nodes)node.classList.toggle('am-inspected',id===nodeId);
  this.title.textContent=v.name;this.goal.textContent=v.goal;this.progress.max=v.total;
  this.progress.value=v.progress;this.progressText.textContent=v.progressText;
  this.reward.textContent='Belohnung: '+v.reward;
  this.status.textContent=v.claimed?'Abgeholt':v.ready?'Belohnung verfügbar':'In Arbeit';
  this.track.textContent=this.tracked===id?'Nicht mehr verfolgen':'Verfolgen';
  this.track.setAttribute('aria-pressed',String(this.tracked===id));
  this.claim.disabled=!v.ready;this.claim.textContent=v.claimed?'Abgeholt':'Belohnungen abholen';
 }
}
