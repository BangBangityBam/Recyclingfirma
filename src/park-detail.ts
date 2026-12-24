import * as T from 'three';
import {stableBoxBatch,stableFallbackBoxes} from './stable-box-faces';
// Industrial architectural detailing in the established angular, painted
// steel / concrete style. No new collision footprints and no cartoon shells.
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>T.Mesh;
type Piece={x:number;y:number;z:number;w:number;h:number;d:number;c:number};
const detailCube=/* @__PURE__ */ new T.BoxGeometry(1,1,1);
const palette={concrete:0xc4c7bd,dark:0x283f4b,rail:0x4d6873,steel:0x8a9ba1,glass:0x89b7c7,light:0xdaebdf,amber:0xe0ab4c};
export function details(parent:T.Object3D,box:Box,name:string,x:number,z:number,webgl:boolean,draw:(part:(dx:number,y:number,dz:number,w:number,h:number,d:number,c:number)=>void)=>void){
 const group=new T.Group();group.name=name;group.position.set(x,0,z);parent.add(group);const parts:Piece[]=[];
 draw((x,y,z,w,h,d,c)=>parts.push({x,y,z,w,h,d,c}));
 if(webgl){
  const q=new T.Quaternion(),partsWithMatrices=parts.map(p=>({matrix:new T.Matrix4().compose(new T.Vector3(p.x,p.y,p.z),q,new T.Vector3(p.w,p.h,p.d)),color:new T.Color(p.c)}));
  const result=stableBoxBatch(group,detailCube,partsWithMatrices,name+' · feste Bauteile');group.userData.coincidentPairs=result.pairs;group.userData.removedCoincidentArea=result.removed;
 }else{
  const meshes=parts.map(p=>box(group,p.x,p.y,p.z,p.w,p.h,p.d,p.c));
  const result=stableFallbackBoxes(group,meshes);group.userData.coincidentPairs=result.pairs;group.userData.removedCoincidentArea=result.removed;
 }
 group.userData.staticDetailSphere=new T.Box3().setFromObject(group).applyMatrix4(new T.Matrix4().makeTranslation(-x,0,-z)).getBoundingSphere(new T.Sphere());
 group.userData.staticDetailDistance=180;group.userData.fixedWorldDetail=true;return group;
}

