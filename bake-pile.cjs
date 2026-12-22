// Compute the default settled pile offline. Tests recompute its contacts from the meshes.
const fs=require('node:fs');
const source=fs.readFileSync('src/game.ts','utf8');
const types=source.slice(source.indexOf('const types=['),source.indexOf(' {size:[.28,.36,.27]'));
const code=require('esbuild').buildSync({stdin:{contents:`
 import * as T from 'three';
 import {BulkPile,START_TOTAL} from './bulk-pile';
 ${types}];
 const pile=new BulkPile(new T.Scene(),types,true);
 pile.addMixed(START_TOTAL,false);
 export const baked=pile.pieces.map(p=>[p.col.index,p.kind,p.seed,p.y,p.support?.id??-1]);
`,loader:'ts',resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text;
const out={exports:{}};new Function('module',code)(out);
fs.writeFileSync('src/initial-contacts.json',JSON.stringify(out.exports.baked)+'\n');
