import * as T from 'three';

// A 3D surface fixed to a machine/console. Unlike the old projected DOM
// captions this never faces the camera and is naturally occluded by geometry.
// The canvas is static, uploaded once, and reused by the simple renderer.
export function fixedNameplate(parent:T.Object3D,name:string,x:number,y:number,z:number,w:number,h:number,yaw=0,flat=false){
 const canvas=document.createElement('canvas');
 canvas.width=512;canvas.height=128;
 const c=canvas.getContext('2d')!;
 c.fillStyle='#1c303c';c.fillRect(0,0,512,128);
 c.fillStyle='#daaf69';c.fillRect(0,0,512,5);c.fillRect(0,123,512,5);
 c.fillStyle='#f6edd9';c.font='bold 70px sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.fillText(name,256,68,482);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture}));
 face.name='Festes Schild · '+name;face.userData.display=canvas;
 face.position.set(x,y,z);face.rotation.set(flat?-Math.PI/2:0,yaw,0,'YXZ');
 face.scale.set(w,h,1);parent.add(face);
 return face;
}
