import {Vector3} from 'three';
import type {Body,Box} from 'cannon-es';

type Part={body:Body,roof?:boolean,gone:boolean,mode:string,pileSupport?:number};
class Hull{
 axes=[new Vector3(),new Vector3(),new Vector3()];
 center=new Vector3();
 half=new Vector3();
 part!:Part;
 set(part:Part){
  this.part=part;
  const b=part.body,q=b.quaternion as any;
  this.center.copy(b.shapeOffsets[0] as any).applyQuaternion(q).add(b.position as any);
  this.half.copy((b.shapes[0] as Box).halfExtents as any);
  this.axes[0].set(1,0,0).applyQuaternion(q);
  this.axes[1].set(0,1,0).applyQuaternion(q);
  this.axes[2].set(0,0,1).applyQuaternion(q);
  if(b.aabbNeedsUpdate)b.updateAABB();
  return this;
 }
 radius(n:Vector3){
  return Math.abs(n.dot(this.axes[0]))*this.half.x+Math.abs(n.dot(this.axes[1]))*this.half.y+Math.abs(n.dot(this.axes[2]))*this.half.z;
 }
}
const delta=new Vector3(),normal=new Vector3(),cross=new Vector3();
let depth=Infinity;
function axis(a:Hull,b:Hull,n:Vector3){
 const d=n.dot(delta),gap=a.radius(n)+b.radius(n)-Math.abs(d);
 if(gap<=0)return false;
 if(gap<depth){depth=gap;normal.copy(n).multiplyScalar(d<0?-1:1);}
 return true;
}
// Minimum separating translation over the two sets of face normals and nine edge pairs.
function overlap(a:Hull,b:Hull){
 const x=a.part.body.aabb,y=b.part.body.aabb;
 if(!x.overlaps(y))return false;
 depth=Infinity;delta.subVectors(b.center,a.center);
 for(const u of a.axes)if(!axis(a,b,u))return false;
 for(const v of b.axes){
  if(!axis(a,b,v))return false;
  for(const u of a.axes){
   cross.crossVectors(u,v);
   if(cross.lengthSq()>1e-12&&!axis(a,b,cross.normalize()))return false;
  }
 }
 return true;
}
const probe=new Hull(),other=new Hull();
export function clearOutlet(s:Part,items:Part[]){
 probe.set(s);
 return !items.some(q=>q!==s&&!q.gone&&q.mode==='loose'&&Math.abs(q.body.position.y-s.body.position.y)<2&&overlap(probe,other.set(q)));
}
const pool:Hull[]=[],active:Hull[]=[];
export function separateFlight(items:Part[],surface:(s:any)=>void){
 active.length=0;
 for(const s of items){
  if(s.gone||s.mode!=='loose'||(!s.roof&&s.body.position.x> -8&&s.body.velocity.lengthSquared()<1))continue;
  const i=active.length;
  active.push((pool[i]??=new Hull()).set(s));
 }
 for(let pass=0;pass<36;pass++){
  let changed=false;
  active.sort((a,b)=>a.part.body.aabb.lowerBound.x-b.part.body.aabb.lowerBound.x);
  for(let i=0;i<active.length;i++){
   const a=active[i],x=a.part.body;
   for(let j=i+1;j<active.length;j++){
    const b=active[j],y=b.part.body;
    if(y.aabb.lowerBound.x>x.aabb.upperBound.x)break;
    if(!a.part.roof&&!b.part.roof&&x.velocity.lengthSquared()<1&&y.velocity.lengthSquared()<1)continue;
    if(!overlap(a,b)||depth<.00001)continue;
    changed=true;
    const lowX=normal.y>.2&&x.aabb.lowerBound.y<=(a.part.pileSupport??0)+.002;
    const lowY=normal.y<-.2&&y.aabb.lowerBound.y<=(b.part.pileSupport??0)+.002;
    const share=lowX?0:lowY?1:x.invMass/(x.invMass+y.invMass);
    const closing=Math.max(0,delta.subVectors(x.velocity as any,y.velocity as any).dot(normal));
    for(const [h,f] of [[a,-share],[b,1-share]] as const){
     if(!f)continue;
     const body=h.part.body;
     body.position.addScaledVector((depth+.0004)*f,normal as any,body.position);
     body.velocity.addScaledVector(closing*f,normal as any,body.velocity);
     body.aabbNeedsUpdate=true;body.wakeUp();
     surface(h.part);h.set(h.part);
    }
   }
  }
  if(!changed)break;
 }
}
