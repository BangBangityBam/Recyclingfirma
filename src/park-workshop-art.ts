import * as T from 'three';
import {factoryModel} from './factory-art';
import {stableBoxBatch} from './stable-box-faces';
import {details} from './park-detail';
import type {Rect} from './campus';
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type Footprint={x:number;z:number;w:number;d:number;h:number};
export type WorkshopProp=Footprint&{plot:number;kind:'cabinet'|'metal'|'plastic'|'auto'|'wood'|'glass'|'electronics'|'rubble'|'tires'|'hazardous'|'bio'|'planter'|'bench'|'research'|'fleet'|'parking'|'receipt'|'storage'|'sorting'|'paper'|'assembly'|'stockroom'|'motors'|'rear-condenser'|'rear-locker'|'rear-spillkit'|'rear-utility'};
const steel=0x7b9095,deep=0x3e5158,light=0xa8b9b9,amber=0xc6a05f;
// The narrow service strip beside (not in front of) a building leaves the
// wide truck apron, pedestrian path and marked loading bays untouched.
export function workshopProps(plots:readonly {id:number;building:Rect;status:string}[]):WorkshopProp[]{
 const kinds:Record<string,WorkshopProp['kind']>={metal:'metal',plastic:'plastic',dismantle:'auto',wood:'wood',glass:'glass',electronics:'electronics',rubble:'rubble',tires:'tires',hazardous:'hazardous',bio:'bio',office:'bench',research:'research',fleet:'fleet',parking:'parking',receipt:'receipt',storage:'storage',sorting:'sorting',paper:'paper',assembly:'assembly',stockroom:'stockroom',motors:'motors'};
 return plots.flatMap(p=>{const kind=kinds[p.status];if(!kind)return [];
  const x=p.building.x+p.building.w+4;
  if(kind==='bench')return [{plot:p.id,kind:'planter' as const,x,z:p.building.z+12,w:1.8,d:1.03,h:1.14},{plot:p.id,kind,x,z:p.building.z+18,w:2.4,d:1.04,h:1.06}];
  return [{plot:p.id,kind:'cabinet' as const,x,z:p.building.z+12,w:1.8,d:1.03,h:1.86},{plot:p.id,kind,x,z:p.building.z+18,w:3.45,d:2.8,h:kind==='metal'?1.72:kind==='wood'?1.18:kind==='auto'?1.42:kind==='rubble'?1.48:kind==='hazardous'?1.60:kind==='tires'?1.58:kind==='research'?1.72:kind==='stockroom'?1.86:kind==='assembly'?1.55:1.46}];
 });
}
// Rear service equipment sits on its own compact concrete footing inside
// the grass-side buffer. Keep the existing central rear door, sidewalk,
// road and truck apron entirely free.
export function rearWorkshopProps(plots:readonly {id:number;lot:Rect;building:Rect;status:string;category:string}[]):WorkshopProp[]{
 return plots.filter(p=>p.status!=='parking'&&p.status!=='reserved').map(p=>{
  const kind:WorkshopProp['kind']=p.status==='office'||p.status==='research'?'rear-condenser':p.status==='fleet'||p.status==='hazardous'?'rear-spillkit':p.category==='Logistik'?'rear-locker':'rear-utility';
  const x=p.building.x+(p.id%2?16.5:35.5),z=p.lot.z+1.42;
  return {plot:p.id,kind,x,z,w:2.80,d:1.24,h:kind==='rear-condenser'?1.18:kind==='rear-spillkit'?1.04:kind==='rear-locker'?1.52:1.34};
 });
}
const propCube=/* @__PURE__ */ new T.BoxGeometry(1,1,1);
const roundGeo=/* @__PURE__ */new T.CylinderGeometry(.5,.5,1,14),roundMats=new Map<number,T.MeshLambertMaterial>();
const rubbleGeo=/* @__PURE__ */new T.DodecahedronGeometry(.5,0);rubbleGeo.setIndex(Array.from({length:rubbleGeo.attributes.position.count},(_,i)=>i));
const rockMats=[0x87877d,0x9d917f,0x6f7775].map(color=>new T.MeshLambertMaterial({color}));
function roundPart(g:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number){let mat=roundMats.get(c);if(!mat){mat=new T.MeshLambertMaterial({color:c});roundMats.set(c,mat);}const m=new T.Mesh(roundGeo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.userData.fallbackMaterial=mat;m.userData.lowPolySilhouette=true;g.add(m);return m;}

export function workshopProp(root:T.Object3D,box:Box,s:WorkshopProp,webgl=false){
 const g=new T.Group();g.name='Wartungsbereich · '+s.kind+' '+s.plot;g.position.set(s.x,0,s.z);root.add(g);
 const pieces:{matrix:T.Matrix4;color:T.Color}[]=[];
 const p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{
  if(webgl)pieces.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});
  else return box(g,x,y,z,w,h,d,c);
 };
 if(s.kind.startsWith('rear-')){
  p(0,.06,0,s.w,.12,s.d,0x929b94);
  const w=s.w-.12,d=s.d-.10,H=s.h-.12;
  const color=s.kind==='rear-condenser'?0x72868b:s.kind==='rear-locker'?0x6d7260:s.kind==='rear-spillkit'?0x9e7846:0x4e7278;
  p(0,.12+H/2,0,w,H,d,color);
  p(0,s.h-.07,0,w,.14,d,steel);
  // The entire rigid service face is one graphic, not two competing
  // depth-sorted panels that can disappear from an oblique Canvas view.
  const panel=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color}));
  panel.scale.set(w-.14,H-.18,1);panel.position.set(0,.12+H/2,-d/2-.026);panel.rotation.y=Math.PI;panel.name='Feste Technikfront · '+s.kind;g.add(panel);
  const sheet=typeof document==='undefined'?undefined:document.createElement('canvas'),c=sheet?.getContext('2d');
  if(sheet&&c){sheet.width=384;sheet.height=144;
   const hex=(v:number)=>'#'+v.toString(16).padStart(6,'0'),r=(x:number,y:number,w:number,h:number,col:number)=>{c.fillStyle=hex(col);c.fillRect(x,y,w,h);};
   r(0,0,384,144,color);
   if(s.kind==='rear-condenser'){
    for(const x of [22,204]){r(x,10,158,124,deep);r(x+8,17,142,110,0x526a72);for(let j=0;j<8;j++)r(x+15,25+j*12,128,6,light);for(const dx of [17,137])r(x+dx,23,5,100,steel);}
   }else if(s.kind==='rear-locker'){
    for(const x of [14,198]){r(x,8,171,128,deep);r(x+5,13,161,118,color);r(x+(x<100?145:16),52,8,32,light);for(let i=0;i<4;i++)r(x+28,85+i*10,112,5,steel);}
   }else if(s.kind==='rear-spillkit'){
    r(10,14,364,116,deep);r(16,20,352,104,color);for(const x of [64,176,288])r(x,32,32,12,light);r(37,91,310,12,amber);
    for(let j=0;j<11;j++)r(40+j*28,92,12,10,deep);
   }else{
    r(14,8,171,128,deep);r(20,14,159,116,color);r(151,48,9,42,light);
    r(198,8,171,128,deep);r(204,14,159,116,0x4b6267);for(let j=0;j<8;j++)r(218,23+j*12,131,6,steel);
   }
   const mat=panel.material as T.MeshBasicMaterial,map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;mat.color.setHex(0xffffff);mat.map=map;panel.userData.display=sheet;
  }
 }else if(s.kind==='planter'){
  p(0,.20,0,s.w,.40,s.d,0x9a9f96);p(0,.44,0,1.66,.08,.90,0x544f40);
  for(const x of [-.52,0,.52]){const shrub=new T.Mesh(rubbleGeo,new T.MeshLambertMaterial({color:x===0?0x567b58:0x668b63}));shrub.position.set(x,.79,0);shrub.scale.set(.64,.70,.74);shrub.userData.fallbackMaterial=shrub.material;shrub.userData.lowPolySilhouette=true;g.add(shrub);}
 }else if(s.kind==='bench'){
  for(const x of [-.97,.97]){p(x,.22,0,.13,.44,.90,deep);p(x,.66,-.37,.13,.79,.12,deep);}
  for(const z of [-.27,-.09,.09,.27])p(0,.48,z,2.4,.09,.16,0x9a805c);for(const y of [.73,.87,1.00])p(0,y,-.45,2.4,.10,.13,0x9a805c);
 }else if(s.kind==='cabinet'){
  p(0,.10,0,s.w,.20,s.d,deep);p(0,.97,0,s.w-.08,1.54,s.d-.10,0x5b6e71);p(0,1.78,0,s.w,.16,s.d,steel);
  for(const side of [-1,1]){p(side*.43,1.00,.468,.83,1.36,.035,0x51686e);p(side*.43,1.00,.491,.77,1.29,.012,0x708587);p(side*.16,1.12,.501,.11,.33,.012,deep);for(let j=0;j<5;j++)p(side*.43,.40+j*.08,.503,.46,.037,.008,deep);}
  p(0,1.61,.503,.31,.13,.008,amber);
 }else{
  // Slatted industrial skid with feet that rest on the original pavement.
  for(const x of [-1.44,0,1.44]){const skid=p(x,.085,0,.20,.17,2.8,deep);if(s.kind==='rubble'&&skid)skid.userData.cargoBinRole='floor';}
  for(const z of [-1.20,-.60,0,.60,1.20]){const plank=p(0,.235,z,3.45,.13,.40,steel);if(s.kind==='rubble'&&plank)plank.userData.cargoBinRole='floor';}
  if(s.kind==='metal'){
   // A restrained rack of real pipe assets and distinct joint pieces.
   for(const x of [-1.54,1.54])for(const z of [-1.25,1.25])p(x,.93,z,.14,1.56,.14,deep);
   for(const h of [.67,1.23])for(const z of [-1.22,1.22])p(0,h,z,3.22,.10,.17,steel);
   for(const h of [.29,.74,1.25])for(const x of [-1.37,1.37])p(x,h,0,.14,.10,2.60,steel);
   for(const h of [.34,.79,1.30])for(const z of [-.76,-.24,.28,.80])factoryModel(g,'pipe-large-long',0,h,z,2.78,.35,.31,0,0x8f9fa4);
  }else if(s.kind==='plastic'){
   for(const x of [-.82,.82]){
    p(x,.39,0,1.45,.18,1.86,deep);p(x,.90,0,1.39,.84,1.75,0x527f94);p(x,1.36,0,1.52,.19,1.86,0x6e9da8);
    for(const z of [-.86,.86])for(const dx of [-.54,0,.54])p(x+dx,.88,z,.075,.70,.042,0x416675);
    p(x,1.02,.895,.50,.22,.018,0xd2c9a5);p(x,.83,.895,.36,.055,.018,deep);
   }
  }else if(s.kind==='wood'){
   for(let layer=0;layer<4;layer++)for(const z of [-1.05,-.35,.35,1.05])p(0,.405+layer*.20,z,3.10,.155,.58,layer%2?0xa88453:0xb99668);
   for(const x of [-.91,.91]){p(x,1.105,0,.10,.05,2.7,deep);for(const z of [-1.34,1.34])p(x,.70,z,.10,.81,.035,deep);}
  }else if(s.kind==='auto'){
   // Three stacked, grounded wheel assemblies plus a steel parts crate.
   for(let j=0;j<3;j++)factoryModel(g,'car-wheel-truck',-.13,.455+j*.31,0,.31,1.38,1.38,0,0x38474a).rotation.z=Math.PI/2;
   p(.83,.40,0,1.42,.20,1.7,deep);p(.83,.85,0,1.35,.70,1.63,0x6f8384);p(.83,1.26,0,1.49,.15,1.75,steel);
   for(const x of [.28,1.38])p(x,.88,.83,.11,.57,.06,deep);p(.83,1.04,.846,.36,.13,.02,amber);
  }else if(s.kind==='tires'){
   for(const x of [-.80,.80])for(let j=0;j<4;j++)factoryModel(g,'car-wheel-truck',x+.69,.455+j*.31,0,.31,1.38,1.38,0,0x38474a).rotation.z=Math.PI/2;
  }else if(s.kind==='hazardous'){
   for(const x of [-1.02,0,1.02]){roundPart(g,x,.89,0,.86,1.18,.86,0xb48e43);for(const y of [.43,1.34])roundPart(g,x,y,0,.90,.12,.90,0x665b45);roundPart(g,x,1.50,0,.78,.11,.78,0xd9bd73);p(x,1.02,.435,.41,.27,.02,0xe9d49a);p(x,.98,.449,.21,.06,.01,0x584d38);}
  }else if(s.kind==='rubble'){
   const color=0x727a76;const floor=p(0,.42,0,3.18,.24,2.46,deep);if(floor)floor.userData.cargoBinRole='floor';
   for(const z of [-1.18,1.18]){const wall=p(0,.87,z,3.18,.9,.14,color);if(wall){wall.userData.cargoBinRole='wall';wall.userData.fleetCargoWallNormal=[0,0,Math.sign(z)];}}
   for(const x of [-1.52,1.52]){const wall=p(x,.87,0,.14,.9,2.22,color);if(wall){wall.userData.cargoBinRole='wall';wall.userData.fleetCargoWallNormal=[Math.sign(x),0,0];}}
   for(let i=0;i<12;i++){const rock=new T.Mesh(rubbleGeo,rockMats[i%3]);rock.position.set(-1.14+(i%4)*.76,.82+(i%2)*.17,-.7+Math.floor(i/4)*.70);rock.scale.set(.40,.42,.37);rock.rotation.y=i*.91;rock.userData.fallbackMaterial=rock.material;rock.userData.lowPolySilhouette=true;rock.userData.cargoBinRole='contents';g.add(rock);}
  }else if(s.kind==='paper'){
   for(const x of [-.80,.80])for(let layer=0;layer<2;layer++){p(x,.55+layer*.49,0,1.45,.47,2.08,layer?0xb1a692:0xa79476);for(const z of [-.63,.63]){p(x,.80+layer*.49,z,1.47,.026,.08,deep);for(const side of [-1,1])p(x+side*.734,.55+layer*.49,z,.022,.47,.08,deep);}}
  }else if(s.kind==='sorting'){
   for(const [i,color] of [0x668eaa,0xc5a05b,0x6f976c].entries()){const x=-1.03+i*1.03;p(x,.40,0,.96,.20,1.52,deep);p(x,.84,0,.90,.71,1.40,color);p(x,1.25,0,.99,.13,1.55,steel);p(x,1.02,.718,.44,.19,.02,0xe1d6b9);}
  }else if(s.kind==='parking'){
   for(let j=0;j<4;j++)factoryModel(g,'cone',-1.14+j*.76,.30,0,.53,.90,.53,0,0xc9a05b);
   factoryModel(g,'warning-traffic',0,.30,-.78,1.25,1.0,.40,0,amber);
  }else if(s.kind==='storage'||s.kind==='receipt'||s.kind==='stockroom'){
   for(const x of [-1.53,1.53])for(const z of [-1.20,1.20])p(x,s.kind==='stockroom'?1.08:.81,z,.13,s.kind==='stockroom'?1.56:1.02,.13,deep);
   const levels=s.kind==='stockroom'?[.30,1.04]:[.30];
   for(const y of levels){p(0,y-.05,0,3.19,.10,2.58,steel);for(const x of [-.99,0,.99])factoryModel(g,s.kind==='receipt'?'box-small':'box-wide',x,y,.06,.86,s.kind==='stockroom'?.76:.88,1.46,0,s.kind==='receipt'?0xa58f70:0x809597);}
   for(const x of [-1.52,1.52])p(x,s.kind==='stockroom'?1.80:1.27,0,.15,.10,2.53,amber);
  }else if(s.kind==='research'||s.kind==='fleet'||s.kind==='assembly'||s.kind==='motors'){
   const top=s.kind==='research'?1.15:1.02;
   for(const x of [-1.41,1.41])for(const z of [-1.04,1.04])p(x,(top+.30)/2,z,.15,top-.30,.15,deep);
   p(0,top,0,3.24,.13,2.36,steel);p(0,.57,0,3.04,.12,2.16,midColor());
   if(s.kind==='research'){
    factoryModel(g,'screen-panel-wide',-.76,top+.065,-.48,1.05,.50,.53,0,0x5f899d);for(const x of [.31,1.04])factoryModel(g,'box-small',x,top+.065,.22,.60,.36,.73,0,0x72939a);
   }else if(s.kind==='fleet'){
    factoryModel(g,'car-wheel-truck',-.10,top+.065+.155,0,.31,1.38,1.38,0,0x38474a).rotation.z=Math.PI/2;
    factoryModel(g,'box-wide',.84,top+.065,.40,.87,.34,.65,0,0xa67653);
   }else{
    for(const x of [-.9,0,.9])factoryModel(g,s.kind==='motors'?'machine-connection-hole':'piston-square',x,top+.065,.0,.68,.30,.78,0,0x879a9d);
   }
  }else{
   const color=s.kind==='glass'?0x538e82:s.kind==='electronics'?0x677d92:0x617b4f;
   for(const x of [-.82,.82]){
    p(x,.39,0,1.48,.18,1.94,deep);p(x,.86,0,1.41,.85,1.83,color);p(x,1.33,0,1.51,.17,1.95,steel);
    if(s.kind==='glass'){for(const dx of [-.42,0,.42]){p(x+dx,.89,.93,.13,.59,.035,0x396c66);p(x+dx,.91,.951,.06,.38,.01,light);}}
    else if(s.kind==='electronics'){for(let j=0;j<5;j++)p(x,.62+j*.11,.93,1.12,.04,.032,deep);p(x,.96,.951,.39,.19,.012,0xabb8b7);}
    else{for(const dx of [-.5,.5])p(x+dx,.86,.93,.09,.66,.035,0x455e43);p(x,1.06,.951,.30,.20,.012,0xc4b985);}
   }
  }
 }
 if(webgl)stableBoxBatch(g,propCube,pieces,g.name+' · feste Bauteile');
 g.updateWorldMatrix(true,true);
 g.userData.staticDetailSphere=new T.Box3().setFromObject(g).applyMatrix4(g.matrixWorld.clone().invert()).getBoundingSphere(new T.Sphere());g.userData.staticDetailDistance=100;g.userData.fixedWorldDetail=true;
 return g;
}
// A genuinely supported two-sided lift. The transverse crossarms travel
// at the same height as the existing vehicle platform (no separate timer).
export function wreckLiftHardware(root:T.Object3D,box:Box,w:Footprint){
 const {x,z}=w;
 for(const side of [-1,1]){
  box(root,x+side*3.55,.41,z,.65,.06,2.9,deep);
  for(const dz of [-1.04,1.04]){
   box(root,x+side*3.55,.48,z+dz,.32,.08,.32,steel);
   box(root,x+side*3.3725,1.77,z+dz,.075,2.62,.17,light);
   box(root,x+side*3.725,1.78,z+dz,.07,2.57,.21,deep);
  }
  box(root,x+side*3.72,2.47,z,.11,.45,.57,amber);
 }
 const arms=new T.Group();arms.name='Hebebühne · mitfahrende Querträger';root.add(arms);
 for(const side of [-1,1])for(const dz of [-1.05,1.05]){
  const arm=box(arms,x+side*2.45,-.015,z+dz,2.20,.12,.29,steel);arm.name='Hebebühne · Querarm';
  box(arms,x+side*3.39,.085,z+dz,.32,.30,.39,deep);
  box(arms,x+side*1.55,.055,z+dz,.30,.025,.35,amber);
 }
 return {arms,pose:(height:number)=>{arms.position.y=height;}};
}

