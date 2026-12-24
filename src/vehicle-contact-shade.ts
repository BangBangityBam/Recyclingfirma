import * as T from 'three';
// One tiny shared soft contact mask, not a moving shadow-map light. No
// physics shape and no dependence on DOM resources or synchronization.
const size=32,rgba=new Uint8Array(size*size*4);
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const r=Math.hypot((x+.5-size/2)/(size/2),(y+.5-size/2)/(size/2)),i=(y*size+x)*4;
 rgba[i]=17;rgba[i+1]=31;rgba[i+2]=43;rgba[i+3]=Math.round(78*Math.pow(Math.max(0,1-r*r),1.65));
}
const mask=/* @__PURE__ */new T.DataTexture(rgba,size,size,T.RGBAFormat);mask.colorSpace=T.SRGBColorSpace;mask.needsUpdate=true;
const material=/* @__PURE__ */new T.MeshBasicMaterial({map:mask,transparent:true,depthWrite:false});
const plane=/* @__PURE__ */new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
export function vehicleContactShade(parent:T.Object3D,w:number,d:number,feet:readonly {x:number;z:number}[]=[]){
 const mesh=new T.Mesh(plane,material);mesh.name='Fahrzeug · weicher Bodenkontakt';mesh.userData.groundContactShadow=true;mesh.userData.fallbackMaterial=material;mesh.scale.set(w*.96,1,d*.91);mesh.userData.groundContactFeet=feet.map(f=>({x:f.x/mesh.scale.x,z:f.z/mesh.scale.z,rx:Math.min(.085,.50-Math.abs(f.x/mesh.scale.x)+.015),rz:Math.min(.042,.32/mesh.scale.z)}));mesh.position.y=.028;parent.add(mesh);return mesh;
}
