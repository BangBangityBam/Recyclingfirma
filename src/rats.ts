import * as T from 'three';
type Loot={x:number,z:number,id:number};
type Rat={root:T.Group,goal:Loot|null,carrying:number|null,path:number,age:number,from: number,tail:T.Mesh,frightened:boolean};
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
 private placement:RatTrapPlacement|null=null;
 constructor(private readonly scene:T.Scene){
  // Floor grates are flush with the concrete. The eastern wall opening is
  // separate from the gate and the other entry drains.
  const grateMat=new T.MeshLambertMaterial({color:0x66716e});
  for(const index of [0,2,3]){
   const vent=vents[index],drain=new T.Group();
   drain.position.copy(vent);
   const rim=new T.Mesh(new T.CylinderGeometry(.54,.54,.035,16),grateMat);
   rim.position.y=.017;drain.add(rim);
   const recess=new T.Mesh(new T.CylinderGeometry(.435,.435,.012,16),new T.MeshLambertMaterial({color:0x20272a}));
   recess.position.y=.038;drain.add(recess);
   for(const offset of [-.24,-.12,0,.12,.24]){
    const bar=new T.Mesh(new T.BoxGeometry(.045,.023,2*Math.sqrt(.40**2-offset**2)),grateMat);
    bar.position.set(offset,.055,0);drain.add(bar);
   }
   drain.name='Rattengully';scene.add(drain);
  }
  const hole=new T.Mesh(new T.BoxGeometry(.08,.37,.62),new T.MeshLambertMaterial({color:0x20272a}));
  hole.name='Rattenwandloch';hole.position.set(vents[1].x,.20,vents[1].z);scene.add(hole);
  // A real open-sided barred live trap rather than a triangulated wire box.
  const steel=new T.MeshLambertMaterial({color:0x82918b}),base=new T.MeshLambertMaterial({color:0x43544e}),latch=new T.MeshLambertMaterial({color:0xe0b16b});
  const bar=(x:number,y:number,z:number,w:number,h:number,d:number,material=steel)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);this.trapNode.add(mesh);
  };
  bar(0,.045,0,.65,.058,.89,base);
  for(const side of [-1,1]){
   for(const y of [.085,.405])bar(side*.31,y,0,.032,.032,.89);
   for(let z=-.42;z<=.425;z+=.105)bar(side*.31,.245,z,.021,.33,.021);
  }
  for(let z=-.42;z<=.425;z+=.105)bar(0,.405,z,.65,.022,.022);
  for(const z of [-.43,.43]){bar(0,.405,z,.65,.034,.034);bar(0,.085,z,.65,.026,.025);}
  for(let x=-.29;x<=.295;x+=.096)bar(x,.245,-.43,.021,.33,.021);
  bar(0,.086,.16,.26,.022,.23,steel);bar(0,.416,.40,.12,.036,.065,latch);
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
  this.trapNode.visible=true;return true;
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
  const bodyMat=new T.MeshLambertMaterial({color:0x55463e}),earMat=new T.MeshLambertMaterial({color:0xa37773});
  const body=new T.Mesh(new T.SphereGeometry(.145,7,5),bodyMat);body.scale.set(.77,.82,1.38);root.add(body);
  const head=new T.Mesh(new T.SphereGeometry(.09,7,5),bodyMat);head.position.set(0,.004,.17);root.add(head);
  for(const side of [-1,1]){
   const ear=new T.Mesh(new T.SphereGeometry(.048,6,4),earMat);
   ear.scale.set(1,1,.36);ear.position.set(side*.058,.067,.155);root.add(ear);
  }
  const tail=new T.Mesh(new T.BoxGeometry(.019,.018,.24),earMat);tail.position.set(0,-.05,-.245);root.add(tail);
  this.scene.add(root);this.rats.push({root,goal:null,carrying:null,path,age:0,from:path,tail,frightened:false});
 }
 update(dt:number,loot:Loot[],take:(id:number,x:number,z:number)=>boolean,escape:(id:number)=>void,follow:(id:number,x:number,z:number)=>void,recover:(id:number,x:number,z:number)=>void,note:(text:string)=>void){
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
   p.y=.129+Math.sin(rat.age*24)*.019;
   rat.tail.rotation.y=Math.sin(rat.age*23)*.29;
   if(rat.goal&&d<.28&&take(rat.goal.id,p.x,p.z)){
    rat.carrying=rat.goal.id;rat.goal=null;
    note('Eine Ratte hat ein kleines Teil geschnappt!');
   }
   if(rat.carrying!=null){
    const mouth=this.mouth(rat);follow(rat.carrying,mouth.x,mouth.z);
    if(this.trapHit(x0,z0,p.x,p.z)){
     this.caught++;
     const at=this.placement!;
     recover(rat.carrying,at.x+.30,at.z-.72);
     note('Lebendfalle: Ratte gefangen, Schrott gerettet. +$5 Bonus');
     this.scene.remove(rat.root);this.rats=this.rats.filter(k=>k!==rat);
     continue;
    }
   }
   if(!rat.goal&&Math.hypot(vent.x-p.x,vent.z-p.z)<.25&&rat.age>.4){
    if(rat.carrying!=null){
     this.steals++;escape(rat.carrying);
     note(rat.path===1?'Die Ratte ist im Wandloch verschwunden.':'Die Ratte ist im Gully verschwunden.');
    }
    this.scene.remove(rat.root);this.rats=this.rats.filter(k=>k!==rat);
   }
  }
 }
}
