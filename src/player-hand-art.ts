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
const rubber=0x162f46,back=0xffac1b,grip=0x00b3ad,sleeve=0x107b97,cuff=0x16334b,trim=0xffedba;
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
// Use a single palm surface with a warm dorsal panel, rather than
// overlapping layers whose faces fight in the software painter.
function palmGeometry(){
 const g=shape.toNonIndexed(),pos=g.getAttribute('position');
 const data:number[]=[],indices:number[]=[];
 const dark=new T.Color(rubber),orange=new T.Color(back);
 for(let i=0;i<pos.count;i+=3){
  const a=new T.Vector3().fromBufferAttribute(pos,i),b=new T.Vector3().fromBufferAttribute(pos,i+1),c=new T.Vector3().fromBufferAttribute(pos,i+2);
  const n=b.sub(a).cross(c.sub(a)).normalize();
  const ink=n.y>.42?orange:dark;
  for(let j=0;j<3;j++){data.push(ink.r,ink.g,ink.b);indices.push(i+j);}
 }
 g.setAttribute('color',new T.Float32BufferAttribute(data,3));g.setIndex(indices);
 g.computeBoundingBox();g.computeBoundingSphere();return g;
}
const palmShape=palmGeometry(),palmMaterial=new T.MeshLambertMaterial({vertexColors:true});
export function playerGlove(viewmodel:T.Group,side:number){
 const arm=new T.Group();arm.name=side<0?'Linker Arbeitshandschuh':'Rechter Arbeitshandschuh';
 arm.position.set(side*.285,-.10,.05);arm.rotation.x=-.14;arm.rotation.z=side*-.19;viewmodel.add(arm);
 const sleeveLink=part(viewmodel,'Ärmel-Verbindung',sleeve,0,0,0,.145,.135,.31);sleeveLink.visible=false;
 // Long rounded work-jacket sleeve continues behind the narrow cuff.
 const jacket=part(arm,'Arbeitsjacke',sleeve,0,-.066,.215,.151,.128,.41);jacket.rotation.x=.10;
 part(arm,'Elastischer Bund',cuff,0,-.031,.066,.158,.107,.073);
 part(arm,'Reflexstreifen',trim,0,.025,.080,.128,.014,.025);
 {
  const rib=part(arm,'Stoßpolster',grip,0,.041,-.043,.064,.009,.062);
  rib.rotation.y=.24*side;
 }
 const palm=new T.Mesh(palmShape,palmMaterial);palm.name='Handfläche mit Handrückenschutz';
 palm.position.set(0,-.002,-.044);palm.scale.set(.141,.087,.158);palm.userData.fallbackMaterial=palmMaterial;arm.add(palm);
 // Four independent segmented digits, anchored to the existing curl group.
 const fingers=new T.Group();fingers.name='Finger';fingers.userData.hand=true;fingers.position.z=-.09;arm.add(fingers);
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.032*side,length=[.054,.071,.067,.052][j],w=[.029,.030,.029,.025][j];
  const digit=new T.Group();digit.name='Finger '+(j+1);digit.position.set(x,.004,-.009);digit.rotation.x=-.10;fingers.add(digit);
  part(digit,'Grundglied',rubber,0,0,-length*.24,w,.039,length*.63);
  part(digit,'Knöchelschutz',grip,0,.016,-length*.14,w*.84,.018,length*.35);
  const tip=new T.Group();tip.name='Fingerspitze';tip.position.z=-length*.48;tip.rotation.x=-.20;tip.userData.hand=true;digit.add(tip);
  part(tip,'Endglied',rubber,0,0,-length*.27,w*.88,.034,length*.67);
  part(tip,'Fingerschutz',grip,0,.013,-length*.26,w*.65,.014,length*.35);
 }
 const thumb=new T.Group();thumb.name='Daumen';thumb.userData.hand=true;thumb.position.set(-side*.057,-.013,-.024);thumb.rotation.y=side*.58;thumb.rotation.x=-.29;arm.add(thumb);
 part(thumb,'Daumenballen',rubber,-side*.004,0,-.020,.043,.052,.065);
 const tip=new T.Group();tip.position.z=-.046;tip.rotation.x=-.30;thumb.add(tip);
 part(tip,'Daumenspitze',rubber,0,0,-.016,.032,.038,.043);
 part(tip,'Daumenschutz',grip,0,.015,-.015,.025,.015,.025);
 return {arm,fingers,sleeveLink};
}
export function curlGloveDigits(fingers:T.Group){
 for(const digit of fingers.children){
  const tip=digit.getObjectByName('Fingerspitze');
  if(tip)tip.rotation.x=-.20+fingers.rotation.x*.58;
 }
}
