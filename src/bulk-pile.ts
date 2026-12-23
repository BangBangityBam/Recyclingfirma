import initial from './initial-contacts.json';
import {meshContact,Surface} from './mesh-contact';
const {abs,sqrt,sin,cos,floor:floorInt,imul}=Math;
import {PileContact} from './pile-contact';
import type {Body} from 'cannon-es';
import {scrapModel} from './pile-art';
import {profile,grid,contact,type Profile} from './contact-profile';
import * as T from 'three';
import {aimBoxDistance} from './aim-box';
export const FLOOR_LIMIT=10_000, START_TOTAL=4_000, CHUTE_BATCH=500;
// Persist floor rotations separately so a newly exposed part keeps its angle on reload.
const FLAT=25_000_000;
const CX=-20,CZ=6,NX=39,NZ=35;
const pattern='05150254505250350512';
type Spec={size:number[],color:number,mass:number,vol:number};
// Columns only encode inventory for older saves. They do not determine poses.
type Column={rad:number,bits:string,seed:number,index:number};
export type PilePick={col:Column,kind:number,x:number,y:number,z:number,angle:number,
 shape:Profile,rotation:T.Quaternion,rx:number,ry:number,rz:number,id:number,seed:number,
 support:PilePick|null,above:Set<PilePick>,live:boolean,drawY:number,drawX?:number,drawZ?:number};
