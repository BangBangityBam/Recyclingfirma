const assert=require('node:assert/strict');
const mod={exports:{}};
new Function('module',require('esbuild').buildSync({entryPoints:[require('node:path').join(__dirname,'../src/tool-inventory.ts')],bundle:true,platform:'node',write:false}).outputFiles[0].text)(mod);
const {ToolInventory}=mod.exports;

const owns={magnet:2,trap:1,tablet:0};
const empty=new ToolInventory({});
assert.deepEqual(empty.slots,[null,null,null,null,null]);
assert.equal(empty.select(3),null);
assert.equal(empty.selectedSlot,null);

const old=new ToolInventory(owns);
assert.deepEqual(old.slots,['magnet','trap',null,null,null]);
assert.equal(old.selectedTool,null,'old save never equips a tool implicitly');
assert.equal(old.select(2),'trap');
assert.equal(old.selectedSlot,2);
assert(old.swap(2,5));
assert.deepEqual(old.slots,['magnet',null,null,null,'trap']);
assert.equal(old.selectedSlot,5);
assert.equal(old.selectedTool,'trap');
assert(old.swap(5,1));
assert.deepEqual(old.slots,['trap',null,null,null,'magnet']);
assert.equal(old.selectedSlot,1);
assert.equal(old.selectedTool,'trap');
assert.equal(old.select(3),null,'empty slot clears equipment');
assert.equal(old.selectedSlot,null);
assert.equal(old.select(5),'magnet');
assert.equal(old.select(0),'magnet','invalid key does not change active tool');
assert(!old.swap(0,1));
assert(!old.swap(1,6));
assert(!old.swap(2,3));
assert(!old.swap(5,5));
const restored=new ToolInventory(owns,JSON.parse(JSON.stringify(old)));
assert.deepEqual(restored.slots,old.slots);
assert.equal(restored.selectedTool,'magnet');
restored.updateOwned({...owns,tablet:1});
assert.deepEqual(restored.slots,['trap','tablet',null,null,'magnet']);
assert.equal(restored.selectedTool,'magnet');
restored.updateOwned({trap:1,tablet:1});
assert.deepEqual(restored.slots,['trap','tablet',null,null,null]);
assert.equal(restored.selectedTool,null);

const invalid=new ToolInventory({magnet:3,trap:1,tablet:1},{
 slots:['magnet','magnet',{},'tablet','bad','trap'],selectedSlot:2,
});
assert.deepEqual(invalid.slots,['magnet','trap',null,'tablet',null]);
assert.equal(invalid.selectedSlot,null,'duplicate selected slot must not activate replacement');
const locked=new ToolInventory({magnet:1},{slots:[null,'tablet',null,null,null],selectedSlot:2});
assert.deepEqual(locked.slots,['magnet',null,null,null,null]);
assert.equal(locked.selectedTool,null);
const badSelected=new ToolInventory({magnet:1},{slots:[],selectedSlot:1});
assert.equal(badSelected.selectedTool,null);
const exotic=new ToolInventory({magnet:NaN,tablet:-1,trap:0},{slots:'bad',selectedSlot:'1'});
assert.deepEqual(exotic.slots,[null,null,null,null,null]);

const snapshots=new ToolInventory(owns);
const arr=snapshots.slots;arr[0]='tablet';
const serialized=snapshots.toJSON();serialized.slots[1]=null;
assert.deepEqual(snapshots.slots,['magnet','trap',null,null,null]);
console.log('PASS: five flexible slots, selection, swap, migration, unlocks, save reload and invalid-state normalization');
