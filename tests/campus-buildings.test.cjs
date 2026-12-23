const assert=require('node:assert/strict'),esbuild=require('esbuild');
const api={exports:{}},code=esbuild.buildSync({stdin:{contents:`
 export * from './campus-art';
 export * from './campus';
 export {Scene,Group,Box3,Vector3,Matrix4,Raycaster,Quaternion} from 'three';
 export {World} from 'cannon-es';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const ctx=new Proxy({}, {get:()=>()=>{},set:()=>true});
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
new Function('module','require',code)(api,require);
const {buildCampus,districts,Scene,Group,Box3,Vector3,Matrix4,Quaternion,Raycaster,World}=api.exports;
const near=(a,b)=>Math.abs(a-b)<.002;
function world(webgl){
 const scene=new Scene(),groups=Array.from({length:3},()=>new Group()),phys=new World();
 scene.add(...groups);buildCampus(groups,phys,webgl);scene.updateMatrixWorld(true);
 return {scene,groups,phys};
}
function meshes(group){
 const out=[];
 group.traverse(o=>{
  if(!o.isMesh)return;
  if(o.userData.nominalBoxes){
   for(const mat of o.userData.nominalBoxes){const pos=new Vector3(),q=new Quaternion(),scale=new Vector3();mat.decompose(pos,q,scale);out.push({pos,scale,type:'BoxGeometry',quat:q,mesh:o});}
  }else if(o.isInstancedMesh){
   const mat=new Matrix4(),pos=new Vector3(),q=new Quaternion(),scale=new Vector3();
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,mat);mat.decompose(pos,q,scale);
    out.push({pos:pos.clone(),scale:scale.clone(),type:o.geometry.type,quat:q.clone(),mesh:o});
   }
  }else out.push({pos:o.position.clone(),scale:o.scale.clone(),type:o.geometry.type,mesh:o});
 });
 return out;
}
let result=world(true);
// Four formerly floating flag-pole supports in each of the three districts.
for(let area=0;area<3;area++){
 const {s}=districts[area],{x,z,w,d}=s.lot;
 const m=meshes(result.groups[area]),midX=x+w/2,midZ=z+d/2;
 for(const side of [-1,1])for(const end of [-1,1]){
  const p=m.find(p=>p.type==='CylinderGeometry'&&near(p.pos.x,midX+side*w*.2)&&near(p.pos.z,midZ+end*(d*.2-4))&&near(p.scale.x,.11));
  assert(p,'pole exists');
  assert(near(p.pos.y-p.scale.y/2,0),'pole rests on ground inside footprint');
  assert(near(p.pos.y+p.scale.y/2,12),'attachment height unchanged');
 }
}
// Check the actual finished geometry at x offsets where the old rectangular
// fillers did not reach underneath either slope. Ray comes from outside
// front or rear and must intersect the new face.
for(let id of [1,2]){
 const a=districts[1].islands[id],cx=a.x+a.w/2,cz=a.z+a.d/2;
 const gable=result.scene.getObjectByName('B'+(id+1)+' · Giebel');assert(gable);
 for(const dx of [-5.5,-4.6,0,4.6,5.5])for(const side of [-1,1]){
  const ray=new Raycaster(new Vector3(cx+dx,8.65,cz+side*8),new Vector3(0,0,-side),0,16);
  const hit=ray.intersectObject(gable,false);
  assert(hit.length,'roof gable gap '+[id,dx,side]);
  assert(near(Math.abs(hit[0].point.z-cz),5.09));
 }
}
// Every visible industrial service bridge support must also exist in fallback.
// In particular the right endpoint lands on the lower 5.1 m C hall.
for(const webgl of [true,false]){
 const r=webgl?result:world(false);
 const {s}=districts[2],{x,z,w,d}=s.lot;const midX=x+w*.5,midZ=z+d*.30,span=w*.4-13;
 const m=meshes(r.groups[2]);
 for(const side of [-1,1]){
  const p=m.find(p=>p.type==='BoxGeometry'&&near(p.pos.x,midX+side*(span/2-.22))&&near(p.pos.y,5.77)&&near(p.pos.z,midZ)&&near(p.scale.x,.68)&&near(p.scale.y,3));
  assert(p,'bridge support missing '+webgl+' '+side);
  const b=p.pos.y-p.scale.y/2,top=p.pos.y+p.scale.y/2;
  assert(b<=5.1&&top>=7-.53,'support spans roof to bridge');
 }
}
// Stockyard crates contact the foundation and neighboring stacked crates.
for(const area of [1,2]){
 const a=districts[area].islands[3],X=a.x+7,Z=a.z+5;
 const m=meshes(result.groups[area]);
 const stack=m.filter(p=>near(p.pos.x,X)&&near(p.pos.z,Z)&&near(p.scale.x,2.47)&&near(p.scale.y,1.19)).sort((a,b)=>a.pos.y-b.pos.y);
 assert(stack.length>=2);
 assert(near(stack[0].pos.y-stack[0].scale.y/2,2.56));
 for(let k=1;k<stack.length;k++)assert(near(stack[k].pos.y-stack[k].scale.y/2,stack[k-1].pos.y+stack[k-1].scale.y/2));
}
const a=districts[0].islands[3],X=a.x+7,Z=a.z+5;
const pile=meshes(result.groups[0]).filter(p=>p.type==='BoxGeometry'&&near(p.scale.x,1.32)&&near(p.scale.y,.78)&&near(p.scale.z,1.43)&&Math.abs(p.pos.x-X)<6&&Math.abs(p.pos.z-Z)<4.2);
assert.equal(pile.length,146,'decorative scrap count retained');
const piles=new Map();
for(const piece of pile){
 const key=piece.pos.x.toFixed(3)+','+piece.pos.z.toFixed(3);
 if(!piles.has(key))piles.set(key,[]);
 piles.get(key).push(piece);
}
for(const stack of piles.values()){
 stack.sort((a,b)=>a.pos.y-b.pos.y);let top=2.56;
 for(const piece of stack){
  const vertical=new Vector3(0,1,0).applyQuaternion(piece.quat),horizontal=new Vector3(1,0,0).applyQuaternion(piece.quat);
  const extent=(Math.abs(vertical.y)*piece.scale.y+Math.abs(horizontal.y)*piece.scale.x)/2;
  assert(near(piece.pos.y-extent,top),'floating stockyard chunk');
  top=piece.pos.y+extent;
 }
}
console.log('PASS: 12 grounded roof flag supports, solid B gables both fronts/eaves, C bridge supports in both renderers, no stacked crate gaps, all 146 scrap pieces supported');
