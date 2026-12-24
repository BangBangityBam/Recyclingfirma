import {plantCycleIndicator} from './plant-cycle-art';
import {residueContainer,recoveredSteelStack} from './plant-residue-art';
import {parkTerminalArt} from './park-terminal-art';
import {weighbridgeArt} from './weighbridge-art';
import {rooflineNameplate,rooflinePlan} from './roofline-nameplate';
import {roundedFallback,hydraulicCylinder} from './round-motion';
import {stableBoxBatch} from './stable-box-faces';
import {streetGaps,streetPaint,streetPaintMesh,streetShoulders,type StreetMark} from './street-finish';
import {parkLotPaint,parkLotSurface} from './park-lot-finish';
import {TERRAIN} from './landscape';
// V102: one authoritative site plan. Geometry, road access and overview use
// the same coordinates; future departments occupy plots, not random props.
import type {Rect,Point} from './campus';
import {routePlant,isResidueRoute,isSatelliteRoute,type TransferRoute} from './park-warehouse';
import {PLANTS,plantMaterials,type PlantMaterial} from './park-plants';
import * as T from 'three';
import {goods} from './works';
import {stockSourcePlot,stockTargetPlot,type StockPlan} from './park-stockroom';
import {workshopProduct,workshopHead,workshopPiecePose,workshopDischarge,workshopBin} from './work-product';
import {indexedPress,processBin,processBinSpec,type PressMode} from './indexed-press';
import {leftServiceProps,leftServiceArt} from './park-left-service-art';
import {fixedInventoryDetail,industrialFacade,machineTrim,rollers,materialSample,details,type BuildingForm} from './park-detail';
import {factoryModel} from './factory-art';
import {rearWorkshopProps,workshopProps,workshopProp,wreckLiftHardware,plasticMachineHardware,plasticHoodDetails,plasticHoodGrid,plasticCargo,plantHardware,sortWoodHardware} from './park-workshop-art';
export type ParkStatus='office'|'research'|'stockroom'|'fleet'|'parking'|'receipt'|'storage'|'sorting'|'plastic'|'dismantle'|'wood'|PlantMaterial|'metal'|'paper'|'assembly'|'motors'|'reserved';
export type ParkPlot={id:number;name:string;category:string;lot:Rect;building:Rect;apron:Rect;walk:Rect;entry:Point;status:ParkStatus};
const definitions:readonly [string,string,ParkStatus][]=[
 ['Verwaltung / Zentrale','Verwaltung','office'],['Forschung / Entwicklung','Service','research'],['Fuhrpark / Werkstatt','Logistik','fleet'],['Fahrzeugparkplatz','Logistik','parking'],['Warenannahme / Waage','Logistik','receipt'],['Zwischenlager / Container','Logistik','storage'],['Sortierzentrum','Verarbeitung','sorting'],
 ['Metallverarbeitung','Verarbeitung','metal'],['Kunststoffverarbeitung','Verarbeitung','plastic'],['Papier- und Kartonfabrik','Verarbeitung','paper'],['Glasrecycling','Verarbeitung','glass'],['Autoverwertung','Verarbeitung','dismantle'],['Elektroschrott / Batterien','Verarbeitung','electronics'],['Holzverarbeitung','Verarbeitung','wood'],
 ['Bauschuttrecycling','Verarbeitung','rubble'],['Reifen / Gummi','Verarbeitung','tires'],['Sondermüll / Gefahrstoffe','Verarbeitung','hazardous'],['Biomüll / Kompost / Biogas','Verarbeitung','bio'],['Wiederaufbereitung / Montage','Produktion','assembly'],['Rohstoff- und Ersatzteillager','Logistik','stockroom'],['Produktion / Verpackung / Versand','Produktion','motors']
];
export const PARK={x:238,z:-460,cols:7,rows:3,dx:70,dz:76,roadWidth:12} as const;
const roadX=(i:number)=>PARK.x+i*PARK.dx,roadZ=(i:number)=>PARK.z+i*PARK.dz;
const half=PARK.roadWidth/2;
export const PARK_ACCESS_X=roadX(1);
export const PARK_ROADS:Rect[]=[
 ...Array.from({length:PARK.rows+1},(_,i)=>({x:roadX(0)-half,z:roadZ(i)-half,w:PARK.cols*PARK.dx+PARK.roadWidth,d:PARK.roadWidth})),
 // Vertical roads stop at intersection boundaries, so adjacent slabs
 // never occupy coincident faces or produce doubled road marks.
 ...Array.from({length:PARK.cols+1},(_,i)=>Array.from({length:PARK.rows},(_,j)=>({x:roadX(i)-half,z:roadZ(j)+half,w:PARK.roadWidth,d:PARK.dz-PARK.roadWidth}))).flat(),
 {x:PARK_ACCESS_X-half,z:roadZ(PARK.rows)+half,w:PARK.roadWidth,d:1.5-(roadZ(PARK.rows)+half)}
];
export const PARK_PLOTS:ParkPlot[]=definitions.map(([name,category,status],i)=>{
 const cx=roadX(i%PARK.cols)+PARK.dx/2,top=roadZ(Math.floor(i/PARK.cols))+half;
 const lot={x:cx-(PARK.dx-2*half)/2,z:top,w:PARK.dx-2*half,d:PARK.dz-2*half};
 const building={x:cx-20,z:top+4,w:40,d:24};
 // All building fronts face the road immediately to their south.
 // There is a 31m truck maneuvering apron between façade and street.
 const apron={x:lot.x+3,z:building.z+building.d+2,w:lot.w-6,d:lot.d-32};
 const walk={x:lot.x+.8,z:lot.z,w:1.5,d:lot.d};
 const entry={x:cx,z:building.z+building.d+4};
 return {id:i+1,name,category,lot,building,apron,walk,entry,status};
});
export const PARK_ROOF_SIGNS=PARK_PLOTS.filter(p=>p.status!=='parking'&&p.status!=='reserved').map(p=>rooflinePlan(String(p.id).padStart(2,'0')+' · '+p.name.toUpperCase(),p.building.x+p.building.w/2,p.building.z+p.building.d,p.status==='office'?5.5:8.5,p.building.w));
export const PARK_ROOF_SIGN_BODIES=PARK_ROOF_SIGNS.flatMap(p=>[{x:p.x,z:p.z,w:p.w,d:.192,h:1.49,bottom:p.bottom+.325},...[-1,1].map(side=>({x:p.x+side*p.w*.35,z:p.z,w:.39,d:.24,h:.45,bottom:p.bottom}))]);
export const PARK_OFFICE={...PARK_PLOTS[0].entry,w:1.12,d:.64,h:1.65};
export const PARK_RESEARCH={...PARK_PLOTS[1].entry,w:1.12,d:.64,h:1.65};
export const PARK_RESEARCH_BENCH={x:PARK_RESEARCH.x+10,z:PARK_RESEARCH.z,w:6,d:3,h:2.8};
export let parkResearchMotion:((owned:number,active:number,progress:number)=>void)|undefined;
export const PARK_WORKSHOP={...PARK_PLOTS[2].entry,w:1.12,d:.64,h:1.65};
const parkingPlot=PARK_PLOTS[3];
export const PARK_VEHICLE_PAD={x:parkingPlot.entry.x,z:parkingPlot.entry.z+15,w:16,d:16};
export const PARK_SERVICE_BAY={x:PARK_WORKSHOP.x,z:PARK_WORKSHOP.z+18,w:16,d:16};
export const PARK_SERVICE_PANEL={x:PARK_SERVICE_BAY.x+9.6,z:PARK_SERVICE_BAY.z,w:1.12,d:.64,h:1.65};
export const PARK_FUEL_PUMP={x:PARK_SERVICE_BAY.x+12,z:PARK_SERVICE_BAY.z-3,w:.85,d:.66,h:2.1};
export const PARK_FLEET_PANEL={x:PARK_VEHICLE_PAD.x+9,z:PARK_VEHICLE_PAD.z,w:1.12,d:.64,h:1.65};
export const PARK_FLEET_LIGHT={x:parkingPlot.lot.x+parkingPlot.lot.w-.9,z:parkingPlot.lot.z+parkingPlot.lot.d-4,w:.43,d:.43,h:8.3};
export const parkFleetNear=(p:Point)=>Math.abs(p.x-PARK_VEHICLE_PAD.x)<PARK_VEHICLE_PAD.w/2-1&&Math.abs(p.z-PARK_VEHICLE_PAD.z)<PARK_VEHICLE_PAD.d/2-1;
export const PARK_FLEET_SLOTS=(['van','tow','flatbed','truck'] as const).map((key,i)=>({key,x:parkingPlot.entry.x-18+i*12,z:parkingPlot.entry.z-7,yaw:0}));
export const PARK_RECEIPT={...PARK_PLOTS[4].entry,w:1.12,d:.64,h:1.65};
export const PARK_STORAGE={...PARK_PLOTS[5].entry,w:1.12,d:.64,h:1.65};
export const PARK_SORT={...PARK_PLOTS[6].entry,w:1.12,d:.64,h:1.65};
export const PARK_STORAGE_BAY={x:PARK_STORAGE.x,z:PARK_STORAGE.z+18,w:16,d:16};
export const PARK_SORT_BAY={x:PARK_SORT.x,z:PARK_SORT.z+18,w:16,d:16};
export const PARK_WRECK={...PARK_PLOTS[11].entry,w:1.12,d:.64,h:1.65};
export const PARK_WRECK_BAY={x:PARK_WRECK.x,z:PARK_WRECK.z+18,w:16,d:16};
export const PARK_WRECK_MACHINE={x:PARK_WRECK.x+10,z:PARK_WRECK.z,w:8,d:4,h:3.5};
export let parkWreckMotion:((queue:number,progress:number,active:boolean)=>void)|undefined;
export const PARK_WOOD={...PARK_PLOTS[13].entry,w:1.12,d:.64,h:1.65};
export const PARK_WOOD_BAY={x:PARK_WOOD.x,z:PARK_WOOD.z+18,w:16,d:16};
export const PARK_WOOD_MACHINES=[-11,11].map((dx,i)=>({x:PARK_WOOD.x+dx,z:PARK_WOOD.z,w:8,d:4,h:3.5,index:i}));
export const PARK_WOOD_RACKS=[-18,18].map((dx,i)=>({x:PARK_WOOD_BAY.x+dx,z:PARK_WOOD_BAY.z-2,w:5,d:6,h:2.5,index:i}));
export let parkWoodMotion:((queue:number,demolition:number,raw:number,press:number,boards:number)=>void)|undefined;
export const PARK_PLANTS=Object.fromEntries(plantMaterials.map(m=>{
 const panel={...PARK_PLOTS[PLANTS[m].plot-1].entry,w:1.12,d:.64,h:1.65};
 const bay={x:panel.x,z:panel.z+18,w:16,d:16};
 const machines=[-11,11].map((dx,index)=>({x:panel.x+dx,z:panel.z,w:8,d:4,h:3.5,index}));
 const racks=[-18,18].map((dx,index)=>({x:bay.x+dx,z:bay.z-2,w:5,d:6,h:2.5,index}));
 const residue=PLANTS[m].residueCapacity?{x:panel.x+24,z:panel.z+4,w:4,d:4,h:2.2}:null;
 const metal=PLANTS[m].metalUnits?{x:panel.x-24,z:panel.z+4,w:4,d:4,h:2.2}:null;
 const energy=PLANTS[m].energyUnits?{x:panel.x-24,z:panel.z+4,w:4,d:4,h:4.2}:null;
 return [m,{panel,bay,machines,racks,residue,metal,energy}];
})) as Record<PlantMaterial,{panel:typeof PARK_WOOD,bay:typeof PARK_WOOD_BAY,machines:typeof PARK_WOOD_MACHINES,racks:typeof PARK_WOOD_RACKS,residue:{x:number,z:number,w:number,d:number,h:number}|null,metal:{x:number,z:number,w:number,d:number,h:number}|null,energy:{x:number,z:number,w:number,d:number,h:number}|null}>;
export const PARK_PLANT_SOLIDS=plantMaterials.flatMap(m=>[PARK_PLANTS[m].panel,...PARK_PLANTS[m].machines,...PARK_PLANTS[m].racks,...(PARK_PLANTS[m].residue?[PARK_PLANTS[m].residue!]:[]),...(PARK_PLANTS[m].metal?[PARK_PLANTS[m].metal!]:[]),...(PARK_PLANTS[m].energy?[PARK_PLANTS[m].energy!]:[])]);
export const parkPlantMotion:Partial<Record<PlantMaterial,(queue:number,first:number,raw:number,second:number,products:number,residue:number,metal:number,energy:number,feeding:boolean)=>void>>={};
export const PARK_STOCKROOM={...PARK_PLOTS[19].entry,w:1.12,d:.64,h:1.65};
export const STOCK_BAYS:Record<number,typeof PARK_WOOD_BAY>=Object.fromEntries([6,8,10,19,20,21].map(i=>[i,{x:PARK_PLOTS[i-1].entry.x,z:PARK_PLOTS[i-1].entry.z+18,w:16,d:16}]));
export const PARK_STOCK_RACKS=[[-23,4],[-16,4],[16,4],[23,4],[-23,15],[-16,15],[23,15]].map(([dx,dz],good)=>({x:PARK_STOCKROOM.x+dx,z:PARK_STOCKROOM.z+dz,w:4.5,d:4.2,h:2.7,good}));
export let parkStockMotion:((stock:readonly number[])=>void)|undefined;
export const PARK_PLASTIC={...PARK_PLOTS[8].entry,w:1.12,d:.64,h:1.65};
export const PARK_PLASTIC_MACHINES=[-10,10].map((dx,i)=>({x:PARK_PLASTIC.x+dx,z:PARK_PLASTIC.z,w:7,d:2.6,h:3.35,index:i}));
export let parkPlasticMotion:((gran:number,mold:number,granStock:number,crateStock:number)=>void)|undefined;
export const PARK_SORT_MACHINE={x:PARK_SORT.x+10,z:PARK_SORT.z,w:8,d:2.6,h:3.3};
export const parkBayNear=(p:Point,b:typeof PARK_STORAGE_BAY)=>Math.abs(p.x-b.x)<b.w/2-1&&Math.abs(p.z-b.z)<b.d/2-1;
export const PARK_DROP={x:PARK_RECEIPT.x,z:PARK_RECEIPT.z+18,w:16,d:16};
export const parkReturnNear=(p:Point)=>Math.abs(p.x-PARK_DROP.x)<PARK_DROP.w/2&&Math.abs(p.z-PARK_DROP.z)<PARK_DROP.d/2;
const surfaces=[...PARK_ROADS,...PARK_PLOTS.map(p=>p.lot)];
// Reserved plots deliberately have no dummy building claiming a working
// facility. The four existing production chains receive real terminals.
export const PARK_BUILDINGS=PARK_PLOTS.filter(p=>p.status!=='reserved'&&p.status!=='parking').map(p=>({
 x:p.building.x+p.building.w/2,z:p.building.z+p.building.d/2,w:p.building.w,d:p.building.d,h:p.status==='office'?5.5:8.5
}));
export const PARK_TERMINALS=PARK_PLOTS.filter(p=>['metal','paper','assembly','motors'].includes(p.status)).map(p=>({
 plot:p,x:p.entry.x,z:p.entry.z,recipe:['metal','paper','assembly','motors'].indexOf(p.status)
}));
export const PARK_MACHINES=PARK_TERMINALS.map(t=>({x:t.x+10,z:t.z,w:8.0,d:2.1,h:4.28,recipe:t.recipe}));
export const PARK_OUTPUT_BINS=PARK_MACHINES.map(m=>({x:m.x+6.2,z:m.z,w:4.2,d:3,h:1.4,recipe:m.recipe}));
export const PARK_PROCESS_BINS=[
 processBinSpec(PARK_PLASTIC_MACHINES[1],'Kunststoff'),
 processBinSpec(PARK_WOOD_MACHINES[1],'Holz'),
 ...plantMaterials.filter(m=>m!=='hazardous').map(m=>processBinSpec(PARK_PLANTS[m].machines[1],m))
];
export let parkSortMotion:((queue:number,progress:number,active:boolean)=>void)|undefined;
export const parkMotion:((progress:number,stock:number,active:boolean)=>void)[]=[];
const inside=(r:Rect,x:number,z:number)=>x>=r.x-1e-8&&x<=r.x+r.w+1e-8&&z>=r.z-1e-8&&z<=r.z+r.d+1e-8;
export function parkSurface(x:number,z:number){return x>=PARK.x-half&&x<=roadX(PARK.cols)+half&&z>=PARK.z-half&&z<=1.5&&surfaces.some(r=>inside(r,x,z));}
export function parkPlotAt(x:number,z:number){return x>=PARK.x&&x<=roadX(PARK.cols)&&z>=PARK.z&&z<=roadZ(PARK.rows)?PARK_PLOTS.find(p=>inside(p.lot,x,z)):undefined;}
export function parkRegionAt(x:number,z:number){return parkPlotAt(x,z)?.name??(parkSurface(x,z)?'Industriepark · Werksstraße':null);}
export const PARK_WORKSHOP_PROPS=workshopProps(PARK_PLOTS);
export const PARK_REAR_PROPS=rearWorkshopProps(PARK_PLOTS);
export const PARK_LEFT_PROPS=leftServiceProps(PARK_PLOTS);
export const PARK_SERVICE_PROPS=[...PARK_WORKSHOP_PROPS,...PARK_REAR_PROPS,...PARK_LEFT_PROPS];
const parkObstacles=[...PARK_SERVICE_PROPS,...PARK_BUILDINGS,PARK_STOCKROOM,...PARK_STOCK_RACKS,PARK_RESEARCH_BENCH,PARK_RESEARCH,...PARK_MACHINES,...PARK_OUTPUT_BINS,...PARK_PROCESS_BINS,PARK_SORT_MACHINE,...PARK_PLASTIC_MACHINES,PARK_WRECK_MACHINE,...PARK_WOOD_MACHINES,...PARK_WOOD_RACKS,...PARK_PLANT_SOLIDS];
export function parkBlocked(x:number,z:number,margin:number){
 if(x<PARK.x-4||x>roadX(PARK.cols)+4||z<PARK.z-4||z>roadZ(PARK.rows)+4)return false;
 return [PARK_OFFICE,PARK_RECEIPT,PARK_STORAGE,PARK_SORT,PARK_PLASTIC,PARK_WRECK,PARK_WOOD,PARK_WORKSHOP,PARK_FLEET_PANEL,PARK_SERVICE_PANEL,PARK_FUEL_PUMP,PARK_FLEET_LIGHT].some(o=>Math.abs(x-o.x)<o.w/2+margin&&Math.abs(z-o.z)<o.d/2+margin)||parkObstacles.some(b=>Math.abs(x-b.x)<b.w/2+margin&&Math.abs(z-b.z)<b.d/2+margin);
}
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>T.Mesh;
type Solid=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>{mesh:T.Mesh};
type Sign=(p:T.Object3D,txt:string,x:number,y:number,z:number,w:number,h:number,yaw:number,flat?:boolean)=>T.Mesh|void;
// The planting and access rectangles refer to the actual plot frontage
// (south), not the rear walls. Private driveways only break the adjacent
// edge line; junctions break the centreline too.
// Keep the actual fixed conveyor guarding and deck sorted against the
// moving steel artwork in Canvas, using the physical roller spacing.
// This does not add faces or objects to WebGL or alter the machine envelope.
function alignFixedConveyor(deck:T.Mesh,rails:T.Mesh[],m:{x:number;z:number;d:number},length:number,count:number,radius:number,webgl:boolean){
 if(webgl)return;
 const spacing=length/count,fine=m.d>=3||radius<.10,sections=m.d>=3?6:4;
 deck.userData.conveyorDeckCuts={x:fine?Array.from({length:count},(_,i)=>{const x=m.x+(i-(count-1)/2)*spacing;return radius<.10?[x-radius,x+radius]:[x-radius,x,x+radius];}).flat():Array.from({length:count-1},(_,i)=>m.x+(i-(count-2)/2)*spacing),z:Array.from({length:sections-1},(_,i)=>m.z+(i-(sections-2)/2)*m.d/sections)};
 const edge=Math.min(spacing*.46,radius+.10),cuts=Array.from({length:count},(_,i)=>{const x=m.x+(i-(count-1)/2)*spacing;return [x-edge,x-radius,x+radius,x+edge];}).flat();
 for(const rail of rails){rail.userData.architectureSurface=true;rail.userData.conveyorRailCuts=cuts;rail.userData.conveyorGuard={z:m.z,side:Math.sign(rail.position.z-m.z)};}
}
export const parkDriveways=()=>PARK_PLOTS.map(p=>{const w=p.status==='parking'?p.lot.w-5:18;return {x:p.entry.x-w/2,z:p.lot.z+p.lot.d-3,w,d:3};});
export function parkRoadPaint(r:Rect):StreetMark[]{
 const marks=streetPaint(r,streetGaps(r,PARK_ROADS,parkDriveways()),0);
 const left=PARK.x-half+.45,right=roadX(PARK.cols)+half-.45,top=roadZ(0)-half+.45,bottom=roadZ(PARK.rows)+half-.45,stroke=.14;
 if(r.w>r.d){
  // Continue the exterior perimeter line through all edge intersections.
  // Interior lanes stay blank at crosses instead of meeting offset stubs.
  for(const m of marks)if((Math.abs(m.z+stroke/2-top)<.001||Math.abs(m.z+stroke/2-bottom)<.001)&&m.d===stroke){
   const a=Math.max(m.x,left),b=Math.min(m.x+m.w,right);m.x=a;m.w=Math.max(0,b-a);
  }
  for(const X of [left,right]){
   const a=Math.max(r.z,top+stroke/2),b=Math.min(r.z+r.d,bottom-stroke/2);
   if(b>a)marks.push({x:X-stroke/2,z:a,w:stroke,d:b-a,color:0xd8d7cb});
  }
 }
 return marks.filter(m=>m.w>.01&&m.d>.01);
}
// Functional loading/maintenance-bay markings. The centre of the
// road-side edge stays open, and alignment marks stop before the label.
// One flat paint batch rather than intersecting raised strips.
type BayVisual={x:number;z:number;w:number;d:number};
export function bayGuideMarks(b:BayVisual,accent:number,service=false):StreetMark[]{
 const x=b.x-b.w/2,z=b.z-b.d/2,w=b.w,d=b.d,r:StreetMark[]=[];
 const add=(dx:number,dz:number,ww:number,dd:number,color:number)=>r.push({x:x+dx,z:z+dz,w:ww,d:dd,color});
 const line=.12;
 add(.12,.12,w-.24,line,accent);
 for(const dx of [.12,w-.12-line]){
  add(dx,.24,line,d-.48,accent);
 }
 // Short open entrance corners at the road side, no transverse line
 // through the driving lane, and two clear wheel guides near the centre.
 add(.24,d-.24,w/2-3.2-.24,line,accent);
 add(w/2+3.2,d-.24,w/2-3.2-.24,line,accent);
 const guide=service?0xccd5cd:0xd3d8ce;
 for(const dx of [w/2-1.45,w/2+1.45]){
  for(let j=0;j<4;j++)add(dx-.065,1.15+j*2.05,.13,1.1,guide);
  add(dx-.35,1.02,.70,.10,guide);
 }
 // Category-specific rear stopping zone, with short warning corner
 // bars kept well inside the outlined pad and outside the tyre track.
 for(const dx of [.55,w-1.28])for(let j=0;j<4;j++)add(dx,.65+j*.40,.73,.15,accent);
 return r;
}
function paintBay(root:T.Group,box:Box,b:BayVisual,color:number,accent:number,webgl:boolean,service=false){
 box(root,b.x,.017,b.z,b.w,.010,b.d,color).userData.floorPaint=true;
 const r={x:b.x-b.w/2,z:b.z-b.d/2,w:b.w,d:b.d};
 const mark=streetPaintMesh(root,r,bayGuideMarks(b,accent,service),webgl,'Ladebucht · Einfahrts- und Spurführung');
 mark.position.y=.024;mark.userData.roadPaint=false;mark.userData.bayPaint=true;mark.userData.groundPaintPass=.58;return mark;
}
export function buildEmpireCampus(root:T.Group,box:Box,solid:Solid,sign:Sign,webgl=false){
 root.name='Industriepark · Masterplan';parkMotion.length=0;
 const slab=(r:Rect,c:number)=>{const m=solid(r.x+r.w/2,-.20,r.z+r.d/2,r.w,.4,r.d,c).mesh;root.add(m);m.userData.shell=true;};
 // One continuous landscape is rendered globally below these slabs.
 for(const r of PARK_ROADS){
  slab(r,0x4d595e);
  streetPaintMesh(root,r,parkRoadPaint(r),webgl,'Industriepark · Fahrbahnmarkierungen');
  streetShoulders(root,r,streetGaps(r,PARK_ROADS,PARK_PLOTS.map(p=>p.lot)),TERRAIN.top,webgl);
 }
 const categoryColor:Record<string,number>={'Verwaltung':0x56788c,'Service':0x617d72,'Logistik':0x977942,'Verarbeitung':0x587c82,'Produktion':0x736687};
 for(const p of PARK_PLOTS){
  const {lot,apron,building:b,entry}=p;
  slab(lot,0xa3aaa4);
  parkLotSurface(root,p,parkLotPaint(p,p.status==='parking'?PARK_FLEET_SLOTS:[]),webgl);
  const color=categoryColor[p.category];
  if(p.status==='parking'){
   sign(root,'04 · FAHRZEUGPARKPLATZ',entry.x,.024,b.z+2,24,1.45,0,true);
  }else if(p.status!=='reserved'){
   const x=b.x+b.w/2,z=b.z+b.d/2,h=p.status==='office'?5.5:8.5;
   const form:BuildingForm=p.status==='office'?'office':p.status==='research'?'research':p.status==='fleet'?'fleet':p.category==='Logistik'?'logistics':'production';
   industrialFacade(root,box,{x,z,w:b.w,d:b.d,h},form,color,webgl,1,true);
   const label=String(p.id).padStart(2,'0')+' · '+p.name.toUpperCase();
   const plan=PARK_ROOF_SIGNS.find(s=>s.label===label);if(plan)rooflineNameplate(root,box,plan,webgl);
  }else{
   // Floor outlines and a small, non-obstructive ground sign identify
   // future facilities without falsely implying machinery already works.
   const y=.008;
   for(const side of [-1,1]){
    box(root,b.x+b.w/2,y,b.z+b.d/2+side*b.d/2,b.w,.012,.17,color).userData.shell=true;
    box(root,b.x+b.w/2+side*b.w/2,y,b.z+b.d/2,.17,.012,b.d,color).userData.shell=true;
   }
   sign(root,String(p.id).padStart(2,'0')+' · '+p.name.toUpperCase()+' · RESERVIERT',entry.x,.024,entry.z,24,1.45,0,true);
  }

 }
 for(const prop of [...PARK_WORKSHOP_PROPS,...PARK_REAR_PROPS])workshopProp(root,box,prop,webgl);
 for(const prop of PARK_LEFT_PROPS)leftServiceArt(root,box,prop,webgl);
 // Visible production equipment on each active hall's service apron.
 // The terminal and the machinery operate on the existing Works state:
 // no duplicate recipe, inventory, timer or money transaction.
 for(const m of PARK_MACHINES){
  const group=new T.Group();group.name='Fertigungslinie '+m.recipe;root.add(group);
  const deck=box(group,m.x,.48,m.z,m.w,.92,m.d-.17,0x415865);
  const poseRollers=rollers(group,m.x,1.12,m.z,7.92,m.d,12,.18,webgl,true);machineTrim(group,box,m,'production',m.recipe,webgl);
  const rails=[-1,1].map(side=>box(group,m.x,1.12,m.z+side*m.d/2,.1+m.w,.32,.11,0x53646a));alignFixedConveyor(deck,rails,m,7.92,12,.18,webgl);
  const moveHead=workshopHead(group,m.x,m.z,m.recipe,1);
  const discharge=workshopBin(root,m.recipe,m.x+6.2,m.z);
  const product=new T.Group();workshopProduct(m.recipe,product);group.add(product);
  let previous='',lastProgress=0,lastTravel=0,phase=0,wasActive=false;
  parkMotion[m.recipe]=(progress,stock,active)=>{
   if(!root.visible)return;
   const key=[progress,stock,active].join('/');
   if(key===previous)return;previous=key;
   const out=workshopDischarge(progress,active),travel=active?Math.min(3.95,out.x)+3:0;
   const distance=wasActive?(active?(progress>=lastProgress?travel-lastTravel:6.95-lastTravel+travel):6.95-lastTravel):travel;
   if(distance){phase=(phase-distance/.18)%(2*Math.PI);poseRollers(phase);}
   wasActive=active;lastProgress=progress;lastTravel=travel;
   product.visible=active||stock>0;product.position.set(m.x+out.x,out.y,m.z);const top=workshopPiecePose(product,m.recipe,progress,active,out.y);moveHead(progress,active,top);discharge.display(stock,active);discharge.tag(product,out.inBin);
  };
  parkMotion[m.recipe](0,0,false);
 }
 for(const [o,label] of [[PARK_OFFICE,'AUFTRÄGE'],[PARK_RESEARCH,'FORSCHUNG'],[PARK_STOCKROOM,'ZENTRALLAGER'],[PARK_RECEIPT,'WARENANNAHME'],[PARK_STORAGE,'LAGER'],[PARK_SORT,'SORTIERZENTRUM'],[PARK_PLASTIC,'KUNSTSTOFF'],[PARK_WRECK,'AUTOVERWERTUNG'],[PARK_WOOD,'HOLZVERWERTUNG'],...plantMaterials.map(m=>[PARK_PLANTS[m].panel,PLANTS[m].name.toUpperCase()] as const),[PARK_WORKSHOP,'FUHRPARK'],[PARK_SERVICE_PANEL,'SERVICE'],[PARK_FLEET_PANEL,'FAHRZEUGWECHSEL']] as const){
  fixedInventoryDetail(parkTerminalArt(root,box,sign,o,label),webgl);
 }
 // Keep both internal truck bays out of the 12 m road network, with
 // the machine south of the facade, to the side of the loading lane.
 for(const [bay,label] of [[PARK_STORAGE_BAY,'06 · INTERNE BELADUNG'],[PARK_SORT_BAY,'07 · SORTIERANNAHME'],[PARK_WRECK_BAY,'12 · ALTFAHRZEUGE'],[PARK_WOOD_BAY,'14 · SPERRGUT'],...[8,10,19,20,21].map(i=>[STOCK_BAYS[i],i+' · LAGERFRACHT'] as const),...plantMaterials.map(m=>[PARK_PLANTS[m].bay,PLANTS[m].plot+' · '+PLANTS[m].input.toUpperCase()] as const)] as const){
  paintBay(root,box,bay,0x465960,0xdcc370,webgl);
  sign(root,label,bay.x,.037,bay.z+5,12,1.4,0,true);
 }
 const m=PARK_SORT_MACHINE,sorter=new T.Group();sorter.name='Sortierzentrum · Materialband';root.add(sorter);
 const sortDeck=box(sorter,m.x,.48,m.z,m.w,.92,m.d-.17,0x415865);
 rollers(sorter,m.x,1.12,m.z,7.92,m.d,12,.18,webgl,true);machineTrim(sorter,box,m,'sorting',0,webgl);
 const sortRails=[-1,1].map(side=>box(sorter,m.x,1.12,m.z+side*m.d/2,m.w,.32,.11,0x53646a));alignFixedConveyor(sortDeck,sortRails,m,7.92,12,.18,webgl);
 for(const side of [-1,1])for(const end of [-1,1]){const post=box(sorter,m.x+end*.96,2.1,m.z+side*(m.d/2-.15),.22,1.7,.24,0x334d52);post.name='Portalstütze · Sortierung';}
 box(sorter,m.x,2.95,m.z,2.16,.42,m.d,0x448e8b);sortWoodHardware(sorter,box,m,'sorting',0,webgl);
 const parcel=box(sorter,m.x,1.55,m.z,.85,.52,.86,0xb99b6b);parcel.name='Bewegte Fracht · Sortierung';const lamp=box(sorter,m.x,3.21,m.z,.3,.16,.3,0xa7a9a5);
 const lampMat=new T.MeshLambertMaterial({color:0xa7a9a5});lamp.material=lampMat;
 let lastActive:boolean|undefined;
 parkSortMotion=(queue,progress,active)=>{
  if(!root.visible)return;
  parcel.visible=queue>0;parcel.position.x=m.x+(active?Math.max(0,Math.min(1,progress))*6-3:-3);
  if(active!==lastActive){lampMat.color.setHex(active?0x60d698:0xa7a9a5);lastActive=active;}
 };
 parkSortMotion(0,0,false);
 // Two fixed plastic machines along the frontage, leaving the central
 // loading aisle between them. Their material and cycles are real.
 const plasticAnim:((progress:number,stock:number)=>void)[]=[];
 for(const m of PARK_PLASTIC_MACHINES){
  const machine=new T.Group();machine.name=m.index?'Kunststoff · Formpresse':'Kunststoff · Granulierlinie';root.add(machine);
  const plasticDeck=box(machine,m.x,.47,m.z,m.w,.90,m.d-.17,0x42565c);
  const spin=rollers(machine,m.x,.9725,m.z,5.50,2.04,20,.0525,webgl,true);
  const plasticRails=[-1,1].map(side=>box(machine,m.x,1.00,m.z+side*1.05,5.63,.14,.10,0x627779));alignFixedConveyor(plasticDeck,plasticRails,{...m,d:2.04},5.50,20,.0525,webgl);
  for(const side of [-1,1])for(const dx of [-1.04,1.04])box(machine,m.x+dx,1.1625,m.z+side*1.12,.20,.485,.28,0x405f59);
  for(const side of [-1,1]){const guard=box(machine,m.x,2.28,m.z+side*(m.d/2-.18),2.4,1.76,.32,0x53816f);guard.name='Portalstütze · Kunststoff';}
  const hoodBase=box(machine,m.x,3.02,m.z,2.4,.29,m.d,0x53816f);if(!webgl)hoodBase.userData.hoodSurfaceGrid=plasticHoodGrid(m,m.index);factoryModel(machine,m.index?'machine-fortified':'hopper-high-square',m.x-2.45,1.25,m.z-.91,.85,1.65,.60,0,0x53816f);machineTrim(machine,box,m,'plastic',m.index,webgl);
  for(const side of [-1,1]){
   // The mould's exit casing has a real open material passage.
   if(m.index&&side===1){for(const z of [-1,1])box(machine,m.x+3.1,.95,m.z+z*1.00,.56,.50,.60,0x7d9296);box(machine,m.x+2.955,.995,m.z,.63,.06,1.40,0x7d9296);}
   else box(machine,m.x+side*3.1,.95,m.z,.56,.50,m.d,0x7d9296);
  }
  plasticMachineHardware(machine,box,m,m.index);plasticHoodDetails(machine,box,m,m.index,webgl);
  const work=plasticCargo(machine,box,m.index);work.position.set(m.x-2.1,1.35,m.z);
  const indicator=box(machine,m.x,3.25,m.z,.32,.18,.32,0x9a9d99);indicator.name='Betriebslinse · Kunststoff '+m.index;
  const mat=new T.MeshLambertMaterial({color:0x9a9d99});indicator.material=mat;
  // Granulation uses the indexed roller feed; the real mould has a
  // mechanically guided forming head which meets the work, not a laser.
  const head=m.index?box(machine,m.x,2.64,m.z,1.56,.30,1.60,0x527d79):undefined;
  if(head)head.name='Bewegter Presskopf · Kunststoff';
  const stroke=indexedPress(machine,work,head,{x:m.x,z:m.z,bed:1.025,travel:2.1,mode:m.index?'form':'inspect',mount:2.875,rotate:spin,radius:.0525,output:m.index?processBin(root,box,work,PARK_PROCESS_BINS[0],1.025,0x5a8a78):undefined});
  let prior=-1;
  plasticAnim[m.index]=(progress,stock)=>{
   if(!root.visible)return;
   stroke(progress,stock);
   const active=progress>=0?1:0;if(active!==prior){mat.color.setHex(active?0x62d79b:0xa7a9a5);prior=active;}
  };plasticAnim[m.index](-1,0);
 }
 parkPlasticMotion=(gran,mold,a,b)=>{plasticAnim[0]?.(gran,a);plasticAnim[1]?.(mold,b);};
 const wreck=PARK_WRECK_MACHINE,lift=new T.Group();lift.name='Autoverwertung · Hebebühne';root.add(lift);
 box(lift,wreck.x,.19,wreck.z,wreck.w,.38,wreck.d,0x42565c);
 for(const side of [-1,1]){box(lift,wreck.x+side*3.55,1.6,wreck.z,.28,3.2,2.8,0x687a7b);box(lift,wreck.x+side*3.55,3.3,wreck.z,.38,.32,2.8,0xc6a05f);}
 const liftHardware=wreckLiftHardware(lift,box,wreck);
 const liftStatus=plantCycleIndicator(lift,box,wreck,'autoverwertung',{dx:3.55,y:2.75,faceZ:1.434,width:.25});
 const vehicle=new T.Group();vehicle.name='Autoverwertung · tatsächliches Wrack';lift.add(vehicle);
 factoryModel(vehicle,'car-wreck-sedan',0,0,0,3.6,1.10,1.8,Math.PI/2,0x8e7255);
 const platform=box(lift,wreck.x,.45,wreck.z,2.8,.15,3.9,0xa9b5b0);
 parkWreckMotion=(queue,progress,active)=>{
  if(!root.visible)return;
  liftStatus.set(active);const h=active?.45+1.35*Math.sin(progress*Math.PI):.45;
  platform.position.y=h;liftHardware.pose(h);vehicle.visible=queue>0;vehicle.position.set(wreck.x,h+.08,wreck.z);
 };parkWreckMotion(0,0,false);
 // Separate demolition and board presses, straddling the real truck lane.
 const woodAnim:((progress:number,count:number)=>void)[]=[];
 for(const m of PARK_WOOD_MACHINES){
  const machine=new T.Group();machine.name=m.index?'Holz · Plattenpresse':'Sperrgut · Demontagelinie';root.add(machine);
  const deck=box(machine,m.x,.48,m.z,m.w,.92,m.d-.17,0x415865);
  const spin=rollers(machine,m.x,1.04,m.z,7.8,m.d,12,.12,webgl,true,6);machineTrim(machine,box,m,'wood',m.index,webgl);
  const rails=[-1,1].map(side=>box(machine,m.x,1.12,m.z+side*m.d/2,m.w,.30,.12,0x52696d));alignFixedConveyor(deck,rails,m,7.8,12,.12,webgl);
  for(const dx of [-1.35,1.35])for(const side of [-1,1]){const post=box(machine,m.x+dx,2.13,m.z+side*(m.d/2-.16),.25,1.8,.26,0x8e7751);post.name='Portalstütze · Holz';}
  box(machine,m.x,3.15,m.z,3.2,.42,m.d,m.index?0xb68446:0x70848b);
  const status=plantCycleIndicator(machine,box,m,'holz '+m.index,{dx:1.31,y:3.42,faceZ:m.d/2-.006});factoryModel(machine,m.index?'machine-fortified':'scanner-high',m.x-2.8,1.20,m.z-1.30,.75,1.88,.72,0,0x8e7751);
  sortWoodHardware(machine,box,m,'wood',m.index,webgl);
  const head=box(machine,m.x,2.7,m.z,2.24,.44,m.d-.4,0x697e80);head.name='Bewegter Presskopf · Holz';
  const load=new T.Group();load.name='Bewegte Fracht · Holz';machine.add(load);
  if(m.index){for(let k=0;k<3;k++)box(load,0,.12+k*.12,0,1.7,.10,1.1,0xb99966);}
  else factoryModel(load,'furniture-sofa',0,0,0,1.65,1.10,1.1,0,0x916d4a);
  const stroke=indexedPress(machine,load,head,{x:m.x,z:m.z,bed:1.16,travel:2.2,mode:'compress',compression:m.index?.55:.62,mount:2.94,rotate:spin,radius:.12,output:m.index?processBin(root,box,load,PARK_PROCESS_BINS[1],1.16,0xa77e4c,.55):undefined});
  woodAnim[m.index]=(progress,count)=>{if(!root.visible)return;status.set(progress>=0);stroke(progress,count);};
  woodAnim[m.index](-1,0);
  sign(machine,m.index?'PLATTENPRESSE':'DEMONTAGE',m.x,3.15,m.z+m.d/2+.03,2.98,.32,0);
 }
 const stockModels:T.Group[][]=[];
 for(const m of PARK_WOOD_RACKS){
  const rack=new T.Group();rack.name=m.index?'Holz · Plattenlager':'Sperrgut · Annahmelager';root.add(rack);
  box(rack,m.x,.14,m.z,m.w,.28,m.d,0x46575a);
  for(const x of [-1,1])for(const z of [-1,1])box(rack,m.x+x*2.36,1.25,m.z+z*2.86,.16,2.5,.16,0x667a78);
  for(const y of [.3,1.38])for(const side of [-1,1])box(rack,m.x+side*2.35,y,m.z,.14,.16,5.75,0xd4ae65);
  const models:T.Group[]=[];
  for(let j=0;j<6;j++){
   const a=new T.Group();rack.add(a);a.position.set(m.x-1.15+(j%2)*2.3,.35,m.z-1.85+Math.floor(j/2)*1.85);
   if(m.index)for(let k=0;k<4;k++)box(a,0,.065+k*.09,0,1.8,.075,1.35,0xc0a06f);
   else factoryModel(a,j%3===0?'furniture-chair':j%3===1?'furniture-sofa':'furniture-cabinet',0,0,0,1.8,1.08,1.2,0,0x876b53);
   a.name='Fester Puffer · Holz '+m.index+' '+j;fixedInventoryDetail(a,webgl);a.visible=false;models.push(a);
  }
  stockModels[m.index]=models;
  sign(rack,m.index?'RECYCLINGPLATTEN':'SPERRGUTPUFFER',m.x,2.3,m.z+2.91,4.5,.38,0);
 }
 parkWoodMotion=(queue,demolition,raw,press,boards)=>{
  woodAnim[0]?.(demolition,queue);woodAnim[1]?.(press,boards);
  stockModels[0].forEach((m,i)=>{m.visible=i<Math.ceil(queue/2);});
  stockModels[1].forEach((m,i)=>{m.visible=i<Math.ceil(Math.max(0,boards-3)/9*6);});
 };
 for(const material of plantMaterials){
  const plant=PARK_PLANTS[material],c=PLANTS[material],motions:((p:number,count:number)=>void)[]=[],stocks:T.Group[][]=[];
  for(const m of plant.machines){
   const machine=new T.Group();root.add(machine);machine.name=c.name+' · '+(m.index?c.second:c.first);
   const deck=box(machine,m.x,.48,m.z,m.w,.96,m.d-.17,0x46686b);
   if(!webgl){deck.userData.conveyorDeckCuts={x:Array.from({length:9},(_,i)=>m.x+(i-4)*.79),z:[m.z-1,m.z,m.z+1]};}
   const spin=rollers(machine,m.x,1.13,m.z,7.9,m.d,10,.14,webgl,true);machineTrim(machine,box,m,material,m.index,webgl);
   const rollerCuts=Array.from({length:10},(_,i)=>{const x=m.x+(i-4.5)*.79;return [x-.24,x-.14,x+.14,x+.24];}).flat();
   for(const side of [-1,1]){const rail=box(machine,m.x,1.32,m.z+side*1.92,m.w,.42,.14,0x536d69);rail.name='Förderband · Seitenführung';if(!webgl){rail.userData.architectureSurface=true;rail.userData.conveyorRailCuts=rollerCuts;}}
   for(const end of [-1,1])for(const side of [-1,1]){const post=box(machine,m.x+end*1.35,2.1,m.z+side*(m.d/2-.16),.24,1.8,.26,0x46746a);post.name='Portalstütze · '+material;}
   box(machine,m.x,3.1,m.z,3.2,.55,3.9,m.index?0xa67a48:0x497e70);
   const status=plantCycleIndicator(machine,box,m,material+' '+m.index);
   // Existing CC0 components give each process a recognisable tool profile.
   // Fit within the 8×4×3.5 m envelope; leave the central ram/cargo path open.
   const attachment=material==='rubble'&&!m.index?'hopper-high-square':material==='glass'&&!m.index?'hopper-square':material==='electronics'?'scanner-high':material==='hazardous'?'machine-window-bar':material==='bio'?'pipe-large-bend':material==='tires'?'machine-connection-hole':'machine-fortified';
   factoryModel(machine,attachment,m.x-2.65,1.29,m.z-1.04,.82,1.75,.84,0,m.index?0xb89151:0x598681);
   plantHardware(machine,box,m,material,m.index,webgl);
   const head=box(machine,m.x,2.65,m.z,2.2,.5,3.28,0x405653);head.name='Bewegter Presskopf · '+material;
   if(material==='rubble'&&!m.index){
    // Visible sloped hopper walls on the mineral crusher.
    for(const side of [-1,1]){const wall=box(machine,m.x,2.15,m.z+side*1.62,3.0,1.25,.16,0x737d79);wall.rotation.x=side*-.25;wall.name='Trichterseite · Bauschutt';}
   }
   const product=new T.Group();product.name='Bewegte Fracht · '+material;machine.add(product);
   materialSample(product,box,material,!!m.index,m.index?c.productColor:c.inputColor,.90);
   // Do not crush electronics, sealed hazardous goods or compost
   // bags. Distinguish actual forming/crushing tools from inspection.
   const mode:PressMode=material==='glass'?(m.index?'form':'compress'):material==='tires'?'compress':material==='rubble'&&!m.index?'compress':'inspect';
   const stroke=indexedPress(machine,product,head,{x:m.x,z:m.z,bed:1.27,travel:2.2,mode,mount:2.825,rotate:spin,radius:.14,output:m.index&&material!=='hazardous'?processBin(root,box,product,PARK_PROCESS_BINS.find(b=>b.name===material)!,1.27,c.productColor,mode==='compress'?.55:1):undefined});
   motions[m.index]=(p,count)=>{status.set(p>=0);stroke(p,count);};
   motions[m.index](-1,0);sign(machine,m.index?c.secondSign:c.firstSign,m.x,3.1,m.z+1.975,3.12,.31,0);
  }
  for(const rack of plant.racks){
   const r=new T.Group();root.add(r);r.name=c.name+' · Puffer';
   box(r,rack.x,.14,rack.z,rack.w,.28,rack.d,0x46575a);
   for(const sx of [-1,1])for(const sz of [-1,1])box(r,rack.x+sx*2.36,1.25,rack.z+sz*2.86,.16,2.5,.16,0x667a78);
   for(const y of [.3,1.38])for(const side of [-1,1])box(r,rack.x+side*2.35,y,rack.z,.14,.16,5.75,0xd4ae65);
   const list:T.Group[]=[];
   for(let j=0;j<6;j++){
    const g=new T.Group();r.add(g);g.position.set(rack.x-1.15+(j%2)*2.3,.35,rack.z-1.85+Math.floor(j/2)*1.85);
    for(const s of [-1,1])box(g,s*.83,.32,0,.14,.65,1.35,0x526b6b);
    box(g,0,.14,0,1.8,.27,1.35,0x526b6b);
    const sample=materialSample(g,box,material,!!rack.index,rack.index?c.productColor:c.inputColor,.92);sample.position.y+=.28;
    g.name='Fester Materialpuffer · '+material+' '+rack.index+' '+j;fixedInventoryDetail(g,webgl);g.visible=false;list.push(g);
   }
   stocks[rack.index]=list;sign(r,rack.index?c.product.toUpperCase():c.input.toUpperCase(),rack.x,2.3,rack.z+2.91,4.5,.38,0);
  }
  const sealed:T.Group[]=[];
  if(plant.residue){const r=plant.residue;box(root,r.x,.16,r.z,r.w,.32,r.d,0x596365);box(root,r.x,1.2,r.z-r.d/2+.12,r.w,2,.2,0x49585a);
   for(const side of [-1,1])box(root,r.x+side*(r.w/2-.12),1.2,r.z,.2,2,r.d,0x49585a);
   sign(root,material==='electronics'?'VERSIEGELTE RESTSTOFFE':material==='rubble'?'MINERALISCHE RESTSTOFFE':material==='bio'?'ORGANISCHE RESTMASSE':'TEXTIL- UND GUMMIRESTE',r.x,.16,r.z+r.d/2+.004,3.65,.26,0);
   for(let i=0;i<6;i++){const g=new T.Group();root.add(g);g.position.set(r.x+(i%2-.5)*1.48,.32,r.z+(Math.floor(i/2)-1)*1.07);
    residueContainer(g,box,sign,material,webgl);fixedInventoryDetail(g,webgl);g.visible=false;sealed.push(g);}
  }
  const metalBins:T.Group[]=[];
  if(plant.metal){const r=plant.metal;box(root,r.x,.18,r.z,r.w,.36,r.d,0x52676e);box(root,r.x,1.2,r.z-r.d/2+.12,r.w,2,.2,0x46585e);
   for(const side of [-1,1])box(root,r.x+side*(r.w/2-.12),1.2,r.z,.2,2,r.d,0x46585e);
   sign(root,'RÜCKGEWONNENER STAHL',r.x,.18,r.z+r.d/2+.004,3.65,.26,0);
   for(let i=0;i<6;i++){const g=new T.Group();root.add(g);g.position.set(r.x+(i%2-.5)*1.48,.36,r.z+(Math.floor(i/2)-1)*1.07);recoveredSteelStack(g,box,webgl);fixedInventoryDetail(g,webgl);g.visible=false;metalBins.push(g);}
  }
  let energyMeter:T.Mesh|undefined,energyLamp:T.Mesh|undefined;
  if(plant.energy){const r=plant.energy;
   const tank=new T.Mesh(new T.CylinderGeometry(1.68,1.68,2.8,20),new T.MeshLambertMaterial({color:0x647c56}));tank.name='Biogas · zylindrischer Energiespeicher';roundedFallback(tank,true);tank.userData.tankDepth={x:r.x,z:r.z,role:'shell'};tank.position.set(r.x,1.6,r.z);root.add(tank);
   const cap=new T.Mesh(new T.SphereGeometry(1.68,20,12,0,Math.PI*2,0,Math.PI/2),new T.MeshLambertMaterial({color:0x8ba478}));cap.name='Biogas · gewölbter Speicherdeckel';roundedFallback(cap,true);cap.userData.tankDepth={x:r.x,z:r.z,role:'shell'};cap.scale.y=.65;cap.position.set(r.x,3,r.z);root.add(cap);
   // Actual utility plumbing and steel retaining bands, attached to the
   // existing vessel/base envelope. No invented pressure reading or flow.
   const piping=new T.Group();piping.name='Biogas · festes Wartungsrohrnetz';root.add(piping);
   const steel=0x849b9b,bracket=0x4f6668;
   for(const side of [-1,1]){
    const pipeX=r.x+side*1.82,pipeZ=r.z+(side>0?-.38:.42),height=side>0?2.42:1.98,cy=.37+height/2;
    const vertical=hydraulicCylinder(piping,pipeX,cy,pipeZ,.17,height,steel);vertical.name='Biogas · Steigleitung';vertical.userData.tankDepth={x:r.x,z:r.z,role:'service',side};
    for(const y of [.61,cy+.45]){const clamp=box(piping,r.x+side*1.74,y,pipeZ,.31,.12,.26,bracket);clamp.name='Biogas · Rohrhalter';clamp.userData.tankDepth={x:r.x,z:r.z,role:'service',side};}
    const coupling=hydraulicCylinder(piping,r.x+side*1.71,.37+height,pipeZ,.17,.25,steel);coupling.rotation.z=Math.PI/2;coupling.name='Biogas · Tankanschluss';coupling.userData.tankDepth={x:r.x,z:r.z,role:'service',side};
    const footing=box(piping,pipeX,.30,pipeZ,.30,.09,.30,bracket);footing.name='Biogas · Leitungssockel';footing.userData.tankDepth={x:r.x,z:r.z,role:'service',side};
    const joint=hydraulicCylinder(piping,pipeX,1.30,pipeZ,.235,.20,0xa2b0ac);joint.name='Biogas · Wartungsflansch';joint.userData.tankDepth={x:r.x,z:r.z,role:'service',side};
   }
   for(const y of [.77,2.51]){const band=new T.Mesh(new T.CylinderGeometry(1.692,1.692,.054,20,1,true),new T.MeshLambertMaterial({color:0x546c60}));band.name='Biogas · Stahlspannband';band.position.set(r.x,y,r.z);roundedFallback(band,true);band.userData.tankDepth={x:r.x,z:r.z,role:'band'};piping.add(band);}
   box(root,r.x,.15,r.z,r.w,.3,r.d,0x52665c);const console=box(root,r.x,1.35,r.z+1.76,1.5,1.7,.18,0x364d47);console.userData.tankDepth={x:r.x,z:r.z,role:'panel'};energyMeter=box(root,r.x,.6,r.z+1.87,.32,1.25,.035,0x83c56b);energyLamp=box(root,r.x+.51,1.96,r.z+1.87,.18,.18,.04,0xd3d95e);energyMeter.userData.tankDepth=energyLamp.userData.tankDepth={x:r.x,z:r.z,role:'display'};energyMeter.visible=energyLamp.visible=false;const plate=sign(root,'BIOGAS-ENERGIEPUFFER',r.x,2.4,r.z+1.87,2.85,.34,0);if(plate)plate.userData.tankDepth={x:r.x,z:r.z,role:'display'};
  }
  parkPlantMotion[material]=(queue,first,raw,second,products,residue,metal,energy,feeding)=>{if(!root.visible)return;motions[0](first,queue);motions[1](second,products);stocks[0].forEach((model,i)=>model.visible=i<Math.ceil(queue/c.queueCapacity*6));stocks[1].forEach((model,i)=>model.visible=i<Math.ceil(material==='hazardous'?products/c.productCapacity*6:Math.max(0,products-3)/(c.productCapacity-3)*6));sealed.forEach((g,i)=>g.visible=i<Math.ceil(residue/Math.max(1,c.residueCapacity)*6));metalBins.forEach((g,i)=>g.visible=i<Math.ceil(metal/Math.max(1,c.metalCapacity)*6));if(energyMeter&&plant.energy){const fraction=energy/Math.max(1,c.energyCapacity);energyMeter.visible=fraction>0;energyMeter.scale.y=Math.max(.001,fraction);energyMeter.position.y=.6+.625*fraction;}if(energyLamp)energyLamp.visible=feeding;};
 }
 const rackModels:T.Group[][]=[],rackCube=new T.BoxGeometry(1,1,1);
 for(const r of PARK_STOCK_RACKS){
  const rack=new T.Group();rack.name='Lager · '+goods[r.good];root.add(rack);
  box(rack,r.x,.12,r.z,r.w,.24,r.d,0x647477);
  for(const a of [-1,1])for(const b of [-1,1])box(rack,r.x+a*2.13,1.35,r.z+b*1.98,.15,2.7,.15,0x536c70);
  for(const y of [.28,1.38])box(rack,r.x,y,r.z,4.3,.16,4.0,0x7d9290);
  // Color-coded fixed warehouse equipment, not extra stock: top rails,
  // post guards and edge beams remain visible even when stock is zero.
  const rackTrim=new T.Group();rackTrim.name='Lagerregal · Sicherheitsrahmen '+r.good;rack.add(rackTrim);const rackParts:{matrix:T.Matrix4;color:T.Color}[]=[];
  const accents=[0x789ba8,0xc2ac78,0x6da69b,0xd0a157,0xb8a989,0x7893b4,0x6a9b8a];
  const tone=accents[r.good];
  const p=(name:string,dx:number,y:number,dz:number,w:number,h:number,d:number,c:number)=>{if(webgl)rackParts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(r.x+dx,y,r.z+dz),color:new T.Color(c)});else{const part=box(rackTrim,r.x+dx,y,r.z+dz,w,h,d,c);part.name=name;}};
  for(const dx of [-2.13,2.13])for(const dz of [-1.98,1.98]){
   p('Regalschutz · Fußbügel',dx,.19,dz,.22,.34,.22,0xd6b557);
   p('Regalstütze · Kennfarbe',dx,2.40,dz,.19,.42,.19,tone);
  }
  for(const dz of [-1.98,1.98]){
   p('Tragrahmen · Kopfriegel',0,2.61,dz,4.30,.16,.16,tone);
   for(const y of [.34,1.44])p('Tragrahmen · Fachkante',0,y,dz,4.18,.12,.15,tone);
  }
  for(const dx of [-2.10,2.10])p('Tragrahmen · Seitenspange',dx,2.61,0,.15,.15,3.86,0x556970);
  if(webgl)stableBoxBatch(rackTrim,rackCube,rackParts,rackTrim.name+' · Instanzen');
  else{rackTrim.updateWorldMatrix(true,true);rackTrim.userData.staticDetailSphere=new T.Box3().setFromObject(rackTrim,true).applyMatrix4(rackTrim.matrixWorld.clone().invert()).getBoundingSphere(new T.Sphere());rackTrim.userData.staticDetailDistance=85;rackTrim.userData.fixedWorldDetail=true;}
  // Each rack has the actual material label already attached below the
  // top beam; no dummy product or fictitious inventory is introduced.
  const models:T.Group[]=[];for(let i=0;i<6;i++){const m=new T.Group();rack.add(m);m.position.set(r.x+(i%2-.5)*2.02,.38+Math.floor(i/4)*1.10,r.z+((Math.floor(i/2)%2)-.5)*1.8);
   box(m,0,.09,0,1.8,.18,1.43,0x887961);
   // Seven physically different goods on the same pallet locations.
   if(r.good>=3){const product=new T.Group();m.add(product);product.position.y=.18;product.scale.setScalar(.72);workshopProduct(r.good-3,product);}
   else if(r.good===0){for(let k=0;k<4;k++)factoryModel(m,k%2?'cog-a':'piston-thin-round',(k%2-.5)*.73,.18,(Math.floor(k/2)-.5)*.62,.69,.40,.60,k*Math.PI/2,0x81939b);}
   else if(r.good===1){for(let j=0;j<6;j++)box(m,(j%2-.5)*.06,.224+j*.081,0,1.42,.073,1.06,j%2?0xd1c5a6:0xb7aa89);for(const x of [-.43,.43])box(m,x,.50,0,.045,.64,1.08,0x697875);}
   else for(let k=0;k<4;k++)factoryModel(m,'box-small',(k%2-.5)*.73,.18,(Math.floor(k/2)-.5)*.62,.66,.46,.57,0,0x528b81);
   m.name='Feste Lagerpalette · '+r.good+' '+i;fixedInventoryDetail(m,webgl);m.visible=false;models.push(m);}
  sign(rack,goods[r.good].toUpperCase(),r.x,2.43,r.z+r.d/2+.02,4.0,.35,0);rackModels[r.good]=models;
 }
 const visibleStock=Array(goods.length).fill(-1);parkStockMotion=(stock)=>{for(const r of PARK_STOCK_RACKS){const n=Math.min(6,Math.ceil((stock[r.good]??0)/2));if(visibleStock[r.good]===n)continue;visibleStock[r.good]=n;rackModels[r.good].forEach((m,i)=>m.visible=i<n);}};parkStockMotion([]);
 const rb=PARK_RESEARCH_BENCH,lab=new T.Group();root.add(lab);lab.name='Forschung · Probenprüfstand';
 for(const dx of [-2,0,2])box(lab,rb.x+dx,.55,rb.z-.015,rb.w/3,1.1,rb.d-.03,0x477279);box(lab,rb.x,1.19,rb.z,rb.w,.18,rb.d,0x92a9a6);
 for(const dx of [-2.2,2.2])box(lab,rb.x+dx,1.9,rb.z-1.02,.25,1.4,.24,0x476267);
 box(lab,rb.x,2.6,rb.z-1.02,4.66,.31,.6,0x59787e);
 const researchLamps:T.Mesh[]=[];
 for(let i=0;i<3;i++){const kit=['scanner-high','machine-window-bar','screen-panel-wide'] as const;factoryModel(lab,kit[i],rb.x+(i-1)*1.6,1.28,rb.z-.68,.78,.80,.60,0,0x59787e);}
 for(let i=0;i<3;i++){const x=rb.x+(i-1)*1.6;box(lab,x,1.48,rb.z-.12,.95,.38,.82,0x425b60);const lamp=box(lab,x,1.74,rb.z+.30,.47,.14,.06,0x92d18d);researchLamps.push(lamp);sign(lab,['AUFBEREITUNG','FERTIGUNG','ENERGIE'][i],x,2.37,rb.z-.67,1.4,.25,0);}
 // Three recognizable, fixed test stations on the actual laboratory
 // bench. All status lamps and the progress meter remain driven by research.
 const labHardware=new T.Group();labHardware.name='Forschung · individuelle Testmodule';lab.add(labHardware);
 const labpart=(name:string,dx:number,y:number,dz:number,w:number,h:number,d:number,c:number)=>{const m=box(labHardware,rb.x+dx,y,rb.z+dz,w,h,d,c);m.name=name;return m;};
 // Sample preparation: separate trays, labelled specimen cells and filter.
 labpart('Probenaufbereitung · Probenschale',-1.60,1.34,.89,1.27,.12,.59,0x415c60);
 for(const dx of [-1.89,-1.42]){factoryModel(labHardware,'box-small',rb.x+dx,1.40,rb.z+.89,.35,.28,.38,0,0x8dada8);labpart('Probe · Kennstreifen',dx,1.690,.89,.26,.035,.29,0xc5aa72);}
 // Fabrication: fixture and a real imported angled steel component.
 labpart('Fertigung · Montageplatte',0,1.36,.89,1.28,.16,.59,0x526b70);
 factoryModel(labHardware,'cog-a',rb.x-.29,1.44,rb.z+.88,.42,.28,.42,Math.PI/2,0x9eadae);
 factoryModel(labHardware,'piston-thin-round',rb.x+.30,1.44,rb.z+1,.36,.35,.36,0,0x708b97);
 // Energy lab: insulated low test housing, protected by two terminal blocks.
 labpart('Energie · Prüfmodul',1.60,1.55,.89,1.26,.54,.57,0x536a55);
 for(const dx of [1.31,1.89]){labpart('Energie · Anschlussblock',dx,1.86,.89,.25,.08,.30,0xc1aa68);labpart('Energie · Kühllamelle',dx,1.51,1.185,.44,.26,.025,0x354d49);}
 // Bench plinth has enclosed service bays and a tool drawer rather than a blank slab.
 for(const dx of [-2,0,2]){labpart('Laborbank · Wartungsfach',dx,.59,1.478,1.5,.75,.014,0x374e58);labpart('Wartungsfach · Griff',dx,.78,1.488,.48,.06,.023,0x859ca3);}
 const meter=box(lab,rb.x,1.34,rb.z+1.525,4.2,.15,.032,0xe2c369);
 parkResearchMotion=(owned,active,progress)=>{researchLamps.forEach((v,i)=>v.visible=!!(owned&(1<<i))||i===active);meter.visible=active>=0;meter.scale.x=Math.max(.001,progress);meter.position.x=rb.x-2.1+2.1*progress;};
 parkResearchMotion(0,-1,0);
 const sb=PARK_SERVICE_BAY,pump=PARK_FUEL_PUMP;
 paintBay(root,box,sb,0x40565a,0xd58b51,webgl,true);
 sign(root,'03 · TANKEN / WARTUNG',sb.x,.037,sb.z+5,12,1.4,0,true);
 box(root,pump.x,pump.h/2,pump.z+.010,pump.w,pump.h,pump.d-.020,0x4d696c);
 box(root,pump.x,1.6,pump.z+.334,.49,.31,.025,0x152b2d);
 for(const z of [-.27,.27])box(root,pump.x,.12,pump.z+z,.74,.22,.12,0x344c54);
 box(root,pump.x,1.6,pump.z+.348,.38,.18,.013,0x8bc0b2);
 for(const side of [-1,1])box(root,pump.x+side*.16,1.27,pump.z+.337,.16,.13,.03,side<0?0xdba44c:0x829b9e);
 // Compact hose and clipped nozzle on the pump body; no hose across lanes.
 const hoseCurve=new T.CatmullRomCurve3([new T.Vector3(pump.x+.28,1.37,pump.z+.267),new T.Vector3(pump.x+.35,.48,pump.z+.267),new T.Vector3(pump.x+.22,.39,pump.z+.267),new T.Vector3(pump.x+.19,1.05,pump.z+.267)]);
 const hose=new T.Mesh(new T.TubeGeometry(hoseCurve,12,.037,6,false),new T.MeshLambertMaterial({color:0x344548}));hose.name='Zapfsäule · wirklicher Schlauch';hose.userData.fallbackMaterial=hose.material;hose.userData.lowPolySilhouette=true;root.add(hose);
 const service=new T.Group();service.name='Zapfsäule · Wartungsseite';root.add(service);
 // Rear panel remains flush with the actual pump, no attachment in a lane.
 box(service,pump.x,.92,pump.z-.313,.62,1.21,.012,0x2f464c);
 for(const x of [-.24,.24])box(service,pump.x+x,.92,pump.z-.322,.045,1.10,.010,0x879b9b);
 for(let j=0;j<6;j++)box(service,pump.x,.64+j*.105,pump.z-.324,.45,.032,.011,0x6f8788);
 box(service,pump.x,1.48,pump.z-.324,.36,.09,.012,0xd2b46b);

 box(root,pump.x+.19,1.02,pump.z+.292,.13,.26,.08,0x273d44);
 sign(root,'KRAFTSTOFF',pump.x,1.96,pump.z+.344,.72,.19,0);
 const pad=PARK_VEHICLE_PAD;
 paintBay(root,box,pad,0x485c60,0x77c2b5,webgl);
 sign(root,'FAHRZEUGWECHSEL',pad.x,.037,pad.z+5,10,1.4,0,true);
 const d=PARK_DROP;
 paintBay(root,box,d,0x45595e,0xe7c87c,webgl);
 weighbridgeArt(root,box,d,webgl);
 sign(root,'WAAGE / ANLIEFERUNG',d.x,.037,d.z+5,10,1.4,0,true);
 // Street portal: signs face approaching drivers, with supports outside
 // the paved access lane. Paint remains the only thing on the asphalt.
 for(const dx of [-1.8,1.8])box(root,PARK_ACCESS_X-9+dx,1.0,-8,.14,2,.14,0x535e65);
 sign(root,'INDUSTRIEPARK',PARK_ACCESS_X-9,2.4,-8,5.4,.82,0);
 return root;
}
export function renderEmpirePlan(container:HTMLElement,player:Point,route?:TransferRoute,stockPlan?:StockPlan){
 const title=document.createElement('strong');title.textContent='Industriepark · Ausbauplan (21 Grundstücke)';
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=550;canvas.style.width='100%';canvas.style.height='auto';
 const g=canvas.getContext('2d')!;
 g.fillStyle='#526e56';g.fillRect(0,0,1000,550);
 const scale=1.76,offsetX=54,offsetZ=30;
 const X=(x:number)=>offsetX+(x-PARK.x)*scale,Z=(z:number)=>offsetZ+(z-PARK.z)*scale;
 const rect=(r:Rect,c:string)=>{g.fillStyle=c;g.fillRect(X(r.x),Z(r.z),r.w*scale,r.d*scale);};
 for(const r of PARK_ROADS)if(r.z<-220){rect(r,'#59666b');for(const m of parkRoadPaint(r))rect(m,'#dedbd0');}
 for(const p of PARK_PLOTS){
  for(const m of parkLotPaint(p,p.status==='parking'?PARK_FLEET_SLOTS:[]))rect(m,'#'+m.color.toString(16).padStart(6,'0'));
  if(p.status==='parking'){
   for(const slot of PARK_FLEET_SLOTS)rect({x:slot.x-4,z:slot.z-5,w:8,d:10},'#3e7583');
  }else rect(p.building,p.status==='reserved'?'#657570':'#3e7583');
  const lx=X(p.entry.x),lz=Z(p.building.z+15);
  g.fillStyle='#c3cac0';g.fillRect(lx-17,lz-23,34,28);g.fillStyle='#263a42';g.fillRect(lx-15,lz-21,30,24);
  g.fillStyle='#fff';g.font='bold 20px sans-serif';g.textAlign='center';g.fillText(String(p.id),lx,lz-2);
 }
 if(stockPlan){const aPlot=stockSourcePlot(stockPlan),bPlot=stockTargetPlot(stockPlan),a=STOCK_BAYS[aPlot],b=STOCK_BAYS[bPlot];const az=roadZ(Math.ceil(aPlot/PARK.cols)),bz=roadZ(Math.ceil(bPlot/PARK.cols)),cross=roadX(5);g.strokeStyle='#ffd36a';g.lineWidth=4;g.beginPath();g.moveTo(X(a.x),Z(a.z));g.lineTo(X(a.x),Z(az));if(az!==bz){g.lineTo(X(cross),Z(az));g.lineTo(X(cross),Z(bz));}g.lineTo(X(b.x),Z(bz));g.lineTo(X(b.x),Z(b.z));g.stroke();for(const p of [a,b]){g.beginPath();g.arc(X(p.x),Z(p.z),6,0,Math.PI*2);g.fillStyle='#ffd36a';g.fill();}}else if(isSatelliteRoute(route)){const b=PARK_DROP;g.beginPath();g.arc(X(b.x),Z(b.z),9,0,Math.PI*2);g.fillStyle='#ffd36a';g.fill();}else if(route){
  const a=isResidueRoute(route)?PARK_PLANTS.electronics.bay:route.startsWith('receipt-')?PARK_DROP:PARK_STORAGE_BAY,b=routePlant(route)?PARK_PLANTS[routePlant(route)!].bay:route.endsWith('-wood')?PARK_WOOD_BAY:route.endsWith('-dismantle')?PARK_WRECK_BAY:route==='receipt-storage'?PARK_STORAGE_BAY:PARK_SORT_BAY;
  // Route follows the centre of the existing frontage street, never a
  // straight line through a hall. Both endpoints are the real truck bays.
  const street=isResidueRoute(route)?roadZ(2):roadZ(1),targetStreet=routePlant(route)?roadZ(Math.ceil(PLANTS[routePlant(route)!].plot/PARK.cols)):route.endsWith('-dismantle')||route.endsWith('-wood')?roadZ(2):street,cross=roadX(5);
  g.strokeStyle='#ffd36a';g.lineWidth=4;
  g.beginPath();g.moveTo(X(a.x),Z(a.z));g.lineTo(X(a.x),Z(street));
  if(targetStreet!==street){g.lineTo(X(cross),Z(street));g.lineTo(X(cross),Z(targetStreet));}
  g.lineTo(X(b.x),Z(targetStreet));g.lineTo(X(b.x),Z(b.z));g.stroke();
  for(const point of [a,b]){g.beginPath();g.arc(X(point.x),Z(point.z),6,0,2*Math.PI);g.fillStyle='#ffd36a';g.fill();}
 }
 if(parkSurface(player.x,player.z)&&player.z<-220){g.beginPath();g.arc(X(player.x),Z(player.z),7,0,2*Math.PI);g.fillStyle='#ffd36a';g.fill();}
 const legend=document.createElement('div');legend.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:.3rem;font-size:.79rem';
 for(const p of PARK_PLOTS){const label=document.createElement('span');label.textContent=p.id+' · '+p.name+(p.status==='reserved'?' (Ausbau)':' (aktiv)');legend.append(label);}
 const note=document.createElement('p');note.textContent=(stockPlan?'Gelb: '+goods[stockPlan.good]+' · '+stockSourcePlot(stockPlan)+' → '+stockTargetPlot(stockPlan)+'. ':route?'Gelb: '+(isSatelliteRoute(route)?'Außenlager (Kundenregion) → Waage 05':route==='receipt-storage'?'Waage 05 → Zwischenlager 06':route==='storage-sort'?'Zwischenlager 06 → Sortierzentrum 07':(isResidueRoute(route)?'Elektroschrott 13':route.startsWith('receipt-')?'Waage 05':'Zwischenlager 06')+(routePlant(route)?' → '+PLANTS[routePlant(route)!].name+' '+PLANTS[routePlant(route)!].plot:route.endsWith('-wood')?' → Holzverwertung 14':' → Autoverwertung 12'))+'. ':'')+'Zufahrt über die Landstraße nördlich des Fuhrparks. '+PARK_PLOTS.filter(p=>p.status!=='reserved').length+' von '+PARK_PLOTS.length+' Grundstücken aktiv.';
 container.replaceChildren(title,canvas,note,legend);
}
