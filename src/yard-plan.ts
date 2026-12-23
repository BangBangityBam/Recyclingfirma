import {districts,type Point,type Rect} from './campus';
import {DEPOT_PRODUCTION,BULK_PRODUCTION,C_METAL,C_RESIDUE,C_BULK,C_SERVICES} from './production-yards';
import {LOGISTICS_BAYS} from './yard-logistics';
import {HALL} from './hall';
import {storageZones} from './campus-storage';
import {lines,stages,type Line} from './yard-lines';

export function drawPlan(canvas:HTMLCanvasElement,player:Point,access:boolean[],selected:number,enabled:(l:Line)=>boolean,production={depot:true,bulk:true,industry:true}){
 const g=canvas.getContext('2d')!;
 g.setTransform(1,0,0,1,0,0);
 g.fillStyle='#102532';g.fillRect(0,0,canvas.width,canvas.height);
 g.setTransform(4,0,0,4,168,412);
 function rect(r:Rect,fill:string,border?:string){
  g.fillStyle=fill;g.fillRect(r.x,r.z,r.w,r.d);
  if(border){g.strokeStyle=border;g.lineWidth=.85;g.strokeRect(r.x,r.z,r.w,r.d);}
 }
 function label(text:string,x:number,z:number,size=5.5,color='#fbf5de'){
  g.font='bold '+size+'px sans-serif';g.fillStyle=color;g.textAlign='center';g.fillText(text,x,z);
 }
 for(let j=-90;j<120;j+=10)rect({x:-42,z:j,w:274,d:.15},'#233947');
 for(let j=-40;j<230;j+=10)rect({x:j,z:-103,w:.15,d:230},'#233947');
 rect({x:HALL.minX,z:HALL.minZ,w:HALL.maxX-HALL.minX,d:HALL.maxZ-HALL.minZ},'#344c54','#c1d2cd');
 label('Start',-12,2,7);
 rect({x:10,z:2,w:63,d:10},'#708698');
 for(const [i,{s,islands,docks}] of districts.entries()){
  const {x,z,w,d}=s.lot,color=access[i]?['#32d3be','#68afff','#ffad3a'][i]:'#809097';
  rect(s.lot,access[i]?'#324f5e':'#233541',color);rect(s.road,access[i]?'#708698':'#34424a');
  for(const f of [.09,.5,.91]){
   rect({x:x+w*f-2.25,z,w:4.5,d},'#536c79');rect({x,z:z+d*f-2.25,w,d:4.5},'#536c79');
  }
  for(const a of islands)rect(a,'#152d39',color);
  if(access[i])for(const a of storageZones.filter(z=>z.sector===s))rect({x:a.x-a.w/2,z:a.z-a.d/2,w:a.w,d:a.d},'#59717a');
  const heading=s.code+' · '+stages[i];
  const top=i===1?z+d+7.5:z-3.4;
  label(heading,x+w/2,top,6.2,color);
  if(!access[i]){label('Gesperrt',x+w/2,z+d*.52,6);continue;}
  for(const a of islands.slice(0,i===0?2:1)){
   rect(a,'#ffc44e');label('W',a.x+7,a.z+7,6,'#132b44');
  }
  for(const hub of LOGISTICS_BAYS.filter(b=>b.sector===s.key)){rect(hub.rect,'#719d8b',color);label('Ladehof',hub.rect.x+hub.rect.w/2,hub.rect.z+hub.rect.d/2+1.5,4.0,'#102431');}
  if(s.key==='depot')for(const [present,p,title] of [[production.depot,DEPOT_PRODUCTION,'Presse'],[production.bulk,BULK_PRODUCTION,'Sperrgut']] as const)if(present){rect(p.rect,'#bb9d64',color);label(title,p.rect.x+p.rect.w/2,p.rect.z+p.rect.d/2+1.5,4,'#102431');}
  if(s.key==='industry'&&production.industry)for(const [p,title] of [[C_METAL,'Metall/Kfz'],[C_RESIDUE,'Papier'],[C_BULK,'Sperrgut'],[C_SERVICES,'Leitstand']] as const){rect(p.rect,'#b9a773',color);label(title,p.rect.x+p.rect.w/2,p.rect.z+p.rect.d/2+1.5,3.4,'#102431');}
  for(const [j,p] of docks.entries()){
   const l=lines[i*3+j];
   rect({x:p.x-6,z:p.z-4.5,w:12,d:9},selected===l.id?'#ffdd70':enabled(l)?'#66f6ac':color);
   label(p.label,p.x,p.z+2,5.75,'#102431');
  }
 }
 g.beginPath();g.arc(player.x,player.z,3.2,0,2*Math.PI);g.fillStyle='white';g.fill();g.lineWidth=1;g.strokeStyle='#101e24';g.stroke();
}
