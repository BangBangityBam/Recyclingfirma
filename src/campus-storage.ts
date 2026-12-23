import * as T from 'three';
import {sectors,type Sector} from './campus';
import {factoryModel,type FactoryModel} from './factory-art';
import {fixedNameplate} from './station-nameplate';

export type StorageKind='container'|'pallets'|'bins'|'rack'|'pipes'|'utility'|'tank'|'coils';
export type StorageZone={sector:Sector;id:string;x:number;z:number;w:number;d:number;kind:StorageKind;title:string};
export type StorageFootprint={sector:Sector;id:string;x:number;z:number;w:number;d:number;height:number};
const kinds:Record<string,StorageKind[]>={
 A:['bins','pallets','container','pallets','rack','container','bins','pallets','container','rack','pallets','bins'],
 B:['rack','container','pallets','coils','container','rack','container','pallets','coils','rack','pallets','container'],
 C:['pipes','utility','tank','coils','pipes','tank','utility','coils','utility','pipes','coils','tank']
};
const titles:Record<StorageKind,string>={container:'CONTAINER',pallets:'PALETTEN',bins:'WERTSTOFFE',rack:'MATERIALLAGER',pipes:'ROHRLAGER',utility:'WARTUNG',tank:'VERSORGUNG',coils:'STAHLCOILS'};
// Twelve planned service strips per district: eight beside the sides of
// existing workshops, four along unused perimeter shoulders. The painted
// road grid (.09/.5/.91) and all dock/terminal aprons stay clear.
export const storageZones:StorageZone[]=sectors.flatMap(sector=>{
 const lot=sector.lot,innerW=Math.min(4.05,lot.w*.0355),edgeW=Math.min(3.2,lot.w*.032);
 const points=[
  [.17,.32,innerW,9.0],[.17,.68,innerW,9.0],[.83,.32,innerW,9.0],[.83,.68,innerW,9.0],
  [edgeW/2/lot.w+.009,.24,edgeW,9.7],[edgeW/2/lot.w+.009,.76,edgeW,9.7],
  [1-edgeW/2/lot.w-.009,.24,edgeW,9.7],[1-edgeW/2/lot.w-.009,.76,edgeW,9.7],
  [.43,.32,innerW,9.0],[.43,.68,innerW,9.0],[.57,.32,innerW,9.0],[.57,.68,innerW,9.0]
 ] as const;
 return points.map(([u,v,w,d],idx)=>({sector,id:sector.code+'-S'+(idx+1),x:lot.x+u*lot.w,z:lot.z+v*lot.d,w,d,kind:kinds[sector.code][idx],title:titles[kinds[sector.code][idx]]}));
});
export const storageFootprints:StorageFootprint[]=[];
const cube=new T.BoxGeometry(1,1,1);
const cylinder=new T.CylinderGeometry(.5,.5,1,14);
const steel=0x365063,frame=0x536a76,dark=0x293f49,cream=0xffc65c,wood=0xa67e53;
const boxMaterials=new Map<number,T.MeshLambertMaterial>();
function colorMaterial(color:number){
 let m=boxMaterials.get(color);if(!m){m=new T.MeshLambertMaterial({color});boxMaterials.set(color,m);}return m;
}
const tinted=new WeakMap<T.BufferGeometry,Map<number,T.BufferGeometry>>();
const roundMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
function form(parent:T.Object3D,g:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,d:number,color:number){
 let m:T.Mesh;
 if(g===cube)m=new T.Mesh(g,colorMaterial(color));
 else{
  // Round silhouettes use real colored triangles also in the Canvas
  // fallback; distant parts can still fall back to their bounding volume.
  if(!tinted.has(g))tinted.set(g,new Map());
  const colors=tinted.get(g)!;
  if(!colors.has(color)){
   const geo=g.clone(),c=new T.Color(color),values=new Float32Array(geo.attributes.position.count*3);
   for(let i=0;i<values.length;i+=3)c.toArray(values,i);
   geo.setAttribute('color',new T.BufferAttribute(values,3));colors.set(color,geo);
  }
  m=new T.Mesh(colors.get(color)!,roundMaterial);m.userData.fallbackMaterial=colorMaterial(color);
 }
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
}
function box(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number){return form(parent,cube,x,y,z,w,h,d,color);}
function tube(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number){return form(parent,cylinder,x,y,z,w,h,d,color);}
function model(parent:T.Object3D,name:FactoryModel,x:number,y:number,z:number,w:number,h:number,d:number,yaw=0){
 const mesh=factoryModel(parent,name,x,y,z,w,h,d,yaw);
 // Model coordinates are normalized independently; ground each actual
 // mesh by its local transformed minimum so imported rims do not float.
 mesh.updateMatrix();if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
 const b=mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrix);
 mesh.position.y+=y-b.min.y;return mesh;
}
function floor(parent:T.Object3D,w:number,d:number,paint:number){
 const pad=box(parent,0,.013,0,w,.022,d,0x697a80);pad.name='Markierte Lagerfläche';
 for(const x of [-1,1])box(parent,x*(w/2-.038),.026,0,.076,.008,d,paint);
 for(const z of [-1,1])box(parent,0,.027,z*(d/2-.045),w-.16,.010,.09,cream);
 // Short diagonal hazard stripes clearly distinguish a storage bay from a roadway.
 for(const z of [-1,1])for(let x=-w/2+.21;x<w/2-.18;x+=.35)
  box(parent,x,.028,z*(d/2-.19),.11,.009,.29,0x324653).rotation.y=.46;
}
function pallet(parent:T.Object3D,x:number,z:number,w:number,d:number,y=0){
 for(const dz of [-1,0,1])box(parent,x,y+.055,z+dz*(d*.35),w,.11,.13,wood);
 for(const dx of [-1,0,1])box(parent,x+dx*(w*.37),y+.14,z,.16,.06,d,0xb18b5e);
 for(let i=0;i<6;i++)box(parent,x,y+.20,z-d/2+(i+.5)*d/6,w,.06,d/6-.038,0xc39e70);
 return y+.23;
}
function container(parent:T.Object3D,w:number,d:number,color:number){
 // Corrugated steel container with corner standards and two locked doors.
 const h=2.40;
 box(parent,0,.12,0,w,.24,d,steel);box(parent,0,.24+(h-.32)/2,0,w-.10,h-.32,d-.10,color);
 for(const x of [-1,1])for(const z of [-1,1])box(parent,x*(w/2-.045),h/2,z*(d/2-.045),.09,h,.09,steel);
 for(const x of [-1,1])for(const y of [.19,h-.07])box(parent,x*(w/2-.045),y,0,.09,.14,d,frame);
 for(const z of [-1,1])for(const y of [.19,h-.07])box(parent,0,y,z*(d/2-.045),w,.14,.09,frame);
 for(const x of [-1,1])for(let z=-d/2+.26;z<d/2-.17;z+=.28)box(parent,x*(w/2-.035),h/2,z,.07,h-.48,.063,color);
 for(const z of [-1,1])for(const x of [-1,1]){
  box(parent,x*w*.245,h/2,z*(d/2-.035),w*.45,h-.44,.07,color);
  for(const a of [-1,1])box(parent,x*w*.245+a*w*.185,h/2,z*d/2,.045,h-.58,.044,frame);
  box(parent,x*w*.245,h*.39,z*d/2,.31,.06,.052,dark);
 }
}
function cargoPallets(parent:T.Object3D,w:number,d:number,variation:number){
 for(const z of [-d*.26,d*.26]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);unit.position.z=z;
  const pw=w*.83,pd=d*.43,y=pallet(unit,0,0,pw,pd);
  model(unit,'box-wide',0,y,0,pw*.92,.83,pd*.86,0);
  if(variation===0||z<0)model(unit,'box-small',-.14,y+.83,0,pw*.52,.55,pd*.53,0);
  // Straps visible over both the boxed cargo and the wood loading pallet.
  for(const x of [-.28,.28])box(unit,x,y+.45,-pd*.43,.045,.90,.028,0x445968);
 }
}
function bins(parent:T.Object3D,w:number,d:number,color:number){
 // Two open skip containers, distinct rim and sloped support.
 for(const z of [-d*.25,d*.25]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);
  const bw=w*.86,bd=d*.40,y=.18;
  box(unit,0,y,z,bw,.28,bd,steel);
  for(const x of [-1,1])box(unit,x*(bw/2-.065),.70,z,.13,.95,bd,color);
  for(const f of [-1,1])box(unit,0,.70,z+f*(bd/2-.065),bw,.95,.13,color);
  for(const x of [-1,1])box(unit,x*(bw/2-.06),1.21,z,.15,.11,bd+.03,frame);
  for(const f of [-1,1])box(unit,0,1.21,z+f*(bd/2-.06),bw,.11,.15,frame);
  model(unit,'cog-a',-.20,.34,z-.25,bw*.45,.42,bd*.35,.45);
  model(unit,'machine-connection-hole',.16,.32,z+.20,bw*.48,.65,bd*.36,0);
  model(unit,'pipe-large-bend',0,.61,z-.08,bw*.31,.45,bd*.27,1.57);
 }
}
function rack(parent:T.Object3D,w:number,d:number,variation:number){
 const h=2.6;
 for(const x of [-1,1])for(const z of [-1,1]){
  box(parent,x*(w/2-.12),h/2,z*(d/2-.14),.15,h,.15,frame);
  box(parent,x*(w/2-.12),.06,z*(d/2-.14),.25,.12,.25,steel);
 }
 for(const y of [.38,1.48])for(const x of [-1,1])
  box(parent,x*(w/2-.11),y,0,.15,.16,d,cream);
 for(const y of [.38,1.48])for(const z of [-1,0,1])
  box(parent,0,y,z*(d/2-.14),w,.16,.12,frame);
 for(const y of [.48,1.58]){
  box(parent,0,y,0,w-.19,.04,d-.18,0x64717a);
  for(const z of [-d*.31,0,d*.31]){
   const py=pallet(parent,0,z,w*.83,d*.27,y+.02);
   const name=varietyName(variation,z+y);
   model(parent,name,0,py,z,w*.75,.65,d*.22,0);
  }
 }
}
function varietyName(variation:number,v:number):FactoryModel{return Math.abs(Math.floor(v*17)+variation)%2?'box-small':'box-wide';}
function pipes(parent:T.Object3D,w:number,d:number){
 // Tubes are open circles with wall thickness. Steel sleepers support each
 // bundle and small steel rail stops keep the entire assembly on its pad.
 const length=d*.73,outer=Math.min(.52,w*.17);
 const outerG=new T.CylinderGeometry(outer,outer,length,14,1,true);
 const innerG=new T.CylinderGeometry(outer*.78,outer*.78,length,14,1,true);innerG.scale(-1,1,1);
 const lip=new T.RingGeometry(outer*.78,outer,14);
 for(const z of [-d*.27,d*.27])box(parent,0,.16,z,w,.32,.24,steel);
 for(const tier of [0,1])for(let n=0;n<(tier?2:3);n++){
  const x=(n-(tier?.5:1))*outer*2.03,y=.32+outer+tier*outer*1.76;
  for(const [g,c] of [[outerG,0x80959f],[innerG,0x31444d]] as const){const mesh=form(parent,g,x,y,0,1,1,1,c);mesh.rotation.x=Math.PI/2;}
  for(const f of [-1,1]){const m=form(parent,lip,x,y,f*(length/2+.001),1,1,1,0xadc1c4);m.rotation.y=f<0?Math.PI:0;}
 }
 for(const side of [-1,1])box(parent,side*(w*.45),.57,0,.12,1.14,d*.84,frame);
 // Closed mesh sleeves have no back-face rendering dependency in the
 // simpler Canvas renderer; add the dark aperture only as ring material.
}
function utility(parent:T.Object3D,w:number,d:number){
 const length=d*.89;
 box(parent,0,.18,0,w,.36,length,steel);box(parent,0,.39,0,w*.93,.06,length*.95,frame);
 model(parent,'machine-fortified',0,.42,-length*.24,w*.86,1.65,length*.40,0);
 model(parent,'screen-panel-flat',0,1.40,-length*.47,w*.52,.42,.20,Math.PI);
 model(parent,'machine-connection-pipe',0,.42,length*.19,w*.87,1.05,length*.35,0);
 model(parent,'pipe-large-valve',0,.62,length*.38,w*.76,.76,length*.18,0);
 for(const x of [-1,1])box(parent,x*(w/2-.075),.78,0,.08,.15,length*.88,cream);
}
function tank(parent:T.Object3D,w:number,d:number){
 const r=Math.min(w*.39,1.02);
 for(const z of [-d*.26,d*.26]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);
  box(unit,0,.16,z,w*.94,.32,2*r+.23,steel);
  tube(unit,0,.32+1.15,z,r*2,2.30,r*2,0x7893a1);
  tube(unit,0,2.66,z,r*2.03,.14,r*2.03,frame);
  tube(unit,0,2.80,z,r*.63,.18,r*.63,steel);
  for(const y of [.52,2.34])tube(unit,0,y,z,r*2.035,.10,r*2.035,frame);
  model(unit,'pipe-large-valve',0,.45,z+r*.70,r*.87,.57,r*.85,0);
  box(unit,-r*.68,1.50,z+r+.03,.09,2.18,.10,cream);
  for(let n=0;n<6;n++)box(unit,-r*.68-.18,.58+n*.31,z+r+.03,.36,.045,.075,cream);
 }
}
function coils(parent:T.Object3D,w:number,d:number){
 const r=Math.min(w*.34,.90),len=Math.min(1.0,w*.42);
 for(const z of [-d*.29,0,d*.29]){
  const unit=new T.Group();unit.name='Lagerteil';parent.add(unit);
  for(const f of [-1,1])box(unit,0,.16,z+f*.28,w*.82,.32,.31,wood);
  // Real annular coil: tube and open hub instead of a solid cylinder.
  const outside=new T.CylinderGeometry(r,r,len,18,1,true);
  const inside=new T.CylinderGeometry(r*.43,r*.43,len,18,1,true);inside.scale(-1,1,1);
  for(const [g,c] of [[outside,0x7b94a0],[inside,0x344a54]] as const){const m=form(unit,g,0,.32+r,z,1,1,1,c);m.rotation.z=Math.PI/2;}
  const cap=new T.RingGeometry(r*.43,r,18);
  for(const side of [-1,1]){const m=form(unit,cap,side*(len/2+.002),.32+r,z,1,1,1,0xa4b0b3);m.rotation.y=side*Math.PI/2;}
  for(const side of [-1,1])box(unit,side*(w*.40),.36,z,.15,.18,1.16,steel);
 }
}
const teamColors=[0x357d83,0x3f6592,0x9a7152];
// Merge all static pieces with the same geometry and compatible material
// into district-local instance batches. The Canvas fallback keeps original
// meshes and uses their native fallback materials.
function pack(root:T.Group,objects:T.Object3D[]){
 const painted=new Map<T.BufferGeometry,T.Mesh[]>(),modelBatches=new Map<T.BufferGeometry,T.Mesh[]>();
 for(const object of objects)object.traverse(o=>{
  if(!(o instanceof T.Mesh))return;
  if(o.userData.display)return;
  const list=(o.material as T.MeshLambertMaterial).vertexColors?modelBatches:painted;
  if(!list.has(o.geometry))list.set(o.geometry,[]);
  list.get(o.geometry)!.push(o);
 });
 const inv=root.matrixWorld.clone().invert();
 for(const [geometry,meshes] of painted){
  const inst=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}),meshes.length);
  inst.name='Lagerdetail · Farbinstanzen';
  meshes.forEach((m,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));inst.setColorAt(i,(m.material as T.MeshLambertMaterial).color);});
  inst.computeBoundingSphere();root.add(inst);
  meshes.forEach(m=>m.parent?.remove(m));
 }
 for(const [geometry,meshes] of modelBatches){
  const inst=new T.InstancedMesh(geometry,meshes[0].material,meshes.length);
  inst.name=meshes[0].name+' · Lagerinstanzen';
  meshes.forEach((m,i)=>inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld)));
  inst.computeBoundingSphere();root.add(inst);
  meshes.forEach(m=>m.parent?.remove(m));
 }
}
export function buildCampusStorage(parent:T.Group,s:Sector,webgl:boolean){
 const root=new T.Group();root.name=s.name+' · Lager- und Serviceflächen';parent.add(root);
 const statics:T.Object3D[]=[],zones=storageZones.filter(z=>z.sector===s);
 for(const [i,z] of zones.entries()){
  const pad=new T.Group();pad.name=z.id+' '+z.title;pad.position.set(z.x,0,z.z);root.add(pad);
  floor(pad,z.w+.03,z.d+.03,s.paint);
  const goods=new T.Group();goods.name=z.id+' · Lagergut';pad.add(goods);
  // The occupied part is 1.1 m shorter than the marked apron so the
  // real collision follows the stock, not the whole painted work area.
  const w=z.w-.20,d=z.d-1.10;
  switch(z.kind){
   case 'container':container(goods,w*.95,d,teamColors[s.code.charCodeAt(0)-65]);break;
   case 'pallets':cargoPallets(goods,w,d,i%2);break;
   case 'bins':bins(goods,w,d,teamColors[s.code.charCodeAt(0)-65]);break;
   case 'rack':rack(goods,w,d,i);break;
   case 'pipes':pipes(goods,w,d);break;
   case 'utility':utility(goods,w,d);break;
   case 'tank':tank(goods,w,d);break;
   case 'coils':coils(goods,w,d);break;
  }
  // The painted bay surface is flush with yard terrain; use actual bounds
  // of the fixed solids for matching walking / vehicle / scrap collisions.
  goods.position.y=.024;
  pad.updateWorldMatrix(true,true);
  const units=goods.children.filter(m=>m.name==='Lagerteil');
  for(const [index,unit] of (units.length?units:[goods]).entries()){
   const b=new T.Box3().setFromObject(unit,true);
   const size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
   storageFootprints.push({sector:s,id:z.id+'-'+(index+1),x:center.x,z:center.z,w:size.x,d:size.z,height:b.max.y});
  }
  // Flush painted bay code: no extra stand, collision or floating sign.
  if(webgl)fixedNameplate(pad,z.id+' · '+z.title,0,.033,-z.d/2+.28,Math.min(z.w-.18,2.6),.24,0,true);
  statics.push(pad);
 }
 root.updateWorldMatrix(true,true);
 if(webgl)pack(root,statics);
 return root;
}