// Distinct, fixed machinery on the plastic stations. Exterior service
// parts sit beside the working centre; real moving stock never crosses them.
export function plasticMachineHardware(root:T.Object3D,box:Box,m:Footprint,index:number){
 const g=new T.Group();g.name=index?'Formpresse · Hydraulik und Service':'Granulierlinie · Antrieb und Entlüftung';root.add(g);const p=(dx:number,y:number,dz:number,w:number,h:number,d:number,c:number)=>box(g,m.x+dx,y,m.z+dz,w,h,d,c);
 if(index){
  // Two hydraulic cylinders are attached to the guarded side columns,
  // and framed with fixed steel brackets. No fake moving piston.
  for(const side of [-1,1]){
   p(0,1.72,side*1.22,.68,.16,.10,deep);p(0,2.56,side*1.22,.68,.16,.10,deep);
   factoryModel(g,'piston-square',m.x,1.80,m.z+side*1.19,.40,.70,.18,0,light);
   for(const dx of [-.27,.27])p(dx,2.49,side*1.275,.065,.065,.04,amber);
   p(0,2.91,side*1.22,1.20,.15,.13,steel);
  }
 }else{
  // Motor, valve and guarded discharge on the existing end housing,
  // with a connected vertical pipe rather than a loose decorative cube.
  p(2.93,1.255,-.91,.64,.11,.51,deep);
  factoryModel(g,'machine-connection-hole',m.x+2.93,1.31,m.z-.91,.54,.65,.48,0,0x6d9190);
  factoryModel(g,'pipe-large-valve',m.x+2.93,1.96,m.z-.91,.38,.59,.41,0,0x76908f);
  p(2.93,2.57,-.91,.46,.09,.46,light);
  for(let k=0;k<4;k++)p(2.48,.70+k*.105,1.275,.58,.045,.032,deep);
  p(2.86,1.14,1.245,.78,.14,.09,amber);
 }
 g.updateWorldMatrix(true,true);g.userData.fixedWorldDetail=true;
 return g;
}

