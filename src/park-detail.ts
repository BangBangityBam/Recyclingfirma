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
 group.userData.staticDetailDistance=180;return group;
}
export type BuildingForm='office'|'research'|'fleet'|'logistics'|'production'|'residential'|'market'|'farm'|'workshop';
export function industrialFacade(root:T.Object3D,box:Box,b:{x:number;z:number;w:number;h:number;d:number},form:BuildingForm,color:number,webgl:boolean,front=1){
 const {x,z,w,h,d}=b,office=form==='office'||form==='research'||form==='residential',retail=form==='market',farm=form==='farm';
 // Walls are inset 6 cm and trim occupies the original physical volume.
 const body=box(root,x,h/2-.12,z,w-.48,h-.24,d-.84,color);body.name='Gebäude · '+form;
 const roof=box(root,x,h-.12,z,w,.24,d,form==='residential'||farm?0x775b49:0x354d5b);roof.name='Dach · '+form;
 const g=details(root,box,'Fassade · '+form,x,z,webgl,p=>{
  const f=(dx:number,y:number,w:number,h:number,c:number,layer=0)=>p(dx,y,front*(d/2-.052+layer*.013),w,h,.012,c);
  const s=(side:number,dz:number,y:number,w:number,h:number,c:number,layer=0)=>p(side*(b.w/2-.052+layer*.013),y,dz,.012,h,w,c);
  // Genuine depth: load-bearing frontage piers, a concrete plinth and
  // protective eaves frame recessed windows, all inside the old hull.
  // The wall is recessed 42 cm, not painted coplanar with the windows.
  for(const side of [-1,1]){
   p(0,.35,side*(d/2-.22),w-.10,.70,.44,palette.concrete);
   p(0,h-.40,side*(d/2-.20),w,.26,.40,palette.dark);
   for(const dx of [-w*.46,-w*.25,w*.25,w*.46])p(dx,h*.49,side*(d/2-.23),.38,h-.92,.46,palette.rail);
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
  // Small roof service fixtures, all below the original roof tolerance.
  for(const dx of [-w*.29,w*.29]){p(dx,h+.04,0,Math.min(4.2,w*.23),.08,Math.min(3.6,d*.24),palette.steel);p(dx,h+.13,0,Math.min(3.8,w*.20),.12,Math.min(3.1,d*.20),palette.dark);}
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
  }else{
   const count=w>20?3:1,cell=w/(count+1),doorWidth=Math.min(6.1,cell*.69),doorHeight=Math.min(3.85,h*.66);
   for(let k=0;k<count;k++){
    const dx=(k-(count-1)/2)*cell;
    f(dx,doorHeight/2+.08,doorWidth+.32,doorHeight+.16,palette.dark,1);
    f(dx,doorHeight/2,doorWidth,doorHeight,0x82969e,2);
    for(let j=.20;j<doorHeight-.05;j+=.40)f(dx,j,doorWidth-.1,.065,palette.rail,3);
    p(dx,doorHeight+.28,front*(d/2-.17),doorWidth+.42,.30,.34,palette.steel);
    f(dx,doorHeight+.22,doorWidth+.42,.29,palette.steel,3);
    for(const side of [-1,1]){f(dx+side*(doorWidth/2+.13),.8,.12,1.35,palette.amber,3);f(dx+side*(doorWidth/2+.19),doorHeight+.44,.24,.17,palette.light,3);}
   }
   if(h>5.0){for(let k=-2;k<=2;k++){const dx=k*w*.16;f(dx,h*.72,w*.13,.95,palette.dark,1);f(dx,h*.72,w*.13-.15,.72,palette.glass,2);f(dx,h*.72,.06,.72,palette.rail,3);}}
   // Distinct structural trim, not an identical colored cube.
   for(const dx of [-w*.43,w*.43]){f(dx,h*.48,.22,h-.92,palette.rail,1);f(dx,.62,.32,.75,palette.concrete,2);}
  }
  // Back facade: dark utility access doors and a different window cadence.
  p(-w*.29,1.16,-front*(d/2-.035),1.15,2.22,.036,palette.dark);
  for(const dx of [-w*.25,w*.25])p(dx,h*.68,-front*(d/2-.035),w*.22,.85,.036,palette.glass);
 });
 g.name='Fassade · '+form;return g;
}
const rollerGeo=/* @__PURE__ */ new T.CylinderGeometry(.5,.5,1,12);
const rollerMat=/* @__PURE__ */ new T.MeshLambertMaterial({color:0x9ba9aa});
// Replace the stock rectangular slats with actual cylindrical rollers in the
// same envelope and on the same contact/animation datum.
export function rollers(parent:T.Object3D,x:number,y:number,z:number,w:number,d:number,n:number,r:number,webgl:boolean){
 const length=d-.24,spacing=w/n,q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
 if(webgl){const inst=new T.InstancedMesh(rollerGeo,rollerMat,n);inst.name='Stahlrollen · Förderband';for(let i=0;i<n;i++)inst.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x+(i-(n-1)/2)*spacing,y,z),q,new T.Vector3(r*2,length,r*2)));inst.computeBoundingSphere();parent.add(inst);}
 else for(let i=0;i<n;i++){const m=new T.Mesh(rollerGeo,rollerMat);m.position.set(x+(i-(n-1)/2)*spacing,y,z);m.quaternion.copy(q);m.scale.set(r*2,length,r*2);parent.add(m);}
}
export function machineTrim(parent:T.Object3D,box:Box,m:{x:number;z:number;w:number;d:number;h?:number},kind:string,stage:number,webgl:boolean){
 // Structural service panels occupy only the existing chassis and guards.
 const color=({glass:0x448bad,electronics:0x718a9e,rubble:0xc28b45,tires:0x5b777b,hazardous:0xc39b40,bio:0x678b5c,wood:0xba884b,plastic:0x428a78,sorting:0x438f8d,production:0x3b7f98} as Record<string,number>)[kind]??0x597b87;
 return details(parent,box,'Anlagendetails · '+kind+' '+stage,m.x,m.z,webgl,p=>{
  const w=m.w,d=m.d;
  for(const side of [-1,1]){
   const z=side*(d/2-.065);
   p(0,.49,z,w-.24,.73,.115,color);
   for(const dx of [-w*.38,w*.38]){p(dx,.46,z+side*.018,.62,.46,.08,palette.dark);for(let k=0;k<4;k++)p(dx,.32+k*.09,z+side*.052,.45,.035,.018,palette.steel);}
   for(const dx of [-w*.22,w*.22]){p(dx,.49,z+side*.035,.42,.42,.052,palette.rail);p(dx,.49,z+side*.064,.11,.20,.018,palette.light);}
   // Non-overlapping bolted guard end caps. The centre feed remains open.
   for(const dx of [-w*.46,w*.46])p(dx,1.14,z,.20,.25,.11,palette.amber);
  }
  // Individual equipment identity with narrow functional looking service
  // housings outboard of the central moving tool, not across its travel.
  if(kind==='rubble'||kind==='glass'){
   for(const dx of [-1.32,1.32]){p(dx,2.19,-d*.29,.18,1.17,.43,palette.dark);p(dx,2.82,-d*.30,.34,.18,.48,palette.steel);}
  }else if(kind==='electronics'||kind==='sorting'){
   p(-1.35,2.60,-d*.37,.22,.55,.30,palette.dark);p(-1.35,2.80,-d*.37,.16,.18,.18,palette.amber);
  }else if(kind==='hazardous'||kind==='bio'){
   p(1.25,2.2,-d*.38,.27,1.23,.24,color);p(1.25,2.89,-d*.38,.40,.17,.39,palette.steel);
  }else if(kind==='wood'||kind==='tires'||kind==='plastic'){
   p(1.35,2.08,-d*.34,.25,1.33,.25,palette.dark);for(let j=0;j<3;j++)p(1.35,1.68+j*.31,-d*.34,.34,.10,.34,palette.steel);
  }
 });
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
