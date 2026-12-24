import * as T from 'three';
import {factoryModel,type FactoryModel} from './factory-art';
// Fit the real licensed models to the exact old visual/physical envelope.
// Save files, car-press clearance, claw pickup and cargo packing continue
// using the same bounds and origins, even though the solid cube is gone.
const envelopes:Record<number,{model:FactoryModel,min:number[],max:number[],color:number}>={
 8:{model:'car-wreck-sedan',min:[-.81,-.3542,-.5688],max:[.87,.53,.5688],color:0x786c55},
 9:{model:'car-wreck-van',min:[-.955,-.4324,-.5735],max:[1.015,.685,.5735],color:0x647c75},
 10:{model:'car-wreck-compact',min:[-.705,-.3508,-.5312],max:[.765,.53,.5312],color:0x8a6253},
 11:{model:'furniture-sofa',min:[-.865,-.3855,-.44],max:[.865,.385,.44],color:0x8f6760},
 12:{model:'furniture-chair',min:[-.469,-.42,-.415],max:[.469,.48,.415],color:0x75678a},
 13:{model:'furniture-cabinet',min:[-.51,-.57,-.375],max:[.51,.607,.4335],color:0x9b825e}
};
// One immutable vertex-color finish per salvaged model. Body paint and
// glass/tire/trim remain visibly different; the modeled seams and cushions
// from the licensed originals gain contrast without new overlapping panels.
const salvagedFinishes=new Map<number,T.BufferGeometry>();
const bodyPaint=[0x9a6b51,0x708881,0x95805c],oxide=new T.Color(0x885133);
function salvageFinish(kind:number,original:T.BufferGeometry){
 const prior=salvagedFinishes.get(kind);if(prior)return prior;
 const g=original.clone(),p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color');
 const old=new T.Color(),srgb=new T.Color(),out=new T.Color(),patina=new T.Color(0xc1b5a1);
 for(let i=0;i<c.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),up=Math.max(0,n.getY(i));
  old.setRGB(c.getX(i),c.getY(i),c.getZ(i));srgb.copy(old).convertLinearToSRGB();
  const value=Math.max(srgb.r,srgb.g,srgb.b),wear=.5+.5*Math.sin(x*11.3+z*8.2+y*4.9)*Math.cos(z*8.7-y*10.1);
  if(kind<11){
   const isRubber=value<.29,isGlass=srgb.b>srgb.r+.045&&value<.7,isLamp=value>.80;
   if(isRubber)out.copy(new T.Color(0x3b4144)).multiplyScalar(.77+.24*wear);
   else if(isGlass)out.copy(new T.Color(0x6e8e9b)).multiplyScalar(.58+.55*value).lerp(patina,.06*wear);
   else if(isLamp)out.copy(old); // original lenses and bumper fittings
   else{
    out.copy(new T.Color(bodyPaint[kind-8])).multiplyScalar(.60+.75*value);
    // Real lower seams and broad exposed panels develop surface rust.
    out.lerp(oxide,.09+.24*wear*(y<.53?1:.38));
    if(up>.55)out.lerp(patina,.14*up);
   }
  }else if(kind===11||kind===12){
   const cover=kind===11?new T.Color(0x986c59):new T.Color(0x81758e);
   if(y<.105)out.copy(new T.Color(0x6a5240)).multiplyScalar(.80+.24*wear);
   else{
    out.copy(cover).multiplyScalar(.83+.18*wear);
    // Seat/cushion top fabrics fade, while side skirts stay darker.
    if(up>.6)out.lerp(patina,.28+.14*wear);
    if(y>.68)out.lerp(cover,.44);
   }
  }else{
   // Keep the steel handle explicit; cabinet surfaces use two naturally
   // contrasting wood tones and muted end-grain on the top edges.
   if(srgb.b>srgb.r-.04)out.copy(new T.Color(0xbec8c1)).multiplyScalar(.82+up*.14);
   else{const grain=.5+.5*Math.sin(x*28+z*13);out.copy(new T.Color(0xae8862)).lerp(new T.Color(0xd1ab7a),grain*.48+up*.23).multiplyScalar(.9+.15*wear);}
  }
  c.setXYZ(i,out.r,out.g,out.b);
 }
 c.needsUpdate=true;salvagedFinishes.set(kind,g);return g;
}
export function bigScrapArt(parent:T.Group,kind:number){
 const e=envelopes[kind];if(!e)return false;
 const a=e.min,b=e.max;
 const model=factoryModel(parent,e.model,(a[0]+b[0])/2,a[1],(a[2]+b[2])/2,b[0]-a[0],b[1]-a[1],b[2]-a[2],kind===13?Math.PI:0,e.color);
 model.geometry=salvageFinish(kind,model.geometry);
 return true;
}
