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
export function bigScrapArt(parent:T.Group,kind:number){
 const e=envelopes[kind];if(!e)return false;
 const a=e.min,b=e.max;
 factoryModel(parent,e.model,(a[0]+b[0])/2,a[1],(a[2]+b[2])/2,b[0]-a[0],b[1]-a[1],b[2]-a[2],kind===13?Math.PI:0,e.color);
 return true;
}
