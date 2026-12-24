import {indicator} from './machine-motion';
import {roller,spin,hydraulicCylinder} from './round-motion';
import * as T from 'three';
import {factoryModel} from './factory-art';
import {cargoBounds} from './cargo-layout';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type Parcel={mesh:T.Object3D;material?:string};
export class PaperLine<TItem extends Parcel>{
 readonly capacity=3;
 readonly load:TItem[]=[];
 readonly root=new T.Group();
 readonly rollers:T.Mesh[]=[];
 private lamp;
 private drum=new T.Group();
 private readonly bundles:T.Group[]=[];
 elapsed=0;
 running=false;
 private readonly point:T.Vector3;
 constructor(scene:T.Scene,center:T.Vector3,box:Box){
  this.point=center.clone();scene.add(this.root);
  const x=center.x,z=center.z;
  factoryModel(this.root,'conveyor-long-stripe-sides',x-1.89,.36,z,2.67,.23,.84,0,0x436798);
  // Leave the original moving rollers exposed above the imported frame.
  for(const X of [x-1.0,x-2.76]){
   for(const side of [-1,1])factoryModel(this.root,'structure-short',X,.014,z+side*.31,.21,.44,.20,0,0x486b83);
  }
  for(const side of [-1,1]){
   box(this.root,x-1.9,.64,z+side*.44,2.65,.14,.08,0x418cb3);
  }
  for(let i=0;i<12;i++)this.rollers.push(roller(this.root,x-.62-i*.224,.67,z,.085,.72));
  box(this.root,x-3.44,.22,z,.67,.43,.93,0x395362);
  for(const side of [-1,1]){
   box(this.root,x-2.48,.87,z+side*.46,.23,.55,.11,0x254865);
   box(this.root,x-2.48,1.11,z+side*.46,.29,.12,.15,0xffb423);
  }
  // The powered compactor drum is intentional and now has a recognisable
  // safety frame, motor cabinet and a clean open feed beneath.
  box(this.root,x-2.48,1.34,z,.48,.13,1.02,0x254865);
  for(const side of [-1,1])box(this.root,x-2.48,1.05,z+side*.445,.46,.50,.07,0x385f80);
  box(this.root,x-2.48,.77,z+.525,.27,.13,.14,0xffb423);
  for(let i=0;i<this.capacity;i++){
   const bundle=new T.Group();bundle.name='Karton · gepresstes Auslaufprodukt';bundle.visible=false;this.root.add(bundle);this.bundles.push(bundle);
   // Layered, strapped cardboard, using the existing output lane.
   for(let layer=0;layer<4;layer++)box(bundle,0,.015+layer*.027,0,.28,.025,.40,layer%2?0xb98b56:0xcfa375);
   for(const x of [-.082,.082]){
    box(bundle,x,.112,0,.025,.004,.406,0x66584a);
    box(bundle,x,.055,.203,.025,.11,.004,0x66584a);
   }
  }
  this.root.name='Karton · Walzenpresse und Ausgabeband';
  this.root.add(this.drum);this.drum.position.set(x-2.48,1.08,z);
  roller(this.drum,0,0,0,.34,.80);
  // The bearing and motor housing are bolted to the safety frame. Only
  // the roller turns; the motor casing must never spin like a propeller.
  box(this.root,x-2.48,1.08,z+.56,.25,.25,.09,0x253847).name='Walzenmotor · Gehäuse';
  // Fixed circular bearing cover with a small coaxial hub, inside the
  // original motor's side envelope and separated from its spinning drum.
  const bearing=hydraulicCylinder(this.root,x-2.48,1.08,z+.621,.205,.032,0x879da6);bearing.rotation.x=Math.PI/2;bearing.name='Walzenmotor · Lagerdeckel';
  const hub=hydraulicCylinder(this.root,x-2.48,1.08,z+.643,.093,.018,0x415765);hub.rotation.x=Math.PI/2;hub.name='Walzenmotor · Nabe';
  box(this.root,x-2.48,1.20,z+.615,.225,.035,.023,0xffb423);
  for(const dx of [-.086,.086])for(const dy of [-.085,.085])box(this.root,x-2.48+dx,1.08+dy,z+.612,.026,.026,.02,0xb4c0c0);
  // The old lamp was almost buried within the lower support. Give it a
  // distinct protected front face below the drive and keep the indicator visible.
  this.lamp=indicator(this.root,x-2.48,.83,z+.589);
  this.lamp.lamp.name='Walzenpresse · Betriebsanzeige';
  for(const side of [-1,1]){
   box(this.root,x-1.84,.49,z+side*.433,1.28,.12,.035,0x334f63).name='Band · Seitenprofil';
   for(const dx of [-.53,.53])box(this.root,x-1.84+dx,.49,z+side*.462,.09,.075,.022,0x8398a0).name='Band · Lagerplatte';
   // Louvered access panels frame the exit cabinet below the stock path.
   box(this.root,x-3.44,.24,z+side*.473,.47,.25,.021,0x233b47).name='Walzenpresse · Wartungsklappe';
   for(let j=0;j<4;j++)box(this.root,x-3.44,.16+j*.047,z+side*.491,.34,.017,.015,0x788f98).name='Walzenpresse · Lüftungslamelle';
  }
  box(this.root,x+.66,.93,z+.38,.13,.09,.12,0xe5a756);
 }
 get full(){return this.load.length===this.capacity;}
 // Actual model bounds, not a fixed centre height: thin paper, cardboard
 // and accepted accidental mis-sorts all sit on the same roller surface.
 private parcelPose(i:number,fraction=0){
  const item=this.load[i],p=this.point.clone();
  const x=(i-1)*.34*(1-fraction)-fraction*3.21;
  const drop=.36*Math.max(0,(fraction-.88)/.12);
  if(!item)return p.add(new T.Vector3(x,0,0));
  const bounds=cargoBounds(item.mesh),size=bounds.getSize(new T.Vector3()),centre=bounds.getCenter(new T.Vector3());
  const yaw=size.x>size.z?Math.PI/2:0;
  item.mesh.rotation.set(0,yaw,0);centre.applyAxisAngle(new T.Vector3(0,1,0),yaw);
  // Only the rendering is compressed after passing through the drum.
  // The lower face remains on the actual belt, including after a reload.
  const squeeze=1-.58*T.MathUtils.smoothstep(fraction,.65,.84);
  item.mesh.scale.y=squeeze;
  return p.set(p.x+x-centre.x,.7125-bounds.min.y*squeeze-drop,p.z-centre.z);
 }
 slot(i:number){return this.parcelPose(i);}

