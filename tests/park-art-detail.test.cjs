const assert=require('node:assert/strict'),esbuild=require('esbuild');
const source=esbuild.buildSync({stdin:{contents:`export * from './empire-campus';export * from './customer-world';export * from './park-detail';export * as T from 'three';`,resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const mod={exports:{}};new Function('module','require',source)(mod,require);
const A=mod.exports,{T,buildEmpireCampus,buildCustomerWorld,PARK_BUILDINGS,CUSTOMER_FOOTPRINTS,PARK_PLOTS,PARK_PLANTS,PARK_WOOD_MACHINES,PARK_PLASTIC_MACHINES,PARK_MACHINES,PARK_SORT_MACHINE}=A;
const cube=new T.BoxGeometry(1,1,1),box=(p,x,y,z,w,h,d,color)=>{const m=new T.Mesh(cube,new T.MeshLambertMaterial({color}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;};
function envelope(group,b,tolerance=.065){const a=new T.Box3().setFromObject(group);assert(a.min.x>=b.x-b.w/2-tolerance&&a.max.x<=b.x+b.w/2+tolerance,group.name+' x '+a.min.x+' / '+a.max.x);assert(a.min.z>=b.z-b.d/2-tolerance&&a.max.z<=b.z+b.d/2+tolerance,group.name+' z');assert(a.min.y>=-.02&&a.max.y<=b.h+.36+.01,group.name+' height '+a.max.y);}
for(const webgl of [true,false]){
 const root=new T.Group(),customers=new T.Group(),solid=(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)});
 buildEmpireCampus(root,box,solid,()=>{},webgl);buildCustomerWorld(customers,box,undefined,webgl);
 const f=root.children.filter(x=>x.name.startsWith('Fassade ·')),c=customers.children.filter(x=>x.name.startsWith('Fassade ·'));
 assert.equal(f.length,20);assert.equal(c.length,16);
 [...f,...c].forEach((a,i)=>{const b=[...PARK_BUILDINGS,...CUSTOMER_FOOTPRINTS][i];envelope(a,b);assert(a.userData.staticDetailSphere.radius>0);if(webgl){assert.equal(a.children.length,1);assert(a.children[0].isInstancedMesh&&a.children[0].count>=30);}else assert(a.children.length>=30);});
 let trim=[],rollers=[],assets=[];root.traverse(o=>{if(o.isGroup&&o.name.startsWith('Anlagendetails'))trim.push(o);if(o.name==='Stahlrollen · Förderband')rollers.push(o);if(o.name.startsWith('Kenney '))assets.push(o);});
 const machines=[...PARK_MACHINES,PARK_SORT_MACHINE,...PARK_PLASTIC_MACHINES,...PARK_WOOD_MACHINES,...Object.values(PARK_PLANTS).flatMap(p=>p.machines)];
 assert.equal(trim.length,machines.length);for(let i=0;i<trim.length;i++)envelope(trim[i],machines[i]);
 assert(assets.length>=20,'licensed real geometry used on plants and bulky scrap');
 assert(!webgl||rollers.length>=19,'actual batched steel rollers');
 console.log('PASS '+(webgl?'WebGL':'Canvas')+' 36 facades, '+trim.length+' machine trims & '+assets.length+' existing CC0 meshes; original envelope and culling');
}

for(const material of ['glass','electronics','rubble','tires','hazardous','bio'])for(const product of [false,true]){
 const group=new T.Group(),sample=A.materialSample(group,box,material,product,0x778899);
 const b=new T.Box3().setFromObject(sample);assert(b.min.y>=-.001,material+' floats under conveyor');assert(b.min.x>=-.85&&b.max.x<=.85&&b.min.z>=-.61&&b.max.z<=.61&&b.max.y<=.82,material+' parcel envelope '+JSON.stringify({min:b.min.toArray(),max:b.max.toArray()}));
}
console.log('PASS 12 recognisable material models rest on existing supports, remain within cargo/rack envelope');