// The original service hood stays at y=3.165. These shallow, different
// mounted assemblies make the granulator and hydraulic form press
// identifiable from above without changing the collider, cycle, guards,
// lamp or moving product envelope. All fittings meet the real hood.
export function plasticHoodGrid(m:Footprint,index:number){const n=index?8:10;return {x:Array.from({length:n-1},(_,i)=>m.x+(i-(n-2)/2)*2.4/n),z:Array.from({length:n-1},(_,i)=>m.z+(i-(n-2)/2)*m.d/n)};}
export function plasticHoodDetails(root:T.Object3D,box:Box,m:Footprint,index:number,webgl:boolean){
 const top=3.165,base=top+.021;
 const group=details(root,box,index?'Formpresse · Hydraulikhaube':'Granulierlinie · Lüftungs- und Wartungshaube',m.x,m.z,webgl,p=>{
  if(index===0){
   // Recessed extractor grille, with genuine separated silver louvers
   // and a rigid filter frame rather than an interchangeable painted box.
   p(-.65,base,.12,.88,.042,1.55,deep);
   for(const x of [-1.04,-.26])p(x,top+.076,.12,.095,.11,1.55,steel);
   for(const z of [-.60,.84])p(-.65,top+.076,z,.69,.11,.09,steel);
   for(let j=0;j<8;j++)p(-.65,top+.057,-.48+j*.17,.68,.026,.066,light);
   for(const x of [-1.04,-.26])for(const z of [-.60,.84])p(x,top+.139,z,.065,.016,.065,amber);
   // Separate hatch, hinge and lifting handle for granulation maintenance.
   p(.66,base,-.54,.88,.042,.89,deep);
   p(.66,top+.050,-.54,.77,.025,.77,0x7c9997);
   for(const x of [.32,1.0])p(x,top+.075,-.54,.065,.024,.71,steel);
   p(.66,top+.074,-.84,.53,.025,.08,steel);
   p(.66,top+.0895,-.28,.25,.054,.095,light);
  }else{
   // Pair of low hydraulic manifolds on either side of the status lamp.
   // Each bank consists of a real closed block, flange/bolts and three
   // separate hose coupling shoulders mounted above the original cover.
   for(const side of [-1,1]){
    const x=side*.67;p(x,base,-.45,.90,.042,.99,deep);
    p(x,top+.069,-.45,.80,.089,.87,0x7b9292);
    p(x,top+.119,-.45,.72,.030,.77,steel);
    for(const z of [-.82,-.08])for(const dx of [-.30,.30])p(x+dx,top+.142,z,.054,.016,.054,light);
    for(let j=0;j<3;j++){
     const xx=x+(j-1)*.23;p(xx,top+.044,.20,.15,.084,.22,0x4a686c);
     p(xx,top+.093,.22,.11,.016,.12,amber);
     p(xx,top+.038,.48,.085,.076,.40,deep);
    }
   }
   // A crosswise recessed pressure service rail, not a moving ram.
   // Leave the status lamp's full mounting footprint and centre clear.
   p(0,base,1.02,2.05,.042,.34,deep);
   p(0,top+.057,1.02,1.92,.030,.26,steel);
   for(const x of [-.82,0,.82])p(x,top+.084,1.02,.082,.024,.18,amber);
  }
 });
 if(!webgl){const grid=plasticHoodGrid(m,index);group.traverse(o=>{if(o.isMesh)o.userData.hoodSurfaceGrid=grid;});}
 return group;
}

