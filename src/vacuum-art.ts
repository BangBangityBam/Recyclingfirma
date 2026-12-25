import * as T from 'three';
import {VACUUM_COLORS} from './vacuum';
const material=(color:number)=>new T.MeshLambertMaterial({color});
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>T.Mesh;
export function vacuumTool(parent:T.Object3D,box:Box){
 const root=new T.Group();root.name='Industriesauger · Materialtrennung';parent.add(root);
 const p=(x:number,y:number,z:number,w:number,h:number,d:number,c:number,name:string)=>{const m=box(root,x,y,z,w,h,d,c);m.name=name;return m;};
 const tube=(radius:number,length:number,color:number,x:number,y:number,z:number)=>{
  const m=new T.Mesh(new T.CylinderGeometry(radius,radius,length,12),material(color));m.rotation.x=Math.PI/2;m.position.set(x,y,z);root.add(m);return m;
 };
 const ring=(outer:number,inner:number,depth:number,color:number,y:number,z:number)=>{
  const shape=new T.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);
  const hole=new T.Path();hole.absarc(0,0,inner,0,Math.PI*2,true);shape.holes.push(hole);
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:12});const m=new T.Mesh(g,material(color));m.position.set(0,y,z);root.add(m);return m;
 };
 const dark=0x223238,steel=0x6c7a7b,yellow=0xdba147,teal=0x478c87;
 p(0,.045,.025,.255,.24,.42,dark,'Motorblock');
 p(0,.075,.025,.266,.22,.35,teal,'Motorgehäuse');
 p(0,.173,.05,.244,.035,.25,steel,'Kantenschutz');
 p(0,-.087,.025,.23,.035,.40,yellow,'Stoßschutz');
 tube(.106,.245,steel,0,.035,-.25).name='Saugrohr';
 ring(.142,.095,.044,yellow,.035,-.407).name='Breiter Saugeinlass';
 tube(.095,.025,0x14191c,0,.035,-.365).name='Dunkle Ansaugöffnung';
 for(const side of [-1,1])for(let i=0;i<5;i++)p(side*.138,.076,-.087+i*.034,.014,.072,.015,dark,'Motorkühlung');
 p(.087,-.105,.15,.083,.155,.074,dark,'Hinterer Haltegriff');
 p(-.093,-.105,-.16,.08,.11,.16,dark,'Vorderer Stützgriff');
 p(0,.187,.025,.185,.014,.15,dark,'Materialwähler');
 VACUUM_COLORS.map((c,i)=>p((i-1.5)*.044,.198,.025,.032,.012,.042,c,'Materialanzeige'));
 const pointer=p(-.066,.211,.061,.027,.013,.015,0xc5f5af,'Ausgewähltes Material');
 const fill=Array.from({length:10},(_,i)=>p((i-4.5)*.019,.198,-.035,.014,.012,.022,0x2f4545,'Tankfüllstand'));
 const led=p(.139,.12,.118,.014,.035,.033,0x59726d,'Betriebsanzeige');
 const fullMat=material(0x78edb8),emptyMat=material(0x2f4545),onMat=material(0x7eedbb),offMat=material(0x59726d);
 let previous='';
 return {root,sync:(mode:number,count:number,capacity:number,active:boolean)=>{
  const n=Math.floor(count/Math.max(1,capacity)*10),key=mode+':'+n+':'+active;
  if(key===previous)return;previous=key;pointer.position.x=(mode-1.5)*.044;
  fill.forEach((m,i)=>m.material=i<n?fullMat:emptyMat);
  led.material=active?onMat:offMat;
 }};
}
export function vacuumSack(parent:T.Object3D,box:Box){
 // An angular tied black plastic bag. Stable box collision from its actual
 // geometry, with multiple folds and a gathered neck (not a smooth capsule).
 const shape=new T.LatheGeometry([
  new T.Vector2(0,-.28),new T.Vector2(.25,-.28),new T.Vector2(.32,-.21),
  new T.Vector2(.33,.01),new T.Vector2(.29,.16),new T.Vector2(.17,.24),
  new T.Vector2(.068,.275),new T.Vector2(.075,.31),new T.Vector2(0,.32)
 ],10);
 const bag=new T.Mesh(shape,new T.MeshLambertMaterial({color:0x202629,flatShading:true}));bag.scale.z=.86;bag.name='Schwarzer Materialsack';parent.add(bag);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3;
  const fold=box(parent,Math.sin(a)*.288,-.04,Math.cos(a)*.248,.032,.39,.015,0x30383b);fold.rotation.y=a;fold.rotation.z=(i%2?.13:-.13);
 }
 const tie=box(parent,0,.29,0,.16,.046,.14,0x101619);tie.name='Sackverschluss';
 const tab=box(parent,0,.2,.13,.12,.053,.047,0xb8d1d7);tab.name='Materialkennzeichnung';
 return tab;
}
