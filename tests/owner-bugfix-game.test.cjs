const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');
const marker=" if(process.argv[2]==='--walking-contact'){";
process.argv[2]='--owner-bugfix-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {updateMag,magnetAttachAge,magnetStrain,magnetReleasedAt,showPressBale,posePress,finishPress,pressBaleBodies,clearPressBale,pressVisualHeight,scrapBounds,ROAD_SPECS,roadFleet,roadSpace,roadStrict,');
source=source.replace('  state:()=>({','  activateMag:()=>{save.magnet=1;tool=active=true;},state:()=>({');
const branch=String.raw`
 if(process.argv[2]==='--owner-bugfix-game'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.helper=0;g.save.helperTask=0;g.save.collectorOn=0;g.save.chuteAutoOn=0;g.save.auto=0;g.save.job=0;g.rats.timer=1e5;
  for(const s of g.items){s.gone=true;s.mesh.visible=false;g.phys.removeBody(s.body);}
  g.bulkPile.restore(g.bulkPile.encoded.split('|').map(()=> '').join('|'));
  g.camera.position.set(0,1,20);g.aim(0,0);g.camera.rotation.set(0,0,0,'YXZ');
  const piece=g.spawn(0,0,18.5,1);g.activateMag();g.updateMag(1/60);assert.equal(piece.mode,'magnet');
  // The physical scrap has been impeded by a structure while the player
  // walked on. Its position has not changed and the tether is strained.
  const p=piece.body.position.clone();g.camera.position.z=22.8;
  for(let i=0;i<73;i++)g.updateMag(1/60);
  assert.equal(piece.mode,'loose','obstructed object must detach');assert.equal(g.state().mag.length,0);
  assert.equal(piece.body.position.distanceTo(p),0,'no teleport');assert(g.phys.bodies.includes(piece.body));
  g.camera.position.z=20;g.updateMag(1/60);assert.equal(piece.mode,'loose','no immediate recapture');
  g.takeInHand(piece,false);assert.equal(piece.mode,'hand','still manually collectable');
  console.log('PASS magnet strain release preserves the actual body/position and permits manual retrieval');
  // The actual upgrade-screen collider stands at x=-9.44. Use the real
  // Cannon world and dynamic metal body, not a synthetic 'stuck' flag.
  const screenPiece=g.spawn(0,-8.8,.66,1.15);let contacts=0;
  screenPiece.body.addEventListener('collide',e=>{const p=e.body.position;if(Math.abs(p.x+9.44)<.02&&Math.abs(p.z-.66)<.02)contacts++;});
  g.camera.position.set(-7.4,1.2,.66);g.camera.rotation.set(0,Math.PI/2,0,'YXZ');g.updateMag(1/60);assert.equal(screenPiece.mode,'magnet');
  for(let i=0;i<60;i++){g.updateMag(1/60);g.phys.step(1/60);}
  // Player has walked around the end of the display and now faces back.
  g.camera.position.set(-13.3,1.2,.66);g.camera.rotation.set(0,-Math.PI/2,0,'YXZ');
  for(let i=0;i<100&&screenPiece.mode==='magnet';i++){g.updateMag(1/60);g.phys.step(1/60);}
  assert(contacts>0,'real metal contacts upgrade screen');assert.equal(screenPiece.mode,'loose','real obstruction breaks tether');assert(g.phys.bodies.includes(screenPiece.body));
  const releaseY=screenPiece.body.position.y;assert(releaseY>.30,'object is still above floor at release');
  for(let i=0;i<90;i++){g.updateMag(1/60);g.phys.step(1/60);}
  assert(screenPiece.body.position.y<releaseY-.20,'unattached body subsequently falls to floor');
  assert.equal(screenPiece.mode,'loose');assert(!g.state().mag.includes(screenPiece));
  console.log('PASS actual metal contacts upgrade screen, magnet detaches, gravity drops same physical body');
  const a=g.spawn(0,0,-4,.6),b=g.spawn(1,0,-4,.6);
  assert(g.deposit(a,true)&&g.deposit(b,true));r.tick(24);g.beginPress(true);
  const base=[a,b].map(s=>new g.T.Box3().setFromObject(s.mesh).getSize(new g.T.Vector3()));
  const out=g.press.getObjectByName('Metallpresse · verdichtetes Produkt');g.posePress(.64);g.moveJaw(.966);
  assert(out.visible&&out.children.length===2);
  for(const [i,mesh] of out.children.entries()){
   const shape=new g.T.Box3().setFromObject(mesh),size=shape.getSize(new g.T.Vector3());
   assert(Math.abs(size.x-base[i].x)<.001&&Math.abs(size.z-base[i].z)<.001&&size.y<base[i].y,'original silhouette flattened');
   assert(shape.min.y>=g.pressBed-.001&&shape.max.y<=.966-.115+.002);
  }
  assert.notDeepEqual(out.children[0].children[0].scale.toArray(),out.children[1].children[0].scale.toArray());
  assert.equal(g.pressBaleBodies.length,2);
  for(const [i,body] of g.pressBaleBodies.entries()){
   body.updateAABB();const actual=new g.T.Box3().setFromObject(out.children[i],true);
   assert(body.world===g.phys&&!g.items.some(s=>s.body===body),'real solid compressed product, never extra stock');
   for(const axis of ['x','y','z']){assert(Math.abs(body.aabb.lowerBound[axis]-actual.min[axis])<.00015);assert(Math.abs(body.aabb.upperBound[axis]-actual.max[axis])<.00015);}
  }
  console.log('PASS two original metal silhouettes, real individually compressed physical collision bodies on the press bed');
  const sign=g.scene.getObjectByName('Festes Schild · VERARBEITUNG'),plate=g.scene.getObjectByName('Verarbeitungsschild · Trägerplatte');
  assert(sign&&plate&&sign.position.x<9.87,'sign mounts visibly in front of east steel beam');
  assert(sign.position.x<plate.position.x-.04,'text in front of backing');
  const ray=new g.T.Raycaster();g.scene.updateMatrixWorld(true);
  for(let y=2.88;y<=3.52;y+=.16)for(let z=-9.2;z<=-3.8;z+=.25){
   ray.set(new g.T.Vector3(7.5,y,z),new g.T.Vector3(1,0,0));ray.far=sign.position.x-7.5+.0001;
   const hit=ray.intersectObjects(g.scene.children,true).find(h=>h.object.visible&&!h.object.material?.transparent&&h.object.name!=='Starthalle · Betonboden');
   assert(hit?.object===sign,'processing sign obscured at '+y+' '+z+' by '+hit?.object.name);
  }
  console.log('PASS processing sign is exposed in front of its real beam');
  const bodyList=[...g.pressBaleBodies];g.finishPress();g.clearPressBale();assert(bodyList.every(b=>!b.world)&&g.pressBaleBodies.length===0,'output expiry removes every physics body');let previousHeight=0,previousVolume=0;
  for(const [size,speed,auto] of [[0,0,0],[1,1,0],[2,2,1]]){
   Object.assign(g.save,{size,speed,auto});g.showHopper();g.fitObstacles();g.scene.updateMatrixWorld(true);
   const b=new g.T.Box3().setFromObject(g.press,true),d=b.getSize(new g.T.Vector3()),top=g.pressVisualHeight();
   assert(b.max.y<=top+.015&&b.max.y>=top-.05,'actual mechanical stack reaches its collision envelope');
   const volume=d.x*d.y*d.z;assert(d.y>previousHeight&&volume>previousVolume,'higher tier creates a physically larger machine');previousHeight=d.y;previousVolume=volume;
   const visual=g.obstacles.elevatedBodies().find(({body})=>Math.abs(body.position.x)<.001&&Math.abs(body.position.z+6.2)<.001&&Math.abs(body.position.y+body.shapes[0].halfExtents.y-top)<.001);
   assert(visual,'upgrade geometry and walking collision envelope grow together');
  }
  console.log('PASS three visible press tiers and their actual growing collision hulls, with existing intake position preserved');
  return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
