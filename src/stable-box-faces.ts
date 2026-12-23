import * as T from 'three';
// Static campus structures are assembled from intersecting box trim, panels
// and beams. Exact coincident outward faces are not a depth-buffer ordering
// mechanism. Keep the last authored surface and remove only its covered
// rectangle from earlier surfaces. Positions and collision hulls stay put.
type Rect={u0:number;u1:number;v0:number;v1:number};
export type BoxFace=Rect&{axis:number;sign:number;at:number};
export type StaticBox={matrix:T.Matrix4;color:T.Color};
const epsilon=.00005,planeStep=.00025;
function subtract(a:Rect,b:Rect):Rect[]{
 const u0=Math.max(a.u0,b.u0),u1=Math.min(a.u1,b.u1),v0=Math.max(a.v0,b.v0),v1=Math.min(a.v1,b.v1);
 if(u1-u0<=epsilon||v1-v0<=epsilon)return [a];
 return [{u0:a.u0,u1:u0,v0:a.v0,v1:a.v1},{u0:u1,u1:a.u1,v0:a.v0,v1:a.v1},
  {u0,u1,v0:a.v0,v1:v0},{u0,u1,v0:v1,v1:a.v1}].filter(r=>r.u1-r.u0>epsilon&&r.v1-r.v0>epsilon);
}
export function stableBoxFaces(boxes:readonly StaticBox[]){
 const faces=new Map<string,{index:number;face:BoxFace}[]>(),changed=new Map<number,BoxFace[]>();
 const all=new Map<number,BoxFace[]>();
 // Matrix diagonal only: leave deliberately tilted scrap or ramps alone.
 for(const [index,{matrix}] of boxes.entries()){
  const e=matrix.elements;if([e[1],e[2],e[4],e[6],e[8],e[9]].some(v=>Math.abs(v)>1e-7)||e[0]<=0||e[5]<=0||e[10]<=0)continue;
  const lo=[e[12]-e[0]/2,e[13]-e[5]/2,e[14]-e[10]/2],hi=[e[12]+e[0]/2,e[13]+e[5]/2,e[14]+e[10]/2];
  const list:BoxFace[]=[];all.set(index,list);
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
   const u=(axis+1)%3,v=(axis+2)%3,at=sign<0?lo[axis]:hi[axis];
   const face={axis,sign,at,u0:lo[u],u1:hi[u],v0:lo[v],v1:hi[v]};list.push(face);
   const key=axis+':'+sign+':'+Math.round(at/planeStep);if(!faces.has(key))faces.set(key,[]);faces.get(key)!.push({index,face});
  }
 }
 let pairs=0,removed=0;
 for(const plane of faces.values())for(let i=0;i<plane.length;i++){
  const {index,face}=plane[i];let parts:Rect[]=[face];
  for(let j=i+1;j<plane.length&&parts.length;j++){
   const later=plane[j].face;if(Math.abs(face.at-later.at)>planeStep)continue;
   const before=parts;parts=parts.flatMap(r=>subtract(r,later));
   if(parts.length!==before.length||parts.some((p,k)=>p!==before[k]))pairs++;
  }
  if(parts.length===1&&parts[0]===face)continue;
  removed+=(face.u1-face.u0)*(face.v1-face.v0)-parts.reduce((sum,p)=>sum+(p.u1-p.u0)*(p.v1-p.v0),0);
  const list=changed.get(index)??all.get(index)!.slice();const where=list.indexOf(face);
  list.splice(where,1,...parts.map(p=>({...face,...p})));changed.set(index,list);
 }
 return {changed,all,pairs,removed};
}
export function faceGeometry(boxes:readonly StaticBox[],faces:ReadonlyMap<number,BoxFace[]>,inverse?:T.Matrix4){
 const p:number[]=[],n:number[]=[],c:number[]=[],indices:number[]=[];
 for(const [index,list] of faces){const color=boxes[index].color;
  for(const f of list){
   const u=(f.axis+1)%3,v=(f.axis+2)%3,offset=p.length/3;
   for(const [a,b] of [[f.u0,f.v0],[f.u1,f.v0],[f.u1,f.v1],[f.u0,f.v1]]){
    const position=[0,0,0],normal=[0,0,0];position[f.axis]=f.at;position[u]=a;position[v]=b;normal[f.axis]=f.sign;
    p.push(...position);n.push(...normal);c.push(color.r,color.g,color.b);
   }
   for(const i of f.sign>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])indices.push(offset+i);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(indices);
 if(inverse)g.applyMatrix4(inverse);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
const trimmedPaint=/* @__PURE__ */ new T.MeshLambertMaterial({vertexColors:true});
export function stableBoxBatch(root:T.Object3D,cube:T.BoxGeometry,boxes:readonly StaticBox[],name:string){
 const result=stableBoxFaces(boxes),original=boxes.filter((_,i)=>!result.changed.has(i));
 if(original.length){const inst=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),original.length);inst.name=name;original.forEach((b,i)=>{inst.setMatrixAt(i,b.matrix);inst.setColorAt(i,b.color);});inst.computeBoundingSphere();root.add(inst);}
 if(result.changed.size){const mesh=new T.Mesh(faceGeometry(boxes,result.changed),trimmedPaint);mesh.name=name+' · bereinigte Flächen';
  // Structural source dimensions are available to audit collision/geometry
  // separately from the rendered, non-overlapping face fragments.
  mesh.userData.nominalBoxes=[...result.changed.keys()].map(i=>boxes[i].matrix.clone());
  mesh.userData.removedCoincidentArea=result.removed;if(mesh.geometry.index?.count)root.add(mesh);}
 return result;
}
// Keep ordinary individual object bounds in the Canvas fallback. Only
// affected meshes receive explicit triangles, rather than merging the
// whole yard into a bounding box in the distant simplified view.
export function stableFallbackBoxes(root:T.Object3D,meshes:T.Mesh[]){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),boxes=meshes.map(m=>({matrix:new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),color:(m.material as T.MeshLambertMaterial).color}));
 const result=stableBoxFaces(boxes);
 for(const [i,faces] of result.changed){const m=meshes[i];if(!faces.length){m.visible=false;continue;}m.geometry=faceGeometry(boxes,new Map([[i,faces]]),boxes[i].matrix.clone().invert());m.userData.fallbackMaterial=m.material;m.userData.stableFaces=true;m.material=trimmedPaint;}
 return result;
}
