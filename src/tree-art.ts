import * as T from 'three';
import {TERRAIN} from './landscape';
import {HALL} from './hall';
import {sectors,contains,type Rect} from './campus';
export type VergeTree={x:number;z:number;radius:number;height:number};
const hall:Rect={x:HALL.minX-.16,z:HALL.minZ-.16,w:HALL.maxX-HALL.minX+.32,d:HALL.maxZ-HALL.minZ+.32};
const spine:Rect={x:HALL.maxX,z:2.05,w:74-HALL.maxX,d:11.15};
// Never plant the trunk or crown on the old hall, gates, adjacent
// yards or feeder road. Off-pavement trees stay outside accessible space.
export function safeVergeTree(x:number,z:number,radius:number,extra:readonly Rect[]=[]){
 return ![hall,spine,...sectors.flatMap(s=>[s.lot,s.road]),...extra].some(r=>contains(r,x,z,radius+.25));
}
const trunkGeo=/* @__PURE__ */new T.CylinderGeometry(.72,1,1,7),crownGeo=/* @__PURE__ */new T.ConeGeometry(1,1,7),leafGeo=/* @__PURE__ */new T.IcosahedronGeometry(1,1);
// IcosahedronGeometry starts non-indexed; the Canvas renderer needs a
// triangle index to render the crown silhouette rather than its box bounds.
leafGeo.setIndex(Array.from({length:leafGeo.attributes.position.count},(_,i)=>i));
const trunkMat=/* @__PURE__ */new T.MeshLambertMaterial({color:0x775846}),canopyMat=/* @__PURE__ */new T.MeshLambertMaterial({color:0xffffff});
const greenMats=new Map([0x34765b,0x57926b,0x49764c,0x6e9757,0x5e895a].map(color=>[color,new T.MeshLambertMaterial({color})]));
export function addVergeTrees(root:T.Object3D,trees:readonly VergeTree[],webgl:boolean){
 if(!trees.length)return;
 const group=new T.Group();group.name='Straßenbäume · verwurzelt';root.add(group);
 const trunk=webgl?new T.InstancedMesh(trunkGeo,trunkMat,trees.length):null;
 const broad=trees.map(t=>Math.sin(t.x*1.73+t.z*.91)>.08);
 const nBroad=broad.filter(Boolean).length;
 const crowns=webgl&&nBroad<trees.length?new T.InstancedMesh(crownGeo,canopyMat,(trees.length-nBroad)*2):null,leaves=webgl&&nBroad?new T.InstancedMesh(leafGeo,canopyMat,nBroad*2):null;
 let coniferIndex=0,leafIndex=0;
 const matrix=new T.Matrix4();
 const form=(geo:T.BufferGeometry,mat:T.Material,inst:T.InstancedMesh|null,i:number,x:number,y:number,z:number,a:number,b:number,c:number,color?:number)=>{
  matrix.makeScale(a,b,c).setPosition(x,y,z);
  if(inst){inst.setMatrixAt(i,matrix);if(color!==undefined)inst.setColorAt(i,new T.Color(color));}
  else{const mesh=new T.Mesh(geo,color===undefined?mat:greenMats.get(color)!);mesh.position.set(x,y,z);mesh.scale.set(a,b,c);mesh.userData.fallbackMaterial=mesh.material;mesh.userData.lowPolySilhouette=true;group.add(mesh);}
 };
 trees.forEach(({x,z,radius:r,height:h},i)=>{
  const ground=TERRAIN.top;
  form(trunkGeo,trunkMat,trunk,i,x,ground+h*.26,z,r*.12,h*.52,r*.12);
  // Distinct tier skirts are separated vertically; branches meet the
  // trunk, never form coincident horizontal caps or floating crowns.
  if(broad[i]){
   // Deciduous silhouette is recognisable alongside the conifers. Crown
   // widths never exceed the original clearance radius; both tiers meet.
   const j=leafIndex++*2;
   form(leafGeo,canopyMat,leaves,j,x,ground+h*.58,z,r,h*.28,r,0x49764c);
   form(leafGeo,canopyMat,leaves,j+1,x,ground+h*.78,z,r*.72,h*.22,r*.73,0x6e9757);
  }else{
   const j=coniferIndex++*2;
   form(crownGeo,canopyMat,crowns,j,x,ground+h*.52,z,r,h*.62,r,0x34765b);
   form(crownGeo,canopyMat,crowns,j+1,x,ground+h*.77,z,r*.73,h*.46,r*.73,0x57926b);
  }
 });
 for(const inst of [trunk,crowns,leaves])if(inst){inst.computeBoundingSphere();group.add(inst);}
 group.updateWorldMatrix(true,true);
 group.userData.staticDetailSphere=new T.Box3().setFromObject(group).applyMatrix4(group.matrixWorld.clone().invert()).getBoundingSphere(new T.Sphere());
 group.userData.staticDetailDistance=80;
 group.userData.treePositions=trees;group.userData.fixedWorldDetail=true;
 return group;
}
