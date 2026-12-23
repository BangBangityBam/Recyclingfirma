const assert=require('node:assert/strict'), esbuild=require('esbuild');
const api={exports:{}};
new Function('module','require',esbuild.buildSync({stdin:{contents:"export * from './park-warehouse'; export {Works} from './works';",resolveDir:process.cwd()+'/src'},bundle:true,platform:'node',write:false}).outputFiles[0].text)(api,require);
const {ParkWarehouse,Works,MATERIALS,warehouseCapacity,PARK_TRANSFER_ID,sortingSeconds}=api.exports;
const ledger=new ParkWarehouse(),works=new Works();
const r=(id,material,amount)=>({id:'customer-'+id,material,amount});
for(let i=1;i<=6;i++)assert(ledger.receive(r(i,'mixed',24),'manual'));
assert(!ledger.receive(r(1,'mixed',24),'driver'));
assert.equal(ledger.balance('mixed').inbound,144);
assert.equal(ledger.store('mixed',999),warehouseCapacity);
assert.equal(ledger.balance('mixed').inbound,24);
assert.equal(ledger.store('mixed',1),0);
for(let i=0;i<120;i++)assert.equal(ledger.release('mixed',1,works),1);
assert.deepEqual(works.stock.slice(0,3),[80,40,0]);
assert.equal(ledger.release('mixed',1,works),0);
assert.equal(ledger.store('mixed',24),24);assert.equal(ledger.release('mixed',24,works),24);
assert.deepEqual(works.stock.slice(0,3),[96,48,0]);
for(const [i,mat] of MATERIALS.entries())if(mat!=='mixed')assert(ledger.receive(r(i+7,mat,1),'driver'));
assert.equal(ledger.store('wreck',1),1);assert.equal(ledger.release('wreck',1,works),0);
assert.equal(ledger.store('bulk',1),1);assert.equal(ledger.release('bulk',1,works),0);assert.equal(ledger.unstore('bulk',1),1);assert.equal(ledger.balance('bulk').inbound,1);
assert.equal(ledger.store('metal',1),1);assert.equal(ledger.release('metal',1,works),1);
assert(ledger.store('cardboard',1));assert(ledger.release('cardboard',1,works));
assert(ledger.store('plastic',1));assert(ledger.release('plastic',1,works));
assert.deepEqual(works.stock.slice(0,3),[97,49,1]);
const snapshot=ledger.snapshot(),reload=new ParkWarehouse(snapshot);assert.deepEqual(reload.snapshot(),snapshot);
assert(!reload.receive(r(7,'metal',1),'manual'));
for(const m of MATERIALS){const b=reload.balance(m);assert.equal(b.total,b.inbound+b.stored+b.released);}
const invalid=JSON.parse(JSON.stringify(snapshot));invalid.total[0]++;
assert.equal(new ParkWarehouse(invalid).balance('metal').total,0);
console.log('PASS: finite warehouse capacity, integer conservation, duplicate receipt prevention, split-invariant mixed sorting, locked bulky/wreck processing, save validation and no inventory duplication');

