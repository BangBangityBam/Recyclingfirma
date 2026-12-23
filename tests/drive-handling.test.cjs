const assert=require('node:assert/strict'),esbuild=require('esbuild'),vm=require('node:vm'),T=require('three');
function load(file){const m={exports:{}};vm.runInNewContext(esbuild.buildSync({entryPoints:[file],bundle:true,format:'cjs',platform:'node',external:['three'],write:false}).outputFiles[0].text,{module:m,exports:m.exports,require,console,atob});return m.exports;}
const {RoadFleet,ROAD_VEHICLES}=load('src/road-fleet.ts'),{Utility}=load('src/utility.ts');
const all=()=>true;
const box=(p,x,y,z,w,h,d,c)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));mesh.position.set(x,y,z);p.add(mesh);return mesh;};
function road(type){const f=new RoadFleet(new T.Scene(),{x:0,z:0,yaw:0});assert(f.select(type,all,{x:0,z:0,yaw:0}));assert(f.enter({x:-1,z:f.spec.seatZ}));return f;}
function utility(pickup){const f=new Utility(new T.Scene(),box);assert(f.setPickup(pickup));f.model.position.set(0,0,0);f.model.rotation.y=0;f.driving=true;return f;}
const pose=f=>({x:f.model.position.x,z:f.model.position.z,yaw:f.model.rotation.y});
for(const [name,make,limit] of [...Object.keys(ROAD_VEHICLES).map(t=>[t,()=>road(t),t==='van'?180:100]),['yard transporter',()=>utility(false),180],['pickup',()=>utility(true),180]]){
 for(const dt of [1/60,1/30,.1]){
  const f=make();for(let i=0;i<Math.ceil(20/dt);i++)f.update(dt,1,0,all);
  assert(Math.abs(f.speed*3.6-limit)<1e-6,name+' target speed '+f.speed*3.6);assert(Math.abs(pose(f).x)<1e-5);
  const origin=pose(f);f.update(dt,1,1,all);const first=pose(f);assert(first.yaw<origin.yaw&&first.x>origin.x,name+' D right');
  assert(Math.abs(first.yaw-origin.yaw)/dt<.4,name+' no harsh high-speed snap');
  const old=f.speed;f.update(dt,-1,0,all);assert(f.speed>=0&&f.speed<old,name+' brake before reversing');
  for(let i=0;i<Math.ceil(15/dt);i++)f.update(dt,-1,0,all);assert(f.speed<0&&Math.abs(f.speed*3.6)<=25+1e-6);
  const rev=pose(f);for(let i=0;i<Math.ceil(.5/dt);i++)f.update(dt,-1,1,all);assert(pose(f).yaw>rev.yaw,name+' reverse wheel direction');
 }
 for(const steer of [-1,1]){
  const f=make();for(let i=0;i<30;i++)f.update(1/60,1,0,all);let p=pose(f);f.update(1/60,1,steer,all);let a=pose(f);assert(Math.sign(a.x-p.x)===steer&&Math.sign(a.yaw-p.yaw)===-steer,name+' correct low speed steer');
  const first=Math.abs(a.yaw-p.yaw);for(let i=0;i<20;i++)f.update(1/60,1,steer,all);p=pose(f);f.update(1/60,1,steer,all);assert(Math.abs(pose(f).yaw-p.yaw)>first*2,name+' gradually steers');
  for(let i=0;i<90;i++)f.update(1/60,1,0,all);p=pose(f);f.update(1/60,1,0,all);assert(Math.abs(pose(f).yaw-p.yaw)<.00001,name+' self centre');
 }
 const f=make();for(let i=0;i<120;i++)f.update(.1,1,0,all);const p=pose(f);let steps=0;
 const roadType=name in ROAD_VEHICLES;
 const wall=roadType?((x,z,w,d,yaw,old)=>{steps++;assert(Math.hypot(x-old.x,z-old.z)<=.121);return z-d/2>=p.z-4;}):((x,z)=>{steps++;return z>=p.z-4;});
 f.update(.25,1,0,wall);assert.equal(f.speed,0,name+' stops at wall');assert(steps>1);assert(pose(f).z>=p.z-4,name+' no tunnelling');
 console.log('PASS '+name+' '+limit+' km/h, 3 tick rates, correct left/right/reverse, steering ramp/recenter, brake & swept wall');
}
