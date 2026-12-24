import * as T from 'three';
import {CHUTE,CHUTE_MOUTH,HALL} from './hall';
import {INTAKE} from './intake';
import {factoryModel} from './factory-art';
import {roller,spin} from './round-motion';
import {fixedNameplate} from './station-nameplate';
import {IndustrialControl} from './industrial-control';

type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>T.Mesh;
// The visible lip defines the real release boundary. The physical bodies
// emerge with their rotated top immediately below it, rather than appearing
// in the air beneath or being spawned within the closed metal side walls.
const roof=HALL.height-CHUTE.y,lip=CHUTE_MOUTH.y-CHUTE.y,gap=CHUTE_MOUTH.halfX,halfDepth=CHUTE_MOUTH.halfZ;
const topX=1.94,topZ=1.68,wallThickness=.054,throat=.075;
const paint=0x617b87,steel=0x425963,trim=0x263c45;
const slatCount=16,slatPitch=2*halfDepth/slatCount,slatY=lip+.125,drumZ=halfDepth+.23,drumY=lip+.34;
// Four mitered double-wall plates. The inner and outer rings share exact
// corner coordinates, so the whole funnel reads as one welded steel shell.
function funnelWall(side:number){
 const positions:number[]=[],colors:number[]=[],indices:number[]=[];
 const ring=(x:number,y:number,z:number)=>[[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]];
 const outerTop=ring(topX,roof-.06,topZ),innerTop=ring(topX-wallThickness,roof-.06,topZ-wallThickness);
 const outerLow=ring(gap+wallThickness,lip+throat,halfDepth+wallThickness),innerLow=ring(gap,lip+throat,halfDepth);
 const a=side,b=(side+1)%4;
 const surface=(pts:number[][],rgb:number)=>{
  const i=positions.length/3,c=new T.Color(rgb);
  for(const pt of pts){positions.push(...pt);colors.push(c.r,c.g,c.b);}
  indices.push(i,i+1,i+2,i,i+2,i+3);
 };
 surface([outerTop[a],outerTop[b],outerLow[b],outerLow[a]],side%2?0x607985:0x718993);
 surface([innerTop[b],innerTop[a],innerLow[a],innerLow[b]],0x33474e);
 surface([outerTop[b],outerTop[a],innerTop[a],innerTop[b]],0x566e78);
 surface([outerLow[a],outerLow[b],innerLow[b],innerLow[a]],0x354a54);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
const wallPaint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const wallFallback=new T.MeshLambertMaterial({color:paint});
export class RoofFeedArt{
 readonly root=new T.Group();readonly extension=new T.Group();readonly control=new T.Group();
 readonly shutters:{group:T.Mesh;closedZ:number;heightBias:number}[]=[];readonly drives:T.Mesh[]=[];readonly lamps:T.Mesh<T.BoxGeometry,T.MeshBasicMaterial>[]=[];
 private previous=0;private tail=0;private flowAge=1;private bonus=0;private motion=0;
 readonly lever:IndustrialControl;private pressed=0;
 constructor(scene:T.Scene,box:Box,intakeZ=INTAKE.z){
  const root=this.root;root.name='Dachtrichter · Verteilanlage';root.position.set(CHUTE.x,CHUTE.y,CHUTE.z);scene.add(root);
  // Broad square inlet at the ceiling, tapering almost to the lower
  // mouth. No protruding side pockets or visible external hinged petals.
  for(let i=0;i<4;i++){
   const wall=new T.Mesh(funnelWall(i),wallPaint);wall.userData.fallbackMaterial=wallFallback;
   wall.name='Fester Trichter · Stahlwand';root.add(wall);
  }
  // Slim, continuous angle flanges. All bottom pieces lie outside the
  // full 2.54 × 2.44 m clear rectangular aperture.
  for(const sign of [-1,1]){
   box(root,0,roof-.044,sign*(topZ+.004),2*topX+.08,.088,.105,trim).name='Dachflansch';
   box(root,sign*(topX+.004),roof-.044,0,.105,.088,2*topZ-.097,trim).name='Dachflansch';
   box(root,0,lip+.055,sign*(halfDepth+.055),2*(gap+.11),.11,.11,trim).name='Auslauf · Flansch';
   box(root,sign*(gap+.055),lip+.055,0,.11,.11,2*halfDepth,trim).name='Auslauf · Flansch';
   box(root,0,lip-.001,sign*(halfDepth+.058),2*(gap+.08),.006,.035,0xc59747).name='Mündung · Sicherheitskante';
   box(root,sign*(gap+.058),lip-.001,0,.035,.006,2*halfDepth-.006,0xc59747).name='Mündung · Sicherheitskante';
   // Short guide profiles mounted inside the rim, not below the mouth.
   box(root,sign*(gap+.049),lip+.153,0,.056,.085,2*halfDepth-.025,steel).name='Innenführung';
  }
  // Broad, sloped reinforcement strips on the fixed front/rear shell.
  // The strip ends stay clear of the ceiling and the moving gate.
  const slopeAngle=Math.atan2(topZ-halfDepth-wallThickness,roof-.06-lip-throat);
  const reinforceY=lip+.78,reinforceZ=halfDepth+wallThickness+Math.tan(slopeAngle)*(reinforceY-lip-throat);
  for(const sign of [-1,1])for(const x of [-.76,.76]){
   const rib=box(root,x,reinforceY,sign*(reinforceZ+.018),.076,.76,.052,0x435d68);
   rib.rotation.x=sign*slopeAngle;rib.name='Trichter · Versteifungsprofil';
  }
  // Metal roll gate. Narrow linked slats move into a compact round cassette
  // on the back edge. The moving surface stays inside the hopper, above
  // the real release lip, and disappears entirely from the open aperture.
  for(let n=0;n<slatCount;n++){
   const closedZ=-halfDepth+(n+.5)*slatPitch;
   const heightBias=n%2?.006:0;
   const group=box(root,0,slatY+heightBias,closedZ,2*gap+(n%2?.008:.014),.034,slatPitch+.002,n%2?0x65767d:0x708087);
   group.name='Innenrollschieber · Lamelle '+(n+1);this.shutters.push({group,closedZ,heightBias});
  }
  // Compact rolled-sheet cassette behind the square aperture; solid
  // bearings reach the welded throat/guide flange. No large shutter boxes.
  const drum=roller(root,0,drumY,drumZ,.29,2*gap+.16,'x');drum.name='Rollschieber · Kassette';
  for(const sign of [-1,1]){
   box(root,sign*(gap+.105),lip+.21,halfDepth+.105,.14,.30,.28,steel).name='Kassettenlager';
   box(root,sign*(gap+.08),drumY,drumZ,.13,.27,.27,trim).name='Lagerdeckel';
  }
  // Small fixed service nameplates follow the actual sloped wall. They
  // are mounted on the shell, not placed on an imaginary vertical box.
  const labelY=roof-.36,ratio=(labelY-lip-throat)/(roof-.06-lip-throat);
  const labelZ=halfDepth+wallThickness+(topZ-halfDepth-wallThickness)*ratio;
  for(const sign of [-1,1]){
   const label=fixedNameplate(root,'MATERIALZUFUHR',0,labelY,sign*(labelZ+.012),1.18,.19,sign>0?0:Math.PI);
   label.rotation.x=Math.atan2(topZ-halfDepth-wallThickness,roof-.06-lip-throat);
  }
  // Compact end-mounted drive motors, one extra for an upgraded feeder.
  // The assembly is contained within the original inlet silhouette.
  this.extension.name='Dachtrichter · Zusatzantrieb';root.add(this.extension);
  for(const [i,sign] of [-1,1].entries()){
   const base=i===0?root:this.extension,x=sign*(gap+.23);
   box(base,x,drumY-.10,drumZ-.10,.34,.14,.30,trim).name='Motorträger';
   factoryModel(base,'machine-fortified',x,drumY-.06,drumZ,.33,.22,.28,0,0x416d77);
   const shaft=roller(base,sign*(gap+.14),drumY,drumZ,.11,.22,'x');shaft.name='Trichterantrieb '+(i+1);this.drives.push(shaft);
  }
  // One compact status light mounted on the front flange; color follows
  // actual material flow rather than an ornamental animation.
  box(root,0,lip+.065,-halfDepth-.13,.30,.12,.16,trim);
  const statusLamp=new T.Mesh(new T.BoxGeometry(.20,.055,.052),new T.MeshBasicMaterial({color:0x68b992}));
  statusLamp.position.set(0,lip+.065,-halfDepth-.235);statusLamp.name='Trichterstatus';root.add(statusLamp);this.lamps.push(statusLamp);
  // The control uses the selected saved layout and shared crosshair target. Its base
  // and lamp are now part of a small clearly marked floor-mounted station.
  const control=this.control;control.name='Dachtrichter · Lieferpult';control.position.set(INTAKE.x,0,intakeZ);scene.add(control);
  this.lever=new IndustrialControl(control,0,0,box,'NACHSCHUB',false);
  const light=new T.Mesh(new T.BoxGeometry(.28,.058,.063),new T.MeshBasicMaterial({color:0x68b992}));
  light.position.set(0,.90,-.19);light.name='Trichterstatus';control.add(light);this.lamps.push(light);
 }
 // Bonus deliveries have no pending counter. A short visual feed pulse is
 // all they need; no changes to item timing, production or persistence.
 pull(){this.pressed=.22;}
 pulse(){this.bonus=.85;this.tail=.85;this.pull();this.flowAge=0;}
 update(dt:number,pending:number,cooling:boolean){
  const delta=this.previous-pending;
  if(pending>this.previous){this.flowAge=0;}
  if(delta>0){this.tail=.85;this.flowAge=0;}
  this.previous=pending;
  this.bonus=Math.max(0,this.bonus-dt);this.tail=Math.max(0,this.tail-dt);this.flowAge+=dt;
  this.pressed=Math.max(0,this.pressed-dt);this.lever.momentary(this.pressed/.22);
  const feeding=pending>0||this.tail>0||this.bonus>0;
  // The slats stay above the spawn envelope even when closed, so the
  // opening remains visual and never delays the real delivery.
  this.motion=feeding?Math.min(1,this.motion+dt*12):Math.max(0,this.motion-dt*1.65);
  const f=T.MathUtils.smoothstep(this.motion,0,1);
  for(const panel of this.shutters){
   const pos=panel.closedZ+f*(2*halfDepth+.37);
   const mesh=panel.group;
   if(pos<=halfDepth){
    mesh.visible=true;mesh.position.set(0,slatY+panel.heightBias,pos);mesh.rotation.x=0;
   }else{
    const rolled=Math.min(1,(pos-halfDepth)/.30);
    mesh.position.set(0,slatY+panel.heightBias+(drumY-slatY-panel.heightBias)*rolled,halfDepth+(drumZ-halfDepth)*rolled);
    mesh.rotation.x=-rolled*Math.PI/2;
    // Hide lamellas only as they enter the cylinder, never midway over
    // the material opening. Their stored pose stays outside the mouth.
    mesh.visible=rolled<1;
   }
  }
  const moving=this.flowAge<.19||this.bonus>0;
  if(moving)for(const drive of this.drives)if(drive.parent?.visible)spin(drive,dt*19);
  const color=moving?0xffc34c:pending>0?0xf18a42:feeding?0xc4a766:cooling?0x608394:0x69dd9a;
  for(const light of this.lamps)light.material.color.setHex(color);
 }
}
