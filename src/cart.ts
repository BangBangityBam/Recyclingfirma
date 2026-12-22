import * as T from 'three';
type Freight={volume:number,mesh:T.Object3D};
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export class Cart<S extends Freight> {
 readonly root=new T.Group();
 capacity=10;
 readonly tray:T.Mesh;
 readonly cargo:S[]=[];
 readonly wheels:T.Group[]=[];
 pushing=false;
 readonly handle=new T.Vector3();
 constructor(scene:T.Scene,shape:Shape){
  const green=0x709d65, dark=0x2e4440, rubber=0x292f32;
  this.root.position.set(8.15,0,4.35);this.root.rotation.y=-.25;this.root.visible=false;scene.add(this.root);
  shape(this.root,0,.31,0,1.05,.14,1.36,green);
  this.tray=shape(this.root,0,.43,.24,.81,.07,.63,0xacba6d);this.tray.visible=false;
  for(const x of [-.52,.52])shape(this.root,x,.50,0,.075,.28,1.39,dark);
  shape(this.root,0,.53,-.66,1.05,.29,.07,green);
  for(const x of [-.43,.43])shape(this.root,x,.65,.69,.076,.68,.076,dark);
  shape(this.root,0,.985,.74,.97,.085,.087,green);
  for(const x of [-.43,.43])for(const z of [-.49,.48]){
   const w=new T.Group();w.position.set(x,.14,z);this.root.add(w);this.wheels.push(w);
   shape(w,0,0,0,.17,.28,.28,rubber).rotation.x=Math.PI/4;
   shape(w,0,0,0,.19,.24,.24,rubber);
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
 update(pos:T.Vector3,yaw:number,dist:number,space:(x:number,z:number)=>boolean){
  if(this.pushing){
   const desired=new T.Vector3(Math.sin(-yaw)*1.42,0,-Math.cos(yaw)*1.42).add(pos);
   if(space(desired.x,desired.z)){
    this.root.position.copy(desired);this.root.rotation.y=yaw;
    for(const w of this.wheels)w.rotation.x-=dist/.14;
   }else{
    this.sync();return false;
   }
  }
  this.sync();return true;
 }
 sync(){
  this.root.updateMatrixWorld(true);
  for(const [i,s] of this.cargo.entries()){
   const y=.56+Math.floor(i/6)*.20+(s.volume>=4?.22:0);
   s.mesh.position.copy(this.root.localToWorld(new T.Vector3(((i%3)-1)*.31,y,(Math.floor(i/3)%2)*.54-.27)));
   s.mesh.rotation.set(0,this.root.rotation.y+(i%2?.16:-.12),0);
  }
  this.handle.copy(this.root.position).add(new T.Vector3(0,.78,0));
 }
}