// v1 migration and in-flight custody; exact totals across each stage.
const old={...snapshot,v:1};delete old.sorting;delete old.shipment;delete old.cycle;
assert.deepEqual(new ParkWarehouse(old).snapshot(),snapshot);
const flow=new ParkWarehouse(),work=new Works();
assert(flow.receive(r(91,'mixed',24),'driver'));assert.equal(flow.store('mixed',24),24);
const c=flow.reserveTransfer('mixed','van');assert.equal(c.jobId,PARK_TRANSFER_ID);
assert.equal(flow.balance('mixed').stored,18);assert.equal(flow.balance('mixed').transit,6);
assert.equal(flow.used,24);assert.equal(flow.transferAmount('mixed','van'),0);
let copy=new ParkWarehouse(flow.snapshot());assert.equal(copy.balance('mixed').stored,24);assert.equal(copy.shipment,null);
assert(flow.cancelLoading());assert.equal(flow.balance('mixed').stored,24);
assert(flow.reserveTransfer('mixed','truck'));const cargo={jobId:PARK_TRANSFER_ID,kind:'boxes',vehicle:'truck'};
assert(!flow.completeLoading(c));assert(flow.completeLoading(cargo));assert(!flow.completeLoading(cargo));
assert.deepEqual(flow.transferCargo,cargo);copy=new ParkWarehouse(flow.snapshot());assert.deepEqual(copy.transferCargo,cargo);
assert(copy.completeUnloading(cargo));assert(!copy.completeUnloading(cargo));
assert.equal(copy.balance('mixed').sorting,12);assert(copy.startSorting('mixed'));assert(!copy.startSorting('mixed'));
assert.equal(copy.tickSorting(sortingSeconds(12)-.1,work),0);
copy=new ParkWarehouse(copy.snapshot());assert(copy.cycle.remaining>0);
assert.equal(copy.tickSorting(.11,work),12);assert.deepEqual(work.stock.slice(0,3),[8,4,0]);
assert.equal(copy.tickSorting(30,work),0);
for(const m of MATERIALS){const b=copy.balance(m);assert.equal(b.total,b.inbound+b.stored+b.transit+b.sorting+b.released);}
assert(copy.reserveTransfer('mixed','truck'));assert(copy.completeLoading(cargo));assert(copy.recoverShipment());assert.equal(copy.balance('mixed').inbound,12);assert(!copy.recoverShipment());
console.log('PASS: legacy v1 migration; loading rollback; single transfer custody; sorting timing and retry/reload conservation; corrupt vehicle recovery');
const received=new ParkWarehouse();
for(let i=1;i<=6;i++)assert(received.receive(r(120+i,'metal',24),'manual'));
assert.equal(received.store('metal',114),114);
assert.equal(received.transferAmount('metal','truck','receipt-storage'),6);
const inboundCargo=received.reserveTransfer('metal','truck','receipt-storage');
assert.equal(received.used,120);assert.equal(received.store('metal',20),0);
assert.equal(new ParkWarehouse(received.snapshot()).balance('metal').inbound,30);
assert(received.completeLoading(inboundCargo));
const loadedReceipt=new ParkWarehouse(received.snapshot());assert.equal(loadedReceipt.shipment.route,'receipt-storage');
assert.equal(loadedReceipt.used,120);assert(loadedReceipt.completeUnloading(inboundCargo));
assert.equal(loadedReceipt.balance('metal').stored,120);assert.equal(loadedReceipt.balance('metal').inbound,24);assert.equal(loadedReceipt.balance('metal').sorting,0);
assert(!loadedReceipt.completeUnloading(inboundCargo));assert.equal(loadedReceipt.balance('metal').total,144);
console.log('PASS receipt-storage reservation capacity, stable loading rollback and exactly-one delivery');
const dem=new ParkWarehouse(),rawWorks=new Works();
for(let i=1;i<=4;i++)assert(dem.receive(r(200+i,'wreck',1),'manual'));
assert.equal(dem.transferAmount('wreck','van','receipt-dismantle'),0);
const tow=dem.reserveTransfer('wreck','tow','receipt-dismantle');assert.equal(tow.kind,'wreck');
assert.equal(new ParkWarehouse(dem.snapshot()).balance('wreck').inbound,4);
assert(dem.completeLoading(tow));assert.equal(dem.dismantleFree,2);
let demReload=new ParkWarehouse(dem.snapshot());assert.deepEqual(demReload.transferCargo,tow);
assert(demReload.completeUnloading(tow));assert.equal(demReload.dismantling,1);assert(!demReload.completeUnloading(tow));
assert(demReload.stageDeliveredWreck());assert(demReload.stageDeliveredWreck());assert(!demReload.stageDeliveredWreck());
assert(demReload.startDismantle());assert(!demReload.startDismantle());assert(!demReload.tickDismantle(9,rawWorks));
demReload=new ParkWarehouse(demReload.snapshot());assert.equal(demReload.dismantleLeft,1);
assert(demReload.tickDismantle(1,rawWorks));assert.deepEqual(rawWorks.stock.slice(0,3),[12,0,4]);
assert.equal(demReload.balance('wreck').released,1);assert.equal(demReload.balance('wreck').dismantling,2);
assert(demReload.store('wreck',1));const car=demReload.reserveTransfer('wreck','flatbed','storage-dismantle');assert.equal(car.kind,'car');
assert(demReload.completeLoading(car));assert(demReload.completeUnloading(car));assert.equal(demReload.dismantling,3);assert.equal(demReload.dismantleFree,0);
assert.equal(demReload.balance('wreck').total,4);
const v2=received.snapshot();delete v2.dismantling;delete v2.dismantleLeft;assert.equal(new ParkWarehouse(v2).balance('metal').total,144);
console.log('PASS wreck transfer specialised vehicle/ramp, direct receipt, bounded demontage queue, pause/reload and real recoveries without extra reward');

