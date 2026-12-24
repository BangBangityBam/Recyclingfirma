global.document={createElement:()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{},set:()=>true})})};
const assert=require('node:assert/strict'),esbuild=require('esbuild'),m={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './empire-campus';export * as T from 'three';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(m,require);const A=m.exports,T=A.T;
const box=(p,x,y,z,w,h,d,c)=>{const o=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:c}));o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o;};
const signatures=[];
for(const webgl of [false,true]){const root=new T.Group();A.buildEmpireCampus(root,box,(x,y,z,w,h,d,c)=>({mesh:box(root,x,y,z,w,h,d,c)}),()=>{},webgl);root.updateMatrixWorld(true);let count=0;
 for(const p of A.PARK_PLASTIC_MACHINES){const machine=root.getObjectByName(p.index?'Kunststoff · Formpresse':'Kunststoff · Granulierlinie'),hood=machine.getObjectByName(p.index?'Formpresse · Hydraulikhaube':'Granulierlinie · Lüftungs- und Wartungshaube');assert(hood&&hood.userData.fixedWorldDetail);const roof=machine.children.find(o=>o.isMesh&&Math.abs(o.position.y-3.02)<.001&&Math.abs(o.scale.x-2.4)<.001),lamp=machine.getObjectByName('Betriebslinse · Kunststoff '+p.index);assert(roof&&lamp);
 const bounds=new T.Box3().setFromObject(hood,true),rb=new T.Box3().setFromObject(roof,true),lb=new T.Box3().setFromObject(lamp,true);assert(Math.abs(bounds.min.y-rb.max.y)<.001);assert(bounds.max.y<=p.h+.001&&bounds.min.x>=rb.min.x-.001&&bounds.max.x<=rb.max.x+.001&&bounds.min.z>=rb.min.z-.001&&bounds.max.z<=rb.max.z+.001);
 const solids=[];hood.traverse(o=>{if(o.isInstancedMesh){for(let i=0;i<o.count;i++){const a=new T.Matrix4();o.getMatrixAt(i,a);solids.push(new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)).applyMatrix4(o.matrixWorld.clone().multiply(a)));}}else if(o.isMesh){if(o.userData.nominalBoxes){for(const a of o.userData.nominalBoxes)solids.push(new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)).applyMatrix4(o.matrixWorld.clone().multiply(a)));}else solids.push(new T.Box3().setFromObject(o,true));}});
 assert(solids.length>=18);for(const b of solids)assert(!b.intersectsBox(lb),`status lamp blocked by ${p.index}`);count+=solids.length;
 const before=hood.matrixWorld.clone();A.parkPlasticMotion(.4,.8,1,1);root.updateMatrixWorld(true);assert(hood.matrixWorld.equals(before));assert(lamp.material.color.getHex()===0x62d79b);A.parkPlasticMotion(-1,-1,0,0);assert(lamp.material.color.getHex()===0xa7a9a5);
 signatures.push([p.index,solids.length,bounds.getSize(new T.Vector3()).toArray()]);
 }
 console.log('PASS',webgl?'WebGL':'Canvas',count,'actual individually mounted hood components, exact roof contact, enclosed heights, lamp and saved cycle independent');
}
assert.notEqual(signatures[0][1],signatures[1][1]);assert.equal(signatures[0][1],signatures[2][1]);assert.equal(signatures[1][1],signatures[3][1]);
