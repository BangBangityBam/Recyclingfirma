// Run from project root after npm ci, using Node 20 or newer.
import {buildSync} from 'esbuild';
import {writeFileSync} from 'node:fs';
import * as T from 'three';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';

const source=buildSync({
 stdin:{contents:`
  export {factoryModel} from './factory-art';
  export {pileShape} from './pile-art';
  export {default as kit} from './factory-meshes.json';
 `,resolveDir:process.cwd()+'/src'},
 format:'esm',bundle:true,write:false
}).outputFiles[0].text;
const {factoryModel,pileShape,kit}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
// Node has Blob but no DOM FileReader. The binary exporter needs only this method.
globalThis.FileReader=class {
 async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend();}
};
const scene=new T.Scene();
Object.keys(kit).forEach((name,i)=>factoryModel(scene,name,(i%8)*1.5,0,Math.floor(i/8)*1.5,1,1,1));
for(let i=0;i<6;i++){
 const obj=new T.Mesh(pileShape(i),new T.MeshStandardMaterial({vertexColors:true}));
 obj.name='Fernmodell '+i;obj.position.set(1.5*i,.5,-1.5);scene.add(obj);
}
const result=await new GLTFExporter().parseAsync(scene,{binary:true});
writeFileSync(process.argv[2]||'Starthalle.glb',new Uint8Array(result));
