import * as T from 'three';
import {playerGlove,curlGloveDigits} from './player-hand-art';

// Real steering-wheel-local controls, not a floating camera overlay.
// Inboard fingers wrap the wheel; glove and wrist follow spokes exactly;
// forearms run back to fixed shoulders in the seat coordinate system.
export function cabHands(cab:T.Group,wheel:T.Group,radius:number,seat:T.Vector3){
 const root=new T.Group();root.name='Fahrer · Lenkradgriffe';wheel.add(root);
 const shoulders=new T.Group();shoulders.name='Fahrer · Ärmel an Sitzposition';cab.add(shoulders);
 const z=new T.Vector3(),y=new T.Vector3(0,0,1),x=new T.Vector3(),palm=new T.Vector3(0,-.002,-.044),axis=new T.Vector3(0,0,1);
 const matrix=new T.Matrix4(),wrist=new T.Vector3(),delta=new T.Vector3();
 const pieces=[-1,1].map(side=>{
  const grip=playerGlove(root,side),{arm,fingers,sleeveLink}=grip;
  arm.name=side<0?'Fahrer · Hand links':'Fahrer · Hand rechts';
  // The articulated grip uses the existing workwear art. A separate
  // connected sleeve replaces the fixed walking-view jacket segment.
  const jacket=arm.getObjectByName('Arbeitsjacke');if(jacket)arm.remove(jacket);
  const scale=.72;arm.scale.setScalar(scale);
  z.set(side*Math.sqrt(.75),.5,0).normalize();x.crossVectors(y,z).normalize();
  matrix.makeBasis(x,y,z);arm.quaternion.setFromRotationMatrix(matrix);
  const contact=new T.Vector3(z.x*radius,z.y*radius,.032);
  arm.position.copy(contact).sub(palm.clone().multiplyScalar(scale).applyQuaternion(arm.quaternion));
  fingers.rotation.x=-.78;curlGloveDigits(fingers);
  root.traverse(o=>{if(o.userData.hand)o.userData.hand=false;});
  shoulders.add(sleeveLink);sleeveLink.name=side<0?'Fahrer · Ärmel links':'Fahrer · Ärmel rechts';
  const shoulder=seat.clone().add(new T.Vector3(side*.16,-.42,.115));
  return {arm,sleeveLink,shoulder};
 });
 let initialized=false;
 const pose=(active:boolean)=>{
  root.visible=shoulders.visible=active;
  if(!active&&initialized)return;initialized=true;
  // Only the active cab updates these four transforms. Parked/NPC
  // vehicles do not pay per-frame arm-animation cost.
  wheel.updateWorldMatrix(true,true);cab.updateWorldMatrix(true,false);
  for(const {arm,sleeveLink,shoulder} of pieces){
   wrist.set(0,-.03,.10);arm.localToWorld(wrist);cab.worldToLocal(wrist);
   delta.copy(wrist).sub(shoulder);
   sleeveLink.position.copy(shoulder).lerp(wrist,.5);
   sleeveLink.quaternion.setFromUnitVectors(axis,delta.clone().normalize());
   sleeveLink.scale.set(.115,.109,Math.max(.025,delta.length()+.035));sleeveLink.visible=true;
  }
 };
 pose(false);return pose;
}

// A crane has two levers rather than a steering wheel. Each hand belongs
// to the actual moving lever pivot, with sleeves anchored to the cab seat.
export function craneControlHands(cab:T.Group,levers:readonly T.Group[],seat:T.Vector3){
 const sleeves=new T.Group();sleeves.name='Kranfahrer · Ärmel';cab.add(sleeves);
 const wrist=new T.Vector3(),delta=new T.Vector3(),axis=new T.Vector3(0,0,1);
 const parts=levers.map((lever,i)=>{
  const side=i===0?-1:1,root=new T.Group();root.name=side<0?'Kranfahrer · Griff links':'Kranfahrer · Griff rechts';lever.add(root);
  const {arm,fingers,sleeveLink}=playerGlove(root,side);arm.getObjectByName('Arbeitsjacke')?.removeFromParent();
  arm.scale.setScalar(.74);arm.rotation.set(-.08,0,side*-.24);
  // The palm sits immediately above and behind the lever's real knob;
  // curled fingers wrap it rather than pass through the cab dashboard.
  const palm=new T.Vector3(0,-.002,-.044).multiplyScalar(.74).applyQuaternion(arm.quaternion);
  arm.position.set(side*.017,.263,.014).sub(palm);fingers.rotation.x=-.82;curlGloveDigits(fingers);
  root.traverse(o=>{if(o.userData.hand)o.userData.hand=false;});
  sleeves.add(sleeveLink);sleeveLink.name=side<0?'Kranfahrer · Ärmel links':'Kranfahrer · Ärmel rechts';
  return {root,arm,sleeveLink,shoulder:seat.clone().add(new T.Vector3(side*.16,-.42,.10))};
 });
 let initialized=false;
 const pose=(active:boolean)=>{
  sleeves.visible=active;
  const update=active||!initialized;initialized=true;
  for(const {root,arm,sleeveLink,shoulder} of parts){
   root.visible=active;if(!update)continue;
   wrist.set(0,-.03,.10);arm.localToWorld(wrist);cab.worldToLocal(wrist);delta.copy(wrist).sub(shoulder);
   sleeveLink.position.copy(shoulder).lerp(wrist,.5);sleeveLink.quaternion.setFromUnitVectors(axis,delta.clone().normalize());
   sleeveLink.scale.set(.118,.108,Math.max(.025,delta.length()+.035));sleeveLink.visible=true;
  }
 };
 pose(false);return pose;
}