// These detail groups contain only fixed cladding, service panels and roadside
// posts and rooted roadside trees. The game calls this after attaching the park/customer roots to its
// immobile world. Do not freeze the parent machine or any moving cargo/heads.
export function freezeFixedParkDetails(root:T.Object3D){
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{
  if(!o.userData.fixedWorldDetail)return;
  o.traverse(part=>{part.matrixAutoUpdate=false;part.matrixWorldAutoUpdate=false;part.userData.fixedParkDetail=true;});
 });
}
// These inventory models have fixed locations; only their independent
// stock-driven visibility changes. Canvas can reject their entire subtree
// with a conservative sphere, without a distance cut or altered artwork.
export function fixedInventoryDetail(g:T.Group,webgl:boolean){
 if(webgl)return;
 g.updateWorldMatrix(true,true);
 g.userData.staticDetailSphere=new T.Box3().setFromObject(g,true).applyMatrix4(g.matrixWorld.clone().invert()).getBoundingSphere(new T.Sphere());
 g.userData.staticDetailDistance=Infinity;
 g.userData.fixedWorldDetail=true;g.userData.fixedInventoryDetail=true;
}
export type BuildingForm='office'|'research'|'fleet'|'logistics'|'production'|'residential'|'market'|'farm'|'workshop';
type DetailPart=(dx:number,y:number,dz:number,w:number,h:number,d:number,c:number)=>void;
// Flat industrial roofs follow the plan image's visible metal roof bays,
// long glazed daylight bands and distinct office utility roofs. Their
// deck is recessed into the original roof slab so even the tallest rim
// and skylight stay within the already-existing physical building height.
const roofStyles:Record<string,{base:number,panels:[number,number],frame:number,glass:number,kind:string}>={
 office:{base:0x647681,panels:[0x78878e,0x6d7e87],frame:0x51626c,glass:0x4d839a,kind:'carefully arranged office HVAC'},
 research:{base:0x657783,panels:[0x7c8990,0x71818a],frame:0x405662,glass:0x315b7c,kind:'research rooftop panels'},
 fleet:{base:0x536773,panels:[0x718089,0x657984],frame:0x3e5867,glass:0x82a6b3,kind:'garage roof lights'},
 logistics:{base:0x66737a,panels:[0x839197,0x74838a],frame:0x445861,glass:0x88aab3,kind:'warehouse daylight ribbons'},
 production:{base:0x5c6d77,panels:[0x788990,0x6d7d85],frame:0x4c606c,glass:0x81a7b4,kind:'industrial skylight bands'},
 market:{base:0x677783,panels:[0x899699,0x78898c],frame:0x53646d,glass:0x5f8a98,kind:'market ventilation'},
 workshop:{base:0x576c76,panels:[0x76868d,0x667a83],frame:0x405662,glass:0x82a8b2,kind:'workshop roof lights'}
};
function flatRoofDetails(p:DetailPart,w:number,d:number,h:number,form:BuildingForm){
 const style=roofStyles[form];if(!style)return;
 // Four independent parapet strips, joined at their ends, with no
 // overlapping horizontal caps or surface coplanarity.
 const rim=.23;
 for(const sign of [-1,1]){
  p(0,h-.092,sign*(d/2-rim/2),w-.12,.184,rim,style.frame);
  p(sign*(w/2-rim/2),h-.092,0,rim,.184,d-2*rim-.12,style.frame);
 }
 // Each panel occupies its own bay; the gaps expose the recessed deck
 // as real standing seams rather than a second overlapping roof plane.
 const X=w-1.30,Z=d-1.26,col=Math.min(8,Math.max(3,Math.floor(w/5))),row=3,cw=X/col,rd=Z/row;
 for(let j=0;j<row;j++)for(let k=0;k<col;k++){
  const x=-X/2+(k+.5)*cw,z=-Z/2+(j+.5)*rd;
  p(x,h-.146,z,cw-.09,.074,rd-.11,style.panels[(k+j)%2]);
 }
 const vent=(x:number,z:number,ww:number,dd:number)=>{
  // Distinct silver housing and charcoal louver slots, fully contained
  // in an angular equipment cassette. This is roof art, not a new machine.
  p(x,h-.090,z,ww,.12,dd,style.frame);
  p(x,h-.043,z,ww-.10,.052,dd-.11,palette.steel);
  for(let k=-1;k<=1;k++)p(x+k*ww*.24,h-.010,z,.11,.02,dd*.70,palette.dark);
 };
 if(form==='office'||form==='market'){
  const ww=Math.min(2.8,w*.23),dd=Math.min(2.2,d*.24);
  for(const side of [-1,1])vent(w*.22*side,d*.18,ww,dd);
  // Group the utility access strips toward the rear instead of uniformly
  // spamming rooftop detail on drinking/parking space.
  p(0,h-.068,-d*.23,Math.min(w*.34,4),.105,Math.min(d*.19,1.5),style.frame);
  p(0,h-.024,-d*.23,Math.min(w*.30,3.82),.04,Math.min(d*.15,1.30),palette.steel);
 }else if(form==='research'){
  // Two rows of dark glazed roof collectors and a visible service lane.
  const cellW=Math.min(3.2,w*.16),cellD=Math.min(2.4,d*.19),columns=w>=24?5:3;
  for(const z of [-d*.19,d*.19])for(let i=0;i<columns;i++){
   const x=(i-(columns-1)/2)*(cellW+.36);
   p(x,h-.073,z,cellW,.114,cellD,style.frame);
   p(x,h-.018,z,cellW-.12,.03,cellD-.12,style.glass);
  }
  vent(0,0,Math.min(2.3,w*.17),Math.min(1.6,d*.11));
 }else{
  // Long skylights have alternating sills and individual dark mullions,
  // matching the industrial plan without changing a roof's silhouette.
  const length=Math.min(w*.74,w-2),width=Math.min(1.38,d*.17),n=Math.max(2,Math.min(5,Math.floor(length/4))),span=length/n;
  for(const z of [-d*.22,d*.22]){
   p(0,h-.076,z,length,.12,width,style.frame);
   for(let i=0;i<n;i++)p(-length/2+(i+.5)*span,h-.024,z,span-.12,.042,width-.14,style.glass);
  }
  const ww=Math.min(2.7,w*.15),dd=Math.min(1.8,d*.17);
  for(const side of [-1,1])vent(side*w*.32,0,ww,dd);
 }
}
// Fixed wall-mounted utilities for the industrial park rear elevations.
 // Each part stays behind the original facade collision plane.
