import * as T from 'three';
import {HALL,CHUTE,CHUTE_CEILING,clearRoofSpan} from './hall';
import {PAPER_BIN} from './intake';
import {hydraulicCylinder} from './round-motion';

function surface(w:number,h:number,paint:(c:CanvasRenderingContext2D)=>void){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 paint(canvas.getContext('2d')!);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=1;
 return new T.MeshBasicMaterial({map});
}
// Hall shell/art is static. Reuse world matrices in the software fallback
// rather than recomputing fixed ceiling/window/duct positions every frame.
function freezeHall(root:T.Object3D){
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});
}

// A continuous industrial slab, rather than a checkerboard of coloured
// tiles. Real expansion joints have little tonal contrast and the marks
// belong to a single painted plane, never pasted-on floor meshes.
type Mark={paint:string;points:number[]};
const baseConcrete='#b2b3ad';
const left=HALL.minX-.16,right=HALL.maxX+.16,north=HALL.minZ-.16,south=HALL.maxZ+.16;
const W=right-left,D=south-north;
export function hallFloorPlan(){
 const marks:Mark[]=[];
 const rect=(paint:string,x:number,z:number,w:number,d:number)=>marks.push({paint,points:[x,z,x+w,z,x+w,z+d,x,z+d]});
 rect(baseConcrete,left,north,W,D);
 for(const x of [-24,-10,4])rect('#969893',x-.012,north,.024,D);
 for(const z of [-16,0,16])rect('#969893',left,z-.012,W,.024);
 // Small worn repairs and scuffed patches remain within the concrete tone.
 for(let i=0;i<30;i++){
  const x=left+1+((i*13.197)% (W-3)),z=north+1+((i*9.583)% (D-3)),r=.22+(i%5)*.14;
  const points:number[]=[];for(let j=0;j<10;j++){const a=j*Math.PI/5,p=r*(.75+.23*Math.sin(i*13+j*5.7));points.push(x+p*Math.cos(a)*1.4,z+p*Math.sin(a));}
  marks.push({paint:i%4?'#aaaca6':'#a5a8a2',points});
 }
 // Larger softly toned patches from industrial foot traffic and equipment
 // behind the working area: irregular shapes, no fake floor tiles.
 for(let i=0;i<12;i++){
  const x=left+3+((i*9.721)%(W-6)),z=north+3+((i*13.372)%(D-6)),r=.62+(i%4)*.29;
  const points:number[]=[];for(let j=0;j<12;j++){const a=j*Math.PI/6,t=r*(.84+.17*Math.sin(i*7+j*3.3));points.push(x+t*Math.cos(a)*1.7,z+t*Math.sin(a));}
  marks.push({paint:i%3?'#a8aba5':'#a0a39c',points});
 }
 // Worn service areas around the working equipment and the delivery
 // entrance. Layered translucent irregular outlines are shared by the
 // WebGL concrete texture and Canvas paint plan: no extra floor meshes,
 // no fake tile colors, no dashed lines that look like driving guidance.
 const stains=[
  [1.85,-3.9,.82,.48],[-1.8,-6.95,.62,.51],[-4.9,-3.1,.86,.61],
  [-7.8,.8,1.05,.70],[-8.3,4.9,.77,.39],[-15.2,1.1,1.12,.63],
  [-18.8,8.7,.91,.68],[-25.8,16.2,.68,.53],[7.3,5.45,.91,.45],
  [5.65,8.15,1.0,.55]
 ] as const;
 for(const [i,[x,z,rx,rz]] of stains.entries())for(const [j,scale,paint] of [[0,1,'#46534d14'],[1,.68,'#39453c1a'],[2,.37,'#303d3420']] as const){
  const points:number[]=[];
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6,r=.82+.18*Math.sin(i*13+k*4.7+j*.21);
   points.push(x+rx*scale*r*Math.cos(a),z+rz*scale*r*Math.sin(a));
  }
  marks.push({paint,points});
 }
 // Scuffed spots near the vehicle gate: short rounded smears with no
 // lane-like continuous line or additional raised paint geometry.
 for(const [x,z,rx,rz] of [[6.9,5.8,.47,.22],[6.4,7.8,.62,.32],[4.9,5.15,.32,.43],[7.7,8.6,.82,.23],[3.2,8.3,.43,.31]]){
  const points:number[]=[];
  for(let k=0;k<9;k++){const a=k*Math.PI*2/9,r=.82+.17*Math.sin(x*7.3+z*2.6+k*5.2);points.push(x+rx*r*Math.cos(a),z+rz*r*Math.sin(a));}
  marks.push({paint:'#4a51491e',points});
 }
 // Only machine keep-clear corners; no long, disconnected yellow lanes.
 for(const [x,z,hw,hd,col] of [[0,-6.2,1.96,1.86,'#b09664'],[PAPER_BIN.x,PAPER_BIN.z,1.49,1.4,'#7294a0']] as const){
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const X=x+sx*hw,Z=z+sz*hd;
   rect(col,sx>0?X-.43:X,Z-.035,.43,.07);rect(col,X-.035,sz>0?Z-.40:Z,.07,.40);
  }
 }
 return marks;
}
export function concrete(){
 return surface(2048,2048,c=>{
  c.scale(2048/W,2048/D);c.translate(-left,-north);
  const plan=hallFloorPlan();
  c.fillStyle=baseConcrete;c.fillRect(left,north,W,D);
  // Seeded multiscale aggregate and mottled worn surface, generated from
  // scratch rather than copying the reference photograph.
  const noise=document.createElement('canvas');noise.width=noise.height=512;
  const context=noise.getContext('2d')!,pixels=context.createImageData?.(512,512);
  if(pixels?.data){
   const randomAt=(x:number,y:number,seed:number)=>{let h=Math.imul(x+seed,374761393)^Math.imul(y+seed*23,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
   const sample=(x:number,y:number,scale:number,seed:number)=>{
    const u=x/scale,v=y/scale,a=Math.floor(u),b=Math.floor(v),f=T.MathUtils.smoothstep(u-a,0,1),g=T.MathUtils.smoothstep(v-b,0,1);
    return T.MathUtils.lerp(T.MathUtils.lerp(randomAt(a,b,seed),randomAt(a+1,b,seed),f),T.MathUtils.lerp(randomAt(a,b+1,seed),randomAt(a+1,b+1,seed),f),g);
   };
   for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const coarse=sample(x,y,45,37),fine=sample(x,y,11,127),grain=randomAt(x,y,997);
    const exposed=Math.max(0,.52-(coarse*.67+fine*.33));
    const v=172+(coarse-.5)*29+(fine-.5)*22+(grain-.5)*12-exposed*86,i=(y*512+x)*4;
    pixels.data[i]=v;pixels.data[i+1]=v+1;pixels.data[i+2]=v-3;pixels.data[i+3]=255;
   }
   context.putImageData(pixels,0,0);c.drawImage(noise,left,north,W,D);
  }
  for(const m of plan.slice(1)){const p=m.points;c.fillStyle=m.paint;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();}
  let seed=731;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Low-frequency oil and wheel wear, subtle aggregate, no hard tile colors.
  for(let i=0;i<95;i++){
   const x=left+random()*W,z=north+random()*D,r=.14+random()*1.6;
   c.save();c.translate(x,z);c.scale(r*(.8+random()),r);
   const shade=c.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,i%4?'#34474b20':'#554c3a29');shade.addColorStop(1,'#34474b00');c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
  }
  for(let i=0;i<5500;i++){c.fillStyle=i%3?'#46504f0d':'#f1f2ea15';c.fillRect(left+random()*W,north+random()*D,.025+random()*.09,.025+random()*.04);}
  // Faint tire traces irregularly broken by prior traffic, never a lane.
  for(let i=0;i<32;i++){c.fillStyle='#4a504914';const x=2.2+Math.sin(i*.47)*.31,z=4-i*.21;c.fillRect(x,z,.17,.08);c.fillRect(x+.64,z,.16,.08);}
 });
}
export function hallFloor(scene:T.Scene,webgl:boolean){
 const floor=new T.Mesh(new T.PlaneGeometry(W,D),webgl?new T.MeshLambertMaterial({map:concrete().map,color:0xbfbfbf}):new T.MeshBasicMaterial({color:baseConcrete}));
 floor.name='Starthalle · Betonboden';floor.rotation.x=-Math.PI/2;floor.position.set((left+right)/2,.001,0);
 if(!webgl)floor.userData.groundPaint=hallFloorPlan().map(m=>({paint:m.paint,points:Array.from({length:m.points.length/2},(_,i)=>new T.Vector3(m.points[2*i]-(left+right)/2,-m.points[2*i+1],0))}));
 scene.add(floor);if(!webgl)freezeHall(floor);return floor;
}
type Box=(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>T.Mesh;
// Static wall and ventilation pieces remain instanced by shared geometry
// and paint in WebGL; the smaller Canvas fallback keeps individual bounds.
function batchHall(root:T.Group){
 root.updateWorldMatrix(true,true);const inverse=root.matrixWorld.clone().invert(),sets=new Map<T.BufferGeometry,Map<T.Material,T.Mesh[]>>();
 for(const o of [...root.children])if(o instanceof T.Mesh&&!Array.isArray(o.material)&&!o.material.transparent){
  if(!sets.has(o.geometry))sets.set(o.geometry,new Map());const materials=sets.get(o.geometry)!;
  if(!materials.has(o.material))materials.set(o.material,[]);materials.get(o.material)!.push(o);
 }
 for(const [geometry,materials] of sets)for(const [material,meshes] of materials)if(meshes.length>1){
  const batch=new T.InstancedMesh(geometry,material,meshes.length);batch.name=root.name+' · Instanzen';
  meshes.forEach((m,i)=>{batch.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld));root.remove(m);});batch.computeBoundingSphere();root.add(batch);
 }
}
// Visual wall spans leave actual apertures; the original full collision
// bodies are retained so neither people nor stock can escape the hall.
export function hallWindows(scene:T.Scene,box:Box,webgl:boolean,gateZ:number,gateMin:number,gateMax:number){
 const root=new T.Group();root.name='Starthalle · Fensterfassade';scene.add(root);
 const sill=3.35,header=5.72,frame=0x38525f,wall=0xb4c1c4;
 const glass=new T.MeshBasicMaterial({color:0x9fd8e6,transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide});
 function wallRun(axis:'x'|'z',constant:number,lo:number,hi:number,centers:number[],width:number){
  const panel=(u:number,y:number,w:number,h:number,depth:number,color:number,name:string)=>{
   const m=axis==='x'?box(root,u,y,constant,w,h,depth,color):box(root,constant,y,u,depth,h,w,color);m.name=name;m.userData.shell=true;return m;
  };
  panel((lo+hi)/2,sill/2,hi-lo,sill,.32,wall,'Hallenwand · Brüstung');
  panel((lo+hi)/2,(header+HALL.height)/2,hi-lo,HALL.height-header,.32,wall,'Hallenwand · Sturz');
  let at=lo;
  for(const u of centers){
   const start=u-width/2,end=u+width/2;if(start<lo||end>hi)continue;
   if(start>at)panel((at+start)/2,(sill+header)/2,start-at,header-sill,.32,wall,'Hallenwand · Zwischenfeld');
   for(const s of [-1,1]){panel(u+s*(width/2-.07),(sill+header)/2,.14,header-sill,.39,frame,'Fensterrahmen');panel(u,(s>0?header:sill)+s*-.07,width-.28,.14,.39,frame,'Fensterrahmen');}
   for(const v of [-1,0,1])panel(u+v*width/4,(sill+header)/2,.075,header-sill-.28,.37,frame,'Fensterpfosten');
   // No mural or opaque light box: a clear view ray continues into the
   // actual outdoor scene. Software renderer simply leaves the hole clear.
   if(webgl){const pane=new T.Mesh(new T.PlaneGeometry(width-.28,header-sill-.28),glass);pane.name='Hallenglas · durchsichtig';pane.position.set(axis==='x'?u:constant,(sill+header)/2,axis==='x'?constant:u);if(axis==='z')pane.rotation.y=Math.PI/2;root.add(pane);}
   at=end;
  }
  if(at<hi)panel((at+hi)/2,(sill+header)/2,hi-at,header-sill,.32,wall,'Hallenwand · Zwischenfeld');
 }
 for(const z of [HALL.minZ,HALL.maxZ])wallRun('x',z,left,right,[-29,-22,-15,-8,-1,6],4.85);
 wallRun('z',HALL.minX,HALL.minZ+.16,HALL.maxZ-.16,[-20,-12,-4,4,12,20],5.1);
 wallRun('z',HALL.maxX,HALL.minZ+.16,gateMin,[-20,-12,-4],5.1);
 wallRun('z',HALL.maxX,gateMax,HALL.maxZ-.16,[12.5,20],4.9);
 // Exterior terrain is actual geometry, not a panorama in a window.
 const outer=new T.Group();outer.name='Außenbereich · sichtbares Gelände';outer.userData.exterior=true;scene.add(outer);
 for(const [x,z,w,d] of [[-44,0,20.6,49.3],[-21.895,-33,64.81,16.7],[-21.895,33,64.81,16.7]]){
  const m=box(outer,x,-.22,z,w,.40,d,0x789185);m.userData.shell=true;
 }
 if(webgl)batchHall(root);else{freezeHall(root);freezeHall(outer);}return root;
}
export function hallVentilation(scene:T.Scene,box:Box,webgl:boolean){
 const root=new T.Group();root.name='Starthalle · Lüftungskanäle';scene.add(root);
 for(const z of [-14,-3,14]){
  for(let n=0;n<7;n++){
   const x=-29.72+n*5.68;
   const tube=hydraulicCylinder(root,x,5.94,z,.83,5.66,n%2?0xa7b5b8:0x99aaae);tube.rotation.z=Math.PI/2;tube.name='Lüftungsrohr';
   const band=hydraulicCylinder(root,x-2.83,5.94,z,.89,.10,0x5d747d);band.rotation.z=Math.PI/2;band.name='Rohrflansch';
   for(const off of [-1.42,0,1.42]){const seam=hydraulicCylinder(root,x+off,5.94,z,.842,.025,0x718894);seam.rotation.z=Math.PI/2;seam.name='Rohrfalz';}
   box(root,x-1.6,6.78,z,.095,.97,.11,0x506773).name='Rohrabhängung';
   box(root,x-1.6,6.40,z,.30,.085,.23,0x627d85);
  }
  for(const [x,length] of [[-32.94,.76],[8.69,3.0]]){
   const tube=hydraulicCylinder(root,x,5.94,z,.83,length,0xa7b5b8);tube.rotation.z=Math.PI/2;tube.name='Lüftungsrohr · Anschluss';
  }
  for(const n of [1,3,5]){
   const x=-29.72+n*5.68+.75;
   const stem=hydraulicCylinder(root,x,5.59,z,.39,.52,0x97a9af);stem.name='Luftabzweig';
   box(root,x,5.30,z,.58,.09,.58,0xa8b5b9).name='Luftauslass · Gehäuse';
   for(let j=-2;j<=2;j++)box(root,x+j*.092,5.244,z,.046,.018,.43,0x3b5159).name='Luftauslass · Gitter';
  }
  for(const x of [-33.32,10.19]){
   const flange=hydraulicCylinder(root,x,5.94,z,.99,.15,0x617983);flange.rotation.z=Math.PI/2;flange.name='Wandanschluss Lüftung';
  }
 }
 if(webgl)batchHall(root);else freezeHall(root);return root;
}

