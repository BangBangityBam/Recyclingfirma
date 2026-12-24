const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--road-corridor-game';
source=source.replace('globalThis.inspect = {','globalThis.inspect = {roadFleet,roadSpace,roadStrict,ROAD_SPECS,');
const branch=String.raw`
 if(process.argv[2]==='--road-corridor-game'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime;
  g.save.helper=0;g.save.collectorOn=0;g.save.helperTask=0;g.save.chuteAutoOn=0;
  const f=g.roadFleet,s=g.ROAD_SPECS.truck;
  const paths=[['campus-link',65,7.5,260,7.5],['Hauptstraße',225,7.5,1370,7.5],['Parkzufahrt',308,7.5,308,-232],['Westring',950,7.5,950,200],['Ostring',1370,7.5,1370,200],['Südring',950,200,1370,200]];
  for(let i=0;i<4;i++)paths.push(['Park-Ostwest-'+i,238,-460+i*76,728,-460+i*76]);
  for(let i=0;i<8;i++)paths.push(['Park-Nordsüd-'+i,238+i*70,-460,238+i*70,-232]);
  let samples=0;for(const [name,x1,z1,x2,z2] of paths){
   const len=Math.hypot(x2-x1,z2-z1),dx=(x2-x1)/len,dz=(z2-z1)/len,yaw=Math.atan2(-dx,-dz);
   for(const offset of [-2.65,0,2.65]){
    let fail=[],start=null,prev=0;
    for(let d=4;d<=len-4;d+=.25){
     const x=x1+d*dx+offset*dz,z=z1+d*dz-offset*dx;
     samples++;const ok=g.roadSpace(x,z,s.width,s.depth,yaw,{x:x-.25*dx,z:z-.25*dz,yaw});
     if(!ok){if(start===null)start=d;prev=d;}
     else if(start!==null){fail.push([start,prev].map(t=>[(x1+t*dx+offset*dz).toFixed(2),(z1+t*dz-offset*dx).toFixed(2)]));start=null;}
    }
    if(start!==null)fail.push([start,prev].map(t=>[(x1+t*dx+offset*dz).toFixed(2),(z1+t*dz-offset*dx).toFixed(2)]));
    assert.equal(fail.length,0,name+' lane '+offset+' '+JSON.stringify(fail));
   }
  }
  console.log('PASS '+samples+' swept truck footprint probes in both road lanes and centres across '+paths.length+' road axes');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,()=>branch+marker),file);
