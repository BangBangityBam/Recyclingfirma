import * as T from 'three';
import {CargoLayout} from './cargo-layout';
import {factoryModel} from './factory-art';
type Freight={volume:number,mesh:T.Object3D};
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export class Cart<S extends Freight> {
 readonly root=new T.Group();
 capacity=10;
 readonly tray:T.Mesh;
 readonly cargo:S[]=[];
 readonly wheels:T.Group[]=[];
 private readonly casterForks:T.Group[]=[];
 private readonly casterRadius=.09;
 pushing=false;
 readonly handle=new T.Vector3();
 private cargoLayout=new CargoLayout();
 constructor(scene:T.Scene,shape:Shape){
  const green=0x709d65, dark=0x2e4440, rubber=0x292f32;
  this.root.position.set(8.15,0,4.35);this.root.rotation.y=-.25;this.root.visible=false;scene.add(this.root);
  shape(this.root,0,.31,0,1.05,.14,1.36,green);
  // Recessed galvanized underframe and corner protection stay below the
  // cargo floor. No obstruction is added to the existing packing volume.
  for(const x of [-.39,.39]){
   shape(this.root,x,.226,0,.115,.085,1.24,dark);
   for(const z of [-.49,.48])shape(this.root,x,.231,z,.25,.095,.27,0x536b6b);
  }
  for(const z of [-.53,.53])shape(this.root,0,.215,z,.77,.09,.12,0x344d4c);
  for(const z of [-.66,.66])shape(this.root,0,.30,z,1.04,.095,.065,0x243d40);
  for(const side of [-1,1]){
   shape(this.root,side*.50,.36,.0,.07,.04,1.35,0xc3d1b9);
   for(const z of [-.50,.50])shape(this.root,side*.53,.36,z,.045,.14,.16,0x39674f);
  }
  this.tray=shape(this.root,0,.43,.24,.81,.07,.63,0xacba6d);this.tray.visible=false;
  for(const x of [-.52,.52])shape(this.root,x,.50,0,.075,.28,1.39,dark);
  shape(this.root,0,.53,-.66,1.05,.29,.07,green);
  for(const x of [-.43,.43])shape(this.root,x,.65,.69,.076,.68,.076,dark);
  // Use separate end grips, not two nearly coplanar bars occupying
  // the same space. The dark centre sleeve meets each end exactly.
  shape(this.root,0,.985,.74,.63,.091,.093,0x34494a);
  for(const side of [-1,1])shape(this.root,side*.4,.985,.74,.17,.085,.087,green);
  for(const x of [-.32,.32])shape(this.root,x,.985,.74,.065,.099,.099,0x9eae9d);
  // Two small recesses give the wagon its characteristic factory-kit
  // visual language, but stay outside the cargo and handle zones.
  for(const x of [-.40,.40])factoryModel(this.root,'structure-yellow-high',x,.27,-.685,.12,.25,.05,0,0xf5bc45);
  for(const x of [-.43,.43])for(const z of [-.49,.48]){
   const mount=shape(this.root,x,.202,z,.15,.036,.17,0x758c87);mount.name='Lenkrollen-Befestigung';
   const w=new T.Group();w.rotation.order='YXZ';w.position.set(x,this.casterRadius,z);this.root.add(w);this.wheels.push(w);
   // Forks swivel about the vertical axis but do not tumble with the tyre.
   // The smaller industrial caster clears the underside of the old frame.
   const fork=new T.Group();fork.name='Lenkrollen-Gabel';fork.position.set(x,0,z);this.root.add(fork);this.casterForks.push(fork);
   shape(fork,0,.189,0,.21,.018,.095,0x708582);
   for(const side of [-1,1])shape(fork,side*.102,.14,0,.025,.10,.078,0x657b77);
   // The cylindrical tyre maintains ground contact as it turns. In the
   // Canvas renderer the vertex colour path also renders the actual circles.
   const cylinder=(radius:number,width:number,x:number,color:number)=>{
    const g=new T.CylinderGeometry(radius,radius,width,16);
    g.rotateZ(Math.PI/2);g.translate(x,0,0);
    const rgb=new T.Color(color),data=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<data.length;i+=3)rgb.toArray(data,i);
    g.setAttribute('color',new T.BufferAttribute(data,3));
    const material=new T.MeshLambertMaterial({color});
    const wheel=new T.Mesh(g,material);wheel.userData.fallbackMaterial=material;w.add(wheel);
   };
   cylinder(this.casterRadius,.17,0,rubber);cylinder(.042,.035,Math.sign(x)*.101,0x9ba6a2);
  }
 }
 setTray(active:boolean){this.tray.visible=active;this.capacity=active?12:10;}
 get volume(){return this.cargo.reduce((n,s)=>n+s.volume,0);}
 receive(s:S){
  if(this.cargo.includes(s)||this.volume+s.volume>this.capacity)return false;
  this.cargo.push(s);return true;
 }
 ship(accept:(s:S)=>boolean){
  const count=this.cargo.length;
  for(const s of [...this.cargo])if(accept(s))this.cargo.splice(this.cargo.indexOf(s),1);
  return count-this.cargo.length;
 }
 update(pos:T.Vector3,yaw:number,dist:number,space:(x:number,z:number,yaw:number)=>boolean){
  if(this.pushing){
   const desired=new T.Vector3(Math.sin(-yaw)*1.42,0,-Math.cos(yaw)*1.42).add(pos);
   // Sweep the complete rectangle through intermediate translations and turns
   // so a quick mouse turn cannot leap over a prop between accepted poses.
   const turn=Math.atan2(Math.sin(yaw-this.root.rotation.y),Math.cos(yaw-this.root.rotation.y));
   const distance=Math.hypot(desired.x-this.root.position.x,desired.z-this.root.position.z);
   const checks=Math.max(1,Math.ceil((distance+Math.abs(turn)*.96)/.13));
   let clear=true;
   for(let i=1;i<=checks&&clear;i++){
    const t=i/checks;
    clear=space(T.MathUtils.lerp(this.root.position.x,desired.x,t),T.MathUtils.lerp(this.root.position.z,desired.z,t),this.root.rotation.y+turn*t);
   }
   if(clear){
    const oldYaw=this.root.rotation.y;
    const dx=desired.x-this.root.position.x,dz=desired.z-this.root.position.z;
    // Each caster rolls along its own actual path, even when the player
    // sidesteps or turns in place. Keep the nearest equivalent wheel axis
    // when reversing, rather than flicking the caster around by 180°.
    if(Math.hypot(dx,dz)<.65)for(const w of this.wheels){
     const u=w.position.x,v=w.position.z;
     const wx=dx+Math.cos(yaw)*u+Math.sin(yaw)*v-Math.cos(oldYaw)*u-Math.sin(oldYaw)*v;
     const wz=dz-Math.sin(yaw)*u+Math.cos(yaw)*v+Math.sin(oldYaw)*u-Math.cos(oldYaw)*v;
     const length=Math.hypot(wx,wz);
     if(length<1e-5)continue;
     const target=Math.atan2(-wx,-wz)-yaw;
     const difference=Math.atan2(Math.sin(target-w.rotation.y),Math.cos(target-w.rotation.y));
     const reverse=Math.abs(difference)>Math.PI/2;
     w.rotation.y+=reverse?difference-Math.sign(difference)*Math.PI:difference;
     w.rotation.x=(w.rotation.x+(reverse?length:-length)/this.casterRadius)%(Math.PI*2);
    }
    this.root.position.copy(desired);this.root.rotation.y=yaw;
   }else{
    this.sync();return false;
   }
  }
  this.sync();return true;
 }
 sync(){
  this.casterForks.forEach((fork,i)=>fork.rotation.y=this.wheels[i].rotation.y);
  this.root.updateMatrixWorld(true);
  const raised=this.tray.visible?[{minX:-.405,maxX:.405,minZ:-.075,maxZ:.555,top:.465}]:[];
  for(const p of this.cargoLayout.arrange(this.cargo,{minX:-.47,maxX:.47,minZ:-.61,maxZ:.64,floor:.38},raised)){
   p.mesh.position.copy(this.root.localToWorld(new T.Vector3(p.x,p.y,p.z)));
   p.mesh.rotation.set(0,this.root.rotation.y+p.yaw,0);
  }
  this.handle.copy(this.root.position).add(new T.Vector3(0,.78,0));
 }
}
