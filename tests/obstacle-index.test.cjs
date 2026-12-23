const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export {Obstacles} from './obstacles';
 export {World} from 'cannon-es';
 export {Object3D} from 'three';
`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
new Function('module','require',code)(api,require);
const {Obstacles,World,Object3D}=api.exports,world=new World(),indexed=new Obstacles(world);
let seed=67533;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const between=(a,b)=>a+(b-a)*rnd(),entries=[];
function add(x,z,w,d,h,owner,walk=h,localZ=0,physical=true){
 indexed.add(x,z,w,d,h,owner,physical,false,walk,localZ);
 entries.push({x,z,w:w/2,d:d/2,h,walk,owner,localZ,c:1,s:0,bottom:0});
}
function sync(){
 indexed.sync();for(const e of entries)if(e.owner){
  const {position:p,rotation:r}=e.owner;e.c=Math.cos(r.y);e.s=Math.sin(r.y);
  e.x=p.x+e.s*e.localZ;e.z=p.z+e.c*e.localZ;e.bottom=p.y;
 }
}
const clearance=(b,x,z)=>Math.max(Math.abs((x-b.x)*b.c-(z-b.z)*b.s)-b.w,Math.abs((x-b.x)*b.s+(z-b.z)*b.c)-b.d);
const skips=(b,x,z,pad,ignore)=>((ignore&&b.owner===ignore)||Math.abs(x-b.x)>b.w+b.d+pad*2||Math.abs(z-b.z)>b.w+b.d+pad*2);
function allows(x,z,pad,old,ignore){
 return !entries.some(b=>!skips(b,x,z,pad,ignore)&&clearance(b,x,z)<pad&&(!old||clearance(b,x,z)<clearance(b,old.x,old.z)-1e-8));
}
function atHeight(x,z,pad,feet,head,step,old,ignore){
 return !entries.some(b=>!skips(b,x,z,pad,ignore)&&b.bottom+b.walk>feet+step+.012&&b.bottom<head-.015&&clearance(b,x,z)<pad&&(!old||clearance(b,x,z)<clearance(b,old.x,old.z)-1e-8));
}
function support(x,z,max,pad,ignore){
 let h=0;for(const b of entries)if(!skips(b,x,z,pad,ignore)&&b.bottom+b.walk<=max+.012&&b.bottom+b.walk>h&&clearance(b,x,z)<=pad)h=b.bottom+b.walk;return h;
}
function footprint(x,z,W,D,yaw,old,ignore){
 const w=W/2,d=D/2,next={x,z,yaw};
 const gap=(b,p)=>{
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=p.x-b.x,dz=p.z-b.z;
  const cosine=Math.abs(c*b.c+s*b.s),sine=Math.abs(c*b.s-s*b.c);
  return Math.max(Math.abs(dx*c-dz*s)-w-b.w*cosine-b.d*sine,Math.abs(dx*s+dz*c)-d-b.w*sine-b.d*cosine,
   Math.abs(dx*b.c-dz*b.s)-b.w-w*cosine-d*sine,Math.abs(dx*b.s+dz*b.c)-b.d-w*sine-d*cosine);
 };
 return !entries.some(b=>!(ignore&&b.owner===ignore)&&Math.abs(x-b.x)<=w+d+b.w+b.d&&Math.abs(z-b.z)<=w+d+b.w+b.d&&gap(b,next)<0&&gap(b,next)<gap(b,old)-1e-8);
}
for(let i=0;i<260;i++){
 const x=between(-50,210),z=between(-90,125),W=between(.08,8),D=between(.08,9),h=between(.04,4);
 add(x,z,W,D,h,undefined,h+between(0,2),0,i%3!==0);
}
// Exact cell-boundary and negative coordinate cases.
add(-3,3,6,6,1);add(3,-3,.3,.4,.4);add(0,0,.8,3,.2);
const owners=[];
for(let i=0;i<8;i++){
 const o=new Object3D();o.position.set(between(-20,20),between(0,1),between(-20,20));o.rotation.y=between(-Math.PI,Math.PI);owners.push(o);
 add(0,0,between(.6,3),between(.8,5),between(.3,2),o,between(2,3),between(-2,2),i%2===0);
}
for(let shift=0;shift<3;shift++){
 sync();
 for(let i=0;i<7500;i++){
  const b=entries[Math.floor(rnd()*entries.length)],x=i%2===0?b.x+b.w+between(-1.25,1.25):between(-55,215),z=i%2===0?b.z+b.d+between(-1.25,1.25):between(-95,130);
  const pad=between(0,1),feet=between(0,3),head=feet+between(.3,2),step=between(0,.35),max=between(0,6);
  const old=i%3?{x:x+between(-1,1),z:z+between(-1,1)}:undefined,ignore=i%5===0?owners[i%owners.length]:undefined;
  const pose={x:old?.x??x,z:old?.z??z,yaw:between(-Math.PI,Math.PI)},yaw=between(-Math.PI,Math.PI),W=between(.2,3),D=between(.3,6);
  assert.equal(indexed.allows(x,z,pad,old,ignore),allows(x,z,pad,old,ignore),'point/escape query');
  assert.equal(indexed.allowsAtHeight(x,z,pad,feet,head,step,old,ignore),atHeight(x,z,pad,feet,head,step,old,ignore),'height/escape query');
  assert.equal(indexed.supportHeight(x,z,max,pad,ignore),support(x,z,max,pad,ignore),'support query');
  assert.equal(indexed.allowsFootprint(x,z,W,D,yaw,pose,ignore),footprint(x,z,W,D,yaw,pose,ignore),'rotated chassis/escape query');
 }
 for(const owner of owners){owner.position.x+=between(-10,10);owner.position.z+=between(-10,10);owner.position.y+=.2;owner.rotation.y+=.78;}
}
assert.equal(indexed.elevatedBodies().length,entries.length,'all existing crane bodies still present');
indexed.clear();assert.equal(world.bodies.length,0);assert(indexed.allows(-3,3,1));assert.equal(indexed.supportHeight(-3,3,6),0);
console.log('PASS: 90,000 exact comparisons against the previous linear obstacle semantics, movable rotation/offset, feed/walk height, edge contact, escape, clear.');