// One instanced batch for the structural steel, one for luminous panels.
export function hallCeilingRibs(scene:T.Scene,box:Box,webgl:boolean){
 const root=new T.Group();root.name='Starthalle · Profilblechdecke';scene.add(root);
 const rows:T.Matrix4[]=[];
 for(let z=HALL.minZ+.28;z<HALL.maxZ-.25;z+=webgl?.39:1.75)for(const [a,b] of clearRoofSpan(HALL.minX,HALL.maxX,z)){
  if(webgl)rows.push(new T.Matrix4().makeScale(b-a,.074,.095).setPosition((a+b)/2,HALL.height-.035,z));
  else box(root,(a+b)/2,HALL.height-.035,z,b-a,.074,.095,0x96a7b1).name='Deckenrippe';
 }
 if(rows.length){const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x96a7b1}),rows.length);mesh.name='Deckenrippen · Instanzen';rows.forEach((m,i)=>mesh.setMatrixAt(i,m));root.add(mesh);}
 if(!webgl)freezeHall(root);return root;
}
export function fitHall(scene:T.Scene,webgl=true){
 const structure=new T.Group();structure.name='Starthalle · Stahltragwerk und feste Wegweiser';scene.add(structure);
 const steel=0x344d5e,trim=0x78949f;
 const beams:T.Matrix4[]=[],colors:number[]=[];
 function beam(x:number,y:number,z:number,w:number,h:number,d:number,color:number,angle=0){
  const m=new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(w,h,d)).setPosition(x,y,z);
  beams.push(m);colors.push(color);
 }
 for(let z=-20;z<=20;z+=8){
  // The existing roof beam (Dachträger · Freispannung, y=7.0)
  // is this truss's upper chord. Do not place a duplicate inside it.
  // The lower chord terminates exactly at the visible wall faces.
  for(const [lo,hi] of clearRoofSpan(HALL.minX+.16,HALL.maxX-.16,z))beam((lo+hi)/2,6.18,z,hi-lo,.15,.19,steel);
  for(let i=0;i<22;i++){
   const x=-32.25+i*1.97;
   if(Math.abs(z-CHUTE.z)<CHUTE_CEILING.clearZ&&Math.abs(x-CHUTE.x)<CHUTE_CEILING.clearX+1.2)continue;
   beam(x,6.57,z,2.13,.105,.11,trim,(i%2?-1:1)*.37);
  }

 }
 for(const x of [-31,-23,-15,-8,0,8])beam(x,7.05,0,.24,.28,48.5,steel);

 // Signs hang clear of the largest hopper and the moving conveyor.
 for(const [x,z,label,accent] of [[0,-6.2,'METALL','#ffad24'],[PAPER_BIN.x,PAPER_BIN.z,'KARTON','#48caff']] as const){
  for(const dx of [-1.18,1.18]){
   const bottom=4.405,top=HALL.height-.06;
   beam(x+dx,(bottom+top)/2,z,.052,top-bottom,.052,steel);
   beam(x+dx,HALL.height-.03,z,.16,.06,.18,trim);
  }
  beam(x,3.91,z,3.25,.99,.16,steel);
  const signMaterial=surface(512,144,c=>{
   c.fillStyle=x?'#087de2':'#f25a21';c.fillRect(0,0,512,144);
   c.fillStyle=accent;c.fillRect(0,0,128,144);c.fillRect(0,133,512,11);
   c.fillStyle='#102b41';c.save();c.translate(64,70);
   if(x){
    c.fillRect(-39,-27,78,63);c.fillStyle=accent;c.fillRect(-9,-27,18,27);
   }else{
    for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.fillRect(-9,-46,18,21)}
    c.beginPath();c.arc(0,0,37,0,Math.PI*2);c.arc(0,0,15,0,Math.PI*2,true);c.fill();
   }
   c.restore();c.fillStyle='#fffcec';c.textAlign='center';c.font='900 72px sans-serif';c.lineWidth=9;c.strokeStyle='#183550';c.lineJoin='round';c.strokeText(label,320,93,345);c.fillText(label,320,93,345);
  });
  // Both sides are the same real supported sign, not floating DOM text.
  for(const side of [-1,1]){
   const panel=new T.Mesh(new T.PlaneGeometry(1,1),signMaterial);panel.scale.set(3.14,.88,1);
   panel.name='Fester Wegweiser · '+label;panel.position.set(x,3.91,z+side*.09);
   if(side<0)panel.rotation.y=Math.PI;
   if(!webgl)panel.userData.display=signMaterial.map!.image;
   structure.add(panel);
  }
 }
 const geometry=new T.BoxGeometry();
 if(webgl){
  const batch=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),beams.length);batch.name='Hallenstahl · Instanzen';
  beams.forEach((m,i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,new T.Color(colors[i]));});
  batch.computeBoundingSphere();structure.add(batch);
 }else{
  const mats=new Map<number,T.MeshLambertMaterial>();
  beams.forEach((m,i)=>{
   const c=colors[i];if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
   const part=new T.Mesh(geometry,mats.get(c)!);part.name='Hallenstahl · Träger';
   m.decompose(part.position,part.quaternion,part.scale);structure.add(part);
  });
  // All fixed ceiling members can reuse their actual world transforms.
  freezeHall(structure);
 }
 return structure;
}

