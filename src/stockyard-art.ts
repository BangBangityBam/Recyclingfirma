import * as T from 'three';
import {pileShape} from './pile-art';

// A4's stockyard is scenery above an existing solid, non-enterable 2.56 m
// platform. Keep its exact footprint, quantity and support levels, but use
// angular compressed bales and a visibly mixed layer of actual scrap models.
type Piece={bin:number;layer:number;kind:number;matrix:T.Matrix4};
const palette=[0x84918c,0x786e61,0x777f8a] as const;
const scrapColors=[0x9b765a,0xaeb7b9,0x548d85,0x7e8990,0x718c95,0xbca17a];
const sharedMaterial=new T.MeshLambertMaterial({vertexColors:true});
const fallbackMaterials=[...palette,...scrapColors].map(color=>new T.MeshLambertMaterial({color}));
const bales=new Map<number,T.BufferGeometry>();

function baleGeometry(k:number){
 const found=bales.get(k);if(found)return found;
 // Clipped corners make compressed rather than pristine shipping cubes.
 // Independent, small flat facets retain the game's angular style.
 const ring=[[-.5,-.34],[-.34,-.5],[.32,-.5],[.5,-.32],[.5,.33],[.33,.5],[-.35,.5],[-.5,.35]];
 const positions:number[]=[],colors:number[]=[],indices:number[]=[];
 const base=new T.Color(palette[k]),oxide=new T.Color(0xa26e4d),metal=new T.Color(0xb9c3bd);
 const paint=(n:number,top:boolean)=>{
  const t=.5+.5*Math.sin((n+1)*(k+3)*2.41);
  return base.clone().lerp(n%3?metal:oxide,(top?.27:.14)+t*.14).multiplyScalar(.80+.20*t);
 };
 const face=(v:number[][],c:T.Color)=>{
  const start=positions.length/3;
  for(const p of v){positions.push(...p);colors.push(c.r,c.g,c.b);}
  for(let n=1;n<v.length-1;n++)indices.push(start,start+n,start+n+1);
 };
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  face([[x,-.5,z],[x,.5,z],[u,.5,v],[u,-.5,v]],paint(i,false));
  face([[0,.5,0],[u,.5,v],[x,.5,z]],paint(i,true));
  face([[0,-.5,0],[x,-.5,z],[u,-.5,v]],base.clone().multiplyScalar(.65));
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();bales.set(k,g);return g;
}
function geometry(kind:number){return kind<3?baleGeometry(kind):pileShape(kind-3);}
function bounds(g:T.BufferGeometry,m:T.Matrix4){
 const b=new T.Box3(),p=g.getAttribute('position'),v=new T.Vector3();
 for(let i=0;i<p.count;i++)b.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m));
 return b;
}
export function stockyardScrap(parent:T.Object3D,X:number,Z:number,webgl:boolean,risers:readonly {x:number;z:number}[]=[]){
 const group=new T.Group();group.name='A4 · Schrottlager · Mischschrott';group.userData.stockyardDepth={x:X,z:Z,role:'contents'};
 // One conservative whole-heap frustum test avoids visiting 146 Canvas
 // objects when the heap is beyond the view. It never culls within the
 // game's 80 m far plane; WebGL keeps its per-batch frustum bounds.
 group.userData.staticDetailSphere=new T.Sphere(new T.Vector3(X,4.1,Z),8.2);
 group.userData.staticDetailDistance=85;parent.add(group);
 // Stable heap silhouette: 146 pieces and a raised centre; pipe slots stay clear.
 // Restrict each piece to its own 1.28 × 1.35 m cell, leaving a narrow
 // real gap between adjacent bales even with opposite exposed tilts.
 const bins=Array.from({length:54},(_,j)=>({
  id:j,u:(j%9-4)*1.28+.035*Math.sin(j*4.7),v:(Math.floor(j/9)-2.5)*1.35+.035*Math.cos(j*5.1),n:1,
  rank:Math.hypot((j%9-4)*.22,(Math.floor(j/9)-2.5)*.3)+.11*Math.sin(j*63)
 })).filter(({u,v})=>!risers.some(p=>Math.abs(X+u-p.x)<.56+.31+.045&&Math.abs(Z+v-p.z)<.595+.31+.045)).sort((a,b)=>a.rank-b.rank);
 for(let k=0;k<bins.length;k++)bins[k].n=1+(k<36?2:0)+(k<20?1:0);
 // Redistribute the few removed pipe-cell pieces to neighboring supported
 // columns, without increasing the maximum previous four-layer height.
 let total=bins.reduce((n,b)=>n+b.n,0);
 for(const b of bins){while(total<146&&b.n<4){b.n++;total++;}}
 const classes=new Map<number,Piece[]>();let j=0;
 for(let k=0;k<bins.length;k++){
  const {id,u,v,n}=bins[k];let floor=2.56;
  for(let layer=0;layer<n;layer++,j++){
   const top=layer===n-1,kind=top&&k%3===0?3+(Math.floor(k/3)%6):(j+id)%3;
   const g=geometry(kind),q=new T.Quaternion().setFromEuler(new T.Euler(0,top?.10*Math.sin(j*3.9):0,top?.25*Math.sin(j*7.9):0,'YXZ'));
   const size=new T.Vector3(1.12,top&&kind>=3?.58+.19*(.5+.5*Math.sin(j*2.4)):.78,1.19);
   const tr=new T.Matrix4().compose(new T.Vector3(),q,size);
   const b=bounds(g,tr),s=b.getSize(new T.Vector3());
   const fit=Math.min(1,1.12/s.x,1.19/s.z);
   size.multiplyScalar(fit);tr.compose(new T.Vector3(),q,size);
   const exact=bounds(g,tr),center=exact.getCenter(new T.Vector3());
   tr.setPosition(X+u-center.x,floor-exact.min.y,Z+v-center.z);
   const piece={bin:id,layer,kind,matrix:tr};
   if(!classes.has(kind))classes.set(kind,[]);
   classes.get(kind)!.push(piece);
   floor=bounds(g,tr).max.y;
  }
 }
 for(const [kind,items] of classes){
  const g=geometry(kind),name=kind<3?'Verdichteter Mischschrott':'Sichtbarer Altmetall-/Materialtyp '+(kind-3);
  if(webgl){
   const batch=new T.InstancedMesh(g,sharedMaterial,items.length);batch.name=name;
   items.forEach((p,k)=>batch.setMatrixAt(k,p.matrix));
   batch.instanceMatrix.needsUpdate=true;batch.computeBoundingBox();batch.computeBoundingSphere();
   batch.userData.stockyardPieces=items.map(({bin,layer,kind})=>({bin,layer,kind}));group.add(batch);
  }else for(const p of items){
   const mesh=new T.Mesh(g,sharedMaterial);mesh.name=name;
   p.matrix.decompose(mesh.position,mesh.quaternion,mesh.scale);
   mesh.userData.fallbackMaterial=fallbackMaterials[kind];
   mesh.userData.stockyardPieces=[{bin:p.bin,layer:p.layer,kind}];group.add(mesh);
  }
 }
 if(!webgl){group.updateWorldMatrix(true,true);group.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;o.userData.staticCampusFrozen=true;});}
 return group;
}