// Specialised bulky-cargo custody and wood processing: conservation and
// interrupted truck loading both survive the older v2 warehouse schema.
let wood=new ParkWarehouse(),woodWorks=new Works();
assert(wood.receive(r(200,'bulk',8),'manual'));
assert.equal(wood.transferAmount('bulk','van','receipt-wood'),0);
let bulk=wood.reserveTransfer('bulk','truck','receipt-wood');assert.equal(bulk.kind,'bulk');assert.equal(wood.woodFree,4);
let cancelled=new ParkWarehouse(wood.snapshot());assert.equal(cancelled.balance('bulk').inbound,8);assert.equal(cancelled.woodFree,12);
assert(wood.completeLoading(bulk));wood=new ParkWarehouse(wood.snapshot());
assert.equal(wood.balance('bulk').transit,8);assert(wood.completeUnloading(bulk));assert(!wood.completeUnloading(bulk));
assert.equal(wood.woodQueue,8);
assert(wood.receive(r(201,'bulk',8),'driver'));assert(!wood.stageDeliveredBulk(8));assert.equal(wood.balance('bulk').inbound,8);
assert.equal(wood.store('bulk',8),8);bulk=wood.reserveTransfer('bulk','truck','storage-wood');assert.equal(wood.shipment.amount,4);
assert(wood.completeLoading(bulk));assert(wood.completeUnloading(bulk));assert.equal(wood.woodQueue,12);
const metalBefore=woodWorks.stock[0];
assert(wood.startWoodDismantle());assert(!wood.startWoodDismantle());assert(!wood.tickWood(3,woodWorks));
wood=new ParkWarehouse(wood.snapshot());assert.equal(wood.woodLeft,5);assert(wood.tickWood(5,woodWorks));
assert.equal(wood.balance('bulk').released,1);assert.equal(wood.woodRaw,2);assert.equal(woodWorks.stock[0],metalBefore+1);
assert(wood.startWoodBoard());assert(!wood.startWoodBoard());assert(!wood.tickWood(2,woodWorks));
wood=new ParkWarehouse(wood.snapshot());assert.equal(wood.boardLeft,4);assert(wood.tickWood(4,woodWorks));assert.equal(wood.woodBoards,1);
assert.equal(wood.sellWoodBoard(),24);assert.equal(wood.sellWoodBoard(),0);wood=new ParkWarehouse(wood.snapshot());assert.equal(wood.woodSold,1);
assert.equal(wood.balance('bulk').total,16);assert.equal(wood.balance('bulk').released+wood.balance('bulk').woodQueue+wood.balance('bulk').stored,16);
const oldWood=received.snapshot();for(const k of ['woodQueue','woodLeft','woodRaw','boardLeft','woodBoards','woodSold'])delete oldWood[k];assert.equal(new ParkWarehouse(oldWood).balance('metal').total,144);
console.log('PASS wood truck custody, bounded bulk and raw stock, reload mid-demontage and board press, sale once, exact material balance and old v2 migration');

// Six-column v102.9 migration, reserved internal glass custody, bounded
// output, interrupted loads, mid-cycle reload and duplicate sale protection.
const pre=new ParkWarehouse();assert(pre.receive(r(310,'metal',4),'driver'));assert(pre.store('metal',4));
const old6=pre.snapshot();for(const k of ['inbound','stored','released','total','sorting'])old6[k]=old6[k].slice(0,6);delete old6.plants;
let glass=new ParkWarehouse(old6);assert.equal(glass.balance('metal').stored,4);assert.equal(glass.balance('glass').total,0);
assert(glass.receive(r(311,'glass',12),'manual'));assert.equal(glass.transferAmount('glass','truck','storage-sort'),0);
assert(glass.stagePlant('glass',12));assert(glass.receive(r(312,'glass',12),'driver'));assert(glass.store('glass',12));
const glassCargo=glass.reserveTransfer('glass','truck','storage-glass');assert.equal(glass.shipment.amount,6);assert.equal(glass.plantFree('glass'),0);
assert.equal(new ParkWarehouse(glass.snapshot()).balance('glass').stored,12);
assert(glass.completeLoading(glassCargo));glass=new ParkWarehouse(glass.snapshot());assert(glass.completeUnloading(glassCargo));assert(!glass.completeUnloading(glassCargo));
assert.equal(glass.plant('glass').queue,18);assert(glass.startPlantFirst('glass'));assert(!glass.tickPlants(6));glass=new ParkWarehouse(glass.snapshot());assert.equal(glass.plant('glass').firstLeft,1);assert(glass.tickPlants(1));
assert.equal(glass.plant('glass').raw,2);assert(glass.startPlantSecond('glass'));assert(!glass.tickPlants(8));glass=new ParkWarehouse(glass.snapshot());assert(glass.tickPlants(1));assert.equal(glass.sellPlant('glass'),22);assert.equal(glass.sellPlant('glass'),0);
assert.deepEqual(new ParkWarehouse(glass.snapshot()).snapshot(),glass.snapshot());
const b=glass.balance('glass');assert.equal(b.total,b.inbound+b.stored+b.transit+b.released+glass.plant('glass').queue);
const bad=glass.snapshot();bad.plants.glass.sold++;assert.equal(new ParkWarehouse(bad).balance('glass').total,0);
console.log('PASS glass old six-column migration, capacity, mass ledger, interrupted loads, timed stages and single sale');