 put(item:TItem){
  if(this.running||this.full||this.load.includes(item))return null;
  this.load.push(item);
  return this.slot(this.load.length-1);
 }
 start(settling:boolean){
  if(this.running||!this.load.length||settling)return false;
  this.elapsed=0;this.running=true;return true;
 }
 update(dt:number,play?:(key:string)=>void){
  this.lamp(this.running,!!this.load.length);
  if(!this.running)return [] as TItem[];
  const previous=this.elapsed;this.elapsed+=dt;
  this.drum.rotation.z+=dt*12;
  const lift=Math.max(...this.load.map((_,i)=>{
   const arrival=i*.22+1.18,t=this.elapsed-arrival;
   if(previous<arrival&&this.elapsed>=arrival)play?.('cardboard');
   return Math.max(0,1-Math.abs(t)/.19);
  }));
  let roof=.72;
  for(const w of this.rollers)spin(w,dt*27);
  for(const [i,item] of this.load.entries()){
   const fraction=Math.max(0,Math.min(1,(this.elapsed-i*.22)/1.53));
   item.mesh.position.copy(this.parcelPose(i,fraction));
   const bundle=this.bundles[i],packed=item.material==='paper'&&fraction>=.88;
   bundle.visible=packed;item.mesh.visible=!packed;
   if(packed)bundle.position.set(this.point.x+(i-1)*.34*(1-fraction)-fraction*3.21,.714-.36*Math.max(0,(fraction-.88)/.12),this.point.z);
   const bounds=cargoBounds(item.mesh),size=bounds.getSize(new T.Vector3());
   const halfX=Math.min(size.x,size.z)/2;
   if(Math.abs(item.mesh.position.x-this.drum.position.x)<halfX+.19)
    roof=Math.max(roof,item.mesh.position.y+bounds.max.y*item.mesh.scale.y);
  }
  this.drum.position.y=Math.max(1.08-.16*lift,roof+.17);
  if(this.elapsed<2.0)return [] as TItem[];
  this.drum.position.y=1.08;this.running=false;this.elapsed=0;
  const done=this.load.splice(0);for(const bundle of this.bundles)bundle.visible=false;for(const item of done)item.mesh.visible=true;this.lamp(false,false);return done;
 }
}