// Ground contact only. No shadow maps or individual draw calls for loose items.
export function contactShadows(scene:T.Scene,limit:number){
 const material=surface(64,64,c=>{
  const g=c.createRadialGradient(32,32,4,32,32,32);
  g.addColorStop(0,'#101e33bc');g.addColorStop(.6,'#1323385c');g.addColorStop(1,'#14243800');
  c.fillStyle=g;c.fillRect(0,0,64,64);
 });
 material.transparent=true;material.depthWrite=false;
 const batch=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),material,limit);
 batch.count=0;batch.frustumCulled=false;scene.add(batch);
 const matrix=new T.Matrix4();
 return (items:readonly {mesh:T.Group,mode:string,gone:boolean,kind:number}[],types:readonly {size:number[]}[])=>{
  let n=0;
  for(const s of items){
   const {x,y,z}=s.mesh.position;
   if(s.gone||s.mode!=='loose'||x>HALL.maxX||y>1||n>=limit)continue;
   const [w,h,d]=types[s.kind].size;
   const r=Math.max(w,d)*1.85*Math.min(1,1-y+h*.5);
   batch.setMatrixAt(n++,matrix.makeScale(r,1,r*.86).setPosition(x+.035,.009,z-.035));
  }
  batch.count=n;batch.instanceMatrix.needsUpdate=true;
 };
}