// Preserve a real glass sale and stock in a seven-column v102.10 snapshot.
const old7=glass.snapshot();for(const k of ['inbound','stored','released','total','sorting'])old7[k]=old7[k].slice(0,7);delete old7.plants.electronics;
let electronics=new ParkWarehouse(old7);assert.equal(electronics.plant('glass').sold,1);assert.equal(electronics.plant('glass').queue,17);
assert(electronics.receive(r(400,'electronics',24),'driver'));assert(electronics.stagePlant('electronics',16));
assert.equal(electronics.stagePlant('electronics',8),false);
for(let i=0;i<24;i++){
 if(i===16)assert(electronics.stagePlant('electronics',8));
 assert(electronics.startPlantFirst('electronics'));assert(!electronics.tickPlants(7.5));
 electronics=new ParkWarehouse(electronics.snapshot());assert(electronics.tickPlants(.5));
 assert(electronics.startPlantSecond('electronics'));assert(electronics.tickPlants(10));assert.equal(electronics.sellPlant('electronics'),36);
}
assert.equal(electronics.residueHeld('electronics'),24);
assert(electronics.receive(r(401,'electronics',1),'manual'));assert(electronics.stagePlant('electronics',1));assert(!electronics.startPlantFirst('electronics'));
assert(electronics.startResiduePickup('electronics'));assert(!electronics.startResiduePickup('electronics'));assert(!electronics.tickPlants(5));
electronics=new ParkWarehouse(electronics.snapshot());assert.equal(electronics.plant('electronics').residueJob.left,1);
assert(electronics.tickPlants(1));assert.equal(electronics.residueHeld('electronics'),0);assert.equal(electronics.plant('electronics').residueSent,24);
assert(!electronics.startResiduePickup('electronics'));assert(electronics.startPlantFirst('electronics'));assert(electronics.tickPlants(8));
assert.equal(electronics.residueHeld('electronics'),1);assert.equal(electronics.balance('electronics').released,25);
const broken=electronics.snapshot();broken.plants.electronics.residueSent=26;assert.equal(new ParkWarehouse(broken).balance('electronics').total,0);
console.log('PASS electronics 7-column migration, full sealed residue prevents new cycle, time-bound separate collection, no duplicated mass or glass regression');
// New input processed while a separate sealed batch is being collected
// must not be swallowed by that older pickup.
assert(electronics.startResiduePickup('electronics'));
assert(electronics.receive(r(402,'electronics',1),'manual'));assert(electronics.stagePlant('electronics',1));assert(electronics.startPlantFirst('electronics'));
assert(electronics.tickPlants(6));assert.equal(electronics.residueHeld('electronics'),0);
assert(electronics.tickPlants(2));assert.equal(electronics.residueHeld('electronics'),1);assert.equal(electronics.plant('electronics').residueSent,25);
assert(electronics.startPlantFirst('glass'));assert(electronics.receive(r(403,'electronics',1),'manual'));assert(electronics.stagePlant('electronics',1));assert(electronics.startPlantFirst('electronics'));
assert(electronics.tickPlants(7));assert.equal(electronics.plant('glass').firstLeft,0);assert.equal(electronics.plant('electronics').firstLeft,1);
electronics=new ParkWarehouse(electronics.snapshot());assert(electronics.tickPlants(1));assert.equal(electronics.plant('electronics').firstLeft,0);
console.log('PASS independent parallel glass and electronics cycles through reload');
const old8=electronics.snapshot();for(const k of ['inbound','stored','released','total','sorting'])old8[k]=old8[k].slice(0,8);delete old8.plants.rubble;
let rubble=new ParkWarehouse(old8);assert.deepEqual(rubble.plant('glass'),electronics.plant('glass'));assert.deepEqual(rubble.plant('electronics'),electronics.plant('electronics'));
assert(rubble.receive(r(500,'rubble',12),'driver'));assert.equal(rubble.transferAmount('rubble','van','receipt-rubble'),0);
const rockCargo=rubble.reserveTransfer('rubble','truck','receipt-rubble');assert.equal(rockCargo.kind,'rubble');assert.equal(rubble.shipment.amount,6);
assert.equal(new ParkWarehouse(rubble.snapshot()).balance('rubble').inbound,12);
assert(!rubble.completeLoading({...rockCargo,kind:'boxes'}));assert(rubble.completeLoading(rockCargo));rubble=new ParkWarehouse(rubble.snapshot());assert(rubble.completeUnloading(rockCargo));assert(!rubble.completeUnloading(rockCargo));
assert(rubble.stagePlant('rubble',6));assert.equal(rubble.plantFree('rubble'),0);
assert(rubble.startPlantFirst('rubble'));assert(!rubble.tickPlants(10));rubble=new ParkWarehouse(rubble.snapshot());assert(rubble.tickPlants(1));
assert.equal(rubble.plant('rubble').raw,3);assert(rubble.startPlantSecond('rubble'));assert(rubble.tickPlants(7));assert.equal(rubble.sellPlant('rubble'),42);assert.equal(rubble.sellPlant('rubble'),0);
assert.equal(rubble.residueHeld('rubble'),1);assert(rubble.startResiduePickup('rubble'));assert(rubble.tickPlants(6));assert.equal(rubble.plant('rubble').residueSent,1);
assert.equal(rubble.balance('rubble').total,rubble.plant('rubble').queue+rubble.balance('rubble').released);
assert.deepEqual(new ParkWarehouse(rubble.snapshot()).snapshot(),rubble.snapshot());
console.log('PASS specialized truck-only rubble custody, 8-column migration, actual processing mass/stock and separate residue');
const old9=rubble.snapshot();for(const k of ['inbound','stored','released','total','sorting'])old9[k]=old9[k].slice(0,9);delete old9.plants.tires;
let tires=new ParkWarehouse(old9);assert.deepEqual(tires.plant('rubble'),rubble.plant('rubble'));assert.deepEqual(tires.plant('electronics'),rubble.plant('electronics'));
assert(tires.receive(r(600,'tires',16),'driver'));const tireCargo=tires.reserveTransfer('tires','van','receipt-tires');assert.equal(tireCargo.kind,'tires');assert.equal(tires.shipment.amount,6);assert(tires.completeLoading(tireCargo));assert(tires.completeUnloading(tireCargo));assert(tires.stagePlant('tires',10));
for(let i=0;i<16;i++){assert(tires.startPlantFirst('tires'));assert(tires.tickPlants(9));assert(tires.startPlantSecond('tires'));assert(tires.tickPlants(8));assert.equal(tires.sellPlant('tires'),38);}
assert.equal(tires.metalHeld('tires'),16);assert.equal(tires.residueHeld('tires'),16);
assert(tires.receive(r(601,'tires',1),'manual'));assert(tires.stagePlant('tires',1));assert(!tires.startPlantFirst('tires'));
tires=new ParkWarehouse(tires.snapshot());const tireWorks=new Works();tireWorks.stock[0]=999999998;
assert.equal(tires.sendPlantMetal('tires',tireWorks),1);assert.equal(tires.metalHeld('tires'),15);assert.equal(tires.sendPlantMetal('tires',tireWorks),0);
tireWorks.stock[0]=0;assert.equal(tires.sendPlantMetal('tires',tireWorks),15);assert.equal(tires.sendPlantMetal('tires',tireWorks),0);
assert.equal(tireWorks.stock[0],15);assert(tires.startPlantFirst('tires'));assert(tires.tickPlants(9));assert.equal(tires.metalHeld('tires'),1);assert.equal(tires.plant('tires').raw,2);assert.equal(tires.residueHeld('tires'),17);
assert.deepEqual(new ParkWarehouse(tires.snapshot()).snapshot(),tires.snapshot());
const invalidTire=tires.snapshot();invalidTire.plants.tires.metalSent=100;assert.equal(new ParkWarehouse(invalidTire).balance('tires').total,0);
console.log('PASS tire split to rubber/steel/residue, capped steel stock, partial and single recovery, old nine-column migration');
let hazard=new ParkWarehouse();
assert(hazard.receive(r(700,'electronics',8),'driver'));assert(hazard.stagePlant('electronics',8));
for(let i=0;i<8;i++){assert(hazard.startPlantFirst('electronics'));assert(hazard.tickPlants(8));}
assert.equal(hazard.residueHeld('electronics'),8);assert.equal(hazard.transferAmount('hazardous','van','electronics-hazardous'),0);
const sealed=hazard.reserveTransfer('hazardous','truck','electronics-hazardous');assert.equal(sealed.kind,'sealed');
assert.equal(hazard.residueHeld('electronics'),8);assert.equal(hazard.balance('hazardous').total,0);assert.equal(hazard.balance('hazardous').transit,0);assert(!hazard.startResiduePickup('electronics'));
let rewind=new ParkWarehouse(hazard.snapshot());assert.equal(rewind.residueHeld('electronics'),8);assert.equal(rewind.balance('hazardous').total,0);assert.equal(rewind.shipment,null);
assert(hazard.cancelLoading());assert.equal(hazard.residueHeld('electronics'),8);assert(hazard.reserveTransfer('hazardous','truck','electronics-hazardous'));
assert(hazard.completeLoading(sealed));assert(!hazard.completeLoading(sealed));assert.equal(hazard.residueHeld('electronics'),0);assert.equal(hazard.plant('electronics').residueInternalOut,8);assert.equal(hazard.balance('hazardous').total,8);assert.equal(hazard.balance('hazardous').transit,8);
hazard=new ParkWarehouse(hazard.snapshot());assert.deepEqual(hazard.transferCargo,sealed);assert(hazard.completeUnloading(sealed));assert(!hazard.completeUnloading(sealed));assert.equal(hazard.plant('hazardous').queue,8);
assert(hazard.startPlantFirst('hazardous'));assert(hazard.tickPlants(6));assert(hazard.startPlantSecond('hazardous'));assert(hazard.tickPlants(8));assert.equal(hazard.sellPlant('hazardous'),0);assert(hazard.handoverHazardous());assert(!hazard.handoverHazardous());assert.equal(hazard.plant('hazardous').sold,1);
assert.equal(hazard.balance('hazardous').total,hazard.plant('hazardous').queue+hazard.balance('hazardous').released);
assert.deepEqual(new ParkWarehouse(hazard.snapshot()).snapshot(),hazard.snapshot());
assert(hazard.receive(r(701,'electronics',1),'driver'));assert(hazard.stagePlant('electronics',1));assert(hazard.startPlantFirst('electronics'));assert(hazard.tickPlants(8));
assert(hazard.reserveTransfer('hazardous','truck','electronics-hazardous'));assert(hazard.completeLoading(sealed));assert(hazard.recoverShipment());assert.equal(hazard.balance('hazardous').inbound,1);assert.equal(hazard.residueHeld('electronics'),0);
console.log('PASS source-to-sealed-cargo atomic custody, reservation rollback, reload, duplicate prevention, no sale, recovery to controlled inbound');
assert.equal(hazard.store('hazardous',1),0);assert.equal(hazard.balance('hazardous').inbound,1);
assert.equal(hazard.transferAmount('hazardous','truck','receipt-hazardous'),1);
const nearFull=new ParkWarehouse();assert(nearFull.receive(r(710,'hazardous',18),'driver'));assert(nearFull.stagePlant('hazardous',18));assert(nearFull.receive(r(711,'electronics',4),'manual'));assert(nearFull.stagePlant('electronics',4));for(let i=0;i<4;i++){assert(nearFull.startPlantFirst('electronics'));assert(nearFull.tickPlants(8));}
assert.equal(nearFull.transferAmount('hazardous','truck','electronics-hazardous'),2);assert(nearFull.reserveTransfer('hazardous','truck','electronics-hazardous'));assert.equal(nearFull.plantFree('hazardous'),0);
assert(nearFull.receive(r(712,'hazardous',1),'driver'));assert(!nearFull.stagePlant('hazardous',1));assert(!nearFull.completeLoading({...sealed,kind:'boxes'}));assert(nearFull.completeLoading(sealed));assert(nearFull.completeUnloading(sealed));assert.equal(nearFull.plant('hazardous').queue,20);assert.equal(nearFull.residueHeld('electronics'),2);
assert.equal(nearFull.transferAmount('hazardous','truck','electronics-hazardous'),0);
console.log('PASS reserved destination capacity prevents oversubscription by competing controlled receipt');
const old11=hazard.snapshot();for(const k of ['inbound','stored','released','total','sorting'])old11[k]=old11[k].slice(0,11);delete old11.plants.bio;
let bio=new ParkWarehouse(old11);assert.deepEqual(bio.plant('hazardous'),hazard.plant('hazardous'));assert.deepEqual(bio.plant('electronics'),hazard.plant('electronics'));
assert(bio.receive(r(800,'bio',20),'driver'));const bioCargo=bio.reserveTransfer('bio','van','receipt-bio');assert.equal(bioCargo.kind,'organics');assert.equal(bio.shipment.amount,6);assert(bio.completeLoading(bioCargo));assert(bio.completeUnloading(bioCargo));assert(bio.stagePlant('bio',14));
for(let i=0;i<16;i++){assert(bio.startPlantFirst('bio'));assert(bio.tickPlants(12));assert(bio.startPlantSecond('bio'));assert(bio.tickPlants(8));assert.equal(bio.sellPlant('bio'),26);}
assert.equal(bio.energyHeld('bio'),16);assert.equal(bio.residueHeld('bio'),16);assert(!bio.startPlantFirst('bio'));assert(bio.startEnergyFeed('bio'));assert.equal(bio.plant('bio').energyJob.amount,6);assert(!bio.startEnergyFeed('bio'));assert(!bio.tickPlants(9));assert.equal(bio.claimEnergy('bio'),0);
bio=new ParkWarehouse(bio.snapshot());assert.equal(bio.plant('bio').energyJob.left,1);assert(bio.tickPlants(1));assert.equal(bio.energyHeld('bio'),10);assert.equal(bio.claimEnergy('bio'),42);assert.equal(bio.claimEnergy('bio'),0);
assert(bio.startPlantFirst('bio'));assert(bio.tickPlants(12));assert.equal(bio.energyHeld('bio'),11);assert.equal(bio.residueHeld('bio'),17);assert.deepEqual(new ParkWarehouse(bio.snapshot()).snapshot(),bio.snapshot());
const brokenBio=bio.snapshot();brokenBio.plants.bio.energyPaid=100;assert.equal(new ParkWarehouse(brokenBio).balance('bio').total,0);
console.log('PASS organic waste migration, finite energy output, timed feed, identical payout after reload and no duplicate energy credit');
assert(bio.startEnergyFeed('bio'));assert(bio.startPlantFirst('bio'));assert(bio.tickPlants(12));assert.equal(bio.plant('bio').energySent,12);assert.equal(bio.energyHeld('bio'),6);assert.equal(bio.claimEnergy('bio'),42);assert.equal(bio.claimEnergy('bio'),0);
console.log('PASS concurrent new biological charge cannot be swallowed by an earlier reserved feed');
let lab=new ParkWarehouse(),sampleID=900;
function sample(m,n=1){assert(lab.receive(r(sampleID++,m,n),'driver'));assert(lab.stagePlant(m,n));for(let i=0;i<n;i++){assert(lab.startPlantFirst(m));assert(lab.tickPlants(12));assert(lab.startPlantSecond(m));assert(lab.tickPlants(12));}}
assert(!lab.startResearch(0));assert(!lab.setPlantAuto(0,'glass',true));sample('glass',2);
assert(!lab.startResearch(0));assert.equal(lab.plant('glass').products,2);sample('electronics');sample('rubble');sample('tires');sample('bio');
assert(lab.startResearch(0));assert.equal(lab.plant('glass').products,1);assert.equal(lab.plant('glass').researchUsed,1);assert.equal(lab.plant('electronics').researchUsed,1);assert(!lab.startResearch(1));assert(!lab.tickPlants(19));lab=new ParkWarehouse(lab.snapshot());assert.equal(lab.research.active.left,1);assert(lab.tickPlants(1));assert.equal(lab.research.owned,1);assert(!lab.autoEnabled(0,'glass'));assert(!lab.setPlantAuto(0,'hazardous',true));
assert(lab.receive(r(sampleID++,'glass',3),'driver'));assert(lab.stagePlant('glass',3));assert(lab.setPlantAuto(0,'glass',true));assert(lab.tickPlants(1));assert.equal(lab.plant('glass').firstLeft,7);assert(lab.tickPlants(7));assert.equal(lab.plant('glass').queue,2);assert.equal(lab.plant('glass').firstLeft,7);assert(lab.setPlantAuto(0,'glass',false));assert(lab.tickPlants(7));assert.equal(lab.plant('glass').queue,1);assert.equal(lab.plant('glass').firstLeft,0);assert.equal(lab.plant('glass').products,1);
assert(lab.startResearch(1));assert(lab.tickPlants(24));assert.equal(lab.research.owned,3);assert(lab.setPlantAuto(1,'glass',true));assert(lab.tickPlants(1));assert.equal(lab.plant('glass').secondLeft,9);assert(lab.tickPlants(9));assert.equal(lab.plant('glass').products,2);assert.equal(lab.plant('glass').sold,0);
assert(lab.startResearch(2));assert(lab.tickPlants(18));assert.equal(lab.research.owned,7);assert.equal(lab.plant('bio').researchUsed,1);assert(!lab.autoEnabled(2,'bio'));assert(!lab.setPlantAuto(2,'glass',true));assert(lab.setPlantAuto(2,'bio',true));assert(lab.tickPlants(1));assert.equal(lab.plant('bio').energyJob.left,5);assert(lab.tickPlants(5));assert.equal(lab.claimEnergy('bio'),7);assert.equal(lab.claimEnergy('bio'),0);
assert.deepEqual(new ParkWarehouse(lab.snapshot()).snapshot(),lab.snapshot());
const badLab=lab.snapshot();badLab.research.owned=0;assert.equal(new ParkWarehouse(badLab).balance('glass').total,0);
console.log('PASS actual sample custody, earned research, timed opt-in automation, stop without cancelling active work, no auto-sale, validated save');
// The automatic second stage obeys exactly the existing finite output cap.
assert(lab.setPlantAuto(1,'glass',false));const fill=12-lab.plant('glass').products;assert(fill>0);sample('glass',fill);
assert.equal(lab.plant('glass').products,12);assert(lab.startPlantFirst('glass'));assert(lab.tickPlants(7));assert(lab.setPlantAuto(1,'glass',true));lab.tickPlants(1);assert.equal(lab.plant('glass').secondLeft,0);
assert.equal(lab.sellPlant('glass'),22);assert(lab.tickPlants(1));assert.equal(lab.plant('glass').secondLeft,9);assert(lab.tickPlants(9));assert.equal(lab.plant('glass').products,12);assert.equal(lab.plant('glass').sold,1);
console.log('PASS auto production waits for output capacity and resumes only after manual removal');

