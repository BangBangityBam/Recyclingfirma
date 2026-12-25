import * as T from 'three';
import {HALL} from './hall';
import {WATER_Y} from './wet-reflections';
// Conservative projection used for ordered, static ground polygons. Keep
// the previous five exact half-plane predicates and only allocate vectors
// after a polygon survives; clipping remains the caller's unchanged step.
export function projectGroundPaint(points:readonly T.Vector3[],model:T.Matrix4,near:number,ratio:number,vertical:number,coords:number[]){
 const me=model.elements;let common=31,k=0;
 for(const v of points){
  const x=v.x,y=v.y,z=v.z,W=1/(me[3]*x+me[7]*y+me[11]*z+me[15]);
  const X=(me[0]*x+me[4]*y+me[8]*z+me[12])*W;
  const Y=(me[1]*x+me[5]*y+me[9]*z+me[13])*W;
  const Z=(me[2]*x+me[6]*y+me[10]*z+me[14])*W;
  coords[k++]=X;coords[k++]=Y;coords[k++]=Z;
  common&=(Z>near?1:0)|(X>-Z*ratio?2:0)|(X<Z*ratio?4:0)|(Y>-Z*vertical?8:0)|(Y<Z*vertical?16:0);
 }
 if(common)return null;
 const view:T.Vector3[]=[];for(let j=0;j<k;j+=3)view.push(new T.Vector3(coords[j],coords[j+1],coords[j+2]));
 return view;
}
// Canvas fallback for browsers where a WebGL context cannot be created.
export class SimpleRenderer {
 domElement=document.createElement('canvas');
 private ctx=this.domElement.getContext('2d',{alpha:false})!;
 private width=1;
 private height=1;
 // One transient vector array per visible mesh, held weakly so disposed
 // scrap/vehicles do not stay alive. Recompute coordinates on every draw
 // (including moving machines), but reuse allocations frame to frame.
 private vertexViews=new WeakMap<T.Mesh,T.Vector3[]>();
 private cornerViews=new WeakMap<T.Mesh,T.Vector3[]>();
 private previousVertexViews=new WeakMap<T.Mesh,T.Vector3[]>();
 private previousCornerViews=new WeakMap<T.Mesh,T.Vector3[]>();
 // Weakly held model LOD; a camera turn does not change world distance.
 private meshDetail=new WeakMap<T.Mesh,boolean>();
 private projectVertices(obj:T.Mesh,source:T.BufferAttribute|T.InterleavedBufferAttribute,model:T.Matrix4){
  let points=this.previousVertexViews.get(obj);
  if(!points||points.length!==source.count)points=Array.from({length:source.count},()=>new T.Vector3());
  this.vertexViews.set(obj,points);
  for(let i=0;i<source.count;i++)points[i].fromBufferAttribute(source,i).applyMatrix4(model);
  return points;
 }
 setSize(w:number,h:number,_style=false,scale=1){
  const scaled=Math.min(w,1360)*scale;
  this.width=Math.max(1,Math.floor(scaled));this.height=Math.max(1,Math.round(h*this.width/w));
  this.domElement.width=this.width;this.domElement.height=this.height;
 }
 render(scene:T.Scene,camera:T.PerspectiveCamera){
  // Keep only the current and previous visible views. Walking through
  // the entire industrial park cannot accumulate a permanent vector
  // cache for every model ever encountered.
  this.previousVertexViews=this.vertexViews;this.vertexViews=new WeakMap();
  this.previousCornerViews=this.cornerViews;this.cornerViews=new WeakMap();
  const c=this.ctx,w=this.width,h=this.height;
  c.fillStyle=scene.background instanceof T.Color?scene.background.getStyle():'#637677';c.fillRect(0,0,w,h);
  scene.updateMatrixWorld();camera.updateMatrixWorld();
  const zoom=h/(2*Math.tan(T.MathUtils.degToRad(camera.fov*.5)));
  const gold=new T.Color(scene.userData.focusRecovered?0x48efad:0xffcd20);
  type Face={screen?:HTMLCanvasElement,points:T.Vector3[],depth:number,paint:string,pass:number,wire:boolean;noStroke?:boolean};
  const list:Face[]=[];
  const water:Face[]=[];
  const a=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
  const sides=[[3,2,1,0],[4,5,6,7],[0,4,7,3],[5,1,2,6],[7,6,2,3],[0,1,5,4]];
  const shadow=[.68,.85,.72,.91,1.09,.63],near=-camera.near;
  const fogColor=new T.Color('#637677'), ink=new T.Color(), n=new T.Vector3(), e=new T.Vector3(), light=new T.Vector3(-.36,.79,.49);
  const realCanvas=typeof CanvasRenderingContext2D!=='undefined'&&c instanceof CanvasRenderingContext2D;
  const atmosphere=scene.userData.atmosphere,illumination=atmosphere?.brightness??1;
  const tonedPaint=new Map<string,string>();
  const tintPaint=(paint:string)=>{
   if(illumination===1)return paint;
   const previous=tonedPaint.get(paint);if(previous)return previous;
   const alpha=/^#[0-9a-f]{8}$/i.test(paint)?paint.slice(7,9):'';
   const color='#'+ink.set(alpha?paint.slice(0,7):paint).multiplyScalar(illumination).getHexString()+alpha;
   tonedPaint.set(paint,color);return color;
  };
  if(realCanvas&&atmosphere)atmosphere.paintSky(c,camera,w,h,zoom);
  if(scene.fog instanceof T.Fog)fogColor.copy(scene.fog.color);
  const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const clip=(shape:T.Vector3[])=>{
   if(shape.every(p=>p.z<=near))return shape;
   const clipped:T.Vector3[]=[];
   for(let i=0;i<shape.length;i++){
    const p=shape[i],next=shape[(i+1)%shape.length],inside=p.z<=near;
    if(inside)clipped.push(p);
    if(inside!==(next.z<=near))clipped.push(p.clone().lerp(next,(near-p.z)/(next.z-p.z)));
   }
   return clipped;
  };
  const distance=(points:T.Vector3[])=>-points.reduce((t,p)=>t+p.z,0)/points.length;
  const fogAt=(d:number)=>Math.max(0,Math.min(.65,(d-19)*.021));
  const eye=new T.Vector3().setFromMatrixPosition(camera.matrixWorld),insideHall=eye.x>HALL.minX&&eye.x<HALL.maxX&&eye.z>HALL.minZ&&eye.z<HALL.maxZ;
  const sphere=new T.Sphere();
  const facadeVertex=new T.Vector3(),facadeWorldNormal=new T.Vector3(),facadeLocalNormal=new T.Vector3();
  // Draw exterior shells, paving and signs behind the actual interior
  // wall geometry when viewed from the hall. Open apertures still show
  // the real exterior. Outside cameras retain the normal painter order.
  const visit=(obj:T.Object3D,ext=false,force=false)=>{
   if(!obj.visible&&!force)return;
   const exterior=ext||obj.userData.exterior===true;
   const staticSphere=obj.userData.staticDetailSphere;
   if(staticSphere){sphere.copy(staticSphere).applyMatrix4(obj.matrixWorld);if(!frustum.intersectsSphere(sphere)||eye.distanceToSquared(sphere.center)>(obj.userData.staticDetailDistance+sphere.radius)**2)return;}
   const lod=obj.userData.canvasStorageLOD;
   if(lod){
    sphere.copy(lod.sphere).applyMatrix4(obj.matrixWorld);
    if(!frustum.intersectsSphere(sphere))return;
    const far=eye.distanceToSquared(sphere.center)>(lod.distance+sphere.radius)**2;
    for(const child of obj.children){
     if(child===lod.proxy)continue;
     if(child===lod.goods&&far)visit(lod.proxy,exterior,true);
     else visit(child,exterior);
    }
    return;
   }
   if(obj instanceof T.Mesh)draw(obj,exterior);
   for(const child of obj.children)visit(child,exterior);
  };
  const draw=(obj:T.Mesh,exterior:boolean)=>{
   if(!frustum.intersectsObject(obj))return;
   const box=(obj.geometry as T.BufferGeometry);
   if(!box.boundingBox)box.computeBoundingBox();
   if(!box.boundingBox)return;
   const b=box.boundingBox, sz=b.getSize(new T.Vector3()), center=b.getCenter(new T.Vector3());
   const model=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld);
   const p=obj.matrixWorld.elements;
   const beyondWall=p[12]<HALL.minX-.52||p[12]>HALL.maxX+.52||p[14]<HALL.minZ-.52||p[14]>HALL.maxZ+.52;
   const layer=(pass:number)=>insideHall&&(exterior||beyondWall)&&pass>=0?-.85+.30*pass:pass;


   // Soft vehicle-to-ground contact, after pavement and puddles but
   // underneath actual vehicles/pieces. Four capped convex silhouettes
   // approximate the shared texture without per-vehicle light/shadow maps.
   if(obj.userData.groundContactShadow){
    if(!realCanvas)return;
    for(const [r,alpha] of [[1,.047],[.80,.065],[.60,.075],[.41,.08]]){
     const ring:T.Vector3[]=[];for(let j=0;j<12;j++){const a=j*Math.PI/6;ring.push(new T.Vector3(Math.cos(a)*r*.5,0,Math.sin(a)*r*.5).applyMatrix4(model));}
     const points=clip(ring);if(points.length>=3)list.push({points,depth:distance(points),paint:'rgba(17,31,43,'+alpha+')',pass:layer(.68),wire:false,noStroke:true});
    }
    for(const foot of obj.userData.groundContactFeet??[])for(const [scale,alpha] of [[1,.12],[.58,.13]]){
     const points:T.Vector3[]=[];for(let j=0;j<8;j++){const a=j*Math.PI/4;points.push(new T.Vector3(foot.x+Math.cos(a)*foot.rx*scale,0,foot.z+Math.sin(a)*foot.rz*scale).applyMatrix4(model));}
     const visible=clip(points);if(visible.length>=3)list.push({points:visible,depth:distance(visible),paint:'rgba(17,31,43,'+alpha+')',pass:layer(.685),wire:false,noStroke:true});
    }return;
   }
   if(obj.userData.groundWet){
    if(!realCanvas)return;
    const pos=box.getAttribute('position'),ring:T.Vector3[]=[];
    for(let i=1;i<pos.count;i+=3)ring.push(new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(model));
    const points=clip(ring),alpha=(obj.material as T.Material).opacity;
    if(points.length>=3)list.push({points,depth:distance(points),paint:'rgba(54,69,77,'+alpha+')',pass:layer(.63),wire:false,noStroke:true});return;
   }
   if(obj.userData.groundPuddle){
    if(!realCanvas)return;
    const pos=box.getAttribute('position'),ring:T.Vector3[]=[];
    for(let i=1;i<pos.count;i+=3)ring.push(new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(model));
    const points=clip(ring);if(points.length>=3)water.push({points,depth:distance(points),paint:'',pass:layer(.65),wire:false,noStroke:true});
    return;
   }
   if(obj.userData.groundPaint){
    if(!realCanvas)return;
    // One plane for an entire district: project its ordered world-plan
    // polygons without creating scene objects or sorting thousands of
    // individual pavement meshes. A separate paint pass covers floor
    // shells but stays beneath all machines, stock, players and vehicles.
    const ratio=w/(2*zoom),vertical=h/(2*zoom);
    const cameraPolys=obj.userData.groundPaint as {paint:string;points:T.Vector3[]}[];
    const normal=new T.Vector3().setFromMatrixColumn(model,2);
    if(normal.dot(new T.Vector3().setFromMatrixPosition(model))>=0)return;
    const coords:number[]=[];
    for(let i=0;i<cameraPolys.length;i++){
     const p=cameraPolys[i],view=projectGroundPaint(p.points,model,near,ratio,vertical,coords);
     if(!view)continue;
     const points=clip(view);if(points.length<3)continue;
     list.push({points,depth:-i,paint:tintPaint(p.paint),pass:layer(obj.userData.groundPaintPass??.5),wire:false,noStroke:true});
    }
    return;
   }
   let selected=false;
   const focus=scene.userData.focus;
   if(focus)for(let parent:T.Object3D|null=obj;parent;parent=parent.parent)if(parent===focus){selected=true;break;}
   // A fixed cylindrical energy tank and its attached front instrument
   // plate share a local painter band; from its front the tank must never
   // overpaint its own physically forward-mounted plate. Rear-facing views
   // retain the normal enclosure occlusion and the label is backface culled.
   const tankDepth=obj.userData.tankDepth;
   const tankAnchor=tankDepth?-new T.Vector3(tankDepth.x,1.7,tankDepth.z).applyMatrix4(camera.matrixWorldInverse).z:0;
   const tankOrder=(points:T.Vector3[])=>{
    const near=eye.z>tankDepth.z+1.68,role=tankDepth.role;
    const base=role==='shell'?.03:role==='band'?-.03:role==='service'?(tankDepth.side*(eye.x-tankDepth.x)>1.62?-.11:.13):near?(role==='display'?-.20:-.14):.19;
    return tankAnchor+base+T.MathUtils.clamp((distance(points)-tankAnchor)*.012,-.025,.025);
   };
   if(obj.userData.display){
    const points=[[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(model));
    if(points.every(p=>p.z<near)&&new T.Vector3().setFromMatrixColumn(model,2).dot(points[0])<0)
     list.push({points,depth:tankDepth?tankOrder(points):distance(points)-.025,paint:'',pass:layer(obj.userData.floorPaint?(obj.userData.floorPaintPass??.61):1),wire:false,screen:obj.userData.display});
    return;
   }
   const material=(obj.userData.fallbackMaterial??obj.material) as T.MeshLambertMaterial;
   const base=material.color??new T.Color('#91a09f');
   const playerPart=!camera.userData.walkExternal&&(!!obj.parent?.userData.hand||!!obj.parent?.parent?.userData.hand||!!obj.parent?.parent?.parent?.userData.hand);
   const pass=playerPart?2:obj.userData.terrain?-1:layer(obj.userData.groundPuddle?.65:obj.userData.floorPaint?(obj.userData.floorPaintPass??.55):obj.userData.shell?0:1);
   const intensity=obj.userData.emissiveFixture?1:illumination;
   // A Canvas painter cannot compare a tall facade's average height with
   // a low door. For upright building faces use the same eye-height depth
   // datum. Their actual world-space depth then decides the layer, as in
   // WebGL, so wall paint cannot cover shutter bays when looking down.
   let cabInverse:T.Matrix4|undefined;
   // One broad rear-wall polygon cannot be depth-sorted against a tiny
   // surface-mounted fitting at a distant end. Slice only tagged park
   // rear faces and selected broad front faces in world X, with no extra
   // meshes or WebGL draw calls.
   const frontCuts=obj.userData.parkFrontCuts as number[]|undefined,railCuts=obj.userData.conveyorRailCuts as number[]|undefined,rearCuts=(railCuts??obj.userData.parkRearCuts) as number[]|undefined;
   const hoodGrid=obj.userData.hoodSurfaceGrid as {x:number[];z:number[]}|undefined,roofCuts=obj.userData.parkRoofCuts as {x:number[];z:number[]}|undefined,deckCuts=obj.userData.conveyorDeckCuts as {x:number[];z:number[]}|undefined,rollerCuts=obj.userData.conveyorRollerCuts as number[]|undefined,uprightCuts=obj.userData.conveyorUprightCuts as number[]|undefined;
   const slicedSurface=(shape:T.Vector3[],normal:T.Vector3)=>{
    if(!rearCuts&&!frontCuts&&!roofCuts&&!hoodGrid&&!deckCuts&&!rollerCuts&&!uprightCuts)return undefined;
    const wn=normal.clone().transformDirection(camera.matrixWorld),m=camera.matrixWorld.elements;
    const cut=(polys:T.Vector3[][],cuts:number[],axis:0|1|2)=>{
     const at=(v:T.Vector3)=>m[axis]*v.x+m[axis+4]*v.y+m[axis+8]*v.z+m[axis+12],out:T.Vector3[][]=[];
     const split=(poly:T.Vector3[],limit:number,greater:boolean)=>{
      const result:T.Vector3[]=[];for(let i=0;i<poly.length;i++){const u=poly[i],v=poly[(i+1)%poly.length],a=at(u)-limit,b=at(v)-limit,inside=greater?a>=-1e-8:a<=1e-8,next=greater?b>=-1e-8:b<=1e-8;if(inside)result.push(u);if(inside!==next)result.push(u.clone().lerp(v,a/(a-b)));}return result;
     };
     for(const poly of polys){const xs=poly.map(at),lo=Math.min(...xs),hi=Math.max(...xs);if(hi-lo<=.02){out.push(poly);continue;}const limits=[lo,...cuts.filter(x=>x>lo+1e-5&&x<hi-1e-5),hi];if(limits.length<3){out.push(poly);continue;}for(let i=0;i<limits.length-1;i++){const q=split(split(poly,limits[i],true),limits[i+1],false);if(q.length>=3)out.push(q);}}
     return out;
    };
    if(uprightCuts&&Math.abs(wn.y)<.95){const out=cut([shape],uprightCuts,1);return out.length>1?out:undefined;}
    if(rollerCuts&&wn.y>.20){const out=cut([shape],rollerCuts,2);return out.length>1?out:undefined;}
    if(hoodGrid&&wn.y>.95){const out=cut(cut([shape],hoodGrid.x,0),hoodGrid.z,2);return out.length>1?out:undefined;}
    if(hoodGrid&&Math.abs(wn.z)>.95){const out=cut([shape],hoodGrid.x,0);return out.length>1?out:undefined;}
    if(hoodGrid&&Math.abs(wn.x)>.95){const out=cut([shape],hoodGrid.z,2);return out.length>1?out:undefined;}
    if(roofCuts&&wn.y<-.95){const out=cut(cut([shape],roofCuts.x,0),roofCuts.z,2);return out.length>1?out:undefined;}
    if(roofCuts&&Math.abs(wn.z)>.95){const out=cut([shape],roofCuts.x,0);return out.length>1?out:undefined;}
    if(roofCuts&&Math.abs(wn.x)>.95){const out=cut([shape],roofCuts.z,2);return out.length>1?out:undefined;}
    if(deckCuts&&wn.y>.95){const out=cut(cut([shape],deckCuts.x,0),deckCuts.z,2);return out.length>1?out:undefined;}
    if(frontCuts&&(wn.z>.95||obj.userData.parkFrontMount&&Math.abs(wn.y)>.95)){const out=cut([shape],frontCuts,0);return out.length>1?out:undefined;}
    if(!rearCuts||(railCuts?Math.abs(wn.z)<.95&&(!obj.userData.conveyorGuard||wn.y<.95):wn.z>-.95))return undefined;
    const out=cut([shape],rearCuts,0);return out.length>1?out:undefined;
   };
   const facadeDepth=(points:T.Vector3[],normal:T.Vector3)=>{
    if(tankDepth)return tankOrder(points);
    // In A4, the large outer wall's average polygon depth can be
    // farther than some of the small heap triangles although the wall
    // really occludes them. Keep only this rigid stockyard's surfaces in
    // one local depth band: floor/far lip, contents, visible outer walls.
    const yard=obj.userData.stockyardDepth??obj.parent?.userData.stockyardDepth;
    if(yard){
     const anchor=-new T.Vector3(yard.x,2.56,yard.z).applyMatrix4(camera.matrixWorldInverse).z;
     const detail=T.MathUtils.clamp((distance(points)-anchor)*.018,-.105,.105);
     if(yard.role==='contents')return anchor+detail;
     if(yard.role==='base'){
      const wn=normal.clone().transformDirection(camera.matrixWorld);
      return anchor+(wn.y>.5?.20:-.16)+detail*.05;
     }
     if(yard.role==='rim'){
      const near=yard.side*(yard.axis==='x'?eye.x-yard.x:eye.z-yard.z)>(yard.axis==='x'?6.94:4.94);
      return anchor+(near?-.20:.16)+detail*.05;
     }
    }
    // A real open bin contains rubble below the rim. The depth of one
    // big side face is not comparable to individual rock face averages.
    // Sort only tagged meshes within this rigid cargo's local frame:
    // far walls -> contents -> near walls, preserving the normal scene pass.
    const role=obj.userData.cargoBinRole,group=obj.parent;
    if(role&&group){
     const binAnchor=obj.userData.cargoBinAnchor as [number,number,number]|undefined;
     const anchor=-(binAnchor?new T.Vector3(...binAnchor):group.getWorldPosition(new T.Vector3())).applyMatrix4(camera.matrixWorldInverse).z;
     const detail=T.MathUtils.clamp((distance(points)-anchor)*.018,-.035,.035);
     if(role==='floor')return anchor+.17+detail;
     if(role==='contents')return anchor+detail;
     if(role==='wall'){
      const localEye=eye.clone().applyMatrix4(group.matrixWorld.clone().invert());
      const outward=obj.userData.fleetCargoWallNormal?new T.Vector3().fromArray(obj.userData.fleetCargoWallNormal):Math.abs(obj.position.x)>Math.abs(obj.position.z)?new T.Vector3(Math.sign(obj.position.x),0,0):new T.Vector3(0,0,Math.sign(obj.position.z));
      const nearWall=localEye.sub(obj.position).dot(outward)>0;
      return anchor+(nearWall?-.11:.11)+detail;
     }
    }
    // XL utility cab and headboard are physically separated along Z.
    // Near the rear view the long cab triangles' mean depth can still
    // paint over the closer headboard. Bound only these tagged faces by
    // their common local separating plane, leaving other cargo and the
    // world in normal painter order.
    const utilRole=obj.userData.utilityHeadboard?'headboard':obj.parent?.userData.utilityCab?'cab':null;
    const utilRoot=obj.parent?.parent;
    if(utilRole&&utilRoot?.children.some(m=>m.visible&&m.children.some(c=>c.userData.utilityHeadboard))){
     const localEye=utilRoot.worldToLocal(eye.clone());
     if(localEye.z>.35&&localEye.z>Math.abs(localEye.x)*.55){
      const seam=utilRoot.localToWorld(new T.Vector3(0,.91,.04)).applyMatrix4(camera.matrixWorldInverse),d=-seam.z;
      if(utilRole==='cab')return Math.max(distance(points),d+.04);
      return Math.min(distance(points),d);
     }
    }
    const guard=obj.userData.conveyorGuard;
    if(guard&&guard.side*(eye.z-guard.z)<=0)return distance(points);
    // Low hardware fixed to an actual machine hood shares its small
    // local X/Z cells. The true height decides the order within a cell,
    // rather than allowing the broad roof to hide a narrow grille fin.
    if(hoodGrid){const hoodNormal=facadeWorldNormal.copy(normal).transformDirection(camera.matrixWorld);
     let xx=0,yy=0,zz=0;for(const p of points){const v=facadeVertex.copy(p).applyMatrix4(camera.matrixWorld);xx+=v.x;yy+=v.y;zz+=v.z;}
     const cell=(cuts:number[],v:number)=>{const step=cuts[1]-cuts[0],start=cuts[0]-step;return start+(Math.floor((v-start)/step)+.5)*step;};
     return -facadeVertex.set(cell(hoodGrid.x,xx/points.length-hoodNormal.x*1e-6),yy/points.length,cell(hoodGrid.z,zz/points.length-hoodNormal.z*1e-6)).applyMatrix4(camera.matrixWorldInverse).z;
    }
    if(!obj.userData.architectureSurface)return distance(points);
    const wn=facadeWorldNormal.copy(normal).transformDirection(camera.matrixWorld);
    if(roofCuts||obj.userData.parkRoofFeature)return distance(points);
    if(Math.abs(wn.y)>.15&&!obj.userData.parkFrontMount)return distance(points);
    // Small door/window panels and the matching broad wall slice are
    // fixed at slightly different Z planes. Use their shared bay centre
    // for horizontal depth so the wall cannot hide its own fittings.
    if(frontCuts&&(wn.z>.95||obj.userData.parkFrontMount)&&frontCuts.length>1){
     let xx=0,zz=0;for(const p of points){const v=facadeVertex.copy(p).applyMatrix4(camera.matrixWorld);xx+=v.x;zz+=v.z;}
     const width=frontCuts[1]-frontCuts[0],start=frontCuts[0]-width,cell=start+(Math.floor((xx/points.length-start)/width)+.5)*width;
     return -facadeVertex.set(cell,eye.y,zz/points.length).applyMatrix4(camera.matrixWorldInverse).z;
    }
    // Cab trim is on one small, rigid vertical panel. Use the same
    // lateral datum on each face so a wide gasket cannot conceal one
    // windshield or headlamp merely because the camera is oblique.
    const anchor=obj.userData.fleetCabDepth;
    const inv=anchor===undefined?null:(cabInverse??=obj.matrixWorld.clone().invert());
    const localNormal=inv?facadeLocalNormal.copy(wn).transformDirection(inv):null;
    // Preserve the exact previous transform sequence and point order;
    // no new vector per facade corner and no repeated per-face inverse.
    let sum=0;
    for(const p of points){
     const v=facadeVertex.copy(p).applyMatrix4(camera.matrixWorld);
     if(inv&&localNormal){v.applyMatrix4(inv);if(Math.abs(localNormal.z)>.93)v.x=0;else if(Math.abs(localNormal.x)>.93)v.z=anchor;v.applyMatrix4(obj.matrixWorld);}
     v.y=eye.y;sum+=v.applyMatrix4(camera.matrixWorldInverse).z;
    }
    return -sum/points.length;
   };
   if(realCanvas&&obj.userData.stableFaces&&box.index){
    // Stable box fragments contain explicit four-vertex rectangles.
    // Keep a rectangle intact in the painter pass. Sorting its two
    // triangles separately can reveal a triangular seam on a fascia
    // when another surface is nearly parallel to the view direction.
    const verts=box.getAttribute('position'),colors=box.getAttribute('color'),normals=box.getAttribute('normal');
    const projected=this.projectVertices(obj,verts,model);
    // Rollers have a highly non-uniform axial scale. Their chamfer
    // normals require inverse-transpose, not a transformed direction;
    // otherwise the painter culls legitimately visible curved facets.
    const normalMatrix=obj.userData.scaledRollerNormals?new T.Matrix3().getNormalMatrix(model):undefined;
    for(let i=0;i<verts.count;i+=4){
     const shape=[projected[i],projected[i+1],projected[i+2],projected[i+3]];
     const ni=new T.Vector3().fromBufferAttribute(normals,i);if(normalMatrix)ni.applyNormalMatrix(normalMatrix);else ni.transformDirection(model);
     if(ni.dot(shape[0])>=0||shape.every(v=>v.z>near))continue;
     if(shape[1].clone().sub(shape[0]).cross(shape[2].clone().sub(shape[0])).dot(ni)<0)shape.reverse();
     const slices=rearCuts||frontCuts||roofCuts||hoodGrid||deckCuts||rollerCuts||uprightCuts?slicedSurface(shape,ni):undefined;
     if(slices){
      const whole=clip(shape);if(whole.length<3)continue;
      const shade=.66+.29*Math.max(0,ni.dot(light));
      const paint=ink.setRGB(colors.getX(i),colors.getY(i),colors.getZ(i)).multiplyScalar(shade*intensity).lerp(gold,selected?.68:0).lerp(fogColor,fogAt(facadeDepth(whole,ni))).getStyle();
      for(const slice of slices){const points=clip(slice);if(points.length<3)continue;list.push({points,depth:facadeDepth(points,ni),paint,pass,wire:false,noStroke:false});}
     }else{
      const points=clip(shape);if(points.length<3)continue;
      const d=facadeDepth(points,ni),shade=.66+.29*Math.max(0,ni.dot(light));
      const paint=ink.setRGB(colors.getX(i),colors.getY(i),colors.getZ(i)).multiplyScalar(shade*intensity).lerp(gold,selected?.68:0).lerp(fogColor,fogAt(d)).getStyle();
      list.push({points,depth:d,paint,pass,wire:false,noStroke:true});
     }
    }
    return;
   }
   if(realCanvas&&obj.userData.fallbackMaterial&&box.index){
    const cameraCenter=center.clone().applyMatrix4(model),depth=-cameraCenter.z;
    const alwaysDetail=obj.userData.flatSign||obj.userData.lowPolySilhouette;
    let detail=!!alwaysDetail;
    if(!alwaysDetail){
     const distance2=cameraCenter.lengthSq();
     // Most visible parts are far outside the transition band. Skip
     // shape-size and hysteresis work there; compare squared ranges.
     if(distance2<29*29)detail=true;
     else if(distance2>=39*39)detail=false;
     else{
      const previous=this.meshDetail.get(obj);
      // Keep geometry across a 6m hysteresis band so slight movement
      // does not alternate a machine between shape and solid block.
      // Larger recognisable machines merit a slightly wider range;
      // small fittings remain on the old distance budget.
      const extent2=Math.max(sz.x*sz.x*(p[0]*p[0]+p[1]*p[1]+p[2]*p[2]),sz.y*sz.y*(p[4]*p[4]+p[5]*p[5]+p[6]*p[6]),sz.z*sz.z*(p[8]*p[8]+p[9]*p[9]+p[10]*p[10]));
      const range=extent2>=1.25*1.25?36:32;
      const threshold=previous===undefined?range:previous?range+3:range-3;
      detail=distance2<threshold*threshold;
     }
     this.meshDetail.set(obj,detail);
    }
    if(detail){
     const v=box.getAttribute('position'), col=box.getAttribute('color'), index=box.index.array;
     const view=this.projectVertices(obj,v,model);
     for(let j=0;j<index.length;j+=3){
      const i=index[j],p=view[i],q=view[index[j+1]],r=view[index[j+2]];
      n.subVectors(q,p).cross(e.subVectors(r,p));
      if(n.dot(p)>=0||p.z>near&&q.z>near&&r.z>near)continue;
      const points=clip([p,q,r]);if(points.length<3)continue;
      const d=obj.userData.flatSign?depth:facadeDepth(points,n),shade=obj.userData.flatSign?1:.66+.29*Math.max(0,n.normalize().dot(light));
      const paint=(col?ink.setRGB(col.getX(i),col.getY(i),col.getZ(i)):ink.copy(base)).multiplyScalar(shade*intensity).lerp(gold,selected?.68:0).lerp(fogColor,fogAt(d)).getStyle();
      list.push({points,depth:d,paint,pass,wire:false});
     }
     return;
    }
   }
   let cv=this.previousCornerViews.get(obj);
   if(!cv)cv=Array.from({length:8},()=>new T.Vector3());
   this.cornerViews.set(obj,cv);
   for(let i=0;i<a.length;i++){const [x,y,z]=a[i];cv[i].set(x*sz.x,y*sz.y,z*sz.z).add(center).applyMatrix4(model);}
   for(let k=0;k<6;k++){
    if(obj.userData.terrain&&k!==4)continue;
    const shape=sides[k].map(i=>cv[i]), origin=shape[0];
    const normal=shape[1].clone().sub(origin).cross(shape[2].clone().sub(origin));
    if(normal.dot(origin)>=0&&!material.wireframe)continue;
    const slices=rearCuts||frontCuts||roofCuts||hoodGrid||deckCuts||uprightCuts?slicedSurface(shape,normal):undefined;
    if(slices){
     const whole=clip(shape);if(whole.length<3)continue;
     const paint=ink.copy(base).multiplyScalar(shadow[k]*intensity).lerp(gold,selected?.68:0).lerp(fogColor,obj.userData.terrain?.08:fogAt(facadeDepth(whole,normal))).getStyle();
     for(const slice of slices){const points=clip(slice);if(points.length<3)continue;list.push({points,depth:facadeDepth(points,normal),paint,pass,wire:material.wireframe===true});}
    }else{
     const points=clip(shape);if(points.length<3)continue;
     const depth=facadeDepth(points,normal);
     // Terrain tiles have identical world material. Per-tile mean fog made
     // large blue squares appear and disappear when the camera turned.
     // Use a stable slight haze for the continuous ground; foreground
     // buildings and other geometry retain their normal distance fog.
     const paint=ink.copy(base).multiplyScalar(shadow[k]*intensity).lerp(gold,selected?.68:0).lerp(fogColor,obj.userData.terrain?.08:fogAt(depth)).getStyle();
     list.push({points,depth,paint,pass,wire:material.wireframe===true});
    }
   }
  };
  visit(scene);
  // Low-cost projected ground illumination in the Canvas fallback.
  // Only nearby lit outdoor masts contribute; WebGL uses real point lights.
  if(realCanvas&&atmosphere&&!insideHall&&atmosphere.floodlightLevel>.025){
   const lampOn=atmosphere.floodlightLevel;
   const visible=(o:T.Object3D)=>{for(let p:T.Object3D|null=o;p;p=p.parent)if(!p.visible)return false;return true;};
   const lamps=(atmosphere.lamps as {pos:T.Vector3;area:number;parent:T.Object3D}[]).filter(l=>l.area>0&&visible(l.parent)).map(l=>({l,d:l.pos.distanceToSquared(eye)})).filter(v=>v.d<38*38).sort((a,b)=>a.d-b.d);
   for(const {l,d} of lamps)for(let j=0;j<16;j++){
    const radius=10.7-j*.58,points:T.Vector3[]=[];
    for(let i=0;i<18;i++){const angle=i*Math.PI/9;points.push(new T.Vector3(l.pos.x+radius*Math.cos(angle),.012,l.pos.z+radius*.78*Math.sin(angle)).applyMatrix4(camera.matrixWorldInverse));}
    const face=clip(points);if(face.length>=3)list.push({points:face,depth:distance(face),paint:'rgba(255,255,255,'+(.014*(.35+.9*j/15)*lampOn*(1-T.MathUtils.smoothstep(Math.sqrt(d),27,38))*atmosphere.lightStrength(l.area))+')',pass:.61,wire:false,noStroke:true});
   }
  }
  list.sort((a,b)=>a.pass-b.pass||b.depth-a.depth);
  // The Canvas fallback has no GPU reflection target. Reflect projected
  // silhouettes of the actual surrounding meshes through the ground plane
  // and clip them to puddle outlines. This uses the existing draw list,
  // not a second traversal of the scene or a synthetic mirror picture.
  const project=(p:T.Vector3)=>[w*.5-zoom*p.x/p.z,h*.5+zoom*p.y/p.z] as const;
  const path=(points:T.Vector3[])=>{for(let i=0;i<points.length;i++){const [x,y]=project(points[i]);if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.closePath();};
  let paintedWater=false;
  const paintWater=()=>{
   if(paintedWater||!water.length)return;paintedWater=true;
   const wet=atmosphere?.weather.wet??0;if(wet<=.02)return;
   const bounds=water.flatMap(f=>f.points.map(project));
   const minX=Math.max(0,Math.min(...bounds.map(p=>p[0]))),maxX=Math.min(w,Math.max(...bounds.map(p=>p[0]))),minY=Math.max(0,Math.min(...bounds.map(p=>p[1]))),maxY=Math.min(h,Math.max(...bounds.map(p=>p[1])));
   if(maxX<=minX||maxY<=minY)return;
   c.save();c.beginPath();for(const p of water)path(p.points);c.clip();
   // The wet floor retains a little of its underlying pavement color.
   c.globalAlpha=.72*wet;c.fillStyle=scene.background instanceof T.Color?scene.background.getStyle():'#71818b';c.fillRect(minX,minY,maxX-minX,maxY-minY);
   // Add a soft grazing-angle sky sheen, not a fixed solid blue decal.
   if(typeof c.createLinearGradient==='function'){
    const g=c.createLinearGradient(0,h*.35,0,h);
    g.addColorStop(0,'rgba(231,239,242,0.35)');g.addColorStop(.46,'rgba(167,189,202,0.14)');g.addColorStop(1,'rgba(40,66,79,0.14)');
    c.globalAlpha=wet;c.fillStyle=g;c.fillRect(minX,minY,maxX-minX,maxY-minY);
   }
   const mirrored:Face[]=[];const transform=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,new T.Matrix4().makeTranslation(0,2*WATER_Y,0)).multiply(new T.Matrix4().makeScale(1,-1,1)).multiply(camera.matrixWorld);
   // Mirroring the entire face list used to allocate and project every
   // eligible face before slicing off excess. Scan front-to-back and
   // bound actual transformations and fills; preserve nearby silhouettes.
   const me=camera.matrixWorld.elements;let considered=0;
   for(let i=list.length-1;i>=0;i--){
    const f=list[i];if((f.pass!==0&&f.pass!==1)||f.screen||f.wire||f.depth>36)continue;
    let above=false,below=false;
    for(const p of f.points){const y=me[1]*p.x+me[5]*p.y+me[9]*p.z+me[13];above||=y>=.12;below||=y<-.09;}
    if(!above||below)continue;
    if(++considered>900)break;
    const points=clip(f.points.map(p=>p.clone().applyMatrix4(transform)));if(points.length<3)continue;
    const screen=points.map(project);
    if(screen.every(p=>p[0]<minX)||screen.every(p=>p[0]>maxX)||screen.every(p=>p[1]<minY)||screen.every(p=>p[1]>maxY))continue;
    mirrored.push({...f,points,depth:distance(points)});
    if(mirrored.length>=240)break;
   }
   mirrored.sort((a,b)=>b.depth-a.depth);
   c.globalAlpha=.55*wet;
   for(const f of mirrored){c.beginPath();path(f.points);c.fillStyle=f.paint;c.fill();}
   c.globalAlpha=.13*wet;c.fillStyle='#354d59';c.fillRect(minX,minY,maxX-minX,maxY-minY);
   // Reflect the actual outdoor luminaires as soft white glints. Unlike a
   // painted highlight the position moves correctly with the camera.
   if(typeof c.createRadialGradient==='function'&&atmosphere?.floodlightLevel>.025){
    for(const l of atmosphere.lamps){
     if(l.area===0||l.pos.distanceToSquared(eye)>42**2)continue;
     let shown=true;for(let o:T.Object3D|null=l.parent;o;o=o.parent)if(!o.visible){shown=false;break;}if(!shown)continue;
     const p=l.pos.clone();p.y=2*WATER_Y-p.y;p.applyMatrix4(camera.matrixWorldInverse);
     if(p.z>=near)continue;const [x,y]=project(p),r=Math.min(20,Math.max(2,zoom*.18/-p.z));
     if(x+r<minX||x-r>maxX||y+r<minY||y-r>maxY)continue;
     const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,0.9)');g.addColorStop(1,'rgba(255,255,255,0)');
     c.globalAlpha=.8*wet*atmosphere.floodlightLevel;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
    }
   }
   c.restore();
  };
  for(const face of list){
   if(face.pass>.65)paintWater();
   if(face.screen){
    const canvas=face.screen;
    const [a,b,r,d]=face.points.map(p=>({x:w*.5-zoom*p.x/p.z,y:h*.5+zoom*p.y/p.z}));
    // Project both halves independently to keep all corners on the housing.
    for(const [origin,right,down,flip] of [[a,b,d,false],[r,d,b,true]] as const){
     c.save();c.beginPath();c.moveTo(origin.x,origin.y);
     const pad=1/Math.max(1,Math.min(Math.hypot(right.x-origin.x,right.y-origin.y),Math.hypot(down.x-origin.x,down.y-origin.y)));
     c.lineTo(right.x+pad*(right.x-origin.x),right.y+pad*(right.y-origin.y));
     c.lineTo(down.x+pad*(down.x-origin.x),down.y+pad*(down.y-origin.y));c.closePath();c.clip();
     c.transform((right.x-origin.x)/canvas.width,(right.y-origin.y)/canvas.width,
      (down.x-origin.x)/canvas.height,(down.y-origin.y)/canvas.height,origin.x,origin.y);
     if(flip){c.translate(canvas.width,canvas.height);c.rotate(Math.PI);}
     c.drawImage(canvas,0,0);c.restore();
    }
    continue;
   }
   c.beginPath();
   for(let i=0;i<face.points.length;i++){
    const p=face.points[i],z=-p.z,x=w*.5+zoom*p.x/z,y=h*.5-zoom*p.y/z;
    if(i)c.lineTo(x,y);else c.moveTo(x,y);
   }
   c.closePath();
   if(face.wire){c.strokeStyle=face.paint;c.stroke();}
   else{c.fillStyle=face.paint;c.fill();if(!face.noStroke){c.strokeStyle=face.paint;c.lineWidth=.45;c.stroke();}}
  }
  paintWater();
  if(realCanvas&&atmosphere)atmosphere.paintRain(c,w,h,camera);
 }
}
