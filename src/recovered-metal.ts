import * as T from 'three';

// Indexed turned parts. The profile closes around the bore, with no
// hidden internal caps. Storage instances share one profile per kind.
type Ring=[radius:number,y:number,paint:number,toothed?:boolean];
const ink=0x19374d,zinc=0xbde5ec,honey=0xffaa28,brass=0xcb5d19,sea=0x0caaa2;
function turned(rings:Ring[],n:number){
 const xyz:number[]=[],rgb:number[]=[],index:number[]=[];
 rings.forEach(([radius,y,paint,teeth],j)=>{
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,r=teeth&&[1,2].includes(i%4)?radius*.77:radius;
   xyz.push(r*Math.cos(a),y,r*Math.sin(a));
   rgb.push(...new T.Color(paint).toArray());
   const k=j*n,l=(j+1)%rings.length*n,q=(i+1)%n;
   index.push(k+i,l+i,k+q,k+q,l+i,l+q);
  }
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setIndex(index);g.computeVertexNormals();
 return g;
}
function metal(kind:number){
 switch(kind){
 case 0:return turned([[.5,-.33,brass,true],[.5,.33,honey,true],[.31,.39,honey],[.24,.5,zinc],[.145,.5,ink],[.145,-.5,ink],[.24,-.5,brass],[.31,-.39,brass]],24).scale(1,1,1/Math.cos(Math.PI/12));
 case 1:return turned([[.5,-.5,ink],[.5,-.26,zinc],[.28,-.21,ink],[.27,.24,zinc],[.45,.3,sea],[.45,.5,zinc],[.18,.5,ink],[.18,-.5,ink]],12);
 case 2:return turned([[.5,-.5,ink],[.5,-.29,sea],[.4,-.23,sea],[.4,.23,sea],[.5,.29,sea],[.5,.5,zinc],[.29,.5,sea],[.29,-.5,ink]],12).rotateZ(Math.PI/2);
 case 4:{
  // Swept quarter bend with an inner wall and two rolled lips.
  const p:number[]=[],rgb:number[]=[],indices:number[]=[];
  const profile=[[0,.36,zinc],[.12,.36,honey],[.14,.29,ink],[.48,.29,0x368abd],[.79,.29,0x4eaed6],[1.1,.29,0x368abd],[1.43,.29,ink],[1.45,.36,honey],[Math.PI/2,.36,zinc],[Math.PI/2,.202,ink],[.79,.202,ink],[0,.202,ink]];
  profile.forEach(([a,r,c],j)=>{
   for(let i=0;i<8;i++){
    const b=i*Math.PI/4,d=.64+r*Math.cos(b);
    p.push(d*Math.cos(a)-.5,Math.sin(b)*r/.72,d*Math.sin(a)-.5);
    rgb.push(...new T.Color(c).toArray());
    const u=j*8,v=(j+1)%profile.length*8,t=(i+1)%8;
    indices.push(u+i,u+t,v+i,v+i,u+t,v+t);
   }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
 }
 }
}

const inventory=new Map<string,T.BufferGeometry>();
export function storedMetal(name:string){
 const id=['cog-a','piston-thin-round','machine-connection-hole','','pipe-large-bend'].findIndex(k=>k&&name==='Kenney Factory Kit / '+k);
 if(id<0)return;
 if(!inventory.has(name))inventory.set(name,metal(id)!.translate(0,.5,0));
 return inventory.get(name);
}
