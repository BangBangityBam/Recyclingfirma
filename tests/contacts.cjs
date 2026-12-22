// Independent geometry audit. Clip projected triangles against half-planes.
// It uses the same model vertices but no raster heights or game collision tests.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync('src/game.ts','utf8');
const types=source.slice(source.indexOf('const types=['),source.indexOf(' {size:[.28,.36,.27]'));
const code=require('esbuild').buildSync({stdin:{contents:`
import * as T from 'three';
import {BulkPile} from './bulk-pile';
${types}];
export const pile=new BulkPile(new T.Scene(),types,true);
`,loader:'ts',resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const out={exports:{}};new Function('module',code)(out);
const {pile}=out.exports;
const cache=new Map();
function build(piece){
 const index=pile.proxies[piece.kind].geometry.index.array;
 const geometry=pile.proxies[piece.kind].geometry.getAttribute('position');
 const points=[];
 for(let i=0;i<geometry.count;i++){
  // Rebuild from the displayed geometry independently of the contact hierarchy.
  const v=pile.proxies[piece.kind].position.clone().fromBufferAttribute(geometry,i);
  v.multiply(v.clone().fromArray(pile.specs[piece.kind].size)).applyQuaternion(piece.rotation);
  points.push(v);
 }
 const faces=[];
 for(let j=0;j<index.length;j+=3){
  const a=points[index[j]],b=points[index[j+1]],c=points[index[j+2]];
  const n=b.clone().sub(a).cross(c.clone().sub(a));
  if(Math.abs(n.y)<1e-14)continue;
  const left=Math.min(a.x,b.x,c.x),right=Math.max(a.x,b.x,c.x);
  const near=Math.min(a.z,b.z,c.z),far=Math.max(a.z,b.z,c.z);
  const top=Math.max(a.y,b.y,c.y),bottom=Math.min(a.y,b.y,c.y);
  faces.push({left,right,near,far,top,bottom,tri:n.y<0?[a,b,c]:[a,c,b],x:-n.x/n.y,z:-n.z/n.y});
 }
 function tree(items){
  if(items.length===1)return items[0];
  const axis=items.length%3===0?'left':'near';
  items.sort((a,b)=>a[axis]-b[axis]);
  const mid=Math.floor(items.length*.5),a=tree(items.slice(0,mid)),b=tree(items.slice(mid));
  return {left:Math.min(a.left,b.left),right:Math.max(a.right,b.right),near:Math.min(a.near,b.near),
   far:Math.max(a.far,b.far),top:Math.max(a.top,b.top),bottom:Math.min(a.bottom,b.bottom),a,b,count:items.length};
 }
 return tree(faces);
}
function shape(p){
 if(!cache.has(p.shape))cache.set(p.shape,build(p));
 return cache.get(p.shape);
}
function clip(a,b,x,z,lower){
 if(b.top-a.bottom<lower-1e-10||a.right<b.left+x-1e-10||a.left>b.right+x+1e-10||
    a.far<b.near+z-1e-10||a.near>b.far+z+1e-10)return -Infinity;
 if((a.count||1)>(b.count||1))return Math.max(clip(a.a,b,x,z,lower),clip(a.b,b,x,z,lower));
 if(b.count)return Math.max(clip(a,b.a,x,z,lower),clip(a,b.b,x,z,lower));
 let poly=a.tri;
 for(let j=0;j<3;j++){
  const t=b.tri[j],w=b.tri[(j+1)%3];
  const side=v=>(w.x-t.x)*(v.z-z-t.z)-(w.z-t.z)*(v.x-x-t.x);
  const next=[];
  let u=poly[poly.length-1],du=side(u);
  for(const v of poly){
   const dv=side(v);
   if(du*dv<0){
    const f=du/(du-dv);
    next.push({x:u.x+(v.x-u.x)*f,y:u.y+(v.y-u.y)*f,z:u.z+(v.z-u.z)*f});
   }
   if(dv>=-1e-14)next.push(v);
   u=v;du=dv;
  }
  if(!next.length)return -Infinity;
  poly=next;
 }
 // A shared vertical wall has zero projected area. Two boxes exactly
 // 32 cm apart may touch along that wall while both stand on the floor.
 const anchor=poly[0];
 let twiceArea=0;
 for(let j=1;j+1<poly.length;j++){
  const u=poly[j],v=poly[j+1];
  twiceArea+=(u.x-anchor.x)*(v.z-anchor.z)-(u.z-anchor.z)*(v.x-anchor.x);
 }
 if(Math.abs(twiceArea)<1e-14)return -Infinity;
 const origin=b.tri[0];
 let best=-Infinity;
 for(const v of poly)best=Math.max(best,origin.y+b.x*(v.x-x-origin.x)+b.z*(v.z-z-origin.z)-v.y);
 return best;
}
function audit(label){
 let checked=0,unsupported=0,overlap=0,deepest=0;
 const sorted=pile.pieces.slice().sort((a,b)=>a.x-b.x);
 for(let i=0;i<sorted.length;i++){
  const p=sorted[i],a=shape(p);
  let supported=Math.abs(p.y+a.bottom)<1e-6;
  assert(p.y+a.bottom>=-1e-6);
  for(let j=i;j<sorted.length&&sorted[j].x<=p.x+1.25;j++){
   if(j===i)continue;
   const q=sorted[j];
   if(Math.abs(p.z-q.z)>1.25)continue;
   const upper=p.id>q.id?p:q,lower=upper===p?q:p;
   const u=shape(upper),l=shape(lower),dy=upper.y-lower.y;
   if(dy>l.top-u.bottom+1e-6)continue;
   const gap=dy-clip(u,l,lower.x-upper.x,lower.z-upper.z,dy-1e-6);
   checked++;
   if(Math.abs(gap)<=1e-6)upper.contactFound=true;
   if(gap< -1e-6){console.log("pair",upper.id,lower.id,upper.seed,lower.seed,upper.kind,lower.kind,upper.y,lower.y,gap);overlap++;deepest=Math.max(deepest,-gap);}
  }
  if(supported)p.contactFound=true;
 }
 for(const p of sorted){if(!p.contactFound){console.log('no support',p.id,p.seed,p.kind,p.support?.id,p.support?.seed);unsupported++;}delete p.contactFound;}
 console.log(label,{parts:sorted.length,checked,unsupported,overlap,deepest});
 assert.equal(overlap,0);assert.equal(unsupported,0);
}
pile.addMixed(3936);
audit('Start');
pile.addMixed(6064);
audit('Full');
for(let i=0;i<24;i++)pile.take(pile.pieces.find(p=>p.above.size));
audit('Removed supports');
const moving=pile.falling.size;
assert(moving>0);
const view=pile.proxies[0].position.clone();
let frames=0;
while(pile.falling.size&&frames<180){pile.sync(view,1/60);frames++;}
assert.equal(pile.falling.size,0);
assert.equal(pile.motion.size,0);
for(const p of pile.pieces)assert.equal(p.drawY,p.y);
console.log('PASS: settled after removal',{moving,frames});
