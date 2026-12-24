import * as T from 'three';
import type {CustomerSite,CustomerSiteId} from './customer-world';
import {details} from './park-detail';
import {factoryModel} from './factory-art';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export type CustomerDecor={kind:CustomerSiteId;x:number;z:number;w:number;d:number;h:number};
const dimensions:Record<CustomerSiteId,[number,number,number]>={
 residential:[2.6,1.36,1.30],supermarket:[3.0,1.8,1.36],construction:[3.2,2.0,1.44],workshop:[3.0,1.72,1.55],logistics:[3.3,2.0,1.54],satellite:[3.2,1.8,1.24],farm:[3.2,2.0,1.46],tradepark:[2.7,1.4,1.65]
};
// Small individual site-specific service groups at the rear edge of the
// existing customer yards. The real central loading pad/turn is untouched.
export function customerDecorPlan(sites:readonly CustomerSite[]):CustomerDecor[]{
 return sites.map((s,i)=>{const [w,d,h]=dimensions[s.id],rear=s.z===s.roadZ?1:s.z<s.roadZ?-1:1;return {kind:s.id,x:s.x+(i%2?1:-1)*7.8,z:s.z+rear*17.5,w,d,h};});
}
export function customerServiceArt(root:T.Object3D,box:Box,s:CustomerDecor,webgl:boolean){
 const g=details(root,box,'Kundenhof · Ausstattung '+s.kind,s.x,s.z,webgl,p=>{
  const w=s.w,d=s.d,H=s.h,b=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>p(x,y,z,w,h,d,c);
  const dark=0x405058,metal=0x83999c,wood=0xa18a68;
  b(0,.07,0,w,.14,d,s.kind==='farm'?0xa39b7d:0x899690);
  if(s.kind==='residential'){
   for(const [side,c] of [[-1,0x426357],[1,0x3f535e]] as const){const x=side*.62;
    b(x,.65,0,1.12,.99,1.05,c);b(x,1.20,0,1.18,.20,1.14,0x52645f);
    b(x,1.245,.37,.46,.08,.14,dark);for(const z of [-.37,.37])b(x, .22,z,1.13,.16,.16,dark);
    b(x,.76,.54,.48,.20,.025,0x9bb9a3);
   }
  }else if(s.kind==='farm'){
   for(const x of [-w*.34,0,w*.34])b(x,.18,0,.16,.08,d-.10,wood);
   for(const x of [-.78,.78])for(let k=0;k<2;k++){
    const y=k?1.12:.50,h=k?.68:.56;
    b(x,y,0,1.42,h,1.70,k?0xcab06a:0xbda166);
    for(const side of [-1,1]){
     for(const dx of [-.45,.45])b(x+dx,y,side*.856,.065,h-.025,.015,0x81704a);
     for(let n=0;n<5;n++)b(x,y-h*.40+n*h*.20,side*.852,1.33,.012,.018,n%2?0xb29657:0xd2ba74);
    }
    for(const dx of [-.45,.45])b(x+dx,y+h/2-.006,0,.065,.012,1.70,0x81704a);
   }
  }else if(s.kind==='workshop'){
   for(const x of [-1.40,1.40])for(const z of [-.72,.72])b(x,.845,z,.13,1.41,.13,metal);
   for(const y of [.25,1.00,1.49])for(const z of [-.71,.71])b(0,y,z,2.94,.12,.14,dark);
   for(const x of [-1.35,1.35])b(x,.23,0,.20,.12,1.48,metal);
  }else if(s.kind==='construction'){
   for(const x of [-1.30,0,1.30])b(x,.20,0,.20,.12,d-.12,dark);
   b(0,.29,0,w-.12,.07,d-.10,wood);
   for(const k of [0,1,2])for(const x of [-.98,0,.98]){b(x,.52+k*.36,0,.90,.32,1.62,k%2?0xb8a789:0x8d9287);b(x,.51+k*.36,.82,.10,.23,.02,dark);}
   b(0,1.38,0,w-.18,.12,1.78,0x9b8b6c);
  }else if(s.kind==='tradepark'){
   b(0,.86,0,w-.12,1.42,d-.10,0x55797b);b(0,1.59,0,w-.10,.12,d-.08,metal);
   for(const x of [-.62,.62]){b(x,.84,.648,1.19,1.16,.05,dark);b(x,.84,.676,1.07,1.05,.04,0x7f9591);b(x+(x<0?.40:-.40),.83,.69,.09,.28,.018,dark);for(const y of [.48,.60,.72])b(x,y,.69,.72,.045,.014,dark);}
  }else{
   const color=s.kind==='supermarket'?0xb7a178:s.kind==='satellite'?0x7a9a96:0x697e86;
   for(const x of [-1.2,0,1.2])b(x,.20,0,.18,.12,d-.12,wood);
   b(0,.29,0,w-.12,.07,d-.1,wood);
   for(const x of [-w*.25,w*.25]){
    const h=H-.38;b(x,.33+h/2,0,w*.45,h,d-.23,color);
    b(x,H-.06,0,w*.47,.12,d-.16,dark);
    for(const dx of [-w*.15,w*.15])b(x+dx,.35+h/2,d*.5-.09,.075,h-.08,.05,metal);
    b(x,.52,d*.5-.065,.61,.15,.024,0xd2c6a3);
   }
  }
 });
 if(s.kind==='workshop')for(const x of [-.82,.82])for(const y of [.52,1.27]){const tire=factoryModel(g,'car-wheel-truck',x+.58,y,0,.42,1.16,1.16,0,0x3d4b50);tire.rotation.z=Math.PI/2;}
 g.updateWorldMatrix(true,true);g.userData.staticDetailSphere=new T.Box3().setFromObject(g,true).applyMatrix4(g.matrixWorld.clone().invert()).getBoundingSphere(new T.Sphere());g.userData.staticDetailDistance=120;return g;
}
