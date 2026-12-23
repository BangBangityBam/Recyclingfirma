import * as T from 'three';
import {Kit,navy,mint,gold,ivory} from './enamel';

export function pressCasing(hopper:T.Group,w:number,front:number,accent:number){
 const k=new Kit();
 for(const s of [-1,1]){
  // End covers surround the visor. Lip and lower grille face out of the bay.
  const x=s*w*.45;
  k.add('pin',x,2.71,front+.141,.31,.078,.31,navy,Math.PI/2);
  k.add('pin',x,2.71,front+.19,.204,.035,.204,gold,Math.PI/2);
  k.add('pin',x,2.71,front+.219,.082,.026,.082,ivory,Math.PI/2);
  k.add('case',x,.42,front+.128,.193,.35,.04,navy);
  for(let i=-1;i<=1;i++)k.add('case',x,.42+i*.087,front+.157,.14,.032,.023,ivory);
  const a=s*w*.485;
  for(const y of [1.27,1.61,1.95]){
   k.add('pin',a,y,.376,.108,.042,.108,navy,Math.PI/2);
   k.add('pin',a,y,.402,.062,.016,.062,ivory,Math.PI/2);
  }
  k.add('strip',s*.32*w,.169,front+.039,.34*w,.071,.028,accent);
 }
 k.add('pad',0,2.59,front+.215,.19,.037,.033,mint);
 k.finish(hopper,'Metallpresse · Lagerdeckel');
}

export function craneCowl(turret:T.Group,c:number){
 const k=new Kit();
 for(const s of [-1,1]){
  const x=-.46+s*.35;
  k.add('case',x,2.95,-1.071,.23,.111,.052,navy);
  k.add('pad',x,2.95,-1.102,.158,.062,.027,ivory);
  k.add('pin',.53+s*.346,2.66,.05,.43,.065,.43,navy,0,Math.PI/2);
  k.add('pin',.53+s*.39,2.66,.05,.28,.03,.28,c,0,Math.PI/2);
  k.add('pin',.53+s*.41,2.66,.05,.14,.018,.14,ivory,0,Math.PI/2);
 }
 for(let i=0;i<4;i++)k.add('case',.87,1.72+i*.154,.05,.045,.071,.53,navy);
 k.finish(turret,'Kran · Drehzapfen und Arbeitsleuchten');
}
