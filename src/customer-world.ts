// The outside region is a real drivable road network, not a teleport or
// a menu. Distances are kilometres along its axis-aligned centreline.
import type * as T from 'three';
import type {Rect} from './campus';
import {parkSurface,parkBlocked,PARK_ROADS,PARK_PLOTS} from './empire-campus';
import {streetGaps,streetPaint,streetPaintMesh,streetShoulders} from './street-finish';
import {TERRAIN} from './landscape';
import {safeVergeTree,addVergeTrees,type VergeTree} from './tree-art';
import {industrialFacade,pitchedRoof,details,type BuildingForm} from './park-detail';
export type CustomerSiteId='residential'|'supermarket'|'construction'|'workshop'|'logistics'|'satellite'|'farm'|'tradepark';
import {FACTORY_EXIT,CUSTOMER_RING} from './customer-network';
export {FACTORY_EXIT,CUSTOMER_RING} from './customer-network';
export const ROAD_DEPOT={x:245,z:23,w:18,d:16} as const;
// Adjacent to the west side of the staging bay, outside vehicle clearance.
export const ROAD_DISPATCH={x:234.5,z:23,w:.8,d:.64,h:1.58} as const;
export const ROAD_DEPOT_LOT:Rect={x:232,z:13.5,w:26,d:20.5};
export const DRIVER_DEPOT_LOT:Rect={x:263,z:13.5,w:32,d:31.5};
export const DRIVER_DEPOT={x:279,z:30} as const;
export const DRIVER_DEPOT_2_LOT:Rect={x:314,z:13.5,w:32,d:31.5};
export const DRIVER_DEPOT_2={x:330,z:30} as const;
export const SATELLITE_PANEL={x:1313,z:92,w:.8,d:.64,h:1.58} as const;
// Along the eastern apron, clear of the central manual bay and western route.
export const SATELLITE_RACKS=[{x:1320,z:87,w:6,d:2.4,h:2.2},{x:1320,z:92,w:6,d:2.4,h:2.2}] as const;
type Footprint={x:number;z:number;w:number;d:number;h:number;color:number};
type SiteSpec={id:CustomerSiteId;name:string;x:number;z:number;buildColor:number;lotColor:number;roadZ?:number};
export type CustomerSite=SiteSpec&{roadZ:number;lot:Rect;access:Rect|null;km:number;buildings:readonly Footprint[]};
const specs:readonly SiteSpec[]=[
 {id:'residential',name:'Wohngebiet',x:400,z:-65,buildColor:0xbfa58d,lotColor:0x9d9891},
 {id:'supermarket',name:'Supermarkt',x:620,z:95,buildColor:0xc5b79e,lotColor:0x989ca0},
 {id:'construction',name:'Baustelle',x:810,z:-95,buildColor:0xb9aa84,lotColor:0xa9967c},
 {id:'workshop',name:'Werkstatt',x:1000,z:82,buildColor:0x879e9f,lotColor:0x919995},
 {id:'logistics',name:'Logistikzentrum',x:1180,z:7.5,buildColor:0x8395a5,lotColor:0x8c9399},
 {id:'satellite',name:'Satellitenhof',x:1300,z:95,buildColor:0xb3a78f,lotColor:0x98988b},
 {id:'farm',name:'Landwirtschaftshof',x:1060,z:265,roadZ:CUSTOMER_RING.z,buildColor:0xa7a08a,lotColor:0x97947e},
 {id:'tradepark',name:'Gewerbepark',x:1230,z:145,roadZ:CUSTOMER_RING.z,buildColor:0x85989e,lotColor:0x909c9d}
];
export const CUSTOMER_SITES:readonly CustomerSite[]=specs.map(s=>{
 const {x,z}=s,lot:Rect={x:x-27,z:z-22,w:54,d:44};
 const roadZ=s.roadZ??FACTORY_EXIT.z,north=z<roadZ,same=z===roadZ;
 // The approach meets the lot boundary exactly, widening into a generous
 // turnaround. Neither buildings nor decoration occupy its centreline.
 const access=same?null:north?{x:x-6,z:z+22,w:12,d:roadZ-6-(z+22)}:
  {x:x-6,z:roadZ+6,w:12,d:z-22-(roadZ+6)};
 const buildings:Footprint[]=[
  {x:x-17,z:z+(same?11:north?-10:10),w:13,d:13,h:s.id==='residential'?6:5,color:s.buildColor},
  {x:x+17,z:z+(same?11:north?-10:10),w:13,d:13,h:s.id==='logistics'?7:4.6,color:s.buildColor}
 ];
 const ring=roadZ!==FACTORY_EXIT.z;
 const axisDistance=ring?Math.abs(CUSTOMER_RING.west-ROAD_DEPOT.x)+Math.abs(roadZ-FACTORY_EXIT.z)+Math.abs(x-CUSTOMER_RING.west)+Math.abs(z-roadZ):Math.abs(x-ROAD_DEPOT.x)+Math.abs(z-FACTORY_EXIT.z);
 const km=(Math.abs(FACTORY_EXIT.z-ROAD_DEPOT.z)+axisDistance)/1000;
 return {...s,roadZ,lot,access,km,buildings};
});
export function outsideDistanceKm(id:CustomerSiteId){const site=CUSTOMER_SITES.find(s=>s.id===id);if(!site)throw Error('Unknown customer site: '+id);return site.km;}
const logistics=CUSTOMER_SITES.find(s=>s.id==='logistics')!.lot;
const roadRects:Rect[]=[
 {x:FACTORY_EXIT.x,z:FACTORY_EXIT.z-6,w:logistics.x-FACTORY_EXIT.x,d:12},
 {x:logistics.x+logistics.w,z:FACTORY_EXIT.z-6,w:CUSTOMER_RING.east+6-(logistics.x+logistics.w),d:12},
 // Three non-overlapping slabs connect the two parallel roads into a ring.
 {x:CUSTOMER_RING.west-6,z:FACTORY_EXIT.z+6,w:12,d:CUSTOMER_RING.z-6-(FACTORY_EXIT.z+6)},
 {x:CUSTOMER_RING.east-6,z:FACTORY_EXIT.z+6,w:12,d:CUSTOMER_RING.z-6-(FACTORY_EXIT.z+6)},
 {x:CUSTOMER_RING.west-6,z:CUSTOMER_RING.z-6,w:CUSTOMER_RING.east-CUSTOMER_RING.west+12,d:12},
 ...CUSTOMER_SITES.flatMap(s=>s.access?[s.access]:[])
];
const lots=CUSTOMER_SITES.map(s=>s.lot);
const surfaces=[...roadRects,...lots,ROAD_DEPOT_LOT,DRIVER_DEPOT_LOT,DRIVER_DEPOT_2_LOT];
export const CUSTOMER_FOOTPRINTS=CUSTOMER_SITES.flatMap(s=>s.buildings);
const obstacles=[...CUSTOMER_FOOTPRINTS,ROAD_DISPATCH,SATELLITE_PANEL,...SATELLITE_RACKS];
function contains(r:Rect,x:number,z:number){return x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d;}
export function customerSiteAt(x:number,z:number){return CUSTOMER_SITES.find(s=>contains(s.lot,x,z));}
function onSurface(x:number,z:number){
 // The 4m transition only permits crossing from the existing campus into
 // the opening. The actual physical campus floor already covers this region.
 return (x>=FACTORY_EXIT.x-4&&x<=FACTORY_EXIT.x&&Math.abs(z-FACTORY_EXIT.z)<=6)||surfaces.some(r=>contains(r,x,z))||parkSurface(x,z);
}
export function outsideSpace(x:number,z:number,margin=0):boolean|null{
 if(x<FACTORY_EXIT.x)return null;
 if(![x,z,margin].every(Number.isFinite)||margin<0)return false;
 // Exact corner and centreline checks for the axis-aligned union, so road
 // joins admit ordinary vehicles while keeping margins away from voids.
 for(const dx of [-margin,0,margin])for(const dz of [-margin,0,margin])if(!onSurface(x+dx,z+dz))return false;
 return !parkBlocked(x,z,margin)&&!obstacles.some(b=>Math.abs(x-b.x)<=b.w/2+margin&&Math.abs(z-b.z)<=b.d/2+margin);
}
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>T.Mesh;
type Solid=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>{mesh:T.Mesh};
export function buildCustomerWorld(root:T.Group,box:Box,solid?:Solid,webgl=false){
 root.name='Außenwelt · Kundenstrecken';root.userData.exterior=true;
 // The shared continuous landscape supplies the verge beneath every road.
 function floor(r:Rect,c:number){
  const x=r.x+r.w/2,z=r.z+r.d/2;
  const mesh=solid?solid(x,-.20,z,r.w,.4,r.d,c).mesh:box(root,x,-.20,z,r.w,.4,r.d,c);
  root.add(mesh);mesh.userData.shell=true;
 }
 for(const r of roadRects)floor(r,0x59656b);
 floor(ROAD_DEPOT_LOT,0x87938e);floor(DRIVER_DEPOT_LOT,0x87938e);floor(DRIVER_DEPOT_2_LOT,0x87938e);
 for(const site of CUSTOMER_SITES){
  floor(site.lot,site.lotColor);
  for(const b of site.buildings){
   // Actual physical collider is installed by fitObstacles, with exactly
   // the same footprint/height as this visible simple shell.
   const form:BuildingForm=site.id==='residential'?'residential':site.id==='supermarket'?'market':site.id==='farm'?'farm':site.id==='workshop'?'workshop':site.id==='logistics'||site.id==='satellite'?'logistics':'production';
   const gable=form==='residential'||form==='farm';
   const eave=gable?b.h-Math.min(1.45,b.h*.28):b.h;
   industrialFacade(root,box,{...b,h:eave},form,b.color,webgl,site.z<site.roadZ?1:-1);
   if(gable)pitchedRoof(root,b,eave,form==='residential'?0x985e48:0x7e6b50);
  }
  // The destination is more than a uniformly coloured rectangle: a
  // paved, recognisable access path meets the real collection bay, and
  // concrete walk strips follow the building frontage. All are flush art.
  const approachSide=Math.sign(site.roadZ-site.z),yardArt=details(root,box,'Kundenhof · Zufahrt und Gehwege',site.x,site.z,webgl,p=>{
   if(approachSide){
    p(0,.004,approachSide*13.5,11.8,.006,17,0x69777b);
    for(const side of [-1,1])p(side*5.58,.010,approachSide*13.5,.11,.012,16.8,0xbec8bf);
   }
   for(const b of site.buildings){const front=site.z<site.roadZ?1:-1;
    p(b.x-site.x,.004,b.z-site.z+front*(b.d/2+1.05),b.w-.15,.006,2.1,0xbac0b7);
   }
   if(site.id==='residential'||site.id==='farm')for(const side of [-1,1])p(side*23.5,.004,approachSide*12.5,5.8,.006,12.5,site.id==='farm'?0x9b9a74:0x8f9d7c);
   else if(site.id==='supermarket'||site.id==='workshop'||site.id==='tradepark'){
    for(const side of [-1,1])for(let k=0;k<3;k++){const x=side*(8.6+k*3.0);p(x,.010,approachSide*15,.12,.012,4.7,0xd2cdbb);}
   }
  });for(const m of yardArt.children)m.userData.shell=true;
  // A clearly painted collection bay, entirely free of solid objects.
  for(const side of [-1,1]){
   box(root,site.x+side*3.5,.007,site.z,.12,.014,8,0xf2d475);
   box(root,site.x,.007,site.z+side*4,7,.014,.12,0xf2d475);
  }
 }
 // Mark the outside road vehicle staging/return depot on its own floor.
 // No stored road vehicle occupies an original industrial traffic lane.
 for(const side of [-1,1]){
  box(root,ROAD_DEPOT.x+side*ROAD_DEPOT.w/2,.023,ROAD_DEPOT.z,.13,.012,ROAD_DEPOT.d,0xf2d475);
  box(root,ROAD_DEPOT.x,.023,ROAD_DEPOT.z+side*ROAD_DEPOT.d/2,ROAD_DEPOT.w,.012,.13,0xf2d475);
 }
 for(const side of [-1,1]){
  box(root,DRIVER_DEPOT_2.x+side*4.1,.023,34,.13,.012,3.4,0xf2d475);
  box(root,DRIVER_DEPOT_2.x,.023,34+side*1.7,8.2,.012,.13,0xf2d475);
 }
 // Dispatch desk faces east, toward the open staging pad.
 box(root,ROAD_DISPATCH.x,.12,ROAD_DISPATCH.z,.8,.24,.64,0x3d525a);
 box(root,ROAD_DISPATCH.x,.70,ROAD_DISPATCH.z,.56,1.40,.56,0x536d73);
 box(root,ROAD_DISPATCH.x,1.36,ROAD_DISPATCH.z,.78,.44,.64,0x344b53);
 box(root,ROAD_DISPATCH.x+.391,1.36,ROAD_DISPATCH.z,.022,.29,.49,0x75aaac);
 // Satellite receiving desk and marked physical storage racks.
 const desk=SATELLITE_PANEL;box(root,desk.x,.79,desk.z,desk.w,desk.h,desk.d,0x536d73);box(root,desk.x,1.37,desk.z-.325,.63,.29,.02,0x75aaac);
 for(const r of SATELLITE_RACKS){box(root,r.x,.22,r.z,r.w,.44,r.d,0x544b36);box(root,r.x,1.32,r.z,r.w,1.76,r.d,0x687f80);for(const x of [-2.85,0,2.85])box(root,r.x+x,1.32,r.z,r.w*.035,1.76,r.d+.02,0xb9a070);}
 // One depth-stable road paint layer; connect the actual customer,
 // depot and industrial park driveways rather than painting across them.
 for(const r of roadRects){
  const neighbours=[...roadRects,...PARK_ROADS],gaps=streetGaps(r,neighbours,[...lots,ROAD_DEPOT_LOT,DRIVER_DEPOT_LOT,DRIVER_DEPOT_2_LOT]);
  streetPaintMesh(root,r,streetPaint(r,gaps),webgl,'Straße · Fahrbahnmarkierungen');
  streetShoulders(root,r,gaps,TERRAIN.top,webgl);
 }
 // Roadside reflector posts create a legible speed reference without
 // placing any object on a drivable lane or inside an existing customer lot.
 // Each group is spatially bounded so distant details do not cost draw calls.
 for(const r of roadRects){const horizontal=r.w>r.d,len=horizontal?r.w:r.d;
  for(let start=8;start<len-4;start+=112){const end=Math.min(start+112,len-4),cx=horizontal?r.x+(start+end)/2:r.x+r.w/2,cz=horizontal?r.z+r.d/2:r.z+(start+end)/2;
   const posts:{x:number;z:number}[]=[];
   for(let t=start;t<end;t+=28)for(const side of [-1,1]){const x=horizontal?r.x+t:r.x+r.w/2+side*(r.w/2+.83),z=horizontal?r.z+r.d/2+side*(r.d/2+.83):r.z+t;
    if(onSurface(x,z)||onSurface(x+.45,z)||onSurface(x-.45,z)||onSurface(x,z+.45)||onSurface(x,z-.45))continue;posts.push({x,z});}
   if(posts.length)details(root,box,'Straßenrand · Leitpfosten',cx,cz,webgl,p=>{for(const q of posts){p(q.x-cx,TERRAIN.top+.425,q.z-cz,.17,.85,.17,0xd7d9d1);p(q.x-cx,TERRAIN.top+.68,q.z-cz,.18,.21,.18,0x3f5054);p(q.x-cx,TERRAIN.top+.70,q.z-cz,.19,.08,.19,0xe6d3a2);}});
  }
 }
 // Low-poly tree clusters beyond the rural roads. Keep every crown
 // outside all existing pavement and the master-plan campus; cluster by
 // road section for ordinary frustum culling, not one world-wide batch.
 const exclusion=[...surfaces,...PARK_ROADS,...PARK_PLOTS.map(p=>p.lot)];
 const planted:VergeTree[]=[];
 for(const r of roadRects.slice(0,5)){
  const horizontal=r.w>r.d,len=horizontal?r.w:r.d;
  for(let start=15;start<len-15;start+=105){
   const grove:VergeTree[]=[];
   for(let t=start;t<Math.min(len-15,start+105);t+=14)for(const side of [-1,1]){
    const seed=Math.sin((t+r.x)*1.93+r.z+side),gap=4.5+2.5*(1+seed),radius=1.5+.24*seed;
    const x=horizontal?r.x+t:r.x+r.w/2+side*(r.w/2+gap),z=horizontal?r.z+r.d/2+side*(r.d/2+gap):r.z+t;
    if(!safeVergeTree(x,z,radius,exclusion)||planted.some(p=>Math.hypot(p.x-x,p.z-z)<p.radius+radius+1))continue;
    const tree={x,z,radius,height:4.8+1.1*seed};grove.push(tree);planted.push(tree);
   }
   addVergeTrees(root,grove,webgl);
  }
 }
 return root;
}