// Visible working material in the existing 0.76×0.65×0.80m envelope.
// The granulation tray contains small pellets; the moulded product is
// a recognisable open ribbed crate. Both rest on the actual roller bed.
export function plasticCargo(root:T.Object3D,box:Box,index:number){
 const g=new T.Group();g.name='Bewegte Fracht · Kunststoff';root.add(g);
 const p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>box(g,x,y,z,w,h,d,c);
 const color=index?0x3b758d:0x9baca8;
 p(0,-.29,0,.76,.07,.8,color);
 const h=index?.46:.17,y=-.255+h/2;
 for(const x of [-.35,.35])p(x,y,0,.06,h,.80,color);
 for(const z of [-.37,.37])p(0,y,z,.64,h,.06,color);
 if(index){
  for(const side of [-1,1]){for(const z of [-.24,0,.24])p(side*.367,-.04,z,.026,.41,.043,0x6192a4);for(const x of [-.22,0,.22])p(x,-.04,side*.387,.043,.41,.026,0x6192a4);}
  for(const x of [-.35,.35])p(x,.22,0,.06,.033,.80,0x527f96);for(const z of [-.37,.37])p(0,.22,z,.64,.033,.06,0x527f96);
 }else{
  const geo=new T.DodecahedronGeometry(.055,0);geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));const palette=[0xd9c7a2,0xbeb69c,0x879e96].map(color=>new T.MeshLambertMaterial({color}));
  for(let iz=0;iz<5;iz++)for(let ix=0;ix<5;ix++){const i=iz*5+ix,mesh=new T.Mesh(geo,palette[i%3]);mesh.position.set(-.24+ix*.12,-.198+(i%3)*.022,-.25+iz*.125);mesh.rotation.y=i*.79;mesh.userData.fallbackMaterial=mesh.material;mesh.userData.lowPolySilhouette=true;g.add(mesh);}
 }
 return g;
}