// Satellite returns must reserve and physically transfer actual custody.
{
let remote=new ParkWarehouse();
for(let i=300;i<303;i++)assert(remote.receive(r(i,'metal',24),'manual','satellite'));
assert.equal(remote.satelliteUsed,72);assert.equal(remote.satelliteFree,0);assert.equal(remote.balance('metal').inbound,0);
assert(!remote.receive(r(303,'metal',1),'manual','satellite'));assert(!remote.receive(r(304,'hazardous',1),'manual','satellite'));
assert.equal(remote.transferAmount('metal','tow','satellite-receipt'),0);
let c=remote.reserveTransfer('metal','truck','satellite-receipt');assert(c);assert.equal(remote.satelliteStock('metal'),60);assert.equal(remote.satelliteFree,0);
let rr=new ParkWarehouse(remote.snapshot());assert.equal(rr.satelliteStock('metal'),72);assert.equal(rr.shipment,null);
assert(remote.cancelLoading());assert.equal(remote.satelliteStock('metal'),72);
c=remote.reserveTransfer('metal','truck','satellite-receipt');assert(remote.completeLoading(c));assert.equal(remote.satelliteFree,0);
rr=new ParkWarehouse(remote.snapshot());assert.equal(rr.satelliteStock('metal'),60);assert.equal(rr.balance('metal').transit,12);
assert(rr.completeUnloading(c));assert(!rr.completeUnloading(c));assert.equal(rr.balance('metal').inbound,12);assert.equal(rr.satelliteStock('metal'),60);assert.equal(rr.satelliteFree,12);
assert.equal(rr.balance('metal').total,rr.balance('metal').inbound+rr.satelliteStock('metal'));assert(!rr.receive(r(300,'metal',24),'manual','satellite'));
assert(rr.receive(r(305,'wreck',1),'manual','satellite'));assert.equal(rr.transferAmount('wreck','van','satellite-receipt'),0);c=rr.reserveTransfer('wreck','tow','satellite-receipt');assert.equal(c.kind,'wreck');assert(rr.completeLoading(c));assert(rr.recoverShipment());assert.equal(rr.satelliteStock('wreck'),1);
assert(rr.receive(r(306,'bulk',8),'manual','satellite'));assert.equal(rr.transferAmount('bulk','van','satellite-receipt'),0);c=rr.reserveTransfer('bulk','truck','satellite-receipt');assert.equal(c.kind,'bulk');assert(rr.completeLoading(c));assert(rr.completeUnloading(c));assert.equal(rr.balance('bulk').inbound,8);
const legacy=new ParkWarehouse();assert(legacy.receive(r(400,'plastic',6),'driver'));const old=legacy.snapshot();delete old.satellite;assert.equal(new ParkWarehouse(old).balance('plastic').inbound,6);
const bad=rr.snapshot();bad.satellite[0]+=1;assert.equal(new ParkWarehouse(bad).balance('metal').total,0);
console.log('PASS satellite capacity, correct vehicles and cargo, no double receipt, reserve/cancel/reload/recover, real custody at receiving, legacy ledger and invalid snapshot');
}
