import * as T from 'three';
import {CHUTE,CHUTE_MOUTH,HALL} from './hall';
import {INTAKE} from './intake';
import {factoryModel} from './factory-art';
import {roller,spin} from './round-motion';
import {fixedNameplate} from './station-nameplate';

type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>T.Mesh;
// The visible lip defines the real release boundary. The physical bodies
// emerge with their rotated top immediately below it, rather than appearing
// in the air beneath or being spawned within the closed metal side walls.
const roof=HALL.height-CHUTE.y, lip=CHUTE_MOUTH.y-CHUTE.y, gap=CHUTE_MOUTH.halfX, halfDepth=CHUTE_MOUTH.halfZ, pocketCenter=1.64;
const gateWidth=.645, gateDepth=2.42, steel=0x3b5362, paint=0x447483, trim=0x253d4e;
// Open, double-walled tapered hopper. Four thick plates form the funnel;
// there is intentionally no opaque horizontal plate across the mouth.
function funnelWall(topW:number,bottomW:number,topZ:number,bottomZ:number){
 const g=new T.BufferGeometry(),p:number[]=[],colors:number[]=[];
 const dark=new T.Color(0x324a56),light=new T.Color(0x537988);
 for(const offset of [0,-.052])for(const [x,y,z] of [[-topW,roof-.04,topZ],[topW,roof-.04,topZ],[bottomW,lip+.085,bottomZ],[-bottomW,lip+.085,bottomZ]]){
  p.push(x,y,z+offset);const c=offset?dark:light;colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);
 g.computeVertexNormals();return g;
}
const wallPaint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const wallFallback=new T.MeshLambertMaterial({color:paint});
export class RoofFeedArt{
 readonly root=new T.Group();readonly extension=new T.Group();readonly control=new T.Group();
 readonly shutters:{group:T.Group;closedX:number;openX:number}[]=[];readonly drives:T.Mesh[]=[];readonly lamps:T.Mesh<T.BoxGeometry,T.MeshBasicMaterial>[]=[];
 private previous=0;private tail=0;private flowAge=1;private bonus=0;private motion=0;
 private button:T.Mesh;private pressed=0;
 constructor(scene:T.Scene,box:Box){
  const root=this.root;root.name='Dachtrichter · Verteilanlage';root.position.set(CHUTE.x,CHUTE.y,CHUTE.z);scene.add(root);
  // A deep fixed tapered steel hopper connects the ceiling shaft to the
  // actual material release lip. It never morphs into petals.
  const longWall=funnelWall(1.94,gap,1.68,halfDepth);
  const shortWall=funnelWall(1.68,halfDepth,1.94,gap);
  for(let i=0;i<4;i++){
   const frame=new T.Group();frame.rotation.y=i*Math.PI/2;root.add(frame);
   const wall=new T.Mesh(i%2?shortWall:longWall,wallPaint);
   wall.userData.fallbackMaterial=wallFallback;wall.name='Fester Trichter · Stahlwand';frame.add(wall);
   const topW=i%2?1.68:1.94,topZ=i%2?1.94:1.68;
   box(frame,0,roof-.055,topZ,2*topW+.08,.11,.14,trim).name='Dachflansch';
   // Diagonal external stiffeners follow the actual slope of the wall.
   const bottomW=i%2?halfDepth:gap,bottomZ=i%2?gap:halfDepth;
   for(const side of [-1,1]){
    const start=new T.Vector3(side*topW*.68,roof-.08,topZ+.026);
    const end=new T.Vector3(side*bottomW*.68,lip+.105,bottomZ+.026);
    const mid=start.clone().lerp(end,.5);
    const brace=box(frame,mid.x,mid.y,mid.z,.085,start.distanceTo(end),.07,steel);
    brace.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
   }
  }
  // Fixed bottom frame, unobstructed central aperture. Thin yellow strips
  // are painted on the frame, never floating over exiting material.
  for(const z of [-1,1]){
   box(root,0,lip+.058,z*(halfDepth+.065),4.12,.114,.13,trim).name='Führungsschiene';
   box(root,0,lip+.010,z*(halfDepth+.070),2*gap,.018,.045,0xeeb04b).name='Mündung · Sicherheitskante';
   for(const x of [-1,1]){
    const lamp=new T.Mesh(new T.BoxGeometry(.20,.066,.050),new T.MeshBasicMaterial({color:0x68b992}));
    const lx=x*1.19,lz=z*(halfDepth+.152);
    box(root,lx,lip+.10,lz-z*.048,.28,.15,.115,trim);
    lamp.position.set(lx,lip+.075,lz+z*.012);lamp.name='Trichterstatus';root.add(lamp);this.lamps.push(lamp);
   }
  }
  // Two telescoping shutter assemblies slide into enclosed side pockets.
  // Their four leaves are staggered vertically by 4 cm and remain horizontal.
  // The entire exterior silhouette stays fixed during opening and closing.
  for(const sign of [-1,1]){
   const pocket=new T.Group();pocket.name='Schiebergehäuse';pocket.position.x=sign*pocketCenter;root.add(pocket);
   box(pocket,0,lip+.018,0,.73,.036,2.58,trim);
   box(pocket,0,lip+.235,0,.73,.042,2.58,steel);
   box(pocket,sign*.345,lip+.13,0,.045,.23,2.58,trim);
   for(const z of [-1,1])box(pocket,0,lip+.13,z*1.265,.73,.23,.055,steel);
   for(const z of [-1,1])box(pocket,0,lip+.16,z*1.20,.73,.038,.065,0x8797a0);
   // At closed position the leaves cover the complete 2.54 m opening.
   // During retraction both are contained by the same stationary pocket.
   for(let n=0;n<2;n++){
    const group=new T.Group(),closedX=sign*(n===0?.3175:.9525),openX=sign*pocketCenter;
    group.name='Seitlicher Teleskopschieber '+(sign<0?'L':'R')+(n+1);
    group.position.set(closedX,lip+.080+n*.052,0);root.add(group);
    box(group,0,0,0,gateWidth,.036,gateDepth,0x687b83).name='Stahlschieber';
    for(const z of [-.82,0,.82])box(group,0,-.024,z,gateWidth-.08,.012,.09,0x3b5965);
    // A small, flush amber guide lip identifies the leading edge.
    box(group,-sign*(gateWidth/2-.015),-.019,0,.030,.010,gateDepth-.035,0xe6a240);
    this.shutters.push({group,closedX,openX});
   }
  }
  for(const side of [-1,1]){
   fixedNameplate(root,'MATERIALZUFUHR',0,roof-.21,side*1.67,.98,.21,side>0?0:Math.PI);
  }
  this.extension.name='Dachtrichter · Zusatzantrieb';root.add(this.extension);
  for(const [i,sign] of [-1,1].entries()){
   const base=i===0?root:this.extension, x=sign*1.64,z=1.47;
   // Existing licensed motor body and an exposed round drive, attached
   // directly to the side frame instead of hanging freely from the roof.
   box(base,x,lip+.11,z-.09,.84,.18,.46,trim).name='Motorträger';
   factoryModel(base,'machine-fortified',x,lip+.12,z,.54,.25,.38,0,0x416d77);
   const shaft=roller(base,x,lip+.18,z+.245,.115,.57,'x');shaft.name='Trichterantrieb '+(i+1);this.drives.push(shaft);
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
  // The shutters stay above the spawn envelope even when closed, so the
  // opening can be animated smoothly without holding the real delivery.
  this.motion=feeding?Math.min(1,this.motion+dt*12):Math.max(0,this.motion-dt*1.65);
  const f=T.MathUtils.smoothstep(this.motion,0,1);
  for(const panel of this.shutters)panel.group.position.x=T.MathUtils.lerp(panel.closedX,panel.openX,f);
  const moving=this.flowAge<.19||this.bonus>0;
  if(moving)for(const drive of this.drives)if(drive.parent?.visible)spin(drive,dt*19);
  const color=moving?0xffc34c:pending>0?0xf18a42:feeding?0xc4a766:cooling?0x608394:0x69dd9a;
  for(const light of this.lamps)light.material.color.setHex(color);
 }
}
