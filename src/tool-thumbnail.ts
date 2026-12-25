import * as T from 'three';
import type {ToolId} from './tool-inventory';

type Face={points:[number,number][],depth:number,paint:string,wire:boolean};
// Orthographic inventory portraits are projected from the real in-game mesh,
// including its source asset vertex colours. No second WebGL context or
// per-frame thumbnail rendering is needed. The transparent SVG is an image.
export function toolThumbnail(source:T.Object3D,direction:T.Vector3):string{
 const model=source.clone(true);
 model.position.set(0,0,0);model.quaternion.identity();model.scale.setScalar(1);model.visible=true;
 model.updateMatrixWorld(true);
 const view=direction.clone().normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),view).normalize();
 const up=new T.Vector3().crossVectors(view,right).normalize(),light=view.clone().multiplyScalar(.6).add(new T.Vector3(-.4,1,.3)).normalize();
 const faces:Face[]=[];
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 model.traverseVisible(object=>{
  if(!(object instanceof T.Mesh))return;
  const mesh=object as T.Mesh<T.BufferGeometry,T.MeshLambertMaterial>;
  const g=mesh.geometry, vertices=g.getAttribute('position'), colors=g.getAttribute('color'),index=g.index;
  if(!vertices)return;
  const points=Array.from({length:vertices.count},(_,i)=>new T.Vector3().fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld));
  const projected=points.map(p=>[p.dot(right),-p.dot(up)] as [number,number]);
  for(const [x,y] of projected){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
  const color=new T.Color(),normal=new T.Vector3(),edge=new T.Vector3(),wire=mesh.material.wireframe===true;
  const count=index?index.count:vertices.count;
  for(let i=0;i+2<count;i+=3){
   const a=index?index.getX(i):i,b=index?index.getX(i+1):i+1,c=index?index.getX(i+2):i+2;
   normal.subVectors(points[b],points[a]).cross(edge.subVectors(points[c],points[a])).normalize();
   if(!wire&&normal.dot(view)<=0)continue;
   if(colors&&mesh.material.vertexColors){
    color.setRGB((colors.getX(a)+colors.getX(b)+colors.getX(c))/3,(colors.getY(a)+colors.getY(b)+colors.getY(c))/3,(colors.getZ(a)+colors.getZ(b)+colors.getZ(c))/3);
   }else color.copy(mesh.material.color??new T.Color(0x999999));
   const shade=wire?1.4:.83+.43*Math.max(0,normal.dot(light));
   color.multiplyScalar(shade);
   faces.push({points:[projected[a],projected[b],projected[c]],depth:(points[a].dot(view)+points[b].dot(view)+points[c].dot(view))/3,paint:'#'+color.getHexString(),wire});
  }
 });
 const scale=110/Math.max(maxX-minX,maxY-minY,.001),cx=(minX+maxX)/2,cy=(minY+maxY)/2;
 const n=(x:number)=>x.toFixed(1);
 const paths=faces.sort((a,b)=>a.depth-b.depth).map(f=>{
  const d=f.points.map(([x,y],i)=>(i?'L':'M')+n(64+(x-cx)*scale)+' '+n(64+(y-cy)*scale)).join('')+'Z';
  return f.wire?'<path d="'+d+'" fill="none" stroke="'+f.paint+'" stroke-width=".75" opacity=".86"/>':
   '<path d="'+d+'" fill="'+f.paint+'" stroke="'+f.paint+'" stroke-width=".35" stroke-linejoin="round"/>';
 }).join('');
 return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">'+paths+'</svg>');
}
export function toolThumbnails(magnet:T.Object3D,trap:T.Object3D,tablet:T.Object3D,vacuum?:T.Object3D):Record<ToolId,string>{
 return {magnet:toolThumbnail(magnet,new T.Vector3(1,.43,-.63)),trap:toolThumbnail(trap,new T.Vector3(1,.82,1.25)),tablet:toolThumbnail(tablet,new T.Vector3(.9,1.7,1.2)),vacuum:toolThumbnail(vacuum??magnet,new T.Vector3(1,.64,-.7))};
}