// Department-specific visible service assemblies, physically mounted to
// the real conveyor side guard. They never enter the central product/ram
// envelope or exceed the already-collidable plant bounds.
export function plantHardware(root:T.Object3D,box:Box,m:Footprint,kind:string,index:number,webgl:boolean){
 const g=new T.Group();g.name='Prozessdetails · '+kind+' '+index;g.position.set(m.x,0,m.z);root.add(g);
 const parts:{matrix:T.Matrix4;color:T.Color}[]=[],p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});else box(g,x,y,z,w,h,d,c);};
 const x=2.57;
 for(const side of [-1,1]){
  const z=side*1.82;
  p(x,1.56,z,1.25,.06,.30,deep);
  if(kind==='glass'||kind==='tires'){
   // Enclosed round drive apertures on glass crushers and tire treatment;
   // second-stage equipment gets a smaller twin drive cover.
   const diameter=index?.78:1.05,y=1.60+diameter/2,c=kind==='glass'?0x538fa0:0x4d5556;
   const a=roundPart(g,x,y,side*1.79,diameter,.24,diameter,c);a.rotation.x=Math.PI/2;
   const b=roundPart(g,x,y,side*1.93,diameter*.69,.11,diameter*.69,steel);b.rotation.x=Math.PI/2;
   const cap=roundPart(g,x,y,side*1.98,diameter*.30,.035,diameter*.30,deep);cap.rotation.x=Math.PI/2;
   for(const dx of [-.55,.55])p(x+dx,1.76,z,.16,.36,.28,kind==='glass'?0x639ca8:amber);
  }else if(kind==='electronics'){
   p(x,2.11,z,1.15,1.02,.32,0x687f94);p(x,2.26,side*1.988,.81,.35,.019,deep);
   for(let j=0;j<3;j++)p(x-.25+j*.25,2.28,side*1.999,.16,.12,.002,index?0xb4c3b7:0x7da9b7);
   for(let j=0;j<5;j++)p(x,1.74+j*.071,side*1.988,.78,.028,.018,0xacb8bc);
  }else if(kind==='rubble'){
   p(x,2.04,z,1.17,.90,.32,0xa88453);p(x,2.03,side*1.986,.87,.61,.020,deep);
   for(let i=0;i<5;i++)p(x,1.80+i*.12,side*1.997,.69,.064,.006,steel);
   p(x,2.54,z,1.24,.13,.34,amber);
  }else if(kind==='hazardous'){
   // Sealed inspection / record cabinet, not a crushing tool.
   p(x,2.16,z,1.18,1.12,.32,0xc8a15b);p(x,2.14,side*1.987,.99,.93,.018,0xb48a48);
   p(x,2.28,side*1.998,.66,.33,.004,index?0x526a71:0x3f5254);
   p(x-.36,1.98,side*1.998,.12,.25,.004,navyColor());p(x,1.73,side*1.998,.82,.10,.004,amber);
  }else if(kind==='bio'){
   for(const dx of [-.30,.30]){const a=roundPart(g,x+dx,2.04,side*1.79,.48,.88,.33,index?0x788b5b:0x5f8263);roundPart(g,x+dx,2.52,side*1.79,.51,.10,.35,steel);for(const y of [1.78,2.26])roundPart(g,x+dx,y,side*1.79,.51,.07,.35,deep);}
   p(x,2.65,z,.93,.12,.28,steel);p(x,2.73,z,.20,.09,.20,amber);
  }
 }
 if(webgl)stableBoxBatch(g,propCube,parts,g.name+' · feste Details');
 g.userData.fixedWorldDetail=true;return g;
}
function navyColor(){return 0x36494e;}

