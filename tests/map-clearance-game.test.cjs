const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--map-clearance-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {freightHubs,aimedXLHub,logisticsStockNear,');
const branch=String.raw`
 if(process.argv[2]==='--map-clearance-game'){
  releaseAudio();releaseLateSound();const store=new Map(),r=await boot(store,()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.helper=0;g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;g.rats.timer=1e5;g.pets.timer=1e5;
  const boxes=g.obstacles.elevatedBodies().filter(o=>!o.owner).map(({body:b})=>{const h=b.shapes[0].halfExtents,p=b.position;return {x:p.x,z:p.z,y:p.y,w:h.x*2,d:h.z*2,h:h.y*2};});
  const eq=(a,b,tol=.003)=>Math.abs(a-b)<tol;
  const dims=(a,w,d,h)=>eq(a.w,w)&&eq(a.d,d)&&eq(a.h,h);
  const pos=(a,x,z)=>eq(a.x,x)&&eq(a.z,z);
  const roof=o=>g.roofSignArt.bodies.find(f=>pos(o,f.x,f.z)&&dims(o,f.w,f.d,f.h)&&eq(o.y,f.bottom+f.h/2));
  const order=(a,b,f)=>f(a,b)||f(b,a);
  // Only documented joints within an assembled object may intersect.
  // These are load-bearing roof sign feet, bolted ramp consoles,
  // press bed foot mounts and the three connected feed/press structures.
  function joint(a,b){
   const ra=roof(a),rb=roof(b);
   if(ra&&rb&&eq(a.z,b.z)&&Math.abs(a.x-b.x)<14&&order(a,b,(p,q)=>eq(p.h,1.49)&&eq(q.h,.45)))return 'roof sign and feet';
   if(order(a,b,(p,q)=>!!roof(p)&&eq(p.h,.45)&&g.PARK_BUILDINGS.some(f=>pos(q,f.x,f.z)&&dims(q,f.w,f.d,f.h)&&Math.abs(p.x-q.x)<q.w/2&&Math.abs(p.z-q.z)<q.d/2&&eq(p.y-p.h/2,q.h-.015))))return 'roof anchor';
   for(const l of g.lines){const d=l.dock;
    for(const side of [-1,1]){
     if(order(a,b,(p,q)=>pos(p,d.x+side*3,d.z)&&dims(p,.54,.74,5.3)&&pos(q,d.x+side*2.5,d.z)&&dims(q,.5,.5,1.35)))return 'ramp post and bolted console';
     const z=d.z+(d.relocated?Math.sign(d.z-d.roadZ)||1:d.sector.key==='yard'?-1:1)*1.5;
     if(order(a,b,(p,q)=>pos(p,d.x,z)&&dims(p,4.2,1.16,.12)&&pos(q,d.x+side*2.06,z)&&dims(q,.25,.34,1.06)))return 'press bed and mounting foot';
    }
   }
   if(order(a,b,(p,q)=>pos(p,0,-6.2)&&pos(q,1.1+g.save.size*.275,-5.53+g.save.size*.18)&&dims(q,.42,.36,.97)))return 'starter press mounted control';
   if(order(a,b,(p,q)=>pos(p,.44,-8.68)&&dims(p,9.2,.78,.89)&&(pos(q,-4,-7.74)||pos(q,.62,-8.32))))return 'sorting line shared feed';
   if(order(a,b,(p,q)=>pos(p,.62,-8.32)&&eq(q.x,0)&&q.z<-7.4&&q.z>-8.2&&eq(q.w,1.02)))return 'sorting line transfer';
   for(const side of [-1,1])if(order(a,b,(p,q)=>pos(p,g.carBay.x,g.carBay.z)&&dims(p,2.68,2.64,.484)&&pos(q,g.carBay.x+side*1.24,g.carBay.z)&&dims(q,.30,2.45,2.92)))return 'car press base and column';
   return '';
  }
  let overlaps=0;const joints={};
  for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
   const a=boxes[i],b=boxes[j],intersect=(p,s,q,t)=>Math.min(p+s/2,q+t/2)-Math.max(p-s/2,q-t/2);
   const delta=[intersect(a.x,a.w,b.x,b.w),intersect(a.y,a.h,b.y,b.h),intersect(a.z,a.d,b.z,b.d)];
   if(delta.every(d=>d>.012)){overlaps++;const kind=joint(a,b);assert(kind,'unrelated solid objects intersect: '+JSON.stringify({a,b,delta}));joints[kind]=(joints[kind]??0)+1;}
  }
  console.log('PASS '+boxes.length+' actual static collision bodies, '+(boxes.length*(boxes.length-1)/2)+' pair checks; '+overlaps+' documented assembly contacts '+JSON.stringify(joints));
  const a=g.freightHubs[0],rack=g.storageFootprints.filter(f=>f.id.startsWith('A-S16-'));assert.equal(rack.length,2);
  const near=(f,p,w,d)=>Math.abs(f.x-p.x)<(f.w+w)/2&&Math.abs(f.z-p.z)<(f.d+d)/2;
  for(const h of g.freightHubs)for(const p of [h.panel,h.xl].filter(Boolean))for(const f of [...g.storageFootprints,...g.compactStorageFootprints])assert(!near(f,p,.7,.44),'a storage object intersects a real delivery control '+f.id);
  // The moved fixed units now live east of the road, no longer on the XL button.
  assert(rack.every(f=>f.x>57));const cash=g.save.cash;
  const p=a.xl,sign=a.root.getObjectByName('Festes Schild · XL-LIEFERUNG');assert(sign);
  const ray=new g.T.Raycaster();g.scene.updateMatrixWorld(true);let views=0;
  const visible=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
  // Actual assembled game scene, from three independent player viewpoints.
  // The whole board must be in front of its cabinet, not only its centre.
  for(const dx of [-.65,0,.65])for(const u of [-.35,0,.35])for(const v of [-.32,.32]){
   const target=sign.localToWorld(new g.T.Vector3(u,v,0)),eye=new g.T.Vector3(p.x+dx,1.66,p.z+1.7);
   ray.set(eye,target.clone().sub(eye).normalize());ray.far=eye.distanceTo(target)+.001;
   const hit=ray.intersectObjects(g.scene.children,true).find(h=>visible(h.object)&&!h.object.material?.transparent);
   assert(hit?.object===sign,'XL sign occluded from real view: '+hit?.object.name);views++;
  }
  console.log('PASS '+views+' actual unobstructed XL label rays across three viewpoints');
  g.pos.set(p.x,0,p.z+1.7);r.face(p.x,p.y,p.z);r.flushLock();
  assert(g.aimedXLHub()===a,'XL button is actually visible and aimable');
  const existing=new Set(g.items);r.byId('action').onclick();
  const incoming=g.items.filter(s=>!existing.has(s)&&!s.gone);assert(incoming.length>0&&incoming.every(s=>g.logisticsStockNear(a.b,s.body.position.x,s.body.position.z)),'actual XL delivery from the clear console');
  assert.equal(g.save.cash,cash);
  // A save containing personal material on the new location must not
  // lose its contents or acquire a solid decorative unit there.
  const q=rack[0],s=g.spawn(0,q.x,q.z,.23);g.pos.set(q.x,0,q.z);g.persist();
  const reloaded=await boot(store,()=>.43,'?playtest=1',true),h=reloaded.runtime;
  assert(!h.storageFootprints.some(f=>f.id.startsWith('A-S16-')),'omit only conflicting decoration');
  assert(h.items.some(o=>o.mode==='loose'&&o.kind===s.kind&&Math.hypot(o.body.position.x-q.x,o.body.position.z-q.z)<1.0),'preserve pre-existing loose property');
  assert(Math.hypot(h.pos.x-q.x,h.pos.z-q.z)<.25,'preserve player position');
  console.log('PASS actual XL delivery console unobstructed, old loose metal and player pose preserved with optional storage relocation');
  return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
