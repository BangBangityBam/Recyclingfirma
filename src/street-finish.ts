import * as T from 'three';
import {sectors,type Rect} from './campus';
import {HALL} from './hall';
import {splitMarking} from './park-detail';
export type StreetMark=Rect&{color:number};
type Gap=readonly [number,number];
export type StreetGaps={negative:Gap[];positive:Gap[];center:Gap[]};
const WHITE=0xd8d7cb;
const EPS=1e-6;
// World-space intervals along the street. Markings never cross a branch
// throat, including when a short road enters only one side of a long road.
export function streetGaps(r:Rect,adjacent:readonly Rect[],extra:readonly Rect[]=[]):StreetGaps{
 const horizontal=r.w>r.d,from=horizontal?r.x:r.z,to=from+(horizontal?r.w:r.d);
 const low=horizontal?r.z:r.x,high=low+(horizontal?r.d:r.w);
 const negative:Gap[]=[],positive:Gap[]=[],center:Gap[]=[];
 for(const [a,through] of [...adjacent.map(a=>[a,true] as const),...extra.map(a=>[a,false] as const)]){
  if(a===r)continue;
  const u=horizontal?a.x:a.z,v=u+(horizontal?a.w:a.d);
  const lo=horizontal?a.z:a.x,hi=lo+(horizontal?a.d:a.w);
  if(v<=from+EPS||u>=to-EPS)continue;
  const gap:Gap=[Math.max(from,u-.32),Math.min(to,v+.32)];
  if(hi>=low-EPS&&lo<low-EPS){negative.push(gap);if(through)center.push(gap);}
  if(lo<=high+EPS&&hi>high+EPS){positive.push(gap);if(through)center.push(gap);}
 }
 return {negative,positive,center};
}
export function streetPaint(r:Rect,gaps:StreetGaps,endInset=.1):StreetMark[]{
 const h=r.w>r.d,from=h?r.x:r.z,len=h?r.w:r.d,to=from+len,across=h?r.z:r.x,width=h?r.d:r.w;
 const marks:StreetMark[]=[];
 const add=(a:number,b:number,c:number,w:number,color:number)=>{if(b-a>.015)marks.push(h?{x:a,z:c-w/2,w:b-a,d:w,color}:{x:c-w/2,z:a,w,d:b-a,color});};
 // A continuous smooth edge with a real gap only at a branching road.
 for(const [side,g] of [[-1,gaps.negative],[1,gaps.positive]] as const)
  for(const [a,b] of splitMarking(from+endInset,to-endInset,g))add(a,b,across+width/2+side*(width/2-.45),.14,WHITE);
 // Clip rather than drawing partial dashes into intersection rectangles.
 for(const [a,b] of splitMarking(from+1,to-1,gaps.center))
  for(let u=a+2;u+3<=b;u+=9)add(u,u+3,across+width/2,.14,WHITE);
 return marks;
}
// Road paint is a single planar layer, with a deliberate depth bias and
// no 3D side walls. Canvas uses the same ordered polygons.
export function streetPaintMesh(root:T.Object3D,r:Rect,marks:readonly StreetMark[],webgl:boolean,name:string){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[];
 const color=new T.Color(),cx=r.x+r.w/2,cz=r.z+r.d/2;
 for(const m of marks){
  const i=positions.length/3;color.setHex(m.color);
  for(const [x,z] of [[m.x,m.z],[m.x,m.z+m.d],[m.x+m.w,m.z+m.d],[m.x+m.w,m.z]]){positions.push(x-cx,cz-z,0);colors.push(color.r,color.g,color.b);}
  indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setIndex(indices);geom.computeVertexNormals();
 const mat=new T.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
 const mesh=new T.Mesh(geom,mat);mesh.name=name;mesh.rotation.x=-Math.PI/2;mesh.position.set(cx,.008,cz);mesh.userData.roadPaint=true;
 if(!webgl)mesh.userData.groundPaint=marks.map(m=>({paint:'#'+m.color.toString(16).padStart(6,'0'),points:[[m.x,m.z],[m.x,m.z+m.d],[m.x+m.w,m.z+m.d],[m.x+m.w,m.z]].map(([x,z])=>new T.Vector3(x-cx,cz-z,0))}));
 root.add(mesh);return mesh;
}
// Sloped gravel shoulder from pavement edge down to the terrain. No
// solid shoulder intersects another road, and no walkable surface is added.
export function streetShoulders(root:T.Object3D,r:Rect,gaps:StreetGaps,terrainY:number,webgl:boolean){
 const h=r.w>r.d,from=h?r.x:r.z,to=from+(h?r.w:r.d),across=h?r.z:r.x,width=h?r.d:r.w;
 const geo=new T.BufferGeometry(),vertices:number[]=[],indices:number[]=[];
 for(const [side,g] of [[-1,gaps.negative],[1,gaps.positive]] as const){
  const edge=across+(side<0?0:width),outer=edge+side*1.0;
  // Leave one shoulder-width at segment ends to avoid crossing the
  // perpendicular slope of adjacent T-junctions.
  for(const [a,b] of splitMarking(from+1.02,to-1.02,g)){
   const i=vertices.length/3;
   for(const [u,y,v] of [[a,-.035,edge],[b,-.035,edge],[b,terrainY+.015,outer],[a,terrainY+.015,outer]])vertices.push(...(h?[u,y,v]:[v,y,u]));
   indices.push(...((h?side<0:side>0)?[i,i+1,i+2,i,i+2,i+3]:[i,i+2,i+1,i,i+3,i+2]));
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
 if(!vertices.length)return;
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:0x929487,side:T.DoubleSide}));mesh.name='Straßenrand · Kiesbankett';mesh.userData.shell=true;mesh.userData.streetShoulder=true;
 if(!webgl){ // Keep actual sloped triangles, not one huge bounding box.
  mesh.userData.fallbackMaterial=mesh.material;mesh.userData.lowPolySilhouette=true;
 }
 root.add(mesh);
}

// These legacy green strips were visual decoration, not collision. Their
// rectangles previously extended straight across the feeder roads. Canvas
// painter sorting could hide several meters of road even though the two
// slabs have different heights in WebGL. Subtract pavement in plan view.
export const LEGACY_PAVEMENT:readonly Rect[]=[
 {x:HALL.minX-.16,z:HALL.minZ-.16,w:HALL.maxX-HALL.minX+.32,d:HALL.maxZ-HALL.minZ+.32},
 {x:10.51,z:2.05,w:13.49,d:9.08},
 {x:24,z:2.19,w:24,d:8.82},
 {x:48,z:2.17,w:25.115,d:10.98},
 ...sectors.flatMap(s=>[s.lot,s.road])
];
export function clipVerge(r:Rect,avoid:readonly Rect[]=LEGACY_PAVEMENT){
 let parts=[r];
 for(const a of avoid)parts=parts.flatMap(p=>{
  const x0=Math.max(p.x,a.x),x1=Math.min(p.x+p.w,a.x+a.w),z0=Math.max(p.z,a.z),z1=Math.min(p.z+p.d,a.z+a.d);
  if(x1<=x0+EPS||z1<=z0+EPS)return [p];
  return [{x:p.x,z:p.z,w:x0-p.x,d:p.d},{x:x1,z:p.z,w:p.x+p.w-x1,d:p.d},
   {x:x0,z:p.z,w:x1-x0,d:z0-p.z},{x:x0,z:z1,w:x1-x0,d:p.z+p.d-z1}].filter(q=>q.w>EPS&&q.d>EPS);
 });
 return parts;
}
