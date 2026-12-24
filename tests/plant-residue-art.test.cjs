global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild');const mod={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * from './park-plants';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod,require);
const A=mod.exports,T=A.T,box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
const sign=(p,txt,x,y,z,w,h)=>{const o=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial());o.name=txt;o.scale.set(w,h,1);o.position.set(x,y,z);p.add(o);return o;};
for(const webgl of [false,true]){
 const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),sign,webgl);
 for(const material of A.plantMaterials){
  const plant=A.PARK_PLANTS[material],p=A.PLANTS[material];
  for(const kind of ['residue','metal']){
   if(!plant[kind])continue;
   const rack=plant[kind],name=kind==='residue'?'Versiegelte Reststoffbox · '+material:'Stahlrückgewinnung · gebündelte Platte',groups=root.children.filter(o=>o.name===name);
   const text=kind==='metal'?'RÜCKGEWONNENER STAHL':material==='electronics'?'VERSIEGELTE RESTSTOFFE':material==='rubble'?'MINERALISCHE RESTSTOFFE':material==='bio'?'ORGANISCHE RESTMASSE':'TEXTIL- UND GUMMIRESTE';
   const plaque=root.children.find(o=>o.name===text);assert(plaque&&Math.abs(plaque.position.z-(rack.z+rack.d/2+.004))<.001);assert(plaque.position.y-plaque.scale.y/2>=0&&plaque.position.y+plaque.scale.y/2<=(kind==='metal'?.36:.32));assert(plaque.scale.x<rack.w);

   assert.equal(groups.length,6);const bounds=groups.map(o=>new T.Box3().setFromObject(o,true));const height=kind==='residue'?1.0:.58;
   for(let i=0;i<6;i++){const g=groups[i],b=bounds[i];assert(g.children.reduce((n,o)=>n+(o.isInstancedMesh?o.count:o.userData.nominalBoxes?.length??1),0)>=12);if(webgl)assert(g.children.length<=3);assert(b.min.y>=g.position.y-.001&&b.max.y<=g.position.y+height+.001);assert(b.min.x>=g.position.x-.66-.001&&b.max.x<=g.position.x+.66+.001&&b.min.z>=g.position.z-.49-.001&&b.max.z<=g.position.z+.49+.001);assert(b.min.x>=rack.x-rack.w/2+.20&&b.max.x<=rack.x+rack.w/2-.20&&b.min.z>=rack.z-rack.d/2+.20&&b.max.z<=rack.z+rack.d/2-.20);for(let j=i+1;j<6;j++)assert(!b.intersectsBox(bounds[j]));if(kind==='residue'){const label=g.children.find(o=>o.name==='Behälterkennzeichnung · '+material);assert(label&&label.scale.x===.61&&label.scale.y===.22&&label.position.z===.481);}}
   const cap=kind==='residue'?p.residueCapacity:p.metalCapacity;
   for(const count of [0,1,Math.floor(cap/2),cap]){A.parkPlantMotion[material](0,-1,0,-1,0,kind==='residue'?count:0,kind==='metal'?count:0,0,false);assert.equal(groups.filter(g=>g.visible).length,Math.ceil(count/cap*6));}
  }
 }
}
console.log('PASS 24 material-specific sealed boxes and six steel stacks, exact old envelopes and independent real stock visibility in both render paths');
