const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.join(__dirname,'game.test.cjs');let source=fs.readFileSync(file,'utf8');const marker=" if(process.argv[2]==='--walking-contact'){";process.argv[2]='--weather-storm-game';
const branch=String.raw`
 if(process.argv[2]==='--weather-storm-game'){
  releaseAudio();releaseLateSound();const r=await boot(new Map(),()=>.43,'?playtest=1',true),g=r.runtime,a=g.atmosphere;
  const view=new g.T.PerspectiveCamera(70,1,.1,100);view.position.set(553,1.7,-410);const sky=new g.T.Color(0x8ec9df),noon=75;
  const states={};
  for(const kind of ['clear','rain','storm','clear']){
   a.update(noon,view,sky.clone(),{industryLights:0},[true,true,true],()=>{},kind);
   const local=a.lamps.filter(l=>l.area===3&&l.pos.distanceTo(view.position)<42);assert(local.length>=1,'new park floodlights at real location');
   const state={brightness:a.brightness,sun:g.sun.intensity,ambient:g.hemisphere.intensity,sky:g.scene.background.getHex(),lamps:local.map(l=>l.lens.color.getHex())};console.log(kind,state.brightness,state.sun,state.ambient,state.sky.toString(16));
   if(kind==='clear'&&states.clear){assert(state.brightness>=states.clear.brightness-.001);assert(state.lamps.every(n=>n!==0xf2f9ff));}
   else states[kind]=state;
  }
  assert(states.clear.brightness>states.rain.brightness+.1);assert(states.rain.brightness>states.storm.brightness+.1);
  assert(states.clear.sun>states.rain.sun&&states.rain.sun>states.storm.sun);
  assert(states.clear.ambient>states.rain.ambient&&states.rain.ambient>states.storm.ambient);
  assert(states.storm.lamps.every(n=>n===0xf2f9ff),'storm lights fully on at noon');
  assert(states.rain.lamps.every(n=>n!==0xf2f9ff),'rain is brighter than thunderstorm without full daytime lighting');
  // The deterministic weather schedule includes a rare genuine afternoon storm.
  a.update(4*900+155,view,sky.clone(),{industryLights:0},[true,true,true],()=>{});assert(a.weather.storm&&a.weather.rain>.9&&a.weather.daylight>.95);assert(a.lamps.filter(l=>l.area===3).every(l=>l.lens.color.getHex()===0xf2f9ff));
  view.position.set(273,1.7,-407);a.update(noon,view,sky.clone(),{industryLights:0},[true,true,true],()=>{},'storm');assert(a.lamps.some(l=>l.pos.distanceTo(view.position)<42&&l.lens.color.getHex()===0xf2f9ff));
  view.position.set(400,1.7,-65);a.update(noon,view,sky.clone(),{},[true,true,true],()=>{},'storm');assert(a.lamps.some(l=>l.pos.distanceTo(view.position)<42&&l.lens.color.getHex()===0xf2f9ff));
  console.log('PASS sunny/rain/thunder brightness ranking, real daytime storm, floodlights on/off in new park and customer regions');return;
 }
`;
const m=new Module(file,module);m.filename=file;m.paths=module.paths;m._compile(source.replace(marker,branch+marker),file);
