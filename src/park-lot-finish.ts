import * as T from 'three';
import type {Rect} from './campus';
type Lot={lot:Rect;apron:Rect;walk:Rect;entry:{x:number;z:number};status:string};
type Slot={x:number;z:number};
export type PlotPaint=Rect&{kind:string;color:number};
const concrete=0xa3aaa4,apronColor=0x909b99,grass=0x718e70,walk=0xc6c9bb,white=0xe2ded1;
// Match the reference's narrow green buffers, boundary paths and clearly
// defined loading/parking entrances. All are flat surface colors on the
// existing collision slabs, not new obstacles in the truck approach.
export function parkLotPaint(p:Lot,slots:readonly Slot[]=[]):PlotPaint[]{
 const {lot:r,apron,entry}=p,marks:PlotPaint[]=[];
 function rect(kind:string,color:number,x:number,z:number,w:number,d:number){
  const a=Math.max(x,r.x),b=Math.min(x+w,r.x+r.w),c=Math.max(z,r.z),e=Math.min(z+d,r.z+r.d);
  if(b>a&&e>c)marks.push({kind,color,x:a,z:c,w:b-a,d:e-c});
 }
 rect('base',concrete,r.x,r.z,r.w,r.d);
 rect('working-apron',apronColor,apron.x,apron.z,apron.w,apron.d);
 // Planting bands are kept at the very edges of the plot, outside
 // the work apron and outside parked trucks and machine envelopes.
 for(const side of [-1,1]){
  const x=side<0?r.x+.28:r.x+r.w-1.85;
  rect('green-side',grass,x,r.z+.28,1.57,r.d-.56);
  rect('curb',0xb2b9ac,side<0?x+1.57:x-.18,r.z+.28,.18,r.d-.56);
 }
 rect('green-rear',grass,r.x+2.4,r.z+.30,r.w-4.8,2.2);
 rect('curb',0xb2b9ac,r.x+2.4,r.z+2.5,r.w-4.8,.18);
 const throat=p.status==='parking'?r.w-5:18,front=r.z+r.d;
 for(const [a,b] of [[r.x+2.4,entry.x-throat/2],[entry.x+throat/2,r.x+r.w-2.4]]){
  rect('green-front',grass,a,front-2.0,b-a,1.72);
  rect('curb',0xb2b9ac,a,front-2.18,b-a,.18);
 }
 rect('driveway',apronColor,entry.x-throat/2,apron.z+apron.d,throat,Math.max(0,front-(apron.z+apron.d)));
 // Pedestrian path along the side of the facility; no stripe across the
 // loading apron or vehicle throat.
 rect('pedestrian',walk,p.walk.x,p.walk.z,p.walk.w,p.walk.d);
 rect('walking-edge',0xb8bfb5,p.walk.x+p.walk.w-.11,p.walk.z,.11,p.walk.d);
 for(let z=p.walk.z+3;z<p.walk.z+p.walk.d-1;z+=3)rect('walk-joint',0x9ca49c,p.walk.x,z,p.walk.w,.055);
 // Storm drains at the apron margins look like inset iron grates, not
 // raised obstacles. Keep them clear of marked bays, driveway and sidewalk.
 for(const x of [apron.x+.7,apron.x+apron.w-.7])for(const z of [apron.z+4,apron.z+apron.d-4]){
  rect('drain-frame',0x68716e,x-.35,z-.60,.70,1.20);
  rect('drain-recess',0x38494b,x-.28,z-.53,.56,1.06);
  for(let j=0;j<7;j++)rect('drain-bar',0x89938f,x-.28,z-.49+j*.15,.56,.065);
 }
 // Only unobtrusive service-strip joints and actual parking stalls.
 if(p.status==='parking'){
  for(const slot of slots){
   for(const side of [-1,1])rect('parking-side',white,slot.x+side*4-.07,slot.z-5,.14,10);
   rect('parking-end',white,slot.x-4,slot.z-5,8,.14);
  }
 }else{
  const left=apron.x+.4,right=apron.x+apron.w-.4;
  for(const x of [left+4,right-4])for(let z=apron.z+6;z<apron.z+apron.d-4;z+=6)rect('service-joint',0x818c87,x-2.2,z,4.4,.085);
 }
 return marks;
}
export function parkLotSurface(root:T.Object3D,p:Lot,marks:readonly PlotPaint[],webgl:boolean){
 const r=p.lot,cx=r.x+r.w/2,cz=r.z+r.d/2;
 let material:T.Material;
 if(webgl){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=512;const ctx=sheet.getContext('2d')!;
  ctx.scale(sheet.width/r.w,sheet.height/r.d);ctx.translate(-r.x,-r.z);
  for(const m of marks){ctx.fillStyle='#'+m.color.toString(16).padStart(6,'0');ctx.fillRect(m.x,m.z,m.w,m.d);}
  // Restrained surface variety on the broad industrial aprons, not
  // randomly drawn stripes. Detail masks remain within concrete.
  let seed=1951;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<320;i++){
   const x=p.apron.x+1+rand()*(p.apron.w-2),z=p.apron.z+1+rand()*(p.apron.d-2);
   ctx.fillStyle=i%2?'#5c6a611a':'#d2d2be16';ctx.fillRect(x,z,.08+rand()*.12,.08+rand()*.9);
  }
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  material=new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 }else material=new T.MeshBasicMaterial({color:concrete});
 const mesh=new T.Mesh(new T.PlaneGeometry(r.w,r.d),material);mesh.name='Grundstück · Grünstreifen, Gehweg und Hof';
 mesh.rotation.x=-Math.PI/2;mesh.position.set(cx,.006,cz);
 mesh.userData.plotPaint=marks;
 if(!webgl)mesh.userData.groundPaint=marks.map(m=>({paint:'#'+m.color.toString(16).padStart(6,'0'),points:[[m.x,m.z],[m.x+m.w,m.z],[m.x+m.w,m.z+m.d],[m.x,m.z+m.d]].map(([x,z])=>new T.Vector3(x-cx,cz-z,0))}));
 root.add(mesh);return mesh;
}
