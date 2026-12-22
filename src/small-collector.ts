import * as T from 'three';
import {HALL} from './hall';
import {BELT_IN} from './sorter';
type Shape=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export const COLLECTOR_CONTROL={x:7.35,z:-8.91};
export const COLLECTOR_PRICES=[135,175,230,300,390] as const;
const parking=[[5.42,-9.63],[7.1,-10.6],[8.7,-10.6],[7.1,-12.3],[8.7,-12.3]];
const colors=[0x16b4ae,0xff9f21,0x598bff,0xe6677d,0xab81ef];
type Point={x:number,z:number};
type Clear=(x:number,z:number)=>boolean;
export type Goal<S>=Point & {key:object,valid:()=>boolean,take:()=>S|null};
type Load={mesh:T.Object3D};
const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
const step=.6,columns=Math.ceil((HALL.maxX-HALL.minX)/step),rows=Math.ceil((HALL.maxZ-HALL.minZ)/step);
const index=(x:number,z:number)=>Math.round((x-HALL.minX)/step)+columns*Math.round((z-HALL.minZ)/step);
const point=(i:number)=>({x:HALL.minX+(i%columns)*step,z:HALL.minZ+Math.floor(i/columns)*step});
const inside=(x:number,z:number)=>x>HALL.minX+.95&&x<HALL.maxX-.95&&z>HALL.minZ+.95&&z<HALL.maxZ-.95;

