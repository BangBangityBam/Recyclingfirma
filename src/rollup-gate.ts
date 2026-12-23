import * as T from 'three';

// The collision body stays independent. The visible shutter retracts into
// the header instead of translating a full-height slab through the roof.
const unit=new T.BoxGeometry(1,1,1),dark=new T.MeshLambertMaterial({color:0x344b54});
const pale=new T.MeshLambertMaterial({color:0x8da5a5}),rim=new T.MeshLambertMaterial({color:0xb5c7c3});
const steel=new T.MeshLambertMaterial({color:0x45616b});
const rollerGeometry=new T.CylinderGeometry(.5,.5,1,12).rotateX(Math.PI/2);
export class RollupGate{
 private readonly h:number;
 private readonly bottom:number;
 private readonly slats:T.Mesh[]=[];
 private readonly grip:T.Mesh;
 readonly header=new T.Group();
 readonly beacon=new T.Mesh(unit,new T.MeshBasicMaterial({color:0xc74935}));
 readonly reel=new T.Mesh(rollerGeometry,steel);
 constructor(readonly door:T.Mesh){
  this.h=door.scale.y;this.bottom=door.position.y-this.h/2;
  const W=door.scale.z,X=door.scale.x;
  door.name='Rolltor · beweglicher Behang';
  // Slightly raised seams use a constant world-space pitch as the opening
  // grows. Both approaches see the same slat edges, and no seam floats.
  for(let i=1;i<Math.ceil(this.h/.31);i++){
   const seam=new T.Mesh(unit,i%3===0?pale:dark);
   seam.name='Rolltor · Lamellenfuge';seam.scale.set(1.037,.018/this.h,.987);
   door.add(seam);this.slats.push(seam);
  }
  this.grip=new T.Mesh(unit,rim);this.grip.name='Rolltor · Abschlussleiste';
  this.grip.scale.set(1.10,.09/this.h,1);door.add(this.grip);
  this.header.name='Rolltor · Antrieb';this.header.position.set(door.position.x,this.bottom+this.h,door.position.z);
  door.parent!.add(this.header);
  const make=(x:number,y:number,z:number,w:number,h:number,d:number,material:T.Material)=>{
   const mesh=new T.Mesh(unit,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);this.header.add(mesh);return mesh;
  };
  // Fit the housing immediately below the existing wayfinding sign.
  make(0,.015,0,X+.18,.16,W+.08,dark);
  this.reel.scale.set(.17,.17,W*.97);this.reel.position.set(-X*.5-.085,.004,0);this.header.add(this.reel);
  for(const side of [-1,1]){
   make(0,.04,side*(W/2+.13),.43,.24,.25,steel);
   make(-X*.5-.09,.015,side*(W/2+.11),.18,.15,.12,pale);
  }
  this.beacon.position.set(-X*.5-.135,.005,W/2+.13);this.beacon.scale.set(.09,.092,.095);this.header.add(this.beacon);
  this.pose(0);
 }
 pose(t:number){
  t=T.MathUtils.clamp(t,0,1);
  const opening=this.h*T.MathUtils.smoothstep(t,0,1),left=this.h-opening;
  this.door.visible=left>1e-4;
  this.door.scale.y=Math.max(.0001,left);this.door.position.y=this.bottom+opening+left/2;
  for(const [i,seam] of this.slats.entries()){
   const y=(i+1)*.31;seam.visible=y+.009<left;
   if(seam.visible){seam.position.y=y/left-.5;seam.scale.y=.018/left;}
  }
  this.grip.visible=left>.09;
  if(this.grip.visible){this.grip.position.y=.045/left-.5;this.grip.scale.y=.09/left;}
  this.beacon.material.color.setHex(t>=1?0x51df9d:t>0?0xffca45:0xd65b44);
  this.reel.rotation.z=opening/.085;
 }
}
