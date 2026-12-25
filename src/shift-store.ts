import {VACUUM_SACK_KIND,readVacuum,readVacuumSack,type VacuumStore,type VacuumCounts} from './vacuum';
import type {CranePose} from './mobile-crane';
import {HELPER_PATH_LENGTH} from './yard-helper';
import {MAX_MODULES,validBeltCell,type BeltCell} from './conveyor-build';
import {FLOOR_LIMIT,CHUTE_BATCH} from './bulk-pile';
import {INDUSTRY_SUPPLY_WAIT} from './residue-line';
import {STREAM_LIMIT} from './hall';
import {XL_WAIT,YARD_WAIT} from "./yard";
const NX_BOUND=1400;
export const OWNERS=['press','paper','sorter','cart','utility','depotPress','carPress','industryFiber','industryPlastic','collector','helper','buffer','hand','loose'] as const;
export type Owner=typeof OWNERS[number];
export type ItemRow=[Owner,number,number,number,number,number?,number?,number?,number?,number?,number?,number?,number?,number?,number?];
export type Pose=[number,number,number];
export type Shift={v:1,vacuum?:VacuumStore,sackRows?:[number,VacuumCounts][],pet?:unknown,pressProgress?:number,pressDuration?:number,paperElapsed?:number,fiberProgress?:number,plasticProgress?:number,carProgress?:number,depotProgress?:number,roofRows?:number[],robots?:Pose[],rigs?:CranePose[],bedPose?:Pose,bedRotation?:[number,number,number,number],depotWait?:number,sorterProgress?:number[],items:ItemRow[],player:Pose,cart:Pose,utility:Pose,tablet?:Pose,xlWait?:number,cartTour:boolean,pile?:string,pileLayout?:string,chutePending?:number,chuteWait?:number,industryWait?:number,autoRows?:number[],forkRows?:number[],builtRows?:number[],manualRows?:number[],rareRows?:[number,1|2][],ratRecoveryRows?:number[],belts?:BeltCell[],helperProgress?:number,yardWait?:number,paperCycle?:boolean,pressWait?:number};
export function shiftFrom(value:unknown):Shift|null{
 if(!value||typeof value!=='object')return null;
 const s=value as Partial<Shift>;
 if(s.v!==1||!Array.isArray(s.items)||s.items.length>STREAM_LIMIT)return null;
 const validPose=(p:unknown):p is Pose=>Array.isArray(p)&&p.length===3&&p.every((n,i)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<(i===0?1600:1000));
 if(!validPose(s.player)||!validPose(s.cart)||!validPose(s.utility))return null;
 const rows:ItemRow[]=[],roofRows:number[]=[],autoRows:number[]=[],forkRows:number[]=[],builtRows:number[]=[],manualRows:number[]=[],rareRows:[number,1|2][]=[],sackRows:[number,VacuumCounts][]=[],ratRecoveryRows:number[]=[];
 const sacks=new Map<number,VacuumCounts>();
 if(Array.isArray(s.sackRows))for(const entry of s.sackRows){if(!Array.isArray(entry)||entry.length!==2||!Number.isSafeInteger(entry[0]))continue;const bag=readVacuumSack(entry[1]);if(bag)sacks.set(entry[0],bag);}
 const recovered=new Set(Array.isArray(s.ratRecoveryRows)?s.ratRecoveryRows.filter(Number.isSafeInteger):[]);
 const forks=new Set(Array.isArray(s.forkRows)?s.forkRows.filter(Number.isSafeInteger):[]);
 const own=new Set(Array.isArray(s.builtRows)?s.builtRows.filter(Number.isSafeInteger):[]);
 const rare=new Map((Array.isArray(s.rareRows)?s.rareRows:[]).filter(r=>Array.isArray(r)&&r.length===2&&Number.isSafeInteger(r[0])&&(r[1]===1||r[1]===2)));
 const manual=new Set(Array.isArray(s.manualRows)?s.manualRows.filter(Number.isSafeInteger):[]);
 const flags=new Set(Array.isArray(s.autoRows)?s.autoRows.filter(Number.isSafeInteger):[]);
 for(const [i,p] of s.items.entries()){
  const valid=Array.isArray(p)&&(p.length===5||(p.length===6&&((p[0]==='hand'&&(p[5]===0||p[5]===1))||(p[0]==='collector'&&Number.isInteger(p[5])&&p[5]>=0&&p[5]<5)))||((p.length===8||p.length===12||p.length===15)&&p[0]==='loose'))&&OWNERS.includes(p[0])&&Number.isInteger(p[1])&&p[1]>=0&&(p[1]<=13||p[1]===VACUUM_SACK_KIND&&(p[0]==='loose'||p[0]==='hand')&&sacks.has(i))&&p.slice(2).every((n,j)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=(j===0?1600:j===2?600:95));
  if(!valid)continue;
  if(p[0]==='loose'&&Array.isArray(s.roofRows)&&s.roofRows.includes(i))roofRows.push(rows.length);
  if(flags.has(i))autoRows.push(rows.length);
  if(manual.has(i)&&!flags.has(i)&&(p[0]==='press'||p[0]==='paper'))manualRows.push(rows.length);
  if(forks.has(i)&&flags.has(i))forkRows.push(rows.length);
  if(own.has(i)&&flags.has(i))builtRows.push(rows.length);
  const rareState=rare.get(i);if(p[1]===2&&rareState)rareRows.push([rows.length,rareState]);
  if((p[1]===0||p[1]===1)&&recovered.has(i))ratRecoveryRows.push(rows.length);
  const bag=sacks.get(i);if(p[1]===VACUUM_SACK_KIND&&bag)sackRows.push([rows.length,bag]);
  rows.push(p);
 }
 const pile=typeof s.pile==='string'&&s.pile.length<=FLOOR_LIMIT+NX_BOUND&&/^[0-5|]*$/.test(s.pile)?s.pile:undefined;
 const pending=s.chutePending, industry=s.industryWait;
 const belts=Array.isArray(s.belts)?s.belts.slice(0,MAX_MODULES).filter(validBeltCell):[];
 const rigs=Array.isArray(s.rigs)&&s.rigs.length===3&&s.rigs.every(p=>Array.isArray(p)&&p.length===5&&p.every(Number.isFinite))?s.rigs:undefined;
 const bedPose=validPose(s.bedPose)&&Math.abs(s.bedPose[0])<.75&&s.bedPose[1]>.05&&s.bedPose[1]<1.74?s.bedPose:undefined;
 const bedRotation=bedPose&&Array.isArray(s.bedRotation)&&s.bedRotation.length===4&&s.bedRotation.every(Number.isFinite)&&Math.abs(Math.hypot(...s.bedRotation)-1)<.001?s.bedRotation:undefined;
 const depotWait=typeof s.depotWait==='number'&&Number.isFinite(s.depotWait)?Math.min(20,Math.max(0,s.depotWait)):0;
 const robots=Array.isArray(s.robots)&&s.robots.length<=5&&s.robots.every(validPose)?s.robots:undefined;
 const pressDuration=[1.72,1.15,.79].includes(s.pressDuration??0)?s.pressDuration:undefined;
 const pressProgress=typeof s.pressProgress==='number'&&s.pressProgress>=0&&s.pressProgress<1?s.pressProgress:undefined;
 const paperElapsed=typeof s.paperElapsed==='number'&&s.paperElapsed>=0&&s.paperElapsed<2?s.paperElapsed:0;
 const sorterProgress=Array.isArray(s.sorterProgress)&&s.sorterProgress.length===rows.filter(p=>p[0]==='sorter').length&&s.sorterProgress.every(t=>Number.isFinite(t)&&t>=-.25&&t<=4.35)?s.sorterProgress:undefined;
 const activeProgress=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<1?n:undefined;
 return {v:1,vacuum:readVacuum(s.vacuum),sackRows,pet:s.pet,pressDuration,pressProgress,paperElapsed,
  fiberProgress:activeProgress(s.fiberProgress),plasticProgress:activeProgress(s.plasticProgress),
  carProgress:activeProgress(s.carProgress),depotProgress:activeProgress(s.depotProgress),roofRows,robots,rigs,bedPose,bedRotation,depotWait,sorterProgress,items:rows,chuteWait:typeof s.chuteWait==='number'&&Number.isFinite(s.chuteWait)?Math.max(0,Math.min(7,s.chuteWait)):0,pile,pileLayout:typeof s.pileLayout==='string'&&s.pileLayout.length<=FLOOR_LIMIT*8+1?s.pileLayout:undefined,autoRows,forkRows,builtRows,manualRows,rareRows,ratRecoveryRows,belts,pressWait:typeof s.pressWait==='number'&&Number.isFinite(s.pressWait)?Math.max(0,Math.min(3,s.pressWait)):0,paperCycle:s.paperCycle===true,yardWait:typeof s.yardWait==='number'&&Number.isFinite(s.yardWait)?Math.max(0,Math.min(YARD_WAIT,s.yardWait)):0,helperProgress:typeof s.helperProgress==='number'&&Number.isFinite(s.helperProgress)?Math.max(0,Math.min(HELPER_PATH_LENGTH,s.helperProgress)):0,industryWait:typeof industry==='number'&&Number.isFinite(industry)?Math.max(0,Math.min(INDUSTRY_SUPPLY_WAIT,industry)):0,chutePending:typeof pending==='number'&&Number.isSafeInteger(pending)?Math.max(0,Math.min(CHUTE_BATCH,pending)):0,player:s.player,cart:s.cart,utility:s.utility,tablet:validPose(s.tablet)?s.tablet:undefined,xlWait:typeof s.xlWait==='number'&&Number.isFinite(s.xlWait)?Math.max(0,Math.min(XL_WAIT,s.xlWait)):0,cartTour:s.cartTour===true};
}
