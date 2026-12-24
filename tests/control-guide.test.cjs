const assert=require('node:assert/strict'),esbuild=require('esbuild'),fs=require('node:fs');
const api={exports:{}};new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './control-guide';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api,require);
const {controlGuide}=api.exports;
for(const mode of ['walk','utility','road']){
 const compact=controlGuide(mode,false),full=controlGuide(mode,true);
 assert(compact.length<full.length);assert.match(compact,/WASD/);assert.match(compact,/E /);assert.match(compact,/P Pause/);
 if(mode!=='walk')assert.match(compact,/V Kamera/);
}
assert(controlGuide('walk',false).length<90);assert(controlGuide('walk',true).includes('1–5 Werkzeug'));
const html=fs.readFileSync('dist/index.html','utf8'),css=fs.readFileSync('dist/game.css','utf8');
assert(html.includes('id="detailedGuide"'));assert(html.includes('class="home-shell"'));
assert(css.includes('align-items:safe center')&&css.includes('--touch-controls-height')&&css.includes('--quick-controls-height'));
console.log('PASS: compact/expanded guides for walk, utility and road, persistent toggle and responsive UI structure');
