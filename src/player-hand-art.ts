import * as T from 'three';

/** Closed chamfered loft, shared by all viewmodel pieces. No coincident face overlays. */
function roundedGeometry(){
 const points=[[-.32,-.50],[.32,-.50],[.50,-.32],[.50,.32],[.32,.50],[-.32,.50],[-.50,.32],[-.50,-.32]];
 const rings=[[-.5,.74],[-.35,1],[.35,1],[.5,.78]];
 const positions:number[]=[],indices:number[]=[];
 for(const [z,s] of rings)for(const [x,y] of points)positions.push(x*s,y*s,z);
 for(let i=0;i<3;i++)for(let j=0;j<8;j++){
  const a=i*8+j,b=i*8+(j+1)%8;indices.push(a,b,b+8,a,b+8,a+8);
 }
 for(let j=1;j<7;j++)indices.push(0,j+1,j,24,24+j,24+j+1);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}
const shape=roundedGeometry(), colors=new Map<number,{geometry:T.BufferGeometry; material:T.MeshLambertMaterial}>();
const rubber=0x303b43,back=0xe19a3f,grip=0x58676a,sleeve=0x304653,cuff=0x23343e,trim=0xaebbc0;
function part(parent:T.Object3D,name:string,color:number,x:number,y:number,z:number,w:number,h:number,l:number){
 let art=colors.get(color);
 if(!art){
  const geometry=shape.clone(),ink=new T.Color(color);
  geometry.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:32},()=>[ink.r,ink.g,ink.b]).flat(),3));
  art={geometry,material:new T.MeshLambertMaterial({color})};colors.set(color,art);
 }
 const mesh=new T.Mesh(art.geometry,art.material);
 mesh.name=name;mesh.position.set(x,y,z);mesh.scale.set(w,h,l);
 mesh.userData.fallbackMaterial=art.material;
 parent.add(mesh);return mesh;
}
// Integrate protection into the original closed loft. Separate raised
// knuckle strips/finger tips caused the software face painter to draw
// the underlying rubber through the small plates at shallow angles.
// Sculpt dorsal relief into the same mesh: one outer surface, no second
// intersecting shell, and no change to the articulated pivots.
type Protection='palm'|'knuckle'|'tip'|'cuff'|'thumb';
function protectionGeometry(kind:Protection){
 const body=shape.clone(),v=body.getAttribute('position');
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
  if(y>0&&kind!=='palm'&&kind!=='cuff'){
   // Smoothly chamfer the raised impact panel at the finger joints.
   // x/z dimensions stay fixed; the relief is entirely on the back.
   const middle=Math.max(0,1-Math.abs(z)*1.75),crown=Math.max(0,1-Math.abs(x)*1.20);
   const relief=kind==='knuckle'?.12:kind==='thumb'?.095:.08;
   v.setY(i,y+relief*middle*crown);
  }
 }
 body.computeVertexNormals();
 const g=body.toNonIndexed();body.dispose();
 const pos=g.getAttribute('position'),data:number[]=[],indices:number[]=[];
 const dark=new T.Color(rubber),orange=new T.Color(back),railing=new T.Color(grip),brace=new T.Color(cuff),silver=new T.Color(trim);
 for(let i=0;i<pos.count;i+=3){
  const a=new T.Vector3().fromBufferAttribute(pos,i),b=new T.Vector3().fromBufferAttribute(pos,i+1),c=new T.Vector3().fromBufferAttribute(pos,i+2);
  const centroid=a.clone().add(b).add(c).multiplyScalar(1/3);
  const n=b.sub(a).cross(c.sub(a)).normalize();
  let ink=dark;
  if(kind==='palm'){
   if(n.y>.42)ink=centroid.z>-.32&&centroid.z<.35?orange:railing;
   else if(n.y<-.6)ink=railing;
  }else if(kind==='cuff'){
   // One cuff with its reflective middle band painted into the loft.
   ink=n.y>-.30&&Math.abs(centroid.z)<.31?silver:brace;
  }else if(n.y>.44)ink=kind==='knuckle'&&Math.abs(centroid.z)<.32?orange:railing;
  for(let j=0;j<3;j++){data.push(ink.r,ink.g,ink.b);indices.push(i+j);}
 }
 g.setAttribute('color',new T.Float32BufferAttribute(data,3));g.setIndex(indices);
 g.computeBoundingBox();g.computeBoundingSphere();return g;
}
const protectionShapes=new Map<Protection,T.BufferGeometry>();
const protectionMaterial=new T.MeshLambertMaterial({vertexColors:true});
function protection(parent:T.Object3D,kind:Protection,name:string,x:number,y:number,z:number,w:number,h:number,l:number){
 let g=protectionShapes.get(kind);
 if(!g){g=protectionGeometry(kind);protectionShapes.set(kind,g);}
 const mesh=new T.Mesh(g,protectionMaterial);
 mesh.name=name;mesh.position.set(x,y,z);mesh.scale.set(w,h,l);
 mesh.userData.fallbackMaterial=protectionMaterial;parent.add(mesh);return mesh;
}
export function playerGlove(viewmodel:T.Group,side:number){
 const arm=new T.Group();arm.name=side<0?'Linker Arbeitshandschuh':'Rechter Arbeitshandschuh';
 arm.position.set(side*.285,-.10,.05);arm.rotation.x=-.14;arm.rotation.z=side*-.19;viewmodel.add(arm);
 const sleeveLink=part(viewmodel,'Ärmel-Verbindung',sleeve,0,0,0,.145,.135,.31);sleeveLink.visible=false;
 // Long rounded work-jacket sleeve continues behind the narrow cuff.
 const jacket=part(arm,'Arbeitsjacke',sleeve,0,-.066,.215,.151,.128,.41);jacket.rotation.x=.10;
 protection(arm,'cuff','Elastischer Bund',0,-.031,.066,.158,.107,.073);
 protection(arm,'palm','Handfläche mit Handrückenschutz',0,-.002,-.044,.141,.087,.158);
 // Four independent segmented digits, anchored to the existing curl group.
 const fingers=new T.Group();fingers.name='Finger';fingers.userData.hand=true;fingers.position.z=-.09;arm.add(fingers);
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.032*side,length=[.054,.071,.067,.052][j],w=[.029,.030,.029,.025][j];
  const digit=new T.Group();digit.name='Finger '+(j+1);digit.position.set(x,.004,-.009);digit.rotation.x=-.10;fingers.add(digit);
  protection(digit,'knuckle','Grundglied mit Knöchelschutz',0,0,-length*.24,w,.039,length*.63);
  const tip=new T.Group();tip.name='Fingerspitze';tip.position.z=-length*.48;tip.rotation.x=-.20;tip.userData.hand=true;digit.add(tip);
  protection(tip,'tip','Endglied mit Fingerschutz',0,0,-length*.27,w*.88,.034,length*.67);
 }
 const thumb=new T.Group();thumb.name='Daumen';thumb.userData.hand=true;thumb.position.set(-side*.057,-.013,-.024);thumb.rotation.y=side*.58;thumb.rotation.x=-.29;arm.add(thumb);
 part(thumb,'Daumenballen',rubber,-side*.004,0,-.020,.043,.052,.065);
 const tip=new T.Group();tip.position.z=-.046;tip.rotation.x=-.30;thumb.add(tip);
 protection(tip,'thumb','Daumenspitze mit Schutz',0,0,-.016,.032,.038,.043);
 return {arm,fingers,sleeveLink};
}
export function curlGloveDigits(fingers:T.Group){
 for(const digit of fingers.children){
  const tip=digit.getObjectByName('Fingerspitze');
  if(tip)tip.rotation.x=-.20+fingers.rotation.x*.58;
 }
}
