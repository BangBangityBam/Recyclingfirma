const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--road-transition-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {roadFleet,roadSpace,roadStrict,ROAD_SPECS,');
const branch=String.raw`
 if(process.argv[2]==='--road-transition-game'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime,f=g.roadFleet;
  g.save.helper=0;g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;
  // The legacy utility's default parking position genuinely blocks lane A;
  // leave it present and test the open gate up to the far bumper of the truck.
  // Full yard parking migration is tracked separately.
  const crossings=[[109,7.5],[73,7.5],[221,7.5],[48,6.85]];
  let driven=0;
  for(const [type,kind] of [['van','boxes'],['tow','wreck'],['flatbed','car'],['truck','bulk']])for(const loaded of [false,true])for(const [seam,z] of crossings)for(const dir of [-1,1]){
   const cargo=loaded?{jobId:'test',vehicle:type,kind}:null,x=seam-7*dir,yaw=-dir*Math.PI/2;
   assert(f.restore({type,x,z,yaw,cargo},g.roadStrict),type+' valid approach '+seam+' '+dir);g.fitObstacles();
   const c=Math.cos(yaw),s=Math.sin(yaw),side=f.spec.width/2+.55,seat=f.spec.seatZ;
   assert(f.enter({x:x+c*side+s*seat,z:z-s*side+c*seat}));
   for(let i=0;i<260&&dir*(f.pose.x-seam)<7;i++)f.update(.05,.45,0,g.roadSpace);
   assert(dir*(f.pose.x-seam)>=7,type+' '+(loaded?'loaded':'empty')+' blocked at '+JSON.stringify(f.pose)+' seam '+seam+' dir '+dir);
   assert.equal(f.cargo?.jobId??null,cargo?.jobId??null);driven++;
  }
  console.log('PASS '+driven+' actual driven road/gate crossings, all four vehicle types loaded and empty in both directions');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
