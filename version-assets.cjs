const fs=require('node:fs');
const {createHash}=require('node:crypto');
const read=file=>fs.readFileSync('dist/'+file);
function stamp(file,assets){
 let content=read(file).toString();
 for(const asset of assets){
  const key=createHash('sha256').update(read(asset)).digest('hex').slice(0,16);
  const path=new RegExp('[.]/'+asset.replace('.','[.]')+'(?:[?]v=[a-f0-9]+)?','g');
  if(!path.test(content)) throw Error('Missing '+asset+' in '+file);
  content=content.replace(path,'./'+asset+'?v='+key);
 }
 fs.writeFileSync('dist/'+file,content);
}
stamp('boot.js',['game.js']);
stamp('index.html',['game.js','boot.js','game.css']);
