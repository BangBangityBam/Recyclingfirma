import * as T from 'three';
// An uninterrupted terrain silhouette beneath all buildings, roads, and lots.
// The accessible ground's original collision planes remain unchanged; this
// low landscape fills the otherwise sky-coloured gaps visible over a fence.
export const TERRAIN={minX:-180,maxX:1460,minZ:-500,maxZ:405,top:-.425};
export function landscape(scene:T.Scene,webgl:boolean){
 const w=TERRAIN.maxX-TERRAIN.minX,d=TERRAIN.maxZ-TERRAIN.minZ;
 const material=new T.MeshLambertMaterial({color:0x879780});
 if(webgl){
  // Seamless muted turf/gravel mottling, not a flat green stripe around
  // the whole campus. Repeat a small procedural sheet across the land.
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d')!;
  g.fillStyle='#879780';g.fillRect(0,0,256,256);
  let seed=3297;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<85;i++){
   const x=rand()*256,y=rand()*256,r=10+rand()*22;
   for(const dx of [-256,0,256])for(const dz of [-256,0,256]){
    const grad=g.createRadialGradient(x+dx,y+dz,0,x+dx,y+dz,r);
    grad.addColorStop(0,i%3?'#4e69563a':'#b6b39958');grad.addColorStop(1,'#87978000');
    g.fillStyle=grad;g.fillRect(x+dx-r,y+dz-r,2*r,2*r);
   }
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(w/22,d/22);
  material.map=map;material.color.set(0xffffff);
 }
 const land=new T.Mesh(new T.BoxGeometry(1,1,1),material);
 land.name='Durchgehendes Außengelände';land.scale.set(w,.18,d);
 land.position.set((TERRAIN.minX+TERRAIN.maxX)/2,TERRAIN.top-.09,(TERRAIN.minZ+TERRAIN.maxZ)/2);
 land.userData.shell=true;land.userData.terrain=true;scene.add(land);
 return land;
}
