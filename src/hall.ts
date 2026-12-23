// Keep the eastern exit and the original workstation coordinates fixed so saves
// and the two outdoor areas remain compatible.
export const HALL={minX:-33.5,maxX:10.35,minZ:-24.5,maxZ:24.5,height:7.25};
export const CHUTE={x:-17.8,y:5.25,z:5.25};
// Real graphical ceiling opening. The larger clear span reserves space for
// the fixed gate guides, without modifying the physics or release point.
export const CHUTE_MOUTH={y:5.54,halfX:1.27,halfZ:1.22};
export const CHUTE_CEILING={halfX:1.88,halfZ:1.62,clearX:2.48,clearZ:1.92};
export function clearRoofSpan(minX:number,maxX:number,z:number){
 if(Math.abs(z-CHUTE.z)>=CHUTE_CEILING.clearZ)return [[minX,maxX]];
 return [[minX,Math.min(maxX,CHUTE.x-CHUTE_CEILING.clearX)],[Math.max(minX,CHUTE.x+CHUTE_CEILING.clearX),maxX]].filter(([a,b])=>b>a);
}
export function roofLightZ(x:number,z:number){
 return Math.abs(x-CHUTE.x)<CHUTE_CEILING.clearX+.20&&Math.abs(z-CHUTE.z)<CHUTE_CEILING.clearZ+1.30?z-2.8:z;
}
export const START_SPOTS=[
 [-2.6,3.0],[2.1,2.8],[-3.5,-1.6],[4.0,0.7],[-12.8,-7.5],[-27.5,-14.9],
 [-16.8,2.6],[-19.9,13.4],[-22.8,-2.4],[-7.3,13.1],[-24.1,21.0],[-29.3,7.9],
 [-12.0,19.0],[-19.2,-18.7],[-26.6,0.7],[-8.7,-13.6],[-1.5,20.5],[3.6,-15.3],
 [6.7,12.9],[-30.3,17.9],[-8.4,-21.0]
] as const;

export function chuteLaunch(index:number,count:number,phase:number,random:()=>number){
 const theta=phase+index*2*Math.PI/count+(random()-.5)*.22;
 const dx=Math.cos(theta),dz=Math.sin(theta),speed=7.6+random()*7.2;
 const radius=count>18?.91:count>8?.73:.48;
 return {
  x:CHUTE.x+dx*radius,z:CHUTE.z+dz*radius,y:CHUTE.y+index%5*.22,
  vx:dx*speed,vy:-.15-random()*1.0,vz:dz*speed,
  rx:(random()-.5)*7.4,ry:(random()-.5)*4.4,rz:(random()-.5)*7.4
 };
}

export const START_PILES=[
 [-6.0,6.8],[-12.9,-3.3],[-20.3,4.2],[-27.5,-10.5],
 [-15.2,16.8],[-28.9,15.8],[-9.7,-17.8],[3.9,16.9]
] as const;
export const MAX_LIVE_STOCK=128, BASE_HALL_CAP=90, WIDE_HALL_CAP=104;
// Keep room for airborne stock while preserving the normal gameplay budget.
export const STREAM_LIMIT=MAX_LIVE_STOCK+48;
