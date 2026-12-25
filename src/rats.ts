import {roundedFallback} from './round-motion';
import * as T from 'three';
import {AnimalArt} from './animal-art';
type Loot={x:number,z:number,id:number};
type Rat={root:T.Group,goal:Loot|null,carrying:number|null,path:number,age:number,from: number,art:AnimalArt,animTime:number,frightened:boolean};
export type RatTrapPlacement={x:number,z:number,yaw:number};
const vents=[new T.Vector3(-7.9,0,8.67),new T.Vector3(10.07,0,-3.75),new T.Vector3(-28.5,0,12.4),new T.Vector3(-20.8,0,-18.4)];
const defaultTrap={x:vents[0].x+.34,z:vents[0].z-.42,yaw:-.36};
const trapRadius=.62;
export class RatSystem {
 rats:Rat[]=[];timer=37;next=0;
 trap=false;
 steals=0;
 caught=0;
 private trapNode=new T.Group();
 private trapGate=new T.Group();
 private gateTime=0;
 private placement:RatTrapPlacement|null=null;
 constructor(private readonly scene:T.Scene){
  // Floor grates are flush with the concrete. The eastern wall opening is
  // separate from the gate and the other entry drains.
  const grateMat=new T.MeshLambertMaterial({color:0x66716e});
  for(const index of [0,2,3]){
   const vent=vents[index],drain=new T.Group();
   drain.position.copy(vent);
   const rim=new T.Mesh(new T.CylinderGeometry(.54,.54,.035,16),grateMat);
   rim.name='Rattengully · runder Rand';roundedFallback(rim,true);rim.position.y=.017;drain.add(rim);
   const recess=new T.Mesh(new T.CylinderGeometry(.435,.435,.012,16),new T.MeshLambertMaterial({color:0x20272a}));
   recess.name='Rattengully · runde Öffnung';roundedFallback(recess,true);recess.position.y=.038;drain.add(recess);
   for(const offset of [-.24,-.12,0,.12,.24]){
    const bar=new T.Mesh(new T.BoxGeometry(.045,.023,2*Math.sqrt(.40**2-offset**2)),grateMat);
    bar.position.set(offset,.055,0);drain.add(bar);
   }
   drain.name='Rattengully';scene.add(drain);
  }
  // Inset frame with a separately recessed dark opening. All pieces fit
  // the old .08 x .37 x .62 facade footprint and do not block gameplay.
  const opening=new T.Group();opening.name='Rattenwandloch';opening.position.set(vents[1].x,.20,vents[1].z);
  const holeMat=new T.MeshLambertMaterial({color:0x20272a});
  const hole=new T.Mesh(new T.BoxGeometry(.046,.28,.53),holeMat);hole.position.x=.013;opening.add(hole);
  for(const side of [-1,1]){
   const sideRim=new T.Mesh(new T.BoxGeometry(.08,.278,.045),grateMat);sideRim.position.z=side*.2875;opening.add(sideRim);
   const endRim=new T.Mesh(new T.BoxGeometry(.08,.045,.62),grateMat);endRim.position.y=side*.1625;opening.add(endRim);
  }
  scene.add(opening);
  // A real open-sided barred live trap rather than a triangulated wire box.
  const steel=new T.MeshLambertMaterial({color:0x82918b}),base=new T.MeshLambertMaterial({color:0x43544e}),latch=new T.MeshLambertMaterial({color:0xe0b16b});
  const bar=(x:number,y:number,z:number,w:number,h:number,d:number,material=steel,parent:T.Group=this.trapNode)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);parent.add(mesh);
  };
  bar(0,.045,0,.65,.058,.89,base);
  for(const side of [-1,1]){
   for(const y of [.085,.405])bar(side*.31,y,0,.024,.028,.858);
   for(let z=-.39;z<=.391;z+=.0975)bar(side*.31,.245,z,.016,.303,.016);
  }
  for(let z=-.39;z<=.391;z+=.0975)bar(0,.405,z,.608,.018,.018);
  for(const z of [-.43,.43]){bar(0,.405,z,.612,.034,.029);bar(0,.085,z,.610,.024,.025);}
  for(let x=-.27;x<=.271;x+=.09)bar(x,.245,-.43,.016,.303,.016);
  bar(0,.086,.16,.26,.022,.23,steel);bar(0,.416,.40,.12,.036,.065,latch);
  // The live trap has a visible sliding door. It closes on capture and
  // resets visually; the existing one-time recovery and payout stay intact.
  this.trapNode.add(this.trapGate);this.trapGate.name='Lebendfalle · Schiebetür';
  // Slide in its own track behind the fixed front uprights. At the
  // closed end the previous gate bars shared the exact frame z plane.
  for(let x=-.26;x<=.261;x+=.087)bar(x,.245,.405,.016,.303,.015,steel,this.trapGate);
  for(const y of [.08,.405])bar(0,y,.405,.584,.022,.019,steel,this.trapGate);
  this.trapGate.position.y=.35;
  this.trapNode.visible=false;scene.add(this.trapNode);
 }
 // Existing callers without a placement retain the old initial trap location.
 // A new inventory caller may explicitly pass null (owned but not deployed).
 setTrap(enabled:boolean,placement?:RatTrapPlacement|null){
  const wasUnlocked=this.trap;
  this.trap=enabled;
  if(!enabled||placement===null)this.takeTrap();
  else if(placement)this.placeTrap(placement.x,placement.z,placement.yaw);
  else if(!wasUnlocked)this.placeTrap(defaultTrap.x,defaultTrap.z,defaultTrap.yaw);
 }
 get trapModel(){return this.trapNode;}
 get trapPlacement(){return this.placement?{...this.placement}:null;}
 placeTrap(x:number,z:number,yaw=0){
  if(!this.trap||![x,z,yaw].every(Number.isFinite))return false;
  this.placement={x,z,yaw};
  this.trapNode.position.set(x,0,z);this.trapNode.rotation.y=yaw;
  this.trapNode.visible=true;this.gateTime=0;this.trapGate.position.y=.35;return true;
 }
 takeTrap(){
  const hadTrap=this.placement!==null;
  this.placement=null;this.trapNode.visible=false;return hadTrap;
 }
 // Position of the mouth in the same coordinates used to render the loot.
 private mouth(rat:Rat){
  const p=rat.root.position,yaw=rat.root.rotation.y;
  return {x:p.x+.23*Math.sin(yaw),y:.15,z:p.z+.23*Math.cos(yaw)};
 }
 carriedLoot(){
  return this.rats.flatMap(rat=>rat.carrying===null?[]:[{id:rat.carrying,...this.mouth(rat)}]);
 }
 // Gameplay accepts ownership first (e.g. a free hand), then this rat gives
 // up and flees its own spawn vent. Never call the bonus-paying trap recovery.
 retrieve(id:number,accept:(id:number,x:number,z:number)=>boolean){
  const rat=this.rats.find(r=>r.carrying===id);
  if(!rat)return false;
  const {x,z}=this.mouth(rat);
  if(!accept(id,x,z))return false;
  rat.carrying=null;rat.goal=null;rat.frightened=true;
  return true;
 }
 private trapHit(x0:number,z0:number,x1:number,z1:number){
  const at=this.placement;
  if(!this.trap||!at)return false;
  const dx=x1-x0,dz=z1-z0,len=dx*dx+dz*dz;
  const t=len?Math.max(0,Math.min(1,((at.x-x0)*dx+(at.z-z0)*dz)/len)):0;
  return Math.hypot(x0+dx*t-at.x,z0+dz*t-at.z)<=trapRadius;
 }
 private spawn(path:number){
  const root=new T.Group();root.position.copy(vents[path]);root.position.y=.13;
  const art=new AnimalArt('rat');root.add(art.root);art.pose('idle',0);
  this.scene.add(root);this.rats.push({root,goal:null,carrying:null,path,age:0,from:path,art,animTime:0,frightened:false});
 }
 update(dt:number,loot:Loot[],take:(id:number,x:number,z:number)=>boolean,escape:(id:number)=>void,follow:(id:number,x:number,z:number)=>void,recover:(id:number,x:number,z:number)=>void|boolean,note:(text:string)=>void){
  if(this.gateTime>0){
   this.gateTime=Math.max(0,this.gateTime-dt);
   const elapsed=1.0-this.gateTime;
   this.trapGate.position.y=.35*(elapsed<.16?1-elapsed/.16:elapsed>.68?Math.min(1,(elapsed-.68)/.32):0);
  }
  this.timer-=dt;
  if(this.timer<=0&&loot.length>0&&this.rats.length<1){
   this.spawn(this.next++%vents.length);this.timer=32;
  }
  for(const rat of [...this.rats]){
   rat.age+=dt;
   const p=rat.root.position,x0=p.x,z0=p.z;
   if(!rat.frightened&&rat.carrying==null&&rat.age<17){
    rat.goal=loot.filter(l=>Math.hypot(p.x-l.x,p.z-l.z)<18).sort((a,b)=>((a.x-p.x)**2+(a.z-p.z)**2)-((b.x-p.x)**2+(b.z-p.z)**2))[0]??null;
   }else rat.goal=null;
   const vent=vents[rat.path], target=rat.goal??vent, x=target.x-p.x,z=target.z-p.z;
   const d=Math.hypot(x,z);
   if(d>.001){
    const step=Math.min(d,dt*(rat.frightened?3.55:rat.carrying==null?2.07:2.67));
    p.x+=x/d*step;p.z+=z/d*step;
    rat.root.rotation.y=Math.atan2(x,z);
   }
   p.y=.129;
   const pace=rat.frightened?1.95:rat.carrying!==null?1.48:2.7;
   rat.animTime+=dt*pace;
   rat.art.pose(d<.006?'idle':rat.frightened||rat.carrying!==null?'run':'walk',rat.animTime);
   // Ease the visible body out of/into the vent; gameplay root and loot
   // anchor stay unchanged even while emerging.
   const emergence=Math.min(1,rat.age/.20);
   const retreat=rat.goal?1:T.MathUtils.clamp((Math.hypot(vent.x-p.x,vent.z-p.z)-.25)/.35,0,1);
   rat.art.root.position.y=-.12*(1-Math.min(emergence,retreat));
   if(rat.goal&&d<.28&&take(rat.goal.id,p.x,p.z)){
    rat.carrying=rat.goal.id;rat.goal=null;
    note('Eine Ratte hat ein kleines Teil geschnappt!');
   }
   if(rat.carrying!=null){
    const mouth=this.mouth(rat);follow(rat.carrying,mouth.x,mouth.z);
    if(this.trapHit(x0,z0,p.x,p.z)){
     this.caught++;this.gateTime=1;this.trapGate.position.y=.35;
     const at=this.placement!;
     const first=recover(rat.carrying,at.x+.30,at.z-.72);
     note(first===false?'Lebendfalle: Schrott erneut gerettet · Wert ×2':'Lebendfalle: Ratte gefangen · Schrottwert ×2 · +$5 Bonus');
     rat.art.dispose();this.scene.remove(rat.root);this.rats=this.rats.filter(k=>k!==rat);
     continue;
    }
   }
   if(!rat.goal&&Math.hypot(vent.x-p.x,vent.z-p.z)<.25&&rat.age>.4){
    if(rat.carrying!=null){
     this.steals++;escape(rat.carrying);
     note(rat.path===1?'Die Ratte ist im Wandloch verschwunden.':'Die Ratte ist im Gully verschwunden.');
    }
    rat.art.dispose();this.scene.remove(rat.root);this.rats=this.rats.filter(k=>k!==rat);
   }
  }
 }
}
