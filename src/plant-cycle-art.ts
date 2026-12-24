import * as T from 'three';
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export const PLANT_RUNNING=0x61dc91,PLANT_IDLE=0x586967;
// Two rigid faces on the existing portal crossbeam, not a floating UI.
// The white-green lens only shows RUNNING while the actual saved cycle
// is active. No added lamps, shadow maps, fake progress, or new physics.
export function plantCycleIndicator(parent:T.Group,box:Box,m:{x:number;z:number;d:number;h:number},id:string,mount?:{dx:number;y:number;faceZ:number;width?:number}){
 const group=new T.Group();group.name='Betriebsanzeige · '+id;parent.add(group);
 const mat=new T.MeshBasicMaterial({color:PLANT_IDLE}),lenses:T.Mesh[]=[],dx=mount?.dx??1.31,y=mount?.y??3.314,faceZ=mount?.faceZ??m.d/2-.006,width=mount?.width??.39;
 for(const side of [-1,1]){
  const z=m.z+side*(faceZ-.022);
  box(group,m.x+dx,y,z,width,.115,.044,0x2d444b);
  const lens=box(group,m.x+dx,y,m.z+side*faceZ,width-.08,.073,.011,PLANT_IDLE);
  lens.material=mat;lens.name='Betriebslinse · '+id;lenses.push(lens);
 }
 let active=false;group.userData.running=false;
 return {group,lenses,set(running:boolean){if(running===active)return;active=running;group.userData.running=running;mat.color.setHex(running?PLANT_RUNNING:PLANT_IDLE);for(const l of lenses)l.userData.emissiveFixture=running;}};
}
