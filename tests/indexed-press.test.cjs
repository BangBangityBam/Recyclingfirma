const assert=require('node:assert/strict'),esbuild=require('esbuild');
global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const m={exports:{}};new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * from './park-plants';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(m,require);
const A=m.exports,{T}=A,cube=new T.BoxGeometry(1,1,1);
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
const bb=o=>new T.Box3().setFromObject(o,true),rect=s=>({x:s.x-s.w/2,z:s.z-s.d/2,w:s.w,d:s.d}),overlap=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.001&&Math.min(a.z+a.d,b.z+b.d)-Math.max(a.z,b.z)>.001;
const close=(a,b,why,tol=.002)=>assert(Math.abs(a-b)<tol,`${why}: ${a} != ${b}`);
function vertexPoints(group){const pts=[];group.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.getAttribute('position');for(let i=0;i<p.count;i++)pts.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld));});return pts;}
let poses=0,contact=0,rodChecks=0,output=0;
for(const webgl of [false,true]){
 const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},webgl);
 const lines=[];
 function get(spec,name,kind,bed,mode,binName,pose){
  const g=root.getObjectByName(name),cargo=g.getObjectByName('Bewegte Fracht · '+kind),head=g.getObjectByName('Bewegter Presskopf · '+kind),rod=g.getObjectByName('Pressfahrt · geführte Kolbenstange'),sleeve=g.getObjectByName('Pressfahrt · festes Zylindergehäuse'),bin=binName?root.getObjectByName('Sammelcontainer · '+binName):null,s=A.PARK_PROCESS_BINS.find(s=>s.name===binName);
  assert(g&&cargo&&(!binName||bin));if(mode!=='inspect')assert(head&&rod&&sleeve);else assert(!rod&&!sleeve);
  lines.push({spec,name,cargo,head,rod,sleeve,bin,s,bed,mode,pose,roller:g.children.find(o=>o.name.startsWith('Stahlrolle'))});
 }
 for(const m of A.PARK_PLASTIC_MACHINES)get(m,m.index?'Kunststoff · Formpresse':'Kunststoff · Granulierlinie','Kunststoff',1.025,m.index?'form':'inspect',m.index?'Kunststoff':null,(p,n)=>A.parkPlasticMotion(p,p,n,n));
 for(const m of A.PARK_WOOD_MACHINES)get(m,m.index?'Holz · Plattenpresse':'Sperrgut · Demontagelinie','Holz',1.16,'compress',m.index?'Holz':null,(p,n)=>A.parkWoodMotion(n,p,n,p,n));
 for(const material of A.plantMaterials)for(const m of A.PARK_PLANTS[material].machines){
  const c=A.PLANTS[material],mode=material==='glass'?(m.index?'form':'compress'):material==='tires'||material==='rubble'&&!m.index?'compress':'inspect';
  get(m,c.name+' · '+(m.index?c.second:c.first),material,1.27,mode,m.index&&material!=='hazardous'?material:null,(p,n)=>A.parkPlantMotion[material](n,p,n,p,n,0,0,0,false));
 }
 assert.equal(lines.length,16);assert.equal(lines.filter(l=>l.bin).length,7);
 for(const s of A.PARK_PROCESS_BINS){
  assert(A.parkBlocked(s.x,s.z,0),'real container footprint is collidable');
  const r=rect(s),p=A.parkPlotAt(s.x,s.z);
  assert(p&&r.x>=p.lot.x&&r.x+r.w<=p.lot.x+p.lot.w&&r.z>=p.lot.z&&r.z+r.d<=p.lot.z+p.lot.d);
  assert(!A.PARK_ROADS.some(q=>overlap(r,q)));
  const obstacles=[...A.PARK_BUILDINGS,...A.PARK_SERVICE_PROPS,...A.PARK_MACHINES,...A.PARK_OUTPUT_BINS,...A.PARK_PLASTIC_MACHINES,...A.PARK_WOOD_MACHINES,...A.PARK_WOOD_RACKS,...A.PARK_PLANT_SOLIDS,...A.PARK_STOCK_RACKS,A.PARK_WOOD_BAY,...Object.values(A.PARK_PLANTS).map(p=>p.bay)];
  for(const o of obstacles)assert(!overlap(r,rect(o)),s.name+' output intersects '+JSON.stringify(o));
 }
 for(const l of lines){
  const {spec,name,cargo,head,rod,sleeve,bin,s,bed,mode,pose,roller}=l;
  const at=p=>{pose(p,3);root.updateMatrixWorld(true);return bb(cargo);};
  let h0=0,h1=0,startX=0,holdX=0,heldRoller;
  const rollerPose=()=>{const r=new T.Matrix4();if(roller.isInstancedMesh)roller.getMatrixAt(0,r);else r.copy(roller.matrix);return r;};
  for(let k=0;k<=200;k++){
   const p=k/200,b=at(p);assert(cargo.visible);
   if(k===0){h0=b.max.y-b.min.y;startX=cargo.position.x;}if(k===200)h1=b.max.y-b.min.y;
   if(p<=.89||!bin)close(b.min.y,bed,name+' roller contact');
   if(p>=.26&&p<=.74)close(cargo.position.x,spec.x,name+' indexed dwell',1e-5);
   if(k===60){holdX=cargo.position.x;heldRoller=rollerPose();}
   if(k===120){close(cargo.position.x,holdX,name+' hold');assert(rollerPose().equals(heldRoller),name+' roller spins under stationary part');}
   if(head){
    const h=bb(head);assert(h.min.y>=bed&&h.max.y<=spec.h,name+' head leaves structure');assert(h.min.y>=b.max.y-.002||Math.abs(cargo.position.x-spec.x)>1.9,name+' overlaps payload');
    if(mode!=='inspect'&&p>=.41&&p<=.62){close(h.min.y,b.max.y+.001,name+' actual contact');contact++;}
    if(rod){const r=bb(rod),sh=bb(sleeve);close(r.min.y,h.max.y,name+' rod reaches head');close(r.max.y,sh.max.y-.035,name+' rod remains housed');assert(r.max.y>=sh.min.y&&r.max.y<sh.max.y);rodChecks++;}
   }
   if(bin){
    const walls=bin.children.filter(o=>o.userData.cargoBinRole==='wall'),stock=bin.children.filter(o=>o.name==='Sammelcontainer · Lagerbestand'),chute=bin.getObjectByName('Mechanischer Auswurf · Rutsche');
    // Exact moving geometry must clear every wall/stock, including
    // during the fall. The chute itself is tested via the sloped top plane.
    for(const w of [...walls,...stock.filter(o=>o.visible)])assert(!bb(w).intersectsBox(b),name+' payload clips '+w.name+' '+p);
    if(p>.89&&p<=.97){
     const v=vertexPoints(cargo),start=s.machineX+s.edge-.25,end=s.machineX+s.edge+1.12;
     for(const q of v)if(q.x>=start&&q.x<=end&&Math.abs(q.z-s.z)<.75){const top=T.MathUtils.lerp(bed,.72,(q.x-start)/(end-start));assert(q.y>=top-.003,name+' piece clips chute '+p+' '+JSON.stringify(q));}
    }
    if(p===1){close(b.min.y,.18,name+' settles on container floor');assert(cargo.userData.inDischargeBin);assert(b.min.x>s.x-s.w/2+.12&&b.max.x<s.x+s.w/2-.12);assert(b.min.z>s.z-s.d/2+.12&&b.max.z<s.z+s.d/2-.12);output++;}
   }
   poses++;
  }
  assert(startX<spec.x);if(mode==='compress')assert(h1<h0*.8,name+' material does not stay compressed');else close(h1,h0,name+' non-compressible product remains intact');
  pose(-1,1);root.updateMatrixWorld(true);assert(cargo.visible);if(bin){close(bb(cargo).min.y,.18,name+' statically stored output');assert.equal(bin.children.filter(o=>o.name==='Sammelcontainer · Lagerbestand'&&o.visible).length,0);}
  pose(-1,0);assert(!cargo.visible);if(bin)assert.equal(bin.children.filter(o=>o.name==='Sammelcontainer · Lagerbestand'&&o.visible).length,0);
 }
}
console.log('PASS '+poses+' actual indexed machine poses, '+contact+' exact plate contacts, '+rodChecks+' captive rod checks, '+output+' finished discharge endpoints in Canvas and WebGL; seven bins avoid buildings/roads/bays/existing machinery');
