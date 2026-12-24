import * as T from 'three';
import type {Rect} from './campus';
import {details} from './park-detail';
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>T.Mesh;
type Kind='staff-recycling'|'air-compressor'|'parts-locker'|'return-pallets'|'paper-bales'|'spill-response';
export type LeftServiceProp={plot:number;kind:Kind;x:number;z:number;w:number;d:number;h:number};
// The broad, formerly empty zone to the left of selected halls is a service
// corridor. Keep the full sidewalk and warehouse approach open. These are
// real stationary installations, not additional player-operable machines.
const specs:readonly [number,Kind,number,number,number][]=[
 [1,'staff-recycling',2.7,1.35,1.48], [2,'air-compressor',2.85,1.46,1.70],
 [3,'parts-locker',2.75,1.50,1.84], [5,'return-pallets',3.10,1.95,1.40],
 [10,'paper-bales',3.10,2.10,1.58], [17,'spill-response',2.95,1.55,1.90]
];
export function leftServiceProps(plots:readonly {id:number;building:Rect;status:string}[]):LeftServiceProp[]{
 return specs.flatMap(([plot,kind,w,d,h])=>{const p=plots.find(p=>p.id===plot);return p&&p.status!=='reserved'?[{plot,kind,x:p.building.x-4.4,z:p.building.z+14,w,d,h}]:[];});
}
const steel=0x87989b,ink=0x354b51,light=0xc3ceca,amber=0xb49a5e;
// The actual base and top correspond to the collision extent. Narrow
// layered panels fit inside that volume, with no floating or hidden props.
export function leftServiceArt(root:T.Object3D,box:Box,s:LeftServiceProp,webgl:boolean){
 const {w,d,h,kind}=s,rects:{x:number;y:number;w:number;h:number;color:number;layer:number}[]=[];
 const color=kind==='staff-recycling'?0x597b72:kind==='air-compressor'?0x607d89:kind==='parts-locker'?0x647782:kind==='return-pallets'?0x987b55:kind==='paper-bales'?0xb99a6d:0xa28850;
 const g=details(root,box,'Seitenhof · '+kind+' '+s.plot,s.x,s.z,webgl,p=>{
  p(0,.08,0,w,.16,d,0x858e87);
  // The entrance-side frontage is +Z; main side panels are set back from
  // the extent, with real corner frames and separate non-coplanar details.
  const bodyW=w-.12,bodyD=d-.10,bodyH=h-.24;
  p(0,.16+bodyH/2,0,bodyW,bodyH,bodyD,color);
  if(kind==='return-pallets'){
   // Actual slats along the top of the returnable pallet stack.
   // The narrow seams are smaller than any walkable gameplay object.
   const n=7,cell=d/n;for(let i=0;i<n;i++){const gap=.045,length=cell-(i===0||i===n-1?gap/2:gap),z=-d/2+(i+.5)*cell+(i===0?-gap/4:i===n-1?gap/4:0);p(0,h-.04,z,w,.08,length,i%2?0xa48760:0x9a7c57);}
  }else if(kind==='paper-bales'){
   // Two visible bound bales: seam and binding strips replace, rather
   // than overlap, the outer upper surfaces to avoid depth fighting.
   const cuts=[-w/2,-w*.32,-w*.29,-.035,.035,w*.29,w*.32,w/2];for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1];if(i===3)continue;p((a+b)/2,h-.04,0,b-a,.08,d,i===1||i===5?ink:i%2?0xb39a6a:0xc0a77a);}
  }else p(0,h-.04,0,w,.08,d,steel);
  const face=(x:number,y:number,ww:number,hh:number,c:number,layer=0)=>rects.push({x,y,w:ww,h:hh,color:c,layer});
  if(kind==='staff-recycling'){
   const accents=[0x708eae,0x80a377,0xb69b55];for(let i=0;i<3;i++){const x=(i-1)*w*.31;face(x,.73,w*.29,1.04,ink);face(x,.73,w*.265,.97,0x738f86,1);face(x,1.04,w*.235,.21,accents[i],2);face(x,.87,w*.19,.13,ink,2);face(x,.46,.17,.11,light,2);}
  }else if(kind==='air-compressor'){
   face(-.42,.86,1.52,1.24,ink);face(-.42,.86,1.34,1.06,0x577583,1);
   for(let i=0;i<8;i++)face(-.42,.47+i*.108,1.14,.042,light,2);
   face(.88,.93,.69,.82,0x526870);face(.88,1.10,.48,.29,ink,1);face(.75,1.10,.15,.13,0x9ebf8f,2);face(1.03,1.10,.12,.13,amber,2);face(.88,.70,.10,.17,light,1);
  }else if(kind==='parts-locker'){
   for(const x of [-w*.25,w*.25]){face(x,.97,w*.46,1.52,ink);face(x,.97,w*.43,1.45,0x788b90,1);for(let i=0;i<3;i++){face(x,.54+i*.48,w*.35,.04,ink,2);face(x,.53+i*.48,.31,.09,light,2);}face(x,1.52,.23,.14,amber,2);}
  }else if(kind==='return-pallets'||kind==='paper-bales'){
   const n=kind==='return-pallets'?7:5,edge=kind==='return-pallets'?0x624f39:0x876e48;
   for(let i=0;i<n;i++){const y=.26+i*(h-.40)/n;face(0,y,w-.23,.08,edge);for(const side of [-1,1])p(side*(w/2-.045),y,0,.018,.08,d-.22,edge);}
   for(const x of [-w*.30,w*.30]){face(x,h*.50,.075,h-.22,ink,1);}
   face(0,h*.68,.48,.20,light,2);
  }else{
   for(const x of [-w*.25,w*.25]){face(x,1.00,w*.46,1.56,ink);face(x,1.00,w*.42,1.48,0x92794d,1);face(x,1.60,w*.31,.22,amber,2);face(x,1.06,.11,.27,light,2);}
   face(0,.37,w-.38,.18,amber,1);for(let i=0;i<9;i++)face((i-4)*.25,.37,.105,.16,ink,2);
  }
  // Ventilation/solid service ribs on both end panels, wholly within hull.
  for(const side of [-1,1])for(let k=0;k<4;k++)p(side*(w/2-.036),.35+k*.17,0,.025,.045,d*.67,kind==='return-pallets'||kind==='paper-bales'?0x846d4e:ink);
 });
 const labels:Record<Kind,string>={'staff-recycling':'WERTSTOFFE','air-compressor':'DRUCKLUFT','parts-locker':'ERSATZTEILE','return-pallets':'LEERGUT','paper-bales':'KARTONBALLEN','spill-response':'HAVARIE-SET'};
 // One rigid, fully authored panel avoids the painter ambiguity of a
 // wide cabinet face hiding one of its small inset door rectangles.
 // It stays inside the actual grounding/collision envelope in both modes.
 const pw=w-.12,ph=h-.24,bottom=.16;
 const panel=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color}));
 panel.position.set(0,bottom+ph/2,d/2-.018);panel.scale.set(pw,ph,1);panel.name='Seitenhof · feste Front '+kind;g.add(panel);
 if(typeof document!=='undefined'){
  const sheet=document.createElement('canvas');sheet.width=640;sheet.height=360;const ctx=sheet.getContext('2d');
  if(ctx){const hex=(c:number)=>'#'+c.toString(16).padStart(6,'0');ctx.fillStyle=hex(color);ctx.fillRect(0,0,sheet.width,sheet.height);
   const xy=(x:number,y:number)=>[(x/pw+.5)*sheet.width,(1-(y-bottom)/ph)*sheet.height];
   for(const q of rects.sort((a,b)=>a.layer-b.layer)){const [x,y]=xy(q.x-q.w/2,q.y+q.h/2);ctx.fillStyle=hex(q.color);ctx.fillRect(x,y,q.w/pw*sheet.width,q.h/ph*sheet.height);}
   const labelW=sheet.width*.57;ctx.fillStyle='#243a43';ctx.fillRect((sheet.width-labelW)/2,10,labelW,37);ctx.fillStyle='#d8e1d5';ctx.font='bold 23px sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillText(labels[kind],sheet.width/2,29,labelW-12);
   const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;const mat=panel.material as T.MeshBasicMaterial;mat.color.setHex(0xffffff);mat.map=tex;panel.userData.display=sheet;
  }
 }
 g.userData.staticDetailDistance=110;g.updateWorldMatrix(true,true);g.userData.staticDetailSphere=new T.Box3().setFromObject(g,true).applyMatrix4(g.matrixWorld.clone().invert()).getBoundingSphere(new T.Sphere());
 return g;
}