export function rearServiceParts(w:number,d:number,h:number,front:number,form:BuildingForm):Piece[]{
 const parts:Piece[]=[],at=(x:number,y:number,w:number,h:number,inset:number,depth:number,c:number)=>parts.push({x,y,z:-front*(d/2-inset),w,h,d:depth,c});
 const amber=form==='fleet'||form==='logistics'?0xc3a460:0x91b2b3;
 for(const side of [-1,1]){
  const x=side*w*.405;
  at(x,(h-.66+.83)/2,.15,h-.66-.83,.048,.096,0x87999d);
  for(const y of [1.05,h*.48,h-.90])at(x,y,.25,.14,.032,.064,0x4f666d);
  at(x,.82,.38,.20,.04,.08,palette.dark);
  at(x-side*.20,h-.67,.48,.17,.048,.096,0x87999d);
 }
 // Recessed ventilation bank: dark housing, separate louvers and steel frame.
 const y=h*.48,ww=form==='office'||form==='research'?2.45:3.65,hh=form==='office'||form==='research'?.90:1.32;
 at(0,y,ww,hh,.040,.067,0x354c55);
 for(let j=0;j<5;j++)at(0,y-hh*.36+j*hh*.18,ww-.22,.084,.011,.021,0x899da0);
 for(const x of [-ww/2+.06,ww/2-.06])at(x,y,.12,hh,.010,.019,0x9aabae);
 // An enclosed electrical service cabinet near the rear access door;
 // none of the details implies a second interactable production panel.
 const x=w*.29;
 at(x,1.33,1.58,1.18,.040,.067,0x50656a);
 at(x,1.33,1.41,1.03,.018,.030,0x809295);
 at(x-.48,1.33,.08,.70,.007,.013,0x3b535a);
 for(const fy of [1.07,1.20,1.33])at(x+.25,fy,.58,.045,.006,.011,0x45585d);
 at(x+.28,1.70,.37,.11,.006,.011,amber);
 at(x,2.06,.11,.34,.042,.084,0x778d90);
 return parts;
}
export function industrialFacade(root:T.Object3D,box:Box,b:{x:number;z:number;w:number;h:number;d:number},form:BuildingForm,color:number,webgl:boolean,front=1,rearServices=false){
 const {x,z,w,h,d}=b,serviceParts=rearServices?rearServiceParts(w,d,h,front,form):[],rearCuts=rearServices?Array.from(new Set(serviceParts.flatMap(p=>[x+p.x-p.w/2,x+p.x+p.w/2]).concat([-w*.29-1.15/2,-w*.29+1.15/2,-w*.25-w*.11,-w*.25+w*.11,w*.25-w*.11,w*.25+w*.11].map(a=>x+a)).map(a=>Math.round(a*10000)/10000))).sort((a,b)=>a-b):undefined,office=form==='office'||form==='research'||form==='residential',retail=form==='market',farm=form==='farm';
 // Walls are inset 6 cm and trim occupies the original physical volume.
 // In the park the front walls border real mobile machines. Narrow
 // fixed Canvas slices retain the actual local depth of each broad bay
 // instead of allowing an obliquely viewed wall to hide a machine roof.
 const frontCuts=rearServices&&!webgl&&front===1?Array.from({length:7},(_,i)=>x+(i-3)*w/8):undefined;
 const body=box(root,x,h/2-.12,z,w-.48,h-.24,d-.84,color);body.name='Gebäude · '+form;body.userData.architectureSurface=true;body.userData.parkRearBand=rearServices;body.userData.parkRearCuts=rearCuts;body.userData.parkFrontCuts=frontCuts;
 const style=roofStyles[form];
 const roof=box(root,x,h-(style ? .25 : .12),z,w,style ? .14 : .24,d,style?.base??0x775b49);roof.name='Dach · '+form;if(frontCuts)roof.userData.parkRoofCuts={x:frontCuts,z:Array.from({length:5},(_,i)=>z+(i-2)*d/6)};
 const g=details(root,box,'Fassade · '+form,x,z,webgl,p=>{
  const f=(dx:number,y:number,w:number,h:number,c:number,layer=0)=>p(dx,y,front*(d/2-.052+layer*.013),w,h,.012,c);
  const s=(side:number,dz:number,y:number,w:number,h:number,c:number,layer=0)=>p(side*(b.w/2-.052+layer*.013),y,dz,.012,h,w,c);
  // Genuine depth: load-bearing frontage piers, a concrete plinth and
  // protective eaves frame recessed windows, all inside the old hull.
  // The wall is recessed 42 cm, not painted coplanar with the windows.
  for(const side of [-1,1]){
   p(0,.35,side*(d/2-.22),w-.10,.70,.44,palette.concrete);
   p(0,h-.40,side*(d/2-.20),w,.26,.40,palette.dark);
   // Keep load-bearing pilasters between, never across, the roll-up
   // doors. The previous outer columns were on the middle of two doors.
   const industrialFront=side===front&&!office&&!retail;
   const piers=industrialFront?(w>20?[-w*.46,-w*.375,-w*.125,w*.125,w*.375,w*.46]:[-w*.43,w*.43]):[-w*.46,-w*.25,w*.25,w*.46];
   for(const dx of piers)p(dx,h*.49,side*(d/2-.23),.38,h-.92,.46,palette.rail);
   p(side*(w/2-.13),.35,0,.26,.70,d-.12,palette.concrete);
   p(side*(w/2-.13),h-.40,0,.26,.26,d,palette.dark);
  }
  // Layered facade panels at the boundary provide large visible depth and
  // contrast. Each window recess is a framed physical bay in the facade.
  p(0,h*.52,front*(d/2-.24),w-.52,h-.90,.36,color);
  p(0,h*.52,-front*(d/2-.24),w-.52,h-.90,.36,color);
  // Base, top metal flashing and vertical seams on every wall.

  for(const side of [-1,1]){

   for(let a=-d/2+2;a<d/2-1;a+=4)s(side,a,h*.51,.09,h-.92,palette.rail);
   p(side*(w/2-.032),h*.51,front*(d/2-.032),.064,h-.92,.064,palette.dark);
   for(let k=-1;k<=1;k++){
    const dz=k*d*.28,y=office?h*.70:h*.66;
    s(side,dz,y,office?d*.19:d*.17,office?1.25:.83,palette.dark,1);
    s(side,dz,y,office?d*.17:d*.15,office?1.02:.60,palette.glass,2);
    s(side,dz,y,.055,office?1.07:.65,palette.rail,3);
   }
  }
  // Roofs are recognisably different across the seven flat-roof forms.
  flatRoofDetails(p,w,d,h,form);
  if(office||retail){
   const count=w>20?5:3,cell=w/(count+1),ww=Math.min(cell*.80,5.3);
   for(let k=0;k<count;k++){
    const dx=(k-(count-1)/2)*cell;
    for(const y of (office&&h>5.2?[h*.37,h*.71]:[h*.60])){
     f(dx,y,ww,office?1.55:1.75,palette.dark,1);f(dx,y,ww-.20,office?1.32:1.52,palette.glass,2);
     for(const j of [-1,0,1])f(dx+j*ww*.25,y,.065,office?1.34:1.54,palette.rail,3);
     f(dx,y+.43,ww-.12,.055,palette.rail,3);
    }
   }
   // Projecting lintels and full-height entrance frame within the frontage.
   for(const dx of [-1.38,1.38])p(dx,1.18,front*(d/2-.13),.21,2.36,.24,palette.steel);
   p(0,2.48,front*(d/2-.18),3.1,.27,.36,palette.amber);
   // Clearly distinguish the main glazed entry from shutter bays.
   f(0,1.08,2.4,2.12,palette.dark,2);f(0,1.15,2.06,1.85,0x496b77,3);f(0,1.15,.08,1.85,palette.steel,4);
   f(.23,1.02,.09,.30,palette.light,4);f(-.23,1.02,.09,.30,palette.light,4);
   if(retail)f(0,h-.92,w*.78,.55,0xe9b353,2);
   else if(form==='office'||form==='research'){
    // Horizontal coloured fascia, with breaks for the recessed piers.
    for(const side of [-1,1])f(side*w*.27,h-.91,w*.40,.32,form==='research'?0x4b8299:0x75929e,2);
   }
  }else{
   const count=w>20?3:1,cell=w/(count+1),doorWidth=Math.min(6.1,cell*.69),doorHeight=Math.min(3.85,h*.66);
   for(let k=0;k<count;k++){
    const dx=(k-(count-1)/2)*cell;
    // Roll-up doors have distinct dark frames, substantial sectional
    // slats, overhead inspection windows, handles and protective jambs.
    // Everything remains within the original warehouse collision hull.
    const frame=0x344952,door=form==='fleet'?0x718c9f:form==='logistics'?0x889b9d:0x647c85;
    f(dx,doorHeight/2+.09,doorWidth+.46,doorHeight+.18,frame,1);
    f(dx,doorHeight/2,doorWidth-.12,doorHeight-.06,door,2);
    for(let y=.23;y<doorHeight-.12;y+=.36){f(dx,y,doorWidth-.22,.065,0x364f59,3);f(dx,y+.085,doorWidth-.24,.034,0x9aaeb0,3);}
    const rowY=doorHeight*.71;
    for(let j=0;j<3;j++){
     const t=dx+(j-1)*doorWidth*.27;f(t,rowY,doorWidth*.23,.43,frame,3);f(t,rowY,doorWidth*.23-.13,.28,0x6c9bad,4);
    }
    p(dx,doorHeight+.30,front*(d/2-.17),doorWidth+.5,.34,.34,frame);
    f(dx,doorHeight+.30,doorWidth+.5,.24,palette.steel,3);
    f(dx,doorHeight+.30,.62,.16,form==='fleet'?0xe5b65a:0xa4c3c4,4);
    f(dx,.43,doorWidth*.29,.12,frame,3);
    f(dx,.43,doorWidth*.22,.045,palette.steel,4);
    for(const side of [-1,1]){
     const q=dx+side*(doorWidth/2+.16);
     f(q,doorHeight*.50,.22,doorHeight,frame,3);
     f(q,.78,.17,1.4,palette.amber,4);
     for(let j=0;j<3;j++)f(q,.40+j*.39,.17,.095,frame,4.5);
     f(dx+side*(doorWidth/2+.34),doorHeight+.46,.28,.18,palette.light,3);
    }
   }
   // Metal cladding in the clear strips between the shutter bays.
   for(let k=0;k<count+1;k++){
    const gx=(k-count/2)*cell;
    if(Math.abs(gx)>w/2-1.2)continue;
    f(gx,h*.51,.34,h*.78,0x52666e,1);
    f(gx+.69,1.35,.72,1.46,0x435c65,2);
    for(let j=0;j<5;j++)f(gx+.69,.88+j*.185,.58,.072,palette.steel,3);
   }
   if(h>5.0){for(let k=-2;k<=2;k++){const dx=k*w*.16;f(dx,h*.72,w*.13,.95,palette.dark,1);f(dx,h*.72,w*.13-.15,.72,palette.glass,2);f(dx,h*.72,.06,.72,palette.rail,3);}}
   // Loading doors and coloured fascia show the separate use of each hall.
   const fascia=form==='fleet'?0x547f9b:form==='logistics'?0x82939a:form==='workshop'?0xa98451:0x668a91;
   for(const side of [-1,1])f(side*w*.26,Math.max(1.0,h-.91),w*.35,.34,fascia,2);
   // Distinct structural trim, not an identical colored cube.
   for(const dx of [-w*.43,w*.43]){f(dx,h*.48,.22,h-.92,palette.rail,1);f(dx,.62,.32,.75,palette.concrete,2);}
  }
  // Back facade: dark utility access doors and a different window cadence.
  p(-w*.29,1.16,-front*(d/2-.035),1.15,2.22,.036,palette.dark);
  for(const dx of [-w*.25,w*.25])p(dx,h*.68,-front*(d/2-.035),w*.22,.85,.036,palette.glass);
  for(const v of serviceParts)p(v.x,v.y,v.z,v.w,v.h,v.d,v.c);
 });
 g.name='Fassade · '+form;g.userData.roofStyle=style?.kind??'pitched-eave';g.userData.rearServices=rearServices;g.traverse(o=>{if(o instanceof T.Mesh){o.userData.architectureSurface=true;o.userData.parkRearBand=rearServices;o.userData.parkRearCuts=rearCuts;if(o.position.z>0)o.userData.parkFrontCuts=frontCuts;
 if(frontCuts&&o.position.z>d/2-.12&&o.scale.z<.12)o.userData.parkFrontMount=true;
 if(frontCuts&&o.position.y>h-.48&&(o.scale.x>1||o.scale.z>1)){
  o.userData.parkRoofFeature=true;
  if(o.scale.x>=8||o.scale.z>=8)o.userData.parkRoofCuts={x:frontCuts,z:Array.from({length:5},(_,i)=>z+(i-2)*d/6)};
 }}});return g;
}
// Machined steel drum with recessed end collars and a brushed centre.
// The profile never exceeds the original radius or bearing-to-bearing
// length. It is one indexed geometry and one material/draw batch, not
// extra meshes for every ring.
function rollerProfile(){
 const position:number[]=[],normals:number[]=[],colors:number[]=[],indices:number[]=[];
 const steel=new T.Color(0xa8bdc0),end=new T.Color(0x485f66),collar=new T.Color(0x758b91);
 const levels=[[-.5,.45],[-.36,.5],[.36,.5],[.5,.45]];
 const point=(j:number,k:number)=>new T.Vector3(Math.cos(j*Math.PI/6)*levels[k][1],levels[k][0],Math.sin(j*Math.PI/6)*levels[k][1]);
 function face(points:T.Vector3[],c:T.Color,normal?:T.Vector3){
  const n=normal??points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize(),i=position.length/3;
  for(const p of points){position.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(c.r,c.g,c.b);}
  indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 // Use independent, long rectangular facets, rather than sorting the
 // two skinny triangles separately in the Canvas fallback. No seams
 // appear when adjacent metal rollers are seen from an oblique angle.
 for(let j=0;j<12;j++){
  for(let k=0;k<3;k++)face([point(j,k),point(j,k+1),point(j+1,k+1),point(j+1,k)],k===1?steel:collar);
  const bottom=new T.Vector3(0,-.5,0),top=new T.Vector3(0,.5,0);
  face([bottom,point(j,0),point(j+1,0),bottom.clone()],end,new T.Vector3(0,-1,0));
  face([top,point(j+1,3),point(j,3),top.clone()],end,new T.Vector3(0,1,0));
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeBoundingSphere();return g;
}
const rollerGeo=/* @__PURE__ */ rollerProfile();
const rollerMat=/* @__PURE__ */ new T.MeshLambertMaterial({vertexColors:true});
const rollerFallback=/* @__PURE__ */ new T.MeshLambertMaterial({color:0x9ba9aa});
// Same contact and animation datum, now with explicit faceted profiles
// in the near Canvas renderer as well as the WebGL instance batch.
export function rollers(parent:T.Object3D,x:number,y:number,z:number,w:number,d:number,n:number,r:number,webgl:boolean,guardAligned=false,depthSections=4){
 const length=d-.24,spacing=w/n,q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
 const rotation=new T.Quaternion(),axis=new T.Vector3(0,1,0),matrix=new T.Matrix4(),scale=new T.Vector3(r*2,length,r*2),position=new T.Vector3();
 let inst:T.InstancedMesh|undefined;const meshes:T.Mesh[]=[];
 if(webgl){inst=new T.InstancedMesh(rollerGeo,rollerMat,n);inst.name='Stahlrollen · Förderband';for(let i=0;i<n;i++)inst.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x+(i-(n-1)/2)*spacing,y,z),q,scale));inst.computeBoundingSphere();parent.add(inst);}
 else for(let i=0;i<n;i++){const m=new T.Mesh(rollerGeo,rollerMat);m.name='Stahlrolle · Förderband';m.userData.fallbackMaterial=rollerFallback;m.userData.stableFaces=true;m.userData.scaledRollerNormals=true;if(guardAligned){m.userData.architectureSurface=true;m.userData.conveyorRollerCuts=Array.from({length:depthSections-1},(_,i)=>z+(i-(depthSections-2)/2)*d/depthSections);}m.position.set(x+(i-(n-1)/2)*spacing,y,z);m.quaternion.copy(q);m.scale.copy(scale);parent.add(m);meshes.push(m);}
 return (angle:number)=>{
  rotation.setFromAxisAngle(axis,angle).premultiply(q);
  if(inst){for(let i=0;i<n;i++)inst.setMatrixAt(i,matrix.compose(position.set(x+(i-(n-1)/2)*spacing,y,z),rotation,scale));inst.instanceMatrix.needsUpdate=true;}
  else for(const m of meshes)m.quaternion.copy(rotation);
 };
}
// Distinct service-panel shapes echo the individual processes, not
// just a recolour of one press. These are fixed low panels on the chassis:
// no part extends into moving material/head travel above the conveyor.
const serviceColors:Record<string,number>={glass:0x73b4be,electronics:0x6d9e9d,rubble:0xe2b25c,tires:0x829495,hazardous:0xf2ca65,bio:0x8db96f,wood:0xc59b64,plastic:0x70ab9f,sorting:0x6eacb3};
function machineServiceFace(p:DetailPart,side:number,d:number,kind:string,stage:number){
 const depth=.03,z=side*(d/2-depth/2),accent=serviceColors[kind]??[0x80aab5,0xceb06f,0x82a29a,0xb496bc][stage%4];
 const mark=(x:number,y:number,w:number,h:number,c:number)=>p(x,y,z,w,h,depth,c);
 // Each process has a recognizable pattern and physical inserts in its
 // low centre maintenance opening: inspection windows, filters or guards.
 if(kind==='glass'){
  for(const x of [-.59,0,.59])mark(x,.53,.40,.35,accent);
  // Small separated horizontal bottom guard below all three windows.
  mark(0,.28,1.60,.075,palette.steel);
 }else if(kind==='electronics'||kind==='sorting'){
  for(let k=0;k<5;k++){const x=(k-2)*.32;mark(x,.63,.23,.105,accent);mark(x,.36,.19,.15,k===stage%5?palette.amber:0x637d89);}
  mark(0,.49,1.69,.07,palette.steel);
 }else if(kind==='rubble'||kind==='hazardous'){
  for(let k=0;k<5;k++){const x=(k-2)*.30;mark(x,.61,.19,.23,k%2?palette.steel:accent);mark(x+.10,.31,.19,.17,k%2?accent:palette.steel);}
 }else if(kind==='bio'||kind==='plastic'){
  // Three prominent removable filter cartridges with clamps.
  for(const x of [-.59,0,.59]){mark(x,.49,.35,.44,accent);mark(x,.76,.43,.055,palette.steel);}
 }else if(kind==='wood'||kind==='tires'){
  for(let k=0;k<6;k++)mark((k-2.5)*.27,.51,.14,.46,k%2?palette.steel:accent);
  mark(0,.24,1.55,.055,palette.amber);
 }else{
  // The four original production recipes receive individual stage strips.
  mark(-.42,.58,.70,.20,accent);mark(-.42,.33,.64,.14,palette.steel);
  for(let k=0;k<3;k++)mark(.52,.31+k*.17,.40,.095,k<=stage%3?accent:palette.steel);
 }
}
export function machineTrim(parent:T.Object3D,box:Box,m:{x:number;z:number;w:number;d:number;h?:number},kind:string,stage:number,webgl:boolean){
 // Structural service panels occupy only the existing chassis and guards.
 const color=({glass:0x448bad,electronics:0x718a9e,rubble:0xc28b45,tires:0x5b777b,hazardous:0xc39b40,bio:0x678b5c,wood:0xba884b,plastic:0x428a78,sorting:0x438f8d,production:0x3b7f98} as Record<string,number>)[kind]??0x597b87;
 const group=details(parent,box,'Anlagendetails · '+kind+' '+stage,m.x,m.z,webgl,p=>{
  const w=m.w,d=m.d;
  for(const side of [-1,1]){
   const z=side*(d/2-.065);
   // Split the wide apron into two removable covers and a dark middle
   // service recess. Panels never overrun the chassis.
   // The plastic station's full-width end blocks stop at x=±3.38.
   // Recess the cabinet's outer side 4 cm there, rather than duplicate
   // that end-block plane and get depth-buffer fighting.
   const serviceWidth=2.06,cover=(w-(kind==='plastic'?.32:.24)-serviceWidth)/2;
   for(const dx of [-1,1])p(dx*(serviceWidth/2+cover/2),.49,z,cover,.73,.105,color);
   p(0,.49,z,serviceWidth,.73,.105,palette.dark);
   machineServiceFace(p,side,d,kind,stage);
   // Broad outer cabinets with a real raised frame, angled-looking
   // contrast stripe, six louvers, dark inset handles and corner fasteners.
   // Keep inserts in the outer side strip and below the moving tool/roller.
   const face=side*(d/2-.010),frame=side*(d/2-.026);
   for(const dx of [-w*.37,w*.37]){
    p(dx,.51,frame,.76,.58,.035,palette.rail);
    p(dx,.51,face,.62,.44,.015,palette.dark);
    for(let k=0;k<5;k++)p(dx,.35+k*.077,side*(d/2-.004),.48,.029,.008,palette.steel);
    // Plastic end blocks start at y=.70 and occupy the plane z=±d/2.
    // Place their upper fastening below that block, not coplanar with it.
    for(const off of [-.30,.30])for(const y of [.26,kind==='plastic'?.665:.76])p(dx+off,y,side*(d/2-.004),.043,.043,.008,palette.light);
   }
   for(const dx of [-w*.225,w*.225]){
    p(dx,.50,frame,.77,.50,.035,palette.rail);
    p(dx,.50,face,.63,.37,.015,color);
    p(dx,.54,side*(d/2-.004),.27,.09,.008,palette.steel);
    p(dx,.42,side*(d/2-.004),.12,.055,.008,palette.dark);
   }
   // Robust base sill and yellow end-cap guards make the chassis weight
   // and service edges readable even from the opposite loading lane.
   p(0,.075,frame,w-.36,.13,.035,palette.dark);
   p(0,.89,frame,w-.38,.07,.035,palette.steel);
   for(const dx of [-w*.46,w*.46]){
    p(dx,.52,frame,.26,.57,.035,palette.amber);
    for(let j=0;j<3;j++)p(dx,.32+j*.18,face,.26,.072,.015,palette.dark);
   }
   // High contrast equipment-specific gantry pillar faces. These follow
   // the EXISTING pillar locations and project outward only into the
   // 0.03m side allowance; no bars across the central cargo path.
   if(kind!=='production'){
    const sz=side*(d/2-.012),pillar=kind==='sorting'?.96:kind==='plastic'?.92:1.35;
    if(kind==='plastic'){
     for(const dx of [-pillar,pillar]){
      p(dx,2.29,sz,.43,.92,.024,palette.dark);
      for(let k=0;k<5;k++)p(dx,2.03+.13*k,side*(d/2-.002),.31,.062,.004,k%2?palette.steel:0x6a8b89);
     }
     // Plastic moulding chamber's fixed lower protective badge.
     p(0,1.64,sz,1.08,.18,.024,stage?palette.amber:0x70ab9f);
    }else{
     for(const dx of [-pillar,pillar]){
      const pw=kind==='sorting'?.19:.205;
      p(dx,2.14,sz,pw,1.20,.024,color);
      p(dx,2.57,side*(d/2-.002),pw,.30,.004,palette.steel);
      p(dx,1.65,side*(d/2-.002),pw,.22,.004,palette.amber);
      for(const y of [1.61,1.73])p(dx,y,side*(d/2-.002),pw,.043,.004,palette.dark);
      p(dx,2.23,side*(d/2-.002),pw,.15,.004,serviceColors[kind]??palette.light);
     }
    }
   }else if(side===-1){
    // The four workshop tools have a taller rear frame. Colour panel
    // and crown trim on the rear posts and cap, clear of their moving rod.
    for(const dx of [-.88,.88]){
     p(dx,2.63,-.64,.105,2.72,.026,stage===0?0xe97837:stage===1?0xd5a03e:stage===2?0x448eda:0x39b698);
     p(dx,1.42,-.618,.09,.30,.018,palette.amber);
    }
    p(0,4.16,.329,1.95,.16,.018,palette.steel);
    for(const dx of [-.84,.84])p(dx,4.16,.34,.22,.095,.006,palette.dark);
   }
  }
  // Individual equipment identity with narrow functional looking service
  // housings outboard of the central moving tool, not across its travel.
  if(kind==='rubble'||kind==='glass'){
   for(const dx of [-1.32,1.32]){p(dx,2.19,-d*.29,.18,1.17,.43,palette.dark);p(dx,2.82,-d*.30,.34,.18,.48,palette.steel);}
  }else if(kind==='electronics'||kind==='sorting'){
   p(-1.35,2.60,-d*.37,.22,.55,.30,palette.dark);p(-1.35,2.80,-d*.37,.16,.18,.18,palette.amber);
  }else if(kind==='hazardous'||kind==='bio'){
   p(1.39,2.2,-d*.38,.27,1.23,.24,color);p(1.39,2.89,-d*.38,.40,.17,.39,palette.steel);
  }else if(kind==='wood'||kind==='tires'||kind==='plastic'){
   p(1.35,2.08,-d*.34,.25,1.33,.25,palette.dark);for(let j=0;j<3;j++)p(1.35,1.68+j*.31,-d*.34,.34,.10,.34,palette.steel);
  }
 });
 // The long painted strips share the same actual rear portal supports.
 // Slice only their Canvas faces so the tall strip cannot cover a low roller.
 if(!webgl&&kind==='production')group.traverse(o=>{if(o instanceof T.Mesh&&o.position.y>2&&o.scale.y>2&&o.position.z<0)o.userData.conveyorUprightCuts=[1.35,1.55,1.8,2.2,2.7,3.2];});
 if(!webgl&&kind==='plastic')group.traverse(o=>{if(o instanceof T.Mesh&&o.position.y<.2&&o.scale.x>m.w*.8){o.userData.conveyorRailCuts=Array.from({length:19},(_,i)=>m.x+(i-9)*5.5/20);o.userData.conveyorGuard={z:m.z,side:Math.sign(o.position.z)};}});
 return group;
}
const sampleRock=/* @__PURE__ */ new T.DodecahedronGeometry(.5,0);
const sampleTire=/* @__PURE__ */ new T.TorusGeometry(.22,.065,7,14);
const sampleDrum=/* @__PURE__ */ new T.CylinderGeometry(.5,.5,1,12);
const sampleMaterials=new Map<number,T.MeshLambertMaterial>();
function sampleShape(parent:T.Object3D,g:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,d:number,c:number){let m=sampleMaterials.get(c);if(!m){m=new T.MeshLambertMaterial({color:c});sampleMaterials.set(c,m);}const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;}
// A recognisable visual parcel, not six interchangeable coloured cubes.
// All samples remain inside ~1.55×1.14×.8 m, so existing racks, conveyor
// positions, inventory counts and processing animations remain unchanged.
export function materialSample(root:T.Object3D,box:Box,material:string,product:boolean,color:number,scale=1){
 const g=new T.Group();g.name=material+' · '+(product?'Recyclingprodukt':'Rohmaterial');g.scale.setScalar(scale);root.add(g);
 const b=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>box(g,x,y,z,w,h,d,c);
 if(material==='glass'){
  if(product){for(let i=0;i<4;i++){b(0,.085+i*.095,0,1.30,.076,.93,i%2?0x86b8bd:0xa9d2d1);b(0,.12+i*.095,.47,1.30,.019,.017,0x5b929b);}b(-.43,.25,0,.047,.47,.96,palette.rail);b(.43,.25,0,.047,.47,.96,palette.rail);}
  else for(let i=0;i<10;i++){const m=sampleShape(g,sampleRock,(i%4-1.5)*.33,.18+(i%3)*.10,(Math.floor(i/4)-1)*.31,.36,.33,.35,[0x719a72,0x7eb4b6,0xb2cfb9,0x718d9b][i%4]);m.rotation.set(i*.18,i*.73,i*.21);}
 }else if(material==='electronics'){
  for(let i=0;i<2;i++){const x=(i-.5)*.68;b(x,.12,0,.60,.10,.87,0x47755b);for(const dz of [-.24,.19]){b(x,.20,dz,.32,.08,.24,palette.dark);for(const side of [-1,1])b(x+side*.20,.17,dz,.10,.05,.25,0xc1b382);}for(let j=0;j<3;j++)b(x,.185,-.31+j*.31,.48,.035,.045,0xb5a663);}
  if(!product){b(0,.26,.09,.27,.27,.30,0x5d6b73);b(0,.41,.09,.21,.025,.22,0x8c999c);}else b(0,.045,0,1.44,.08,1.0,0x687c70);
 }else if(material==='rubble'){
  if(product){for(let i=0;i<3;i++){const x=(i-1)*.43;const sack=sampleShape(g,sampleRock,x,.31,0,.49,.61,.72,0xc2b196);sack.rotation.y=i*.2;b(x,.44,.34,.31,.16,.027,0x695e4e);}}
  else for(let i=0;i<9;i++){const m=sampleShape(g,sampleRock,(i%3-1)*.43,.20+(i%3)*.045,(Math.floor(i/3)-1)*.33,.44,.39,.42,i%4===0?0xae8668:0x8a887d);m.rotation.set(i*.25,i*.37,i*.14);}
 }else if(material==='tires'){
  if(product){for(let k=0;k<4;k++){b(0,.06+k*.10,0,1.35,.085,.86,0x394b47);for(let j=-3;j<=3;j++)b(j*.17,.111+k*.10,0,.052,.015,.76,0x53645c);}}
  else for(let i=0;i<6;i++){const t=sampleShape(g,sampleTire,(i%2-.5)*.67,.08+Math.floor(i/2)*.15,0,1.18,1.18,1.18,0x303936);t.rotation.x=Math.PI/2;}
 }else if(material==='hazardous'){
  for(const x of [-.34,.34]){sampleShape(g,sampleDrum,x,.32,0,.55,.62,.55,0xc49b42);sampleShape(g,sampleDrum,x,.65,0,.58,.075,.58,0x495d60);sampleShape(g,sampleDrum,x,.16,0,.57,.065,.57,0x5e6764);b(x,.42,.285,.25,.20,.015,0xe6d384);}
 }else if(material==='bio'){
  if(product){for(let i=0;i<3;i++){let x=(i-1)*.43;let m=sampleShape(g,sampleRock,x,.30,0,.48,.60,.69,0x8b7756);m.rotation.y=i*.2;b(x,.35,.33,.27,.15,.016,0x658054);}}
  else for(let i=0;i<9;i++){const m=sampleShape(g,sampleRock,(i%3-1)*.43,.19+(i%3)*.055,(Math.floor(i/3)-1)*.31,.44,.42,.39,i%3===0?0x987653:0x6b8658);m.rotation.y=i*.41;}
 }else b(0,.28,0,1.2,.54,.86,color);
 // Rest on the authored floor plane even when an irregular shard is rotated.
 const origin=g.getWorldPosition(new T.Vector3()),bounds=new T.Box3().setFromObject(g);
 const halfX=Math.max(Math.abs(bounds.min.x-origin.x),Math.abs(bounds.max.x-origin.x)),halfZ=Math.max(Math.abs(bounds.min.z-origin.z),Math.abs(bounds.max.z-origin.z));
 const fit=Math.min(1,.82*scale/Math.max(.001,halfX),.60*scale/Math.max(.001,halfZ),.80*scale/Math.max(.001,bounds.max.y-bounds.min.y));
 g.scale.multiplyScalar(fit);g.position.y+=Math.max(0,(origin.y-bounds.min.y)*fit);
 return g;
}

