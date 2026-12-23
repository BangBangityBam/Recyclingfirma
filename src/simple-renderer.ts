import * as T from 'three';
// Canvas fallback for browsers where a WebGL context cannot be created.
export class SimpleRenderer {
 domElement=document.createElement('canvas');
 private ctx=this.domElement.getContext('2d',{alpha:false})!;
 private width=1;
 private height=1;
 setSize(w:number,h:number,_style=false,scale=1){
  const scaled=Math.min(w,1360)*scale;
  this.width=Math.max(1,Math.floor(scaled));this.height=Math.max(1,Math.round(h*this.width/w));
  this.domElement.width=this.width;this.domElement.height=this.height;
 }
 render(scene:T.Scene,camera:T.PerspectiveCamera){
  const c=this.ctx,w=this.width,h=this.height;
  c.fillStyle=scene.background instanceof T.Color?scene.background.getStyle():'#637677';c.fillRect(0,0,w,h);
  scene.updateMatrixWorld();camera.updateMatrixWorld();
  const zoom=h/(2*Math.tan(T.MathUtils.degToRad(camera.fov*.5)));
  const gold=new T.Color(0xffcd20);
  type Face={screen?:HTMLCanvasElement,points:T.Vector3[],depth:number,paint:string,pass:number,wire:boolean;noStroke?:boolean};
  const list:Face[]=[];
  const a=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
  const sides=[[3,2,1,0],[4,5,6,7],[0,4,7,3],[5,1,2,6],[7,6,2,3],[0,1,5,4]];
  const shadow=[.68,.85,.72,.91,1.09,.63],near=-camera.near;
  const fogColor=new T.Color('#637677'), ink=new T.Color(), n=new T.Vector3(), e=new T.Vector3(), light=new T.Vector3(-.36,.79,.49);
  const realCanvas=typeof CanvasRenderingContext2D!=='undefined'&&c instanceof CanvasRenderingContext2D;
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
  scene.traverseVisible(obj=>{
   if(!(obj instanceof T.Mesh))return;
   if(!frustum.intersectsObject(obj))return;
   const box=(obj.geometry as T.BufferGeometry);
   if(!box.boundingBox)box.computeBoundingBox();
   if(!box.boundingBox)return;
   const b=box.boundingBox, sz=b.getSize(new T.Vector3()), center=b.getCenter(new T.Vector3());
   const model=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld);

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
    for(let i=0;i<cameraPolys.length;i++){
     const p=cameraPolys[i],view=p.points.map(v=>v.clone().applyMatrix4(model));
     if(view.every(v=>v.z>near)||view.every(v=>v.x> -v.z*ratio)||view.every(v=>v.x< v.z*ratio)||
      view.every(v=>v.y> -v.z*vertical)||view.every(v=>v.y< v.z*vertical))continue;
     const points=clip(view);if(points.length<3)continue;
     list.push({points,depth:-i,paint:p.paint,pass:.5,wire:false,noStroke:true});
    }
    return;
   }
   const selected=scene.userData.focus&&(obj===scene.userData.focus||obj.parent===scene.userData.focus);
   if(obj.userData.display){
    const points=[[-.5,.5],[.5,.5],[.5,-.5],[-.5,-.5]].map(([x,y])=>new T.Vector3(x,y,0).applyMatrix4(model));
    if(points.every(p=>p.z<near)&&new T.Vector3().setFromMatrixColumn(model,2).dot(points[0])<0)
     list.push({points,depth:distance(points)-.025,paint:'',pass:1,wire:false,screen:obj.userData.display});
    return;
   }
   const material=(obj.userData.fallbackMaterial??obj.material) as T.MeshLambertMaterial;
   const base=material.color??new T.Color('#91a09f');
   const playerPart=!!obj.parent?.userData.hand||!!obj.parent?.parent?.userData.hand||!!obj.parent?.parent?.parent?.userData.hand;
   const pass=playerPart?2:obj.userData.shell?0:1;
   if(realCanvas&&obj.userData.stableFaces&&box.index){
    // Stable box fragments contain explicit four-vertex rectangles.
    // Keep a rectangle intact in the painter pass. Sorting its two
    // triangles separately can reveal a triangular seam on a fascia
    // when another surface is nearly parallel to the view direction.
    const verts=box.getAttribute('position'),colors=box.getAttribute('color'),normals=box.getAttribute('normal');
    for(let i=0;i<verts.count;i+=4){
     const shape=Array.from({length:4},(_,j)=>new T.Vector3().fromBufferAttribute(verts,i+j).applyMatrix4(model));
     const ni=new T.Vector3().fromBufferAttribute(normals,i).transformDirection(model);
     if(ni.dot(shape[0])>=0||shape.every(v=>v.z>near))continue;
     if(shape[1].clone().sub(shape[0]).cross(shape[2].clone().sub(shape[0])).dot(ni)<0)shape.reverse();
     const points=clip(shape);if(points.length<3)continue;
     const d=distance(points),shade=.66+.29*Math.max(0,ni.dot(light));
     const paint=ink.setRGB(colors.getX(i),colors.getY(i),colors.getZ(i)).multiplyScalar(shade).lerp(gold,selected?.68:0).lerp(fogColor,fogAt(d)).getStyle();
     list.push({points,depth:d,paint,pass,wire:false,noStroke:true});
    }
    return;
   }
   if(realCanvas&&obj.userData.fallbackMaterial&&box.index){
    const depth=-center.clone().applyMatrix4(model).z;
    if(depth<32||obj.userData.flatSign){
     const v=box.getAttribute('position'), col=box.getAttribute('color'), index=box.index.array;
     const view=Array.from({length:v.count},(_,i)=>new T.Vector3(v.getX(i),v.getY(i),v.getZ(i)).applyMatrix4(model));
     for(let j=0;j<index.length;j+=3){
      const i=index[j],p=view[i],q=view[index[j+1]],r=view[index[j+2]];
      n.subVectors(q,p).cross(e.subVectors(r,p));
      if(n.dot(p)>=0||p.z>near&&q.z>near&&r.z>near)continue;
      const points=clip([p,q,r]);if(points.length<3)continue;
      const d=obj.userData.flatSign?depth:distance(points),shade=obj.userData.flatSign?1:.66+.29*Math.max(0,n.normalize().dot(light));
      const paint=ink.setRGB(col.getX(i),col.getY(i),col.getZ(i)).multiplyScalar(shade).lerp(gold,selected?.68:0).lerp(fogColor,fogAt(d)).getStyle();
      list.push({points,depth:d,paint,pass,wire:false});
     }
     return;
    }
   }
   const cv=a.map(([x,y,z])=>new T.Vector3(x*sz.x,y*sz.y,z*sz.z).add(center).applyMatrix4(model));
   for(let k=0;k<6;k++){
    const shape=sides[k].map(i=>cv[i]), origin=shape[0];
    const normal=shape[1].clone().sub(origin).cross(shape[2].clone().sub(origin));
    if(normal.dot(origin)>=0&&!material.wireframe)continue;
    const points=clip(shape);if(points.length<3)continue;
    const depth=distance(points);
    const paint=ink.copy(base).multiplyScalar(shadow[k]).lerp(gold,selected?.68:0).lerp(fogColor,fogAt(depth)).getStyle();
    list.push({points,depth,paint,pass,wire:material.wireframe===true});
   }
  });
  list.sort((a,b)=>a.pass-b.pass||b.depth-a.depth);
  for(const face of list){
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
 }
}
