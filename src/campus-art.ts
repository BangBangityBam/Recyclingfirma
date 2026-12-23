import {lineFor,workshops,stages} from './yard-lines';
import type {Dock} from './campus';
import {paving} from './paving';
import * as T from 'three';
import * as P from 'cannon-es';
import {districts,approach,type Rect} from './campus';

export const workMotion:((progress:number,stock:number)=>void)[]=[];
export function buildCampus(groups:T.Group[],world:P.World,webgl:boolean){
 const controls=new Map<Dock,(active:boolean,progress:number)=>void>();
 const steel=0x304758,cream=0xffdf94,white=0xe0f0ee;
 const cube=new T.BoxGeometry();
 districts.forEach(({s,edges,islands,docks},i)=>{
  const root=new T.Group();root.name=s.name+' · Großfläche';groups[i].add(root);
  const matrices:T.Matrix4[]=[],colors:number[]=[];
  function block(x:number,y:number,z:number,w:number,h:number,d:number,c:number,essential=false){
   if(webgl){matrices.push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));colors.push(c);}
   else if(essential){
    const m=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));
    m.scale.set(w,h,d);m.position.set(x,y,z);m.userData.shell=y<0;root.add(m);
   }
  }
  const rounds:T.Matrix4[]=[],tints:number[]=[];
  function tube(x:number,y:number,z:number,r:number,h:number,c:number){
   if(webgl){rounds.push(new T.Matrix4().makeScale(r,h,r).setPosition(x,y,z));tints.push(c);}
   else if(h>2)block(x,y,z,2*r,h,2*r,c,true);
  }
  function slope(x:number,y:number,z:number,w:number,h:number,d:number,c:number,angle:number){
   if(!webgl)return;
   matrices.push(new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z));colors.push(c);
  }
  function solid(r:Rect,y:number,h:number,c:number){
   const x=r.x+r.w/2,z=r.z+r.d/2;
   block(x,y,z,r.w,h,r.d,c,true);
   const body=new P.Body({mass:0,position:new P.Vec3(x,y,z)});
   body.addShape(new P.Box(new P.Vec3(r.w/2,h/2,r.d/2)));world.addBody(body);
  }
  const signs=new Map<string,T.MeshBasicMaterial>();
  function sign(text:string,x:number,y:number,z:number,w:number,h:number,yaw:number){
   if(!webgl)return;
   if(!signs.has(text)){
    const c=document.createElement('canvas');c.width=512;c.height=128;
    const g=c.getContext('2d')!;g.fillStyle='#142e40';g.fillRect(0,0,512,128);
    g.fillStyle='#'+s.paint.toString(16).padStart(6,'0');g.fillRect(0,112,512,16);
    g.font=text.length<4?'900 99px sans-serif':'900 79px sans-serif';g.textAlign='center';g.fillStyle='#fff8de';g.fillText(text,256,86,464);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    signs.set(text,new T.MeshBasicMaterial({map}));
   }
   const plane=new T.Mesh(new T.PlaneGeometry(w,h),signs.get(text));
   plane.position.set(x,y,z);plane.rotation.y=yaw;root.add(plane);
  }
  const {x,z,w,d}=s.lot,r=s.road,midX=x+w/2,midZ=z+d/2;
  solid(s.lot,-.2,.4,s.ground);solid(r,-.205,.4,0x526877);
  for(const edge of edges){
   solid(edge,1.3,2.6,steel);
   block(edge.x+edge.w/2,2.55,edge.z+edge.d/2,edge.w+.06,.23,edge.d+.06,s.paint);
  }
  // Mark the portal in both directions. Uprights sit on the road boundary.
  const east=i===2,gate=approach(s);
  const gx=east?77:s.exit.x,gz=east?gate.z:i===0?.5:12.5,span=east?r.d:r.w;
  for(const side of [-1,1]){
   block(gx+(east?0:side*span/2),3,gz+(east?side*span/2:0),.44,6,.44,s.paint,true);
   for(let j=0;j<3;j++)block(gx+(east?0:side*span/2),.48+j*.64,gz+(east?side*span/2:0),.48,.29,.48,cream);
  }
  block(gx,5.42,gz,east?.36:span,1.38,east?span:.36,steel,true);
  const yaw=[0,Math.PI,-Math.PI/2][i];
  for(const f of [1,-1])sign(f>0?s.code+'   '+stages[i].toUpperCase():'ZURÜCK',gx+Math.sin(yaw)*f*.2,5.42,gz+Math.cos(yaw)*f*.2,span-.6,1.32,yaw+(f>0?0:Math.PI));
  if(webgl)paving(root,s,islands,docks);
  // Continuous markings on the feeder road, including the long approach to C.
  const length=east?r.w:r.d;
  for(const side of [-1,1]){
   const offset=side*(span/2-.55);
   block(r.x+r.w/2+(east?0:offset),.016,r.z+r.d/2+(east?offset:0),east?length:.2,.02,east?.2:length,s.paint);
  }
  for(let n=1;n<length;n+=3)block(r.x+(east?n:r.w/2),.018,r.z+(east?r.d/2:n),east?1.55:.13,.022,east?.13:1.55,cream);
  for(const e of edges){
   const horizontal=e.w>e.d;
   for(let t=1.5;t<Math.max(e.w,e.d);t+=4){
    const X=e.x+(horizontal?t:e.w/2),Z=e.z+(horizontal?e.d/2:t);
    block(X,1.37,Z,.44,2.74,.44,0x51697b);
    block(X,2.8,Z,.48,.15,.48,cream);
   }
  }
  const gold=0xffae18,dark=0x213749,glass=0x70d6ec;
  for(const [id,a] of islands.entries()){
   const X=a.x+7,Z=a.z+5,height=[3.8,8.5,5.1][i];
   const color=[0x117f86,0x41618e,0x9b5344][i];
   // Recessed workshop within the original solid footprint. The counter hides
   // the collision boundary and keeps all moving loads behind the safety line.
   const recipe=i===0?id:i+1;
   if((i===0&&id<2)||(i!==0&&id===0)){
    const f=i===1?-1:1,front=Z+5*f;
    const paint=[0xf46738,0xffaf23,0x3185eb,0x20b890][recipe],ink=0x142f51;
    const label=['GIESSEREI','PAPIERMÜHLE','MONTAGE','MOTORENWERK'][recipe];
    const b=(u:number,y:number,v:number,w:number,h:number,d:number,c:number,main=false)=>
     block(X+u,y,Z+f*v,w,h,d,c,main);
    solid(a,.45,.9,ink);
    solid({x:a.x,z:f>0?a.z:a.z+2.4,w:14,d:7.6},3.32,4.86,paint);
    b(0,2.73,2.61,12.8,3.76,.12,ink,true);
    b(0,3.18,2.74,11.96,2.6,.14,0x24516a);
    b(0,5.37,3.8,14,1.52,2.4,paint,true);
    b(0,6.27,0,14.42,.46,10.4,ink,true);
    b(0,6.56,0,14.58,.21,10.53,0xffdf6e);
    b(0,5.38,5.03,9.8,1.76,.25,ink,true);
    sign(label,X,5.38,front+f*.18,9.46,1.64,f>0?0:Math.PI);
    sign(label,X,4.25,Z-f*5.04,9.6,1.72,f>0?Math.PI:0);
    for(const side of [-1,1]){
     sign(label,X+side*7.05,4.17,Z-f*1.2,6.72,1.66,side*Math.PI/2);
     b(side*6.32,2.75,3.75,1.35,3.73,2.5,paint,true);
     b(side*6.32,2.01,4.88,1.38,1.7,.25,ink);
     for(let k=0;k<3;k++)b(side*6.32,1.35+k*.56,5.04,1.34,.25,.1,gold);
     b(side*5.84,5.49,5.05,.58,.64,.16,cream);
     b(side*4.42,2.39,3.51,2.19,2.86,1.68,paint,true);
     b(side*4.42,2.11,4.38,1.7,2.24,.13,ink);
     for(let k=0;k<4;k++)b(side*4.42,2.14+k*.24,4.49,1.34,.13,.1,recipe===0?0xff8632:glass);
     b(side*4.42,3.94,3.61,2.44,.29,1.87,ink);
     b(side*4.42,4.14,3.61,2,.13,1.76,white);
     b(side*5.39,7.4,-2.9,1.42,2,1.48,ink);
     const sx=X+side*5.4,h=recipe===0?5.72:2.65;
     tube(sx,7.4+h*.5,Z-f*2.9,.57,h,paint);
     for(let j=0;j<3;j++)tube(sx,7.4+h-j*.8,Z-f*2.9,.61,.38,j?cream:ink);
     b(side*2.9,4.51,3.75,2.4,.1,1,white);
    }
    b(0,1.06,4.4,12.5,.36,1.3,steel,true);
    for(let k=-12;k<=12;k++)b(k*.47,1.28,4.27,.4,.11,1.35,0x7eafbc);
    b(0,.48,5.02,13.86,.22,.1,paint);
    for(let k=-6;k<=6;k++)slope(X+k*.87,.49,front+f*.09,.34,.69,.09,cream,-.4);
    // Giant product silhouettes on the roof, matching the factory menu.
    b(0,6.99,1.2,6,.77,2,ink);
    if(recipe===0){
     for(const [x,y] of [[-1.5,8.15],[1.5,8.15],[0,9.78]]){
      b(x,y,1.2,2.88,1.52,1.8,0x65adff,true);b(x,y+.56,1.2,2.91,.29,1.84,white);
      b(x,y-.59,1.2,2.93,.26,1.84,0x2c5288);
     }
    }else{
     b(0,8.87,1.2,4.87,3.24,2.4,recipe===1?0xf18830:recipe===2?0xff5a39:0x27e2b0,true);
     b(0,10.35,1.2,5.21,.48,2.64,recipe===1?0xffc868:ink);
     for(const side of [-1,1])b(side*1.82,8.87,1.2,.37,3.35,2.53,recipe===1?cream:ink);
     if(recipe===1)b(0,9.83,1.2,1,1.56,2.73,cream);
     if(recipe===2){b(0,11.55,1.2,2.75,.42,.61,ink);for(const side of [-1,1])b(side*1.15,11,1.2,.42,1,.61,ink);}
     if(recipe===3)for(let j=0;j<4;j++)b(0,8.12+j*.48,1.2,2.41,.22,2.6,ink);
    }
    if(webgl){
     const group=new T.Group();group.name='Werkstück · '+label;
     root.add(group);
     const add=(x:number,y:number,w:number,h:number,c:number)=>{
      const mesh=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));
      mesh.scale.set(w,h,.88);mesh.position.set(x,y,0);group.add(mesh);
     };
     add(0,.46,1.12,.88,[0x77beff,0xffad46,0xf94d35,0x00dcab][recipe]);
     add(0,.79,1.18,.15,recipe===1?cream:ink);
     add(0,.28,.55,.19,white);
     // The product's lowest local point is .02, and the rollers end
     // at 1.335. Keep the product in contact with the moving line.
     group.position.set(X,1.315,Z+4.2*f);group.visible=false;
     workMotion[recipe]=(progress,stock)=>{
      group.visible=progress>0||stock>0;
      group.position.x=X+f*(progress>0?progress*6-3:2.9);
     };
    }
    continue;
   }
   // The storage block is a walled stockyard. Its footprint stays unchanged.
   if(id===3){
    solid(a,1.28,2.56,steel);
    for(const f of [-1,1]){
     block(X,2.64,Z+f*4.94,14,.25,.3,s.paint,true);
     block(X+f*6.94,2.64,Z,.3,.25,10,s.paint,true);
     for(let j=-6;j<=6;j+=2)block(X+j,1.35,Z+f*5.04,.23,2.7,.19,0x77909a);
     sign(workshops[i][id].toUpperCase(),X,1.43,Z+f*5.16,6,1.36,f===1?0:Math.PI);
     sign(workshops[i][id].toUpperCase(),X+f*7.04,1.43,Z,6,1.36,f*Math.PI/2);
    }
    if(i===0){
     // The old independent random heights left chunks hanging in the
     // air. Build a dense, uneven heap from supported stacks. Only the
     // exposed top pieces tilt, and their lowest corners meet the stack.
     const bins=Array.from({length:54},(_,j)=>({
      u:(j%9-4)*1.28+.1*Math.sin(j*4.7),v:(Math.floor(j/9)-2.5)*1.35+.1*Math.cos(j*5.1),n:1,
      rank:Math.hypot((j%9-4)*.22,(Math.floor(j/9)-2.5)*.3)+.11*Math.sin(j*63)
     })).sort((a,b)=>a.rank-b.rank);
     for(let k=0;k<bins.length;k++)bins[k].n=1+(k<36?2:0)+(k<20?1:0);
     let j=0;
     for(const {u,v,n} of bins)for(let layer=0;layer<n;layer++,j++){
      const angle=layer===n-1?.32*Math.sin(j*7.9):0;
      const h=(Math.abs(Math.sin(angle))*1.32+Math.abs(Math.cos(angle))*.78)/2;
      slope(X+u,2.56+layer*.78+h,Z+v,1.32,.78,1.43,[0xaa5938,0x579294,0xb28553,0x557183,0xa3baca][j%5],angle);
     }
    }else{
     for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++)for(let n=0;n<2+((j+3+k)%3);n++){
      // Rest each crate on the stockyard or the crate below, with no
      // visible air between the horizontal layers.
      const u=X+j*2.56,v=Z+k*2.92,h=2.56+.595+n*1.19;
      block(u,h,v,2.47,1.19,2.8,i===1?((j+k)%2?0xd9a356:0xbc8348):((n+j)%2?0x477484:0xa8c7d2),true);
      for(const f of [-1,1])block(u+f*.71,h,v,.11,1.23,2.84,dark);
     }
    }
    continue;
   }
   solid(a,height/2,height,color);
   block(X,.32,Z,14.16,.64,10.16,dark);
   block(X,height-.32,Z,14.35,.54,10.32,s.paint,true);
   block(X,height+.06,Z,14.5,.18,10.5,steel);
   for(const side of [-1,1]){
    const front=Z+side*5;
    // Recessed roll-up doors with windows and a painted loading lip.
    for(const offset of [-4.35,0,4.35]){
     const x=X+offset,h=i===0?2.87:4.12;
     block(x,h/2,front+side*.07,3.95,h,.16,dark);
     block(x,h/2,front+side*.16,3.51,h-.25,.06,i===0?0x206276:0x476481);
     for(let k=1;k<7;k++)block(x,k*h/7,front+side*.21,3.51,.055,.055,0x7591a4);
     for(const f of [-1,0,1])block(x+f*1.01,h*.68,front+side*.24,.88,.37,.055,glass);
     for(const f of [-1,1])block(x+f*1.84,.65,front+side*.18,.15,1.3,.19,gold);
     block(x,h+.14,front+side*.18,3.95,.2,.78,steel);
     block(x,h+.08,front+side*.59,1.26,.09,.065,white);
    }
    for(const end of [-1,1])block(X+end*6.86,height/2,front,height*.06,height,.23,steel);
    for(let n=-4;n<=4;n+=2)block(X+side*7,height/2,Z+n,.19,height,.17,steel);
    const labelY=i===1?5.8:height*.56;
    sign(s.code+(id+1)+' '+workshops[i][id].toUpperCase(),X+side*7.19,labelY,Z,5.3,1.75,side*Math.PI/2);
    block(X+side*7.09,labelY,Z,.16,1.84,5.44,steel);
    for(const f of [-1,1]){
     block(X+side*7.13,1.2,Z+f*3.85,.18,2.4,.3,gold);
     block(X+side*7.17,1.5,Z+f*3.85,.2,.45,.32,dark);
    }
    if(i===1){
     block(X,6.65,front+side*.09,13.46,1.72,.25,dark);
     for(let j=-5;j<=5;j++)block(X+j*1.19,6.7,front+side*.23,1.05,1.26,.06,j%3?glass:0x3c94bd);
     block(X,5.11,front+side*.59,14.42,.21,1.45,gold);
     for(const f of [-1,1]){
      block(X+side*7.12,6.53,Z+f*3.74,.18,1.51,1.36,glass);
      block(X+side*7.13,2.55,Z+f*3.35,.18,1.13,1.36,0x487eaf);
     }
    }
   }
   if(i===0){
    // Folded steel shipping containers and an overhead travelling hoist.
    const palette=[0xee662d,0x178999,0xf6b426,0x376cb0,0xba4b39];
    for(let k=0;k<3;k++){
     const x=X+(k-1)*4.26,c=palette[(id*2+k)%5];
     const count=(id+k)%3===0?2:1;
     for(let layer=0;layer<count;layer++){
      const y=5.28+layer*2.74;
      block(x,y,Z,4.14,2.64,9.6,c,true);
      for(const f of [-1,1]){
       for(const sign of [-1,1]){
        block(x+sign*.97,y,Z+f*4.82,1.82,2.35,.084,steel);
        block(x+sign*.97,y,Z+f*4.89,1.67,2.17,.09,c);
        block(x+sign*.7,y,Z+f*4.96,.07,2.21,.09,white);
       }
       for(let rib=-4;rib<=4;rib++)block(x+f*2.08,y,Z+rib,.085,2.38,.16,c);
       block(x+f*2.08,y-1.21,Z,.09,.18,9.6,steel);
      }
     }
    }
    if(id%2){
     for(const f of [-1,1]){
      block(X+f*6.66,7.45,Z,.48,7.16,.75,gold);
      block(X+f*6.66,9.43,Z,.54,.7,.79,steel);
     }
     block(X,11.2,Z,16.65,.86,.91,gold,true);
     block(X,11.72,Z,16.8,.16,.99,steel);
     block(X+3,10.47,Z,2.04,.75,1.58,steel);
     for(const f of [-1,1])block(X+3+f*.65,9.4,Z,.08,1.64,.08,dark);
     block(X+3,8.55,Z,2.25,.39,1.38,gold);
    }
   }else if(i===1){
    for(const f of [-1,1]){
     slope(X+f*3.57,9.53,Z,7.75,.39,11.25,0x2b4961,-f*.26);
     slope(X+f*3.57,9.69,Z+5.53,7.75,.24,.27,s.paint,-f*.26);
     slope(X+f*3.57,9.69,Z-5.53,7.75,.24,.27,s.paint,-f*.26);
    }
    // Close the actual triangular gable, not two stepped blocks. Their
    // rectangular outlines left openings to the sky beneath both eaves.
    if(webgl){
     const shape=new T.Shape();
     shape.moveTo(-6.95,8.48);shape.lineTo(0,10.32);
     shape.lineTo(6.95,8.48);shape.closePath();
     const gable=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:10.18,bevelEnabled:false}),new T.MeshLambertMaterial({color}));
     gable.name=s.code+(id+1)+' · Giebel';gable.position.set(X,0,Z-5.09);root.add(gable);
    }
    for(const f of [-1,1]){
     block(X,10.14,Z+f*3.3,2.21,1.6,1.8,0x91a9af);
     block(X,10.93,Z+f*3.3,2.39,.18,1.98,steel);
    }
   }else{
    for(const side of [-1,1]){
     const sx=X+side*3.63;
     tube(sx,8.42,Z+1.9,2.06,6.42,0x95abb6);
     for(const y of [5.64,9.72,11.69])tube(sx,y,Z+1.9,2.17,.35,y===9.72?s.paint:steel);
     tube(sx,12.1,Z+1.9,.74,.58,steel);
     block(X+side*5.96,6.69,Z-2.2,.59,3.2,.59,gold);
     block(X+side*3.16,8.3,Z-2.2,6.28,.61,.61,gold);
    }
    const h=13+(id%3)*3;
    tube(X,5+h/2,Z-2.23,1.26,h,steel);
    for(let j=0;j<4;j++)tube(X,h+4.32-j*1.4,Z-2.23,1.29,1.4,j%2?white:0xff5734);
    tube(X,h+5,Z-2.23,1.4,.35,dark);
    for(const side of [-1,1]){
     block(X+side*7.06,4.14,Z,.42,.3,10.1,gold);
     block(X+side*7.09,.89,Z,.42,.3,10.1,steel);
    }
   }
  }
  if(webgl){
   // Keep foliage beyond the outer walls, clear of all adjoining roads.
   for(const side of [-1,1]){
    for(let n=0;n<w/5-1;n++){
     const t=3+n*5.1,seed=Math.sin(n*43+i*7+side);
     if(seed<-.8)continue;
     const crown=(X:number,Z:number)=>{
      const h=5+seed*1.6;
      tube(X,2,Z,.34,4,0x784736);
      tube(X,h-.95,Z,2.15,2.3,0x238061);
      tube(X,h+.53,Z,1.76,1.9,n%2?0x55b648:0x79c84b);
      tube(X,h+1.7,Z,1.09,.93,0xb0dd57);
     };
     if(i===2||side===(i===0?-1:1))crown(x+t,midZ+side*(d/2+3.2+seed));
     if(side===(i===2?1:-1))crown(midX+side*(w/2+3.2+seed),z+t);
    }
   }
   // Two strings across the central avenue, attached only to the rooflines.
   const vertices:number[]=[],rgb:number[]=[],rope=new T.Color(dark);
   for(const side of [-1,1]){
    const center=midX+side*w*.2,reach=d*.2-4;
    for(const end of [-1,1]){
     // One shared pole length previously started at y=6 even on
     // low halls and the open stockyard. Extend through their footprints
     // to ground so the visible section always emerges from a structure.
     tube(center,6,midZ+end*reach,.11,12,steel);
     tube(center,12,midZ+end*reach,.26,.38,gold);
    }
    const point=(t:number,y=0)=>[center,9.5+2.4*t*t+y,midZ+reach*t];
    const count=2*Math.round(reach/1.65);
    for(let j=0;j<count;j++){
     const t=j*2/count-1,u=t+2/count;
     const a=point(t),b=point(u),tip=point((t+u)/2,-1.48);
     vertices.push(...a,...b,...tip,...a,...b,...point(u,.09),...a,...point(t,.09),...point(u,.09));
     const color=new T.Color([s.paint,0xffc434,0xff6550,white][j%4]);
     for(let k=0;k<9;k++)rgb.push(...(k<3?color:rope).toArray());
    }
   }
   const cloth=new T.BufferGeometry();
   cloth.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   cloth.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   root.add(new T.Mesh(cloth,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})));
  }
  // Service bridges between the two production halls, above the driving lane.
  if(i>0){
   const X=x+w*.50,Z=z+d*.30,span=w*.4-13;
   block(X,7,Z,span,1.06,1.6,steel,true);
   for(const side of [-1,1]){
    block(X,7.64,Z+side*.7,span,.16,.16,gold);
    block(X,6.57,Z+side*.83,span,.12,.1,s.paint);
    for(let j=-span/2+1;j<span/2;j+=2)slope(X+j,7.04,Z+side*.84,2.25,.13,.16,0x8495a0,.52);
    sign(i===1?'B   SORTIERUNG':'C   RAFFINATION',X,7.05,Z+side*.96,7.22,1.33,side>0?0:Math.PI);
    if(i===2){
     const u=X+side*(span/2-.22);
     // These are structural supports, not optional decoration:
     // retain them in the simplified renderer as well as the bridge.
     block(u,5.77,Z,.68,3,.74,steel,true);
     for(let k=-1;k<=1;k++)block(X,7.91,Z+k*.48,span,.34,.34,k===0?gold:0xacc2cd);
    }
   }
  }
  for(const pad of docks){
   const X=pad.x,Z=pad.z,line=lineFor(pad);
   const accent=[0x7fb7e9,0xe3ac56,0x55d5aa][line.channel];
   block(X,.027,Z,6,.025,5,s.paint,true);
   block(X,.047,Z,5.44,.02,4.44,steel,true);
   for(const side of [-1,1]){
    const col=X+side*3;
    block(col,2.65,Z,.32,5.3,.5,s.paint,true);
    block(col,.75,Z,.52,1.5,.72,dark);
    for(let j=0;j<3;j++)block(col,.3+j*.45,Z,.54,.22,.73,gold);
    block(X,5.03,Z+side*.37,6.2,1.31,.18,dark);
    sign(pad.label+'  '+line.name.toUpperCase(),X,5.03,Z+side*.49,5.46,1.3,side===1?0:Math.PI);
    block(X,4.05,Z+side*.34,5.53,.69,.24,dark);
    sign(line.material.toUpperCase()+'  ×'+String(line.rate).replace('.',','),X,4.05,Z+side*.47,5.45,.67,side===1?0:Math.PI);
    block(X+side*2.5,.57,Z,.46,1.14,.46,dark,true);
    block(X+side*2.5,1.15,Z,.52,.46,.52,side===1?gold:0x1ee187,true);
    for(const f of [-1,1]){
     const yaw=f===1?0:Math.PI;
     sign(side===1?'LIEFERUNG':'START / STOPP',X+side*2.5,1.61,Z+f*.29,1.18,.35,yaw);
     block(X+side*2.5,1.61,Z+f*.23,1.2,.38,.09,dark);
    }
    block(X+side*2.9,3.4,Z,.31,.25,4.52,dark);
    block(X+side*2.9,3.56,Z,.32,.09,4.52,accent);
    // Suspension links, service motors and fluted guards on the side rails.
    for(const f of [-1,1]){
     block(col,4.6,Z+f*2.12,.22,2.25,.22,steel);
     block(col,3.6,Z+f*2.12,.35,.44,.33,gold);
    }
    block(col,2.56,Z,.6,1.1,.68,steel);
    for(let n=-2;n<=2;n++)block(col,2.55+n*.16,Z,.62,.072,.71,accent);
    block(X+side*2.04,.066,Z,.12,.015,4.12,gold);
    if(line.channel===0){
     for(let j=-3;j<=3;j++)block(X+side*1.78,.068,Z+j*.48,.34,.018,.21,0x8596a8);
    }else if(line.channel===1){
     for(let j=-4;j<=4;j++)block(X+side*1.08,.067,Z+j*.46,1.92,.016,.32,0x536c7a);
     block(col,6.86,Z,.83,1.65,1.32,accent);
     block(col,7.61,Z,1.08,.2,1.51,dark);
    }else{
     for(let j=-6;j<=6;j++)block(X+side*1.03,.069,Z+j*.3,1.86,.018,.12,0x8c9dae);
     tube(col,7.1,Z,.46,2.27,dark);
     tube(col,8.21,Z,.56,.28,accent);
    }
    block(X,5.82,Z+side*2.36,7.16,.32,.2,s.paint);
    block(X+side*3.42,5.82,Z,.22,.34,4.92,s.paint);
    sign(pad.label,col+side*.2,4.91,Z,2.5,1.44,side*Math.PI/2);
    block(col+side*.12,4.91,Z,.14,1.5,2.58,dark);
    for(const k of [-1,1])block(X+side*1.92,5.66,Z+k*1.49,1.55,.09,.36,white);
   }
   block(X,5.98,Z,7.24,.2,4.98,steel,true);
   block(X,4.99,Z,6,1.2,.62,steel,true);
   // Large material silhouettes in the existing box and cylinder batches.
   if(webgl){
    const Y=i===2?10.1:7.83;
    tube(X,Y-1.49,Z,1.32,.46,dark);
    tube(X,Y-1.28,Z,1.39,.16,gold);
    if(line.channel===0){
     for(let n=0;n<4;n++)slope(X,Y,Z,3.14,.62,.74,0xffac13,n*Math.PI/4);
     for(const f of [-1,1]){
      for(let n=0;n<4;n++)slope(X,Y,Z+f*.39,2.39,.99,.14,0xffd453,n*Math.PI/4);
      slope(X,Y,Z+f*.48,.84,.84,.12,dark,Math.PI/4);
      block(X,Y,Z+f*.49,.84,.84,.12,dark);
     }
    }else if(line.channel===1){
     block(X,Y,Z,2.75,2.37,2.37,0xf88a28);
     block(X,Y+.99,Z,2.89,.42,2.52,0xffbf4a);
     block(X,Y+.83,Z,.51,.81,2.54,cream);
     for(const f of [-1,1])block(X-.63,Y-.62,Z+f*1.2,.87,.49,.05,white);
    }else if(i===2){
     tube(X,Y,Z,.92,2.48,0x18c5a4);
     tube(X,Y,Z,.96,1.04,white);
     tube(X,Y+1.42,Z,.68,.41,0x36dfaf);
     tube(X,Y+1.76,Z,.43,.46,0xff5427);
    }else{
     for(const f of [-1,1]){
      block(X+f*.91,Y,Z,.78,2.14,1,0xff4c31);
      block(X+f*.91,Y+1.03,Z,.8,.64,1.06,white);
     }
     block(X,Y-.91,Z,2.33,.77,1,0xf84327);
    }
   }
   // Powered scanning traverse and signal lamps are separate from the static batch.
   const lamp=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xe57146}));
   lamp.position.set(X-2.5,1.96,Z);lamp.scale.set(.39,.19,.39);root.add(lamp);
   const beam=new T.Mesh(cube,new T.MeshBasicMaterial({color:accent}));
   beam.position.set(X,3.42,Z-2.12);beam.scale.set(5.7,.16,.27);root.add(beam);
   const stripe=new T.Mesh(cube,beam.material);
   stripe.position.set(X,.075,Z);stripe.scale.set(4.32,.025,.135);stripe.visible=false;root.add(stripe);
   const slides=[-1,1].map(side=>{
    const x=X+side*2.76;
    block(x,3.62,Z,.15,.16,4.94,steel);
    const shoe=new T.Mesh(cube,new T.MeshLambertMaterial({color:0xffb32d}));
    shoe.scale.set(.36,.32,.54);shoe.position.set(x,3.47,Z);root.add(shoe);
    return shoe;
   });
   controls.set(pad,(active,progress)=>{
    lamp.material.color.set(progress>0?0xffb32d:active?0x65ff74:0xe57146);
    stripe.visible=progress>0;
    beam.position.z=stripe.position.z=Z-2.12+4.24*Math.sin(Math.PI*progress);
    for(const shoe of slides)shoe.position.z=beam.position.z;
   });
   for(let j=-4;j<=4;j++){
    block(X+j*.49,.068,Z-2.1,.27,.012,.13,accent);
    block(X+j*.49,.068,Z+2.1,.27,.012,.13,accent);
   }
   if(i>0){
    for(const f of [-1,1]){
     block(X+f*2.7,6.38,Z,1.36,.68,3.5,dark);
     for(let j=-3;j<=3;j++)block(X+f*2.7,6.74,Z+j*.44,1.12,.12,.21,s.paint);
    }
    if(i===2){
     tube(X,6.87,Z,1.48,1.77,steel);
     tube(X,7.7,Z,1.56,.27,accent);
     tube(X,8.27,Z,.82,1.1,0xbfcfce);
    }
   }
  }
  if(webgl){
   const batch=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),matrices.length);
   matrices.forEach((m,j)=>{batch.setMatrixAt(j,m);batch.setColorAt(j,new T.Color(colors[j]));});
   root.add(batch);
   if(rounds.length){
    const batch=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,12),new T.MeshLambertMaterial({flatShading:true}),rounds.length);
    rounds.forEach((m,j)=>{batch.setMatrixAt(j,m);batch.setColorAt(j,new T.Color(tints[j]));});
    root.add(batch);
   }
  }
 });
 return controls;
}
