import {roundedFallback} from './round-motion';
import * as T from 'three';
import {kmh,input,smoothSteering,turnDelta,driveSpeed} from './drive-motion';
import {factoryModel} from './factory-art';
import {CargoLayout,cargoBounds,type Support} from './cargo-layout';
import {cabHands} from './cab-hands';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
type Freight={volume:number,mesh:T.Object3D,material?:string,kind?:number};
export class Utility<S extends Freight>{
 bedHeight?:number;
 settleBed(dt:number){
  if(this.bedHeight===undefined)return;
  const item=this.cargo.find(s=>s.material==='bulk');
  if(!item){this.bedHeight=undefined;return;}
  const target=this.bedLevel(item),delta=target-this.bedHeight;
  this.bedHeight=Math.abs(delta)<dt*3?undefined:this.bedHeight+Math.sign(delta)*dt*3;
  this.sync();
 }
 private bedLevel(item:S){return item.kind===13?1.32:item.kind===12?1.17:1.2;}
 bedRotation?:[number,number,number,number];
 bedPose?:[number,number,number];
 readonly model=new T.Group();
 readonly cargo:S[]=[];
 readonly expandedBed=new T.Group();
 private readonly originalBed=new T.Group();
 private readonly pickupBody=new T.Group();
 private readonly vanCab=new T.Group();
 private readonly parkedVan=new T.Group();
 private readonly parkedPickup=new T.Group();
 private readonly pickupHood=new T.Group();
 private readonly pickupInterior=new T.Group();
 private readonly driverControls=new T.Group();
 private readonly steeringWheel=new T.Group();
 private readonly poseHands:(active:boolean)=>void;
 private steerVisual=0;
 private steering=0;
 get maxSpeed(){return kmh(180);}
 private readonly brakeMaterial=new T.MeshBasicMaterial({color:0x973c31});
 private readonly reverseMaterial=new T.MeshBasicMaterial({color:0xa59e81});
 private readonly tires:{carrier:T.Group,front:boolean,van:T.Mesh,pickup:T.Mesh}[]=[];
 private pickup=false;
 private large=false;
 private inDriverSeat=false;
 private externalView=false;
 setExternalView(value:boolean){if(this.externalView!==value){this.externalView=value;this.syncAppearance();}}
 get driving(){return this.inDriverSeat;}
 set driving(value:boolean){this.inDriverSeat=value;this.syncAppearance();if(!value){this.steering=0;this.steerVisual=0;this.poseDriveArt(0,false,false);}}
 speed=0;
 private wheels:T.Group[]=[];
 private cargoLayout=new CargoLayout();
 constructor(scene:T.Scene,box:Shape){
  scene.add(this.model);this.model.visible=false;this.model.position.set(16.25,0,6.86);this.model.rotation.y=Math.PI/2;
  this.model.add(this.originalBed,this.expandedBed,this.pickupBody,this.vanCab);this.expandedBed.visible=false;this.pickupBody.visible=false;this.pickupBody.add(this.pickupHood,this.pickupInterior,this.parkedPickup);this.model.add(this.parkedVan,this.driverControls);
  const orange=0xcb8d38, charcoal=0x344644;
  box(this.model,0,.33,0,1.62,.23,2.55,charcoal);
  box(this.vanCab,0,.61,-.82,1.35,.32,.83,orange);
  box(this.originalBed,0,.62,.60,1.45,.13,1.30,orange);
  box(this.originalBed,0,.80,1.18,1.45,.24,.077,orange);
  for(const side of [-1,1]){
   box(this.originalBed,side*.70,.81,.58,.088,.24,1.20,orange);
   box(this.vanCab,side*.60,1.22,-.45,.06,1.13,.059,charcoal);
   box(this.vanCab,side*.60,1.22,.08,.06,1.13,.059,charcoal);
   box(this.vanCab,side*.49,.67,-1.25,.26,.17,.08,0xe7dab1);
   for(const z of [-.82,.85]){
    const w=new T.Group();w.rotation.order='YXZ';w.position.set(side*.79,.24502,z);this.model.add(w);this.wheels.push(w);
    const yaw=side<0?Math.PI:0;
    this.tires.push({carrier:w,front:z<0,van:factoryModel(w,'car-wheel-truck',0,-.245,0,.23,.49,.49,yaw,0x34383d),
     pickup:factoryModel(w,'car-wheel-pickup',0,-.245,0,.23,.49,.49,yaw,0x33383c)});
   }
  }
  const gold=0xe1af59, bracket=0x455953;
  box(this.expandedBed,0,.59,.94,1.76,.19,1.92,bracket);
  box(this.expandedBed,0,.69,.94,1.70,.09,1.91,gold);
  box(this.expandedBed,0,.91,1.85,1.72,.44,.105,gold);
  const headboard=box(this.expandedBed,0,.91,.04,1.73,.44,.106,gold);
  headboard.userData.utilityHeadboard=true;
  for(const side of [-1,1]){
   box(this.expandedBed,side*.855,.91,.94,.092,.44,1.89,gold);
   box(this.expandedBed,side*.86,1.17,.94,.095,.078,1.91,bracket);
   for(const z of [.30,.91,1.53])box(this.expandedBed,side*.889,.92,z,.053,.42,.080,bracket);
   box(this.expandedBed,side*.64,.79,1.913,.11,.056,.021,0xe87946);
  }
  box(this.vanCab,0,1.80,-.20,1.29,.065,.71,charcoal);
  // Interior pieces are only visible from the interior camera: the licensed
  // exterior shell must not have a second dashboard sticking through it.
  box(this.driverControls,0,.91,.025,.65,.22,.089,charcoal);
  box(this.driverControls,0,.64,-.12,.65,.11,.37,charcoal);
  box(this.driverControls,0,1.05,-.56,.092,.30,.092,charcoal);
  const steering=this.steeringWheel;steering.position.set(0,1.18,-.60);steering.rotation.x=-.63;this.driverControls.add(steering);
  const rim=new T.Mesh(new T.TorusGeometry(.135,.021,6,18),new T.MeshLambertMaterial({color:0x3e5255}));rim.name='Hoftransporter · runder Lenkradkranz';roundedFallback(rim,true);steering.add(rim);
  box(steering,0,0,0,.255,.035,.038,charcoal);
  box(steering,0,-.057,0,.033,.13,.04,charcoal);
  box(steering,0,0,0,.083,.077,.042,0x536668);
  this.poseHands=cabHands(this.driverControls,steering,.135,new T.Vector3(0,1.43,0));
  // Functional rear lights remain visible from chase/orbit cameras. Keep the
  // red and clear lenses on each actual body, including the XL tailgate.
  const tailLights=(body:T.Group,w:number,z:number,y:number)=>{
   for(const side of [-1,1]){
    const housing=box(body,side*w,y,z,.26,.145,.055,0x273638);
    housing.name='Rückleuchtengehäuse';
    const brake=box(body,side*w,y+.025,z+.035,.213,.067,.024,0xa34c3c);
    brake.material=this.brakeMaterial;brake.name='Bremsleuchte';
    const reverse=box(body,side*w,y-.037,z+.036,.213,.045,.022,0xc3bc9c);
    reverse.material=this.reverseMaterial;reverse.name='Rückfahrlicht';
   }
  };
  tailLights(this.originalBed,.53,1.245,.76);
  // Folded rear bumpers and inset stake pockets sit below the packing plane.
  box(this.originalBed,0,.47,1.23,1.39,.12,.12,charcoal);
  box(this.expandedBed,0,.49,1.91,1.71,.14,.12,bracket);
  for(const side of [-1,1]){
   for(const z of [.28,.83])box(this.originalBed,side*.715,.743,z,.055,.09,.16,0x8f683b);
   for(const z of [.36,1.48])box(this.expandedBed,side*.874,.795,z,.065,.085,.16,0x62756b);
  }
  tailLights(this.expandedBed,.65,1.958,.83);
  const teal=0x39948c;
  box(this.pickupHood,0,.65,-.86,1.45,.50,.77,teal);
  // Lightweight cabin frame for the inward view. No opaque window glass
  // between the driver camera and the road; the full imported cab is outside.
  box(this.pickupInterior,0,1.655,-.17,1.29,.06,.83,teal);
  box(this.pickupInterior,0,1.60,-.57,1.29,.085,.055,charcoal);
  for(const side of [-1,1]){
   box(this.pickupInterior,side*.60,1.20,-.52,.064,.87,.064,charcoal).rotation.x=-.08;
   box(this.pickupInterior,side*.60,1.20,.18,.064,.87,.066,charcoal);
   box(this.pickupInterior,side*.61,.84,-.15,.055,.22,.71,teal);
  }
  box(this.pickupInterior,0,.86,-.46,1.20,.16,.21,charcoal);

  box(this.pickupBody,0,.60,.68,1.34,.13,1.08,teal);
  box(this.pickupBody,0,.79,1.20,1.36,.29,.065,teal);
  for(const side of [-1,1]){
   box(this.pickupBody,side*.69,.82,.68,.075,.31,1.08,teal);
   box(this.pickupHood,side*.51,.71,-1.255,.26,.14,.058,0xf7eac4);
   // Tail lamps are supplied solely by tailLights below.
  }
  tailLights(this.pickupBody,.53,1.277,.74);
  box(this.pickupBody,0,.44,1.24,1.35,.135,.115,charcoal);
  for(const side of [-1,1])for(const z of [.37,.91])box(this.pickupBody,side*.72,.743,z,.045,.09,.16,0x265f5b);
  // Preserve the bumper coordinate while ending the cabin before the XL
  // headboard. The old imported shell extended 22 cm through that wall.
  factoryModel(this.parkedVan,'car-delivery-cab',0,.08,-.652,1.49,1.71,1.256,Math.PI,0xcc8138);
  this.parkedVan.userData.utilityCab=true;
  factoryModel(this.parkedPickup,'car-pickup-cab',0,.075,-.574,1.49,1.565,1.42,Math.PI,0x39948c);
  box(this.parkedVan,0,.63,-.038,1.28,.58,.032,0xa65d3f);
  box(this.parkedPickup,0,.76,.132,1.26,.86,.045,0x3d956f);
  this.syncAppearance();
 }
 private syncAppearance(){
  // Keep the old unobstructed cab/hood in the driver camera.
  const inside=this.driving&&!this.externalView;
  this.vanCab.visible=!this.pickup&&inside;
  this.pickupHood.visible=this.pickup&&inside;
  this.pickupInterior.visible=this.pickup&&inside;
  this.driverControls.visible=inside;this.poseHands(inside);
  this.parkedVan.visible=!this.pickup&&!inside;
  this.parkedPickup.visible=this.pickup&&!inside;
  for(const tire of this.tires){
   tire.van.visible=!this.pickup;tire.pickup.visible=this.pickup;
   // Axles belong to the vehicle, not the chosen camera mode.
   if(tire.front)tire.carrier.position.z=this.pickup?-.768:-.555;
  }
 }
 get isPickup(){return this.pickup;}
 get hasClawBed(){return this.large&&!this.pickup;}
 get name(){return this.pickup?'Pickup':'Transporter';}
 get cap(){return this.pickup?12:this.large?30:19;}
 private applyBody(){
  this.pickupBody.visible=this.pickup;this.syncAppearance();
  this.expandedBed.visible=this.hasClawBed;this.originalBed.visible=!this.pickup&&!this.large;this.sync();
 }
 setBed(large:boolean){if(this.large!==large){this.large=large;this.applyBody();}}
 setPickup(enable:boolean){
  if(this.pickup===enable)return true;
  if(this.driving||this.cargo.length)return false;
  this.pickup=enable;this.applyBody();return true;
 }
 fits(x:number,z:number,yaw:number,available:(x:number,z:number)=>boolean,large=this.large,pickup=this.pickup){
  large=large&&!pickup;
  const dx=Math.sin(yaw),dz=Math.cos(yaw),width=large?.79:.60;
  return available(x,z)&&[-1.05,large?1.75:1.05].every(l=>[-width,width].every(w=>available(x+l*dx+w*dz,z+l*dz-w*dx)));
 }
 get volume(){return this.cargo.reduce((n,item)=>n+item.volume,0);}
 receive(item:S){
  if((item.material==='bulk'&&!this.hasClawBed)||this.cargo.includes(item)||this.volume+item.volume>this.cap)return false;
  this.cargo.push(item);this.sync();return true;
 }
 ship(transfer:(s:S)=>boolean){
  const before=this.cargo.length;
  for(const item of [...this.cargo])if(transfer(item))this.cargo.splice(this.cargo.indexOf(item),1);
  this.sync();return before-this.cargo.length;
 }
 point(){return this.model.position.clone().add(new T.Vector3(0,.96,0));}
 sync(){
  this.model.updateMatrixWorld(true);
  const reserved:Support[]=[];
  for(const item of this.cargo){
   if(item.material!=='bulk')continue;
   const [x,z,angle]=this.bedPose??[0,.9,Math.PI/2],y=this.bedHeight??this.bedLevel(item);
   const rotation=this.bedRotation?new T.Quaternion().fromArray(this.bedRotation):new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle);
   item.mesh.position.copy(this.model.localToWorld(new T.Vector3(x,y,z)));
   item.mesh.quaternion.copy(rotation).premultiply(this.model.quaternion);
   const box=cargoBounds(item.mesh).clone().applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),rotation,new T.Vector3(1,1,1)));
   reserved.push({minX:box.min.x,maxX:box.max.x,minZ:box.min.z,maxZ:box.max.z,top:box.max.y});
  }
  const bed=this.hasClawBed?{minX:-.80,maxX:.80,minZ:.105,maxZ:1.79,floor:.735}:this.pickup?
   {minX:-.64,maxX:.64,minZ:.21,maxZ:1.14,floor:.665}:{minX:-.64,maxX:.64,minZ:.25,maxZ:1.12,floor:.685};
  for(const p of this.cargoLayout.arrange(this.cargo.filter(item=>item.material!=='bulk'),bed,reserved)){
   p.mesh.position.copy(this.model.localToWorld(new T.Vector3(p.x,p.y,p.z)));
   p.mesh.rotation.set(0,this.model.rotation.y+p.yaw,0);
  }
 }
 // YXZ composition steers the complete front wheel around its vertical
 // axle while preserving the existing rolling animation around local X.
 private poseDriveArt(angle:number,braking:boolean,reversing:boolean){
  for(const t of this.tires)t.carrier.rotation.y=t.front?angle:0;
  this.steeringWheel.rotation.z=angle*4.0;this.poseHands(this.driving&&!this.externalView);
  this.brakeMaterial.color.setHex(braking?0xff3120:0x973c31);
  this.reverseMaterial.color.setHex(reversing?0xfff4d2:0xa59e81);
 }
 update(dt:number,throttle:number,steer:number,available:(x:number,z:number)=>boolean,clearHelper?:(x:number,z:number,yaw:number)=>boolean){
  if(!Number.isFinite(dt)||dt<=0)return this.speed;
  dt=Math.min(dt,.25);throttle=input(throttle);steer=input(steer);
  const before=this.speed,goal=throttle>=0?throttle*this.maxSpeed:throttle*kmh(this.pickup?25:18);
  this.speed=driveSpeed(before,goal,dt,this.pickup?5.9:4.3,9,10);
  this.steering=smoothSteering(this.steering,steer,dt);
  const turning=turnDelta(this.steering,this.speed,2.15,dt),distance=this.speed*dt;
  // The old single endpoint check could jump across obstacles at road speed.
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(distance)/.10,Math.abs(turning)*2.8/.10)));
  let accepted=0;
  for(let i=0;i<steps;i++){
   const oldYaw=this.model.rotation.y,yaw=oldYaw+turning/steps,mid=(oldYaw+yaw)/2;
   const x=this.model.position.x-Math.sin(mid)*distance/steps,z=this.model.position.z-Math.cos(mid)*distance/steps;
   if(!this.fits(x,z,yaw,available)||(clearHelper&&!clearHelper(x,z,yaw))){this.speed=0;break;}
   this.model.position.set(x,0,z);this.model.rotation.y=yaw;accepted+=distance/steps;
  }
  for(const w of this.wheels)w.rotation.x-=accepted/.24;
  const lock=.48-.30*Math.min(1,Math.abs(this.speed)/25);
  this.steerVisual=-this.steering*lock;
  this.poseDriveArt(this.steerVisual,Math.abs(before)-Math.abs(this.speed)>.025,this.speed<-.12);
  this.sync();return before;
 }
}
