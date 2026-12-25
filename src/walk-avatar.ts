import * as T from 'three';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
// A single lightweight worker body. It uses the actual first-person glove
// rig and equipment in external views, not a disconnected second tool.
export class WalkAvatar{
 readonly root=new T.Group();
 private legs:T.Group[]=[];
 private upperArms:T.Mesh[]=[];
 constructor(scene:T.Scene,box:Box){
  const r=this.root,coat=0x304653,navy=0x293945,skin=0xbc8867,helmet=0xe19a3f,trim=0xaebbc0;
  r.name='Spieler · Arbeitskleidung';r.visible=false;scene.add(r);
  box(r,0,1.16,.015,.49,.49,.30,coat).name='Arbeitsjacke';
  box(r,0,.947,.012,.495,.075,.31,0x25343e);
  // Reflective bands, inset zipper and small chest pockets echo the gloves.
  for(const s of [-1,1]){
   box(r,s*.135,1.225,-.143,.159,.10,.016,0x435b68);
   box(r,s*.145,1.055,-.144,.141,.026,.018,trim);
   box(r,s*.145,1.055,.174,.141,.026,.018,trim);
  }
  box(r,0,1.17,-.142,.021,.42,.016,0x263741);
  box(r,0,1.465,.008,.157,.12,.16,skin);
  box(r,0,1.60,.009,.245,.254,.233,skin).name='Kopf';
  box(r,0,1.732,.012,.28,.107,.25,helmet).name='Schutzhelm';
  box(r,0,1.69,-.018,.31,.034,.335,helmet);
  box(r,0,1.638,-.115,.20,.054,.016,0x485b64);
  for(const s of [-1,1]){
   box(r,s*.135,1.60,.012,.028,.055,.066,skin);
   const leg=new T.Group();leg.position.set(s*.126,.92,.008);r.add(leg);
   box(leg,0,-.20,0,.196,.40,.203,navy);
   box(leg,0,-.58,0,.169,.36,.184,navy);
   box(leg,0,-.85,-.043,.207,.135,.334,0x253743);
   box(leg,0,-.905,-.043,.21,.025,.338,0x18252e);this.legs.push(leg);
   const arm=box(r,s*.29,1.30,-.10,.143,.23,.150,coat);arm.name='Spieler · Oberärmel';this.upperArms.push(arm);
  }
 }
 update(pos:T.Vector3,yaw:number,phase:number,moving:boolean,airborne:boolean,gloves:readonly T.Group[]){
  this.root.position.copy(pos);this.root.rotation.y=yaw;this.root.updateWorldMatrix(true,false);
  for(let i=0;i<2;i++){
   const side=i===0?-1:1,leg=this.legs[i];
   leg.rotation.x=airborne?-.18*side:moving?Math.sin(phase+i*Math.PI)*.29:0;
   const shoulder=new T.Vector3(side*.267,1.37,0);
   // Real jacket cuff is on the original camera-attached arm. Extend a
   // matching upper sleeve to it from the visible shoulder at every pitch.
   const end=this.root.worldToLocal(gloves[i].localToWorld(new T.Vector3(0,-.065,.37)));
   const delta=end.clone().sub(shoulder),arm=this.upperArms[i];
   arm.position.copy(shoulder).lerp(end,.5);
   if(delta.lengthSq()>1e-8)arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());
   arm.scale.set(.143,Math.max(.075,delta.length()+.055),.150);
  }
 }
}