const bucket=(x:number,z:number)=>floorInt(x)+64*floorInt(z);
function random(n:number){
 let a=imul(n^(n>>>16),0x7feb352d);
 a=imul(a^(a>>>15),0x846ca68b);
 return ((a^(a>>>16))>>>0)/4294967296;
}
export class BulkPile{
 private cols:Column[]=[];
 private pieces:PilePick[]=[];
 private bins=new Map<number,PilePick[]>();
 private bodies:T.InstancedMesh[]=[];
 private fallback:T.Mesh[]=[];
 private shadows:T.InstancedMesh|null=null;
 private proxies:T.Mesh[]=[];
 private picker=new T.Raycaster();
 private sweep=new PileContact();
 private dirty=true;
 private serial=0;
 private nextId=0;
 private sampleIndex=0;
 private lastX=Infinity;
 private lastZ=Infinity;
 private falling=new Set<PilePick>();
 private pool:Surface[][]=Array.from({length:6},()=>[]);
 private motion=new Map<PilePick,{surface:Surface,x:number,z:number,y:number,start:T.Quaternion,angle:T.Quaternion,time:number,duration:number}>();
 private animate(p:PilePick,x:number,y:number,z:number,start:T.Quaternion){
  p.drawY=y;
  const surface=this.motion.get(p)?.surface??this.pool[p.kind].pop()??new Surface(p.kind);
  this.motion.set(p,{surface,x,z,y,start:start.clone(),angle:start.clone(),time:0,duration:Math.max(.22,sqrt(2*abs(y-p.y)/9.81))});
  this.falling.add(p);
 }
 private cache='';
 total=0;
 constructor(scene:T.Scene,private specs:Spec[],private webgl:boolean){
  for(let iz=0;iz<NZ;iz++)for(let ix=0;ix<NX;ix++){
   const u=(ix-19)/19,v=(iz-17)/17,rad=u*u+v*v;
   if(rad<=1)this.cols.push({index:this.cols.length,rad,bits:'',seed:iz*NX+ix});
  }
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  this.proxies=specs.map((s,i)=>scrapModel(i));
  if(webgl){
   // One soft contact patch per exposed floor piece. The pile itself
   // gets its contact shading from vertex colors on the support surface.
   const pixels=new Uint8Array(32*32*4);
   for(let i=0;i<1024;i++){
    const r=Math.hypot(i%32-15.5,floorInt(i/32)-15.5)/16;
    pixels.set([19,29,44,Math.round(195*Math.max(0,1-r*r)**2)],4*i);
   }
   const texture=new T.DataTexture(pixels,32,32);texture.needsUpdate=true;
   texture.magFilter=T.LinearFilter;
   const shade=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false});
   this.shadows=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),shade,FLOOR_LIMIT);
   this.shadows.frustumCulled=false;this.shadows.count=0;scene.add(this.shadows);

   for(const cell of this.displayCells)for(const proxy of this.proxies){
    const mesh=new T.InstancedMesh(proxy.geometry,mat,64);
    mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);this.bodies.push(mesh);
   }
  }else{
   // The software renderer has a fixed drawing budget and one shape per kind.
   const box=new T.BoxGeometry();
   for(let i=0;i<150;i++){
    const m=new T.Mesh(box,mat);m.visible=false;scene.add(m);this.fallback.push(m);
   }
  }
 }
 get encoded(){return this.cols.map(c=>c.bits).join('|');}
 get layout(){
  // Preserve order and scatter choices, reconstruct contacts on load.
  if(!this.cache)this.cache='@'+this.pieces.map(p=>p.col.index.toString(36).padStart(2,'0')+p.seed.toString(36).padStart(6,'0')).join('');
  return this.cache;
 }
 restore(value:string,layout?:string){
  const rows=value.split('|'),count=rows.reduce((n,r)=>n+r.length,0);
  if(rows.length!==this.cols.length||rows.some(r=>!/^[0-5]*$/.test(r)||r.length>64)||count>FLOOR_LIMIT)return false;
  this.pieces=[];this.bins.clear();this.falling.clear();this.motion.clear();this.nextId=this.total=0;this.cache='';
  for(const c of this.cols)c.bits='';
  const order:{c:Column,seed:number}[]=[];
  const seen=new Uint8Array(rows.length);
  const migrate=layout?.startsWith('!'),current=migrate||layout?.startsWith('@'),stride=current?8:7;
  if(current)layout=layout!.slice(1);
  if(layout&&layout.length===count*stride&&/^[0-9a-z]+$/.test(layout)){
   for(let i=0;i<layout.length;i+=stride){
    const c=this.cols[parseInt(layout.slice(i,i+2),36)],seed=parseInt(layout.slice(i+2,i+stride),36);
    if(!c||current&&seed>=128*2048*2048||++seen[c.index]>rows[c.index].length)break;
    order.push({c,seed});
   }
  }
  // Only the identical, unmodified prefix can reuse offline contacts.
  let prefix=true;
  const restoreOne=(c:Column,kind:number,seed?:number)=>{
   const row=initial[this.total];
   prefix=prefix&&!!row&&row[0]===c.index&&row[1]===kind&&(seed===undefined||current&&row[2]===seed);
   this.drop(c,kind,seed,!!current,undefined,prefix?row:undefined,!!migrate);
  };
  if(order.length===count){
   for(const {c,seed} of order)restoreOne(c,Number(rows[c.index][c.bits.length]),seed);
  }else{
   const entries=this.cols.flatMap(c=>Array.from(rows[c.index],(k,i)=>({c,k,score:this.dropScore(c)+i*.086})));
   entries.sort((a,b)=>a.score-b.score||a.c.index-b.c.index);
   for(const {c,k} of entries)restoreOne(c,Number(k));
  }
  this.serial=this.total;this.dirty=true;return true;
 }
 addMixed(count:number,useBaked=true){
  let prefix=useBaked&&this.nextId===0;
  const requested=Math.min(count,FLOOR_LIMIT-this.total);
  if(requested<=0)return 0;
  // Keep the original layout and column-order tie break; only the winner changes after a drop.
  const heap=this.cols.flatMap((c,i)=>c.bits.length<64?[{c,i,score:this.dropScore(c)}]:[]);
  const less=(a:typeof heap[number],b:typeof heap[number])=>a.score<b.score||(a.score===b.score&&a.i<b.i);
  const siftDown=(start:number)=>{
   let i=start;
   while(i*2+1<heap.length){
    let next=i*2+1;
    if(next+1<heap.length&&less(heap[next+1],heap[next]))next++;
    if(!less(heap[next],heap[i]))break;
    const prev=heap[i];heap[i]=heap[next];heap[next]=prev;i=next;
   }
  };
  for(let i=(heap.length>>1)-1;i>=0;i--)siftDown(i);
  let made=0;
  for(;made<requested&&heap.length;made++){
   const entry=heap[0],c=entry.c;
   const kind=Number(pattern[(this.serial++*7)%pattern.length]),row=initial[this.total];
   prefix=prefix&&!!row&&row[0]===c.index&&row[1]===kind;
   this.drop(c,kind,undefined,false,undefined,prefix?row:undefined);
   if(c.bits.length===64){
    const last=heap.pop()!;
    if(heap.length)heap[0]=last;
   }else entry.score=this.dropScore(c);
   siftDown(0);
  }
  if(made)this.dirty=true;return made;
 }
 private dropScore(c:Column){return c.rad*1.22+c.bits.length*.086+((c.seed*29)%101)*.0015;}
 // The spatial index only needs centers. All banked items have radius < .60 m.
 private around(x:number,z:number,dx:number,dz:number,visit:(p:PilePick)=>void){
  for(let j=floorInt(z-dz);j<=floorInt(z+dz);j++)for(let i=floorInt(x-dx);i<=floorInt(x+dx);i++){
   const list=this.bins.get(i+64*j);
   if(list)for(const p of list)visit(p);
  }
 }
 private pose(p:PilePick,seed:number,flat=false){
  p.seed=seed;
  const n=seed*7,angle=random(n)*Math.PI*2;
  const r=sqrt(random(n+1)),spread=.88+.12*random(n+2);
  p.x=CX+10.55*spread*r*sin(angle);p.z=CZ+13*spread*r*cos(angle);
  if(seed>=50_000_000){
   const cell=seed-50_000_000;
   p.x=cell%2500/100-32;p.z=floorInt(cell/2500)/100-9;
  }
  const pose=floorInt(random(n+3)*16)+(flat||random(n+4)<.21?0:16*(1+floorInt(random(n+5)*7)));
  this.place(p,p.x,p.z,pose);
  return r;
 }
 private place(p:PilePick,x:number,z:number,pose:number){
  const ix=Math.round((x+32)/grid),iz=Math.round((z+10)/grid);
  p.seed=(pose*2048+iz)*2048+ix;
  p.x=ix*grid-32;p.z=iz*grid-10;
  p.angle=pose%16*Math.PI/8;
  const a=p.shape=profile(p.kind,this.specs[p.kind].size,pose);
  p.rotation.copy(a.rotation);p.rx=a.rx;p.ry=a.ry;p.rz=a.rz;
 }
 private decode(p:PilePick,code:number){
  this.place(p,code%2048*grid-32,(code>>11)%2048*grid-10,code>>22);
 }
 private land(p:PilePick,exact=true,estimate=true){
  // The raster is a fast lower bound only. Resolve all potential contacts
  // above that bound using the original triangles, including narrow edges.
  if(exact&&estimate)this.land(p,false);
  let height=exact&&estimate?Math.max(p.shape.down,p.y-1e-6):p.shape.down;
  p.support=null;
  this.around(p.x,p.z,p.rx+.62,p.rz+.62,q=>{
   if(q.id>=p.id||q.y+q.shape.up+p.shape.down<=height||abs(p.x-q.x)>=p.rx+q.rx||abs(p.z-q.z)>=p.rz+q.rz)return;
   const h=exact?meshContact(p.shape.surface,q.shape.surface,q.x-p.x,q.z-p.z,height-q.y):
    contact(p.shape,q.shape,q.x-p.x,q.z-p.z);
   if(h<=height-q.y)return;
   const y=q.y+h;
   if(y>height){height=y;p.support=q;}
  });
  // A grid sample can fall precisely on a shared wall. Discard its lower
  // bound if none of the real faces confirmed it, and search down to the floor.
  if(exact&&estimate&&!p.support&&height>p.shape.down)return this.land(p,true,false);
  p.y=p.support?height:p.shape.down;
 }
 // Gravity can pivot a load away from the point supporting it. Only accept
 // downhill moves. For buried parts keep the original column free for descent.
 private relax(p:PilePick,exact=true){
  for(let step=0;step<3;step++){
   const q=p.support;
   if(!q){
    // A tilted part that loses its last support can tip onto a flat face.
    const saved=p.seed,level=p.y;
    this.place(p,p.x,p.z,(saved>>22)%16);this.land(p,exact);
    if(p.support||p.y>level){this.decode(p,saved);this.land(p,exact);}
    break;
   }
   const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)||1;
   const x=p.x,z=p.z,pose=p.seed>>22,yaw=pose%16;
   let best=p.seed,level=p.y;
   for(let i=0;i<3;i++){
    const dist=(i===0?3:5)*grid;
    const turn=i===0?pose:i===1?yaw:yaw+16*((pose/16+1|0)%8);
    this.place(p,x+dx/d*dist,z+dz/d*dist,turn);this.land(p,exact);
    if(p.y<level-.003){best=p.seed;level=p.y;}
   }
   this.decode(p,best);this.land(p,exact);
   if(x===p.x&&z===p.z)break;
  }
 }
 // When only a rim catches the load, search for a downhill pivot before
 // accepting that pose. Keep all blocked moves out of the final placement.
 private balance(p:PilePick){
  const q=p.support;
  if(!q)return;
  const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);
  if(d<.55*Math.min(p.rx+q.rx,p.rz+q.rz))return;
  const start=p.seed,level=p.y,x=p.x,z=p.z,pose=start>>22;
  let best=level-.012,winner=start;
  for(const n of [3,7,12,17]){
   const r=n*grid/d;
   this.place(p,x+dx*r,z+dz*r,pose);
   this.land(p,false);
   if(p.y>=best)continue;
   this.land(p,true,false);
   if(p.y<best){winner=p.seed;best=p.y;}
   if(!p.support)break;
  }
  if(winner===start){
   this.decode(p,start);p.y=level;p.support=q;return;
  }
  this.decode(p,winner);this.land(p);
  if(!p.support)this.relax(p);
 }
 private drop(col:Column,kind:number,saved?:number,current=false,from?:T.Quaternion,baked?:number[],migrate=false){
  const p:PilePick={col,kind,shape:profile(kind,this.specs[kind].size,0),x:0,y:0,z:0,angle:0,rotation:new T.Quaternion(),rx:0,ry:0,rz:0,
   id:this.nextId++,seed:0,support:null,above:new Set(),live:true,drawY:0};
  // Sweep different trajectories under gravity. Prefer low, stable contacts
  // with a bias towards the chute. No terrain or vertical support columns.
  let winner=saved??0;
  if(saved===undefined&&!baked){
   let best=Infinity;
   for(let i=0;i<6;i++){
    const seed=(p.id*71+col.seed*997+i*137+239)%FLAT;
    const r=this.pose(p,seed);
    this.land(p,false);
    const score=p.y+2.65*r*r+.08*random(seed+91);
    if(score<best){winner=seed;best=score;}
   }
  }
  if(baked){
   this.decode(p,baked[2]);p.y=baked[3];p.support=this.pieces[baked[4]]??null;
  }else if(current){this.decode(p,winner);this.land(p);}
  else{
   const flat=winner>=FLAT&&winner<2*FLAT;
   this.pose(p,flat?winner-FLAT:winner,flat);
   if(from){
    let dot=-1,choice=0;
    for(let i=0;i<128;i++){
     const v=abs(from.dot(profile(kind,this.specs[kind].size,i).rotation));
     if(v>dot){dot=v;choice=i;}
    }
    this.place(p,p.x,p.z,choice);
   }
   this.land(p,false);
   if(!p.support){
    const prev=p.seed;
    this.place(p,p.x,p.z,(prev>>22)%16);this.land(p,false);
    if(p.support){this.decode(p,prev);this.land(p,false);}
   }else this.relax(p,false);
   this.land(p);
  }
  if(!baked&&(!current||migrate))this.balance(p);
  p.drawY=p.y;
  p.support?.above.add(p);
  const key=bucket(p.x,p.z);
  let bin=this.bins.get(key);
  if(!bin)this.bins.set(key,bin=[]);
  bin.push(p);this.pieces.push(p);col.bits+=kind;
  this.total++;this.dirty=true;this.cache='';
  return p;
 }
 settle(kind:number,x:number,z:number,from?:T.Quaternion,y?:number){
  if(kind<0||kind>=this.specs.length||this.total>=FLOOR_LIMIT||
   x< -31||x> -9||z< -8||z>20||(!from&&this.height(x,z)<.13))return false;
  const col=this.cols.find(c=>c.bits.length<64);
  if(!col)return false;
  // Reserve a range of seeds for objects actually dropped by the player.
  const p=this.drop(col,kind,50_000_000+Math.round((x+32)*100)+2500*Math.round((z+9)*100),false,from);
  if(from&&y!==undefined)this.animate(p,x,y,z,from);

  return true;
 }
 height(x:number,z:number){
  if(!this.total||abs(x-CX)>12||abs(z-CZ)>15)return 0;
  let top=0;
  this.around(x,z,.85,.85,p=>{
   const d=Math.hypot(x-p.x,z-p.z);
   if(d<.8)top=Math.max(top,p.y+p.ry-.045-1.15*d);
  });
  return top;
 }
 supportHeight(lo:{x:number,y:number,z:number},hi:{x:number,y:number,z:number},body?:Body){
  if(!this.total||hi.x<CX-12||lo.x>CX+12||hi.z<CZ-15||lo.z>CZ+15)return 0;
  this.sweep.begin(lo,hi,body);
  let y=0;
  this.around((hi.x+lo.x)/2,(hi.z+lo.z)/2,(hi.x-lo.x)/2+.60,(hi.z-lo.z)/2+.60,p=>{
   if(p.y+p.ry<=y||lo.x>=p.x+p.rx||hi.x<=p.x-p.rx||lo.z>=p.z+p.rz||hi.z<=p.z-p.rz)return;
   y=Math.max(y,this.sweep.box(p,this.specs[p.kind].size,p.rotation));
  });
  return y;
 }
 pick(origin:T.Vector3,dir:T.Vector3,range:number,minDot:number,hand:boolean,mass:number,volume:number){
  let best:PilePick|null=null,score=Infinity;
  this.around(origin.x,origin.z,range,range,p=>{
   const s=this.specs[p.kind];
   if(this.falling.has(p)||(hand&&s.mass>2)||(!hand&&p.kind===5)||s.mass>mass||s.vol>volume||p.above.size)return;
   const dx=p.x-origin.x,dy=p.y-origin.y,dz=p.z-origin.z,length=Math.hypot(dx,dy,dz);
   const dot=(dx*dir.x+dy*dir.y+dz*dir.z)/Math.max(.015,length);
   if(length<=range&&dot>=minDot&&length*(1.65-dot)<score){best=p;score=length*(1.65-dot);}
  });
  return best as PilePick|null;
 }
 visiblePiece(p:PilePick){
  if(!this.webgl)return this.fallback.find(m=>m.visible&&m.userData.piece===p);
  const mesh=this.proxies[p.kind];
  mesh.position.set(p.drawX??p.x,p.drawY,p.drawZ??p.z);
  mesh.quaternion.copy(this.motion.get(p)?.angle??p.rotation);
  mesh.scale.fromArray(this.specs[p.kind].size);
  return mesh;
 }
 aimAt(ray:T.Ray,range:number,margin=0,precise=false){
  let piece:PilePick|null=null,near=range;
  const center=new T.Vector3();
  this.around(ray.origin.x,ray.origin.z,range+.60,range+.60,p=>{
   if(this.falling.has(p))return;
   center.set(p.drawX??p.x,p.drawY,p.drawZ??p.z);
   if(ray.distanceSqToPoint(center)>.45||center.distanceToSquared(ray.origin)>(near+.65)**2)return;
   const size=this.specs[p.kind].size;
   let distance=aimBoxDistance(ray,center,p.rotation,size,margin);
   if(precise&&distance<=near){
    const proxy=this.proxies[p.kind];proxy.position.copy(center);proxy.quaternion.copy(p.rotation);
    proxy.scale.fromArray(size);proxy.updateMatrixWorld();
    this.picker.ray.copy(ray);this.picker.far=near;
    distance=this.picker.intersectObject(proxy,false)[0]?.distance??Infinity;
   }
   if(distance<=near){near=distance;piece=p;}
  });
  return piece?{piece:piece as PilePick,distance:near}:null;
 }
 collectable(skip:Set<object>,limit:number){
  const result:PilePick[]=[];
  for(let n=0;n<this.total&&result.length<limit;n++){
   const p=this.pieces[this.sampleIndex++%this.total],s=this.specs[p.kind];
   if(!this.falling.has(p)&&!p.above.size&&!skip.has(p)&&s.vol<=2&&s.mass<=1.8)result.push(p);
  }
  return result;
 }
 nearbyLight(x:number,z:number,range:number){
  let best:PilePick|null=null,near=range;
  this.around(x,z,range,range,p=>{
   const s=this.specs[p.kind],d=Math.hypot(x-p.x,z-p.z);
   if(!p.above.size&&s.vol<=2&&s.mass<=1.8&&d<near){near=d;best=p;}
  });
  return best as PilePick|null;
 }
 take(p:PilePick){
  if(!p.live)return false;
  const index=this.pieces.indexOf(p);
  if(index<0)return false;
  const bin=this.bins.get(bucket(p.x,p.z))!;
  bin.splice(bin.indexOf(p),1);p.live=false;p.support?.above.delete(p);this.falling.delete(p);this.motion.delete(p);
  const i=this.pieces.slice(0,index).filter(q=>q.col===p.col).length;
  p.col.bits=p.col.bits.slice(0,i)+p.col.bits.slice(i+1);
  this.pieces.splice(index,1);this.total--;this.dirty=true;this.cache='';
  // Resolve the dependency chain from bottom to top. Unrelated pieces sleep.
  const moved=new Set(p.above);
  for(const q of moved)for(const upper of q.above)moved.add(upper);
  for(const q of [...moved].sort((a,b)=>a.id-b.id)){
   q.support?.above.delete(q);
   const x=q.x,z=q.z,start=q.rotation.clone();
   this.land(q);
   if(q.drawY-q.y>.03&&!q.above.size){
    const before=q.seed,old=bucket(x,z);
    this.relax(q);this.balance(q);
    let blocked=false;
    this.around(q.x,q.z,1.25,1.25,r=>{
     if(r.id>q.id&&r.y<q.y+meshContact(r.shape.surface,q.shape.surface,q.x-r.x,q.z-r.z))blocked=true;
    });
    if(blocked){this.decode(q,before);this.land(q);}
    const key=bucket(q.x,q.z);
    if(old!==key){
     const b=this.bins.get(old)!;b.splice(b.indexOf(q),1);
     if(!this.bins.has(key))this.bins.set(key,[]);
     this.bins.get(key)!.push(q);
    }
   }
   q.support?.above.add(q);this.animate(q,x,q.drawY,z,start);
  }
  p.above.clear();
  return true;
 }
 cull(camera:T.PerspectiveCamera){
  if(!this.webgl)return;
  camera.updateWorldMatrix(true,false);
  this.frustum.setFromProjectionMatrix(this.projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const visible=this.frustum.intersectsBox(this.bounds);
  if(this.shadows)this.shadows.visible=visible;
  for(const [i,cell] of this.displayCells.entries()){
   const show=visible&&!cell.isEmpty()&&this.frustum.intersectsBox(cell);
   for(let k=0;k<this.specs.length;k++)this.bodies[i*this.specs.length+k].visible=show;
  }
 }
 // Nine rendering tiles only. Physical columns, placement, pick order and
 // encoded saves are independent of these instanced draw groups.
 private displayCells=Array.from({length:9},()=>new T.Box3());
 private displayIndex(x:number,z:number,kind:number){
  const col=x<CX-3.5?0:x>CX+3.5?2:1,row=z<CZ-4?0:z>CZ+4?2:1;
  return (row*3+col)*this.specs.length+kind;
 }
 private frustum=new T.Frustum();
 private projection=new T.Matrix4();
 private bounds=new T.Box3(new T.Vector3(CX-12,0,CZ-15),new T.Vector3(CX+12,8,CZ+15));
 // A part can tip or slide into a neighbour even when both endpoints are
 // clear. Check each displayed pose against the contacts below it, in order.
 private advance(dt:number){
  for(const p of [...this.falling].sort((a,b)=>a.id-b.id)){
   const m=this.motion.get(p)!;
   m.time+=dt;
   const t=Math.min(1,m.time/m.duration);
   m.angle.slerpQuaternions(m.start,p.rotation,t);
   const x=p.drawX=m.x+(p.x-m.x)*t,z=p.drawZ=m.z+(p.z-m.z)*t;
   const surface=m.surface.orient(this.specs[p.kind].size,m.angle);
   let y=Math.max(-surface.bounds[1],m.y+(p.y-m.y)*t*t);
   this.around(x,z,1.85,1.85,q=>{
    if(q.id>=p.id)return;
    const other=this.motion.get(q)?.surface??q.shape.surface;
    if(q.drawY+other.bounds[4]-surface.bounds[1]<=y)return;
    const dx=(q.drawX??q.x)-x,dz=(q.drawZ??q.z)-z;
    const h=meshContact(surface,other,dx,dz,y-q.drawY);
    if(h>y-q.drawY)y=q.drawY+h;
   });
   this.dirty=true;p.drawY=y;
   if(t===1&&y<=p.y+1e-8){
    p.drawY=p.y;p.drawX=p.drawZ=undefined;
    this.falling.delete(p);this.motion.delete(p);this.pool[p.kind].push(surface);
   }
  }
 }
 sync(camera:T.Vector3,dt=1/60){
  if(this.falling.size)this.advance(dt);
  if(!this.dirty&&(this.webgl||Math.hypot(camera.x-this.lastX,camera.z-this.lastZ)<.8))return;
  this.dirty=false;this.lastX=camera.x;this.lastZ=camera.z;
  if(!this.webgl){
   const near=this.pieces.map(p=>({p,d:(p.x-camera.x)**2+(p.z-camera.z)**2+(p.y-camera.y)**2})).sort((a,b)=>a.d-b.d);
   this.fallback.forEach((mesh,i)=>{
    const p=near[i]?.p;mesh.userData.piece=p;mesh.visible=!!p;if(!p)return;
    mesh.position.set(p.drawX??p.x,p.drawY,p.drawZ??p.z);mesh.quaternion.copy(this.motion.get(p)?.angle??p.rotation);mesh.scale.fromArray(this.specs[p.kind].size);
    mesh.geometry=this.proxies[p.kind].geometry;mesh.userData.fallbackMaterial=this.proxies[p.kind].userData.fallbackMaterial;
   });
   return;
  }
  const counts=this.bodies.map(()=>0),matrix=new T.Matrix4(),v=new T.Vector3(),scale=new T.Vector3();
  for(const cell of this.displayCells)cell.makeEmpty();
  for(const p of this.pieces)counts[this.displayIndex(p.drawX??p.x,p.drawZ??p.z,p.kind)]++;
  for(const [i,b] of this.bodies.entries())if(counts[i]>b.instanceMatrix.count){
   const parent=b.parent!,m=new T.InstancedMesh(b.geometry,b.material,Math.ceil(counts[i]*1.25));
   m.frustumCulled=false;m.visible=b.visible;parent.remove(b);b.dispose();parent.add(m);this.bodies[i]=m;
  }
  counts.fill(0);let shadow=0;
  for(const p of this.pieces){
   const group=this.displayIndex(p.drawX??p.x,p.drawZ??p.z,p.kind);
   const m=this.bodies[group],index=counts[group]++;
   m.setMatrixAt(index,matrix.compose(v.set(p.drawX??p.x,p.drawY,p.drawZ??p.z),this.motion.get(p)?.angle??p.rotation,scale.fromArray(this.specs[p.kind].size)));
   this.displayCells[Math.floor(group/this.specs.length)].expandByPoint(v);
   if(p.drawY-p.shape.down<.02&&this.shadows&&shadow<this.shadows.instanceMatrix.count){
    this.shadows.setMatrixAt(shadow++,matrix.makeScale(3.45*p.rx,1,3.45*p.rz).setPosition(p.x+.02,.008,p.z-.018));
   }
  }
  // Largest part fits a 0.6 m radius at every rotation.
  for(const cell of this.displayCells)cell.expandByScalar(.65);
  if(this.shadows){this.shadows.count=shadow;this.shadows.instanceMatrix.needsUpdate=true;}
  for(const [i,b] of this.bodies.entries()){b.count=counts[i];b.instanceMatrix.needsUpdate=true;}
 }
}
