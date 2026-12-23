import {RAMP_SITES} from './ramp-layout';
// The original gate road remains the spine of the site. Each side road joins
// one yard only, so a saved vehicle cannot bypass a locked gate.
export type Rect={x:number,z:number,w:number,d:number};
export type Point={x:number,z:number};
export const sectors=[
 {key:'yard',code:'A',name:'Anlieferhof',paint:0x12a8aa,ground:0x899798,
  lot:{x:11,z:-91,w:84,d:84},road:{x:14,z:-7,w:8,d:9.35},exit:{x:18,z:6.85}},
 {key:'depot',code:'B',name:'Umschlaglager',paint:0x408ee0,ground:0x85909e,
  lot:{x:11,z:18,w:96,d:96},road:{x:35,z:10.9,w:10,d:7.1},exit:{x:40,z:6.85}},
 {key:'industry',code:'C',name:'Industriehof',paint:0xf79621,ground:0x8c8981,
  lot:{x:109,z:-49,w:112,d:112},road:{x:73,z:2.3,w:36,d:10.4},exit:{x:71,z:7.5}}
] as const;
export type Sector=typeof sectors[number];
export function contains(r:Rect,x:number,z:number,pad=0){
 return x>=r.x-pad&&x<=r.x+r.w+pad&&z>=r.z-pad&&z<=r.z+r.d+pad;
}
export const sectorAt=(x:number,z:number)=>sectors.find(s=>contains(s.lot,x,z)||contains(s.road,x,z));
export function walls(s:Sector){
 const {x,z,w,d}=s.lot,r=s.road,rects:Rect[]=[];
 const h=(lo:number,hi:number,a:number)=>rects.push({x:lo,z:a-.15,w:hi-lo,d:.3});
 const v=(lo:number,hi:number,a:number)=>rects.push({x:a-.15,z:lo,w:.3,d:hi-lo});
 if(s.key==='industry'){v(z,1.5,x+w);v(13.5,z+d,x+w);}else v(z,z+d,x+w);
 if(s.key==='industry'){
  h(x,x+w,z);h(x,x+w,z+d);
  v(z,r.z,x);v(r.z+r.d,z+d,x);
  h(r.x,x,r.z);h(r.x,x,r.z+r.d);
 }else{
  v(z,z+d,x);
  const north=s.key==='yard',edge=north?z+d:z;
  h(x,x+w,north?z:z+d);
  h(x,r.x,edge);h(r.x+r.w,x+w,edge);
  v(r.z,r.z+r.d,r.x);v(r.z,r.z+r.d,r.x+r.w);
 }
 return rects;
}
export const districts=sectors.map(s=>{
 const {x,z,w,d}=s.lot;
 const islands:Rect[]=[];
 for(const u of [.30,.70])for(const v of [.30,.70]){
  islands.push({x:x+w*u-7,z:z+d*v-5,w:14,d:10});
 }
 const docks=[{x:x+w*.5,z:z+d*.18},{x:x+w*.5,z:z+d*.82},{x:x+w*.85,z:z+d*.5}]
  .map((p,i)=>{const n=RAMP_SITES[(s.code.charCodeAt(0)-65)*3+i];return {x:n.x as number,z:n.z as number,roadZ:n.roadZ as number,legacyX:p.x,legacyZ:p.z,relocated:true,label:s.code+(i+1),sector:s};});
 return {s,islands,docks,edges:walls(s)};
});
export const docks=districts.flatMap(d=>d.docks);
export type Dock=typeof docks[number];
// Set before building any geometry. Keep each Dock reference stable so
// lines, work animations, paddocks, collision, map and QA agree.
export function dockStop(d:Dock):Point{return {x:d.x,z:d.relocated?d.z+Math.sign(d.roadZ-d.z)*2.6:d.z};}
export function configureDocks(layout:readonly boolean[]){
 for(const [i,d] of docks.entries()){
  const n=RAMP_SITES[i];d.relocated=layout[i]!==false;
  d.x=d.relocated?n.x:d.legacyX;d.z=d.relocated?n.z:d.legacyZ;
  d.roadZ=d.relocated?n.roadZ:d.legacyZ;
 }
}

export function campusSpace(x:number,z:number,margin:number,yard:boolean,depot:boolean,industry:boolean){
 const district=districts.find(({s})=>contains(s.lot,x,z)||contains(s.road,x,z));
 if(!district)return null;
 const {s,islands,edges}=district;
 if(!yard||(s.key!=='yard'&&!depot)||(s.key==='industry'&&!industry))return false;
 return !islands.some(a=>contains(a,x,z,margin+.18))&&!edges.some(a=>contains(a,x,z,margin+.12));
}
// Return via the opening in the perimeter, then use the original gate route.
export function approach(s:Sector):Point{
 return s.key==='industry'?{x:114,z:7.5}:{x:s.exit.x,z:s.key==='yard'?-12:23};
}
