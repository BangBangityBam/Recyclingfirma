import * as T from 'three';
type Loot={x:number,z:number,id:number};
type Rat={root:T.Group,goal:Loot|null,carrying:number|null,path:number,age:number,from: number,tail:T.Mesh};
const vents=[new T.Vector3(-7.9,0,8.67),new T.Vector3(10.07,0,-3.75)];
export class RatSystem {
 rats:Rat[]=[];timer=37;next=0;
 trap=false;
 steals=0;
 caught=0;
 private trapNode=new T.Group();
 constructor(private readonly scene:T.Scene){
  const drain = new T.Mesh(new T.CylinderGeometry(.54,.54,.035,10),new T.MeshLambertMaterial({color:0x344046}));
  drain.position.set(vents[0].x,.018,vents[0].z);scene.add(drain);
  const hole = new T.Mesh(new T.BoxGeometry(.08,.37,.62),new T.MeshLambertMaterial({color:0x20272a}));
  hole.position.set(vents[1].x,.20,vents[1].z);scene.add(hole);
  const cage=new T.MeshLambertMaterial({color:0x718e71,wireframe:true});
  const housing=new T.Mesh(new T.BoxGeometry(.65,.39,.89,3,2,4),cage);housing.position.y=.23;
  this.trapNode.add(housing);
  this.trapNode.position.set(vents[0].x+.34,0,vents[0].z-.42); this.trapNode.rotation.y=-.36;
  this.trapNode.visible=false;scene.add(this.trapNode);
 }
 setTrap(enabled:boolean){this.trap=enabled;this.trapNode.visible=enabled;}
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
  this.scene.add(root);this.rats.push({root,goal:null,carrying:null,path,age:0,from:path,tail});
 }
 update(dt:number,loot:Loot[],take:(id:number,x:number,z:number)=>boolean,escape:(id:number)=>void,follow:(id:number,x:number,z:number)=>void,recover:(id:number,x:number,z:number)=>void,note:(text:string)=>void){
  this.timer-=dt;
  if(this.timer<=0&&loot.length>0&&this.rats.length<1){
   this.spawn(this.next++%vents.length);this.timer=32;
  }
  for(const rat of [...this.rats]){
   rat.age+=dt;
   const p=rat.root.position;
   if(rat.carrying==null&&rat.age<17){
    rat.goal=loot.filter(l=>Math.hypot(p.x-l.x,p.z-l.z)<18).sort((a,b)=>((a.x-p.x)**2+(a.z-p.z)**2)-((b.x-p.x)**2+(b.z-p.z)**2))[0]??null;
   }else rat.goal=null;
   const vent=vents[rat.path], target=rat.goal??vent, x=target.x-p.x,z=target.z-p.z;
   const d=Math.hypot(x,z);
   if(d>.001){
    const step=Math.min(d,dt*(rat.carrying==null?2.07:2.67));
    p.x+=x/d*step;p.z+=z/d*step;
    rat.root.rotation.y=Math.atan2(x,z);
   }
   p.y=.129+Math.sin(rat.age*24)*.019;
   rat.tail.rotation.y=Math.sin(rat.age*23)*.29;
   if(rat.goal&&d<.28&&take(rat.goal.id,p.x,p.z)){
    rat.carrying=rat.goal.id;rat.goal=null;
    note('Eine Ratte hat ein kleines Teil geschnappt!');
   }
   if(rat.carrying!=null)follow(rat.carrying,p.x,p.z);
   if(!rat.goal&&d<.25&&rat.age>.4){
    if(rat.carrying!=null){
     if(rat.path===0&&this.trap){
      this.caught++;recover(rat.carrying,p.x+.30,p.z-.72);
      note('Lebendfalle: Ratte gefangen, Schrott gerettet. +$5 Bonus');
     }else{
      this.steals++;escape(rat.carrying);
      note(rat.path===0?'Die Ratte ist im Gully verschwunden.':'Die Ratte ist im Wandloch verschwunden.');
     }
    }
    this.scene.remove(rat.root);this.rats=this.rats.filter(k=>k!==rat);
   }
  }
 }
}
