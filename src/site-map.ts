import {districts,type Point,type Sector} from './campus';
import {routeTo} from './transport-route';
import {DEPOT_PRODUCTION,BULK_PRODUCTION,C_METAL,C_RESIDUE,C_BULK,C_SERVICES} from './production-yards';
import {LOGISTICS_BAYS} from './yard-logistics';
import {storageZones} from './campus-storage';

let last='';
export function siteMap(s:Sector|undefined,p:Point,yaw:number,goal?:(Point&{label:string}),production={depot:true,bulk:true,industry:true}){
 const map=document.getElementById('siteMap') as HTMLCanvasElement;
 map.hidden=!s;
 if(!s)return;
 const {x,z,w}=s.lot,scale=264/w;
 const X=(u:number)=>28+Math.max(0,Math.min(264,(u-x)*scale));
 const Z=(v:number)=>28+Math.max(0,Math.min(264,(v-z)*scale));
 const key=[s.code,goal?.label,Math.round(p.x*4),Math.round(p.z*4),Math.round(yaw*80)].join('/');
 if(key===last)return;
 last=key;
 const g=map.getContext('2d')!,{islands,docks}=districts.find(a=>a.s===s)!;
 const paint='#'+s.paint.toString(16).padStart(6,'0');
 g.fillStyle='#112532';g.fillRect(0,0,320,362);
 g.fillStyle='#455965';g.fillRect(28,28,264,264);
 g.fillStyle='#7f96a1';
 for(const u of [.09,.5,.91]){
  g.fillRect(28,20+u*264,264,16);g.fillRect(20+u*264,28,16,264);
 }
 g.fillStyle='#24394a';
 for(const a of islands)g.fillRect(X(a.x),Z(a.z),a.w*scale,a.d*scale);
 g.fillStyle='#526970';for(const a of storageZones.filter(z=>z.sector===s))g.fillRect(X(a.x-a.w/2),Z(a.z-a.d/2),a.w*scale,a.d*scale);
 for(const hub of LOGISTICS_BAYS.filter(b=>b.sector===s.key)){g.fillStyle='#85c4a6';g.fillRect(X(hub.rect.x),Z(hub.rect.z),hub.rect.w*scale,hub.rect.d*scale);g.fillStyle='#13252a';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('LADEN',X(hub.park.x),Z(hub.park.z));}
 if(s.key==='depot')for(const [present,p,title] of [[production.depot,DEPOT_PRODUCTION,'PRESSE'],[production.bulk,BULK_PRODUCTION,'SPERRGUT']] as const)if(present){g.fillStyle='#c5a56d';g.fillRect(X(p.rect.x),Z(p.rect.z),p.rect.w*scale,p.rect.d*scale);g.fillStyle='#13252a';g.font='bold 8px sans-serif';g.fillText(title,X(p.rect.x+p.rect.w/2),Z(p.rect.z+p.rect.d/2));}
 if(s.key==='industry'&&production.industry)for(const [p,title] of [[C_METAL,'METALL'],[C_RESIDUE,'PAPIER'],[C_BULK,'SPERRGUT'],[C_SERVICES,'LEITSTAND']] as const){g.fillStyle='#c5a56d';g.fillRect(X(p.rect.x),Z(p.rect.z),p.rect.w*scale,p.rect.d*scale);g.fillStyle='#13252a';g.font='bold 7px sans-serif';g.fillText(title,X(p.rect.x+p.rect.w/2),Z(p.rect.z+p.rect.d/2));}
 g.strokeStyle=paint;g.lineWidth=5;g.strokeRect(28,28,264,264);
 g.font='bold 27px sans-serif';g.textAlign='center';
 for(const d of docks){
  g.fillStyle='#102231';g.fillRect(X(d.x)-24,Z(d.z)-18,48,36);
  g.fillStyle='#f2feff';g.fillText(d.label,X(d.x),Z(d.z)+10);
 }
 const {angle,metres}=routeTo(p,goal??s.exit,yaw);
 g.fillStyle='#ffcf55';g.fillRect(X(s.exit.x)-10,Z(s.exit.z)-10,20,20);
 if(goal&&docks.some(d=>d.label===goal.label)){
  g.strokeStyle='#ffcf55';g.strokeRect(X(goal.x)-25,Z(goal.z)-19,50,38);
 }
 g.fillText((goal?.label??'Tor')+' · '+metres+' m',181,342);
 function arrow(x:number,y:number,a:number,c:string){
  g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-19);
  g.lineTo(14,14);g.lineTo(0,8);g.lineTo(-14,14);g.closePath();
  g.strokeStyle='#102231';g.lineJoin='round';g.stroke();g.fillStyle=c;g.fill();g.restore();
 }
 arrow(64,332,angle,'#ffcf55');arrow(X(p.x),Z(p.z),-yaw,'white');
}
