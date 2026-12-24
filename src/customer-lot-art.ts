import * as T from 'three';
import type {CustomerSite} from './customer-world';
import type {Rect} from './campus';
export type CustomerMark=Rect&{kind:string;color:number};
const trim=0xbfc3b2,paint=0xe5dfcb,amber=0xe5c471,asphalt=0x59676d;
// All decorative surfaces are a single ordered layer on the original lot.
// The working / pickup region stays identical and physically unobstructed.
export function customerLotPlan(s:CustomerSite):CustomerMark[]{
 const {lot,x,z,id}=s,marks:CustomerMark[]=[];
 const side=Math.sign(s.roadZ-z)||1;
 const add=(kind:string,xx:number,zz:number,w:number,d:number,color:number)=>{
  const a=Math.max(lot.x,xx),b=Math.min(lot.x+lot.w,xx+w),c=Math.max(lot.z,zz),e=Math.min(lot.z+lot.d,zz+d);
  if(b>a&&e>c)marks.push({kind,x:a,z:c,w:b-a,d:e-c,color});
 };
 const rect=(kind:string,dx:number,dz:number,w:number,d:number,color:number)=>add(kind,x+dx-w/2,z+dz-d/2,w,d,color);
 rect('base',0,0,lot.w,lot.d,s.lotColor);
 // Approach follows the actual 12m access exactly; no planted or parking
 // surface enters it. For the logistics site the road is itself the spine.
 if(s.access)rect('access',0,side*13.0,11.8,18.0,asphalt);
 else{
  rect('access',0,0,lot.w,12,asphalt);
  // The logistics lot is part of the through-road network. Join the
  // actual highway edge markings at both ends, keeping the real pickup
  // region and turn-in paths clear of painted stripes.
  for(const sign of [-1,1]){
   for(const dz of [-5.48,5.48])rect('through-edge',sign*(lot.w/2-3.9),dz,7.8,.14,paint);
   for(const dx of [10,19])rect('through-center',sign*dx,0,3,.14,paint);
  }
 }
 // Individual customer property usage, not eight identical grey slabs.
 for(const sign of [-1,1]){
  const dx=sign*19.0,zz=side*12.5;
  if(id==='residential'){
   rect('garden',dx,zz,12.0,14.5,0x77936b);
   rect('garden-edge',dx,zz-side*7.0,12,.18,trim);
   for(let j=0;j<4;j++)rect('walk-stones',dx-sign*2.5,zz-side*(4.9-j*2.2),1.55,1.55,0xb6b6a2);
   rect('driveway',sign*10.0,zz,3.8,15,0x929b98);
  }else if(id==='farm'){
   rect('field',dx,zz,12,14.5,0x887956);
   for(let j=0;j<6;j++)rect('field-row',dx-4.6+j*1.84,zz,1.10,13.7,j%2?0x819356:0x849867);
   rect('farm-track',sign*10,zz,3.6,15,0xb7a37c);
  }else if(id==='construction'){
   rect('gravel-yard',dx,zz,14.5,14,0xae9b80);
   for(let j=0;j<4;j++){rect('materials-lane',sign*(13.0+j*3.2),zz,2.65,9.2,0x978f7c);}
   rect('gravel-edge',dx,zz-side*7,14.5,.18,0x70776f);
  }else if(id==='supermarket'||id==='workshop'||id==='tradepark'){
   rect('parking',dx,zz,15.4,14.0,0x616e72);
   for(let j=0;j<5;j++)rect('parking-divider',sign*(11.55+j*3.65),zz, .12,5.2,paint);
   rect('parking-stop',dx,zz-side*2.65,14.8,.12,paint);
   rect('pedestrian',dx,zz-side*6,15.4,1.55,0xb9bdb1);
   for(let j=0;j<6;j++)rect('paving-joint',dx-6.5+j*2.6,zz-side*6,.05,1.5,0x82908b);
  }else{
   rect('loading-apron',dx,zz,14.2,14,0x84918f);
   for(let j=0;j<4;j++){rect('truck-line',dx-5.6+j*3.75,zz,.13,10,paint);}
   rect('truck-stop',dx,zz-side*5.1,13.2,.16,amber);
  }
 }
 // Actual pedestrian strip along the building frontage.
 for(const b of s.buildings){
  const front=s.z<s.roadZ?1:-1;
  rect('walkway',b.x-x,b.z-z+front*(b.d/2+1.1),b.w-.15,2.2,0xc3c5b7);
  for(let dx=-b.w/2+2;dx<b.w/2-1;dx+=2.4)rect('walk-joint',b.x-x+dx,b.z-z+front*(b.d/2+1.1),.06,2.12,0x89948f);
 }
 // Original seven-by-eight pickup center. Its facing entry remains open.
 if(!s.access)return marks; // the logistics through-road retains its road marking, not a painted obstacle.
 rect('collection-pad',0,0,7.0,8.0,0x50666c);
 for(const dx of [-3.45,3.45])rect('pickup-edge',dx,0,.12,7.9,amber);
 rect('pickup-stop',0,-side*3.94,6.78,.12,amber);
 for(const dx of [-2.75,2.75])rect('pickup-entry',dx,side*3.94,1.32,.12,amber);
 for(const dx of [-1.2,1.2])for(let i=0;i<3;i++)rect('pickup-guide',dx,-2.7+i*2.0,.115,.95,paint);
 return marks;
}
export function customerLotSurface(root:T.Object3D,s:CustomerSite,webgl:boolean){
 const r=s.lot,cx=r.x+r.w/2,cz=r.z+r.d/2,marks=customerLotPlan(s);
 let material:T.Material;
 if(webgl){
  const tex=document.createElement('canvas');tex.width=1024;tex.height=832;const g=tex.getContext('2d')!;
  g.scale(tex.width/r.w,tex.height/r.d);g.translate(-r.x,-r.z);
  for(const m of marks){g.fillStyle='#'+m.color.toString(16).padStart(6,'0');g.fillRect(m.x,m.z,m.w,m.d);}
  const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;material=new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 }else material=new T.MeshLambertMaterial({color:s.lotColor});
 const mesh=new T.Mesh(new T.PlaneGeometry(r.w,r.d),material);mesh.name='Kundenhof · Grundstücksgestaltung '+s.id;mesh.rotation.x=-Math.PI/2;mesh.position.set(cx,.009,cz);
 mesh.userData.customerLotPaint=marks;mesh.userData.groundPaintPass=.51;
 if(!webgl)mesh.userData.groundPaint=marks.map(m=>({paint:'#'+m.color.toString(16).padStart(6,'0'),points:[[m.x,m.z],[m.x+m.w,m.z],[m.x+m.w,m.z+m.d],[m.x,m.z+m.d]].map(([x,z])=>new T.Vector3(x-cx,cz-z,0))}));
 root.add(mesh);return mesh;
}