function midColor(){return 0x677b80;}

// Sorting and wood lines receive their own fixed operator-side modules,
// mounted on gantry/end guards outside the travelling material envelope.
export function sortWoodHardware(root:T.Object3D,box:Box,m:Footprint,kind:'sorting'|'wood',index:number,webgl:boolean){
 const g=new T.Group();g.name=kind==='sorting'?'Sortierung · optische Prüfung':index?'Plattenpresse · Hydraulikschrank':'Demontagelinie · Werkzeugantrieb';g.position.set(m.x,0,m.z);root.add(g);
 const parts:{matrix:T.Matrix4;color:T.Color}[]=[],p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{if(webgl)parts.push({matrix:new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),color:new T.Color(c)});else box(g,x,y,z,w,h,d,c);};
 if(kind==='sorting'){
  for(const side of [-1,1]){const z=side*1.11;
   p(0,2.43,z,1.80,.36,.22,0x38696a);p(0,2.43,side*1.239,1.58,.24,.028,deep);
   for(let k=0;k<5;k++)p((k-2)*.26,2.44,side*1.255,.17,.14,.008,k%2?0x8db7ae:0x679996);
   for(const dx of [-.88,.88])p(dx,2.38,z,.18,.32,.24,steel);
  }
 }else{
  for(const side of [-1,1]){const z=side*1.80,x=2.57;p(x,1.31,z,1.22,.08,.30,deep);
   if(index){p(x,1.93,z,1.05,1.16,.33,0xa98351);p(x,1.99,side*1.979,.84,.68,.020,deep);for(let k=0;k<4;k++)p(x,1.75+k*.15,side*1.994,.68,.074,.009,steel);p(x,2.56,z,1.11,.10,.34,amber);}
   else{const motor=roundPart(g,x,1.83,side*1.77,.96,.24,.96,0x73807a);motor.rotation.x=Math.PI/2;const cover=roundPart(g,x,1.83,side*1.93,.66,.10,.66,0x9c845e);cover.rotation.x=Math.PI/2;for(const dx of [-.55,.55])p(x+dx,1.64,z,.13,.56,.28,amber);}
  }
 }
 if(webgl)stableBoxBatch(g,propCube,parts,g.name+' · feste Details');g.userData.fixedWorldDetail=true;return g;
}
