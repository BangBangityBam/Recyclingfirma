import * as T from 'three';
import {CHUTE,HALL} from './hall';
import {INTAKE} from './intake';
import {factoryModel} from './factory-art';
import {roller,spin} from './round-motion';
import {fixedNameplate} from './station-nameplate';

type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>T.Mesh;
const hinge=HALL.height-CHUTE.y-.30,openAngle=-2.16;
// A trapezoidal steel panel, pivoted at its wide upper edge. Neither the
// physical release location nor the existing flight envelopes are changed.
function panelGeometry(){
 const g=new T.BufferGeometry(),p=[] as number[],c=[] as number[];
 const finish=new T.Color(0x427d91),rim=new T.Color(0x294a62);
 for(const z of [-.026,.026])for(const [x,y,d] of [[-1.405,0,0],[1.405,0,0],[.64,-1.12,-.73],[-.64,-1.12,-.73]]){
  p.push(x,y,d+z);const paint=y===0?rim:finish;c.push(paint.r,paint.g,paint.b);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 g.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);
 g.computeVertexNormals();return g;
}
const panelModel=panelGeometry(),panelPaint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const fallback=new T.MeshLambertMaterial({color:0x427d91});
export class RoofFeedArt{
 readonly root=new T.Group();readonly extension=new T.Group();readonly control=new T.Group();
 readonly shutters:T.Group[]=[];readonly drives:T.Mesh[]=[];readonly lamps:T.Mesh<T.BoxGeometry,T.MeshBasicMaterial>[]=[];
 private previous=0;private tail=0;private flowAge=1;private bonus=0;private motion=0;
 private button:T.Mesh;private pressed=0;
 constructor(scene:T.Scene,box:Box){
  const root=this.root;root.name='Dachtrichter · Verteilanlage';root.position.set(CHUTE.x,CHUTE.y,CHUTE.z);scene.add(root);
  // One ceiling inlet only. The upgrade adds two externally mounted drive
  // units rather than intersecting a second hopper with the first model.
  factoryModel(root,'hopper-square',0,hinge-.045,0,2.82,.295,2.82,0,0x658eaf);
  box(root,0,HALL.height-CHUTE.y-.07,0,3.10,.14,3.10,0x304959);
  for(let i=0;i<4;i++){
   const face=new T.Group();face.rotation.y=i*Math.PI/2;root.add(face);
   const shutter=new T.Group();shutter.name='Verteilschieber '+(i+1);shutter.position.set(0,hinge,1.43);face.add(shutter);this.shutters.push(shutter);
   const blade=new T.Mesh(panelModel,panelPaint);blade.userData.fallbackMaterial=fallback;shutter.add(blade);
   box(shutter,0,-1.08,-.705,1.31,.074,.076,0xffad33).name='Mündung · Sicherheitskante';
   const pivot=roller(face,0,hinge,1.43,.115,2.81,'x');pivot.name='Verteilschieber · Gelenk';
   for(const side of [-1,1])box(face,side*1.405,hinge+.07,1.43,.19,.17,.18,0x304959);
   // Lamps are visible below the machinery but above the launch volume.
   const lamp=new T.Mesh(new T.BoxGeometry(.23,.09,.10),new T.MeshBasicMaterial({color:0x68b992}));
   box(face,1.65,hinge+.015,1.43,.35,.19,.22,0x304959);
   lamp.name='Trichterstatus';lamp.position.set(1.65,hinge-.06,1.56);face.add(lamp);this.lamps.push(lamp);
  }
  this.extension.name='Dachtrichter · Zusatzantriebe';root.add(this.extension);
  for(const [i,x] of [-1,1].entries()){
   const base=i===0?root:this.extension;
   // Visible load-bearing motor mount overlaps both the inlet flange and
   // the external drive case; no unsupported equipment at the corners.
   box(base,x*1.58,hinge+.12,-1.58,1.39,.16,.28,0x304959).rotation.y=Math.atan2(1,x);
   box(base,x*1.93,hinge+.13,-1.94,.70,.14,.65,0x304959);
   factoryModel(base,'machine-fortified',x*1.93,hinge-.035,-1.94,.83,.28,.72,0,0x35687c);
   const motor=roller(base,x*1.93,hinge+.075,-2.34,.185,.64,'x');motor.name='Trichterantrieb '+(i+1);this.drives.push(motor);
  }
  // The old control button stays at its existing crosshair target. Its base
  // and lamp are now part of a small clearly marked floor-mounted station.
  const control=this.control;control.name='Dachtrichter · Lieferpult';control.position.set(INTAKE.x,0,INTAKE.z);scene.add(control);
  box(control,0,.045,0,.52,.09,.48,0x2d4856);
  factoryModel(control,'structure-short',0,.09,0,.36,.24,.33,0,0x4d7586);
  box(control,0,.35,0,.52,.14,.46,0x2f5364);
  this.button=box(control,0,.438,.035,.28,.077,.28,0xeeb348);this.button.name='Nachschub · Druckknopf';
  for(const [z,yaw] of [[.237,0],[-.237,Math.PI]])fixedNameplate(control,'NACHSCHUB',0,.35,z,.50,.13,yaw);
  const light=new T.Mesh(new T.BoxGeometry(.28,.058,.063),new T.MeshBasicMaterial({color:0x68b992}));
  light.position.set(0,.447,-.154);light.name='Trichterstatus';control.add(light);this.lamps.push(light);
 }
 // Bonus deliveries have no pending counter. A short visual feed pulse is
 // all they need; no changes to item timing, production or persistence.
 pulse(){this.bonus=.85;this.tail=.85;this.pressed=.19;this.flowAge=0;}
 update(dt:number,pending:number,cooling:boolean){
  const delta=this.previous-pending;
  if(pending>this.previous){this.pressed=.19;this.flowAge=0;}
  if(delta>0){this.tail=.85;this.flowAge=0;}
  this.previous=pending;
  this.bonus=Math.max(0,this.bonus-dt);this.tail=Math.max(0,this.tail-dt);this.flowAge+=dt;
  this.pressed=Math.max(0,this.pressed-dt);this.button.position.y=.438-.044*(this.pressed/.19);
  const feeding=pending>0||this.tail>0||this.bonus>0;
  // Start with the shutters already swept clear of the radial release.
  // Closing is eased only after the final piece has passed the lower mouth.
  this.motion=feeding?1:Math.max(0,this.motion-dt*1.65);
  const f=T.MathUtils.smoothstep(this.motion,0,1);
  for(const panel of this.shutters)panel.rotation.x=openAngle*f;
  const moving=this.flowAge<.19||this.bonus>0;
  if(moving)for(const drive of this.drives)if(drive.parent?.visible)spin(drive,dt*19);
  const color=moving?0xffc34c:pending>0?0xf18a42:feeding?0xc4a766:cooling?0x608394:0x69dd9a;
  for(const light of this.lamps)light.material.color.setHex(color);
 }
}
