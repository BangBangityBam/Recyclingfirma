import * as T from 'three';
import {fixedNameplate} from './station-nameplate';
import {hydraulicCylinder} from './round-motion';
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
// Consistent waist-high control furniture. The lever itself, labels and
// lamps read the saved machine state, not a decorative fake button.
export class IndustrialControl{
 readonly root=new T.Group();readonly arm=new T.Group();readonly grip:T.Mesh;
 private readonly onLight:T.Mesh<T.BoxGeometry,T.MeshBasicMaterial>;
 private readonly offLight:T.Mesh<T.BoxGeometry,T.MeshBasicMaterial>;
 private angle=0;private selected?:boolean;
 constructor(parent:T.Object3D,x:number,z:number,box:Box,label:string,readonly toggle:boolean){
  const root=this.root;root.name=label+' · Bedienhebel';root.position.set(x,0,z);parent.add(root);
  box(root,0,.045,0,.50,.09,.37,0x263e49);
  box(root,0,.46,0,.18,.80,.18,0x506d78);
  box(root,0,.84,0,.49,.23,.35,0x375763);
  box(root,0,.97,0,.41,.06,.31,0x95aeb5);
  for(const s of [-1,1]){
   fixedNameplate(root,label,0,.84,s*.182,.45,.13,s===1?0:Math.PI);

  }
  // Distinct metallic mounting panel on the post within the base envelope.
  for(const face of [-1,1]){
   box(root,0,.42,face*.099,.115,.42,.018,0x344e59).name='Bedienständer · Abdeckung';
   for(const y of [.25,.59])box(root,0,y,face*.113,.048,.028,.013,0xb0bdbe).name='Bedienständer · Befestigung';
  }
  if(toggle)for(const sign of [-1,1]){
   box(root,sign*.17,1.075,0,.16,.076,.12,0x2a424c);
   for(const face of [-1,1])fixedNameplate(root,sign<0?'OFF':'ON',sign*.17,1.075,face*.065,.15,.07,face>0?0:Math.PI);
  }
  // Steel clevis and a contrasting broad rounded T grip, easy to see.
  const base=hydraulicCylinder(root,0,1.014,0,.15,.16,0x233842);base.rotation.x=Math.PI/2;
  root.add(this.arm);this.arm.position.set(0,1.015,0);
  const shaft=hydraulicCylinder(this.arm,0,.145,0,.052,.29,0xcbd7d9);shaft.name='Hebelstange';
  this.grip=hydraulicCylinder(this.arm,0,.30,0,.103,.26,0xf2a62b);this.grip.rotation.z=Math.PI/2;this.grip.name=label+' · Griff';
  const lamp=(X:number,color:number)=>{const m=new T.Mesh(new T.BoxGeometry(.11,.055,.032),new T.MeshBasicMaterial({color}));m.position.set(X,1.022,.077);root.add(m);return m;};
  this.onLight=lamp(.17,0x35514d);this.offLight=lamp(-.17,0x814942);
  this.onLight.name=label+' · ON';this.offLight.name=label+' · OFF';
  this.onLight.visible=this.offLight.visible=toggle;
  this.set(false,0,true);
 }
 point(){return this.grip.getWorldPosition(new T.Vector3());}
 set(on:boolean,dt=0,snap=false){
  if(this.selected!==on){this.selected=on;this.onLight.material.color.setHex(on?0x63efac:0x35514d);this.offLight.material.color.setHex(on?0x4d4544:0xf17a63);}
  const target=on?-.57:.57;
  this.angle=snap?target:this.angle+T.MathUtils.clamp(target-this.angle,-dt*5.6,dt*5.6);this.arm.rotation.z=this.toggle?this.angle:0;
 }
 // Momentary delivery lever pulls towards the operator and springs home.
 momentary(amount:number){this.arm.rotation.x=-.86*T.MathUtils.clamp(amount,0,1);}
}
