const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--road-turn-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {roadFleet,roadSpace,roadStrict,ROAD_SPECS,CUSTOMER_SITES,');
const branch=String.raw`
 if(process.argv[2]==='--road-turn-game'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime,f=g.roadFleet;
  g.save.helper=0;g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;
  const norm=a=>Math.atan2(Math.sin(a),Math.cos(a)),yaw=(dx,dz)=>Math.atan2(-dx,-dz);
  const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
  const tests=[];
  const add=(name,x,z,approaches)=>{for(let a=0;a<4;a++)for(const b of [(a+1)%4,(a+3)%4])if(approaches.includes((a+2)%4)&&approaches.includes(b))tests.push({name,x,z,a,b});};
  // Every permissible 90-degree movement in the exact park grid.
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const arms=[];if(i<7)arms.push(0);if(j<3||(j===3&&i===1))arms.push(1);if(i>0)arms.push(2);if(j>0)arms.push(3);
   add('Park '+i+'/'+j,238+i*70,-460+j*76,arms);
  }
  add('Park-Hauptstraße',308,7.5,[0,2,3]);
  add('Ring West oben',950,7.5,[0,1,2]);add('Ring Ost oben',1370,7.5,[1,2]);
  add('Ring West unten',950,200,[0,3]);add('Ring Ost unten',1370,200,[2,3]);
  for(const s of g.CUSTOMER_SITES)if(s.access)add(s.name,s.x,s.roadZ,[0,2,s.z<s.roadZ?3:1]);
  // Each park's actual entrance from the transverse road into its apron.
  for(const p of g.PARK_PLOTS)add('Vorplatz '+p.id,p.entry.x,p.lot.z+p.lot.d+6,[0,2,3]);
  function plan(t,R=6.1){
   const A=dirs[t.a],B=dirs[t.b],P=[];const push=(x,z,y)=>P.push({x,z,y});
   for(let d=R+7;d>R;d-=.20)push(t.x-A[0]*d,t.z-A[1]*d,yaw(...A));
   for(let q=0;q<=Math.PI/2+1e-6;q+=Math.PI/90){const sn=Math.sin(q),c=Math.cos(q);
    push(t.x-A[0]*R+A[0]*R*sn+B[0]*R*(1-c),t.z-A[1]*R+A[1]*R*sn+B[1]*R*(1-c),yaw(A[0]*c+B[0]*sn,A[1]*c+B[1]*sn));}
   for(let d=R+.20;d<=R+7.01;d+=.20)push(t.x+B[0]*d,t.z+B[1]*d,yaw(...B));
   return P;
  }
  function actual(t,type,loaded,kind){
   const s=g.ROAD_SPECS[type],cargo=loaded?{jobId:'turn-test',vehicle:type,kind}:null,pts=plan(t),start=pts[0],end=pts.at(-1);
   assert(f.restore({type,x:start.x,z:start.z,yaw:start.y,cargo},g.roadStrict),'start blocked '+t.name+' '+t.a+'>'+t.b+' '+type);
   g.fitObstacles();
   const c=Math.cos(start.y),sn=Math.sin(start.y),side=s.width/2+.55,seat=s.seatZ;
   assert(f.enter({x:start.x+c*side+sn*seat,z:start.z-sn*side+c*seat}),'enter '+t.name);
   let index=0,stagnant=0,oldPos=f.pose;
   for(let i=0;i<570;i++){
    const p=f.pose;let nearest=index,dist=Infinity;
    for(let j=index;j<Math.min(pts.length,index+28);j++){const d=Math.hypot(pts[j].x-p.x,pts[j].z-p.z);if(d<dist){dist=d;nearest=j;}}
    index=nearest;
    if(index>=pts.length-5&&Math.hypot(end.x-p.x,end.z-p.z)<1.15&&Math.abs(norm(end.y-p.yaw))<.18){
     assert.equal(f.cargo?.jobId??null,cargo?.jobId??null);return i;
    }
    let j=index;
    while(j<pts.length-1&&Math.hypot(pts[j].x-p.x,pts[j].z-p.z)<1.65)j++;
    const target=pts[j],L=Math.max(.5,Math.hypot(target.x-p.x,target.z-p.z)),err=norm(yaw(target.x-p.x,target.z-p.z)-p.yaw);
    const steer=Math.max(-1,Math.min(1,-2*Math.max(2,s.depth*.67)*Math.sin(err)/L));
    const speed=2.3,throttle=speed/s.maxSpeed;f.update(.05,throttle,steer,g.roadSpace);
    if(Math.hypot(f.pose.x-oldPos.x,f.pose.z-oldPos.z)<.0001)stagnant++;else stagnant=0;
    oldPos=f.pose;if(stagnant>22)break;
   }
   throw Error('drive blocked '+t.name+' '+t.a+'>'+t.b+' '+type+' '+loaded+' pose='+JSON.stringify(f.pose)+' progress='+index+'/'+pts.length);
  }
  const types=[['van','boxes'],['tow','wreck'],['flatbed','car'],['truck','bulk']];
  let actualCount=0,checked=0;
  // Geometric swept paths, every vehicle / turning arm, verify no object
  // or void before piloting. Use the actual collision callback.
  for(const t of tests)for(const [type,kind] of types){
   const s=g.ROAD_SPECS[type],points=plan(t);let old={x:points[0].x,z:points[0].z,yaw:points[0].y};
   for(const p of points){const next={x:p.x,z:p.z,yaw:p.y};assert(g.roadSpace(p.x,p.z,s.width,s.depth,p.y,old),t.name+' '+t.a+'>'+t.b+' '+type+' swept position '+JSON.stringify(next));old=next;checked++;}
  }
  console.log('PASS '+checked+' swept curve footprints '+tests.length+' junction movements including all frontages');
  for(const t of tests){
   // Real loaded truck at every arm. All four types, with and without
   // cargo, additionally at every distinct customer, ring and park access.
   actual(t,'truck',true,'bulk');actualCount++;
   if(!t.name.startsWith('Park ')&&!t.name.startsWith('Vorplatz '))for(const [type,kind] of types)for(const loaded of [false,true]){
    if(type==='truck'&&loaded)continue;actual(t,type,loaded,kind);actualCount++;
   }
  }
  console.log('PASS '+actualCount+' physically driven curved approaches with real controls, no teleport or ignored obstacles');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
