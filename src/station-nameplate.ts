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
 if(flat){face.userData.floorPaint=true;face.userData.floorPaintPass=.61;}
 face.position.set(x,y,z);face.rotation.set(flat?-Math.PI/2:0,yaw,0,'YXZ');
 face.scale.set(w,h,1);parent.add(face);
 return face;
}

// A rigid outdoor board, with text in front of the solid backing on both
// sides. Pole contacts the board's lower edge and starts on real ground.
type Box=(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
export function mountedNameplate(parent:T.Object3D,box:Box,name:string,x:number,z:number,base:number,y:number,w:number,h:number,yaw:number){
 const group=new T.Group();group.name='Wegweiser · '+name;group.position.set(x,base,z);group.rotation.y=yaw;parent.add(group);
 const center=y-base,top=center-h/2;
 const post=box(group,0,top/2,0,.18,top,.18,0x53646a);post.name='Wegweiser · Mast';
 const backing=box(group,0,center,0,w,h,.085,0x2f444b);backing.name='Wegweiser · Rückwand';
 const front=fixedNameplate(group,name,0,center,.048,w-.04,h-.04);
 const rear=fixedNameplate(group,name,0,center,-.048,w-.04,h-.04,Math.PI);
 return {group,post,backing,front,rear};
}