// Pitched residential/farm roof: actual triangular prism, not the flat
// warehouse box. Its highest point and footprint are within the old hull.
// The Canvas fallback receives the same indexed coloured faces.
export function pitchedRoof(root:T.Object3D,b:{x:number;z:number;w:number;h:number;d:number},eave:number,color:number){
 const {x,z,w,h,d}=b,halfX=w/2-.035,halfZ=d/2-.035,low=eave-.03,high=h;
 const points=[[-halfX,low,-halfZ],[halfX,low,-halfZ],[0,high,-halfZ],[-halfX,low,halfZ],[halfX,low,halfZ],[0,high,halfZ]];
 const faces=[[0,2,1],[3,4,5],[0,3,5,2],[1,2,5,4],[0,1,4,3]];
 const colors=[0x92755c,0x92755c,color,color,0x66584c],position:number[]=[],indices:number[]=[],paint:number[]=[];
 for(let j=0;j<faces.length;j++){const face=faces[j],base=position.length/3,c=new T.Color(colors[j]);for(const idx of face){position.push(...points[idx]);paint.push(c.r,c.g,c.b);}indices.push(base,base+1,base+2);if(face.length===4)indices.push(base,base+2,base+3);}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));geometry.setAttribute('color',new T.Float32BufferAttribute(paint,3));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 const roof=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true}));roof.name='Gebäude · Satteldach';roof.position.set(x,0,z);roof.userData.fallbackMaterial=new T.MeshLambertMaterial({color});roof.userData.lowPolySilhouette=true;root.add(roof);return roof;
}
// Split a continuous painted line at real junctions; never paint across
// a drive entrance or add a collision object on the travel surface.
export function splitMarking(from:number,to:number,gaps:readonly (readonly [number,number])[]){
 let segments:[number,number][]=[[from,to]];
 for(const [a,b] of gaps){segments=segments.flatMap(([l,r])=>b<=l||a>=r?[[l,r]]:([[l,Math.max(l,a)],[Math.min(r,b),r]] as [number,number][]).filter(([x,y])=>y-x>.25));}
 return segments.filter(([x,y])=>y-x>.25);
}