// Only one search runs at a time. Reuse the scratch space across the fleet.
const previous=new Int16Array(columns*rows),queue=new Int16Array(columns*rows);
const candidates=new Int16Array(columns*rows);
function line(a:Point,b:Point,clear:Clear){
 const count=Math.ceil(dist(a,b)/.055);
 for(let j=1;j<=count;j++)if(!clear(a.x+(b.x-a.x)*j/count,a.z+(b.z-a.z)*j/count))return false;
 return true;
}
// Search for a reachable pickup position, including at the sides of an obstacle.
// Compact the grid path into unobstructed straight segments for smooth travel.
function plan<G extends Point>(start:Point,goals:G[],reach:number,clear:Clear){
 if(!goals.length)return;
 previous.fill(-1);candidates.fill(-1);
 const radius=Math.ceil(reach/step);
 for(let j=0;j<goals.length;j++){
  const g=goals[j],center=index(g.x,g.z);
  for(let u=-radius;u<=radius;u++)for(let v=-radius;v<=radius;v++){
   const i=center+u+v*columns;
   if(i>=0&&i<candidates.length&&dist(point(i),g)<=reach)candidates[i]=j;
  }
 }
 const origin=index(start.x,start.z);
 queue[0]=origin;previous[origin]=origin;
 let end=1;
 for(let head=0;head<end;head++){
  const i=queue[head],here=i===origin?start:point(i);
  const target=goals[candidates[i]];
  if(target&&dist(here,target)<=reach){
   const path:Point[]=[];
   for(let n=i;n!==origin;n=previous[n])path.push(point(n));
   let anchor=start;
   const route:Point[]=[];
   while(path.length){
    let k=path.length-1;
    while(k>0&&line(anchor,path[k-1],clear))k--;
    if(!line(anchor,path[k],clear))return;
    anchor=path[k];route.push(anchor);path.length=k;
   }
   return {target,route};
  }
  for(const next of [i+1,i-1,i+columns,i-columns]){
   if(previous[next]!==-1)continue;
   const {x,z}=point(next);
   previous[next]=-2;
   if(!inside(x,z)||!clear(x,z))continue;
   if(i===origin&&!line(start,{x,z},clear)){previous[next]=-1;continue;}
   previous[next]=i;queue[end++]=next;
  }
 }
}
export class SmallCollector<S extends Load>{
 readonly root=new T.Group();
 readonly cart=new T.Group();
 readonly point=new T.Vector3();
 private lamp:T.Mesh;
 private route:Point[]=[];
 private goal:Goal<S>|null=null;
 private retry=0;
 private stuck=0;
 load:S|null=null;
 state='Abgestellt';
 get claim(){return this.goal?.key;}
 constructor(scene:T.Scene,box:Shape,readonly id:number){
  scene.add(this.root);this.root.add(this.cart);
  const [x,z]=parking[id];this.point.set(x,0,z);this.cart.position.copy(this.point);
  this.retry=.13*id;
  const paint=colors[id],frame=new T.Group();this.cart.add(frame);
  box(frame,0,.22,0,.86,.24,1.13,0x203d4d);
  box(frame,0,.43,0,.84,.23,1.02,paint);
  box(frame,0,.57,.06,.69,.09,.7,0x304652);
  box(frame,0,.45,-.52,.66,.18,.06,0x102731);
  for(const side of [-1,1]){
   box(frame,side*.19,.46,-.56,.105,.063,.035,0x97f6ff);
   box(frame,side*.38,.61,.08,.072,.16,.78,paint);
   for(const z of [-.32,.31])box(frame,side*.45,.12,z,.19,.24,.28,0x293536);
  }
  for(let j=0;j<=id;j++)box(frame,(j-id*.5)*.115,.43,.52,.07,.12,.028,0xf8f0da);
  this.lamp=box(this.cart,0,.59,-.41,.26,.08,.12,0xffe066);
 }
 position(x:number,z:number,yaw:number,height:number){
  if(!inside(x,z))return;
  this.point.set(x,height,z);this.cart.position.copy(this.point);this.cart.rotation.y=yaw;
 }
 restore(load:S){this.load=load;this.placeLoad();}
 private placeLoad(){
  if(!this.load)return;
  this.load.mesh.position.copy(this.point);this.load.mesh.position.y+=.76;
  this.load.mesh.rotation.set(.1,this.cart.rotation.y,0);
 }
 update(dt:number,enabled:boolean,height:(x:number,z:number)=>number,clear:Clear,search:(pile:boolean)=>Goal<S>[],deliver:(item:S)=>boolean){
  this.lamp.visible=enabled;
  if(!enabled){
   this.state=this.load?'Pausiert mit Ladung':'Aus';this.goal=null;this.route.length=0;return;
  }
  if(this.goal&&!this.goal.valid()){this.goal=null;this.route.length=0;}
  if((this.retry-=dt)>0)return;
  if(!this.route.length){
   if(this.load&&dist(this.point,BELT_IN)<=1.95){
    if(deliver(this.load)){this.load=null;this.state='Abgeladen';this.retry=.16;}
    else{this.state='Sortierband voll';this.retry=.42;}
    return;
   }
   if(this.goal&&dist(this.point,this.goal)<=1.22){
    this.load=this.goal.take();this.goal=null;this.placeLoad();this.retry=.18;return;
   }
   if(this.load){
    const path=plan(this.point,[BELT_IN],1.93,clear);
    if(path)this.route=path.route;
   }else{
    const path=plan(this.point,search(false),1.2,clear)??plan(this.point,search(true),1.2,clear);
    this.goal=path?.target??null;
    if(path)this.route=path.route;
    if(this.goal&&!this.route.length)return;
   }
   if(!this.route.length){
    this.state=this.load?'Wartet auf freien Weg':'Sucht Kleinteile';
    this.retry=.7+this.id*.09;return;
   }
  }
  const p=this.route[0],d=dist(this.point,p),t=Math.min(1,dt*5.35/Math.max(.001,d));
  const dx=p.x-this.point.x,dz=p.z-this.point.z,x=this.point.x+t*dx,z=this.point.z+t*dz;
  if(!clear(x,z)){
   this.state='Wartet auf freien Weg';this.stuck+=dt;
   if(this.stuck>.22+.06*this.id){
    this.route.length=0;this.goal=null;this.stuck=0;this.retry=.08+.04*this.id;
   }
   return;
  }
  this.stuck=0;this.state=this.load?'Zum Sortierband':'Zum Schrott';
  this.position(x,z,Math.atan2(-dx,-dz),height(x,z));this.placeLoad();
  if(t===1)this.route.shift();
 }
}
