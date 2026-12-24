import * as T from 'three';
import {fixedNameplate} from './station-nameplate';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
// These are fixed service assemblies, attached to the solid frame. No
// new part is allowed to occupy the bed, jaw travel or loading aperture.
export function heavyMachineDetails(parent:T.Object3D,box:Box,kind:'depot'|'car'){
 const group=new T.Group();group.name=kind==='depot'?'Lagerpresse · Wartungsaufbau':'Kfz-Presse · Wartungsaufbau';parent.add(group);
 const p=(name:string,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{const m=box(group,x,y,z,w,h,d,c);m.name=name;return m;};
 if(kind==='depot'){
  for(const s of [-1,1]){
   p('Rückwand · Wartungskassette',s*.48,1.45,.814,.72,.94,.027,0x506e6d);
   p('Wartungskassette · Deckel',s*.48,1.47,.831,.61,.77,.007,0x394e54);
   for(const x of [-.27,.27])for(const y of [1.14,1.80])p('Wartungskassette · Schraubkopf',s*.48+x,y,.837,.042,.042,.005,0xa0afb0);
   for(let j=0;j<5;j++)p('Wartungskassette · Lüfterlamelle',s*.48,1.33+j*.075,.837,.42,.028,.005,0x6d8586);
  }
  // Return manifold is confined to the rear wall exterior, above the
  // floor and below the crossbar. The front remains completely open.
  p('Hydraulik · Rücklaufsammler',0,2.14,.819,1.56,.115,.035,0x9aaba9);
  for(const x of [-.67,-.35,.35,.67])p('Hydraulik · Anschluss',x,2.075,.819,.065,.10,.037,0xb4b7a4);
 }else{
  for(const s of [-1,1]){
   const x=s*1.24;
   p('Pressstütze · Servicekasten',x,1.79,-1.238,.266,1.03,.040,0x455461);
   p('Servicekasten · Abdeckung',x,1.79,-1.263,.218,.93,.018,0x786b53);
   for(let j=0;j<6;j++)p('Servicekasten · Lüfterlamelle',x,1.55+j*.095,-1.279,.176,.034,.012,0x354650);
   for(const dx of [-.075,.075])for(const y of [1.37,2.21])p('Servicekasten · Befestigung',x+dx,y,-1.28,.038,.038,.012,0xc3b69b);
   p('Wartung · Schutzkante',x,2.49,-1.237,.24,.11,.037,0xdca54c);
  }
  fixedNameplate(group,'FAHRZEUGPRESSE',0,2.96,-1.286,1.66,.24,Math.PI);
 }
 return group;
}
