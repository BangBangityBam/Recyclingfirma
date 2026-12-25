import {selectYardCorners,yardServiceCorners} from './yard-service-corners';
import {WEST_SERVICES,westWallServices} from './west-wall-services';
import {heavyMachineDetails} from './heavy-machine-art';
import {freezeFixedParkDetails} from './park-detail';
import {controlGuide} from './control-guide';
import {dockPressPlan,DOCK_PRESS_BED,type DockPressLoad} from './dock-press-art';
import {selectIntakeRow,validIntakeRow} from './intake-layout';
import {clipVerge} from './street-finish';
import {stableBoxBatch} from './stable-box-faces';
import {magnetTiers} from './magnet-tier';
import {VACUUM_SACK_KIND,VACUUM_COLORS,vacuumCapacity,vacuumKindMode,vacuumMaterial,vacuumCount,tankCount,cycleVacuum,addVacuum,fullSack,removeFullSack,unloadSack,sackMode,readVacuum,type VacuumCounts} from './vacuum';
import {vacuumTool,vacuumSack} from './vacuum-art';
import {initializeSortingShift,advanceSortingShift,sortingCombo,observeHeap} from './sorting-progress';
import {ProductionReceipt} from './production-receipt';
import {FrameworkContracts} from './framework-contracts';
import {FleetService,renderFleetService,SERVICE_SPECS} from './park-fleet-service';
import {ParkPlastic,PLASTIC_PROCESS,renderPlastic} from './park-plastic';
import {RESEARCH} from './park-research';
import {ParkStockroom,STOCK_TRANSFER_ID,stockSourcePlot,stockTargetPlot,renderStockroom,type StockPlan} from './park-stockroom';
import {PLANTS,plantMaterials,isPlant} from './park-plants';
import {ParkWarehouse,routePlant,isResidueRoute,isSatelliteRoute,renderSatellite,renderPlant,renderResearch,renderWarehouse,renderDismantle,renderWood,woodDismantleSeconds,woodBoardSeconds,PARK_TRANSFER_ID,sortingSeconds,dismantleSeconds,MATERIAL_NAMES,type TransferRoute} from './park-warehouse';
import {buildEmpireCampus,PARK_ROOF_SIGNS,PARK_ROOF_SIGN_BODIES,PARK_WORKSHOP,PARK_SERVICE_PANEL,PARK_SERVICE_BAY,PARK_FUEL_PUMP,PARK_FLEET_PANEL,PARK_FLEET_LIGHT,PARK_VEHICLE_PAD,PARK_FLEET_SLOTS,parkFleetNear,PARK_RECEIPT,PARK_STORAGE,PARK_SORT,PARK_STORAGE_BAY,PARK_SORT_BAY,PARK_SORT_MACHINE,PARK_PLASTIC,PARK_PLASTIC_MACHINES,parkPlasticMotion,PARK_WRECK,PARK_WRECK_BAY,PARK_WRECK_MACHINE,parkWreckMotion,PARK_WOOD,PARK_WOOD_BAY,PARK_WOOD_MACHINES,PARK_WOOD_RACKS,PARK_WORKSHOP_PROPS,PARK_REAR_PROPS,PARK_LEFT_PROPS,PARK_SERVICE_PROPS,parkWoodMotion,PARK_PLANTS,PARK_PLANT_SOLIDS,parkPlantMotion,parkBayNear,parkSortMotion,PARK_DROP,parkReturnNear,PARK_OFFICE,PARK_RESEARCH,PARK_RESEARCH_BENCH,parkResearchMotion,PARK_STOCKROOM,PARK_STOCK_RACKS,STOCK_BAYS,parkStockMotion,PARK_PLOTS,PARK_TERMINALS,PARK_BUILDINGS,PARK_MACHINES,PARK_OUTPUT_BINS,PARK_PROCESS_BINS,parkMotion,parkRegionAt,renderEmpirePlan} from './empire-campus';
import {ParkShuttleRoute,SHUTTLE_BERTH} from './park-shuttle-route';
import {ParkShuttle,SHUTTLE_COST,SHUTTLE_MATERIALS} from './park-shuttle';
import {DispatchRoute,driverTripDuration,type DriverSlot} from './dispatch-route';
import {AutomaticRoute} from './automatic-route';
import {Endgame,ENDGAME_UPGRADES,ROAD_VEHICLES as EMPIRE_VEHICLES,AUTO_ROUTE_REWARD,DRIVER_QUEUE_CAPACITY,type EndgameUpgrade,type ContractOffer,type DriverJob,type CustomerMaterial} from './endgame';
import {RoadFleet,ROAD_VEHICLES as ROAD_SPECS,type RoadVehicle,type RoadCargo,type RoadAvailable} from './road-fleet';
import {CUSTOMER_SITES,CUSTOMER_ROAD_SIGNS,CUSTOMER_SIGN_POSTS,CUSTOMER_SIGN_BOARDS,ROAD_DEPOT,ROAD_DISPATCH,DRIVER_DEPOT,DRIVER_DEPOT_2,CUSTOMER_RING,SATELLITE_PANEL,SATELLITE_RACKS,customerSiteAt} from './customer-world';
import {CustomerJobUI,renderCustomerMap} from './customer-job-ui';
import {PlaytestQA,type QATarget} from './playtest-qa';
import {PerformancePanel} from './performance-panel';
import {playerGlove,curlGloveDigits} from './player-hand-art';
import {RollupGate} from './rollup-gate';
import {bigScrapArt} from './big-scrap-art';
import {clearOutlet,separateFlight} from './flight';
import {contactLift} from './contact-rest';
import {TRAP_METAL,craftedTrapMigration,toolOwnership,trapAvailable,benchRecipe,craftViews} from './crafting';
import {ToolInventory,type ToolSlot} from './tool-inventory';
import {EquipmentMotion} from './equipment-motion';
import {ToolInventoryUI} from './tool-inventory-ui';
import {toolThumbnails} from './tool-thumbnail';
import {AchievementMap,validTrackedAchievement,achievementViews,type AchievementId} from './achievement-map';
import {scrapModel} from './pile-art';
import {hydraulics,stroke} from './machine-motion';
import {categories,upgradeArt} from './upgrade-art';
import {mainUpgradeDisplay,tabletDisplay} from './upgrade-screen-art';
import {windPark} from './wind-park';
import {stage,drawStage} from './progression';
import {Works,goods,recipes} from './works';
import {worksScreen} from './works-ui';
import {drawPlan} from './yard-plan';
import {LOGISTICS_BAYS,logisticsSlot,inLogisticsBay,logisticsStockNear} from './yard-logistics';
import {rampConflict} from './ramp-layout';
import {DEPOT_PRODUCTION,DEPOT_LEGACY,BULK_PRODUCTION,BULK_LEGACY,C_METAL,C_RESIDUE,C_BULK,C_SERVICES,INDUSTRY_NEW,INDUSTRY_OLD,depotConflict,bulkConflict,industryConflict} from './production-yards';
import {depotRampWait,industryRampWait,lines,lineFor,stages,insidePad,type Line} from './yard-lines';
import {siteMap} from './site-map';
import {roadArt} from './road-art';
import {horizon} from './horizon';
import {landscape} from './landscape';
import {Atmosphere,DAY_SECONDS} from './atmosphere';
import {Obstacles,BELT_CARGO} from './obstacles';
import {LooseContacts} from './loose-contact';
import type {MobileCrane} from './mobile-crane';
import {buildCampus,workMotion,campusAmbient,dockControlArt} from './campus-art';
import {buildCustomerWorld,CUSTOMER_FOOTPRINTS,CUSTOMER_DECOR} from './customer-world';
import {storageFootprints,compactStorageFootprints,buildCompactStorage,configureRelocatedStorage} from './campus-storage';
import {dockStatus} from './dock-status';
import {terminal,selection,meter} from './terminal';
import {TerminalView} from './terminal-view';
import {fixedNameplate,mountedNameplate} from './station-nameplate';
import {districts,docks,configureDocks,dockStop,sectorAt,type Dock} from './campus';
import {hallFloor,hallWindows,hallVentilation,hallCeilingRibs,fitHall,contactShadows} from './hall-art';
import {hallServiceArt,HALL_SERVICE_FIXTURES} from './hall-service-art';
import {hallFloorDecoration,selectHallFloorDecor} from './hall-floor-decoration';
import {starterPressDetails,starterCartonDetails} from './starter-machine-art';
import {wayfindingSign,laneDashes,depotSpineDashes,industrySpineDashes} from './wayfinding';
import {YardHelper,HELPER_PANEL,HELPER_PICKUP} from './yard-helper';
import {SortMini, MINI_NAMES} from './sort-mini';
import {plaque} from './machine-plaques';
import {ConveyorBuild,bufferPose,BELT_SURFACE,WORKBENCH,GRID,MAX_MODULES,MAX_KITS,directions,beltDirection,beltCost,BUFFER,BUFFER_SIZE,isBranch,type BeltCell,type BeltVariant} from './conveyor-build';
import {SmallCollector,COLLECTOR_CONTROL,COLLECTOR_PRICES,type Goal,type RobotTraffic} from './small-collector';
import {cannonBoxes,localHitbox,meshHitbox,meshTriangles,penetration,touchesTriangles,worldBounds,type HitBox} from './claw-hitboxes';
import {ClawStation,SOFA_KIND,BULK_GOODS,bulkGood,isBulky,bulkLabel,bulkBit} from './bulk-haul';
import {ResidueLine,INDUSTRY_SUPPLY_WAIT} from './residue-line';
import {IndustrialCrane,isFerrous,isWreck} from './industrial-crane';
import {BulkPile, FLOOR_LIMIT,START_TOTAL,CHUTE_BATCH,type PilePick} from './bulk-pile';
import {HALL,CHUTE,CHUTE_MOUTH,CHUTE_CEILING,clearRoofSpan,roofLightZ,START_SPOTS,START_PILES,STREAM_LIMIT,MAX_LIVE_STOCK,chuteLaunch} from './hall';
import {RoofFeedArt} from './roof-feed-art';
import {IndustrialControl} from './industrial-control';
import {routeTo} from './transport-route';
import {DepotPress} from './depot-press';
import {VehicleCameras,CAMERA_LABEL} from './vehicle-cameras';
import {WalkCameras,WALK_CAMERA_LABEL} from './walk-cameras';
import {WalkAvatar} from './walk-avatar';
import {CargoLayout,cargoBounds} from './cargo-layout';
import {hydraulicCylinder} from './round-motion';
import {AreaReveal} from './area-reveal';
import {shiftFrom, type Shift, type Owner, type ItemRow, type Pose} from './shift-store';
import {BADGES,BADGE_MASK,PRODUCTION_BADGE, descriptions, hasBadge, money, redeemReady} from './achievements';
import * as T from 'three';
import * as P from 'cannon-es';
import {Mix} from './mix';
import {Soundtrack,musicChoice,type MusicChoice} from './soundtrack';
import {RatSystem} from './rats';
import {Utility} from './utility';
import {Cart} from './cart';
import {GATE_X,GATE_Z,GATE_MIN,GATE_MAX,YARD_CONTROL,YARD_RECEIVING_PANEL,JOB_BOARD,DEPOT_GATE_X,DEPOT_CONTROL,DEPOT_LIMIT,INDUSTRY_GATE_X,INDUSTRY_LIMIT,DEPOT_MIX,XL_PAD,XL_SHIPMENT,XL_WAIT,YARD_WAIT,FLEET_JOB,DEPOT_JOB,RESIDUE_JOB,WRECK_JOB,BULK_JOB,PICKUP_JOB,BUSINESS_JOB,YardArrival,yardSlot,yardInside,jobs,jobAvailable,acceptJob,cancelJob,recordJob} from './yard';
import {Sprint} from './sprint';
import {PaperLine} from './paper-line';
import {PetRescue} from './pet-rescue';
import {BELT_IN,Sorter,METAL_OUTLET_Z,pressBack} from './sorter';
import {Intake, BASE_BATCH, INTAKE, PAPER_BIN, PAPER_KIND, type Material} from './intake';
import {SimpleRenderer} from './simple-renderer';
import {factoryModel} from './factory-art';
import {aimBoxDistance} from './aim-box';
const q=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const defaultSave={sortGoal:0,sortDone:0,sortShifts:0,sortCombo:0,sortComboEarned:0,sortComboPaidShift:0,rareInitial:0,rareDeliveries:0,rareFinds:0,heapPeak:0,heapStage:0,yardLines:0,salesA1:0,salesA2:0,salesA3:0,salesB1:0,salesB2:0,salesB3:0,salesC1:0,salesC2:0,salesC3:0,cash:0,vacuum:0,forkMetal:0,forkPaper:0,manualPieces:0,manualRevenue:0,autoPieces:0,autoRevenue:0,builtMetal:0,builtPaper:0,builtRevenue:0,magnet:0,size:0,speed:0,auto:0,pressBatch:0,sold:0,trap:0,trapCrafted:0,trapPieces:0,craftMode:0,hallLights:0,yardLights:0,depotLights:0,industryLights:0,cart:0,belt:0,yard:0,job:0,jobMetal:0,jobPaper:0,jobPlastic:0,jobWrecks:0,jobBulkMask:0,jobsDone:0,earnedMetal:0,earnedPaper:0,petsHelped:0,cartTours:0,claimed:0,bonusPallets:0,utility:0,utilityBed:0,pickup:0,pickupMode:0,depot:0,depotPress:0,depotPressXL:0,industry:0,craneDone:0,carPress:0,carsProcessed:0,plasticProcessed:0,bulkLicense:0,bulkDelivered:0,collector:0,collectorOn:0,collectorRack:0,collectorHeavy:0,collectorDrive:0,collectorReach:0,helper:0,helperRack:0,helperBoots:0,helperHandling:0,helperDispatch:0,helperTask:0,helperLast:0,helperDelivered:0,helperFeed:0,helperSupply:0,cartonAuto:0,cartonAutoOn:0,bandbau:0,builtBeltsPaused:0,beltKits:0,benchPieces:0,miniUpgrade:0,miniWins:0,chuteUpgrade:0,chuteAuto:0,chuteAutoOn:0,tablet:0};
const launchParams=new URLSearchParams(location.search);
const PLAYTEST=launchParams.get('playtest')==='1';
const testUnlocks={magnet:3,vacuum:4,size:2,speed:2,auto:1,trap:1,trapCrafted:1,trapPieces:0,hallLights:2,yardLights:2,depotLights:2,industryLights:2,cart:1,belt:1,yard:1,utility:1,utilityBed:1,pickup:1,
 depot:1,depotPress:1,depotPressXL:1,industry:1,craneDone:1,carPress:1,bulkLicense:1,collector:COLLECTOR_PRICES.length,collectorRack:1,collectorHeavy:1,collectorDrive:1,collectorReach:1,helper:1,helperRack:1,helperBoots:1,helperHandling:1,helperDispatch:1,cartonAuto:1,bandbau:1,miniUpgrade:1,chuteUpgrade:1,chuteAuto:1,tablet:1};
const isolatedPreview=(location.pathname??'').includes('/v100-preview/');
const layoutPreview=(location.pathname??'').includes('/v102-layout/');
const saveBase=PLAYTEST?'recyclinghalle-playtest-01':'recyclinghalle-01';
const SAVE=saveBase+(layoutPreview?'-v102-layout':isolatedPreview?'-v100-preview':'');
let save={...defaultSave,...(PLAYTEST?{cash:1000,beltKits:12,...testUnlocks}:{})};
let works=new Works(PLAYTEST?{stock:[12,12,9,0,0,0,0],owned:31}:undefined);
let previousShift:Shift|null=null;
let priorRamps:boolean[]|undefined,rampBackupPending:string|null=null;
let priorProduction:{depot:boolean,bulk:boolean,industry?:boolean}|undefined;
let industryBackupPending:string|null=null;
let productionBackupPending:string|null=null;
let empire=new Endgame(undefined,PLAYTEST);
let frameworks=new FrameworkContracts();
let frameworkBackupPending:string|null=null,driverQueueBackupPending:string|null=null,secondDriverBackupPending:string|null=null;
let driverQueueRetry=0;
let warehouse=new ParkWarehouse();
let shuttle=new ParkShuttle(warehouse,undefined,PLAYTEST),shuttleBackupPending:string|null=null;
let shuttleFleet:ParkShuttleRoute|null=null;
let stockroom=new ParkStockroom();
let parkPlastic=new ParkPlastic();
let fleetService=new FleetService();
let previousRoadFleet:unknown;
let legacyBackupPending:string|null=null;
let layoutBackupPending:string|null=null;
let warehouseBackupPending:string|null=null;
let stockBackupPending:string|null=null,satelliteBackupPending:string|null=null;
let researchBackupPending:string|null=null;
let bioBackupPending:string|null=null;
let hazardousBackupPending:string|null=null;
let tiresBackupPending:string|null=null;
let rubbleBackupPending:string|null=null;
let electronicsBackupPending:string|null=null;
let plantBackupPending:string|null=null;
let woodBackupPending:string|null=null;
let previousServiceRow:number|null|undefined;
let previousIntakeRow:number|undefined;
let roadFleet:RoadFleet|null=null;
const parkedFleet:{type:RoadVehicle;vehicle:RoadFleet}[]=[];
let autoFleet:AutomaticRoute|null=null;
let dispatchFleet:DispatchRoute|null=null;
let dispatchFleet2:DispatchRoute|null=null;
let dayClock=0;
let previousInventory:unknown=null,previousTrap:unknown=null;
let trackedAchievement:AchievementId|null=null;
try{
 const original=localStorage.getItem(SAVE)??(layoutPreview?localStorage.getItem(saveBase+'-v100-preview'):null);const read=JSON.parse(original||'null');
 const raw=read&&{...defaultSave,...read,trapCrafted:craftedTrapMigration(read),...(PLAYTEST?{...testUnlocks,beltKits:read.beltKits??12}:{})};
 if(raw&&Object.keys(defaultSave).every(k=>Number.isSafeInteger(raw[k])&&raw[k]>=0)&&raw.magnet<=3&&raw.vacuum<=4&&(!raw.vacuum||raw.magnet===3)&&raw.speed<=2&&raw.size<=2&&raw.auto<=1&&raw.pressBatch<=raw.auto&&raw.trap<=1&&raw.trapCrafted<=raw.trap&&raw.trapPieces<TRAP_METAL&&(!raw.trapPieces||(raw.trap&&!raw.trapCrafted))&&raw.craftMode<=1&&raw.hallLights<=2&&raw.yardLights<=2&&raw.depotLights<=2&&raw.industryLights<=2&&raw.cart<=1&&raw.belt<=1&&raw.yard<=1&&raw.job<=jobs.length&&raw.jobMetal<=Math.max(...jobs.map(job=>job.metal))&&raw.jobPaper<=Math.max(...jobs.map(job=>job.paper))&&raw.jobPlastic<=6&&raw.jobWrecks<=3&&raw.jobBulkMask<=7&&raw.claimed<=BADGE_MASK&&raw.bonusPallets<=1&&raw.utility<=1&&raw.pickup<=1&&(!raw.pickup||raw.depot)&&raw.pickupMode<=raw.pickup&&raw.utilityBed<=1&&(!raw.utilityBed||(raw.utility&&raw.depot))&&raw.industry<=1&&(!raw.industry||raw.depotPressXL)&&raw.craneDone<=1&&raw.carPress<=1&&(!raw.carPress||(raw.industry&&raw.craneDone))&&raw.bulkLicense<=1&&(!raw.bulkLicense||(raw.industry&&raw.utilityBed))&&raw.collector<=COLLECTOR_PRICES.length&&(!raw.collector||(raw.belt&&raw.yard))&&raw.helper<=1&&(!raw.helper||(raw.belt&&raw.yard))&&raw.helperRack<=raw.helper&&raw.helperTask<=3&&raw.helperLast<=2&&raw.cartonAuto<=1&&(!raw.cartonAuto||raw.belt)&&raw.cartonAutoOn<=raw.cartonAuto&&raw.helperFeed<=1&&(!raw.helperFeed||(raw.helper&&raw.bandbau))&&raw.helperSupply<=1&&(!raw.helperSupply||raw.helper)&&(!raw.helperTask||raw.helper)&&raw.collectorRack<=Number(!!raw.collector)&&raw.collectorHeavy<=Number(!!raw.collector)&&raw.collectorDrive<=Number(!!raw.collector)&&raw.collectorReach<=Number(!!raw.collector)&&raw.helperBoots<=raw.helper&&raw.helperHandling<=raw.helper&&raw.helperDispatch<=raw.helper&&raw.collectorOn<=1&&(!raw.collectorOn||raw.collector)&&raw.builtBeltsPaused<=raw.bandbau&&raw.bandbau<=1&&(!raw.bandbau||(raw.belt&&raw.yard))&&raw.beltKits<=MAX_KITS&&raw.benchPieces<=1&&raw.miniUpgrade<=1&&(!raw.miniUpgrade||raw.industry)&&raw.chuteUpgrade<=1&&raw.chuteAuto<=1&&raw.chuteAutoOn<=raw.chuteAuto&&(!raw.chuteAuto||(raw.chuteUpgrade&&raw.belt))&&raw.tablet<=1&&(!raw.tablet||raw.yard)&&raw.depotPressXL<=1&&(!raw.depotPressXL||raw.depotPress)&&raw.depotPress<=1&&(!raw.depotPress||raw.depot)&&raw.depot<=1&&(!raw.depot||(raw.yard&&raw.utility))){
  for(const k of Object.keys(defaultSave) as (keyof typeof defaultSave)[])save[k]=raw[k];
  // Preserve the exact pre-Empire save before the first migrated write.
  if(original&&read.endgame&&read.endgame.driverQueue===undefined&&!localStorage.getItem(SAVE+'-v102.21-dispatch-backup'))driverQueueBackupPending=original;
  if(original&&read.parkWarehouse&&read.parkShuttle===undefined&&!localStorage.getItem(SAVE+'-v102.24-shuttle-backup'))shuttleBackupPending=original;
  if(original&&read.endgame&&read.endgame.secondDriver===undefined&&!localStorage.getItem(SAVE+'-v102.22-fleet-backup'))secondDriverBackupPending=original;
  if(original&&read.endgame&&read.frameworkContracts===undefined&&!localStorage.getItem(SAVE+'-v102.20-framework-backup'))frameworkBackupPending=original;
  if(original&&read.parkWarehouse&&read.parkWarehouse.satellite===undefined&&!localStorage.getItem(SAVE+'-v102.18-satellite-backup'))satelliteBackupPending=original;
  if(original&&read.parkWarehouse?.research&&!read.parkStockroom&&!localStorage.getItem(SAVE+'-v102.16-stockroom-backup'))stockBackupPending=original;
  if(original&&read.parkWarehouse?.plants?.bio&&!read.parkWarehouse.research&&!localStorage.getItem(SAVE+'-v102.15-research-backup'))researchBackupPending=original;
  if(original&&read.parkWarehouse?.plants?.hazardous&&!read.parkWarehouse.plants.bio&&!localStorage.getItem(SAVE+'-v102.14-bio-backup'))bioBackupPending=original;
  if(original&&read.parkWarehouse?.plants?.tires&&!read.parkWarehouse.plants.hazardous&&!localStorage.getItem(SAVE+'-v102.13-hazardous-backup'))hazardousBackupPending=original;
  if(original&&read.parkWarehouse?.plants?.rubble&&!read.parkWarehouse.plants.tires&&!localStorage.getItem(SAVE+'-v102.12-tires-backup'))tiresBackupPending=original;
  if(original&&read.parkWarehouse?.plants?.electronics&&!read.parkWarehouse.plants.rubble&&!localStorage.getItem(SAVE+'-v102.11-rubble-backup'))rubbleBackupPending=original;
  if(original&&read.parkWarehouse?.plants?.glass&&!read.parkWarehouse.plants.electronics&&!localStorage.getItem(SAVE+'-v102.10-electronics-backup'))electronicsBackupPending=original;
  if(original&&read.parkWarehouse&&!read.parkWarehouse.plants&&!localStorage.getItem(SAVE+'-v102.9-plant-backup'))plantBackupPending=original;
  if(original&&read.parkWarehouse&&read.parkWarehouse.woodQueue===undefined&&!localStorage.getItem(SAVE+'-v102.8-wood-backup'))woodBackupPending=original;
  if(original&&read.parkWarehouse?.v===1&&!localStorage.getItem(SAVE+'-v102.2-warehouse-backup'))warehouseBackupPending=original;
  if(original&&read.layoutVersion!==102&&!localStorage.getItem(SAVE+'-v101-layout-backup'))layoutBackupPending=original;
  if(original&&!Object.prototype.hasOwnProperty.call(read,'endgame')&&!localStorage.getItem(SAVE+'-v100.26-backup'))legacyBackupPending=original;
  save.yardLines&=save.industry?511:save.depot?63:save.yard?7:0;
  if(![0,1,2,4].includes(save.yardLines>>6))save.yardLines&=63;
  if(read.works)works=new Works(read.works);
  if(PLAYTEST)works.owned=31;
  previousShift=shiftFrom(read.shift);
  if(validIntakeRow(read.intakeRow))previousIntakeRow=read.intakeRow;
  if(Array.isArray(read.rampLayout)&&read.rampLayout.length===9&&read.rampLayout.every((v:unknown)=>typeof v==='boolean'))priorRamps=read.rampLayout;
  else if(original&&!localStorage.getItem(SAVE+'-v102.7-ramp-backup'))rampBackupPending=original;
  if(read.productionLayout&&typeof read.productionLayout.depot==='boolean'&&typeof read.productionLayout.bulk==='boolean')priorProduction=read.productionLayout;
  else if(original&&!localStorage.getItem(SAVE+'-v102.5-production-backup'))productionBackupPending=original;
  if(typeof priorProduction?.industry!=='boolean'&&original&&!localStorage.getItem(SAVE+'-v102.6-industry-backup'))industryBackupPending=original;
  if(read.serviceGalleryZ===null||[-18.4,-20.4,-16.4,-22].includes(read.serviceGalleryZ))previousServiceRow=read.serviceGalleryZ;
  empire=new Endgame(save.industry||PLAYTEST?read.endgame:undefined,PLAYTEST);frameworks=new FrameworkContracts(read.frameworkContracts);empire.setOfferPriority(frameworks.focus());previousRoadFleet=read.roadFleet;warehouse=new ParkWarehouse(read.parkWarehouse);shuttle=new ParkShuttle(warehouse,read.parkShuttle,PLAYTEST);stockroom=new ParkStockroom(read.parkStockroom);parkPlastic=new ParkPlastic(read.parkPlastic);fleetService=new FleetService(read.fleetService);
  dayClock=Number.isFinite(read.dayClock)?Math.max(0,read.dayClock)%(DAY_SECONDS*8):0;
  previousInventory=read.toolInventory;previousTrap=read.placedTrap;trackedAchievement=validTrackedAchievement(read.trackedAchievement);
 }
}catch{}
const intakeRow=selectIntakeRow(previousShift,previousIntakeRow,previousTrap);
const rampLayout=priorRamps??docks.map((_,i)=>!rampConflict(i,previousShift));configureDocks(rampLayout);
configureRelocatedStorage(previousShift,previousRoadFleet,GRID);
const productionLayout={depot:priorProduction?.depot??!depotConflict(previousShift),bulk:priorProduction?.bulk??!bulkConflict(previousShift),industry:priorProduction?.industry??!industryConflict(previousShift)};
const cSite=productionLayout.industry?INDUSTRY_NEW:INDUSTRY_OLD;
const STEEL_BAY={...cSite.steel,minX:cSite.steel.x-1.5,maxX:cSite.steel.x+1.5,minZ:cSite.steel.z-1.6,maxZ:cSite.steel.z+1.6};
const CAR_BAY=cSite.car,CAR_PANEL=cSite.carPanel,CAR_ARRIVAL=cSite.wreck,FIBER_DOCK=cSite.fiber,PLASTIC_DOCK=cSite.plastic,INDUSTRY_SUPPLY=cSite.supply,SOFA_ORDER=cSite.sofaOrder,SOFA_SOURCE=cSite.sofa,MINI_PANEL=cSite.mini;
const depotSite=productionLayout.depot?DEPOT_PRODUCTION:DEPOT_LEGACY;
const bulkSite=productionLayout.bulk?BULK_PRODUCTION:BULK_LEGACY;
const toolInventory=new ToolInventory(toolOwnership(save),previousInventory);
const vacuum=readVacuum(previousShift?.vacuum);let vacuumActive=false,vacuumPulseAt=0;
const vacuumEquipped=()=>toolInventory.selectedTool==='vacuum'&&!!save.vacuum;
let qaSession=false;
function persist(){
 if(qaSession)return;
 try{
  if(legacyBackupPending){localStorage.setItem(SAVE+'-v100.26-backup',legacyBackupPending);legacyBackupPending=null;}
  if(layoutBackupPending){localStorage.setItem(SAVE+'-v101-layout-backup',layoutBackupPending);layoutBackupPending=null;}
  if(rampBackupPending){localStorage.setItem(SAVE+'-v102.7-ramp-backup',rampBackupPending);rampBackupPending=null;}
  if(industryBackupPending){localStorage.setItem(SAVE+'-v102.6-industry-backup',industryBackupPending);industryBackupPending=null;}
  if(productionBackupPending){localStorage.setItem(SAVE+'-v102.5-production-backup',productionBackupPending);productionBackupPending=null;}
  if(driverQueueBackupPending){localStorage.setItem(SAVE+'-v102.21-dispatch-backup',driverQueueBackupPending);driverQueueBackupPending=null;}
  if(shuttleBackupPending){localStorage.setItem(SAVE+'-v102.24-shuttle-backup',shuttleBackupPending);shuttleBackupPending=null;}
  if(secondDriverBackupPending){localStorage.setItem(SAVE+'-v102.22-fleet-backup',secondDriverBackupPending);secondDriverBackupPending=null;}
  if(frameworkBackupPending){localStorage.setItem(SAVE+'-v102.20-framework-backup',frameworkBackupPending);frameworkBackupPending=null;}
  if(satelliteBackupPending){localStorage.setItem(SAVE+'-v102.18-satellite-backup',satelliteBackupPending);satelliteBackupPending=null;}
  if(stockBackupPending){localStorage.setItem(SAVE+'-v102.16-stockroom-backup',stockBackupPending);stockBackupPending=null;}
  if(researchBackupPending){localStorage.setItem(SAVE+'-v102.15-research-backup',researchBackupPending);researchBackupPending=null;}
  if(bioBackupPending){localStorage.setItem(SAVE+'-v102.14-bio-backup',bioBackupPending);bioBackupPending=null;}
  if(hazardousBackupPending){localStorage.setItem(SAVE+'-v102.13-hazardous-backup',hazardousBackupPending);hazardousBackupPending=null;}
  if(tiresBackupPending){localStorage.setItem(SAVE+'-v102.12-tires-backup',tiresBackupPending);tiresBackupPending=null;}
  if(rubbleBackupPending){localStorage.setItem(SAVE+'-v102.11-rubble-backup',rubbleBackupPending);rubbleBackupPending=null;}
  if(electronicsBackupPending){localStorage.setItem(SAVE+'-v102.10-electronics-backup',electronicsBackupPending);electronicsBackupPending=null;}
  if(plantBackupPending){localStorage.setItem(SAVE+'-v102.9-plant-backup',plantBackupPending);plantBackupPending=null;}
  if(woodBackupPending){localStorage.setItem(SAVE+'-v102.8-wood-backup',woodBackupPending);woodBackupPending=null;}
  if(warehouseBackupPending){localStorage.setItem(SAVE+'-v102.2-warehouse-backup',warehouseBackupPending);warehouseBackupPending=null;}
  const stockSave=stockroom.snapshot(works);
  localStorage.setItem(SAVE,JSON.stringify({...save,layoutVersion:102,rampLayout,productionLayout,serviceGalleryZ:serviceZ,intakeRow,dayClock,works:stockSave.works,parkStockroom:stockSave.stockroom,endgame:empire.snapshot(),frameworkContracts:frameworks.snapshot(),parkWarehouse:warehouse.snapshot(),parkShuttle:shuttle.snapshot(),parkPlastic:parkPlastic.snapshot(),fleetService:fleetService.snapshot(),roadFleet:roadFleet?.serialize(),shift:captureShift(),toolInventory:toolInventory.toJSON(),placedTrap:rats.trapPlacement,trackedAchievement}));
  q('saveError').hidden=true;
 }catch{
  q('saveError').hidden=false;
 }
}
const prefs={volume:70,music:20,musicTrack:'bossa-antigua' as MusicChoice,sensitivity:100,bob:true,lowRes:false,toggleSprint:false,detailedGuide:false};
try{
 const stored=JSON.parse(localStorage.getItem('recyclinghalle-settings-01')||'null');
 if(stored&&Number.isFinite(stored.volume)&&Number.isFinite(stored.sensitivity)&&typeof stored.bob==='boolean'){
  prefs.volume=Math.max(0,Math.min(100,stored.volume));prefs.sensitivity=Math.max(35,Math.min(185,stored.sensitivity));prefs.bob=stored.bob;
  prefs.music=Number.isFinite(stored.music)?Math.max(0,Math.min(100,stored.music)):20;
  prefs.musicTrack=musicChoice(stored.musicTrack);
  prefs.lowRes=stored.lowRes===true;prefs.toggleSprint=stored.toggleSprint===true;prefs.detailedGuide=stored.detailedGuide===true;
 }
}catch{}
const sound=new Mix();sound.setVolume(prefs.volume/100);
const soundtrack=new Soundtrack(undefined,title=>{q('currentMusic').textContent=title;});soundtrack.setVolume(prefs.music/100);soundtrack.setTrack(prefs.musicTrack);
const scene=new T.Scene(), camera=new T.PerspectiveCamera(71,1,.09,80);
const regularSky=new T.Color(0x7bbcd3),yardSky=new T.Color(0x83b9d1),industrySky=new T.Color(0x93bccf);
scene.background=regularSky.clone();
scene.fog=new T.Fog(0x637677,33,83);
let renderer:T.WebGLRenderer|SimpleRenderer;
try {
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'low-power'});
 if(!gl) throw Error('WebGL context unavailable');
 renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,powerPreference:'low-power'});
 renderer.setClearColor(0x637677);
}catch{renderer=new SimpleRenderer();}
q('view').append(renderer.domElement);
const hemisphere=new T.HemisphereLight(0xffffff,0xcddbf9,2.31);scene.add(camera,hemisphere);
const sun=new T.DirectionalLight(0xffedca,2.0);
sun.position.set(-5,12,5);scene.add(sun);
const phys=new P.World({gravity:new P.Vec3(0,-9.81,0),allowSleep:true});
phys.defaultContactMaterial.friction=.35;
phys.defaultContactMaterial.restitution=.17;
phys.broadphase=new P.SAPBroadphase(phys);
const models=new Map<number,T.Material>();
const cube=new T.BoxGeometry(1,1,1);
function mat(color:number){
 if(!models.has(color)) models.set(color,new T.MeshLambertMaterial({color}));
 return models.get(color)!;
}
function box(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number) {
 const mesh=new T.Mesh(cube,mat(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
}
function verge(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,color:number){
 for(const r of clipVerge({x:x-w/2,z:z-d/2,w,d})){
  const m=box(parent,r.x+r.w/2,y,r.z+r.d/2,r.w,h,r.d,color);
  m.name='Straßenrand · Grünstreifen';m.userData.shell=true;
 }
}
function solid(x:number,y:number,z:number,w:number,h:number,d:number,color:number) {
 const mesh=box(scene,x,y,z,w,h,d,color);mesh.userData.shell=true;
 const body=new P.Body({mass:0,position:new P.Vec3(x,y,z)});
 body.addShape(new P.Box(new P.Vec3(w/2,h/2,d/2)));phys.addBody(body);return {mesh,body};
}
const floorX=(HALL.minX+HALL.maxX)/2, floorZ=(HALL.minZ+HALL.maxZ)/2;
const hallWidth=HALL.maxX-HALL.minX,hallLength=HALL.maxZ-HALL.minZ;
const floor=solid(floorX,-.19,floorZ,hallWidth+.32,.38,hallLength+.32,0xb6a894);
const fullHall=!(renderer instanceof SimpleRenderer);
const skyDome=fullHall?horizon(scene):null;
landscape(scene,fullHall);
hallFloor(scene,fullHall);floor.mesh.visible=false;
fitHall(scene,fullHall);
hallWindows(scene,box,fullHall,GATE_Z,GATE_MIN,GATE_MAX);hallVentilation(scene,box,fullHall);hallCeilingRibs(scene,box,fullHall);hallServiceArt(scene,box,fullHall);
westWallServices(scene,box,fullHall);
const floorDecor=selectHallFloorDecor(previousShift,GRID);hallFloorDecoration(scene,box,floorDecor,fullHall);
for(const z of [HALL.minZ,HALL.maxZ])solid(floorX,HALL.height/2,z,hallWidth+.32,HALL.height,.32,0xb0c5cf).mesh.visible=false;
const westHallWall=solid(HALL.minX,HALL.height/2,floorZ,.32,HALL.height,hallLength,0xabc4ce);
westHallWall.mesh.visible=false;westHallWall.mesh.scale.z=hallLength-.32; westHallWall.mesh.name="Hallenwand West · Stoßkante";
const northGateWall=solid(GATE_X,HALL.height/2,(HALL.minZ+GATE_MIN)/2,.32,HALL.height,GATE_MIN-HALL.minZ,0xb1c4ca);
northGateWall.mesh.visible=false;northGateWall.mesh.scale.z-=.16; northGateWall.mesh.position.z+=.08; northGateWall.mesh.name="Hallenwand Tor Nord · Stoßkante";
const southGateWall=solid(GATE_X,HALL.height/2,(HALL.maxZ+GATE_MAX)/2,.32,HALL.height,HALL.maxZ-GATE_MAX,0xb1c4ca);
southGateWall.mesh.visible=false;southGateWall.mesh.scale.z-=.16; southGateWall.mesh.position.z-=.08; southGateWall.mesh.name="Hallenwand Tor Süd · Stoßkante";
solid(GATE_X,(5.3+HALL.height)/2,GATE_Z,.32,HALL.height-5.3,GATE_MAX-GATE_MIN,0xb1c4ca);
const gate=solid(GATE_X,2.65,GATE_Z,.32,5.3,GATE_MAX-GATE_MIN,0x28786f);

// Labels on both sides share the existing gate span; no new physics bodies.
const wayfinding=new T.Group();wayfinding.name='Firmengelände · Wegweisung';scene.add(wayfinding);
function gateSigns(parent:T.Object3D,x:number,out:string,back:string,y=5.72){
 box(parent,x,y,GATE_Z,.44,.65,4.4,0x18332f);
 wayfindingSign(parent,x-.255,y,GATE_Z,-1,out);
 wayfindingSign(parent,x+.255,y,GATE_Z,1,back);
}
gateSigns(wayfinding,GATE_X,'ANLIEFERHOF','STARTHALLE',6.20);

// Decorative jambs are wholly outside the existing clearance of the first gate.
for(const z of [GATE_MIN-.24,GATE_MAX+.24]){
 factoryModel(scene,'structure-tall',GATE_X-.045,.014,z,.65,5.37,.48,0,0x407e82);
 factoryModel(scene,'structure-yellow-high',GATE_X-.325,.014,z,.18,2.38,.43,0,0xe3a14d);
}
factoryModel(scene,'catwalk-straight',GATE_X-.01,5.35,GATE_Z,5.86,.46,.57,Math.PI/2,0x436875);
const exitCam=new T.PerspectiveCamera(64,1,.09,100);
const yardScene=new T.Group();yardScene.userData.exterior=true;scene.add(yardScene);
const outFloor=solid(17.35,-.20,6.59,14.07,.40,9.08,0xa79884);yardScene.add(outFloor.mesh);
for(const x of [11.5,14,16.5,19,21.5,23.65]){
 if(x<14||x>22)box(yardScene,x,.53,2.26,.08,1.06,.09,0x4f5757);
 box(yardScene,x,.53,10.94,.08,1.06,.09,0x4f5757);
}
for(const y of [.38,.86]){
 box(yardScene,12.4,y,2.26,3.1,.075,.085,0x5b6969);
 box(yardScene,23,y,2.26,1.9,.075,.085,0x5b6969);
 box(yardScene,17.40,y,10.94,13.1,.075,.085,0x5b6969);
 for(const z of [3.2,10.25])box(yardScene,23.95,y,z,.09,.075,1.44,0x5b6969);
}
// The loading area is painted on the collision floor, not a raised shelf.
box(yardScene,20.20,-.001,6.72,4.92,.006,3.00,0x354758).name='Ladezone Anlieferhof · Boden';
for(const z of [5.21,8.22])box(yardScene,20.20,.006,z,4.92,.006,.073,0xe5b955);
box(yardScene,JOB_BOARD.x,1.13,JOB_BOARD.z,1.06,.65,.16,0x42605a);
box(yardScene,JOB_BOARD.x,.51,JOB_BOARD.z,.08,1.00,.08,0x4e5454);
const arrivalArt=new T.Group();arrivalArt.name='Anlieferhof · Kenney';yardScene.add(arrivalArt);
const arrival=factoryModel.bind(null,arrivalArt);
// Edge embankments and coherent behind-fence storage; keep the actual
// depot and gate route entirely clear.
for(const side of [-1,1]){
 const outside=side<0?1.54:11.73;
 verge(arrivalArt,17.20,-.21,outside+side*2.1,13.8,.36,5.45,0x84977a);
}
// Run the paint over each matching floor height (concrete, pallet bay, concrete).
laneDashes(arrivalArt,box,GATE_Z,[[10.81,17.10,0],[22.80,23.83,0]]);
// Existing depot-side pillars get a visual lintel at the top of the clearance.
box(arrivalArt,23.93,5.17,GATE_Z,.43,.28,5.45,0x3b5867);
box(arrivalArt,23.86,4.58,GATE_Z,.25,.24,5.45,0x4b6c71);

const depotScene=new T.Group();depotScene.userData.exterior=true;scene.add(depotScene);
const depotFloor=solid(36,-.20,6.6,24.25,.40,8.82,0x75817e);depotScene.add(depotFloor.mesh);
const depotGate=solid(DEPOT_GATE_X,2.65,GATE_Z,.30,5.3,5.2,0x665938);yardScene.add(depotGate.mesh);gateSigns(yardScene,DEPOT_GATE_X,'UMSCHLAGLAGER','ANLIEFERHOF');
for(const z of [3.2,10.25])box(yardScene,24,2.65,z,.28,5.3,1.75,0x535c5b);
for(const x of [26,30,34,38,42,46,47.9]){
 for(const z of [2.24,10.96])if(z<5||x<35||x>45)box(depotScene,x,.56,z,.11,1.12,.11,0x4c585a);
}
box(depotScene,36,.82,2.24,24,.10,.09,0x4c585a);
box(depotScene,29.5,.82,10.96,11,.10,.09,0x4c585a);
box(depotScene,46.5,.82,10.96,3,.10,.09,0x4c585a);
box(depotScene,DEPOT_LIMIT-.07,.82,3.21,.11,.10,1.49,0x4c585a);
box(depotScene,DEPOT_LIMIT-.07,.82,10.23,.11,.10,1.37,0x4c585a);
laneDashes(depotScene,box,GATE_Z,depotSpineDashes(productionLayout));
box(depotScene,44.2,-.001,6.85,6.1,.006,5.05,0x68716a);
for(const z of [4.35,9.35])box(depotScene,44.2,.006,z,6.10,.006,.095,0xf2c56d);
// Keep the command console outside the vehicle's actual loading area.
const DEPOT_PANEL={x:DEPOT_CONTROL.x,z:9.95};
box(depotScene,DEPOT_PANEL.x,.43,DEPOT_PANEL.z,.27,.86,.27,0x5f684d);
box(depotScene,DEPOT_PANEL.x,.86,DEPOT_PANEL.z,.36,.11,.30,0xffc76d);
// Roof and facades are scenery. Keep supports behind the side fences and
// leave the delivery pad, both gates and the original vehicle envelope clear.
const depotArt=new T.Group();depotArt.name='Umschlaglager · Kenney';depotScene.add(depotArt);
const depotProp=factoryModel.bind(null,depotArt);
const depotScenery=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{
 const mesh=box(depotArt,x,y,z,w,h,d,c);mesh.userData.shell=true;return mesh;
};
depotFloor.mesh.material=mat(0x777f85);
for(const z of [1.96,11.24]){
 verge(depotArt,36,-.16,z+(z<5?-2.5:2.5),23.9,.30,5.35,0x8b9671);
 for(const x of [27.3,33.1,38.9]){
  if(z>5&&x>33)continue;
  const outer=z+(z<5?-.22:.22);
  depotScenery(x,1.35,outer,5.05,2.70,.14,0x6b7e91);
  depotScenery(x,2.72,outer,5.18,.13,.47,0x4d627c);
  depotProp('structure-wall',x,0,z,5.05,2.70,.34,z<5?0:Math.PI,0x637589);
 }
 for(const x of [26.8,32.6,38.4]){
  if(z>5&&x>33)continue;
  depotScenery(x,1.72,z+(z<5?.19:-.19),1.96,.84,.055,0x9ec5cf);
  depotProp('structure-window',x,1.20,z+(z<5?.22:-.22),2.17,1.04,.14,z<5?0:Math.PI,0x94c4d6);
 }
 for(const x of [41.2,46.45]){
  if(z>5&&x<45)continue;
  depotProp('structure-tall',x,0,z,.49,4.60,.48,0,0x546b93);
  depotProp('warning-orange',x,.17,z+(z<5?.22:-.22),.43,.80,.20,z<5?0:Math.PI,0xe6a057);
 }
}
depotScenery(43.83,4.66,6.60,6.1,.22,9.75,0x4a6084);
for(const x of [41.2,43.83,46.45]){
 depotProp('top-large',x,4.77,6.60,2.57,.14,9.61,0,0x556b9a).userData.shell=true;
 depotScenery(x,4.44,6.60,.16,.24,9.42,0x405271);
}
for(const x of [42.45,45.10])depotScenery(x,4.29,6.60,1.36,.06,.23,0xffe0a3);
depotProp('screen-panel-wide',41.08,3.37,6.60,2.25,.72,.15,-Math.PI/2,0x345474);
for(const z of [4.57,9.13]){
 for(let i=0;i<8;i++)depotScenery(41.46+i*.69,.080,z,.33,.013,.12,0xffca6b);
}
for(const z of [4.01,9.67])depotProp('structure-yellow-medium',47.78,.015,z,.31,2.07,.43,0,0xe7a24b);
const depotControl=V(DEPOT_CONTROL.x,.86,DEPOT_CONTROL.z),depotPanel=V(DEPOT_PANEL.x,.86,DEPOT_PANEL.z);let depotReady=0;
const depotMachine=V(depotSite.machine.x,1.0,depotSite.machine.z), depotDock=V(depotSite.park.x,0,depotSite.park.z);
const depotPress=new DepotPress<Scrap>(), depotPressModel=new T.Group();
depotScene.add(depotPressModel);depotPressModel.position.copy(depotMachine).setY(0);
function truckBay(parent:T.Object3D,x:number,z:number,w:number,d:number,raised?:{minX:number,maxX:number,minZ:number,maxZ:number,top:number}){
 const group=new T.Group(), stripes:T.Mesh[]=[];
 group.name='Haltezone';group.position.set(x,0,z);parent.add(group);
 // A stripe spanning the pallet platform edge needs two heights, just
 // like paint on the real road and platform. No floating yellow bars.
 function stripe(sx:number,sz:number,width:number,depth:number){
  const xs=[sx-width/2,sx+width/2],zs=[sz-depth/2,sz+depth/2];
  if(raised){
   for(const edge of [raised.minX-x,raised.maxX-x])if(edge>xs[0]&&edge<xs[1])xs.push(edge);
   for(const edge of [raised.minZ-z,raised.maxZ-z])if(edge>zs[0]&&edge<zs[1])zs.push(edge);
  }
  xs.sort((a,b)=>a-b);zs.sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
   const a=(xs[i]+xs[i-1])/2,b=(zs[j]+zs[j-1])/2;
   const high=raised&&x+a>raised.minX&&x+a<raised.maxX&&z+b>raised.minZ&&z+b<raised.maxZ;
   const mark=box(group,a,(high?raised!.top:0)+.006,b,xs[i]-xs[i-1],.008,zs[j]-zs[j-1],0xe9c263);
   mark.name='Bodenmarkierung Haltezone';stripes.push(mark);
  }
 }
 for(const side of [-1,1]){
  for(const t of [-.33,0,.33])stripe(t*w,side*d/2,w*.235,.10);
  for(const t of [-.32,.32])stripe(side*w/2,t*d,.10,d*.29);
 }
 return {group,stripes};
}
const yardBay=truckBay(yardScene,19.00,7.1,3.45,2.03,{minX:17.74,maxX:22.66,minZ:5.22,maxZ:8.22,top:.002});
const pressBay=truckBay(depotPressModel,0,-2.55,productionLayout.depot?2.55:3.75,productionLayout.depot?3.6:2.26);
if(productionLayout.depot){
 const r=DEPOT_PRODUCTION.rect;const mark=box(depotScene,r.x+r.w/2,.010,r.z+r.d/2,r.w,.004,r.d,0x6c8282);mark.name='B · Metallproduktion';mark.userData.floorPaint=true;
 for(const stripe of pressBay.stripes)stripe.position.y+=.010;
 fixedNameplate(depotPressModel,'METALLPRODUKTION',0,2.68,-.837,2.20,.26,Math.PI);
}pressBay.group.visible=!!save.depotPress;

box(depotPressModel,0,.27,0,2.39,.54,1.60,0x455653).name="Lagerpresse · Sockel";
box(depotPressModel,0,1.46,.71,2.01,1.84,.18,0x43534e).name="Lagerpresse · Rückwand";
for(const dx of [-1.10,1.10])box(depotPressModel,dx,1.46,0,.19,1.84,1.60,0x426d60).name="Lagerpresse · Seitenstütze";
box(depotPressModel,0,2.50,0,2.37,.24,1.63,0x597e69);
factoryModel(depotPressModel,'top-large-checkerboard',0,.544,0,2.30,.06,1.53,0,0x5b696f);
factoryModel(depotPressModel,'screen-panel-wide',0,2.37,-.84,1.45,.28,.15,Math.PI,0x426987);
for(const dx of [-1.10,1.10])factoryModel(depotPressModel,'piston-square',dx,.55,-.73,.25,1.45,.23,0,0x527186);
const depotJaw=box(depotPressModel,0,2.26,0,1.97,.29,1.44,0x97844c);
const depotDrive=hydraulics(depotPressModel,box,depotJaw,2.38,-1);
heavyMachineDetails(depotPressModel,box,'depot');
const depotPressReinforcement=new T.Group();depotPressModel.add(depotPressReinforcement);
box(depotPressReinforcement,0,2.68,0,2.42,.26,1.67,0xc99547);
box(depotPressReinforcement,0,1.83,.73,2.28,.16,.13,0xc99547);
for(const side of [-1,1]){
 box(depotPressReinforcement,side*1.08,1.44,-.62,.225,1.92,.21,0xb88947);
 box(depotPressReinforcement,side*.75,2.88,.04,.42,.19,.80,0x4d675b);
}
// XL is a visibly larger high-pressure installation, not only a new
// number on a screen. Its height grows without moving the real feed bed.
const depotPressTower=new T.Group();depotPressTower.name='Lagerpresse XL · Hochdruckturm';depotPressTower.position.y=2.81;depotPressReinforcement.add(depotPressTower);
for(const side of [-1,1]){
 for(const z of [-.55,.55])box(depotPressTower,side*.91,.47,z,.22,.94,.22,0x667780);
 box(depotPressTower,side*.91,.82,0,.22,.24,1.32,0xc99547);
 const cyl=hydraulicCylinder(depotPressTower,side*.49,.44,0,.29,.88,0x6b828b);cyl.name='Lagerpresse XL · Druckspeicher';
}
const mainXL=hydraulicCylinder(depotPressTower,0,.48,0,.51,.96,0x536a76);mainXL.name='Lagerpresse XL · Hauptzylindergehäuse';
box(depotPressTower,0,.96,0,2.32,.16,1.42,0xb88947);
const depotPressXLHeight=3.85;



const fleetPad=V(15.68,0,7.73),fleetPanel=V(15.68,.90,9.96);
// When public-road vehicles arrive, the original central transporter berth
// must stop occupying the driving aisle. A separate side bay also fits XL.
const roadUtilityPad=V(26,0,-20.8),roadUtilityPanel=V(29.2,.90,-20.8),roadUtilityPadArt=new T.Group();roadUtilityPadArt.name='Hof A · Transporter-Stellplatz neben Fahrbahn';yardScene.add(roadUtilityPadArt);
for(const dz of [-.98,.98])box(roadUtilityPadArt,roadUtilityPad.x+.32,.016,roadUtilityPad.z+dz,3.34,.02,.045,0x64c4b0);
for(const dx of [-1.35,1.99])box(roadUtilityPadArt,roadUtilityPad.x+dx,.016,roadUtilityPad.z,.045,.02,1.96,0x64c4b0);
box(roadUtilityPadArt,roadUtilityPanel.x,.46,roadUtilityPanel.z,.17,.92,.17,0x294b48);
box(roadUtilityPadArt,roadUtilityPanel.x,.92,roadUtilityPanel.z,.15,.25,.52,0x39948c);
fixedNameplate(roadUtilityPadArt,'FAHRZEUG',roadUtilityPanel.x-.079,.92,roadUtilityPanel.z,.48,.18,-Math.PI/2);
roadUtilityPadArt.visible=!!save.industry&&empire.roadLicense;
const legacyUtilityPadArt=new T.Group();legacyUtilityPadArt.name='Hof A · ursprünglicher Wechselplatz';legacyUtilityPadArt.visible=!roadUtilityPadArt.visible;yardScene.add(legacyUtilityPadArt);
for(const dz of [-.72,.72])box(legacyUtilityPadArt,fleetPad.x,.016,fleetPad.z+dz,3.1,.02,.065,0x64c4b0);
for(const dx of [-1.55,1.55])box(legacyUtilityPadArt,fleetPad.x+dx,.016,fleetPad.z,.065,.02,1.45,0x64c4b0);
box(yardScene,fleetPanel.x,.46,fleetPanel.z,.17,.92,.17,0x294b48);
box(yardScene,fleetPanel.x,.92,fleetPanel.z,.52,.25,.15,0x39948c);
const yReceive=YARD_RECEIVING_PANEL;
const yardReceiving=V(yReceive.x,1.02,yReceive.z);
box(yardScene,yReceive.x,.45,yReceive.z,.21,.90,.23,0x40565c);
box(yardScene,yReceive.x,1.02,yReceive.z,yReceive.w,.32,yReceive.d,0xc4a25e);
const yardControl=V(YARD_CONTROL.x,.44,YARD_CONTROL.z), jobBoard=V(JOB_BOARD.x,1.16,JOB_BOARD.z), yardArrival=new YardArrival();
const xlControl=V(XL_PAD.x,1.13,XL_PAD.z);
const xlLamp=box(yardScene,XL_PAD.x,1.315,XL_PAD.z,.20,.09,.095,0xf2c56d);
box(yardScene,XL_PAD.x,.55,XL_PAD.z,.16,1.10,.16,0x465b55);
box(yardScene,XL_PAD.x,1.10,XL_PAD.z,.48,.37,.29,0x384f54);
box(yardScene,XL_PAD.x,1.08,XL_PAD.z-.165,.31,.17,.046,0xd5a659);
let xlReadyAt=0;
const xlUnlocked=()=>!!save.utilityBed&&!!save.depotPressXL;
const industryScene=new T.Group();industryScene.userData.exterior=true;scene.add(industryScene);
if(productionLayout.industry)for(const [zone,paint] of [[C_METAL,0x788582],[C_RESIDUE,0x7f8e85],[C_BULK,0x748887],[C_SERVICES,0x85928b]] as const){const r=zone.rect;const mark=box(industryScene,r.x+r.w/2,.010,r.z+r.d/2,r.w,.004,r.d,paint);mark.name=zone.name;mark.userData.floorPaint=true;}
const industryFloor=solid(60.55,-.2,7.66,25.13,.40,10.98,0x747e78);industryScene.add(industryFloor.mesh);
const industryGate=solid(INDUSTRY_GATE_X,2.65,GATE_Z,.30,5.3,5.2,0x596155);
depotScene.add(industryGate.mesh);gateSigns(depotScene,INDUSTRY_GATE_X,'INDUSTRIEHOF','UMSCHLAGLAGER');
laneDashes(industryScene,box,GATE_Z,industrySpineDashes(productionLayout.industry));
for(const z of [3.14,10.96])box(depotScene,INDUSTRY_GATE_X,2.65,z,.27,5.25,1.94,0x4b5957);
for(const z of [2.23,13.09])box(industryScene,60.55,.79,z,24.86,.12,.13,0x4d5b56);
for(const z of [2.23,13.09])for(let x=49;x<=73;x+=4)box(industryScene,x,.5,z,.14,1,.14,0x4d5b56);

box(industryScene,STEEL_BAY.x,productionLayout.industry?.015:-.001,STEEL_BAY.z,3,.006,3.2,0x637f56);
for(const z of [STEEL_BAY.minZ,STEEL_BAY.maxZ])box(industryScene,STEEL_BAY.x,productionLayout.industry?.020:.007,z,3,.006,.098,0xa6d28d);
const fiberLine=new ResidueLine<Scrap>(industryScene,box,'paper',FIBER_DOCK.x,FIBER_DOCK.z,0x4d789d);
const plasticLine=new ResidueLine<Scrap>(industryScene,box,'plastic',PLASTIC_DOCK.x,PLASTIC_DOCK.z,0x5e894b);
plaque(fiberLine.root,box,'PAPIER',0,.44,.724,.028);
plaque(plasticLine.root,box,'KUNSTSTOFF',0,.44,.724,.024);
const industrySupply=V(INDUSTRY_SUPPLY.x,1.02,INDUSTRY_SUPPLY.z);
box(industryScene,INDUSTRY_SUPPLY.x,.48,INDUSTRY_SUPPLY.z,.22,.96,.24,0x53645d);
box(industryScene,INDUSTRY_SUPPLY.x,1.02,INDUSTRY_SUPPLY.z,.47,.23,.45,0xd4b268);
let industryReady=0;
const industrialJobs=V(cSite.jobs.x,1.16,cSite.jobs.z);
box(industryScene,cSite.jobs.x,.56,cSite.jobs.z,.13,1.12,.14,0x4b5f57);
box(industryScene,cSite.jobs.x,1.17,cSite.jobs.z,1.22,.66,.20,0x365854);
for(const dx of [-.31,0,.31])box(industryScene,cSite.jobs.x+dx,1.04,cSite.jobs.z-.113,.20,.19,.027,0xc4b783);
const industrialJobsAimed=()=>!!save.industry&&aimed(industrialJobs,2.75);
box(industryScene,cSite.mix.x,productionLayout.industry?.015:-.001,cSite.mix.z,4.65,.006,4.30,0x776c54);
for(const dz of [-2.14,2.14])box(industryScene,cSite.mix.x,productionLayout.industry?.020:.006,cSite.mix.z+dz,4.67,.006,.09,0xe5b968);
if(productionLayout.industry){box(industryScene,CAR_ARRIVAL.x,.015,CAR_ARRIVAL.z,2.4,.004,2.4,0x8f805d);for(const z of [CAR_ARRIVAL.z-1.2,CAR_ARRIVAL.z+1.2])box(industryScene,CAR_ARRIVAL.x,.020,z,2.4,.004,.09,0xe5b968);fixedNameplate(industryScene,'WRACK',CAR_ARRIVAL.x,.025,CAR_ARRIVAL.z+1.02,1.5,.28,0,true);}
const carPressModel=new T.Group();industryScene.add(carPressModel);
const carPanel=V(CAR_PANEL.x,1.05,CAR_PANEL.z);
carPressModel.position.set(CAR_BAY.x,0,CAR_BAY.z);
box(carPressModel,0,.24,0,2.68,.48,2.64,0x4b5652);
for(const x of [-1.24,1.24]){
 box(carPressModel,x,1.46,0,.30,2.92,2.45,0x676951);
 box(carPressModel,x,.58,1.015,.32,.15,.47,0xe2b659);
}
box(carPressModel,0,2.94,0,2.80,.43,2.55,0x827147);
const carRam=box(carPressModel,0,2.60,0,2.23,.32,2.17,0x566362);
const carDrive=hydraulics(carPressModel,box,carRam,2.725,1);
heavyMachineDetails(carPressModel,box,'car');
const carConsole=new T.Group();industryScene.add(carConsole);
box(carConsole,CAR_PANEL.x,.52,CAR_PANEL.z,.22,1.04,.23,0x5c6253);
box(carConsole,CAR_PANEL.x,1.04,CAR_PANEL.z,.61,.25,.47,0x365a59);
box(carConsole,CAR_PANEL.x,1.19,CAR_PANEL.z,.29,.05,.23,0xe7b655);
const carBed=V(CAR_BAY.x,.68,CAR_BAY.z),CAR_BED_SURFACE=.484;
function positionCarLoad(wreck:Scrap,scale=1){
 const bounds=cargoBounds(wreck.mesh);
 wreck.mesh.scale.y=scale;wreck.mesh.rotation.set(0,0,0);
 wreck.mesh.position.set(carBed.x-(bounds.min.x+bounds.max.x)/2,CAR_BED_SURFACE-bounds.min.y*scale,carBed.z-(bounds.min.z+bounds.max.z)/2);
 return wreck.mesh.position.y+bounds.max.y*scale;
}
let carLoad:Scrap|null=null,carTime=0;
const CAR_CYCLE=3.40;
const craneCam=new T.PerspectiveCamera(62,1,.09,100);
const vehicleCameras=new VehicleCameras(),walkCameras=new WalkCameras();
const crane=new IndustrialCrane<Scrap>(industryScene,box,cSite.crane);
const cranePanel=crane.panel;

const carArt=new T.Group();carArt.name='Kfz-Presse · Kenney';carPressModel.add(carArt);
for(const x of [-1.24,1.24]){
 factoryModel(carArt,'structure-yellow-tall',x,.45,0,.43,2.34,.47,0,0xd39239);
 factoryModel(carArt,'warning-orange',x,.64,-1.23,.27,.65,.17,Math.PI,0xdf9349);
 factoryModel(carArt,'piston-square',x,.65,1.12,.31,1.95,.38,0,0xad7750);
}
factoryModel(carArt,'top-large-checkerboard',0,.484,0,2.47,.065,2.53,0,0x6e7174);
factoryModel(carArt,'conveyor-bars-stripe-high',0,2.94,0,2.86,.43,.76,0,0xb97936);

factoryModel(carConsole,'screen-panel-flat',CAR_PANEL.x,1.15,CAR_PANEL.z,.44,.2,.32,0,0x5b838a);

const industryArt=new T.Group();industryArt.name='Industriehof · Markierungen';industryScene.add(industryArt);
// Color the two work areas differently without drawing over either clear
// lane. All lines are above the terrain and below any material/vehicle.
for(const z of [STEEL_BAY.minZ,STEEL_BAY.maxZ]){
 box(industryArt,STEEL_BAY.x,productionLayout.industry?.026:.012,z,2.96,.006,.045,0x95dfba).userData.shell=true;
}
box(industryArt,STEEL_BAY.minX,productionLayout.industry?.020:.007,STEEL_BAY.z,.081,.006,3.12,0x82cfab).userData.shell=true;
for(const z of [CAR_BAY.z-1.65,CAR_BAY.z+1.65]){
 for(const dx of [-.93,-.33,.27,.87])box(industryArt,CAR_BAY.x+dx,productionLayout.industry?.025:.016,z,.36,.023,.105,0xf5ad4e).userData.shell=true;
}
for(const z of [1.75,13.62]){
 const near=z<7;
 verge(industryArt,60.55,-.18,z+(near?-1.36:1.36),24.8,.32,3.85,near?0x929f6e:0x879668);
 for(const x of [55.5,64.7,70.5]){
  box(industryArt,x,1.22,z+(near?-.19:.19),4.9,2.44,.18,0x607e83).userData.shell=true;
  factoryModel(industryArt,'structure-window-wide',x,.99,z,3.4,.90,.28,near?0:Math.PI,0x89a9b7);
  box(industryArt,x,2.48,z,5.02,.17,.53,0x535f70).userData.shell=true;
 }
}

// Separate loading/stock yards, not another delivery pile on the through road.
const freightHubs=LOGISTICS_BAYS.map((b,i)=>{
 const parent=i===0?yardScene:depotScene,r=b.rect;
 const root=new T.Group();root.name=b.name;parent.add(root);
 // Campus pavement is at .006; all paint is separated in height and
 // lies within the already solid district floor. No raised driving lip.
 const apron=box(root,r.x+r.w/2,.009,r.z+r.d/2,r.w,.004,r.d,0x718482);apron.name=b.name+' · Ladehof';apron.userData.floorPaint=true;
 const stockX=b.stock.x+.72,stockZ=b.stock.z+1.40;
 const stockPaint=box(root,stockX,.013,stockZ,2.7,.004,4.2,0x51676d);stockPaint.name=b.name+' · Materialfläche';stockPaint.userData.floorPaint=true;stockPaint.userData.floorPaintPass=.56;
 for(const z of [stockZ-2.10,stockZ+2.10])box(root,stockX,.017,z,2.7,.004,.09,0xf4ca70);
 for(const x of [stockX-1.35,stockX+1.35])box(root,x,.017,stockZ,.09,.004,4.2,0xf4ca70);
 // Loader pad is beside the stock, with a drive-out lane to the south/north.
 const bay=truckBay(root,b.park.x,b.park.z,2.55,4.2);
 for(const stripe of bay.stripes)stripe.position.y+=.014;
 fixedNameplate(root,'LADEN',b.park.x,.023,b.park.z-1.56,1.65,.44,0,true);
 fixedNameplate(root,'MATERIAL',stockX,.023,stockZ+1.76,2.0,.42,0,true);
 const laneEnd=b.park.z+Math.sign(b.approach.z-b.park.z)*2.1,laneLength=Math.abs(b.approach.z-laneEnd);
 const lanePaint=box(root,b.park.x,.010,(b.approach.z+laneEnd)/2,3.6,.004,laneLength,0x667d80);lanePaint.name='Ladehof · Zufahrt';lanePaint.userData.floorPaint=true;lanePaint.userData.floorPaintPass=.56;
 for(const side of [-1,1])box(root,b.park.x+side*1.74,.014,(b.approach.z+laneEnd)/2,.10,.004,laneLength,0xd8e0d9);
 const control=(p:{x:number,z:number},name:string)=>{
  box(root,p.x,.50,p.z,.28,1,.28,0x465b65);
  box(root,p.x,1.03,p.z,.70,.32,.44,0xd7b15e);
  fixedNameplate(root,name,p.x,1.03,p.z+.229,.62,.21,0);
  return V(p.x,1.03,p.z);
 };
 const panel=control(b.panel,i===0?'ANNAHME':'LADERAMPE'),xl=b.xl?control(b.xl,'XL-LIEFERUNG'):null;
 return {b,bay,root,panel,xl,park:V(b.park.x,0,b.park.z)};
});
const bulkLoader=new ClawStation<Scrap>(industryScene,box,{homeX:cSite.sofa.x,homeZ:cSite.sofa.z,parkX:cSite.bulkPark.x,parkZ:cSite.bulkPark.z},!productionLayout.industry);
const bulkReceiver=new ClawStation<Scrap>(depotScene,box,{homeX:bulkSite.home.x,homeZ:bulkSite.home.z,parkX:bulkSite.park.x,parkZ:bulkSite.park.z},!productionLayout.bulk);
let clawActive:ClawStation<Scrap>|null=null;
const bulkOrder=V(SOFA_ORDER.x,.84,SOFA_ORDER.z);
const bulkReceiving=V(bulkSite.receiving.x,.095,bulkSite.receiving.z);
const bulkDecor=new T.Group(),bulkPad=new T.Group();industryScene.add(bulkDecor);depotScene.add(bulkPad);
if(productionLayout.bulk){
 const r=BULK_PRODUCTION.rect;const mark=box(bulkPad,r.x+r.w/2,.010,r.z+r.d/2,r.w,.004,r.d,0x758785);mark.name='B · Sperrgutverladung';mark.userData.floorPaint=true;
 // North-south approach for the transporter, with work hazards marked
 // separately from the adjacent through road and the receiving pad.
 for(const x of [bulkSite.park.x-1.30,bulkSite.park.x+1.30])box(bulkPad,x,.018,bulkSite.park.z,.10,.005,3.6,0xe9c263);
 for(const z of [bulkSite.park.z-1.8,bulkSite.park.z+1.8])box(bulkPad,bulkSite.park.x,.018,z,2.6,.005,.10,0xe9c263);
 fixedNameplate(bulkPad,'ENTLADEN',bulkSite.park.x,.024,bulkSite.park.z+1.42,1.7,.32,0,true);
}
if(productionLayout.industry){
 for(const x of [cSite.bulkPark.x-1.3,cSite.bulkPark.x+1.3])box(bulkDecor,x,.018,cSite.bulkPark.z,.10,.005,3.6,0xe9c263);
 for(const z of [cSite.bulkPark.z-1.8,cSite.bulkPark.z+1.8])box(bulkDecor,cSite.bulkPark.x,.018,z,2.6,.005,.10,0xe9c263);
 fixedNameplate(bulkDecor,'BELADEN',cSite.bulkPark.x,.024,cSite.bulkPark.z+1.42,1.7,.32,0,true);
 box(bulkDecor,SOFA_SOURCE.x,.015,SOFA_SOURCE.z,2.8,.004,2.2,0x667d80);
 fixedNameplate(bulkDecor,'SPERRGUT',SOFA_SOURCE.x,.022,SOFA_SOURCE.z+1.02,1.7,.30,0,true);
}
box(bulkDecor,SOFA_ORDER.x,.42,SOFA_ORDER.z,.20,.84,.23,0x566b63);
box(bulkDecor,SOFA_ORDER.x,.91,SOFA_ORDER.z,.41,.20,.37,0xcaba73);
box(bulkPad,bulkSite.receiving.x,productionLayout.bulk?.013:-.001,bulkSite.receiving.z,2.86,.006,1.68,0x607e66);
for(const dx of [-1.40,1.40])box(bulkPad,bulkSite.receiving.x+dx,productionLayout.bulk?.017:.006,bulkSite.receiving.z,.08,.006,1.71,0xb5c77f);
const miniPanel=V(MINI_PANEL.x,1.02,MINI_PANEL.z);
box(industryScene,MINI_PANEL.x,.12,MINI_PANEL.z,1.24,.24,.80,0x535d54);
box(industryScene,MINI_PANEL.x,.60,MINI_PANEL.z,.93,1.04,.56,0x46655e);
box(industryScene,MINI_PANEL.x,1.24,MINI_PANEL.z,.98,.44,.52,0x5b8176);
box(industryScene,MINI_PANEL.x,1.24,MINI_PANEL.z+.275,.78,.27,.04,0x8bae88);
const mini=new SortMini(box,(cash,won)=>{
 save.cash+=cash;if(won)save.miniWins++;
 persist();sound.play(won?'tick_3':'tick_1',.66,0,won?1.28:.85);
});
const lineArt=buildCampus([yardScene,depotScene,industryScene],phys,fullHall);
const customersWorld=new T.Group();industryScene.add(customersWorld);buildCustomerWorld(customersWorld,box,solid,fullHall);
const empireCampusArt=new T.Group();industryScene.add(empireCampusArt);buildEmpireCampus(empireCampusArt,box,solid,fixedNameplate,fullHall);
// Restore real saved plant cycles and stock before the very first rendered frame.
function syncParkPlantVisuals(){for(const m of plantMaterials){const s=warehouse.plant(m),c=PLANTS[m];parkPlantMotion[m]?.(s.queue,s.firstLeft?1-s.firstLeft/c.firstSeconds:-1,s.raw,s.secondLeft?1-s.secondLeft/c.secondSeconds:-1,s.products,warehouse.residueHeld(m),warehouse.metalHeld(m),warehouse.energyHeld(m),!!s.energyJob);}}
// Stock and operating animations have their own saved timers. Showing the
// park must not advance them or display the default empty/idle scene.
function syncParkSavedVisuals(){
 syncParkPlantVisuals();
 parkWreckMotion?.(warehouse.dismantling,warehouse.dismantleLeft>0?1-warehouse.dismantleLeft/dismantleSeconds:0,warehouse.dismantleLeft>0);
 parkWoodMotion?.(warehouse.woodQueue,warehouse.woodLeft>0?1-warehouse.woodLeft/woodDismantleSeconds:-1,warehouse.woodRaw,warehouse.boardLeft>0?1-warehouse.boardLeft/woodBoardSeconds:-1,warehouse.woodBoards);
 parkPlasticMotion?.(parkPlastic.remaining('granulate')>0?1-parkPlastic.remaining('granulate')/PLASTIC_PROCESS.granulate.seconds:-1,parkPlastic.remaining('mold')>0?1-parkPlastic.remaining('mold')/PLASTIC_PROCESS.mold.seconds:-1,parkPlastic.granulate,parkPlastic.crates);
 parkStockMotion?.(stockroom.stock);
 const r=warehouse.research;parkResearchMotion?.(r.owned,r.active?.id??-1,r.active?1-r.active.left/RESEARCH[r.active.id].seconds:0);
 const c=warehouse.cycle;parkSortMotion?.(warehouse.sortingUsed,c?1-c.remaining/sortingSeconds(c.amount):0,!!c);
 for(let i=0;i<parkMotion.length;i++)parkMotion[i]?.(works.left[i]?1-works.left[i]/recipes[i].seconds:0,works.stock[3+i],works.left[i]>0);
}
if(save.industry)syncParkSavedVisuals();
if(!fullHall){freezeFixedParkDetails(customersWorld);freezeFixedParkDetails(empireCampusArt);}
// Reserved working van berth, separate from the manual receiving bay.
for(const side of [-1,1]){box(empireCampusArt,SHUTTLE_BERTH.x+side*2.6,.016,SHUTTLE_BERTH.z,.10,.018,2.7,0xf2d475);box(empireCampusArt,SHUTTLE_BERTH.x,.016,SHUTTLE_BERTH.z+side*1.35,5.2,.018,.10,0xf2d475);}
fixedNameplate(empireCampusArt,'WERKSFAHRER',SHUTTLE_BERTH.x,.029,SHUTTLE_BERTH.z-4,3.6,.65,0,true);
for(const [i,update] of parkMotion.entries()){const old=workMotion[i];workMotion[i]=(progress,stock,active=progress>0)=>{old?.(progress,stock,active);update(progress,stock,active);};}
buildCompactStorage([yardScene,depotScene,industryScene],fullHall);
const yardCorners=yardServiceCorners([yardScene,depotScene,industryScene],box,selectYardCorners(previousShift,GRID),fullHall);
const remoteFloodlights=[{parent:empireCampusArt,x:PARK_FLEET_LIGHT.x,z:PARK_FLEET_LIGHT.z,baseY:0,front:1,height:8.3},...PARK_PLOTS.filter(p=>p.status!=='parking'&&p.status!=='reserved').flatMap(p=>[-1,1].map(side=>({parent:empireCampusArt,x:p.building.x+p.building.w/2+side*11,z:p.building.z+p.building.d-1.5,baseY:(p.status==='office'?5.5:8.5)+.02,front:1}))),...CUSTOMER_SITES.flatMap(s=>s.buildings.map(b=>({parent:customersWorld,x:b.x,z:b.z+(s.z<s.roadZ?1:-1)*(b.d/2-1.2),baseY:b.h+.02,front:s.z<s.roadZ?1:-1})))];
const atmosphere=new Atmosphere(scene,skyDome,hemisphere,sun,[yardScene,depotScene,industryScene],fullHall,remoteFloodlights);
const updateWind=windPark(industryScene,fullHall);
const shutters=new Map([gate,depotGate,industryGate].map(door=>[door,new RollupGate(door.mesh)]));
function exitDoor(door:typeof gate,t:number){shutters.get(door)!.pose(t);}

function syncYard(){
 if(roadFleet)syncRoadFleet();
 yardScene.visible=!!save.yard;exitDoor(gate,save.yard?1:0);
 depotScene.visible=!!save.depot;exitDoor(depotGate,save.depot?1:0);
 industryScene.visible=!!save.industry;exitDoor(industryGate,save.industry?1:0);
 carPressModel.visible=carConsole.visible=!!save.carPress;
 bulkLoader.root.visible=bulkReceiver.root.visible=bulkDecor.visible=bulkPad.visible=!!save.bulkLicense;
 if(save.yard&&gate.body.world)phys.removeBody(gate.body);
 if(save.depot&&depotGate.body.world)phys.removeBody(depotGate.body);
 if(save.industry&&industryGate.body.world)phys.removeBody(industryGate.body);
 depotPressModel.visible=!!save.depotPress;
 depotPressReinforcement.visible=!!save.depotPressXL;
 depotPress.setExpanded(!!save.depotPressXL);
}
syncYard();
// Four ceiling slabs around a real opening. The interior sleeve goes
// upward through the opening and keeps roof paint and lights out of the
// material exit; the original ceiling never had a physics collider.
const ceilMinX=HALL.minX-.16,ceilMaxX=HALL.maxX+.16,ceilMinZ=HALL.minZ-.16,ceilMaxZ=HALL.maxZ+.16;
const holeMinX=CHUTE.x-CHUTE_CEILING.halfX,holeMaxX=CHUTE.x+CHUTE_CEILING.halfX;
const holeMinZ=CHUTE.z-CHUTE_CEILING.halfZ,holeMaxZ=CHUTE.z+CHUTE_CEILING.halfZ;
for(const [x0,x1,z0,z1] of [[ceilMinX,holeMinX,ceilMinZ,ceilMaxZ],[holeMaxX,ceilMaxX,ceilMinZ,ceilMaxZ],
 [holeMinX,holeMaxX,ceilMinZ,holeMinZ],[holeMinX,holeMaxX,holeMaxZ,ceilMaxZ]]){
 const slab=box(scene,(x0+x1)/2,HALL.height+.12,(z0+z1)/2,x1-x0,.24,z1-z0,0x8faec2);
 slab.userData.shell=true;slab.name='Hallendecke · Ausschnitt';
}
const chuteSleeve=new T.Group();chuteSleeve.name='Dachtrichter · oberer Materialschacht';scene.add(chuteSleeve);
for(const side of [-1,1]){
 box(chuteSleeve,CHUTE.x+side*(CHUTE_CEILING.halfX+.035),HALL.height+.445,CHUTE.z,.07,.41,CHUTE_CEILING.halfZ*2,0x253744);
 box(chuteSleeve,CHUTE.x,HALL.height+.445,CHUTE.z+side*(CHUTE_CEILING.halfZ+.035),CHUTE_CEILING.halfX*2,.41,.07,0x293c48);
}
box(chuteSleeve,CHUTE.x,HALL.height+.67,CHUTE.z,CHUTE_CEILING.halfX*2,.06,CHUTE_CEILING.halfZ*2,0x142934);
for(let z=-20;z<=20;z+=8){
 for(const [lo,hi] of clearRoofSpan(HALL.minX,HALL.maxX,z))box(scene,(lo+hi)/2,7.0,z,hi-lo,.29,.31,0x3c6971).name='Dachträger · Freispannung';
 if(Math.abs(z-CHUTE.z)<CHUTE_CEILING.clearZ)for(const side of [-1,1]){
  // Bridge the visible cut-beam end to the outer ceiling flange, outside
  // the opening and above the moving release. No dangling beam ends.
  box(scene,CHUTE.x+side*2.18,7.12,z,.59,.13,.28,0x395966).name='Dachträger · Anschluss';
 }

}
for(const z of [-18,-8,3,14,22])for(const x of [-33.17,10.04]){
 box(scene,x,3.61,z,.34,7.10,.36,0x427783);
}
// Visual-only hall kit. All collision bodies and interaction anchors stay put.
const hallDecor=new T.Group();hallDecor.name='Starthalle · Kenney';scene.add(hallDecor);
for(const z of [HALL.minZ+.25,HALL.maxZ-.25]){
 box(hallDecor,floorX,.75,z,hallWidth,1.5,.10,0x367d79).userData.shell=true;
 box(hallDecor,floorX,1.555,z,hallWidth,.11,.11,0xe1b25f).userData.shell=true;
}
const props=factoryModel.bind(null,hallDecor);
for(const x of [-5.57,2.99])props('cone',x,0,-6.89,.32,.52,.32,.1,0xfa964e);
const intake=new Intake();
const intakeTarget=V(INTAKE.x,.38,intakeRow), paperTarget=V(PAPER_BIN.x,.77,PAPER_BIN.z);
const roofFeedArt=new RoofFeedArt(scene,box,intakeRow);
const roofAutoTarget=V(INTAKE.x+1.60,.66,intakeRow);
const roofAutoArt=new IndustrialControl(scene,roofAutoTarget.x,roofAutoTarget.z,box,'TRICHTER AUTO',true);
const roofAutoSwitch=roofAutoArt.root;roofAutoSwitch.visible=!!save.chuteAuto;roofAutoArt.set(!!save.chuteAutoOn,0,true);
const chuteExtension=roofFeedArt.extension;chuteExtension.visible=!!save.chuteUpgrade;
for(let i=0;i<8;i++){
 const a=i*Math.PI/4;
 const stripe=box(scene,CHUTE.x+Math.cos(a)*3.1,.013,CHUTE.z+Math.sin(a)*3.1,1.10,.021,.08,0xa99c65);
 stripe.rotation.y=-a-Math.PI/2;
}
const cartonStationArt=new T.Group();cartonStationArt.name='Kartonstation';scene.add(cartonStationArt);
const cx=PAPER_BIN.x,cz=PAPER_BIN.z;
for(const side of [-1,1]){
 if(side>0){
  box(cartonStationArt,cx+side*.71,.39,cz,.13,.78,1.18,0x0057ae);
  box(cartonStationArt,cx+side*.705,.789,cz,.17,.035,1.21,0x77b6d5);
 }else{
  // Outlet to the paper compactor: open above the belt, framed by two jambs.
  box(cartonStationArt,cx-.71,.27,cz,.13,.54,1.18,0x0057ae);
  for(const edge of [-1,1]){
   box(cartonStationArt,cx-.71,.66,cz+edge*.51,.13,.24,.16,0x0057ae);
   box(cartonStationArt,cx-.705,.789,cz+edge*.51,.17,.035,.18,0x77b6d5);
  }
 }
 for(const edge of [-1,1])factoryModel(cartonStationArt,'structure-short',cx+side*.70,.018,cz+edge*.51,.17,.28,.16,0,0x385f80);
}
plaque(cartonStationArt,box,'KARTON',cx,.52,cz+.639,.026);
for(const side of [-1,1])box(cartonStationArt,cx+side*.61,.42,cz+.625,.092,.72,.07,0x59dcff);
box(cartonStationArt,cx,.16,cz,1.46,.32,1.13,0x2e5877);
// Raised moving feed deck meets the actual roller top and supports the queue.
box(cartonStationArt,cx,.68375,cz,1.29,.0575,.96,0x577c93);
box(cartonStationArt,cx,.41,cz+.55,1.35,.70,.12,0x008cff);
box(cartonStationArt,cx,.769,cz+.55,1.38,.038,.15,0x54dcff);
// Rear low sill and corner cheeks receive the sorter lip without a belt
// appearing to pass through an opaque wall.
box(cartonStationArt,cx,.295,cz-.55,1.35,.47,.12,0x008cff);
for(const side of [-1,1]){
 box(cartonStationArt,cx+side*.55,.66,cz-.55,.23,.24,.12,0x008cff);
 box(cartonStationArt,cx+side*.55,.768,cz-.55,.25,.038,.15,0x54dcff);
}
factoryModel(cartonStationArt,'top-large-checkerboard',cx+.95,.014,cz,.28,1,1.36,0,0xa17640);
starterCartonDetails(cartonStationArt,box,cx,cz,fullHall);

const press=new T.Group();press.position.set(0,0,-6.2);scene.add(press);
let hopper=new T.Group();press.add(hopper);
const piston=new T.Group();press.add(piston);
box(piston,0,0,0,1.54,.23,1.24,0xffbd48);
const shaft=hydraulicCylinder(press,0,2.25,0,.32,.4,0xb7d5df);
box(press,0,2.37,0,.55,.18,.54,0x273d54);
box(press,0,2.28,0,.43,.07,.44,0x829ca7);
box(piston,0,.14,0,.48,.08,.44,0x42586b);
box(piston,0,-.075,.625,1.52,.06,.02,0x23354a);
for(let i=-3;i<=3;i++)box(piston,i*.20,.023,.628,.094,.115,.018,0x2c3d49).rotation.z=-.42;
const pressBed=.78;
// Output keeps every original object's silhouette. The temporary display
// is not an additional stock item: payout still consumes the original load.
const pressBale=new T.Group();pressBale.name='Metallpresse · verdichtetes Produkt';press.add(pressBale);pressBale.visible=false;
let pressBaleUntil=0;
const pressBaleBodies:P.Body[]=[];
function clearPressBaleBodies(){for(const b of pressBaleBodies)phys.removeBody(b);pressBaleBodies.length=0;}
function clearPressBale(){pressBale.visible=false;pressBale.clear();clearPressBaleBodies();pressBaleUntil=0;}
function showPressBale(f:number){
 const ready=f>=.63&&load.length>0&&load.every(s=>s.material==='metal');
 pressBale.visible=ready;
 if(!ready){clearPressBaleBodies();return;}
 if(pressBale.children.length!==load.length){
  pressBale.clear();clearPressBaleBodies();
  for(const s of load)pressBale.add(s.mesh.clone(true));
 }
 for(const [i,s] of load.entries()){
  const visual=pressBale.children[i];
  visual.position.copy(s.mesh.position).sub(press.position);
  visual.quaternion.copy(s.mesh.quaternion);visual.scale.copy(s.mesh.scale);
  visual.visible=true;s.mesh.visible=false;
  // The paid product stays on the bed briefly; its physical contact
  // envelope follows each real compressed silhouette, not the raw shape.
  // These static output bodies are never stock or a pickup target.
  const bounds=new T.Box3().setFromObject(visual,true),size=bounds.getSize(V()),center=bounds.getCenter(V());
  let body=pressBaleBodies[i],shape=body?.shapes[0] as P.Box|undefined;
  if(!body||!shape||Math.abs(shape.halfExtents.x-size.x/2)>.0001||Math.abs(shape.halfExtents.y-size.y/2)>.0001||Math.abs(shape.halfExtents.z-size.z/2)>.0001){
   if(body)phys.removeBody(body);
   body=new P.Body({mass:0,position:new P.Vec3(center.x,center.y,center.z),shape:new P.Box(new P.Vec3(size.x/2,size.y/2,size.z/2))});
   pressBaleBodies[i]=body;phys.addBody(body);
  }else if(Math.hypot(body.position.x-center.x,body.position.y-center.y,body.position.z-center.z)>.0001){
   body.position.set(center.x,center.y,center.z);body.aabbNeedsUpdate=true;
  }
 }
}

const lamps=Array.from({length:7},()=>box(press,0,0,0,.11,.055,.035,0x1b3545));
const beacon=box(press,0,0,0,.155,.19,.155,0x315365);
const sparks=Array.from({length:16},(_,i)=>{
 const bit=box(press,0,0,0,.012,.012,.05,i%2?0xffb030:0xffef81);
 bit.visible=false;return bit;
});
let impactAge=1,pressResult=0,pressFault=0;
function moveJaw(y:number){
 piston.position.y=y;
 const low=y+.16;
 shaft.position.y=(low+2.29)/2;shaft.scale.y=2.29-low;
}
moveJaw(1.99);
// Fixed pivot and a separate moving handle. Only accepted actions pull it.
let reachArm:T.Group|undefined,reachTime=1;
const movingHandles=new Map<T.Group,number>();
function makeLever(parent:T.Object3D,x:number,y:number,z:number,yaw=0,scale=1){
 const mount=new T.Group(),arm=new T.Group();
 mount.position.set(x,y,z);mount.rotation.y=yaw;mount.scale.setScalar(scale);parent.add(mount);
 box(mount,0,0,-.09,.27,.25,.17,0x192f42);
 box(mount,0,0,0,.31,.115,.115,0xffba35);
 mount.add(arm);arm.name='Schalthebel';arm.rotation.x=.28;
 box(arm,0,.235,0,.079,.49,.079,0xcee5e9);
 box(arm,0,.49,0,.36,.15,.145,0xff551d);
 const stripe=box(arm,0,.49,.075,.19,.055,.012,0xffeb94);
 stripe.name='Grifflicht';
 for(const sign of [-1,1])box(arm,sign*.167,.49,0,.035,.158,.15,0x283946);
 return mount;
}
function pullLever(mount:T.Group,manual=true){
 const arm=mount.getObjectByName('Schalthebel') as T.Group;
 movingHandles.set(arm,0);
 if(manual&&mount.getWorldPosition(V()).distanceTo(camera.position)<3.6&&handMode()&&!carried(1)){
  reachArm=arm;reachTime=0;
 }
}
function animateHandles(dt:number){
 for(const [arm,age] of movingHandles){
  const t=age+dt;
  (arm.getObjectByName('Grifflicht') as T.Mesh).material=mat(t<.45?0x55ffd4:0xffeb94);
  if(age<.17&&t>=.17)emit('tick_3',arm.getWorldPosition(V()),.78,.69);
  if(age<.69&&t>=.69)emit('tick_1',arm.getWorldPosition(V()),.49,1.21);
  const stroke=T.MathUtils.smoothstep(t,0,.17)-T.MathUtils.smoothstep(t,.38,.72);
  arm.rotation.x=.28+1.62*stroke-(t>.72&&t<.86?.075*Math.sin((t-.72)*Math.PI/.14):0);
  if(t>=.86)movingHandles.delete(arm);else movingHandles.set(arm,t);
 }
}
const lever=makeLever(press,0,0,0);
const paperLever=makeLever(cartonStationArt,cx+.69,.81,cz+.66);
const depotLever=makeLever(depotPressModel,-1,.94,-.81,Math.PI);
const carLever=makeLever(carPressModel,carPanel.x-CAR_BAY.x,1.08,carPanel.z-CAR_BAY.z+.26);
const fiberLever=makeLever(industryScene,FIBER_DOCK.x+.83,.88,FIBER_DOCK.z+.8);
const plasticLever=makeLever(industryScene,PLASTIC_DOCK.x-.83,.88,PLASTIC_DOCK.z-.8,Math.PI);
const dockLevers=lines.map(l=>makeLever([yardScene,depotScene,industryScene][l.tier],l.dock.x-2.5,1.045,l.dock.z+.29,0,.66));
// Immutable coloured parts share a draw call. Keep interactive parts separate.
const batchPaint=new T.MeshLambertMaterial({color:0xffffff});
function batchBoxes(group:T.Object3D,exclude:T.Object3D[]=[],stable=false){
 if(!fullHall)return;
 const parts=group.children.filter(m=>m instanceof T.Mesh&&m.geometry===cube&&m.visible&&!exclude.includes(m)) as T.Mesh<T.BoxGeometry,T.MeshLambertMaterial>[];
 if(parts.length<3)return;
 // The static decorative groups previously batched overlapping surfaces
 // without eliminating coincident faces. Do not alter animated mechanisms.
 if(stable){
  const boxes=parts.map(part=>{part.updateMatrix();return {matrix:part.matrix.clone(),color:part.material.color.clone()};});
  parts.forEach(part=>group.remove(part));
  stableBoxBatch(group,cube,boxes,'Außenanlage · entflackerte Bauteile');
  return;
 }
 const batch=new T.InstancedMesh(cube,batchPaint,parts.length);
 parts.forEach((part,i)=>{
  part.updateMatrix();batch.setMatrixAt(i,part.matrix);batch.setColorAt(i,part.material.color);
  group.remove(part);
 });
 group.add(batch);
}
const pressLight=box(press,0,0,0,.14,.10,.05,0x607783);
const pressVisualHeight=()=>3.34+save.size*.45+save.speed*.17+(save.auto?.35:0);
function showHopper(){
 hopper.traverse(part=>{if(part instanceof T.InstancedMesh)part.dispose();else if(part instanceof T.Mesh){if(part.userData.nominalBoxes)part.geometry.dispose();else if(part.userData.display&&(part.name.startsWith('Maschinenschild · ')||part.name==='Hydraulik · Instrumentenplatte')){(part.material as T.MeshBasicMaterial).map?.dispose();(part.material as T.Material).dispose();part.geometry.dispose();}}});
 press.remove(hopper);hopper=new T.Group();press.add(hopper);
 const width=1.84+save.size*.55,depth=1.56+save.size*.36;
 // Keep the lever on the right edge as the hopper grows.
 const panelX=width/2+.18;
 const frontZ=depth/2;
 box(hopper,0,.70,0,width-.14,.16,depth-.11,0x273e52);
 box(hopper,0,.69,frontZ+.073,1.12,.11,.045,0x172635);
 lamps.forEach((m,i)=>m.position.set((i-3)*.144,.69,frontZ+.1));
 const crown=pressVisualHeight();
 if(crown<3.35){
  box(hopper,width/2,3.045,frontZ-.14,.24,.13,.25,0x243f58);
  beacon.position.set(width/2,3.195,frontZ-.14);
  box(hopper,width/2,3.31,frontZ-.14,.18,.045,.18,0x253749);
 }else{
  // Upgrade the real machine structure, not merely its badge. The ram
  // and unchanged intake remain below a progressively taller power stack.
  const power=new T.Group();power.name='Metallpresse · Ausbau '+(save.size+save.speed+(save.auto?1:0));hopper.add(power);
  const roof=crown-.19,base=3.06,h=roof-base;
  box(power,0,3.12,0,width*.78,.16,depth*.72,0x344b55);
  for(const side of [-1,1])for(const z of [-depth*.26,depth*.26]){
   box(power,side*width*.36,base+h/2,z,.16+save.size*.04,h,.16+save.size*.04,0x72848b);
   box(power,side*width*.36,base+.10,z,.24,.12,.24,0x354b55);
  }
  box(power,0,roof-.075,0,width*.87,.15,depth*.76,save.auto?0x009b92:0xe49a33);
  const main=hydraulicCylinder(power,0,base+h/2,0,.38+save.size*.11,Math.max(.10,h),0x718a96);main.name='Ausbau · zentrale Hochdruckhydraulik';
  for(const side of [-1,1])if(save.size||save.auto){const cyl=hydraulicCylinder(power,side*width*.22,base+h/2,0,.17+save.size*.045,Math.max(.08,h-.10),0x546c79);cyl.name='Ausbau · Druckspeicher';}
  if(save.speed){for(const side of [-1,1])box(power,side*width*.29,base+h*.58,depth*.20,.22,.14+.07*save.speed,.22,0xd8a54b);}
  if(save.auto)box(power,0,base+h*.50,depth*.27,width*.29,Math.min(.38,h*.55),.20,0x1f525a).name='Ausbau · Automation';
  beacon.position.set(width*.35,crown-.095,depth*.21);
 }
 box(hopper,panelX,.045,frontZ-.11,.46,.09,.36,0x1e3749);
 lever.position.set(panelX,.88,depth/2+.21);
 box(hopper,panelX,.47,depth/2-.11,.42,.82,.32,0x263e4e);
 box(hopper,panelX,.66,depth/2+.06,.36,.49,.10,0xf59619);
 box(hopper,panelX,.82,depth/2+.12,.25,.21,.12,0x253847);
 box(hopper,panelX,.49,depth/2+.12,.22,.16,.05,0x152536);
 pressLight.position.set(panelX,.49,depth/2+.15);
 const capColor=save.auto?0x009b92:0xff5c23;
 box(hopper,0,.145,0,width+.14,.29,depth+.06,0x294759);
 box(hopper,0,.45,0,width,.34,depth,0x416778);
 // The vertical portal frames the same load opening without changing its hitbox.
 for(const side of [-1,1]){
  const x=side*(width/2-.04);
  box(hopper,x,1.59,.12,.19,1.72,.22,0xff8916);
  box(hopper,x,1.95,.25,.21,.52,.08,0xffc339);
  box(hopper,x,1.15,.25,.21,.15,.08,0x183648);
  factoryModel(hopper,save.auto?'structure-yellow-high':'structure-yellow-medium',x,.03,-depth*.21,.26,2.46,depth*.48,0,0xe6a755);
  box(hopper,x,.13,-depth*.16,.36,.23,depth*.77,0x355466);
  box(hopper,x,2.39,-depth*.19,.29,.20,depth*.52,0x355466);
 }
 // Rear feed aperture: a framed opening above the bed, not a solid
 // panel that clips the incoming rollers and scrap.
 const opening=1.08,rear=-depth*.48,flank=(width-.12-opening)/2;
 for(const side of [-1,1]){
  box(hopper,side*(opening+flank)/2,1.55,rear,flank,1.92,.18,0x1a3446);
  box(hopper,side*.57,1.45,rear-.085,.065,1.15,.08,0xe6aa48);
 }
 box(hopper,0,.70,rear,opening,.22,.18,0x355466);
 box(hopper,0,2.295,rear,opening,.43,.18,0x1a3446);
 box(hopper,0,2.045,rear-.085,1.18,.065,.08,0xe6aa48);
 box(hopper,0,2.55,0,width+.24,.22,depth,capColor);
 factoryModel(hopper,'machine-fortified',0,2.62,-.04,width*.82,.45,depth*.79,0,0x688bc3);

 for (const x of [-width/2,width/2])box(hopper,x,.82,0,.14,.36,depth,0x68a5a7);
 box(hopper,0,.74,depth/2,width,.19,.12,0xff931a);
 starterPressDetails(hopper,box,width,depth,!!save.auto,save.speed,fullHall);
 plaque(hopper,box,'METALL',0,.46,depth/2+.08,.034);

 piston.scale.set(width/1.84,1,depth/1.56);
 if(save.speed)box(hopper,-width*.38,2.78,0,.48+save.speed*.17,.26,.48,0xc1803a);
 if(save.auto){
  box(hopper,width*.52,1.30,.25,.31,.55,.33,0x355466);
 }
 batchBoxes(hopper);
}
showHopper();
batchBoxes(cartonStationArt);
for(const group of [yardScene,depotScene,industryScene,arrivalArt,depotArt,industryArt,carConsole,bulkPad,bulkDecor,depotPressReinforcement])
 batchBoxes(group,[xlLamp,depotGate.mesh,industryGate.mesh,outFloor.mesh,depotFloor.mesh,industryFloor.mesh],true);
batchBoxes(depotPressModel,[depotJaw]);
batchBoxes(carPressModel,[carRam]);
for(const line of [fiberLine,plasticLine])batchBoxes(line.root,[line.ram]);
const viewmodel=new T.Group();camera.add(viewmodel);viewmodel.userData.hand=true;viewmodel.position.set(0,-.26,-.62);
// View-only PPE and magnet housing: never participates in aiming or physics.
const gloves:T.Group[]=[],gloveFingers:T.Group[]=[],armSleeves:T.Mesh[]=[];
for(const side of [-1,1]){
 const {arm,fingers,sleeveLink}=playerGlove(viewmodel,side);
 gloves.push(arm);gloveFingers.push(fingers);armSleeves.push(sleeveLink);
}
const workingGlove=gloves[1];
const walkAvatar=new WalkAvatar(scene,box);
// Presentation-only arm actions. The selected item belongs to the hand on the
// input event, not at an animation callback. Rapid clicks can safely interrupt
// the visual reach, and left/right action timelines have no shared state.
type HandAction={kind:'grab'|'put',age:number,start:T.Vector3,startX:number,startZ:number,startF:number,reach:T.Vector3,origin?:T.Vector3,rotation?:T.Quaternion,item?:Scrap};
const handActions:(HandAction|undefined)[]=[undefined,undefined],lastCarried:(Scrap|undefined)[]=[undefined,undefined];
const handRest=(side:Hand)=>V(side===0?-.285:.285,-.10,.05);
const twoHanded=(item:Scrap|undefined)=>!!item&&item.volume>1;
const handCarryRest=(side:Hand,item:Scrap|undefined)=>{
 if(!twoHanded(item))return handRest(side);
 const sign=side===0?-1:1,halfWidth=types[item!.kind].size[0]*.5;
 // The palms meet the lower sides of the same centrally carried prop.
 return V(sign*(halfWidth+.032),-.13,-.12);
};
function beginHandAction(side:Hand,kind:'grab'|'put',item?:Scrap){
 const arm=gloves[side],sign=side===0?-1:1;
 if(side===1)reachArm=undefined;
 let reach=V(sign*(twoHanded(item)?.24:.10),.13,-.27);
 if(kind==='grab'&&item){
  // Project the actual selected mesh into the near-field arm workspace.
  // This retains the target direction without telescoping an arm 2.5 metres.
  const local=viewmodel.worldToLocal(item.mesh.position.clone());
  const factor=.90/Math.max(.90,.62-local.z);
  reach=V(T.MathUtils.clamp(local.x*factor,-.24,.24)+sign*(twoHanded(item)?.24:.075),
   T.MathUtils.clamp((local.y+viewmodel.position.y)*factor-viewmodel.position.y,-.20,.28),-.28);
 }
 handActions[side]={kind,age:0,start:arm.position.clone(),startX:arm.rotation.x,startZ:arm.rotation.z,startF:gloveFingers[side].rotation.x,reach,
  origin:item?.mesh.position.clone(),rotation:item?.mesh.quaternion.clone(),item};
}
function animateHandActions(dt:number){
 for(const side of [0,1] as const){
  const arm=gloves[side],fingers=gloveFingers[side],sign=side===0?-1:1;arm.rotation.y=0;
  const heldItem=carried(side),previous=lastCarried[side],both=twoHanded(heldItem);
  const rest=handCarryRest(side,heldItem),restX=both?-.25:-.14,restZ=sign*(both?.68:-.19);
  if(previous&&!heldItem&&handMode())beginHandAction(side,'put',previous);
  lastCarried[side]=heldItem;
  if(!handMode()||(side===1&&reachArm))handActions[side]=undefined;
  const action=handActions[side];
  const grip=heldItem&&handMode()?-.31:0;
  if(!action){
   arm.position.copy(rest);arm.rotation.x=restX;arm.rotation.z=restZ;fingers.rotation.x=grip;
   continue;
  }
  action.age+=dt;
  const t=action.age,grab=action.kind==='grab',peak=grab?.135:.105,end=grab?.37:.31;
  const outward=T.MathUtils.smoothstep(t,0,peak),returning=T.MathUtils.smoothstep(t,peak+.045,end);
  arm.position.copy(action.start).lerp(action.reach,outward).lerp(rest,returning);
  arm.rotation.x=T.MathUtils.lerp(T.MathUtils.lerp(action.startX,.17,outward),restX,returning);
  arm.rotation.z=T.MathUtils.lerp(T.MathUtils.lerp(action.startZ,sign*(twoHanded(action.item)?.65:-.44),outward),restZ,returning);
  const close=T.MathUtils.smoothstep(t,.04,peak),release=T.MathUtils.smoothstep(t,peak+.055,end);
  fingers.rotation.x=T.MathUtils.lerp(T.MathUtils.lerp(action.startF,grab?-.55:.12,close),grip,release);
  // The physics body is already securely carried. Only its render mesh
  // follows the glove during the brief contact/lift, never target selection.
  if(grab&&action.item===heldItem&&heldItem&&!heldItem.gone&&!both){
   const follow=arm.position.clone().sub(rest).applyQuaternion(camera.quaternion);
   const handSpot=V().copy(heldItem.body.position as any).add(follow);
   const contact=T.MathUtils.smoothstep(t,.045,peak+.04);
   heldItem.mesh.position.copy(action.origin!).lerp(handSpot,contact);
   heldItem.mesh.quaternion.copy(action.rotation!).slerp(new T.Quaternion().copy(heldItem.body.quaternion as any),contact);
  }
  if(t>=end){handActions[side]=undefined;arm.position.copy(rest);arm.rotation.x=restX;arm.rotation.z=restZ;fingers.rotation.x=grip;}
 }
 // Two hands share one item and one visual transform. Never apply the
 // independent single-hand mesh path twice (which would favor the last arm).
 const item=held.find(s=>twoHanded(s)),action=handActions[0];
 if(item&&action?.kind==='grab'&&action.item===item&&!item.gone){
  const follow=gloves[0].position.clone().sub(handCarryRest(0,item))
   .add(gloves[1].position.clone().sub(handCarryRest(1,item))).multiplyScalar(.5).applyQuaternion(camera.quaternion);
  const handSpot=V().copy(item.body.position as any).add(follow);
  const contact=T.MathUtils.smoothstep(action.age,.045,.175);
  item.mesh.position.copy(action.origin!).lerp(handSpot,contact);
  item.mesh.quaternion.copy(action.rotation!).slerp(new T.Quaternion().copy(item.body.quaternion as any),contact);
 }
}
function connectArmSleeves(){
 // Keep an extended glove visually connected to the sleeve at screen edge.
 for(const side of [0,1] as const){
  const arm=gloves[side],link=armSleeves[side],sign=side===0?-1:1;
  link.visible=arm.position.distanceToSquared(handRest(side))>.003;
  if(!link.visible)continue;
  const wrist=V(0,-.045,.24).applyQuaternion(arm.quaternion).add(arm.position),elbow=V(sign*.34,-.255,.39);
  const delta=wrist.clone().sub(elbow);
  link.position.copy(elbow).lerp(wrist,.5);link.quaternion.setFromUnitVectors(V(0,0,1),delta.clone().normalize());
  link.scale.set(.145,.135,Math.max(.02,delta.length()+.055));
 }
}
function animateReach(dt:number){
 if(!reachArm)return;
 reachTime+=dt;
 const t=reachTime;
 const strength=handMode()&&!carried(1)?T.MathUtils.smoothstep(t,0,.12)-T.MathUtils.smoothstep(t,.24,.56):0;
 const local=viewmodel.worldToLocal(reachArm.localToWorld(V(0,.49,.06)));
 // Keep the first-person hand inside the near field, aligned with the grip.
 const factor=.78/Math.max(.78,.62-local.z);
 workingGlove.position.set(.285,-.10,.05).lerp(V(T.MathUtils.clamp(local.x*factor,-.31,.48),
  T.MathUtils.clamp((local.y-.255)*factor+.22,-.18,.32),-.09),strength);
 workingGlove.rotation.x=-.14+.29*strength;
 workingGlove.rotation.z=-.19-.58*strength;
 if(t>=.56)reachArm=undefined;
}
// Long industrial magnetic collector with a rear control grip and a
// distinct low forward support rail. The hands hold separate real grip
// surfaces instead of squeezing both palms onto the small housing.
const device=new T.Group();device.name='Handmagnet';device.position.set(.08,.025,-.115);device.scale.setScalar(1.26);viewmodel.add(device);device.visible=false;
box(device,0,.048,-.118,.145,.119,.403,0x344755).name='Magnet · Hauptgehäuse';
box(device,0,-.046,.040,.076,.152,.108,0x2c3b43).name='Magnet · Hintergriff';
box(device,0,-.096,.040,.091,.026,.122,0x485b64);
box(device,0,-.029,-.225,.114,.060,.155,0x354b54).name='Magnet · Vordergriff';
for(let z=-.278;z<=-.175;z+=.026)box(device,0,-.060,z,.116,.012,.012,0x63777b);
box(device,0,.117,.020,.126,.057,.118,0x50636e);
for(const side of [-1,1]){
 box(device,side*.077,.062,-.291,.034,.104,.144,0xe89839);
 box(device,side*.078,.048,-.353,.038,.064,.04,0x404a54);
 box(device,side*.074,.059,-.120,.012,.061,.075,0x66868f);
}
const magnetFace=factoryModel(device,'crane-magnet',0,.055,-.285,.146,.097,.120,0,0x66868f);
magnetFace.rotation.x=-Math.PI/2;
factoryModel(device,'piston-thin-round',0,.107,-.050,.061,.109,.056,0,0x596d77).rotation.x=-Math.PI/2;
box(device,0,.116,-.139,.097,.023,.078,0x2a3740);
// Palm-centre datums sit outside the physical grips so the fingers wrap
// inward with the left palm under the front rail and right on the rear.
const magnetGripDatums=[V(-.058,-.077,-.225),V(.076,-.043,.043)];
for(const [i,p] of magnetGripDatums.entries()){const grip=new T.Object3D();grip.name=i?'Magnet · rechter Griffpunkt':'Magnet · linker Stützpunkt';grip.position.copy(p);device.add(grip);}
const statusOff=mat(0xd99d46),statusOn=mat(0x62ebbd);
const magnetStatus=box(device,0,.130,-.143,.068,.009,.037,0xd99d46);
const magnetStageLights=Array.from({length:3},(_,i)=>box(device,(i-1)*.028,.115,-.074,.015,.008,.021,0xeec26d));
const coilBoost=new T.Group(),powerBoost=new T.Group();device.add(coilBoost,powerBoost);
coilBoost.name='Magnet II · Zusatzspulen';powerBoost.name='Magnet III · Hochleistungspaket';
for(const side of [-1,1]){
 box(coilBoost,side*.093,.045,-.045,.036,.085,.095,0x426171);
 for(let j=0;j<3;j++)box(coilBoost,side*.115,.045,-.073+j*.028,.008,.082,.015,0xc78a3e);
 box(powerBoost,side*.095,.105,-.045,.034,.034,.095,0x293c48);
 box(powerBoost,side*.096,.125,-.045,.026,.006,.07,0x65c8ab);
}
coilBoost.visible=powerBoost.visible=false;
const upgradeScreen=V(-9.25,1.53,0.66), tabletSpawn=V(-7.88,0,1.98);
box(scene,-9.53,.75,.66,.25,1.5,.42,0x475654);
box(scene,-9.33,.11,.66,.73,.22,1.1,0x435351);
box(scene,-9.52,1.53,.66,.35,1.27,2.13,0x263e46);
box(scene,-9.327,1.56,.66,.045,1.075,1.915,0x427878);
const mainUpgradeFace=mainUpgradeDisplay(scene);
box(scene,-9.29,.966,-.17,.022,.045,.16,0x97d598);
function tabletMesh(host:T.Object3D,scale:number){
 const t=new T.Group();host.add(t);t.scale.setScalar(scale);
 box(t,0,.043,0,.57,.086,.37,0x352e2b);
 box(t,0,.092,0,.482,.025,.286,0x65b7a9);
 tabletDisplay(t);
 return t;
}
const groundTablet=tabletMesh(scene,1.12);groundTablet.position.copy(tabletSpawn);groundTablet.visible=false;
const carriedTablet=tabletMesh(viewmodel,.71);carriedTablet.position.set(0,-.04,-.10);
carriedTablet.rotation.x=.59;carriedTablet.visible=false;
let tabletHeld=false;
const pets=new PetRescue(scene,box,camera,(x,z)=>yardInside(x,z,!!save.yard,.38,!!save.depot,!!save.industry)&&
 obstacles.allows(x,z,.36)&&bulkPile.height(x,z)<.09);
const rats=new RatSystem(scene);rats.setTrap(!!save.trapCrafted,null);
// Share the exact existing cage artwork; the viewmodel clone has no body,
// no inventory ownership and is hidden while the real trap is deployed.
const carriedTrap=rats.trapModel.clone(true);carriedTrap.name='Getragene Lebendfalle';carriedTrap.visible=false;carriedTrap.scale.setScalar(.53);viewmodel.add(carriedTrap);
const equipmentMotion=new EquipmentMotion();
const suctionArt=vacuumTool(viewmodel,box);suctionArt.root.visible=false;
const equipmentModels={magnet:device,tablet:carriedTablet,trap:carriedTrap,vacuum:suctionArt.root};
function selectedEquipment():ToolSlot{return vacuumEquipped()?'vacuum':tool?'magnet':tabletHeld?'tablet':toolInventory.selectedTool==='trap'&&!rats.trapPlacement?'trap':null;}
function animateEquipment(dt:number){
 // The logical tool selection remains synchronous for existing gameplay,
 // saves and touch commands. This is only the visual pocket gesture.
 if(held.length||pets.carrying||activeRig()||utility.driving||roadDriving()||cart.pushing||buildingBelt){
  equipmentMotion.reset(null);for(const model of Object.values(equipmentModels))model.visible=false;return;
 }
 const {item,level}=equipmentMotion.advance(selectedEquipment(),dt);
 for(const [key,model] of Object.entries(equipmentModels))model.visible=key===item&&level>.025;
 if(!item)return;
 const model=equipmentModels[item],ready=T.MathUtils.smoothstep(level,0,1),lower=1-ready;
 // Keep long industrial tools at the low-right working position instead
 // of pointing the rear housing straight into the player's eye. The geometry
 // and physical grip datums rotate together; interaction rays stay unchanged.
 const longTool=item==='magnet'||item==='vacuum';
 const base=item==='vacuum'?V(.18,-.07,-.19):item==='magnet'?V(.19,-.043,-.18):item==='tablet'?V(0,-.04,-.10):V(0,-.16,-.18);
 model.position.copy(base).addScaledVector(V(.27,-.53,.21),lower);
 model.rotation.set((item==='tablet'?.59:item==='trap'?.08:longTool?-.12:0)+lower*.37,(longTool?.24:0)+lower*.22,(longTool?-.04:0)-lower*.27);
 model.updateMatrix();
 const targets=item==='vacuum'?[V(-.093,-.105,-.16),V(.087,-.105,.15)]:item==='magnet'?magnetGripDatums.map(p=>p.clone()):item==='tablet'?[V(-.29,.018,.12),V(.29,.018,.12)]:[V(-.36,.17,.09),V(.36,.17,.09)];
 for(const side of [0,1] as const){
  const arm=gloves[side],sign=side===0?-1:1;
  const facing=item==='vacuum'?(side===0?.69:-.68):item==='magnet'?(side===0?1.92:-1.33):sign*-.50;
  arm.rotation.set(-.14+lower*.30,sign*.12+lower*.16,facing-lower*.22);
  const anchor=targets[side].applyMatrix4(model.matrix);
  // Palm centre is the physical grip datum, rather than the arm group
  // origin. Both hands remain with the prop through the entire gesture.
  arm.position.copy(anchor).sub(V(0,-.002,-.044).applyQuaternion(arm.quaternion));
  gloveFingers[side].rotation.x=item==='magnet'||item==='vacuum'?-.62:-.45;
 }
}
type Mode='loose'|'hand'|'magnet'|'inbin'|'rat'|'cart'|'belt'|'utility'|'depotPress'|'dockPress'|'crane'|'carPress'|'industryFiber'|'industryPlastic'|'claw'|'collector'|'helper'|'buffer';
type Hand=0|1;
type Scrap={sack?:VacuumCounts;sackTab?:T.Mesh;rare?:1|2;ratRecovered?:true;directSorted?:boolean;slide?:{x:number,z:number,until:number},roof?:boolean,pileSupport?:number,hand?:Hand,material:Material,kind:number,mesh:T.Group,body:P.Body,mode:Mode,mass:number,value:number,volume:number,since:number,soundAt:number,gone:boolean,auto?:boolean,forkRouted?:boolean,builtRouted?:boolean};
const cart=new Cart<Scrap>(scene,box);cart.root.visible=!!save.cart;cart.sync();
const sorter=new Sorter<Scrap>(scene,box);sorter.root.visible=!!save.belt;
const robots:SmallCollector<Scrap>[]=[];
function syncFleet(){
 while(robots.length<Math.max(1,save.collector)){
  const bot=new SmallCollector<Scrap>(scene,box,robots.length,fullHall);
  // A previous purchase may still be passing through the new parking spot.
  for(let row=0;row<6&&robots.some(other=>other.point.distanceTo(bot.point)<1.5);row++){
   bot.position(8.7,-14-row*1.6,0,0);
  }
  batchBoxes(bot.cart.children[0]);robots.push(bot);
 }
 for(const bot of robots){bot.root.visible=bot.id<save.collector;bot.upgrades={rack:!!save.collectorRack,heavy:!!save.collectorHeavy,drive:!!save.collectorDrive,reach:!!save.collectorReach};}
}
syncFleet();
const collector=robots[0];
const collectorPanel=V(COLLECTOR_CONTROL.x,.99,COLLECTOR_CONTROL.z);
const collectorArt=new IndustrialControl(collector.root,collectorPanel.x,collectorPanel.z,box,'SAMMLER AUTO',true);collectorArt.set(!!save.collectorOn,0,true);

const helper=new YardHelper<Scrap>(scene,box);
const helperDesk=new T.Group();yardScene.add(helperDesk);
const helperPanel=V(HELPER_PANEL.x,.92,HELPER_PANEL.z);
box(helperDesk,helperPanel.x,.45,helperPanel.z,.19,.90,.19,0x495b58);
box(helperDesk,helperPanel.x,.91,helperPanel.z,.60,.21,.30,0xdfad56);
helper.root.visible=helperDesk.visible=!!save.helper;
const builtBelts=new ConveyorBuild(scene,box,batchBoxes);
const helperFeedPoint=V(3*GRID,.04,-5*GRID);
const helperFeedMark=new T.Group();helperFeedMark.position.copy(helperFeedPoint);scene.add(helperFeedMark);
helperFeedMark.visible=!!save.helper&&!!save.bandbau;
for(const side of [-1,1]){
 box(helperFeedMark,side*.67,0,0,.08,.022,1.36,0xf0b660);
 box(helperFeedMark,0,0,side*.67,1.35,.022,.08,0xf0b660);
}
const beltBuffers=new Map<BeltCell,{queue:Scrap[];readyAt:number}>();
const beltPropelled=new Set<Scrap>();
const workbench=new T.Group();scene.add(workbench);workbench.visible=!!(save.bandbau||save.trap);
const benchTarget=V(WORKBENCH.x,.87,WORKBENCH.z);
box(workbench,WORKBENCH.x,.84,WORKBENCH.z,1.74,.16,.92,0x81725d);
for(const sx of [-1,1])for(const sz of [-1,1])box(workbench,WORKBENCH.x+sx*.70,.40,WORKBENCH.z+sz*.31,.105,.80,.105,0x55676b);
box(workbench,WORKBENCH.x,.97,WORKBENCH.z-.25,.65,.13,.21,0x8f9c97);
let buildingBelt=false,beltVariant:0|BeltVariant=0,beltPlan:0|1|2=0;
const firstBeltPlan:BeltCell[]=[[3,-5,3],[2,-5,3],[1,-5,3],[0,-5,2]];
const mixedBeltPlan:BeltCell[]=[[3,-5,3],[2,-5,3],[1,-5,3],[0,-5,2,1],[-1,-5,3],[-2,-5,2],[-2,-4,3]];
const activeBeltPlan=()=>beltPlan===2?mixedBeltPlan:firstBeltPlan;
function makePlanMarkers(steps:BeltCell[],mixed=false){
 return steps.map(([x,z,dir,variant],i)=>{
  const marker=new T.Group();scene.add(marker);
  marker.position.set(x*GRID,.035,z*GRID);marker.rotation.y=-dir*Math.PI/2;marker.visible=false;
  const color=!mixed||i>3?0x83c3e9:0xf2c66d;
  for(const side of [-1,1]){
   box(marker,side*.60,.03,0,.068,.028,1.43,color);
   box(marker,side*.115,.051,-.30,.075,.038,.38,color).rotation.y=-side*.63;
  }
  box(marker,0,.046,.09,.105,.028,.68,color);
  if(isBranch(variant)){
   box(marker,variant*.26,.050,0,.49,.025,.11,0x83c3e9);
   for(const side of [-1,1])box(marker,variant*.45,.051,side*.115,.38,.038,.075,0x83c3e9).rotation.y=side*variant*.63;
  }
  return marker;
 });
}
const planMarkers=makePlanMarkers(firstBeltPlan);
const mixedPlanMarkers=makePlanMarkers(mixedBeltPlan,true);



const awardSign=new T.Group();awardSign.position.set(-7.28,1.8,HALL.minZ+.24);scene.add(awardSign);
box(awardSign,0,0,0,.81,.53,.10,0x826549);
box(awardSign,0,0,.062,.68,.40,.036,0xcaab65);
for(const x of [-.18,-.06,.06,.18])box(awardSign,x,.053,.092,.066,.082,.026,0x64523d);
box(awardSign,0,-.073,.092,.18,.14,.026,0x64523d);
const productionAward=new T.Group();
productionAward.position.set(upgradeScreen.x+.035,2.39,upgradeScreen.z);
productionAward.rotation.y=Math.PI/2;scene.add(productionAward);
box(productionAward,0,0,-.055,1.35,.26,.09,0xd7ad58);
plaque(productionAward,box,'MEISTER',0,0,0,.027);
function syncAwards(){
 awardSign.visible=hasBadge(save,2);productionAward.visible=hasBadge(save,PRODUCTION_BADGE);cart.setTray(hasBadge(save,3));
}
syncAwards();
const utility=new Utility<Scrap>(scene,box);utility.model.visible=!!save.utility;utility.setBed(!!save.utilityBed);utility.setPickup(!!save.pickupMode);
roadArt([outFloor.mesh,depotFloor.mesh,industryFloor.mesh],
 [utility.model,crane.carrier,bulkLoader.carrier,bulkReceiver.carrier],[yardScene,depotScene,industryScene],fullHall);
const paperLine=new PaperLine<Scrap>(scene,paperTarget,box);
const cartonControl=V(-5.98,.88,-5.12),cartonAutoArt=new IndustrialControl(scene,cartonControl.x,cartonControl.z,box,'KARTON AUTO',true);
const cartonSwitch=cartonAutoArt.root;cartonSwitch.visible=!!save.cartonAuto;cartonAutoArt.set(!!save.cartonAutoOn,0,true);
// Static axis-aligned walls, including removable gates and campus buildings.
// Keep the normal contact solver for motion, correct residual penetration only.
const barriers=phys.bodies.filter(b=>b.type===P.Body.STATIC&&b.shapes.length===1&&
 b.shapes[0] instanceof P.Box&&b.position.y>0&&b.quaternion.w===1);
for(const wall of barriers)wall.updateAABB();
type Terminal=ReturnType<typeof terminal>&{labels:Partial<Record<UpgradeKey,string>>,recipe?:number,gauge?:ReturnType<typeof meter>};
const terminals:Terminal[]=[];
function stationScreen(parent:T.Object3D,x:number,z:number,yaw:number,name:string,labels:Terminal['labels'],recipe?:number){
 const t:Terminal={...terminal(parent,x,z,yaw,name),labels,recipe};
 if(labels.size||labels.cartonAuto||labels.belt||labels.depotPress||labels.carPress)
  t.gauge=meter(t.face.parent!,0,2.025);
 terminals.push(t);
}
const back=Math.PI,west=-back/2;
// A coherent service gallery replaces scattered upgrade pedestals.
// The central starter screen and existing operating levers stay accessible.
const SERVICE_ROWS=[-18.4,-20.4,-16.4,-22];
const serviceClear=(z:number)=>{
 // Respect existing player-built conveyor routes and parked equipment.
 // A heavily customised hall can retain its previous terminal positions.
 for(let i=0;i<9;i++){
  const x=i*2-8;
  if(previousShift?.belts?.some(c=>Math.abs(c[0]*GRID-x)<1.05&&Math.abs(c[1]*GRID-z)<1.05))return false;
  for(const p of [previousShift?.cart,previousShift?.tablet,previousShift?.player])if(p&&Math.abs(p[0]-x)<1.1&&Math.abs(p[1]-z)<1.1)return false;
  if(previousShift?.items.some(p=>p[0]==='loose'&&Math.abs(p[2]-x)<.75&&Math.abs(p[4]-z)<.65))return false;
 }
 return true;
};
const serviceZ=previousServiceRow!==undefined?previousServiceRow:SERVICE_ROWS.find(serviceClear)??null;
function serviceScreen(i:number,old:[number,number,number],name:string,labels:Terminal['labels']){
 if(serviceZ===null)stationScreen(scene,...old,name,labels);
 else stationScreen(scene,i*2-8,serviceZ,0,name,labels);
}
serviceScreen(0,[-1.22,-5.02,0],'Metallpresse',{size:'Volumen',speed:'Tempo',auto:'Automatik'});
serviceScreen(1,[-5.27,-5.34,0],'Kartonband',{cartonAuto:'Automatik'});
serviceScreen(2,[5.9,7.65,back],'Dachtrichter',{chuteUpgrade:'Durchsatz',chuteAuto:'Automatik'});
serviceScreen(3,[5.6,-8.2,0],'Sortierband',{belt:'Bauen'});
serviceScreen(4,[8.25,-8.5,0],'Sammler',{collector:'Roboter',collectorRack:'Doppelablage',collectorHeavy:'Schwerlastfahrwerk',collectorDrive:'Fahrmotor',collectorReach:'Greifarm'});
serviceScreen(5,[-7.5,-7.8,0],'Förderband',{bandbau:'Werkbank'});
serviceScreen(6,[-9.23,-1.12,-west],'Werkzeuge',{magnet:'Magnetstärke',tablet:'Tablet'});
serviceScreen(7,[9.35,1.8,west],'Rollwagen',{cart:'Kaufen'});
serviceScreen(8,[-7.9,9.22,back],'Gully',{trap:'Lebendfalle'});
if(serviceZ!==null){
 box(scene,0,.013,serviceZ,18.4,.008,1.9,0x929d9a).userData.shell=true;
}
stationScreen(yardScene,16.72,10,back,'Fuhrpark',{utility:'Transporter',pickup:'Pickup',utilityBed:'Ladefläche'});
stationScreen(yardScene,13.46,10,back,'Hofhelfer',{helper:'Einstellen',helperRack:'Doppelgriff',helperBoots:'Arbeitsausrüstung',helperHandling:'Schnellgriff',helperDispatch:'Nachschubplanung'});
stationScreen(depotScene,productionLayout.depot?depotMachine.x+1.7:33.55,productionLayout.depot?depotMachine.z-.2:9.55,back,'Lagerpresse',{depotPress:'Bauen',depotPressXL:'XL'});
stationScreen(industryScene,productionLayout.industry?CAR_PANEL.x+1.3:71.18,CAR_PANEL.z,back,'Kfz-Presse',{carPress:'Bauen'});
stationScreen(industryScene,productionLayout.industry?MINI_PANEL.x+1.15:60.86,MINI_PANEL.z,0,'Sortierspiel',{miniUpgrade:'Tempo'});
stationScreen(industryScene,productionLayout.industry?SOFA_ORDER.x+1.2:56.12,SOFA_ORDER.z,back,'Sperrgut',{bulkLicense:'Krallenkräne'});
stationScreen(scene,GATE_X-.58,3.45,west,'Hof A · Anlieferhof',{yard:'Hof A öffnen'});
stationScreen(yardScene,DEPOT_GATE_X-.5,3.45,west,'Umschlaglager',{depot:'Öffnen'});
stationScreen(depotScene,INDUSTRY_GATE_X-.5,3.45,west,'Industriehof',{industry:'Öffnen'});
recipes.forEach((r,i)=>{
 const zone=Math.max(0,i-1),a=districts[zone].islands[i===1?1:0];
 stationScreen([yardScene,depotScene,industryScene][zone],a.x+7,i===2?a.z-.34:a.z+a.d+.34,i===2?back:0,r.building,{},i);
});
stationScreen(industryScene,220,-1,west,'Windpark',{},4);
for(const t of PARK_TERMINALS)stationScreen(industryScene,t.x,t.z,0,recipes[t.recipe].building,{},t.recipe);
const yardTerminal=terminals.find(t=>t.labels.yard)!;
const displayFor=(key:UpgradeKey)=>terminals.find(t=>t.labels[key])!.gauge!;
const pressMeter=displayFor('size'),paperMeter=displayFor('cartonAuto'),beltMeter=displayFor('belt');
const depotMeter=displayFor('depotPress'),carMeter=displayFor('carPress');
const fiberMeter=meter(fiberLine.root,0,2.21,.53),plasticMeter=meter(plasticLine.root,0,2.21,.53);
function refreshMeters(){
 pressMeter.show(volume,capacity(),!!cycle);
 paperMeter.show(paperLine.load.length,paperLine.capacity,paperLine.running);
 beltMeter.show(sorter.volume,save.belt?sorter.capacity:0,sorter.moving,sorter.blocked);
 depotMeter.show(depotPress.volume,save.depotPress?depotPress.capacity:0,depotPress.running);
 carMeter.show(save.carPress&&loadedWreck()?1:0,save.carPress?1:0,carTime>0);
 fiberMeter.show(fiberLine.queue.length,fiberLine.capacity,fiberLine.running);
 plasticMeter.show(plasticLine.queue.length,plasticLine.capacity,plasticLine.running);
}
// Small, fixed, physically mounted names only where there was no existing
// machine plaque or terminal. Primary press labels and gauges stay on-site.
fixedNameplate(scene,'UPGRADES',-9.299,2.036,.66,1.67,.19,Math.PI/2);
fixedNameplate(scene,'SERVICE · UPGRADES',0,3.15,HALL.minZ+.23,9.0,.85);
fixedNameplate(scene,'ANLIEFERUNG · MATERIALSORTIERUNG',HALL.minX+.23,3.2,6,9.4,.82,Math.PI/2);
// The east-wall upright at z=-8 protrudes to x=9.87; mount the
// whole processing board on its inner face rather than behind the steel.
box(scene,HALL.maxX-.51,3.2,-6.5,.08,.88,6.06,0x2f444b).name='Verarbeitungsschild · Trägerplatte';
for(const z of [-9.28,-3.72])box(scene,HALL.maxX-.30,3.2,z,.37,.13,.20,0x53646a).name='Verarbeitungsschild · Wandhalter';
fixedNameplate(scene,'VERARBEITUNG',HALL.maxX-.56,3.2,-6.5,6.0,.82,-Math.PI/2);
fixedNameplate(workbench,'WERKBANK',WORKBENCH.x,.84,WORKBENCH.z+.465,1.25,.12);
fixedNameplate(helperDesk,'HELFER',helperPanel.x,.91,helperPanel.z-.154,.54,.16,Math.PI);
fixedNameplate(helperFeedMark,'ÜBERGABE',0,.019,.36,1.14,.24,0,true);
fixedNameplate(yardScene,'AUFTRÄGE',JOB_BOARD.x,1.19,JOB_BOARD.z+.083,.98,.36,0);
fixedNameplate(yardScene,'FAHRZEUG',fleetPanel.x,.92,fleetPanel.z-.079,.48,.18,Math.PI);
fixedNameplate(depotScene,'LIEFERUNG',DEPOT_PANEL.x,.91,DEPOT_PANEL.z-.154,.36,.13,Math.PI);
fixedNameplate(yardScene,'ANLIEFERUNG',yReceive.x,1.03,yReceive.z+.215,.58,.19,0);
fixedNameplate(yardScene,'XL-LIEFERUNG',XL_PAD.x,1.19,XL_PAD.z-.150,.42,.13,Math.PI);
fixedNameplate(industryScene,'LIEFERUNG',INDUSTRY_SUPPLY.x,1.02,INDUSTRY_SUPPLY.z+.229,.43,.15);
fixedNameplate(industryScene,'AUFTRÄGE',cSite.jobs.x,1.28,cSite.jobs.z-.114,1.06,.22,Math.PI);
fixedNameplate(industryScene,'SORTIEREN',MINI_PANEL.x,1.24,MINI_PANEL.z+.299,.77,.25);
fixedNameplate(bulkDecor,'SPERRGUT',SOFA_ORDER.x,.91,SOFA_ORDER.z+.19,.38,.15);
fixedNameplate(industryScene,'STAHL',STEEL_BAY.x,productionLayout.industry?.027:.005,STEEL_BAY.z,1.07,.40,0,true);
fixedNameplate(customersWorld,'AUSSENLAGER',SATELLITE_PANEL.x,1.38,SATELLITE_PANEL.z-.338,.66,.18,Math.PI);
fixedNameplate(customersWorld,'AUFTRÄGE',ROAD_DISPATCH.x+.406,1.37,ROAD_DISPATCH.z,.49,.18,Math.PI/2);
fixedNameplate(customersWorld,'AUFTRÄGE',ROAD_DISPATCH.x-.406,1.37,ROAD_DISPATCH.z,.60,.24,-Math.PI/2);
fixedNameplate(customersWorld,'AUFTRÄGE',ROAD_DISPATCH.x,1.37,ROAD_DISPATCH.z+.326,.68,.26,0);
fixedNameplate(customersWorld,'AUFTRÄGE',ROAD_DISPATCH.x,1.37,ROAD_DISPATCH.z-.326,.68,.26,Math.PI);
for(const s of CUSTOMER_ROAD_SIGNS)mountedNameplate(customersWorld,box,s.name,s.x,s.z,s.base,s.y,s.w,s.h,s.yaw);
for(const site of CUSTOMER_SITES){
 const b=site.buildings[0],north=site.z<site.roadZ;
 const gable=site.id==='residential'||site.id==='farm',eave=gable?b.h-Math.min(1.45,b.h*.28):b.h;
 fixedNameplate(customersWorld,site.name.toUpperCase(),b.x,eave-.41,b.z+(north?1:-1)*(b.d/2+.022),Math.min(gable?6.5:9,b.w-.4),.72,north?0:Math.PI);
}
fixedNameplate(bulkPad,'SPERRGUT',bulkSite.receiving.x,productionLayout.bulk?.022:.005,bulkSite.receiving.z,1.24,.35,0,true);
const obstacles=new Obstacles(phys);
const outdoorDecorBodies=[...PARK_SERVICE_PROPS,...CUSTOMER_DECOR];
function fitObstacles(){
 obstacles.clear();
 const add=obstacles.add.bind(obstacles);
 for(const f of HALL_SERVICE_FIXTURES)add(f.x,f.z,f.w,f.d,f.h,undefined,true,false,f.h,0,f.bottom);
 for(const f of floorDecor)add(f.x,f.z,f.w,f.d,f.h);
 for(const f of WEST_SERVICES)add(f.x,f.z,f.w,f.d,f.h,undefined,true,false,f.h,0,f.bottom);
 if(save.industry){for(const f of PARK_ROOF_SIGN_BODIES)add(f.x,f.z,f.w,f.d,f.h,undefined,true,false,f.h,0,f.bottom);for(const b of [...CUSTOMER_FOOTPRINTS,...PARK_BUILDINGS,...outdoorDecorBodies,...PARK_MACHINES,...PARK_OUTPUT_BINS,...PARK_PROCESS_BINS,PARK_SORT_MACHINE,...PARK_PLASTIC_MACHINES,PARK_WRECK_MACHINE,...PARK_WOOD_MACHINES,...PARK_WOOD_RACKS,...PARK_PLANT_SOLIDS,PARK_RESEARCH_BENCH,PARK_RESEARCH,PARK_STOCKROOM,...PARK_STOCK_RACKS])add(b.x,b.z,b.w,b.d,b.h);for(const o of [ROAD_DISPATCH,SATELLITE_PANEL,...SATELLITE_RACKS,...CUSTOMER_SIGN_POSTS,PARK_OFFICE,PARK_RECEIPT,PARK_STORAGE,PARK_SORT,PARK_PLASTIC,PARK_WRECK,PARK_WOOD,PARK_WORKSHOP,PARK_FLEET_PANEL,PARK_SERVICE_PANEL,PARK_FUEL_PUMP])add(o.x,o.z,o.w,o.d,o.h);add(PARK_FLEET_LIGHT.x,PARK_FLEET_LIGHT.z,PARK_FLEET_LIGHT.w,PARK_FLEET_LIGHT.d,PARK_FLEET_LIGHT.h);for(const b of CUSTOMER_SIGN_BOARDS)add(b.x,b.z,b.w,b.d,b.h,undefined,true,false,b.h,0,b.bottom);}
 for(const f of yardCorners)if(save[f.sector.key])add(f.x,f.z,f.w,f.d,f.h);
 for(const prop of [...storageFootprints,...compactStorageFootprints])if(save[prop.sector.key])add(prop.x,prop.z,prop.w,prop.d,prop.height);
 for(const t of terminals)if(t.parent.visible){
  const stand=t.face.parent!,side=Math.abs(stand.rotation.y)===Math.PI/2;
  add(stand.position.x,stand.position.z,side?.22:.84,side?.84:.22,1.75,undefined,false);
 }
 for(const d of docks)if(save[d.sector.key]){
  for(const side of [-1,1]){add(d.x+side*3,d.z,.54,.74,5.3);add(d.x+side*2.5,d.z,.5,.5,1.35);}
  for(const f of dockPressPlan(d).bodies)add(f.x,f.z,f.w,f.d,f.h,undefined,true,false,f.h,0,f.bottom);
 }
 const feeder=(x:number,z:number,w:number,d:number,h:number,walk=h)=>add(x,z,w,d,h,undefined,true,true,walk);
 feeder(0,-6.2,2+save.size*.55,1.62+save.size*.36,.78,pressVisualHeight());
 add(1.1+save.size*.275,-5.53+save.size*.18,.42,.36,.97);
 feeder(cx,cz,1.56,1.25,.78);feeder(cx-2.27,cz,3,.91,.65);
 add(-9.44,.66,.5,2.13,2.16);
 add(intakeTarget.x,intakeTarget.z,.50,.37,1.0);

 for(const x of [-5.57,2.99])add(x,-6.89,.32,.32,.52);
 if(save.bandbau||save.trap)add(WORKBENCH.x,WORKBENCH.z,1.74,.92,.91);
 if(save.cartonAuto)add(cartonControl.x,cartonControl.z,.50,.37,1.0);
 if(save.chuteAuto)add(roofAutoTarget.x,roofAutoTarget.z,.50,.37,1.0);
 if(save.belt){
  sorter.fitPress(save.size);
  feeder(.44,-8.68,9.2,.78,.89);feeder(-4,-7.74,1.14,1.64,.87);
  feeder(.62,-8.32,1.3,.78,.89);
  const end=pressBack(save.size),begin=-8.1;
  feeder(0,(begin+end)/2,1.02,end-begin,.89);
 }
 if(save.collector){
  add(collectorPanel.x,collectorPanel.z,.51,.37,1.11);
  for(const bot of robots)add(0,0,1.03,1.13,.69,bot.cart);
 }
 if(save.helper){add(helperPanel.x,helperPanel.z,.6,.3,1);add(0,0,.61,.48,1.84,helper.root,false);}
 if(save.cart)add(0,0,1.11,1.48,.65,cart.root);
 if(save.utility){
  const long=!!save.utilityBed&&!save.pickupMode,w=long?1.88:1.64,end=long?1.98:1.31;
  // Cabin and loading deck are distinct, reachable volumes rather than
  // one short block. Keep the crane's separate real bed surface and
  // scripted loads intact (these are kinematic walking/traffic proxies).
  add(0,0,w,1.35,1.74,utility.model,false,false,1.74,-.635);
  add(0,0,w,end-.04,.735,utility.model,false,false,.735,(end+.04)/2);
 }
 if(save.depot)add(DEPOT_PANEL.x,DEPOT_PANEL.z,.36,.30,.92);
 if(save.depotPress)add(depotMachine.x,depotMachine.z,2.39,1.60,.85,undefined,true,false,save.depotPressXL?depotPressXLHeight:2.63);
 if(save.industry){
  for(const dock of [FIBER_DOCK,PLASTIC_DOCK])add(dock.x,dock.z,1.92,1.63,.8,undefined,true,false,1.95);
  add(industrySupply.x,industrySupply.z,.47,.45,1.14);add(industrialJobs.x,industrialJobs.z,1.22,.24,1.5);
  add(MINI_PANEL.x,MINI_PANEL.z,1.1,.77,1.46);add(0,0,2.24,2.98,1.8,crane.carrier,false);
 }
 if(save.carPress){
  add(CAR_PANEL.x,CAR_PANEL.z,.61,.47,1.21);
  add(CAR_BAY.x,CAR_BAY.z,2.68,2.64,.484);
  for(const side of [-1,1])add(CAR_BAY.x+1.24*side,CAR_BAY.z,.30,2.45,2.92);
 }
 if(save.bulkLicense){
  for(const rig of [bulkLoader,bulkReceiver])add(0,0,2.24,2.98,1.8,rig.carrier,false);
  add(SOFA_ORDER.x,SOFA_ORDER.z,.41,.37,1.01);
 }
 for(const hub of freightHubs)if(save[hub.b.sector])for(const p of [hub.panel,hub.xl])if(p)add(p.x,p.z,.70,.44,1.24);
 if(save.yard){
  add(JOB_BOARD.x,JOB_BOARD.z,1.06,.24,1.665);
  add(yReceive.x,yReceive.z,yReceive.w,yReceive.d,yReceive.h);
  add(fleetPanel.x,fleetPanel.z,.52,.19,1.045);
  if(save.industry&&empire.roadLicense)add(roadUtilityPanel.x,roadUtilityPanel.z,.19,.52,1.045);
  add(XL_PAD.x,XL_PAD.z,.48,.39,1.29);
 }
 // Constructed conveyor modules are physical too. Cargo travelling
 // from the belt wears the existing special collision group, so its
 // original routing and transfer logic is not obstructed by the deck.
 if(save.bandbau)for(const c of builtBelts.data){
  const x=c[0]*GRID,z=c[1]*GRID,turn=c[2]%2!==0,a=-c[2]*Math.PI/2,co=Math.cos(a),si=Math.sin(a);
  const part=(u:number,v:number,w:number,d:number,h:number)=>feeder(x+u*co+v*si,z-u*si+v*co,turn?d:w,turn?w:d,h);
  if(c[3]===BUFFER){
   part(0,0,1.18,1.20,.265);
   for(const side of [-1,1])part(side*.53,0,.11,1.16,.49);
  }else{
   part(0,0,.79,GRID-.045,BELT_SURFACE);
   for(const side of [-1,1]){
    if(c[3]===side)for(const v of [-.586,.586])part(side*.36,v,.082,.315,.34);
    else part(side*.36,0,.082,GRID-.055,.34);
   }
   if(isBranch(c[3]))part(c[3]*.58,0,.425,.74,BELT_SURFACE);
  }
 }
 for(const {vehicle:v} of parkedFleet)if(v.model.visible)add(v.model.position.x,v.model.position.z,v.spec.width,v.spec.depth,v.spec.seatY+.55);
 if(roadFleet?.model.visible){
  const spec=roadFleet.spec;
  add(0,0,spec.width,spec.depth,spec.seatY+.55,roadFleet.model,true);
  if(roadFleet.phase!=='idle'){
   const reach=spec.reach+2.2;
   add(0,0,spec.width,reach,1.15,roadFleet.model,true,false,1.15,spec.depth/2+reach/2);
  }
 }
 if(autoFleet?.model.visible)add(0,0,autoFleet.spec.width,autoFleet.spec.depth,autoFleet.spec.height,autoFleet.model,true);
 if(dispatchFleet?.model.visible)add(0,0,dispatchFleet.spec.width,dispatchFleet.spec.depth,dispatchFleet.spec.height,dispatchFleet.model,true);
 if(dispatchFleet2?.model.visible)add(0,0,dispatchFleet2.spec.width,dispatchFleet2.spec.depth,dispatchFleet2.spec.height,dispatchFleet2.model,true);
 if(shuttleFleet?.model.visible)add(0,0,shuttleFleet.spec.width,shuttleFleet.spec.depth,shuttleFleet.spec.height,shuttleFleet.model,true);
 obstacles.sync();
}
fitObstacles();
for(const group of [workbench,helperDesk,helperFeedMark])batchBoxes(group);
let cartonReadyIn=.45;
const items:Scrap[]=[];
const looseContacts=new LooseContacts();
// Keep rat cargo indices stable. Reuse only slots retired by the yard machines.
const retiredSlots:number[]=[];
// Long sessions must not retain every processed object. Preserve live rat IDs
// by reusing only gone indices; harvest old press/rat/crafting retirements in
// batches once the small working set reaches its high-water mark.
const SCRAP_SLOT_LIMIT=STREAM_LIMIT*2;
function allocateScrapSlot(){
 if(!retiredSlots.length&&items.length>=SCRAP_SLOT_LIMIT){
  for(let i=items.length-1;i>=0;i--)if(items[i].gone)retiredSlots.push(i);
 }
 while(retiredSlots.length){
  const slot=retiredSlots.pop()!;
  if(items[slot]?.gone)return slot;
 }
 return undefined;
}
const shadeLoose=fullHall?contactShadows(scene,STREAM_LIMIT):null;
const types=[
 {size:[.22,.24,.23],color:0xa16a4b,mass:.65,value:5,vol:1},
 {size:[.37,.14,.28],color:0x9aaaad,mass:1,value:6,vol:1},
 {size:[.52,.26,.25],color:0x617a84,mass:1.7,value:8,vol:2},
 {size:[.70,.65,.62],color:0xb2b0a0,mass:7,value:21,vol:6},
 {size:[.84,.30,.52],color:0x687f78,mass:4,value:13,vol:3},
 {size:[.32,.15,.28],color:0xb58a5a,mass:.32,value:4,vol:1},
 {size:[.28,.36,.27],color:0x477d97,mass:.30,value:0,vol:1},
 {size:[.36,.044,.27],color:0xd8d9bb,mass:.16,value:3,vol:1},
 {size:[1.62,.63,1.04],color:0x786c55,mass:24,value:70,vol:36},
 {size:[1.91,.86,1.05],color:0x647c75,mass:29,value:70,vol:36},
 {size:[1.41,.62,.96],color:0x8a6253,mass:20,value:70,vol:36},
 {size:[1.73,.77,.88],color:0x8f6760,mass:29,value:BULK_GOODS[0].fee,vol:BULK_GOODS[0].volume},
 {size:[.92,.84,.83],color:0x75678a,mass:19,value:BULK_GOODS[1].fee,vol:BULK_GOODS[1].volume},
 {size:[.95,1.14,.69],color:0x9b825e,mass:32,value:BULK_GOODS[2].fee,vol:BULK_GOODS[2].volume},
 {size:[.72,.63,.63],color:0x202629,mass:1.8,value:0,vol:2}
];
const bulkPile=new BulkPile(scene,types.slice(0,6),!(renderer instanceof SimpleRenderer));
let chutePending=0,nextPileWave=0;
const scrapBodies=new WeakSet<P.Body>();
const scrapBounds=new Map<number,T.Box3>();
function clearSurfaces(s:Scrap){
 const b=s.body,p=b.position,v=b.velocity;
 if(b.aabbNeedsUpdate)b.updateAABB();
 const lo=b.aabb.lowerBound,hi=b.aabb.upperBound;
 const ground=bulkPile.supportHeight(lo,hi,b);
 if(s.pileSupport&&ground<s.pileSupport-.001)b.wakeUp();
 s.pileSupport=ground;
 const lift=contactLift(ground,lo.y);
 if(lift>0){
  p.y+=lift;
  v.y=Math.max(0,ground>.08?-v.y*.15:0,v.y);
  if(ground>.08){
   if(s.roof){
    const sliding=s.slide&&s.slide.until>now;
    const drag=sliding?.97:s.kind<2?.93:.86;
    v.x*=drag;v.z*=drag;
    if(sliding){
     v.x+=s.slide!.x*.095;
     v.z+=s.slide!.z*.095;
    }
    const roll=s.kind<2?5.6:1.1;
    b.angularVelocity.x+=.23*(v.z*roll-b.angularVelocity.x);
    b.angularVelocity.z+=.23*(-v.x*roll-b.angularVelocity.z);
    if(v.y>.34&&now>s.soundAt){
     emit(contactSound(s,'tick_'+s.kind%4),V(p.x,p.y,p.z),.23,.88+s.kind*.08);s.soundAt=now+.21;
    }
   }else{v.x*=.86;v.z*=.86;}
   b.angularVelocity.scale(.90,b.angularVelocity);
  }
  b.aabbNeedsUpdate=true;
 }
 for(const wall of barriers){
  if(!wall.world)continue;
  const a=wall.aabb.lowerBound,c=wall.aabb.upperBound;
  if(hi.x<=a.x||lo.x>=c.x||hi.z<=a.z||lo.z>=c.z)continue;
  if(b.aabbNeedsUpdate)b.updateAABB();
  if(hi.y<=a.y||lo.y>=c.y)continue;
  // Shortest way out, with the prior side preferred for narrow walls.
  const dx=b.previousPosition.x<wall.position.x?a.x-hi.x:c.x-lo.x;
  const dz=b.previousPosition.z<wall.position.z?a.z-hi.z:c.z-lo.z;
  const dy=a.y>.001&&p.y<wall.position.y?a.y-hi.y:c.y-lo.y;
  const axis=Math.abs(dy)<Math.min(Math.abs(dx),Math.abs(dz))?'y':Math.abs(dx)<Math.abs(dz)?'x':'z';
  const shift=axis==='y'?dy:axis==='x'?dx:dz;
  p[axis]+=shift;
  if(v[axis]*shift<0)v[axis]=0;
  b.updateAABB();
 }
}
function spawn(kind:number,x:number,z:number,y=.42):Scrap{
 const t=types[kind], [w,h,d]=t.size;
 const mesh=new T.Group();scene.add(mesh);mesh.position.set(x,y,z);
 let sackTab:T.Mesh|undefined;
 if(kind===VACUUM_SACK_KIND)sackTab=vacuumSack(mesh,box);
 else if(kind<6){
  const model=scrapModel(kind);model.scale.set(w,h,d);mesh.add(model);
 }
 else if(!bigScrapArt(mesh,kind)){
  box(mesh,0,0,0,w,h,d,t.color);
  if(kind>5)box(mesh,0,h*.515,0,w*.66,.022,d*.71,0x46585a);
 }
 const body=new P.Body({mass:t.mass,position:new P.Vec3(x,y,z),linearDamping:.21,angularDamping:.43,sleepSpeedLimit:.22,sleepTimeLimit:.46,collisionFilterGroup:2});
 // Include protruding wheels, trim and handles in the physical box.
 let bounds=scrapBounds.get(kind);
 if(!bounds){
  mesh.position.set(0,0,0);
  bounds=new T.Box3().setFromObject(mesh);
  mesh.position.set(x,y,z);scrapBounds.set(kind,bounds);
 }
 const half=bounds.getSize(V()).multiplyScalar(.5),offset=bounds.getCenter(V());
 body.addShape(new P.Box(new P.Vec3(half.x,half.y,half.z)),new P.Vec3(offset.x,offset.y,offset.z));
 phys.addBody(body);scrapBodies.add(body);
 const s:Scrap={sackTab,material:kind===VACUUM_SACK_KIND||isBulky(kind)?'bulk':kind===6?'plastic':kind===PAPER_KIND||kind===7?'paper':'metal',kind,mesh,body,mode:'loose',mass:t.mass,value:t.value,volume:t.vol,since:0,soundAt:0,gone:false};
 const slot=allocateScrapSlot();
 if(slot===undefined)items.push(s);else items[slot]=s;
 body.addEventListener('collide',(event:any)=>{
  if(s.gone||s.mode==='hand'||s.mode==='inbin'||s.mode==='rat'||s.mode==='cart'||s.mode==='belt'||s.mode==='utility'||now<s.soundAt||now<s.since) return;
  if(scrapBodies.has(event.body)&&event.body.id<body.id)return;
  if(s.mode==='magnet'&&kinetic<.42) return;
  const impulse=Math.abs(event.contact.getImpactVelocityAlongNormal());
  if(impulse<(s.mode==='magnet'?.5:1.1))return;
  s.soundAt=now+.14;
  emit(contactSound(s,(s.mass>3&&impulse>2)||impulse>4?'bin_light':'tick_'+s.kind%4),V(body.position.x,body.position.y,body.position.z),Math.min(.62,impulse*.10),.90+Math.random()*.2);
 });
 return s;
}
// A real existing piece, with its original collision hull and material.
// The copper motor appearance stays attached to that piece through reload.
function markRare(s:Scrap,state:1|2=1){
 if(s.kind!==2||s.rare)return false;
 const b=scrapBounds.get(s.kind)!;const center=b.getCenter(V()),size=b.getSize(V());
 s.rare=state;s.mesh.clear();
 const motor=new T.Group();motor.name='Fundstück · Kupfermotor';motor.position.copy(center);motor.scale.copy(size);s.mesh.add(motor);
 box(motor,0,0,0,.94,.73,.84,0x53646b);
 for(let i=0;i<5;i++)box(motor,(i-2)*.12,0,0,.085,.88,.94,0xc28646);
 for(const side of [-1,1]){
  box(motor,side*.425,0,0,.145,.94,.95,0x81929a);
  box(motor,side*.485,0,0,.026,.32,.34,0x344750);
 }
 box(motor,0,.47,0,.24,.035,.33,0xd5c6a5);
 return true;
}
// Rat cargo is selected only from metal types 0/1. The doubled value is
// attached to the physical object, never paid just for moving it around.
function markRatRecovered(s:Scrap){
 if(s.ratRecovered||s.material!=='metal'||s.mass>=1.3)return false;
 s.ratRecovered=true;s.value=types[s.kind].value*2;return true;
}
function claimRare(s:Scrap){
 if(s.rare!==1)return;
 s.rare=2;save.rareFinds++;save.cash+=12;
 productionReceipt.record('Fundstück',12,1,now);
 sound.play('tick_2',.62,.02,1.45);msg('Kupfermotor gefunden! +$12 Fundbonus');persist();
}
function scatterPose(s:Scrap,i:number,tilt:number){
 s.body.quaternion.setFromEuler(Math.sin(i*3.27)*tilt,i*2.39996,Math.cos(i*1.83)*tilt);
 s.body.aabbNeedsUpdate=true;clearSurfaces(s);
 s.mesh.position.copy(s.body.position as any);s.mesh.quaternion.copy(s.body.quaternion as any);
}
function starterStock(){
 for(const [i,[x,z]] of START_SPOTS.entries()){
  const kind=i%6===5?3:i%5===3?4:i%3;
  scatterPose(spawn(kind,x,z,.44+((i*3)%4)*.10),i+.28,.74);
 }
 for(const [i,[x,z]] of [[4.3,3.7],[-15.0,-12.7],[-23.2,9.6]].entries())scatterPose(spawn(PAPER_KIND,x,z),i+.54,.65);
 for(const [pile,[x,z]] of START_PILES.entries()){
  for(let layer=0;layer<5;layer++){
   const i=pile*5+layer, a=i*2.39996, reach=layer%2?.43:.23;
   const kind=layer%2? (pile+layer)%5 : PAPER_KIND;
   const s=spawn(kind,x+Math.cos(a)*reach,z+Math.sin(a)*reach,.25+layer*.245);
   scatterPose(s,i+.73,1.48);
  }
 }
}
// Align the real rotated physical hull with the visible gate opening.
 // Parts must not materialize inside the tapered walls or in the empty space
 // far underneath the apparatus. A small clearance permits angular motion.
function alignRoofMouth(s:Scrap,dropOffset=0){
 const b=s.body;b.aabbNeedsUpdate=true;b.updateAABB();
 b.position.y+=CHUTE_MOUTH.y-.085-dropOffset-b.aabb.upperBound.y;
 b.aabbNeedsUpdate=true;b.updateAABB();
}
function fitsRoofMouth(s:Scrap){
 const b=s.body;if(b.aabbNeedsUpdate)b.updateAABB();
 const lo=b.aabb.lowerBound,hi=b.aabb.upperBound;
 return lo.x>=CHUTE.x-CHUTE_MOUTH.halfX+.015&&hi.x<=CHUTE.x+CHUTE_MOUTH.halfX-.015&&
  lo.z>=CHUTE.z-CHUTE_MOUTH.halfZ+.015&&hi.z<=CHUTE.z+CHUTE_MOUTH.halfZ-.015;
}
function deliverFromRoof(batch:readonly number[]){
 roofFeedArt.pulse();
 const phase=Math.random()*Math.PI*2;
 for(const [i,kind] of batch.entries()){
  const p=chuteLaunch(i,batch.length,phase,Math.random);
  const scrap=spawn(kind,p.x,p.z,p.y);
  scatterPose(scrap,i+phase,.90);
  // Bonus bursts are staggered downwards through the same real mouth.
  alignRoofMouth(scrap,(i%5)*.18);
  for(let retry=0;!clearOutlet(scrap,items)&&retry<8;retry++)alignRoofMouth(scrap,(i%5)*.18+(retry+1)*.12);
  scrap.mesh.position.copy(scrap.body.position as any);
  scrap.body.velocity.set(p.vx,p.vy,p.vz);scrap.body.angularVelocity.set(p.rx,p.ry,p.rz);
 }
 emit('bin_heavy',V(CHUTE.x,CHUTE.y,CHUTE.z),.79,.85);
}
let now=0, cashText='';
let pos=V(0,0,4.65), yaw=0,pitch=-.115, kinetic=0,walkDistance=.25,foot=0;
const sprint=new Sprint();
let running=false, tool=false, active=false, held:Scrap[]=[], mag:Scrap[]=[];
let load:Scrap[]=[];let volume=0;const deliveries:{s:Scrap,start:number,from:T.Vector3,to:T.Vector3,material:Material}[]=[];let cycle=0;let elapsed=0;
const pressPos=V(0,.9,-6.2), keys=new Set<string>(), joy={x:0,y:0};
roadFleet=new RoadFleet(scene,{x:ROAD_DEPOT.x,z:ROAD_DEPOT.z,yaw:-Math.PI/2});roadFleet.model.visible=!!save.industry&&empire.roadLicense;
const parkedVehicleParent=new T.Group();scene.add(parkedVehicleParent);parkedVehicleParent.name='Fuhrpark · abgestellte eigene Fahrzeuge';
syncParkedFleet();
autoFleet=new AutomaticRoute(scene);autoFleet.align(empire.autoRemaining,!!save.industry&&empire.autoRoute);
dispatchFleet=new DispatchRoute(scene);dispatchFleet.align(save.industry?empire.driverJob:null);
dispatchFleet2=new DispatchRoute(scene,2);dispatchFleet2.align(save.industry?empire.secondDriverJob:null);
shuttleFleet=new ParkShuttleRoute(scene);shuttleFleet.align(shuttle.route,!!save.industry&&!!shuttle.job);

let popupUntil=0,redUntil=0;q('missortFlash').hidden=true;
let status='',statusUntil=0,dragLook:number|null=null,lastX=0,lastY=0;
let freeLookX:number|null=null,freeLookY=0,mouseButtons=0;
const touch=matchMedia('(pointer: coarse)').matches || launchParams.has('touch');
const modeLink=q<HTMLAnchorElement>('playtestLink');
const modeParams=new URLSearchParams(location.search);
if(PLAYTEST)modeParams.delete('playtest');else modeParams.set('playtest','1');
modeLink.href=(location.pathname||'./')+(modeParams.size?'?'+modeParams.toString():'');
modeLink.textContent=PLAYTEST?'Zum normalen Spiel':'Spieltest: Alles frei';
q('gameTitle').textContent='RECYCLING EMPIRE · v102.101';
q('playtestBadge').hidden=!PLAYTEST;q('playtestIntro').hidden=!PLAYTEST;
if(touch)document.body.classList.add('touch');
// Compact mobile HUD keeps the aim point visible. All secondary
// information remains available using the explicit details control.
q('hudDetails').onclick=()=>{
 const hud=q('hud'),button=q('hudDetails'),open=hud.dataset.expanded!=='true';
 hud.dataset.expanded=String(open);button.setAttribute('aria-expanded',String(open));
 button.textContent=open?'Weniger ▴':'Details ▾';
};

// Mobile controls vary with current equipment and label length. Keep
// HUD/map/quick slots clear of their measured occupied areas.
if(typeof ResizeObserver!=='undefined'){
 const syncUIBounds=()=>{
  const controls=q('quickControls').getBoundingClientRect().height;
  document.body.style.setProperty('--quick-controls-height',Math.ceil(controls)+'px');
  if(touch){const height=Math.max(q('commands').getBoundingClientRect().height,q('stick').getBoundingClientRect().height);
   document.body.style.setProperty('--touch-controls-height',Math.ceil(height)+'px');}
 };
 const uiObserver=new ResizeObserver(syncUIBounds);
 uiObserver.observe(q('quickControls'));if(touch){uiObserver.observe(q('commands'));uiObserver.observe(q('stick'));}
 syncUIBounds();
}

q('controlHelp').textContent=touch?'Links laufen, auf der rechten Bildhälfte umsehen. Querformat empfohlen.':'WASD zum Laufen, Maus zum Umsehen. Leertaste zum Springen. E bedient den Hebel. Q Menü, I Inventar, Shift+Q wirft.';
const shop=q<HTMLDialogElement>('shop'), pause=q<HTMLDialogElement>('pause'), settings=q<HTMLDialogElement>('settings'), help=q<HTMLDialogElement>('help'), jobMenu=q<HTMLDialogElement>('jobMenu'), achievementsMenu=q<HTMLDialogElement>('achievements'), rewardReceipt=q<HTMLDialogElement>('rewardReceipt');
const craftDialog=q<HTMLDialogElement>('craftDialog');
const quickMenu=q<HTMLDialogElement>('quickMenu'), inventoryDialog=q<HTMLDialogElement>('inventoryDialog'), tabletOverview=q<HTMLDialogElement>('tabletOverview');
let inventoryUI:ToolInventoryUI|undefined;
const reveal=new AreaReveal(q('areaReveal'),q('areaName'),q('areaNotice'));
const firstShift=q<HTMLDialogElement>('firstShift'), shiftReport=q<HTMLDialogElement>('shiftReport');
const bulkMenu=q<HTMLDialogElement>('bulkMenu'), helperMenu=q<HTMLDialogElement>('helperMenu');
const workDialog=q<HTMLDialogElement>('works');
let qa:PlaytestQA|undefined;
const terminalView=new TerminalView();let terminalPanel:HTMLDialogElement|undefined;
function focusTerminalPanel(dialog:HTMLDialogElement,station:Terminal|undefined){
 const face=station?.face??(dialog===shop&&upgradeAimed()?mainUpgradeFace:undefined);if(!face)return;
 terminalPanel=dialog;dialog.setAttribute('data-diegetic','yes');dialog.style.opacity='0';dialog.style.pointerEvents='none';
 terminalView.focus(camera,face,cameraClear,terminalPathClear);menuFrameDirty=true;
}
function resetTerminalPanel(){
 if(terminalPanel){terminalPanel.setAttribute('data-diegetic','no');terminalPanel.style.opacity='';terminalPanel.style.pointerEvents='';terminalPanel=undefined;}
}
const paused=()=>!!qa?.open||craftDialog.open||quickMenu.open||inventoryDialog.open||tabletOverview.open||workDialog.open||yardPlan.open||helperMenu.open||bulkMenu.open||mini.open||reveal.active||shop.open||pause.open||settings.open||help.open||firstShift.open||shiftReport.open||jobMenu.open||achievementsMenu.open||rewardReceipt.open||!q('overlay').hidden;
const INTERRUPTED_FRAME_SECONDS=60;
let workClockAt=performance.now();
function syncWorkClock(at=performance.now()){
 if(!Number.isFinite(at)||at<=workClockAt)return;
 const dt=(at-workClockAt)/1000;workClockAt=at;
 if(running&&!document.hidden&&(workDialog.open||!paused())&&dt<INTERRUPTED_FRAME_SECONDS)runWorks(dt);
}
let playStarted=false, worldReady=false, starting=false, menuFrameDirty=true;
function clearInput(){syncWorkClock();sprint.reset();keys.clear();resetStick();dragLook=null;freeLookX=null;mouseButtons=0;}
// Pointer lock requires a fresh user gesture, so reacquire during the close
// button/key/cancel handler, never in the later asynchronous 'close' event.
function syncGameplayCursor(){
 const style=q('view').style,cursor=running&&!touch&&!paused()&&!document.hidden?'none':'';
 if(style.cursor!==cursor)style.cursor=cursor;
}
function resumeGameplayLook(){
 clearInput();syncGameplayCursor();prev=Math.max(prev,performance.now());sound.resume();soundtrack.retry();
 if(running&&!touch&&!paused()&&!document.hidden)lock();
}
function closeGameplayDialog(dialog:HTMLDialogElement){
 if(!dialog.open)return;
 syncWorkClock();dialog.close();if(dialog===terminalPanel){terminalView.returnToPlayer();resetTerminalPanel();menuFrameDirty=true;}resumeGameplayLook();
}
for(const dialog of [craftDialog,shop,pause,settings,help,jobMenu,achievementsMenu,rewardReceipt,quickMenu,tabletOverview,firstShift,shiftReport,bulkMenu,helperMenu,workDialog,q<HTMLDialogElement>('yardPlan')]){
 dialog.addEventListener('cancel',e=>{
  e.preventDefault();closeGameplayDialog(dialog);
 });
}

function playAreaReveal(key:'yard'|'depot'|'industry'){
 clearInput();shop.close();terminalView.cancel();resetTerminalPanel();q('yardGuide').hidden=true;
 const area=key==='industry'?industryScene:key==='depot'?depotScene:yardScene, door=key==='industry'?industryGate:key==='depot'?depotGate:gate, x=door.mesh.position.x;
 area.visible=false;exitDoor(door,0);
 exitCam.position.set(x-5.73,2.34,GATE_Z);exitCam.lookAt(x,2.55,GATE_Z);
 reveal.start(key==='industry'?'Industriehof':key==='depot'?'Umschlaglager':'Anlieferhof',()=>{
  area.visible=true;sound.play('bin_heavy',.48,0,.83);
 },t=>exitDoor(door,t),()=>{clearInput();syncYard();showTablet();hud();});
 showTablet();
 sound.play('lever',.68,0,.94);
 // The reveal ends asynchronously, outside the purchase gesture. Lock now; paused() keeps movement disabled until it finishes.
 if(running&&!touch&&!document.hidden)lock();
}
const yardPlan=q<HTMLDialogElement>('yardPlan');
let destination:Line|undefined;
function closePlan(){
 closeGameplayDialog(yardPlan);
}
let drawWorks:((timersOnly?:boolean)=>void)|undefined,workRefresh=0;
function closeWorks(){closeGameplayDialog(workDialog);persist();}
function openWorks(index?:number){
 if(!running||paused())return;
 clearInput();releasePointerLock();
 if(!drawWorks)drawWorks=worksScreen(works,save,()=>{
  persist();drawWorks?.();sound.play('tick_1',.56);
 },()=>syncWorkClock());
 drawWorks();
 workDialog.setAttribute('data-view',index===undefined?'all':index===4?'wind':index===3?'export':'local');
 q('workTitle').textContent=index===undefined?'Fertigung':recipes[index]?.building??'Windpark';
 q('workStationUpgrades').hidden=index===undefined;
 Array.from(q('worksGrid').children).forEach((card,i)=>{(card as HTMLElement).hidden=index!==undefined&&index!==i;});
 workDialog.showModal();workDialog.scrollTop=0;if(index!==undefined)focusTerminalPanel(workDialog,localStation);
}
q('workButton').onclick=()=>openWorks();
q('workClose').onclick=closeWorks;
q('workStationUpgrades').onclick=()=>{if(!workDialog.open||localStation?.recipe===undefined)return;syncWorkClock();workDialog.close();resetTerminalPanel();showUpgradeShop();};
function runWorks(dt:number){
 if(!save.yard||document.hidden)return;
 if(save.industry)updateWind?.(works.turbines,dt);
 if(!workDialog.open&&!works.automatic&&!works.left.some(t=>t>0)){
  for(let i=0;i<workMotion.length;i++)workMotion[i]?.(0,works.stock[3+i],false);
  return;
 }
 const cash=save.cash;let changed=false;
 // Pure production clocks use every active elapsed second, even at two
 // FPS. Small slices retain automatic restart and reservation semantics;
 // persist, audio, and UI are still updated only once per display frame.
 const slices=Math.max(1,Math.ceil(dt/.05)),step=dt/slices;
 for(let i=0;i<slices;i++)if(works.tick(save,step))changed=true;
 for(let i=0;i<workMotion.length;i++)workMotion[i]?.(works.left[i]?1-works.left[i]/recipes[i].seconds:0,works.stock[3+i],works.left[i]>0);
 if(changed){
  persist();sound.play('tick_1',.36);
  if(!workDialog.open&&save.cash>cash)msg('Generator exportiert · +'+money(save.cash-cash));
 }
 if(workDialog.open&&(changed||(works.left.some(t=>t>0)&&(workRefresh-=dt)<=0))){
  workRefresh=.1;drawWorks?.(!changed);
 }
}
function openPlan(){
 if(!running||paused())return;
 clearInput();releasePointerLock();
 const access=[!!save.yard,!!save.depot,!!save.industry];
 drawPlan(q<HTMLCanvasElement>('yardDiagram'),activeRig()?.carrier.position??pos,access,destination?.id??-1,lineEnabled,productionLayout);
 const rows=q('yardGoals');rows.replaceChildren();
 for(const [i,stageLabel] of stages.entries()){
  const l=lines[i*3];
  const title=document.createElement('strong');
  title.textContent=l.dock.sector.code+' · '+stageLabel+' '+lineRate(l);
  rows.append(title);
  if(!access[i]){
   const note=document.createElement('span');
   const p=stage(save,works,(['yard','depot','industry'] as const)[i]);
   note.textContent=['Anlieferhof','Umschlaglager mit Transporter','Industriehof mit Lagerpresse XL'][i]+' · '+money(p.price)+' · Ziele '+p.completed+'/'+p.required;
   rows.append(note);continue;
  }
  for(const line of lines.slice(i*3,i*3+3)){
   const b=document.createElement('button');
   b.textContent=line.dock.label+'  '+line.name+' · '+money(save[line.sales])+(lineEnabled(line)?' · Aktiv':'');
   b.setAttribute('aria-pressed',String(destination===line));
   b.onclick=()=>{destination=line;closePlan();};
   rows.append(b);
  }
 }
 q('clearGoal').hidden=!destination;
 const region=q('customerRegionMap'),parkMap=q('empireParkMap'),point=activeRig()?.carrier.position??pos;
 if(save.industry){
  const remoteRoute=isSatelliteRoute(warehouse.shipment?.route??(plannedSortMaterial?plannedTransferRoute:undefined));
  renderCustomerMap(region,CUSTOMER_SITES,remoteRoute?'satellite':empire.active?.site??empire.driverJob?.site);
  if(remoteRoute){const note=document.createElement('p');note.textContent='Außenlager → Warenannahme 05 im Industriepark. Fahrt über die Landstraße; keine zusätzliche Abholprämie.';region.append(note);}
  renderEmpirePlan(parkMap,point,warehouse.shipment?.route??(plannedSortMaterial?plannedTransferRoute:undefined),stockroom.shipment??plannedStock??undefined);
 }
 q('planTabs').hidden=!save.industry;
 selectPlan(save.industry&&isSatelliteRoute(warehouse.shipment?.route??(plannedSortMaterial?plannedTransferRoute:undefined))&&!warehouse.shipment?.loaded?'region':save.industry&&(parkRegionAt(point.x,point.z)||warehouse.shipment||stockroom.shipment)?'park':save.industry&&(empire.active||empire.driverJob)?'region':'yard');
 yardPlan.showModal();
}
function selectPlan(tab:'yard'|'region'|'park'){
 if(!save.industry)tab='yard';
 for(const [key,panel,button] of [['yard','yardOverview','planYardTab'],['region','customerRegionMap','planRegionTab'],['park','empireParkMap','planParkTab']] as const){
  q(panel).hidden=key!==tab;q(button).setAttribute('aria-pressed',String(key===tab));
 }
}
q('planYardTab').onclick=()=>selectPlan('yard');
q('planRegionTab').onclick=()=>selectPlan('region');
q('planParkTab').onclick=()=>selectPlan('park');
q('planButton').onclick=openPlan;
q('closePlan').onclick=closePlan;
q('clearGoal').onclick=()=>{destination=undefined;closePlan();};
function guideYard(){
 const guide=q('yardGuide');
 if(save.yard||save.cash<45||!stage(save,works,'yard').ready||pets.carrying||paused()||buildingBelt||cart.pushing||tabletHeld)return;
 const target=yardTerminal.center;
 const dir=forward(),route=routeTo(pos,target,Math.atan2(-dir.x,-dir.z));
 guide.hidden=false;
 q('yardNeedle').style.transform='rotate('+route.angle+'rad)';
 q('yardGoalName').textContent='Bildschirm links am Tor A · '+route.metres+' m';

}
function guideToLine(){
 const el=q('yardGuide');
 el.hidden=!destination;
 if(!destination)return;
 const p=activeRig()?.carrier.position??pos,d=destination.dock;
 if(Math.hypot(p.x-d.x,p.z-d.z)<4.2){
  msg(d.label+' · '+destination.name+' · Gelb liefert, Grün startet.');
  destination=undefined;el.hidden=true;return;
 }
 const rig=activeRig(),dir=rig||utility.driving?vehicleView().getWorldDirection(V()):null;
 const r=routeTo(p,d,dir?Math.atan2(-dir.x,-dir.z):yaw);
 q('yardNeedle').style.transform='rotate('+r.angle+'rad)';
 q('yardGoalName').textContent=d.label+' · '+destination.name+' · '+r.metres+' m';
}
function showPause(){
 if(!running||paused())return;clearInput();pause.showModal();releasePointerLock();
}
q('pauseButton').onclick=showPause;
q('vehicleCamera').onclick=()=>{cycleVehicleCamera();if(!touch&&!paused())lock();};
q('resume').onclick=()=>closeGameplayDialog(pause);
q('toMenu').onclick=()=>{q('vehicleCamera').hidden=true;syncWorkClock();pause.close();q('overlay').hidden=false;q('workButton').hidden=q('planButton').hidden=q('pauseButton').hidden=true;q('start').textContent='Weiterspielen';clearInput();sound.interrupt();persist();};
function dialogButton(selector:string,dialog:HTMLDialogElement){
 document.querySelectorAll<HTMLButtonElement>(selector).forEach(b=>b.onclick=()=>{clearInput();dialog.showModal();});
}
dialogButton('.settingsOpen',settings);dialogButton('.controlsOpen',help);
function openFirstShift(){
 const update=(id:string,done:boolean,progress:string)=>{
  const el=q(id);el.textContent=done?'✓ Erledigt':progress;el.setAttribute('data-done',String(done));
 };
 update('firstMetal',save.earnedMetal>0,'0 / 1');
 update('firstPaper',save.earnedPaper>=3,Math.min(save.earnedPaper,3)+' / 3');
 update('firstUpgrade',!!(save.magnet||save.size||save.speed||save.auto||save.cart||save.trap||save.yard),'0 / 1');
 q('firstShiftControls').textContent=touch?'Mit Aktion aufheben oder bedienen, mit Werfen loslassen.':'Mit E aufheben oder bedienen, mit Shift+Q loslassen.';
 drawStage(q('firstStage'),save,works);renderRoadmap('firstShiftRoadmap');clearInput();firstShift.showModal();
}
q('firstShiftHome').onclick=q('firstShiftPause').onclick=openFirstShift;
q('firstShiftBack').onclick=()=>closeGameplayDialog(firstShift);
function cartonBoxStatus(){
 if(paperLine.running)return 'Das Kartonband läuft.';
 if(paperLine.full)return save.cartonAutoOn?'Kartonbox ist voll. Die Automatik startet gleich.':'Kartonbox ist voll. Starte das Band an der Box.';
 return '';
}
function sorterBlockDetails(){
 const details:string[]=[];
 if(sorter.waitingMetal){
  const blocked=cycle?'Die Presse läuft.':save.auto?'Kein Platz in der Presse. Die Automatik startet.':'Kein Platz in der Presse. Zieh den Hebel.';
  details.push('Metall wartet: '+blocked);
 }
 if(sorter.waitingPaper)details.push('Karton wartet: '+(cartonBoxStatus()||'Die Kartonbox nimmt gerade nichts an.'));
 return details.join(' ');
}
function reportThroughput(){
 if(save.belt&&sorter.blocked)return sorterBlockDetails();
 const carton=cartonBoxStatus();if(carton)return carton;
 if(volume>=capacity())return save.auto?'Die Metallpresse ist voll. Warte, bis der Pressgang fertig ist.':'Die Metallpresse ist voll. Zieh den Hebel.';
 if(save.belt&&!sorter.inletFree)return 'Das Sortierband ist voll. Die Teile sind unterwegs zu den Ausgängen.';
 if(save.depotPress&&depotPress.volume>=depotPress.capacity)return 'Die Lagerpresse ist voll und nimmt nach dem Pressgang wieder Metall an.';
 return 'Gerade ist keine der Hauptstationen voll oder blockiert.';
}
function openShiftReport(){
 q('reportExports').textContent=money(works.revenue)+' · '+works.orders+' Aufträge';
 q('reportManual').textContent=save.manualPieces+(save.manualPieces===1?' Teil · ':' Teile · ')+money(save.manualRevenue);
 q('reportAuto').textContent=save.autoPieces+(save.autoPieces===1?' Teil · ':' Teile · ')+money(save.autoRevenue);
 q('reportBuilt').hidden=!save.bandbau;
 q('reportBuiltTotals').textContent=save.builtMetal+' Metall · '+save.builtPaper+' Karton · '+money(save.builtRevenue);
 q('reportBottleneck').textContent=reportThroughput();
 clearInput();shiftReport.showModal();
}
q('reportHome').onclick=q('reportPause').onclick=openShiftReport;
q('reportBack').onclick=()=>closeGameplayDialog(shiftReport);
q('settingsBack').onclick=()=>closeGameplayDialog(settings);q('helpBack').onclick=()=>closeGameplayDialog(help);
const volumeInput=q<HTMLInputElement>('volumeSetting'), musicInput=q<HTMLInputElement>('musicSetting'), lookInput=q<HTMLInputElement>('lookSetting'), bobInput=q<HTMLInputElement>('bobSetting'),lowResInput=q<HTMLInputElement>('lowResSetting');
const musicTrackInput=q<HTMLSelectElement>('musicTrackSetting');
const toggleSprint=q<HTMLInputElement>('toggleSprint');
const detailedGuide=q<HTMLInputElement>('detailedGuide');
toggleSprint.onchange=()=>{sprint.reset();prefs.toggleSprint=toggleSprint.checked;refreshPrefs(true);};
function refreshPrefs(write=false){
 toggleSprint.checked=prefs.toggleSprint;detailedGuide.checked=prefs.detailedGuide;
 q('keys').setAttribute('data-expanded',String(prefs.detailedGuide));
 musicTrackInput.value=prefs.musicTrack;
 volumeInput.value=String(prefs.volume);musicInput.value=String(prefs.music);lookInput.value=String(prefs.sensitivity);bobInput.checked=prefs.bob;lowResInput.checked=prefs.lowRes;
 q('volumeNumber').textContent=prefs.volume+' %';q('musicNumber').textContent=prefs.music+' %';q('lookNumber').textContent=prefs.sensitivity+' %';sound.setVolume(prefs.volume/100);soundtrack.setTrack(prefs.musicTrack);soundtrack.setVolume(prefs.music/100);q('currentMusic').textContent=soundtrack.title;
 if(write)try{localStorage.setItem('recyclinghalle-settings-01',JSON.stringify(prefs));}catch{}
}
detailedGuide.onchange=()=>{prefs.detailedGuide=detailedGuide.checked;refreshPrefs(true);};
volumeInput.oninput=()=>{prefs.volume=Number(volumeInput.value);refreshPrefs(true);};
musicInput.oninput=()=>{prefs.music=Number(musicInput.value);refreshPrefs(true);};
musicTrackInput.onchange=()=>{prefs.musicTrack=musicChoice(musicTrackInput.value);refreshPrefs(true);};
lookInput.oninput=()=>{prefs.sensitivity=Number(lookInput.value);refreshPrefs(true);};
bobInput.onchange=()=>{prefs.bob=bobInput.checked;refreshPrefs(true);};
lowResInput.onchange=()=>{prefs.lowRes=lowResInput.checked;resize();refreshPrefs(true);};refreshPrefs();
let hadPointer=false,expectedPointerRelease=false;
function releasePointerLock(){
 q('view').style.cursor='';
 sound.interrupt();
 // Unlocking for a dialog is not the same as escaping gameplay. A delayed
 // pointerlockchange must not reopen pause after the dialog has closed.
 if(document.pointerLockElement===q('view'))expectedPointerRelease=true;
 document.exitPointerLock?.();
}
function markFocus(){
 if(document.pointerLockElement===q('view')){dragLook=null;freeLookX=null;hadPointer=true;expectedPointerRelease=false;}
 else{
  const intentional=expectedPointerRelease;expectedPointerRelease=false;
  if(hadPointer){hadPointer=false;if(!intentional)showPause();}
 }
}
document.addEventListener('pointerlockchange',markFocus);
pause.addEventListener('close',clearInput);
function updatePetClock(){
 const clock=q('petClock');
 clock.hidden=!pets.active;
 if(pets.active){
  const label=(pets.carrying?'Rückgabe':pets.kind)+' · '+Math.ceil(pets.remaining)+' s';
  if(clock.textContent!==label){clock.textContent=label;clock.setAttribute('data-urgent',String(pets.remaining<=10));}
 }
}
function notifyPet(title:string,body:string){
 updatePetClock();
 q('petTitle').textContent=title;q('petDetail').textContent=body;
 q('petNotice').hidden=false;popupUntil=now+5.6;
 if(pets.active)sound.play('step_1',.29,0,1.42);
}
// Cue scheduling is independent of audio assets. The actual recorded
// effects may be added as pet_cat, pet_dog and pet_whistle; no fake
// substitute sound is played when a clip is unavailable.
function emitPetCue(kind:'cat'|'dog'|'whistle',at:T.Vector3,radius:number){
 const key='pet_'+kind;if(!sound.buffers.has(key))return;
 const listener=audioListener(),offset=at.clone().sub(listener.position),distance=offset.length();
 if(distance>=radius)return;
 const right=V(1,0,0).applyQuaternion(listener.quaternion),pan=T.MathUtils.clamp(offset.normalize().dot(right),-1,1);
 const gain=(1-T.MathUtils.smoothstep(distance,radius*.15,radius))*(kind==='whistle'?.68:.55);
 sound.play(key,gain,pan);
}
const petAimed=()=>pets.canRescue(camera.position,forward());
const msg=(s:string)=>{status=s;statusUntil=now+2.9;};
const forward=()=>camera.getWorldDirection(V());
function contactSound(s:Scrap,metal:string){
 return s.material==='paper'?'cardboard':s.material==='plastic'?'plastic':metal;
}
const outdoorVoices=new Map<AudioBufferSourceNode,{at:T.Vector3,gain:number}>();
const vehicleCamBox=new T.Box3(),vehicleCamRay=new T.Ray(),vehicleCamHit=V();
function cameraClear(target:T.Vector3,desired:T.Vector3){
 const delta=desired.clone().sub(target),distance=delta.length();if(distance<.01)return desired;
 vehicleCamRay.set(target,delta.normalize());let limit=distance;
 for(const wall of barriers){
  if(!wall.world)continue;
  const {lowerBound:lo,upperBound:hi}=wall.aabb;
  vehicleCamBox.min.set(lo.x,lo.y,lo.z);vehicleCamBox.max.set(hi.x,hi.y,hi.z);vehicleCamBox.expandByScalar(.10);
  if(vehicleCamBox.containsPoint(target))continue;
  if(vehicleCamRay.intersectBox(vehicleCamBox,vehicleCamHit)){
   const d=target.distanceTo(vehicleCamHit);if(d<limit)limit=Math.max(.12,d-.15);
  }
 }
 return target.clone().addScaledVector(delta,limit);
}
function walkCameraClear(target:T.Vector3,desired:T.Vector3){
 const clipped=cameraClear(target,desired),delta=clipped.clone().sub(target),distance=delta.length();
 if(distance<.01)return clipped;
 vehicleCamRay.set(target,delta.normalize());let limit=distance;
 for(const {body} of obstacles.elevatedBodies({x:target.x,z:target.z,radius:distance+.12})){
  // Avoid AABB refreshes on unrelated machinery and distant districts.
  // The actual box still decides the closest crossing.
  if(body.aabbNeedsUpdate)body.updateAABB();
  const {lowerBound:lo,upperBound:hi}=body.aabb;
  if(hi.x<target.x-distance||lo.x>target.x+distance||hi.z<target.z-distance||lo.z>target.z+distance)continue;
  vehicleCamBox.min.set(lo.x,lo.y,lo.z);vehicleCamBox.max.set(hi.x,hi.y,hi.z);vehicleCamBox.expandByScalar(.08);
  if(vehicleCamBox.containsPoint(target))continue;
  if(vehicleCamRay.intersectBox(vehicleCamBox,vehicleCamHit)){
   const d=target.distanceTo(vehicleCamHit);if(d<limit)limit=Math.max(.12,d-.12);
  }
 }
 return target.clone().addScaledVector(delta,limit);
}
const inVehicle=()=>!!(activeRig()||utility.driving||roadDriving());
const walkingOrbit=()=>!inVehicle()&&walkCameras.mode==='orbit';
let walkFocusDistance=2.35;
// Cutaway paths cross neither walls nor physical machine envelopes.
// A direct camera cut is preferable to showing the inside of a solid mesh;
// it never changes the player's physical location.
function terminalPathClear(from:T.Vector3,to:T.Vector3){
 const delta=to.clone().sub(from),distance=delta.length();if(distance<.01)return true;
 vehicleCamRay.set(from,delta.normalize());
 const blocks=new Set([...barriers.filter(b=>b.world),...obstacles.elevatedBodies().map(b=>b.body)]);
 for(const body of blocks){
  if(body.aabbNeedsUpdate)body.updateAABB();
  const {lowerBound:lo,upperBound:hi}=body.aabb;
  vehicleCamBox.min.set(lo.x,lo.y,lo.z);vehicleCamBox.max.set(hi.x,hi.y,hi.z);vehicleCamBox.expandByScalar(.06);
  // Slight visual/collision margins at the starting or ending shot should
  // not turn a short normal terminal zoom into a jump.
  if(vehicleCamBox.containsPoint(from)||vehicleCamBox.containsPoint(to))continue;
  if(vehicleCamRay.intersectBox(vehicleCamBox,vehicleCamHit)&&from.distanceTo(vehicleCamHit)<distance-.02)return false;
 }
 return true;
}
function vehicleView(){
 const rig=activeRig();
 for(const c of [crane,bulkLoader,bulkReceiver])c.setCabView(c===rig&&vehicleCameras.mode==='cab');
 if(vehicleCameras.mode!=='cab'&&roadDriving()&&roadFleet)return vehicleCameras.update({position:roadFleet.model.position,heading:roadFleet.model.rotation.y,vehicleLength:roadFleet.spec.depth},camera.aspect,cameraClear);
 if(vehicleCameras.mode!=='cab'&&(rig||utility.driving)){
  return vehicleCameras.update(rig?{position:rig.carrier.position,heading:rig.heading,reach:rig.reach,head:rig.head.position}:{position:utility.model.position,heading:utility.model.rotation.y},camera.aspect,cameraClear);
 }
 if(rig){rig.camera(craneCam);return craneCam;}
 if(!inVehicle()&&walkCameras.mode!=='first')return walkCameras.update(pos,yaw,camera,walkCameraClear);
 return camera;
}
function updateCameraButton(){
 const button=q<HTMLButtonElement>('vehicleCamera');
 button.hidden=!running||paused();
 const vehicle=inVehicle();button.dataset.vehicle=String(vehicle);
 const label=vehicle?CAMERA_LABEL[vehicleCameras.mode]:WALK_CAMERA_LABEL[walkCameras.mode];
 button.dataset.compactLabel=label==='Ich-Perspektive'?'Ich-Sicht':label==='Von hinten'?'Hinten':label;
 button.textContent='Kamera: '+label;button.setAttribute('aria-label','Kamera: '+label+' · Ansicht wechseln');
}
function resetVehicleCamera(){vehicleCameras.reset();walkCameras.reset();utility.setExternalView(false);roadFleet?.setCabView(roadDriving());updateCameraButton();}
function cycleVehicleCamera(){
 if(!running||paused())return;
 if(!inVehicle()){
  const mode=walkCameras.cycle();freeLookX=null;updateCameraButton();
  msg('Kamera: '+WALK_CAMERA_LABEL[mode]+(mode==='orbit'?(touch?' · Ziehen zum Drehen':' · Maus drehen · Rad zoomt · V zurück'):''));
  return;
 }
 const mode=vehicleCameras.cycle();
 utility.setExternalView(utility.driving&&mode!=='cab');roadFleet?.setCabView(roadDriving()&&mode==='cab');
 viewmodel.visible=false;
 freeLookX=null;updateCameraButton();
 msg('Kamera: '+CAMERA_LABEL[mode]+(mode==='orbit'?(touch?' · Ziehen zum Drehen':' · Maus drehen · Rad zoomt'):''));
}
function audioListener(){
 // Inspection orbit is presentation only: player-local cues and physical
 // source directions remain tied to the worker rather than a remote eye.
 return inVehicle()?vehicleView():camera;
}
function spatialSound(at:T.Vector3,gain:number,listener:T.PerspectiveCamera){
 const off=at.clone().sub(listener.position);
 const dist=off.length(),right=V(1,0,0).applyQuaternion(listener.quaternion);
 // Prevent unrelated outdoor machines from taking over the finite voice
 // budget across the entire campus. Fade gradually before culling.
 const falloff=at.x>GATE_X||listener.position.x>GATE_X?1-T.MathUtils.smoothstep(dist,10,22):1;
 return {gain:gain*falloff/(1+dist*.32),pan:off.normalize().dot(right)*.73};
}
function emit(key:string,at:T.Vector3,gain=1,rate=1){
 const p=spatialSound(at,gain,audioListener());
 if(p.gain<.004)return;
 const voice=sound.play(key,p.gain,p.pan,rate);
 if(voice&&at.x>GATE_X)outdoorVoices.set(voice,{at:at.clone(),gain});
 return voice;
}
function updateOutdoorVoices(){
 if(!outdoorVoices.size)return;
 const listener=audioListener();
 for(const [voice,source] of outdoorVoices){
  const p=spatialSound(source.at,source.gain,listener);
  if(p.gain<.004){sound.stopVoice(voice);outdoorVoices.delete(voice);}
  else if(!sound.spatialVoice(voice,p.gain,p.pan))outdoorVoices.delete(voice);
 }
}
// All accessible industrial floors are paved. Use the same main road
// positions as the world plan, rather than playing gravel on every yard.
function stepSurface(x:number,z:number,pileHeight=0){
 if(x<GATE_X+.34)return pileHeight>.16?'scrap_step_':'step_';
 const sector=sectorAt(x,z);
 if(!sector)return Math.abs(z-GATE_Z)<=2.625?'asphalt_step_':'step_';
 const {lot,road}=sector;
 if(x>=road.x&&x<=road.x+road.w&&z>=road.z&&z<=road.z+road.d)return 'asphalt_step_';
 if([.09,.5,.91].some(t=>Math.abs(x-lot.x-lot.w*t)<=3.55||Math.abs(z-lot.z-lot.d*t)<=3.55))return 'asphalt_step_';
 // Access lanes between each gate and the first paved intersection.
 const end=sector.key==='yard'?lot.z+lot.d*.91:lot.z+lot.d*.09;
 if(sector.key==='industry'){
  if(x<=lot.x+lot.w*.09&&Math.abs(z-(road.z+road.d/2))<=3.55)return 'asphalt_step_';
 }else if(Math.abs(x-road.x-road.w/2)<=3.55&&(sector.key==='yard'?z>=end:z<=end))return 'asphalt_step_';
 return 'step_';
}
function footSound(x:number,z:number,step:number,pileHeight=0){
 const surface=stepSurface(x,z,pileHeight);
 return surface+(step%(surface==='step_'?8:4));
}
let helperFootMeters=0,helperFootIndex=0;
const nearPress=()=>Math.hypot(pos.x,pos.z+6.2)<3.35;
const capacity=()=>[4,8,15][save.size];
const canGrab=()=>held.length===0||(held.length===1&&held[0].volume===1);
const handAimRay=new T.Ray(),handRaycaster=new T.Raycaster(),handHits:T.Intersection[]=[];
type HandTarget={scrap:Scrap|null,pile:PilePick|null,kind:number,distance:number};
// Do not recover rat cargo through the closed gates or walls. The usual exact
// item ray and pile/load depth checks decide which visible part wins.
const ratBarrierBox=new T.Box3(),ratBarrierHit=V();
function ratCargoBlocked(distance:number){
 for(const wall of barriers){
  if(!wall.world)continue;
  const {lowerBound:lo,upperBound:hi}=wall.aabb;
  ratBarrierBox.min.set(lo.x,lo.y,lo.z);ratBarrierBox.max.set(hi.x,hi.y,hi.z);
  if(handAimRay.intersectBox(ratBarrierBox,ratBarrierHit)&&ratBarrierHit.distanceToSquared(handAimRay.origin)<distance*distance)return true;
 }
 return false;
}
function aimHand(){
 handAimRay.set(camera.position,forward());
 const high=2.55;let target:HandTarget|null=null;
 handRaycaster.set(handAimRay.origin,handAimRay.direction);handRaycaster.far=high;
 for(const s of items){
  if((s.mode!=='loose'&&s.mode!=='rat')||s.gone||!s.mesh.visible||camera.position.distanceToSquared(s.mesh.position)>(high+1.25)**2)continue;
  s.mesh.updateWorldMatrix(false,true);
  handHits.length=0;handRaycaster.intersectObject(s.mesh,true,handHits);
  const d=handHits[0]?.distance;
  if(d!==undefined&&(!target||d<target.distance)&&(s.mode!=='rat'||!ratCargoBlocked(d)))target={scrap:s,pile:null,kind:s.kind,distance:d};
 }
 const pile=bulkPile.aimAt(handAimRay,target?.distance??high,0,true);
 if(pile)return {scrap:null,pile:pile.piece,kind:pile.piece.kind,distance:pile.distance};
 if(target)return target;
 // Only when no visible mesh intersects, allow a narrow margin around a grabbable edge.
 const tolerance=touch?.065:.028;
 for(const s of items){
  if(s.mode!=='loose'||s.gone||camera.position.distanceToSquared(s.mesh.position)>(high+.9)**2)continue;
  const d=aimBoxDistance(handAimRay,s.mesh.position,s.mesh.quaternion,types[s.kind].size,tolerance);
  if(d<=high&&(!target||d<target.distance))target={scrap:s,pile:null,kind:s.kind,distance:d};
 }
 const nearPile=bulkPile.aimAt(handAimRay,target?.distance??high,tolerance);
 return nearPile?{scrap:null,pile:nearPile.piece,kind:nearPile.piece.kind,distance:nearPile.distance}:target;
}
function canLift(target:HandTarget|null){
 if(!target||!canGrab())return false;
 const spec=types[target.kind];return spec.mass<=2&&spec.vol<=(held.length?1:2);
}
const inHandRange=()=>{const hit=aimHand();return canLift(hit)?hit?.scrap:null;};
// A magnet cannot acquire material through a real wall or machine. In
// particular, after an obstructed part is released, its short cooldown
// must not create a repeating invisible tether across the same barrier.
// Only fixed/kinematic collision bodies block; other loose scrap may be
// acquired together. Limit the ray to competitive cone candidates.
const magnetRayFrom=new P.Vec3(),magnetRayTo=new P.Vec3();
function magnetLineClear(x:number,y:number,z:number){
 const at=camera.position,d=Math.hypot(x-at.x,y-at.y,z-at.z);
 if(d<.12)return true;
 magnetRayFrom.set(at.x,at.y,at.z);magnetRayTo.set(x,y,z);
 let clear=true;
 phys.raycastAll(magnetRayFrom,magnetRayTo,{skipBackfaces:true,checkCollisionResponse:true},hit=>{
  const body=hit.body;
  if(body&&(body.type===P.Body.STATIC||body.type===P.Body.KINEMATIC)&&hit.distance>.035&&hit.distance<d-.08){clear=false;hit.abort();}
 });
 return clear;
}
function grabPile(hand:boolean,range:number,cone:number,maxMass=Infinity,maxVolume=Infinity){
 if(!hand&&items.reduce((n,s)=>n+(!s.gone?1:0),0)>=MAX_LIVE_STOCK-1)return null;
 const piece=bulkPile.pick(camera.position,forward(),range,1-cone,hand,maxMass,maxVolume);
 return piece&&!hand&&!magnetLineClear(piece.x,piece.y,piece.z)?null:piece;
}
function takePile(p:PilePick|null){
 if(!p||liveStock()>=(chutePending?STREAM_LIMIT:MAX_LIVE_STOCK)||!bulkPile.take(p))return null;
 const s=spawn(p.kind,p.x,p.z,p.y);s.body.quaternion.copy(p.rotation as any);s.mesh.quaternion.copy(p.rotation);return s;
}
const magnetReleasedAt=new WeakMap<Scrap,number>();
type BlockedMagnetRay={until:number;ax:number;ay:number;az:number;bx:number;by:number;bz:number};
const blockedMagnetRays=new WeakMap<Scrap,BlockedMagnetRay>();
function magnetCandidateClear(s:Scrap){
 const a=camera.position,b=s.body.position,old=blockedMagnetRays.get(s);
 // A large stationary pile behind a wall should not fire dozens of
 // identical physics rays every frame. Movement invalidates immediately,
 // and doors/moving equipment get rechecked after a short 100 ms interval.
 if(old&&now<old.until&&(a.x-old.ax)**2+(a.y-old.ay)**2+(a.z-old.az)**2<.08**2&&(b.x-old.bx)**2+(b.y-old.by)**2+(b.z-old.bz)**2<.08**2)return false;
 if(magnetLineClear(b.x,b.y,b.z)){blockedMagnetRays.delete(s);return true;}
 blockedMagnetRays.set(s,{until:now+.10,ax:a.x,ay:a.y,az:a.z,bx:b.x,by:b.y,bz:b.z});return false;
}
function choose(range:number,cone:number,hand:boolean,maxMass=Infinity,maxVolume=Infinity){
 const aim=forward();let best=Infinity,target:Scrap|null=null;
 for(const s of items){
  if(s.mode!=='loose'||s.gone||(!hand&&(s.material!=='metal'||(magnetReleasedAt.get(s)??-Infinity)>now))||(hand&&s.mass>2)||s.mass>maxMass||s.volume>maxVolume) continue;
  const off=V(s.body.position.x,s.body.position.y,s.body.position.z).sub(camera.position), d=off.length();
  const dot=off.normalize().dot(aim);
  if(d>range||dot<1-cone)continue;
  const rank=d+(1-dot)*11;
  if(rank<best&&(hand||magnetCandidateClear(s))){target=s;best=rank;}
 }
 return target;
}
const controls=[lever,paperLever,depotLever,carLever,fiberLever,plasticLever,...dockLevers];
const gripCenter=V(),gripRotation=new T.Quaternion();
function industrialGrip(){
 if(held.length||mag.length)return null;
 handAimRay.set(camera.position,forward());
 let nearest=3.25,action:(()=>void)|null=null;
 for(const [art,enabled,fn] of [[roofFeedArt.lever,true,()=>orderShipment()],[roofAutoArt,!!save.chuteAuto,toggleRoofAuto],[cartonAutoArt,!!save.cartonAuto,toggleCartonAuto],[collectorArt,!!save.collector,toggleCollector]] as const){
  if(!enabled||!art.root.visible)continue;
  const d=aimBoxDistance(handAimRay,art.point(),art.grip.getWorldQuaternion(gripRotation),[.13,.28,.13],touch?.07:.035);
  if(d<nearest){action=fn;nearest=d;}
 }
 return action;
}
function gripAimed(){
 handAimRay.set(camera.position,forward());
 let nearest=3.25,hit:T.Group|null=null;
 for(const mount of controls){
  if(!mount.parent?.visible||!mount.parent.parent?.visible)continue;
  if(mount.getWorldPosition(gripCenter).distanceToSquared(camera.position)>15)continue;
  const arm=mount.getObjectByName('Schalthebel')!;
  arm.localToWorld(gripCenter.set(0,.49,0));
  const size=mount.scale.x;
  const d=aimBoxDistance(handAimRay,gripCenter,arm.getWorldQuaternion(gripRotation),[.39*size,.17*size,.17*size],touch?.07:.035);
  if(d<nearest){hit=mount;nearest=d;}
 }
 return hit;
}
function useGrip(mount:T.Group){
 if(mount===lever)return activatePress();
 if(mount===paperLever){
  if(!launchPaper())msg(paperLine.running?'Kartonband läuft.':paperLine.load.length?'Die letzten Kartons landen noch.':'Lege mindestens einen Karton ein.');
 }else if(mount===depotLever){
  if(depotPress.startNow())depotPressed=true;
  else msg(depotPress.running?'Lagerpresse läuft.':'Erst Metall einlegen.');
 }else if(mount===carLever)handleCarPress();
 else if(mount===fiberLever||mount===plasticLever)useResidue(mount===fiberLever?fiberLine:plasticLine,held.some(s=>!!s.sack));
 else switchLine(lines[dockLevers.indexOf(mount)]);
}
function pressAimed(){
 const off=pressPos.clone().sub(camera.position);
 return nearPress()&&off.normalize().dot(forward())>.72;
}
function aimed(at:T.Vector3,range:number) {
 const off=at.clone().sub(camera.position);
 return Math.hypot(pos.x-at.x,pos.z-at.z)<range&&off.normalize().dot(forward())>.71;
}
const upgradeAimed=()=>aimed(upgradeScreen,3.1);
// Purchased tablets travel in the inventory; legacy physical poses migrate without loss.
const tabletAimed=()=>false;
function showTablet(){groundTablet.visible=false;carriedTablet.visible=tabletHeld&&!reveal.active;}
function pickTablet(){const slot=toolInventory.slots.indexOf('tablet')+1;if(slot)selectToolSlot(slot);}
function tabletFloor(x:number,z:number){
 return yardInside(x,z,!!save.yard,.12,!!save.depot,!!save.industry)&&beltClear(x,z)&&depotClear(x,z)&&
  !(Math.abs(x)<1.4+save.size*.27&&Math.abs(z+6.2)<1.05+save.size*.18)&&
  !(Math.abs(x-PAPER_BIN.x)<.85&&Math.abs(z-PAPER_BIN.z)<.74);
}
function clearEquipment(){toolInventory.clearSelection();vacuumActive=false;tabletHeld=false;tool=active=false;device.visible=false;showTablet();}
function putTablet(){clearEquipment();persist();hud();msg('Tablet verstaut.');}
function trapFloor(x:number,z:number){return tabletFloor(x,z)&&obstacles.allows(x,z,.51)&&bulkPile.height(x,z)<.075;}
function trapAimed(){const t=rats.trapPlacement;return !!t&&aimBoxDistance(new T.Ray(camera.position,forward()),V(t.x,.23,t.z),new T.Quaternion().setFromAxisAngle(V(0,1,0),t.yaw),[.65,.39,.89],.035)<=2.2;}
function placeOrCollectTrap(){
 if(!save.trapCrafted||held.length||mag.length||pets.carrying){msg('Dafür brauchst du freie Hände.');return;}
 const t=rats.trapPlacement;
 if(t){if(trapAimed()){rats.takeTrap();msg('Rattenfalle wieder aufgenommen.');persist();hud();}else msg('Die Falle ist bereits aufgestellt. Geh hin, um sie aufzuheben.');return;}
 const direction=forward();direction.y=0;direction.normalize();
 const landing=pos.clone().addScaledVector(direction,1.25);
 if(!trapFloor(landing.x,landing.z)){msg('Hier ist kein freier, ebener Boden für die Falle.');return;}
 if(rats.placeTrap(landing.x,landing.z,yaw)){clearEquipment();persist();hud();emit('bin_light',landing,.45);msg('Rattenfalle aufgestellt. Ratten mit Schrott können sie auslösen.');}
}
function selectToolSlot(slot:number){
 if(roadDriving()){msg('Steig zuerst aus.');return;}
 if(!running||paused()||pets.carrying||activeRig()||utility.driving||cart.pushing||buildingBelt)return;
 if(held.length||mag.length){msg('Lege deine Ladung zuerst ab.');return;}
 toolInventory.updateOwned(toolOwnership(save));
 const next=toolInventory.toolAt(slot), same=toolInventory.selectedSlot===slot;
 clearEquipment();
 if(!same&&next){toolInventory.select(slot);tool=next==='magnet';tabletHeld=next==='tablet';device.visible=tool;showTablet();
  msg(next==='trap'?(rats.trapPlacement?'Rattenfalle anvisieren und aufnehmen.':'E oder Linksklick: Rattenfalle platzieren.'):
      next==='tablet'?'E: Maschinenübersicht öffnen.':next==='vacuum'?'E: Saugen · R / Rechtsklick: Material wechseln · volle Säcke automatisch':'Magnetpistole ausgewählt.');}
 persist();hud();
}
function updateToolUI(){
 // Older contextual actions may holster a tool automatically.
 const selected=toolInventory.selectedTool;
 if((selected==='magnet'&&!tool)||(selected==='tablet'&&!tabletHeld))toolInventory.clearSelection();
 inventoryUI?.update(toolInventory,{trapDeployed:!!rats.trapPlacement,hidden:!running||paused()||!!activeRig()||utility.driving||roadDriving()||cart.pushing||buildingBelt});
}
function openInventory(){if(!running||reveal.active||paused()||roadDriving())return;clearInput();inventoryUI?.update(toolInventory,{trapDeployed:!!rats.trapPlacement});inventoryUI?.open();releasePointerLock();}
function closeInventory(){syncWorkClock();inventoryUI?.close();resumeGameplayLook();}
function openQuickMenu(){if(!running||reveal.active||paused())return;clearInput();quickMenu.showModal();releasePointerLock();}
function closeQuickMenu(){closeGameplayDialog(quickMenu);}
function openTabletOverview(){
 if(!running||!tabletHeld||reveal.active||paused())return;
 const rows=q('tabletMachineList');rows.replaceChildren();
 const add=(name:string,detail:string)=>{const row=document.createElement('article');row.className='tabletMachineRow';const title=document.createElement('strong'),text=document.createElement('span');title.textContent=name;text.textContent=detail;row.append(title,text);rows.append(row);};
 add('Metallpresse',volume+'/'+capacity()+' Volumen · '+(cycle?'Läuft':'Bereit'));
 add('Kartonband',paperLine.load.length+'/'+paperLine.capacity+' · '+(paperLine.running?'Läuft':'Bereit'));
 add('Dachtrichter',chutePending+' Teile unterwegs · '+(save.chuteAutoOn?'Automatik an':'Manuell'));
 if(save.belt)add('Sortierband',sorter.volume+'/'+sorter.capacity+' · '+(sorter.blocked?'Blockiert':sorter.moving?'Läuft':'Bereit'));
 if(save.depotPress)add('Lagerpresse',depotPress.volume+'/'+depotPress.capacity+' · '+(depotPress.running?'Läuft':'Bereit'));
 if(save.carPress)add('Kfz-Presse',(loadedWreck()?'1/1 Wrack':'0/1 Wrack')+' · '+(carTime>0?'Läuft':'Bereit'));
 if(save.industry){add('Faserlinie',fiberLine.queue.length+'/'+fiberLine.capacity+' · '+(fiberLine.running?'Läuft':'Bereit'));add('Kunststoffanlage',plasticLine.queue.length+'/'+plasticLine.capacity+' · '+(plasticLine.running?'Läuft':'Bereit'));}
 for(const l of lines)if(save[l.dock.sector.key])add(l.dock.label+' · '+l.name,lineStatus(l)+' · Erlös '+money(save[l.sales]));
 clearInput();tabletOverview.showModal();releasePointerLock();
}
const vehicleAimRay=new T.Ray(),vehicleAimBounds=new T.Box3(),vehicleAimHit=V();
function utilityAimed(){
 if(!save.utility||utility.driving||camera.position.distanceToSquared(utility.model.position)>4.6**2)return false;
 const m=utility.model,rot=m.quaternion,large=utility.hasClawBed;
 // A legacy save can place the player inside the parked chassis. Never
 // mistake an outward ray from there for selecting the vehicle over a station.
 const local=camera.position.clone().sub(m.position).applyQuaternion(rot.clone().invert());
 if(Math.abs(local.x)<.86&&local.z> -1.36&&local.z<(large?1.95:1.36))return false;
 vehicleAimRay.set(camera.position,forward());
 // Range is measured to the vehicle hull, not its centre. The cab and
 // loading platform remain selectable while a ray beside them does not.
 const box=(y:number,z:number,size:number[])=>aimBoxDistance(vehicleAimRay,V(0,y,z).applyQuaternion(rot).add(m.position),rot,size,.045);
 const distance=Math.min(
  box(.98,-.62,[1.54,1.75,1.5]),
  box(.63,large?.91:.66,[large?1.83:1.52,large?1.16:.9,large?1.97:1.25]),
  box(.42,.12,[1.83,.65,large?3.25:2.65]));
 if(distance>2.35)return false;
 for(const wall of barriers){
  if(!wall.world)continue;
  const {lowerBound:lo,upperBound:hi}=wall.aabb;
  vehicleAimBounds.min.set(lo.x,lo.y,lo.z);vehicleAimBounds.max.set(hi.x,hi.y,hi.z);
  if(vehicleAimRay.intersectBox(vehicleAimBounds,vehicleAimHit)&&vehicleAimHit.distanceToSquared(vehicleAimRay.origin)<distance*distance)return false;
 }
 return true;
}
const vanDock=(p:T.Vector3,dist:number)=>utility.model.position.distanceTo(p.clone().setY(0))<dist;
const padAt=(p:{x:number,z:number})=>docks.find(d=>save[d.sector.key]&&Math.hypot(d.x-p.x,d.z-p.z)<3.9);
const hubLoad=()=>freightHubs.find(h=>save[h.b.sector]&&vanDock(h.park,2.05));
const vanLoadSite=()=>hubLoad()?'hub':padAt(utility.model.position)?'remote':vanDock(yardControl,3.9)?'yard':save.depot&&vanDock(depotControl,3.9)?'ramp':null;
const vanLoading=()=>!!vanLoadSite();
const PARK_SPEED=.30;
const parkedForFreight=()=>Math.abs(utility.speed)<=PARK_SPEED;
const ordinaryFreight=(s:Scrap)=>s.material!=='plastic'&&s.material!=='bulk';
const loadInReach=(s:Scrap)=>s.mode==='loose'&&!s.gone&&ordinaryFreight(s)&&
 Math.hypot(s.body.position.x-utility.model.position.x,s.body.position.z-utility.model.position.z)<(padAt(utility.model.position)?.relocated?3.65:3.45);
const depotClear=(x:number,z:number)=>!save.depotPress||Math.abs(x-depotMachine.x)>1.23||Math.abs(z-depotMachine.z)>.84;
const vanSpace=(x:number,z:number)=>obstacles.allows(x,z,.12,utility.model.position,utility.model)&&bulkPile.height(x,z)<.16&&yardInside(x,z,!!save.yard,.12,!!save.depot,!!save.industry)&&beltClear(x,z)&&depotClear(x,z)&&
 !((Math.abs(x)<1.29+save.size*.275&&Math.abs(z+6.2)<1.05+save.size*.18)||
 (Math.abs(x-PAPER_BIN.x)<.82&&Math.abs(z-PAPER_BIN.z)<.71));
// Vehicle corner samples alone can miss a person against the middle of
// the long XL tailgate. Check the actual rotated hull against the helper's
// entire envelope, including the load held out in front.
function helperVehicleGap(x:number,z:number,vehicleX:number,vehicleZ:number,heading:number){
 const dx=x-vehicleX,dz=z-vehicleZ,c=Math.cos(heading),s=Math.sin(heading);
 const lx=dx*c-dz*s,lz=dx*s+dz*c;
 return Math.max(Math.abs(lx)-.94,-1.31-lz,lz-(utility.hasClawBed?1.98:1.31));
}
const helperMargin=()=>helper.cargo?.75:.45;
function helperCanWalk(x:number,z:number){
 const m=utility.model;
 return !save.utility||helperVehicleGap(x,z,m.position.x,m.position.z,m.rotation.y)>=helperMargin();
}
function vehicleClearOfHelper(x:number,z:number,heading:number){
 const vehicle=utility.model,oldYaw=vehicle.rotation.y,offset=utility.hasClawBed?.335:0,w=utility.hasClawBed?1.88:1.64,length=utility.hasClawBed?3.29:2.62;
 const nextX=x+Math.sin(heading)*offset,nextZ=z+Math.cos(heading)*offset;
 const old={x:vehicle.position.x+Math.sin(oldYaw)*offset,z:vehicle.position.z+Math.cos(oldYaw)*offset,yaw:oldYaw};
 // Wheel/centre point samples miss narrow fixed poles between the wheels.
 // Use the full rotated hull against static/dynamic objects too, on each
 // swept motion step, without blocking escape from an older overlap.
 if(!obstacles.allowsFootprint(nextX,nextZ,w,length,heading,old,vehicle)||!looseContacts.allowsChassis(nextX,nextZ,w,length,heading,old))return false;
 if(!save.helper||!helper.root.visible)return true;
 const h=helper.root.position,m=utility.model;
 const gap=helperVehicleGap(h.x,h.z,x,z,heading);
 const previous=helperVehicleGap(h.x,h.z,m.position.x,m.position.z,m.rotation.y);
 // Allow an older invalid overlap to separate, never to deepen.
 return gap>=helperMargin()||gap>previous+1e-8;
}
let driveLook=0;
const fleetAimed=()=>!!save.pickup&&(aimed(fleetPanel,2.65)||(roadEnabled()&&aimed(roadUtilityPanel,2.65)));
function swapFleet(){
 if(utility.driving||!save.pickup)return;
 if(held.length||mag.length){msg('Leg deine Ladung zuerst ab.');return;}
 if(!vanDock(fleetPad,1.85)&&!(roadEnabled()&&vanDock(roadUtilityPad,1.85))){msg('Stell dein Fahrzeug auf den türkisen Wechselplatz am Anlieferhof.');return;}
 if(utility.cargo.length){msg('Entlade das Fahrzeug vor dem Wechsel.');return;}
 const next=!utility.isPickup;
 const p=utility.model.position;
 if(!utility.fits(p.x,p.z,utility.model.rotation.y,vanSpace,!!save.utilityBed,next)){
  msg('Stell das Fahrzeug mit genug Platz zum Wechseln ab.');return;
 }
 if(!utility.setPickup(next))return;
 save.pickupMode=Number(next);fitObstacles();persist();hud();
 msg(next?'Pickup bereit · 12 Volumen · schneller auf kurzen Touren.':'Transporter bereit · '+utility.cap+' Volumen.');
}
function loadUtility(s:Scrap){
 if(!ordinaryFreight(s))return false;
 if(!utility.receive(s))return false;
 const already=s.mode==='cart'||s.mode==='belt';s.forkRouted=false;s.builtRouted=false;s.mode='utility';if(!already)phys.removeBody(s.body);
 emit(contactSound(s,'bin_light'),utility.point(),.57);return true;
}
const depotPacking=new CargoLayout();
const DEPOT_BED={minX:-.97,maxX:.97,minZ:-.69,maxZ:.61,floor:.54};
// Fit actual shapes beneath the hydraulic platen, including dense XL
// batches. Compression scales position about the steel bed, not the centre.
function positionDepotLoad(scale=1){
 let top=DEPOT_BED.floor;
 for(const p of depotPacking.arrange(depotPress.queue,DEPOT_BED)){
  p.mesh.scale.y=scale;
  p.mesh.position.set(depotMachine.x+p.x,DEPOT_BED.floor+(p.y-DEPOT_BED.floor)*scale,depotMachine.z+p.z);
  p.mesh.rotation.set(0,p.yaw,0);
  top=Math.max(top,p.mesh.position.y+cargoBounds(p.mesh).max.y*scale);
 }
 return top;
}
function restoreDepotMetal(s:Scrap,manual=false){
 if((manual&&s.kind>=8)||!depotPress.accept(s,manual))return false;
 s.mode='depotPress';
 positionDepotLoad();
 return true;
}
let depotPressed=false;
function updateDepotPress(dt:number){
 depotPress.tick(dt,()=>{pullLever(depotLever,depotPressed);depotPressed=false;emit('press_auto',depotMachine,.95,2.32/depotPress.tierTime)},batch=>{
  const valid=batch.filter(s=>s.material==='metal');
  const earnings=valid.reduce((n,s)=>n+s.value,0);
  for(const s of batch){s.gone=true;scene.remove(s.mesh);}
  works.recover('metal',valid.length);save.cash+=earnings;save.sold+=valid.length;save.earnedMetal+=valid.length;recordMaterial(valid.length,earnings);
  chargeMisSort(batch.length-valid.length);
  const bonus=valid.length?recordJob(save,valid.length,0,'depot'):0;
  persist();checkAchievements();
  msg(bonus?'Auftrag erfüllt: +'+money(bonus)+' Bonus':'Lagerpresse: +'+money(earnings));
 });
 const p=depotPress.progress;
 const top=positionDepotLoad(1-T.MathUtils.smoothstep(p,.31,.55)*.69);
 // Do not travel through a partially compressed load during the stroke.
 depotJaw.position.y=Math.max(2.26-stroke(p)*1.44,top+depotJaw.scale.y/2);
 const cue=depotDrive(p,depotPress.volume>0);
 if(cue)emit(cue,depotMachine,.87,.78);
}
function driveUnload(){
 if(utility.cargo.some(s=>isBulky(s.kind))){msg('Für Sperrgut: auf der markierten Fläche abstellen und den Entladekran bedienen.');return;}
 if(!parkedForFreight()){msg('Erst anhalten, dann '+(vanLoading()?'laden.':'abladen.'));return;}
 if(vanLoading()){
  let n=0;
  for(const s of items){
   if(loadInReach(s)&&loadUtility(s))n++;
  }
  msg(n?n+' Teil(e) vom Anlieferplatz verladen.':'Keine passende Ladung in Reichweite.');return;
 }
 if(save.depotPress&&vanDock(depotDock,1.9)){
  if(depotPress.running){msg('Die Lagerpresse läuft noch.');return;}
  const n=utility.ship(restoreDepotMetal);
  if(n){
   const pickupJob=save.job===PICKUP_JOB;
   const bonus=pickupJob&&utility.isPickup?recordJob(save,n,0,'pickup'):0;
   persist();emit('bin_heavy',depotMachine,.7);
   msg(bonus?'Pickup-Kurztour abgeschlossen: +'+money(bonus)+' Lieferbonus.':
    pickupJob&&!utility.isPickup?'Metall angenommen. Für die Kurztour musst du den Pickup fahren.':
    n+' Metallteile abgeladen. Karton bleibt im Fahrzeug.');
  }
  else msg(utility.cargo.some(s=>s.material==='metal')?'Die Lagerpresse hat zu wenig freien Platz.':'Die Lagerpresse nimmt nur Metall an.');
  return;
 }
 const target=save.belt&&vanDock(BELT_IN,3.55)?loadSorter:vanDock(paperTarget,3.2)?depositPaper:vanDock(pressPos,3.15)?deposit:null;
 if(!target){msg('Fahr zum Anlieferplatz, zur Presse, zum Karton oder zum Sortierband.');return;}
 const n=utility.ship(target);msg(n?n+' Teil(e) abgeladen.':'Nichts Passendes oder die Station ist voll.');
}
// Cab exits need the player's footprint and all nearby vehicles/machines,
// rather than the vehicle's collision query, which ignores its own chassis.
function safeCabExit(x:number,z:number){
  return yardInside(x,z,!!save.yard,.245,!!save.depot,!!save.industry)&&
   obstacles.allows(x,z,.245)&&looseContacts.allows(x,z,.245,0,1.78,.18)&&bulkPile.height(x,z)<.20;
}
// Before these existing visible service props acquired physical bodies,
 // a saved player, tablet or loose piece could occupy their interior.
 // Recover only poses that overlap one of the newly installed bodies.
function parkServiceConflict(x:number,z:number,padX:number,padZ=padX,low=0,high=1.78){
 return !!save.industry&&outdoorDecorBodies.some(p=>low<p.h&&high>0&&Math.abs(x-p.x)<p.w/2+padX&&Math.abs(z-p.z)<p.d/2+padZ);
}
function parkServiceEscape(x:number,z:number,pad:number,valid:(x:number,z:number)=>boolean){
 const candidates:{x:number;z:number}[]=[];
 for(const p of outdoorDecorBodies)if(Math.abs(x-p.x)<p.w/2+pad&&Math.abs(z-p.z)<p.d/2+pad){
  for(const side of [-1,1])for(const extra of [.08,.35,.75,1.3,2]){
   candidates.push({x:p.x+side*(p.w/2+pad+extra),z},{x,z:p.z+side*(p.d/2+pad+extra)});
  }
 }
 candidates.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));
 for(const p of candidates)if(!parkServiceConflict(p.x,p.z,pad)&&valid(p.x,p.z))return p;
 for(let r=.6;r<=8;r+=.4)for(let i=0;i<16;i++){const a=i*Math.PI/8,nx=x+Math.cos(a)*r,nz=z+Math.sin(a)*r;if(!parkServiceConflict(nx,nz,pad)&&valid(nx,nz))return {x:nx,z:nz};}
 return undefined;
}
function repairParkServicePlayerPose(){
 if(parkServiceConflict(pos.x,pos.z,.245)){
  const to=parkServiceEscape(pos.x,pos.z,.245,safeCabExit);
  if(to)pos.set(to.x,bulkPile.height(to.x,to.z),to.z);
 }
 if(save.tablet&&parkServiceConflict(groundTablet.position.x,groundTablet.position.z,.12)){
  const to=parkServiceEscape(groundTablet.position.x,groundTablet.position.z,.12,(x,z)=>tabletFloor(x,z)&&obstacles.allows(x,z,.12)&&bulkPile.height(x,z)<.20);
  if(to)groundTablet.position.set(to.x,bulkPile.height(to.x,to.z),to.z);
 }
}
function toggleDrive(){
 if(utility.driving){
  if(!parkedForFreight()){msg('Erst anhalten, dann aussteigen.');return;}
  const y=utility.model.rotation.y,p=utility.model.position;
  const choices=[1.24,-1.24,1.8,-1.8].map(n=>p.clone().add(V(Math.cos(y)*n,0,-Math.sin(y)*n)));
  obstacles.sync();
  const out=choices.find(v=>safeCabExit(v.x,v.z));
  if(!out){msg('Kein Platz zum Aussteigen.');return;}
  utility.driving=false;resetVehicleCamera();viewmodel.visible=true;utility.speed=0;pos.copy(out);yaw=y;pitch=-.10;q('drop').textContent='Werfen';q<HTMLButtonElement>('drop').disabled=false;msg(utility.name+' abgestellt.');return;
 }
 if(held.length||mag.length){drop(true);return;}
 active=false;tool=false;device.visible=false;utility.driving=true;resetVehicleCamera();viewmodel.visible=false;utility.speed=0;
 q('tool').textContent='Hand';q('drop').textContent='Laden';driveLook=0;pitch=-.10;pos.copy(utility.model.position);clearInput();
 msg('WASD oder Steuerkreis · Aktion steigt aus · Werfen lädt oder entlädt.');
}
const paperAimed=()=>aimed(paperTarget,3.15);
const cartonAutoAimed=()=>!!save.cartonAuto&&(preciseControl(cartonControl,2.6)||preciseControl(cartonAutoArt.point(),2.6));
const paperSettling=()=>deliveries.some(d=>d.material==='paper');
function launchPaper(auto=false){
 if(!paperLine.start(paperSettling()))return false;
 pullLever(paperLever,!auto);emit('lever',paperTarget,.74,1.06);
 msg(auto?'Kartonband automatisch gestartet.':'Kartonband läuft.');
 persist();return true;
}
function toggleCartonAuto(){
 save.cartonAutoOn=save.cartonAutoOn?0:1;cartonReadyIn=paperLine.load.some(s=>s.material!=='paper')?3:.45;
 persist();hud();msg(save.cartonAutoOn?'Karton-Automatik eingeschaltet.':'Karton-Automatik aus. Volle Boxen wieder von Hand starten.');
}
function tickCartonAuto(dt:number){
 if(!save.cartonAutoOn||!paperLine.full||paperLine.running||paperSettling()){cartonReadyIn=paperLine.load.some(s=>s.material!=='paper')?3:.45;return;}
 cartonReadyIn-=dt;
 if(cartonReadyIn<=0)launchPaper(true);
}
const beltAimed=()=>save.belt>0&&aimed(BELT_IN,3.25);
const beltClear=(x:number,z:number)=>!save.belt||z> -8.1||z< -9.28||x< -4.55||x>5.08;
const cartAimed=()=>save.cart>0&&aimed(cart.handle,2.55);
const cartSpace=(x:number,z:number,heading=cart.root.rotation.y)=>{
 const old={x:cart.root.position.x,z:cart.root.position.z,yaw:cart.root.rotation.y};
 // Full oriented deck including caster edges and handle, not a center dot.
 const offset=.035,w=1.13,d=1.55;
 const pose=(p:typeof old)=>({x:p.x+Math.sin(p.yaw)*offset,z:p.z+Math.cos(p.yaw)*offset,yaw:p.yaw});
 const next=pose({x,z,yaw:heading}),prev=pose(old);
 if(!obstacles.allowsFootprint(next.x,next.z,w,d,heading,prev,cart.root)||
    !looseContacts.allowsChassis(next.x,next.z,w,d,heading,prev,.035))return false;
 const groundClear=(u:number,v:number)=>yardInside(u,v,!!save.yard,.035,!!save.depot,!!save.industry)&&beltClear(u,v)&&depotClear(u,v)&&
 !((Math.abs(u)<1.62+save.size*.275&&Math.abs(v+6.2)<1.34+save.size*.18)||
 (Math.abs(u-PAPER_BIN.x)<1.13&&Math.abs(v-PAPER_BIN.z)<1.16));
 for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2]){
  const a=next.x+Math.cos(heading)*u+Math.sin(heading)*v,b=next.z-Math.sin(heading)*u+Math.cos(heading)*v;
  const oa=prev.x+Math.cos(old.yaw)*u+Math.sin(old.yaw)*v,ob=prev.z-Math.sin(old.yaw)*u+Math.cos(old.yaw)*v;
  if(!groundClear(a,b)&&groundClear(oa,ob))return false;
  const h=bulkPile.height(a,b);if(h>=.20&&h>bulkPile.height(oa,ob)+.001)return false;
 }
 return true;
};
let fullCartTour=false;
function receiveInCart(s:Scrap){
 if(s.material==='plastic'||s.material==='bulk')return false;
 if(!cart.receive(s))return false;
 s.forkRouted=false;s.builtRouted=false;s.mode='cart';phys.removeBody(s.body);cart.sync();if(cart.volume>=10)fullCartTour=true;
 emit(contactSound(s,'bin_light'),cart.handle,.51,.93);return true;
}
function loadSorter(s:Scrap){
 if(s.material==='plastic'||s.material==='bulk')return false;
 if(s.material==='metal'&&s.volume>capacity()||!sorter.load(s))return false;
 const fromCart=s.mode==='cart'||s.mode==='utility'||s.mode==='helper';s.mode='belt';if(!fromCart)phys.removeBody(s.body);
 emit(contactSound(s,'bin_light'),BELT_IN,.54);return true;
}
function shipCart(handle:(s:Scrap)=>boolean){
 const n=cart.ship(handle);
 if(n===0||cart.cargo.length>0||!fullCartTour)return n;
 fullCartTour=false;save.cartTours++;persist();checkAchievements();return n;
}
function unloadCart(){
 if(beltAimed()){
  const n=shipCart(loadSorter);msg(n?n+' Teil(e) auf das Sortierband geladen.':cart.cargo.length?'Band voll oder Teil zu groß für die Presse.':'Der Wagen ist leer.');
 }else if(paperAimed()){
  if(paperLine.full){cart.pushing=false;sound.wheels(0);msg('Wagen geparkt. Starte jetzt das Kartonband.');return;}
  const n=shipCart(depositPaper);
  if(n)msg(n+' Kartonteil(e) aus dem Wagen sortiert.');
  else msg('Kein Karton auf dem Wagen.');
 }else if(pressAimed()){
  const n=shipCart(deposit);
  if(n)msg(n+' Metallteil(e) in die Presse geladen.');
  else msg(cycle?'Die Presse läuft.':cart.cargo.some(s=>s.material==='metal')?'Trichter zu klein oder gerade voll.':'Kein Metall auf dem Wagen.');
 }else{
  cart.pushing=false;sound.wheels(0);msg('Rollwagen geparkt.');
 }
}
const preciseControl=(at:T.Vector3,range:number)=>aimed(at,range)&&at.clone().sub(camera.position).normalize().dot(forward())>.95;
const intakeAimed=()=>aimed(intakeTarget,3.65)||preciseControl(roofFeedArt.lever.point(),3.65);
const roofAutoAimed=()=>!!save.chuteAuto&&(preciseControl(roofAutoTarget,2.65)||preciseControl(roofAutoArt.point(),2.65));
const liveStock=()=>items.filter(s=>!s.gone).length;
const stockIn=(min:number,max:number)=>items.reduce((count,s)=>{
 if(s.gone)return count;
 const p=s.mode==='loose'?s.body.position:s.mesh.position;
 const area=p.x>=11&&(p.z<2.36||p.z>10.89||p.x>=73)?sectorAt(p.x,p.z):null;
 const x=area?(area.key==='yard'?18:area.key==='depot'?40:60):p.x;
 return x>=min&&x<max?count+1:count;
},0);
const inHall=()=>stockIn(-Infinity,GATE_X+.28);
const inYard=()=>stockIn(GATE_X+.28,DEPOT_GATE_X);
const inDepot=()=>stockIn(DEPOT_GATE_X,INDUSTRY_GATE_X);
const aimedHub=()=>freightHubs.find(h=>save[h.b.sector]&&preciseControl(h.panel,2.8));
const aimedXLHub=()=>freightHubs.find(h=>save[h.b.sector]&&h.xl&&preciseControl(h.xl,2.8));
const yardAimed=()=>!!save.yard&&(aimedHub()?.b.sector==='yard'||preciseControl(yardReceiving,2.66)||aimed(yardControl,3.5));
const xlAimed=()=>!!save.yard&&(!!aimedXLHub()||aimed(xlControl,2.6));
const depotAimed=()=>!!save.depot&&(aimedHub()?.b.sector==='depot'||aimed(depotPanel,2.85));
const jobAimed=()=>!!save.yard&&aimed(jobBoard,2.75);
q('achievementBack').onclick=()=>closeGameplayDialog(achievementsMenu);
q('quickClose').onclick=closeQuickMenu;
q('quickAchievements').onclick=()=>{syncWorkClock();quickMenu.close();openAchievements();};
q('quickInventory').onclick=()=>{syncWorkClock();quickMenu.close();openInventory();};
function renderCraft(){
 const root=q('craftRecipes');root.replaceChildren();
 for(const recipe of craftViews(save)){
  const row=document.createElement('article');row.className='craftRecipe';
  const title=document.createElement('strong');title.textContent=recipe.name;
  const cost=document.createElement('span');cost.textContent='Material: '+recipe.cost;
  const where=document.createElement('span');where.textContent='Ort: '+recipe.where;
  const status=document.createElement('small');status.textContent=recipe.locked?'Gesperrt · '+recipe.detail:recipe.detail;
  status.setAttribute('data-state',recipe.locked?'locked':'ready');row.append(title,cost,where,status);
  if(recipe.id==='belt'||recipe.id==='trap'){
   const button=document.createElement('button');
   const selected=recipe.selectable&&benchRecipe(save)===recipe.id;
   button.textContent=selected?'Ausgewählt an der Werkbank':'An der Werkbank herstellen';
   button.disabled=!recipe.selectable;button.setAttribute('aria-pressed',String(selected));
   button.onclick=()=>{if(!recipe.selectable)return;save.craftMode=recipe.id==='trap'?1:0;persist();renderCraft();};
   row.append(button);
  }
  root.append(row);
 }
}
function openCraft(){if(!running||paused()||reveal.active)return;clearInput();renderCraft();craftDialog.showModal();releasePointerLock();}
q('quickCraft').onclick=()=>{syncWorkClock();quickMenu.close();openCraft();};
q('craftButton').onclick=openCraft;
q('craftBack').onclick=()=>closeGameplayDialog(craftDialog);
q('quickMenuButton').onclick=openQuickMenu;
q('tabletOverviewClose').onclick=()=>closeGameplayDialog(tabletOverview);
if(typeof document.createElementNS==='function')inventoryUI=new ToolInventoryUI(q('toolHotbar'),inventoryDialog,{select:selectToolSlot,swap:(from,to)=>{if(toolInventory.swap(from,to)){persist();inventoryUI?.update(toolInventory,{trapDeployed:!!rats.trapPlacement});}},open:openInventory,close:closeInventory},toolThumbnails(device,rats.trapModel,groundTablet,suctionArt.root));
q('rewardReceiptClose').onclick=()=>closeGameplayDialog(rewardReceipt);
function showRewardReceipt(earned:ReadonlyArray<(typeof BADGES)[number]>){
 const cards=q('rewardCards');cards.replaceChildren();
 q('rewardCount').textContent=earned.length===1?'1 Belohnung erhalten':earned.length+' Belohnungen erhalten';
 const selectors:HTMLButtonElement[]=[];
 const show=(index:number)=>{
  for(const [i,button] of selectors.entries())button.setAttribute('aria-pressed',String(i===index));
  q('rewardDetailTitle').textContent=earned[index].reward;
  q('rewardDetailBody').textContent=descriptions[earned[index].id];
 };
 earned.forEach((badge,i)=>{
  const b=document.createElement('button');b.type='button';b.className='rewardChoice';
  const name=document.createElement('strong');name.textContent=badge.reward;
  const source=document.createElement('span');source.textContent=badge.name;
  b.append(name,source);b.onclick=()=>show(i);cards.append(b);selectors.push(b);
 });
 show(0);syncWorkClock();rewardReceipt.showModal();
}
document.querySelectorAll<HTMLButtonElement>('.achievementOpen').forEach(b=>b.onclick=openAchievements);
let achievementMap:AchievementMap|undefined;
function updateTrackedAchievement(){
 const host=q('trackedAchievement');if(trackedAchievement===null){host.hidden=true;return;}const value=achievementViews(save).find(v=>v.id===trackedAchievement);
 host.hidden=!value;if(!value)return;const t='Verfolgt · '+value.name+' · '+value.progressText+(value.claimed?' ✓':'');if(host.textContent!==t)host.textContent=t;
}
function claimAchievement(id:AchievementId){const received=redeemReady(save,id);if(received.length){syncAwards();persist();showAchievements();showRewardReceipt(received);sound.play('tick_1',.43);updateTrackedAchievement();}}
function showAchievements(){
 const list=q('achievementList');
 if(typeof document.createElementNS==='function'){
  list.hidden=true;q('achievementGraph').hidden=false;
  achievementMap??=new AchievementMap(q('achievementGraph'),{onTrack:id=>{trackedAchievement=id;updateTrackedAchievement();persist();},onClaim:claimAchievement});
  achievementMap.update(save,trackedAchievement);return;
 }
 list.replaceChildren();
 for(const badge of BADGES){
  const progress=Math.min(badge.progress(save),badge.amount), claimed=hasBadge(save,badge.id);
  const entry=document.createElement('article');entry.className='achievementRow';
  const title=document.createElement('strong');title.textContent=badge.name;
  const detail=document.createElement('span');detail.textContent=badge.goal+' · '+('progressText' in badge?badge.progressText(save):progress+'/'+badge.amount);
  const reward=document.createElement('span');reward.textContent=badge.reward;
  const button=document.createElement('button');button.textContent=claimed?'Abgeholt':'Abholen';button.disabled=claimed||progress<badge.amount;
  button.onclick=()=>claimAchievement(badge.id);
  entry.append(title,detail,reward,button);list.append(entry);
 }
}
function openAchievements(){if(achievementsMenu.open||reveal.active)return;clearInput();showAchievements();achievementsMenu.showModal();releasePointerLock();}
let completedBadges=BADGES.reduce((bits,b)=>b.progress(save)>=b.amount?bits|(1<<b.id):bits,0);
function checkAchievements(){
 updateTrackedAchievement();
 for(const badge of BADGES){
  const bit=1<<badge.id;
  if(!(completedBadges&bit)&&badge.progress(save)>=badge.amount){
   completedBadges|=bit;notifyPet('Erfolg freigeschaltet',badge.name+' · Belohnung unter Erfolge');
  }
 }
}
q('jobBack').onclick=()=>closeGameplayDialog(jobMenu);
function closeJobConfirm(){
 q('jobConfirm').hidden=true;q('jobCancel').hidden=!save.job;
}
q('jobCancel').onclick=()=>{
 if(!jobMenu.open||!save.job)return;
 q('jobCancel').hidden=true;q('jobConfirm').hidden=false;
 q('jobKeep').focus?.();
};
q('jobKeep').onclick=closeJobConfirm;
q('jobCancelConfirm').onclick=()=>{
 if(!jobMenu.open||q('jobConfirm').hidden||!cancelJob(save))return;
 persist();renderJobBoard();msg('Auftrag abgebrochen. Geld und Material bleiben erhalten.');
};
let customerUI:CustomerJobUI|undefined,lastCustomerPaid='';
let plannedSortMaterial:CustomerMaterial|null=null;
let plannedStock:StockPlan|null=null;
let plannedTransferRoute:TransferRoute='storage-sort';
const roadEnabled=()=>!!(save.industry&&empire.roadLicense&&roadFleet?.model.visible);
// The scheduled and assigned driver share the logistics loading bay. Let the
// scheduled truck finish its trip, then reserve the bay until the assigned
// truck has returned; two vehicles never wait nose-to-nose on that spur.
const sharedLogistics=()=>!!(empire.autoRoute&&(empire.driverJob?.site==='logistics'||empire.secondDriverJob?.site==='logistics'));
const scheduledAtBerth=()=>empire.autoRemaining>=172;
const driverWaitingForBay=(driver:DriverSlot=1)=>!!(empire.autoRoute&&(driver===2?empire.secondDriverJob:empire.driverJob)?.site==='logistics')&&!scheduledAtBerth();
const roadDriving=()=>!!roadFleet?.driving;
const roadNear=()=>roadEnabled()&&!!roadFleet&&Math.hypot(pos.x-roadFleet.model.position.x,pos.z-roadFleet.model.position.z)<roadFleet.spec.depth/2+2.5;
const roadDepotNear=(p:{x:number,z:number})=>Math.abs(p.x-ROAD_DEPOT.x)<=ROAD_DEPOT.w/2-1&&Math.abs(p.z-ROAD_DEPOT.z)<=ROAD_DEPOT.d/2-1;
const satelliteSite=CUSTOMER_SITES.find(s=>s.id==='satellite')!;
const satelliteNear=(p:{x:number,z:number})=>empire.satellite&&Math.hypot(p.x-satelliteSite.x,p.z-satelliteSite.z)<10;
const warehouseMode=()=>save.industry?(empire.satellite&&Math.hypot(pos.x-SATELLITE_PANEL.x,pos.z-SATELLITE_PANEL.z)<3.1?'satellite':Math.hypot(pos.x-PARK_STOCKROOM.x,pos.z-PARK_STOCKROOM.z)<3.1?'stockroom':Math.hypot(pos.x-PARK_RESEARCH.x,pos.z-PARK_RESEARCH.z)<3.1?'research':Math.hypot(pos.x-PARK_RECEIPT.x,pos.z-PARK_RECEIPT.z)<3.1?'receipt':Math.hypot(pos.x-PARK_STORAGE.x,pos.z-PARK_STORAGE.z)<3.1?'storage':Math.hypot(pos.x-PARK_SORT.x,pos.z-PARK_SORT.z)<3.1?'sorting':Math.hypot(pos.x-PARK_PLASTIC.x,pos.z-PARK_PLASTIC.z)<3.1?'plastic':Math.hypot(pos.x-PARK_SERVICE_PANEL.x,pos.z-PARK_SERVICE_PANEL.z)<3.1?'service':Math.hypot(pos.x-PARK_WRECK.x,pos.z-PARK_WRECK.z)<3.1?'dismantle':Math.hypot(pos.x-PARK_WOOD.x,pos.z-PARK_WOOD.z)<3.1?'wood':plantMaterials.find(m=>Math.hypot(pos.x-PARK_PLANTS[m].panel.x,pos.z-PARK_PLANTS[m].panel.z)<3.1)??null):null;
const serviceAvailable=()=>!!(roadEnabled()&&roadFleet&&!roadFleet.driving&&roadFleet.phase==='idle'&&Math.abs(roadFleet.speed)<.10&&parkBayNear(roadFleet.model.position,PARK_SERVICE_BAY)&&Math.hypot(pos.x-PARK_SERVICE_PANEL.x,pos.z-PARK_SERVICE_PANEL.z)<3.1);
const dispatchAimed=()=>!!save.industry&&[ROAD_DISPATCH,PARK_OFFICE,PARK_WORKSHOP,PARK_FLEET_PANEL].some(o=>Math.hypot(pos.x-o.x,pos.z-o.z)<3.1);
const customerCargo=(a:NonNullable<Endgame['active']>):RoadCargo=>({jobId:a.id,vehicle:a.vehicle,kind:a.vehicle==='tow'?'wreck':a.vehicle==='flatbed'?'car':a.material==='bulk'?'bulk':a.material==='rubble'?'rubble':a.material==='tires'?'tires':a.material==='hazardous'?'sealed':a.material==='bio'?'organics':'boxes'});
// Swept vehicle movement also checks existing dynamic obstacles and loose
// factory scrap. The road fleet is separate from the original yard utility.
const roadSpace:RoadAvailable=(x,z,w,d,yaw,old)=>{
 if(!save.industry)return false;
 const c=Math.cos(yaw),sn=Math.sin(yaw),f=roadFleet!;
 for(const u of [-w/2,0,w/2])for(const v of [-d/2,-d/4,0,d/4,d/2]){
  const px=x+c*u+sn*v,pz=z-sn*u+c*v;
  // Trucks may use the connected outdoor access road. Only the starter
  // hall and closed/off-map areas remain excluded, not the x=109 seam.
  if(px<GATE_X+.25||!yardInside(px,pz,!!save.yard,.09,!!save.depot,!!save.industry))return false;
 }
 if(!obstacles.allowsFootprint(x,z,w,d,yaw,old,f.model))return false;
 if(!looseContacts.allowsChassis(x,z,w,d,yaw,old))return false;
 return true;
};
const autoSpace:RoadAvailable=(x,z,w,d,yaw,old)=>{
 if(!save.industry||!empire.autoRoute||!autoFleet)return false;
 // AutomaticRoute already checks every swept point against paved geometry.
 // Live physical obstacles (including the manually driven truck) and the
 // walking player can block the truck; in that case its route timer waits.
 if(!obstacles.allowsFootprint(x,z,w,d,yaw,old,autoFleet.model)||!looseContacts.allowsChassis(x,z,w,d,yaw,old))return false;
 const c=Math.cos(yaw),sn=Math.sin(yaw),dx=pos.x-x,dz=pos.z-z;
 if(Math.abs(dx*c-dz*sn)<w/2+.40&&Math.abs(dx*sn+dz*c)<d/2+.40)return false;
 return true;
};
const dispatchSpaceFor=(driver:DriverSlot):RoadAvailable=>(x,z,w,d,yaw,old)=>{
 const fleet=driver===2?dispatchFleet2:dispatchFleet;
 if(!save.industry||!empire.driver||!fleet||(driver===2&&!empire.secondDriver))return false;
 if(!obstacles.allowsFootprint(x,z,w,d,yaw,old,fleet.model)||!looseContacts.allowsChassis(x,z,w,d,yaw,old))return false;
 const c=Math.cos(yaw),sn=Math.sin(yaw),dx=pos.x-x,dz=pos.z-z;
 if(Math.abs(dx*c-dz*sn)<w/2+.40&&Math.abs(dx*sn+dz*c)<d/2+.40)return false;
 return true;
};
const dispatchSpace=dispatchSpaceFor(1),dispatchSpace2=dispatchSpaceFor(2);
const shuttleUnlocked=()=>!!(save.industry&&empire.satellite&&empire.driver);
const shuttleSpace:RoadAvailable=(x,z,w,d,yaw,old)=>{
 if(!save.industry||!shuttle.owned||!shuttleFleet)return false;
 if(!obstacles.allowsFootprint(x,z,w,d,yaw,old,shuttleFleet.model)||!looseContacts.allowsChassis(x,z,w,d,yaw,old))return false;
 const c=Math.cos(yaw),sn=Math.sin(yaw),dx=pos.x-x,dz=pos.z-z;
 return !(Math.abs(dx*c-dz*sn)<w/2+.40&&Math.abs(dx*sn+dz*c)<d/2+.40);
};
const manualShuttlePriority=()=>!!(plannedSortMaterial||plannedStock||warehouse.shipment&&!warehouse.shuttleCargo||stockroom.shipment);
function shuttleBerthFree(f:ParkShuttleRoute){
 const p=SHUTTLE_BERTH,w=f.spec.width,d=f.spec.depth,c=Math.cos(p.yaw),sn=Math.sin(p.yaw);
 if(!shuttleSpace(p.x,p.z,w,d,p.yaw,p))return false;
 for(const u of [-w/2,0,w/2])for(let v=-d/2;v<=d/2+.01;v+=.4){
  const x=p.x+c*u+sn*v,z=p.z-sn*u+c*v;
  if(!obstacles.allows(x,z,.10,undefined,f.model)||!looseContacts.allows(x,z,.10,0,2.8,0))return false;
 }
 return true;
}
function tickParkShuttle(clockDt:number){
 const f=shuttleFleet;if(!f||!save.industry||!shuttle.owned||clockDt<=0)return;
 const state=shuttle.route,manual=manualShuttlePriority();
 if(f.model.visible&&!state&&!shuttle.ready(manual))return;
 obstacles.sync();
 if(!f.model.visible){if(!shuttleBerthFree(f))return;f.align(state,true);fitObstacles();}
 if(state){
  const changed=shuttle.tick(clockDt,f.canAdvance(state,clockDt,shuttleSpace),manualShuttlePriority());
  f.align(shuttle.route,true);
  if(changed){if(changed==='unloaded')msg('Werksfahrer · Material im Zwischenlager 06 eingelagert.');persist();}
 }else if(shuttle.ready(manual)&&shuttleBerthFree(f)&&shuttle.start(manual)){f.align(shuttle.route,true);persist();}
}
function renderParkShuttle(panel:HTMLElement){
 const box=document.createElement('section');box.className='customer-card';
 const title=document.createElement('strong');title.textContent='Werksfahrer · Warenannahme 05 → Lager 06';box.append(title);
 const line=document.createElement('p');line.textContent=shuttle.owned?'Geliefert: '+shuttle.units+' Einheiten · '+shuttle.tours+' Touren. Auswahl gilt ab der nächsten Beladung.':'Eigener Transporter: $'+SHUTTLE_COST+' · Außenlager und Vertragsfahrer erforderlich.';box.append(line);
 const button=(label:string,disabled:boolean,action:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=()=>{action();persist();renderJobBoard();};box.append(b);};
 if(!shuttle.owned){button('Werksfahrer einstellen · $'+SHUTTLE_COST,!shuttle.canBuy(save.cash,shuttleUnlocked()),()=>{const cost=shuttle.buy(save.cash,shuttleUnlocked());if(cost)save.cash-=cost;});}
 else {
  const j=shuttle.job,msg=document.createElement('p');msg.textContent=j?(shuttleFleet?.blocked?'Fahrweg blockiert · wartet':j.leg===0?'Fährt zur Warenannahme / Beladung':j.leg===1?'Fährt zum Lager / Entladung':'Rückfahrt zum Stellplatz'):(shuttle.enabled?'Wartet auf Material, freien Lagerplatz und Vorrang manueller Fracht.':'Automatik AUS');box.append(msg);if(j&&!shuttle.enabled){const note=document.createElement('p');note.textContent='Automatik AUS · laufende Fahrt wird beendet.';box.append(note);}
  const sel=document.createElement('select');sel.setAttribute('aria-label','Material für Werksfahrer');
  for(const material of SHUTTLE_MATERIALS){const opt=document.createElement('option');opt.value=material;opt.textContent=MATERIAL_NAMES[material];sel.append(opt);}sel.value=shuttle.material;sel.onchange=()=>{if(shuttle.choose(sel.value as CustomerMaterial))persist();};box.append(sel);
  button(shuttle.enabled?'Werksfahrer stoppen (Tour beenden)':'Werksfahrer starten',false,()=>{shuttle.setEnabled(!shuttle.enabled);});
 }
 panel.append(box);
}

function dispatchStartFree(offer:ContractOffer,driver:DriverSlot=1){
 const fleet=driver===2?dispatchFleet2:dispatchFleet;if(!fleet)return false;
 const duration=driverTripDuration(offer.site,offer.vehicle,driver);
 const job:DriverJob={...offer,duration,remaining:duration,netReward:empire.driverNetReward(offer.id),phase:'outbound',progress:0};
 const p=fleet.poseAt(job),spec=ROAD_SPECS[offer.vehicle],c=Math.cos(p.yaw),sn=Math.sin(p.yaw);
 if(!(driver===2?dispatchSpace2:dispatchSpace)(p.x,p.z,spec.width,spec.depth,p.yaw,p))return false;
 for(const u of [-spec.width/2,0,spec.width/2])for(let v=-spec.depth/2;v<=spec.depth/2+.001;v+=.4)
  if(!obstacles.allows(p.x+c*u+sn*v,p.z-sn*u+c*v,.10,undefined,fleet.model))return false;
 return true;
}
const roadStrict:RoadAvailable=(x,z,w,d,yaw,old)=>{
 if(!roadSpace(x,z,w,d,yaw,old))return false;
 const c=Math.cos(yaw),sn=Math.sin(yaw);
 for(const u of [-w/2,0,w/2])for(let v=-d/2;v<=d/2+.01;v+=Math.min(.45,d/4)){
  const px=x+c*u+sn*v,pz=z-sn*u+c*v;
  if(!obstacles.allows(px,pz,.10,undefined,roadFleet!.model)||!looseContacts.allows(px,pz,.10,0,2.8,0))return false;
 }
 return true;
};
function syncParkedFleet(){
 let changed=false;
 if(save.industry)for(const s of PARK_FLEET_SLOTS)if(empire.vehicles.includes(s.key)&&!parkedFleet.some(e=>e.type===s.key)){
  const v=new RoadFleet(scene,{x:s.x,z:s.z,yaw:s.yaw});
  if(s.key!=='van')v.select(s.key,()=>true,{x:s.x,z:s.z,yaw:s.yaw});
  parkedVehicleParent.add(v.model);parkedFleet.push({type:s.key,vehicle:v});changed=true;
 }
 for(const {type,vehicle} of parkedFleet){const v=!!save.industry&&empire.vehicles.includes(type)&&roadFleet?.type!==type;if(vehicle.model.visible!==v){vehicle.model.visible=v;changed=true;}}return changed;
}
function syncRoadFleet(){
 if(!roadFleet)return;
 const visible=!!save.industry&&empire.roadLicense;
 const was=roadFleet.model.visible,autoWas=!!autoFleet?.model.visible;
 roadFleet.model.visible=visible;roadUtilityPadArt.visible=visible;legacyUtilityPadArt.visible=!visible;autoFleet?.align(empire.autoRemaining,visible&&empire.autoRoute);
 if(syncParkedFleet()||was!==visible||autoWas!==!!autoFleet?.model.visible)fitObstacles();
}
function parkDefaultUtilityForRoadFleet(){
 if(!roadEnabled()||!save.utility||utility.driving||utility.cargo.length||Math.abs(utility.speed)>.05)return false;
 const p=utility.model.position,heading=utility.model.rotation.y;
 // Migrate only the known old factory-default parking pose. Never move a
 // vehicle intentionally parked elsewhere, a loaded truck, or the player.
 if(Math.hypot(p.x-16.25,p.z-6.86)>.06||Math.abs(heading-Math.PI/2)>.06)return false;
 const {x,z}=roadUtilityPad;
 if(Math.hypot(pos.x-x,pos.z-z)<2.45)return false;
 obstacles.sync();looseContacts.refresh(items);
 if(!utility.fits(x,z,heading,vanSpace)||!vehicleClearOfHelper(x,z,heading))return false;
 p.copy(roadUtilityPad);utility.sync();fitObstacles();return true;
}
function restoreRoadFleet(){
 const f=roadFleet!;if(!roadEnabled())return;
 const a=empire.active,customer=a?.phase==='loaded'?customerCargo(a):null;
 // Normal play can never have two loaded jobs on the same active truck.
 // On a malformed snapshot, preserve the customer load and return internal
 // cargo to the receiving buffer rather than losing or doubling it.
 if(customer&&warehouse.transferCargo)warehouse.recoverShipment();
 if((customer||warehouse.transferCargo)&&stockroom.transferCargo)stockroom.recover(works);
 const cargo=customer??warehouse.transferCargo??stockroom.transferCargo;
 const raw=previousRoadFleet as {type?:RoadVehicle,x?:number,z?:number,yaw?:number,cargo?:RoadCargo|null}|undefined;
 const match=raw&&empire.vehicles.includes(raw.type!)&&((!cargo&&!raw.cargo)||(cargo&&raw.cargo?.jobId===cargo.jobId&&raw.cargo.vehicle===cargo.vehicle&&raw.cargo.kind===cargo.kind));
 if(match&&f.restore(raw,roadStrict))return;
 // A newly installed stationary fitting may overlap a previously legal
 // parked road vehicle. Keep the exact cargo and yaw, and search only
 // nearby valid parking poses before using the established depot fallback.
 if(match&&raw&&Number.isFinite(raw.x)&&Number.isFinite(raw.z)&&Number.isFinite(raw.yaw)){
  const x=raw.x!,z=raw.z!,yaw=raw.yaw!,spec=ROAD_SPECS[raw.type!],c=Math.cos(yaw),sn=Math.sin(yaw),aw=Math.abs(c),as=Math.abs(sn),w=spec.width/2,d=spec.depth/2;
  const conflicting=outdoorDecorBodies.some(p=>{const dx=p.x-x,dz=p.z-z,a=p.w/2,b=p.d/2;
   return Math.abs(dx)<a+aw*w+as*d+.10&&Math.abs(dz)<b+as*w+aw*d+.10&&Math.abs(dx*c-dz*sn)<w+a*aw+b*as+.10&&Math.abs(dx*sn+dz*c)<d+a*as+b*aw+.10;
  });
  if(conflicting)for(let r=.5;r<=8;r+=.5)for(let i=0;i<24;i++){
   const a=i*Math.PI/12,nx=x+Math.cos(a)*r,nz=z+Math.sin(a)*r;
   if(f.restore({...raw,x:nx,z:nz},roadStrict))return;
  }
 }
 // Invalid/old road snapshot cannot invalidate the original factory shift.
 // A legitimate loaded contract still has its cargo at the depot, not a
 // second payout or a lost contract.
 const type=cargo?.vehicle??'van';
 if(!f.restore({type,x:ROAD_DEPOT.x,z:ROAD_DEPOT.z,yaw:-Math.PI/2,cargo},roadStrict)&&(cargo?.jobId===PARK_TRANSFER_ID||cargo?.jobId===STOCK_TRANSFER_ID)){
  // If a relocated internal vehicle cannot be restored, the transfer
  // returns to receiving once; custody is still conserved.
  if(cargo.jobId===STOCK_TRANSFER_ID)stockroom.recover(works);else warehouse.recoverShipment();
  f.restore({type,x:ROAD_DEPOT.x,z:ROAD_DEPOT.z,yaw:-Math.PI/2,cargo:null},roadStrict);
 }
}
function repairRoadPlayerPose(){
 const f=roadFleet;if(!f||!roadEnabled())return;
 const p=f.pose,c=Math.cos(p.yaw),sn=Math.sin(p.yaw),dx=pos.x-p.x,dz=pos.z-p.z;
 if(Math.abs(dx*c-dz*sn)>f.spec.width/2+.25||Math.abs(dx*sn+dz*c)>f.spec.depth/2+.25)return;
 // Saving while driving records the vehicle center. We deliberately resume
 // parked, so place the player beside the restored cab rather than inside it.
 for(const extra of [.65,1.05,1.6,2.3])for(const side of [-1,1]){
  const local=side*(f.spec.width/2+extra),zLocal=f.spec.seatZ;
  const x=p.x+c*local+sn*zLocal,z=p.z-sn*local+c*zLocal;
  if(safeCabExit(x,z)){pos.set(x,0,z);yaw=p.yaw;return;}
 }
 for(let radius=2.5;radius<=10;radius+=.5)for(let n=0;n<16;n++){
  const a=n*Math.PI/8,x=p.x+Math.sin(a)*radius,z=p.z+Math.cos(a)*radius;
  if(safeCabExit(x,z)){pos.set(x,0,z);yaw=p.yaw;return;}
 }
}
function fleetSwapAt(){
 const f=roadFleet;if(!f||!roadEnabled()||f.cargo||f.driving||f.phase!=='idle')return null;
 if(roadDepotNear(f.model.position)&&Math.hypot(pos.x-ROAD_DISPATCH.x,pos.z-ROAD_DISPATCH.z)<8)return {x:ROAD_DEPOT.x,z:ROAD_DEPOT.z,yaw:-Math.PI/2};
 if(parkFleetNear(f.model.position)&&Math.hypot(pos.x-PARK_FLEET_PANEL.x,pos.z-PARK_FLEET_PANEL.z)<9.5)return {x:PARK_VEHICLE_PAD.x,z:PARK_VEHICLE_PAD.z,yaw:0};
 return null;
}
function roadSelect(type:RoadVehicle){
 const f=roadFleet,spawn=fleetSwapAt();
 if(!f||!spawn||!empire.vehicles.includes(type))return false;
 obstacles.sync();looseContacts.refresh(items);
 if(!f.select(type,roadStrict,spawn))return false;
 syncParkedFleet();fitObstacles();persist();msg(EMPIRE_VEHICLES[type].name+' steht am Fahrzeugwechselplatz bereit.');return true;
}
function renderCustomerJobs(){
 if(!customerUI)customerUI=new CustomerJobUI(q('customerJobs'),{
  accept:id=>{const offer=empire.offers.find(o=>o.id===id);if(!save.industry||!offer||!empire.accept(id,offer.vehicle))return false;
   lastCustomerPaid='';persist();renderCustomerJobs();msg('Kundenauftrag angenommen · M zeigt die Region.');return true;},
  dispatch:id=>{const offer=empire.offers.find(o=>o.id===id);
   if(!save.industry||!offer||!empire.canDispatch(id)||!dispatchFleet)return false;
   obstacles.sync();looseContacts.refresh(items);if(!dispatchStartFree(offer)||!empire.dispatch(id)){msg('Fahrer-Depot freihalten.');return false;}
   dispatchFleet.align(empire.driverJob);fitObstacles();persist();renderCustomerJobs();msg('Fahrer zum Kunden geschickt.');return true;},
  reject:id=>{if(!save.industry||!empire.reject(id))return false;persist();renderCustomerJobs();return true;},
  queue:id=>{if(!save.industry||!empire.enqueue(id))return false;driverQueueRetry=0;persist();renderCustomerJobs();msg('Kundenauftrag für den Fahrer vorgemerkt.');return true;},
  cancelQueued:id=>{if(!save.industry||!empire.cancelQueued(id))return false;persist();renderCustomerJobs();return true;},
  framework:id=>{if(!save.industry)return false;const access={satellite:empire.satellite,vehicles:empire.vehicles};const ok=id?frameworks.select(id,access):frameworks.pause();if(!ok)return false;empire.setOfferPriority(frameworks.focus());persist();renderCustomerJobs();msg(id?'Großauftrag aktiv · passende Abholungen erledigen.':'Großauftrag pausiert; Fortschritt bleibt.');return true;},
  buy:key=>{if(!(key in ENDGAME_UPGRADES)||!save.industry)return false;const cost=empire.purchase(key as EndgameUpgrade,save.cash,!!save.industry);if(!cost)return false;save.cash-=cost;syncRoadFleet();if(key==='roadLicense')parkDefaultUtilityForRoadFleet();persist();renderCustomerJobs();hud();return true;},
  action:key=>{if(key==='automation'){if(!save.industry||!empire.setAutomation(!empire.automationEnabled))return false;persist();renderCustomerJobs();return true;}
   const type=key.startsWith('select:')?key.slice(7) as RoadVehicle:null;if(!type||!roadSelect(type))return false;renderCustomerJobs();return true;}
 });
 const f=roadFleet;
 const dispatch=!!fleetSwapAt();
 const first=empire.driverJob,second=empire.secondDriverJob,head=empire.nextQueued;
 const queueStatus=()=>{if(!head)return undefined;if(first?.site===head.site||second?.site===head.site)return 'Nächster Kundenstandort ist noch reserviert. Die Reihenfolge bleibt erhalten.';if(first&&(!empire.secondDriver||second))return 'Alle Fahrer unterwegs · nächste Vormerkung startet nach Rückkehr.';return 'Vormerkung wartet auf freie Abfahrt am Depot.';};
 const rows=Object.entries(ENDGAME_UPGRADES).map(([id,e])=>{
  const key=id as EndgameUpgrade,owned=!!empire.owns(key),required=empire.requirements(key,!!save.industry);
  const type=(['tow','flatbed','truck'].includes(id)?id:id==='roadLicense'?'van':undefined) as RoadVehicle|undefined;
  const active=type&&f?.type===type;
  return {id,label:e.label,detail:e.detail+(type&&owned?(active?' · Bereit':' · Wechsel am bisherigen Depot oder Park-Fuhrpark (leer)'):''),owned,allowed:!!save.industry&&empire.canPurchase(key,save.cash,!!save.industry),cost:e.cost,
   reason:required.join(' · ')||'Nicht genügend Geld',actionLabel:type?(active?'Bereits ausgewählt':EMPIRE_VEHICLES[type].name+' einsetzen'):id==='autoRoute'?(empire.automationEnabled?'Automatik stoppen':'Automatik starten'):undefined,
   actionKey:type?'select:'+type:'automation',actionEnabled:type?dispatch&&!active:owned};
 });
 customerUI.render({offers:empire.offers.map(offer=>({...offer,frameworkMatch:frameworks.matches(offer),queueAllowed:empire.canQueue(offer.id),dispatchAllowed:empire.canDispatch(offer.id)&&dispatchStartFree(offer),dispatchReason:!empire.driver?'Vertragsfahrer unter Unternehmen freischalten.':first?'Fahrer auf anderer Tour.':second?.site===offer.site?'Kundenstandort durch Fahrer 2 reserviert.':head?'Vorgemerkte Aufträge haben Vorrang.':'Fahrer-Depot freihalten.',driverReward:empire.driverNetReward(offer.id)})),active:empire.active,driverJob:empire.driverJob,secondDriverJob:empire.secondDriverJob,secondDriverEnabled:empire.secondDriver,business:rows,sites:CUSTOMER_SITES,manualCompleted:empire.manualCompleted,autoCompleted:empire.autoCompleted+empire.driverCompleted,frameworks:frameworks.view({satellite:empire.satellite,vehicles:empire.vehicles}),frameworkRevenue:frameworks.revenue,driverQueue:empire.driverQueue.map(o=>({...o,driverReward:empire.driverNetReward(o.id)})),driverQueueLimit:empire.driverQueueEnabled?DRIVER_QUEUE_CAPACITY:undefined,driverQueueStatus:queueStatus(),
 lockedReason:!save.industry?'Industriehof freischalten.':!empire.roadLicense?'Straßenlizenz unter Unternehmen erwerben.':undefined,
 automationStatus:empire.autoRoute?(empire.automationEnabled?(sharedLogistics()&&scheduledAtBerth()?'Linien-Lkw wartet auf Kundenfahrer':autoFleet?.blocked?'Vertragsfahrer: Fahrweg blockiert · wartet':'Vertragsfahrer: '+(autoFleet?.model.userData.status==='loading'?'Beladen':autoFleet?.model.userData.status==='unloading'?'Entladen':autoFleet?.model.userData.status==='parked'?'Ladepause':'Unterwegs')+' · Tour noch '+Math.ceil(empire.autoRemaining)+' s · +$'+AUTO_ROUTE_REWARD):'Vertragsfahrer wartet. Automatik starten.'):undefined,
 lastPaid:lastCustomerPaid||undefined});
}
function toggleRoadDrive(){
 const f=roadFleet;if(!f||!roadEnabled())return false;
 if(f.driving){obstacles.sync();const exit=f.exit(safeCabExit);if(!exit){msg('Erst anhalten und freien Ausstieg suchen.');return true;}
  resetVehicleCamera();viewmodel.visible=true;pos.copy(exit);yaw=f.model.rotation.y;pitch=-.10;clearInput();persist();hud();return true;}
 if(held.length||mag.length||tabletHeld||pets.carrying||buildingBelt||utility.driving||cart.pushing||activeRig())return false;
 if(!f.enter(pos)){msg(f.phase!=='idle'?'Verladung läuft.':'Geh zur Fahrzeugkabine.');return false;}
 active=tool=false;device.visible=false;f.setCabView(true);resetVehicleCamera();viewmodel.visible=false;driveLook=0;pitch=-.08;pos.copy(f.model.position);clearInput();
 msg('WASD fahren · E aussteigen · V Kamera · M Regionenkarte');persist();hud();return true;
}
function roadCargoAction(){
 const f=roadFleet,a=empire.active;
 if(!f||!roadEnabled()||(!roadNear()&&!f.driving)||held.length||mag.length||tabletHeld||pets.carrying)return false;
 if(f.driving){msg('Anhalten und aussteigen; danach am Fahrzeug X / Laden.');return true;}
 if(f.phase!=='idle'){msg('Verladung läuft.');return true;}
 const p=f.pose,dx=pos.x-p.x,dz=pos.z-p.z,co=Math.cos(p.yaw),sn=Math.sin(p.yaw);
 const side=dx*co-dz*sn,back=dx*sn+dz*co;
 if(Math.abs(side)<f.spec.width/2+.45&&back>f.spec.depth/2-.1&&back<f.spec.depth/2+f.spec.reach+2.6){msg('Stell dich seitlich vom Fahrzeug; Rampe und Fracht brauchen Platz.');return true;}
 if(f.cargo?.jobId===STOCK_TRANSFER_ID){
  const s=stockroom.shipment;if(!s||!stockroom.transferCargo){msg('Lagerfracht nicht zugeordnet.');return true;}
  if(!parkBayNear(f.model.position,STOCK_BAYS[stockTargetPlot(s)])){msg('Lagerfracht zur Bucht '+stockTargetPlot(s)+' bringen.');return true;}
  if(!stockroom.canUnload(works,save)){msg('Zielbestand belegt; zuerst Platz schaffen.');return true;}
  obstacles.sync();looseContacts.refresh(items);if(!f.startUnload(STOCK_TRANSFER_ID,roadStrict)){msg('Entladeplatz freihalten.');return true;}fitObstacles();persist();return true;
 }
 if(f.cargo?.jobId===PARK_TRANSFER_ID){
  const route=warehouse.shipment?.route;
  if(!parkBayNear(f.model.position,isSatelliteRoute(route)?PARK_DROP:route==='receipt-storage'?PARK_STORAGE_BAY:route?.endsWith('-dismantle')?PARK_WRECK_BAY:route?.endsWith('-wood')?PARK_WOOD_BAY:routePlant(route)?PARK_PLANTS[routePlant(route)!].bay:PARK_SORT_BAY)){msg(isSatelliteRoute(route)?'Außenlagerfracht zur Warenannahme 05 bringen.':route==='receipt-storage'?'Interne Fracht zum Zwischenlager 06 bringen.':route?.endsWith('-dismantle')?'Altfahrzeug zur Autoverwertung 12 bringen.':route?.endsWith('-wood')?'Sperrgut zur Holzverwertung 14 bringen.':routePlant(route)?'Fracht zu '+PLANTS[routePlant(route)!].name+' '+PLANTS[routePlant(route)!].plot+' bringen.':'Interne Fracht zum Sortierzentrum 07 bringen.');return true;}
  if(!warehouse.transferCargo||f.cargo.vehicle!==warehouse.transferCargo.vehicle){msg('Interne Ladung konnte nicht zugeordnet werden.');return true;}
  obstacles.sync();looseContacts.refresh(items);
  if(!f.startUnload(PARK_TRANSFER_ID,roadStrict)){msg('Entladebucht und Rampe freihalten.');return true;}
  fitObstacles();msg(isSatelliteRoute(route)?'Außenlagerfracht wird an Waage 05 entladen.':route==='receipt-storage'?'Material wird ins Zwischenlager entladen.':route?.endsWith('-dismantle')?'Altfahrzeug wird entladen.':route?.endsWith('-wood')?'Sperrgut wird entladen.':routePlant(route)?'Material wird in '+PLANTS[routePlant(route)!].name+' entladen.':'Material wird ins Sortierzentrum entladen.');persist();return true;
 }
 if(plannedStock&&parkBayNear(f.model.position,STOCK_BAYS[stockSourcePlot(plannedStock)])&&!f.cargo){
  if(a?.phase==='loaded'||warehouse.shipment){msg('Zuerst die bisherige Fracht abliefern.');return true;}
  obstacles.sync();looseContacts.refresh(items);const cargo=stockroom.reserve(plannedStock,f.type,works);
  if(!cargo){msg('Keine verfügbare Ware oder kein freier Lagerplatz.');return true;}
  if(!f.startLoad(cargo,roadStrict)){stockroom.cancelLoading(works);msg('Freien Platz hinter dem Fahrzeug schaffen.');return true;}fitObstacles();persist();return true;
 }
 if(plannedSortMaterial&&(isSatelliteRoute(plannedTransferRoute)?satelliteNear(f.model.position):parkBayNear(f.model.position,isResidueRoute(plannedTransferRoute)?PARK_PLANTS.electronics.bay:plannedTransferRoute.startsWith('receipt-')?PARK_DROP:PARK_STORAGE_BAY))&&!f.cargo){
  if(a?.phase==='loaded'||stockroom.shipment){msg('Zuerst die Kunden- oder Lagerladung zurückbringen.');return true;}
  obstacles.sync();looseContacts.refresh(items);
  const cargo=warehouse.reserveTransfer(plannedSortMaterial,f.type,plannedTransferRoute);
  if(!cargo){msg('Kein freier Sortierpuffer oder keine verfügbare Ladung. Transporter/Lkw nötig.');return true;}
  if(!f.startLoad(cargo,roadStrict)){warehouse.cancelLoading();msg('Freien Platz hinter dem Fahrzeug schaffen.');return true;}
  fitObstacles();msg('Interne Fracht wird verladen.');persist();return true;
 }
 if(!a){msg('Kein aktiver Kundenauftrag. Auftragstafel besuchen.');return true;}
 if(a.vehicle!==f.type){msg('Benötigt: '+EMPIRE_VEHICLES[a.vehicle].name+' · Fahrzeug am Fuhrpark wechseln.');return true;}
 const site=CUSTOMER_SITES.find(s=>s.id===a.site)!;
 obstacles.sync();looseContacts.refresh(items);
 if(a.phase==='accepted'){
  if(Math.hypot(f.model.position.x-site.x,f.model.position.z-site.z)>10){msg('Fahr zum Kunden im '+site.name+' (M Regionenkarte).');return true;}
  if(!f.startLoad(customerCargo(a),roadStrict)){msg('Freien Platz hinter dem Fahrzeug schaffen; Rampe und Last brauchen Raum.');return true;}
  fitObstacles();msg('Kundenschrott wird verladen.');persist();return true;
 }
 const directWreck=a.material==='wreck'&&parkBayNear(f.model.position,PARK_WRECK_BAY);
 const directPlant=isPlant(a.material)&&parkBayNear(f.model.position,PARK_PLANTS[a.material].bay)?a.material:null;
 if(directPlant&&warehouse.plantFree(directPlant)<a.amount){msg('Annahmepuffer ausgelastet. Erst Material verarbeiten.');return true;}
 if(a.material==='hazardous'&&!directPlant&&!parkReturnNear(f.model.position)){msg('Versiegelte Sondermüllfracht zur Annahme 05 oder 17 bringen.');return true;}
 const directBulk=a.material==='bulk'&&parkBayNear(f.model.position,PARK_WOOD_BAY);
 if(directBulk&&warehouse.woodFree<a.amount){msg('Sperrgutannahme ausgelastet. Zuerst Material demontieren.');return true;}
 if(directWreck&&warehouse.dismantleFree<1){msg('Autoverwertung ausgelastet. Zuerst ein Fahrzeug demontieren.');return true;}
 if(!roadDepotNear(f.model.position)&&!satelliteNear(f.model.position)&&!parkReturnNear(f.model.position)&&!directWreck&&!directBulk&&!directPlant){msg('Ladung zum Firmendepot C, Warenannahme oder eigenen Außenlager bringen. Altfahrzeuge auch zur Autoverwertung 12, Sperrgut zur Holzverwertung 14, Altglas zur Glasverwertung 11, Elektroschrott zur Abteilung 13, Bauschutt zur Aufbereitung 15, Altreifen zur Gummiverwertung 16, Sondermüll zur Annahme 17, Biomüll zur Kompost-/Biogasanlage 18.');return true;}
 if(satelliteNear(f.model.position)&&warehouse.satelliteFree<a.amount){msg('Außenlager voll. Zuerst Material zur Warenannahme 05 fahren oder Kundenfracht direkt im Werk abliefern.');return true;}
 if(!f.startUnload(a.id,roadStrict)){msg('Freien Entladeplatz suchen.');return true;}
 fitObstacles();msg('Kundenschrott wird entladen.');persist();return true;
}
function frameworkReceipt(o:ContractOffer,received:boolean){
 const progress=frameworks.received(o,{satellite:empire.satellite,vehicles:empire.vehicles},received);
 if(progress.units)empire.setOfferPriority(frameworks.focus());
 return progress;
}
function tickRoadFleet(dt:number,clockDt:number,throttle:number,steer:number){
 const f=roadFleet;if(!f||!roadEnabled())return;
 // Dynamic obstacles might have moved during the previous fixed step.
 // Refresh before checking the manual vehicle, not only before NPC routes.
 obstacles.sync();
 const before=f.driving;
 if(f.phase!=='idle'){let remaining=Math.min(5,Math.max(0,clockDt));while(remaining>1e-8&&f.phase!=='idle'){const step=Math.min(.25,remaining);f.advanceCargo(step);remaining-=step;}}
 else{
  const x=f.model.position.x,z=f.model.position.z;
  f.update(dt,throttle*fleetService.factor(f.type),steer,roadSpace);
  if(before)fleetService.travel(f.type,Math.hypot(f.model.position.x-x,f.model.position.z-z));
 }
 if(before){pos.copy(f.model.position);yaw=f.model.rotation.y+driveLook;}
 const result=f.takeCompleted();
 if(result){fitObstacles();const a=empire.active;
  if(result.cargo.jobId===STOCK_TRANSFER_ID){
   if(result.action==='loaded'&&stockroom.completeLoading(result.cargo)){plannedStock=null;msg('Lagerfracht geladen · Ziel '+stockTargetPlot(stockroom.shipment!));}
   else if(result.action==='unloaded'){const done=stockroom.completeUnloading(result.cargo,works,save);if(done)msg(done.paid?'Versand abgeschlossen · '+money(done.paid):'Lagerfracht übernommen.');else{stockroom.recover(works);msg('Ziel belegt · Fracht im Zentrallager gesichert.');}}
  }else if(result.cargo.jobId===PARK_TRANSFER_ID){
   if(result.action==='loaded'&&warehouse.completeLoading(result.cargo)){plannedSortMaterial=null;msg('Interne Fracht geladen · '+(isSatelliteRoute(warehouse.shipment?.route)?'Warenannahme 05.':warehouse.shipment?.route==='receipt-storage'?'Zwischenlager 06.':warehouse.shipment?.route.endsWith('-dismantle')?'Autoverwertung 12.':warehouse.shipment?.route.endsWith('-wood')?'Holzverwertung 14.':routePlant(warehouse.shipment?.route)?PLANTS[routePlant(warehouse.shipment?.route)!].name+'.':'Sortierzentrum 07.'));}
   else if(result.action==='unloaded'){const route=warehouse.shipment?.route;if(warehouse.completeUnloading(result.cargo))msg(isSatelliteRoute(route)?'Außenlagerfracht an Warenannahme 05 übernommen.':route==='receipt-storage'?'Material im Zwischenlager eingelagert.':route?.endsWith('-dismantle')?'Altfahrzeug in Demontageannahme.':route?.endsWith('-wood')?'Sperrgut in Demontageannahme.':routePlant(route)?'Material im Annahmepuffer. Am Pult verarbeiten.':'Sortierpuffer befüllt · am Pult Charge starten.');}
  }else if(a&&a.id===result.cargo.jobId&&a.vehicle===result.cargo.vehicle){
   if(result.action==='loaded'&&empire.loadAtSite(a.site,a.vehicle))msg('Abholung abgeschlossen. Ladung zurückbringen.');
   else if(result.action==='unloaded'){const reward=empire.deliverAtFactory(a.vehicle);if(reward){const received=warehouse.receive(a,'manual',satelliteNear(f.model.position)?'satellite':'factory');if(received&&a.material==='wreck'&&parkBayNear(f.model.position,PARK_WRECK_BAY))warehouse.stageDeliveredWreck();if(received&&a.material==='bulk'&&parkBayNear(f.model.position,PARK_WOOD_BAY))warehouse.stageDeliveredBulk(a.amount);if(received&&isPlant(a.material)&&parkBayNear(f.model.position,PARK_PLANTS[a.material].bay))warehouse.stagePlant(a.material,a.amount);const framework=frameworkReceipt(a,received);save.cash+=reward+framework.bonus;lastCustomerPaid='Kundenauftrag abgeschlossen: '+money(reward)+(framework.bonus?' · Großauftrag abgeschlossen: +'+money(framework.bonus):framework.units?' · Großauftrag +'+framework.units+' Einheiten':'');msg(lastCustomerPaid);}}
  }
  persist();
 }
 if(warehouse.tickSorting(clockDt,works)){msg('Sortiercharge abgeschlossen · Rohmaterial an Fertigung übergeben.');persist();}
 const sortCycle=warehouse.cycle;parkSortMotion?.(warehouse.sortingUsed,sortCycle?1-sortCycle.remaining/sortingSeconds(sortCycle.amount):0,!!sortCycle);
 obstacles.sync();
 let routeAdvance=true;
 if(autoFleet&&empire.autoRoute&&empire.automationEnabled&&clockDt>0)routeAdvance=!(sharedLogistics()&&scheduledAtBerth())&&autoFleet.canAdvance(empire.autoRemaining,clockDt,autoSpace);
 const income=empire.tick(clockDt,routeAdvance);
 if(autoFleet&&empire.autoRoute&&(empire.automationEnabled||!autoFleet.model.visible||autoFleet.remaining!==empire.autoRemaining))autoFleet.align(empire.autoRemaining,!!save.industry);
 if(income){save.cash+=income;msg('Vertragsfahrer · planmäßige Tour abgeschlossen: +'+money(income));persist();}
 for(const driver of [1,2] as const){
  const fleet=driver===2?dispatchFleet2:dispatchFleet,job=driver===2?empire.secondDriverJob:empire.driverJob;
  if(!fleet||!job)continue;
  obstacles.sync();
  const advance=!driverWaitingForBay(driver)&&fleet.canAdvance(job,clockDt,driver===2?dispatchSpace2:dispatchSpace);
  const paid=empire.tickDriver(clockDt,advance,driver);fleet.align(driver===2?empire.secondDriverJob:empire.driverJob);
  if(paid){const received=warehouse.receive(job,'driver'),framework=frameworkReceipt(job,received);fitObstacles();save.cash+=paid+framework.bonus;lastCustomerPaid='Fahrerauftrag abgeschlossen: '+money(paid)+(framework.bonus?' · Großauftrag abgeschlossen: +'+money(framework.bonus):framework.units?' · Großauftrag +'+framework.units+' Einheiten':'');msg(lastCustomerPaid);persist();driverQueueRetry=0;}
 }
 if(empire.nextQueued&&clockDt>0&&(!empire.driverJob||empire.secondDriver&&!empire.secondDriverJob)){
  driverQueueRetry=Math.max(0,driverQueueRetry-clockDt);
  if(driverQueueRetry===0){driverQueueRetry=.5;
   for(const driver of [1,2] as const){
    const fleet=driver===2?dispatchFleet2:dispatchFleet,next=empire.nextQueued;
    if(!fleet||!next||(driver===2?(!empire.secondDriver||empire.secondDriverJob):empire.driverJob))continue;
    obstacles.sync();looseContacts.refresh(items);
    if(dispatchStartFree(next,driver)&&empire.startQueued(true,driver)){
     fleet.align(driver===2?empire.secondDriverJob:empire.driverJob);fitObstacles();persist();msg('Fahrer '+driver+' startet vorgemerkten Kundenauftrag.');
    }
   }
  }
 }else if(!empire.nextQueued)driverQueueRetry=0;
 tickParkShuttle(clockDt);
}
function renderJobBoard(){
 closeJobConfirm();const list=q('jobs');list.replaceChildren();
 const mode=warehouseMode(),materialPanel=q('parkWarehouse');
 q('jobMenuTitle').textContent=mode?(mode==='satellite'?'Außenlager / Satellitenhof':mode==='stockroom'?'Rohstoff- & Ersatzteillager':mode==='research'?'Forschung & Entwicklung':mode==='receipt'?'Warenannahme':mode==='sorting'?'Sortierzentrum':mode==='plastic'?'Kunststoffverarbeitung':mode==='service'?'Fahrzeugservice':mode==='dismantle'?'Autoverwertung':mode==='wood'?'Holzverwertung':isPlant(mode)?PLANTS[mode].name:'Zwischenlager'):'Recyclingaufträge';
 q('jobBoardStatus').hidden=!!mode;q('jobListTitle').hidden=list.hidden=!!mode;materialPanel.hidden=!mode;
 if(mode){
  q('customerJobs').hidden=true;q('jobCancel').hidden=true;
  if(mode==='service'){
   const type=roadFleet?.type??'van';
   renderFleetService(materialPanel,fleetService,type,serviceAvailable,()=>save.cash,cost=>{save.cash-=cost;persist();sound.play('tick_1',.48);});return;
  }
  if(mode==='satellite'){renderSatellite(materialPanel,warehouse,roadEnabled()&&!roadFleet?.cargo&&!stockroom.shipment?roadFleet?.type??null:null,isSatelliteRoute(plannedTransferRoute)?plannedSortMaterial:null,material=>{plannedSortMaterial=material;plannedTransferRoute='satellite-receipt';if(material)plannedStock=null;msg(material?'Gelbe Außenlagerbucht anfahren, aussteigen und X drücken.':'Transportauswahl aufgehoben.');});return;}
  if(mode==='stockroom'){renderStockroom(materialPanel,stockroom,works,roadEnabled()&&!roadFleet?.cargo&&!warehouse.shipment?roadFleet?.type??null:null,plannedStock,p=>{plannedStock=p;if(p)plannedSortMaterial=null;msg(p?'Quellbucht '+stockSourcePlot(p)+' anfahren, aussteigen und X drücken.':'Lagertransportauswahl aufgehoben.');});return;}
  if(mode==='research'){renderResearch(materialPanel,warehouse,()=>{persist();sound.play('tick_1',.48);});return;}
  if(isPlant(mode)){renderPlant(materialPanel,warehouse,mode,works,()=>{persist();sound.play('tick_1',.48);},price=>{save.cash+=price;},mode==='electronics'?{vehicle:roadEnabled()&&!roadFleet?.cargo?roadFleet?.type??null:null,selected:isResidueRoute(plannedTransferRoute)&&plannedSortMaterial==='hazardous',choose:selected=>{plannedSortMaterial=selected?'hazardous':null;if(selected)plannedStock=null;plannedTransferRoute='electronics-hazardous';msg(selected?'Lkw in die Bucht 13 stellen, aussteigen und X zum Verladen.':'Interne Transportauswahl aufgehoben.');}}:undefined);return;}
  if(mode==='wood'){renderWood(materialPanel,warehouse,works,()=>{persist();sound.play('tick_1',.48);},price=>{save.cash+=price;});return;}
  if(mode==='dismantle'){renderDismantle(materialPanel,warehouse,works,()=>{persist();sound.play('tick_1',.48);});return;}
  if(mode==='plastic'){renderPlastic(materialPanel,parkPlastic,works,()=>{persist();sound.play('tick_1',.48);},price=>{save.cash+=price;});return;}
  renderWarehouse(materialPanel,warehouse,mode,works,()=>{persist();sound.play('tick_1',.48);},{vehicle:roadEnabled()&&!roadFleet?.cargo?roadFleet?.type??null:null,selected:plannedTransferRoute.startsWith(mode==='receipt'?'receipt-':'storage-')?plannedSortMaterial:null,choose:(material,route)=>{plannedSortMaterial=material;if(material)plannedStock=null;plannedTransferRoute=route;msg(material?(route.startsWith('receipt-')?'Waage 05':'Ladebucht 06')+' anfahren, aussteigen, X zum Verladen.':'Interne Transportauswahl aufgehoben.');}},mode==='receipt'||mode==='storage'?renderParkShuttle:undefined);return;
 }
 for(const [i,job] of jobs.entries()){
  const b=document.createElement('button');b.className='upgrade';const fleet=i+1===FLEET_JOB,depotJob=i+1===DEPOT_JOB,residueJob=i+1===RESIDUE_JOB,wreckJob=i+1===WRECK_JOB,bulkJob=i+1===BULK_JOB,pickupJob=i+1===PICKUP_JOB,businessJob=i+1===BUSINESS_JOB;
  b.disabled=!!save.job||!jobAvailable(save,i+1);
  const title=document.createElement('strong');title.textContent=job.name+' · +'+money(job.bonus)+' Bonus';
  const detail=document.createElement('span');detail.textContent=[job.metal?job.metal+' Teile Metall':'',job.paper?job.paper+(residueJob?' Papier/Karton':' Kartons'):'',residueJob?'6 Kunststoffteile':'',wreckJob?'3 Autowracks':'',bulkJob?'Sofa + Sessel + Schrank':'',businessJob?'1 Sofa':''].filter(Boolean).join(' + ')+(fleet?(save.utility?' · Zwei Mischlieferungen am Anlieferpult':' · Elektrotransporter nötig'):'')+(depotJob?(save.depotPress?' · Zwei Stahlladungen am Anlieferpult abholen. Nur die Lagerpresse zählt.':' · Lagerpresse nötig'):'')+(residueJob?(save.industry?' · Beide Chargen im Industriehof verarbeiten. Mischlieferung am gelben Pult.':' · Industriehof nötig'):'')+(wreckJob?(save.carPress?' · Am Kfz-Pult einzeln anfordern und vollständig pressen.':' · Kfz-Presse nötig'):'')+(bulkJob?(save.bulkLicense?' · Je ein Stück mit den Krallenkränen transportieren.':' · Krallenkräne nötig'):'')+(pickupJob?(save.pickup&&save.depotPress?' · Am Anlieferpult anfordern. Im Pickup zur Lagerpresse bringen und abladen. Kein Zeitlimit.':' · Pickup und Lagerpresse nötig'):'')+(businessJob?(save.depotPress&&save.bulkLicense?' · Metall am Anlieferpult, Sofa am Sperrgutpult bestellen. Lagerpresse und Sperrgutannahme zählen.':' · Lagerpresse und Krallenkräne nötig'):'');
  b.append(title,detail);b.onclick=()=>{if(acceptJob(save,i+1)){persist();closeGameplayDialog(jobMenu);msg('Auftrag angenommen: '+job.name+'.');}};
  list.append(b);
 }
 q('customerJobs').hidden=!save.industry;if(save.industry)renderCustomerJobs();
 q('jobBoardStatus').textContent=save.job?'Aktiv: '+jobs[save.job-1].name+(save.job===BUSINESS_JOB?' · '+businessProgress():''):'Wähle freiwillig einen Auftrag. Er hat kein Zeitlimit.';
}
function businessProgress(){
 return 'Lagerpresse: '+save.jobMetal+'/'+jobs[BUSINESS_JOB-1].metal+' Metall · Sperrgutannahme: '+(save.jobBulkMask&bulkBit(SOFA_KIND)?'1/1':'0/1')+' Sofa';
}
function showJobBoard(){
 clearInput();renderJobBoard();jobMenu.showModal();releasePointerLock();
}
function bonusShipment(local:number,max:number,total:number){
 if(!save.bonusPallets||local>max-8||total>MAX_LIVE_STOCK-8)return null;
 save.bonusPallets--;return [0,1,5,5,4,3,5,2];
}
// Only the console and its sign are actionable, not a cone across the ramp.
const panelBox=new T.Box3(),panelRay=new T.Ray();
function panelAimed(d:Dock,side:number){
 const x=d.x+side*2.5;
 if(!save[d.sector.key]||Math.hypot(x-pos.x,d.z-pos.z)>3.1)return false;
 panelRay.set(camera.position,forward());
 const margin=touch?.12:.045;
 panelBox.min.set(x-.30-margin,.83-margin,d.z-.29-margin);
 panelBox.max.set(x+.30+margin,1.4+margin,d.z+.29+margin);
 if(panelRay.intersectsBox(panelBox))return true;
 panelBox.min.set(x-.6-margin,1.41-margin,d.z-.3-margin);
 panelBox.max.set(x+.6+margin,1.82+margin,d.z+.3+margin);
 return panelRay.intersectsBox(panelBox);
}
const dockAimed=()=>docks.find(d=>panelAimed(d,1));
const lineAimed=()=>lines.find(l=>panelAimed(l.dock,-1));
const lineEnabled=(l:Line)=>!!(save.yardLines&(1<<l.id));
const arrivalVisualUntil=lines.map(()=>0),deliveryVisualTotal=[YARD_WAIT,20,INDUSTRY_SUPPLY_WAIT];
let nextDockVisualCheck=0;
type DockCharge={item:Scrap;from:T.Vector3;rotation:T.Quaternion;minY:number;maxY:number;halfX:number;halfZ:number};
const cycles=lines.map(()=>({batch:[] as Scrap[],charge:[] as DockCharge[],start:0,reversed:false,audio:undefined as AudioBufferSourceNode|undefined}));
function releaseDockCharge(c:DockCharge){
 const s=c.item;if(s.gone||s.mode!=='dockPress')return;
 delete s.mesh.userData.dockOutput;s.mesh.traverse(part=>{if(part instanceof T.Mesh){delete part.userData.cargoBinRole;delete part.userData.cargoBinAnchor;}});
 s.mode='loose';s.mesh.scale.set(1,1,1);s.mesh.position.copy(s.body.position as any);s.mesh.quaternion.copy(s.body.quaternion as any);
 if(!s.body.world){s.body.velocity.setZero();s.body.angularVelocity.setZero();phys.addBody(s.body);s.body.wakeUp();}
}
function resetCycle(l:Line){
 const cycle=cycles[l.id];sound.stopVoice(cycle.audio);cycle.audio=undefined;for(const c of cycle.charge)releaseDockCharge(c);cycle.charge.length=0;cycle.batch.length=0;
 lineArt.get(l.dock)?.(false,0);
}
const padStock=(l:Line)=>items.filter(s=>!s.gone&&(s.mode==='loose'||s.mode==='dockPress')&&insidePad(l.dock,s.body.position));
const dockProcessing=(s:Scrap)=>!s.gone&&s.mode==='dockPress';
function dockLocalBounds(mesh:T.Group){
 // Exact authored vertices, rather than transformed child AABBs, keep
 // each platen in contact even with tilted/bevelled individual parts.
 mesh.updateWorldMatrix(true,true);const back=mesh.matrixWorld.clone().invert(),b=new T.Box3(),p=V(),matrix=new T.Matrix4();
 mesh.traverse(o=>{if(o instanceof T.Mesh){const a=o.geometry.getAttribute('position');matrix.multiplyMatrices(back,o.matrixWorld);for(let i=0;i<a.count;i++)b.expandByPoint(p.fromBufferAttribute(a,i).applyMatrix4(matrix));}});
 return b;
}
function chargeDock(l:Line){
 const c=cycles[l.id];c.batch.sort((a,b)=>a.body.position.x-b.body.position.x);c.charge=c.batch.map(s=>{
  const b=dockLocalBounds(s.mesh);const from=V(s.body.position.x,s.body.position.y,s.body.position.z),rotation=new T.Quaternion(s.body.quaternion.x,s.body.quaternion.y,s.body.quaternion.z,s.body.quaternion.w);
  s.mode='dockPress';phys.removeBody(s.body);
  return {item:s,from,rotation,minY:b.min.y,maxY:b.max.y,halfX:Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),halfZ:Math.max(Math.abs(b.min.z),Math.abs(b.max.z))};
 });
}
function poseDockCharge(l:Line,p:number){
 const c=cycles[l.id],d=l.dock,s=dockPressPlan(d),t=T.MathUtils.clamp(p,0,1),payload:DockPressLoad[]=[];
 const scale=1-T.MathUtils.smoothstep(t,.41,.57)*.68;
 for(const [i,a] of c.charge.entries()){
  const mesh=a.item.mesh,x=d.x+(i-1.5)*.92,y=DOCK_PRESS_BED-a.minY,z=s.pressZ;
  if(t<.26){
   const lift=DOCK_PRESS_BED-a.minY+.38,move=T.MathUtils.smoothstep(t,.09,.20),rise=T.MathUtils.smoothstep(t,0,.09),lower=T.MathUtils.smoothstep(t,.20,.26);
   mesh.position.set(T.MathUtils.lerp(a.from.x,x,move),T.MathUtils.lerp(T.MathUtils.lerp(a.from.y,lift,rise),y,lower),T.MathUtils.lerp(a.from.z,z,move));
   mesh.quaternion.copy(a.rotation).slerp(new T.Quaternion(),move);mesh.scale.set(1,1,1);
  }else{
   const exit=T.MathUtils.smoothstep(t,.74,.93),fall=T.MathUtils.smoothstep(t,.93,1);
   const Z=T.MathUtils.lerp(z,s.binZ,exit),rear=s.direction*(Z-d.z)-a.halfZ,slide=T.MathUtils.clamp((rear-2.25)/.33,0,1);
   const bed=T.MathUtils.lerp(T.MathUtils.lerp(DOCK_PRESS_BED,.74,slide),.18,fall);
   mesh.scale.y=scale;mesh.quaternion.identity();mesh.position.set(x,bed-a.minY*scale,Z);
  }
  if(t>=.93&&!mesh.userData.dockOutput){mesh.userData.dockOutput=true;mesh.traverse(part=>{if(part instanceof T.Mesh){part.userData.cargoBinRole='contents';part.userData.cargoBinAnchor=[d.x,0,s.binZ];}});}
  mesh.updateMatrixWorld(true);
  const top=t<.26?new T.Box3().setFromObject(mesh,true).max.y:mesh.position.y+a.maxY*scale;
  payload.push({x:mesh.position.x,z:mesh.position.z,top,halfX:a.halfX,halfZ:a.halfZ});
 }
 lineArt.get(d)?.(true,t,payload);
}

const unitPrice=(l:Line,s:Scrap)=>l.price(s.kind===6?6:s.value);
const eligible=(l:Line,s:Scrap)=>!s.gone&&s.mode==='loose'&&l.accepts(s.kind)&&
 insidePad(l.dock,s.body.position)&&(s.body.position.y<.65||s.body.sleepState===P.Body.SLEEPING)&&s.body.velocity.lengthSquared()<.18;
function supplyBlock(l:Line){
 const d=l.dock;
 const near=(p:{x:number,z:number},w:number,h:number)=>Math.abs(p.x-d.x)<w&&Math.abs(p.z-d.z)<h;
 if(near(pos,2.2,2.25))return 'Tritt neben die Fläche.';
 // Test the rotated vehicle footprint against the spawn grid, including overhang.
 function overlaps(model:T.Object3D,w:number,h:number){
  if(!near(model.position,5,5))return false;
  const c=Math.abs(Math.cos(model.rotation.y)),s=Math.abs(Math.sin(model.rotation.y));
  return near(model.position,1.88+c*w+s*h,1.01+s*w+c*h);
 }
 if(save.utility&&overlaps(utility.model,.86,1.66))return 'Fahrzeug wegfahren';
 if(save.cart&&overlaps(cart.root,.56,.75))return 'Rollwagen wegschieben';
 if((save.industry&&overlaps(crane.carrier,1.12,1.49))||
    (save.bulkLicense&&[bulkLoader,bulkReceiver].some(r=>overlaps(r.carrier,1.12,1.49))))return 'Kran wegfahren';
 const local=l.tier===0?inYard():l.tier===1?inDepot():stockIn(INDUSTRY_GATE_X,Infinity);
 const n=l.mix.length;
 if(local+n>46)return 'Zu viel Material in Bereich '+d.sector.code;
 if(remainingFloor()<n||liveStock()+n>MAX_LIVE_STOCK)return 'Bestandsgrenze erreicht';
 return '';
}
const lineWait=(l:Line)=>l.tier===0?yardArrival.remaining(now):Math.max(0,(l.tier===1?depotReady:industryReady)-now);
// UI-only: project actual supply and work state at a low fixed rate.
 // This runs even when every line is off, and never starts any delivery.
function updateDockVisuals(){
 if(now<nextDockVisualCheck)return;
 nextDockVisualCheck=now+.1;
 for(const l of lines){
  if(!save[l.dock.sector.key]||Math.hypot(pos.x-l.dock.x,pos.z-l.dock.z)>32)continue;
  const visual=dockControlArt.get(l.dock);if(!visual)continue;
  const stock=padStock(l),accepted=stock.filter(s=>l.accepts(s.kind));
  const wait=lineWait(l),active=lineEnabled(l),cycle=cycles[l.id];
  const processing=active&&cycle.batch.length>0&&cycle.batch.every(dockProcessing);
  const state=dockStatus({stock:stock.length,accepted:accepted.length,active,processing,
   progress:processing?(now-cycle.start)/l.seconds:0,wait,
   waitTotal:deliveryVisualTotal[l.tier],
   blocked:!stock.length&&!wait&&!!supplyBlock(l),
   arrivalRemaining:Math.max(0,arrivalVisualUntil[l.id]-now)});
  visual.delivery(state.delivery,now);visual.work(state.work,now);
 }
}
const lineRate=(l:Line)=>'×'+String(l.rate).replace('.',',');
function lineStatus(l:Line){
 const stock=padStock(l),ok=stock.filter(s=>l.accepts(s.kind));
 const cycle=cycles[l.id],batch=cycle.batch.filter(dockProcessing);
 const value=(parts:Scrap[])=>money(parts.reduce((sum,s)=>sum+unitPrice(l,s),0));
 const wrong=stock.length-ok.length;
 const warning=wrong?' · '+wrong+' falsch':'';
 if(batch.length){
  const progress=Math.min(99,Math.floor((now-cycle.start)*100/l.seconds));
  return progress+' % · '+batch.length+' Teile · +'+value(batch)+warning;
 }
 if(ok.length&&lineEnabled(l)&&!dockSafetyClear(l))return 'Sicherheitsbereich freihalten';
 if(ok.length)return 'Bereit · '+ok.length+' Teile · bis zu '+value(ok.slice(0,l.limit))+warning;
 if(wrong)return 'Falsches Material · von der Fläche nehmen';
 if(l.tier===2&&lineEnabled(l))return lineWait(l)?'Nachschub in '+Math.ceil(lineWait(l))+' s':supplyBlock(l)||'Lieferung bereit';
 return lineEnabled(l)?'Wartet auf Material':'Lieferung am gelben Pult';
}
function supplyLine(l:Line,automatic=false){
 const d=l.dock;
 const fail=(reason:string)=>{if(!automatic)msg(reason);};
 if(padStock(l).length)return fail(d.label+' zuerst leeren oder am grünen Pult verarbeiten.');
 if(lineWait(l)>0)return fail('Nächste Lieferung in '+Math.ceil(lineWait(l))+' s.');
 const blocked=supplyBlock(l);
 if(blocked)return fail(blocked);
 if(l.tier===0)yardArrival.restore(now,YARD_WAIT);
 else if(l.tier===1)depotReady=now+depotRampWait;
 else industryReady=now+industryRampWait(works.turbines);
 l.mix.forEach((kind,i)=>spawn(kind,d.x+(i%4-1.5)*.93,d.z+(i<4?-.56:.56),.78+i*.04));
 arrivalVisualUntil[l.id]=now+1.1;
 deliveryVisualTotal[l.tier]=l.tier===0?YARD_WAIT:l.tier===1?depotRampWait:industryRampWait(works.turbines);
 persist();
 if(Math.hypot(pos.x-d.x,pos.z-d.z)<14){
  emit('bin_heavy',V(d.x,.5,d.z),.69);
  if(!automatic)msg(d.label+' · '+l.mix.length+' Teile · '+(lineEnabled(l)?'Automatik aktiv':'Am grünen Pult starten'));
 }
}
function switchLine(l:Line){
 const enabled=lineEnabled(l);
 if(!enabled&&!l.tier&&!padStock(l).some(s=>l.accepts(s.kind))){msg(lineStatus(l));return;}
 // One shared industrial infeed. Selecting another C line diverts it.
 if(l.tier===2&&!enabled){
  save.yardLines&=63;
  for(const other of lines)if(other.tier===2)resetCycle(other);
 }
 save.yardLines^=1<<l.id;resetCycle(l);
 pullLever(dockLevers[l.id]);emit('lever',V(l.dock.x-2.5,1,l.dock.z),.7);
 msg(l.dock.label+' · '+l.name+' · '+(enabled?'Gestoppt':l.tier===2?'Nachschub und Verarbeitung aktiv':l.tier?'Automatik aktiv':'Gestartet'));
 persist();
}
function dockSafetyClear(l:Line){
 const d=l.dock,s=dockPressPlan(d);
 // The operator and the actual vehicles must not enter the lifting or
 // pressing path. An interrupted cycle gives back every unsold part.
 if(Math.abs(pos.x-d.x)<2.30&&Math.abs(pos.z-d.z)<2.38)return false;
 const near=(p:T.Vector3,w:number,depth:number)=>Math.abs(p.x-d.x)<2.16+w&&Math.abs(p.z-(d.z+s.pressZ)/2)<1.98+depth;
 if(save.utility&&near(utility.model.position,.8,1.45))return false;
 if(roadFleet?.model.visible&&near(roadFleet.model.position,roadFleet.spec.width/2,roadFleet.spec.depth/2))return false;
 if(save.cart&&near(cart.root.position,.56,.75))return false;
 if(save.industry&&near(crane.carrier.position,1.12,1.49))return false;
 if(save.bulkLicense&&[bulkLoader,bulkReceiver].some(r=>near(r.carrier.position,1.12,1.49)))return false;
 return true;
}
let nextLineCheck=0;
function tickLines(){
 for(const l of lines)if(cycles[l.id].charge.length){if(!lineEnabled(l)||!dockSafetyClear(l))resetCycle(l);else poseDockCharge(l,(now-cycles[l.id].start)/l.seconds);}
 if(!save.yardLines||now<nextLineCheck)return;
 nextLineCheck=now+.1;
 let changed=false;
 for(const l of lines){
  const d=l.dock;
  if(!save[d.sector.key]||!lineEnabled(l))continue;
  const cycle=cycles[l.id];
  const batch=cycle.batch;
  // The selected batch is in the mechanical gripper/press's custody.
  // No new material can join an already paid-for processing interval.
  if(batch.length&&batch.some(s=>!dockProcessing(s))){resetCycle(l);continue;}
  if(!batch.length){
   if(!dockSafetyClear(l))continue;
   const stock=padStock(l);
   for(const part of stock){
    if(!l.accepts(part.kind))continue;
    if(!eligible(l,part)){batch.length=0;break;}
    batch.push(part);
    if(batch.length===l.limit)break;
   }
   if(!batch.length){
    if(l.tier===2&&!stock.length&&!lineWait(l))supplyLine(l,true);
    if(!l.tier&&!stock.some(s=>l.accepts(s.kind))){save.yardLines&=~(1<<l.id);changed=true;}
    resetCycle(l);continue;
   }
   cycle.start=now;cycle.reversed=false;chargeDock(l);
   if(Math.hypot(pos.x-d.x,pos.z-d.z)<13){
    const clip=l.id===8?'granulator':l.channel===1?'cardboard':l.tier===2?'press_auto_1':l.tier?'press_auto':'press_manual';
    const source=sound.buffers.get(clip);
    if(source)cycle.audio=emit(clip,V(d.x,1,d.z),.67,Math.max(1,(source.duration||0)/l.seconds));
   }
  }
  const progress=(now-cycle.start)/l.seconds;
  if(progress>=.5&&!cycle.reversed){
   cycle.reversed=true;emit('tick_0',V(d.x,2,d.z),.86,.73);
  }
  if(progress<1){poseDockCharge(l,progress);continue;}
  poseDockCharge(l,1);lineArt.get(d)?.output(batch.map(s=>s.mesh));
  let revenue=0,metal=0,paper=0;
  for(const s of batch){
   works.recover(s.material);revenue+=unitPrice(l,s);retiredSlots.push(items.indexOf(s));
   if(s.material==='metal'){save.earnedMetal++;metal++;}
   else if(s.material==='paper'){save.earnedPaper++;paper++;}
   else save.plasticProcessed++;
   s.gone=true;phys.removeBody(s.body);scene.remove(s.mesh);
  }
  if(!l.tier)save.yardLines&=~(1<<l.id);
  save.cash+=revenue;save[l.sales]+=revenue;save.sold+=batch.length;
  recordMaterial(batch.length,revenue,l.tier>0);
  // Ordinary contracts accept sold materials from any processing station.
  // Special contracts still require their named press, vehicle or delivery.
  const bonus=metal||paper?recordJob(save,metal,paper,'ramp'):0;
  if(bonus)msg('Auftrag erfüllt: +'+money(bonus)+' Bonus');
  resetCycle(l);changed=true;checkAchievements();
  if(Math.hypot(pos.x-d.x,pos.z-d.z)<13){
   emit('tick_2',V(d.x,1,d.z),.5,1.16);
   if(!bonus)msg(d.label+' · '+l.name+' +'+money(revenue)+' · Gesamt '+money(save[l.sales]));
  }
 }
 if(changed)persist();
}
function hubOccupied(hub:typeof freightHubs[number]){return items.some(s=>!s.gone&&s.mode==='loose'&&logisticsStockNear(hub.b,s.body.position.x,s.body.position.z));}
function orderYard(){
 const hub=aimedHub()??(save.utility&&preciseControl(yardReceiving,2.66)?freightHubs[0]:undefined);
 if(hub&&hubOccupied(hub)){msg('Räum zuerst die Materialfläche im Ladehof frei.');return;}
 const total=liveStock(), local=inYard();
 const gift=remainingFloor()>=8?bonusShipment(local,46,total):null,batch=gift??(remainingFloor()>=12&&total<=MAX_LIVE_STOCK-12?yardArrival.request(now,local,save.job):[]);
 if(!batch.length){msg('Noch nicht bereit: Lass etwas Zeit oder verarbeite vorhandenes Material.');return;}
 for(const [i,kind] of batch.entries()){const at=hub?logisticsSlot(hub.b,i):yardSlot(i);spawn(kind,at.x,at.z,.49+i*.035);}
 persist();emit('bin_heavy',hub?.panel??yardControl,.75,.88);msg((hub?hub.b.name+' · ':gift?'Bonuspalette: ':'Anlieferhof: ')+batch.length+' Teile eingetroffen.'+(!gift&&(save.job===DEPOT_JOB||save.job===BUSINESS_JOB)?' Stahlauftrag: Mit dem Transporter zur Lagerpresse bringen.':!gift&&save.job===FLEET_JOB?' Stell den Transporter daneben und lade mit Q oder Laden/Abladen.':!gift&&save.job===PICKUP_JOB?' Pickup am Anlieferplatz beladen und zur Lagerpresse fahren.':''));
}
function orderXL(){
 const hub=aimedXLHub();
 if(!xlUnlocked()){msg('XL-Lieferung: Du brauchst das große Ladebett und die Lagerpresse XL.');return;}
 if(now<xlReadyAt){msg('Nächste XL-Lieferung in '+Math.ceil(xlReadyAt-now)+' s.');return;}
 const occupied=items.some(s=>!s.gone&&s.mode==='loose'&&(hub?logisticsStockNear(hub.b,s.body.position.x,s.body.position.z):s.body.position.x>17.75&&s.body.position.x<21.25
    &&s.body.position.z>5.14&&s.body.position.z<7.71));
 if(occupied||remainingFloor()<XL_SHIPMENT.length||inYard()>46-XL_SHIPMENT.length||liveStock()>MAX_LIVE_STOCK-XL_SHIPMENT.length){msg('Räum zuerst den markierten Anlieferplatz frei.');return;}
 xlReadyAt=now+XL_WAIT;
 for(const [i,kind] of XL_SHIPMENT.entries()){const at=hub?logisticsSlot(hub.b,i):yardSlot(i);spawn(kind,at.x,at.z,.53+i*.036);}
 persist();emit('bin_heavy',hub?.xl??yardControl,.92,.80);
 msg('XL-Metalllieferung: 30 Volumen. Am Anlieferplatz laden und zur Lagerpresse XL fahren.');
}
function orderDepot(){
 const hub=aimedHub();
 if(hub&&hubOccupied(hub)){msg('Räum zuerst die Materialfläche im Ladehof frei.');return;}
 const local=inDepot(),wait=depotReady-now;
 if(wait>0){msg('Nächste Lieferung in '+Math.ceil(wait)+' s.');return;}
 if(remainingFloor()<DEPOT_MIX.length||local>46-DEPOT_MIX.length||liveStock()>MAX_LIVE_STOCK-DEPOT_MIX.length){msg('Die Rampe braucht Platz oder eine kurze Pause.');return;}
 depotReady=now+20;deliveryVisualTotal[1]=20;
 for(const [i,kind] of DEPOT_MIX.entries()){const at=hub?logisticsSlot(hub.b,i):{x:42.8+(i%4)*.72,z:5.7+Math.floor(i/4)*.70};spawn(kind,at.x,at.z,.49+i*.026);}
 persist();emit('bin_heavy',hub?.panel??depotControl,.77,.90);msg((hub?hub.b.name:'Umschlaglager · Kleinrampe')+' · '+DEPOT_MIX.length+' Teile · Am besten mit dem Transporter laden.');
}
function remainingFloor(){
 return Math.max(0,FLOOR_LIMIT-bulkPile.total-liveStock()-chutePending);
}
// Sample the surrounding slope once at low speed. A steep contact is
// unstable. Keep the body in Cannon and let it slide off before banking it.
function slideFromEdge(s:Scrap){
 const b=s.body,{x,y,z}=b.position;
 const base=s.pileSupport??0;
 if(base<.52)return false;
 if(s.slide&&s.slide.until>now)return true;
 let best=Infinity,dx=0,dz=0;
 const high=y+b.boundingRadius>4.28;
 const distance=high?1.32:.84;
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,u=Math.cos(a),v=Math.sin(a);
  const h=bulkPile.height(x+distance*u,z+distance*v);
  if(h<best){dx=u;dz=v;best=h;}
 }
 if(!high&&base-best<distance*(s.kind<2?.72:.93))return false;
 const speed=high?2.7:1.6;
 s.slide={x:dx,z:dz,until:now+(high?.59:.32)};
 b.wakeUp();b.velocity.x=dx*speed;b.velocity.z=dz*speed;
 b.angularVelocity.set(dz*speed*3,0,-dx*speed*3);
 return true;
}
function tickBulkDelivery(){
 if(!chutePending||now<nextPileWave)return;
 // Bound the number of awake bodies. Back pressure pauses the feeder.
 let room=Math.min(3,STREAM_LIMIT-2-liveStock());
 const interval=save.chuteUpgrade?.020:.028;
 nextPileWave=Math.max(nextPileWave,now-.05);
 while(room-->0&&chutePending&&now>=nextPileWave){
  const index=CHUTE_BATCH-chutePending,kind=BASE_BATCH[index%BASE_BATCH.length];
  const angle=index*2.39996323+Math.random()*.7,r=save.chuteUpgrade?.48:.32;
  const dx=Math.cos(angle),dz=Math.sin(angle),speed=2.1+Math.random()*6.6;
  const s=spawn(kind,CHUTE.x+r*dx,CHUTE.z+r*dz,CHUTE.y+.03);
  s.body.quaternion.setFromEuler(angle,.8*angle,angle*.27);
  alignRoofMouth(s);
  for(let lane=0;!fitsRoofMouth(s)||!clearOutlet(s,items);lane++){
   // Try additional horizontal lanes, never spawn above the real lip.
   if(lane===(save.chuteUpgrade?36:12)){
    s.gone=true;scene.remove(s.mesh);phys.removeBody(s.body);
    if(items.at(-1)===s)items.pop();else retiredSlots.push(items.indexOf(s));
    nextPileWave=now+.008;return;
   }
   const a=angle+(lane+1)*2.39996323;
   if(save.chuteUpgrade){
    // Search the entire square mouth, including the corners that the old
    // circular search never used. Respect this rotated part's actual hull.
    const b=s.body,lo=b.aabb.lowerBound,hi=b.aabb.upperBound;
    const maxX=CHUTE_MOUTH.halfX-.022-Math.max(b.position.x-lo.x,hi.x-b.position.x);
    const maxZ=CHUTE_MOUTH.halfZ-.022-Math.max(b.position.z-lo.z,hi.z-b.position.z);
    const u=Math.cos(a),v=Math.sin(a),ratio=Math.max(Math.abs(u),Math.abs(v));
    const band=[.96,.64,.29][Math.floor(lane/12)];
    b.position.x=CHUTE.x+u/ratio*maxX*band;
    b.position.z=CHUTE.z+v/ratio*maxZ*band;
   }else{
    // The standard chute also has spare real mouth clearance. A slightly
    // larger retry ring avoids needless stalls; fitsRoofMouth/clearOutlet
    // still reject any candidate that would intersect the lip or stock.
    s.body.position.x=CHUTE.x+.66*Math.cos(a);
    s.body.position.z=CHUTE.z+.66*Math.sin(a);
   }
   s.body.aabbNeedsUpdate=true;
  }
  s.mesh.position.copy(s.body.position as any);
  s.roof=true;
  if(index===131&&save.rareDeliveries%3===1&&items.filter(q=>!q.gone&&q.rare).length<6)markRare(s);
  // The outlet is offset towards the aisle. Direct its throw into the storage bay.
  s.body.velocity.set(dx*speed*.78-1.76,-1.65-Math.random()*1.5,dz*speed+.48);
  s.body.angularVelocity.set(dz*6,Math.random()*7-3.5,-dx*6);
  s.mesh.quaternion.copy(s.body.quaternion as any);
  chutePending--;nextPileWave+=interval;
 }
 if(!chutePending)persist();
}
const ROOF_AUTO_THRESHOLD=250;
let nextRoofAutoCheck=0;
function tickRoofAuto(){
 if(!save.chuteAutoOn||chutePending||now<intake.cooldownUntil||now<nextRoofAutoCheck)return;
 nextRoofAutoCheck=now+.5;
 if(bulkPile.total>=ROOF_AUTO_THRESHOLD||bulkPile.total+inHall()>=ROOF_AUTO_THRESHOLD||remainingFloor()<CHUTE_BATCH)return;
 orderShipment(true);
}
function toggleRoofAuto(){
 save.chuteAutoOn=Number(!save.chuteAutoOn);
 persist();hud();emit('tick_1',roofAutoTarget,.54,1.03);
 msg(save.chuteAutoOn?'Trichter-Automatik an · Nachschub unter 250 Teilen in der Halle.':'Trichter-Automatik aus · Lieferungen bleiben manuell möglich.');
}
function orderShipment(automated=false){
 if(chutePending){msg('Die Lieferung fällt noch aus dem Dachtrichter.');return;}
 const total=liveStock(),local=inHall(),free=remainingFloor();
 if(free<=0){msg('10.000 Teile am Boden. Sortier zuerst etwas weg.');return;}
 // The 500-piece roof now consolidates physical stock into the heap.
 // A bonus must not depend on how many of the previous pieces happened
 // to bank before this frame, provided the global active-body and floor
 // limits can still accommodate all eight pieces atomically.
 if(!automated&&save.bonusPallets){
  const gift=free>=8?bonusShipment(local,MAX_LIVE_STOCK,total):null;
  if(gift){deliverFromRoof(gift);persist();msg('Bonuslieferung: 8 Teile kommen aus dem Dachtrichter.');return;}
  msg('Bonuslieferung bleibt vorgemerkt. Schaffe zuerst Platz für acht Teile.');return;
 }
 if(now<intake.cooldownUntil){msg('Die nächste Lieferung braucht noch einen Moment.');return;}
 const ordered=Math.min(CHUTE_BATCH,free);
 intake.cooldownUntil=now+(save.chuteUpgrade?5:7);
 if(!automated)roofFeedArt.pull();
 save.rareDeliveries++;chutePending=ordered;nextPileWave=now;tickBulkDelivery();
 emit('bin_heavy',V(CHUTE.x,CHUTE.y,CHUTE.z),.79,.85);
 persist();msg((automated?'Trichter-Automatik: ':'Dachtrichter: ')+ordered+' Teile für den Schrotthaufen.');
}
const atCrane=()=>!!save.industry&&aimed(cranePanel,3.25);
type Rig=MobileCrane<Scrap>;
const activeRig=()=>clawActive??(crane.working?crane:null);
const craneClear=(x:number,z:number,m:number)=>x>GATE_X+m&&yardInside(x,z,!!save.yard,m,!!save.depot,!!save.industry)&&
 (m<1||(!save.depotPress||Math.abs(x-depotMachine.x)>2.23||Math.abs(z-depotMachine.z)>1.9));
// Elevated boom/load checks remain independent from the ground chassis.
const rigClear=(c:Rig)=>(x:number,z:number,m:number)=>craneClear(x,z,m)&&
 (m<1||(obstacles.allowsFootprint(x,z,2.42,3.04,c.heading,
  {x:c.carrier.position.x,z:c.carrier.position.z,yaw:c.carrier.rotation.y},c.carrier)&&looseContacts.allowsChassis(x,z,2.42,3.04,c.heading,{x:c.carrier.position.x,z:c.carrier.position.z,yaw:c.carrier.rotation.y})));
function leaveCab(c:Rig){
 obstacles.sync();
 for(const a of [Math.PI/2,-Math.PI/2,Math.PI,0]){
  const x=c.panel.x+Math.sin(c.heading+a)*2.15,z=c.panel.z+Math.cos(c.heading+a)*2.15;
  if(craneClear(x,z,.2)&&depotClear(x,z)&&safeCabExit(x,z)){
   pos.set(x,0,z);yaw=c.heading+a;pitch=-.18;c.speed=0;c.low=false;statusUntil=0;return true;
  }
 }
 c.speed=0;clearInput();msg('Kein Platz zum Aussteigen. Fahre auf eine freie Fläche.');return false;
}
function rigMode(){
 const c=activeRig();if(!c||paused())return;
 c.speed=0;c.boomMode=!c.boomMode;clearInput();
 msg(c.boomMode?'Ausleger · Drehen und ausfahren':'Fahrwerk · Lenken und fahren');
}
function lowerMode(){
 const c=activeRig();if(c?.load&&!paused())c.low=!c.low;
}
const verticalPick=new T.Raycaster(new T.Vector3(),V(0,-1,0),0,6);
function contact(c:Rig){
 // A vertical ray through the tool centre must intersect the actual model.
 verticalPick.ray.origin.set(c.x,5,c.z);
 let target:Scrap|null=null,top=-Infinity;
 for(const s of items){
  const onBed=c.claw&&s.mode==='utility'&&!utility.driving&&Math.abs(utility.speed)<.09;
  if(s.gone||(!onBed&&s.mode!=='loose')||!(c.claw?isBulky(s.kind):isFerrous(s.kind)))continue;
  if(Math.hypot(s.mesh.position.x-c.x,s.mesh.position.z-c.z)>1.6)continue;
  s.mesh.updateWorldMatrix(false,true);
  const contact=verticalPick.intersectObject(s.mesh,true)[0]?.point;
  if(contact&&contact.y>top){top=contact.y;target=s;}
 }
 return {target,top};
}
function grip(c:Rig){
 const {target,top}=contact(c);
 if(!target||c.tip>top+.045)return;
 attachRig(c,target);
}
function attachRig(c:Rig,target:Scrap){
 if(target.mode==='utility'){utility.ship(s=>s===target);utility.bedPose=undefined;utility.bedHeight=undefined;utility.bedRotation=undefined;}
 else phys.removeBody(target.body);
 c.grabbing=false;c.offset.copy(target.mesh.position).sub(c.head.position);
 c.load=target;c.low=false;target.mode=c.claw?'claw':'crane';
 if(c instanceof ClawStation)c.rememberGrip(c.offset,target.mesh.quaternion);
 target.body.quaternion.copy(target.mesh.quaternion as any);
 if(!c.claw)emit('bin_light',target.mesh.position,.66,1.13);
}
function carry(c:Rig){
 if(!c.load)return;
 const s=c.load;
 if(c instanceof ClawStation){
  // Preserve the relative grip transform during slew and steering.
  // Keeping the load fixed in world yaw would drive the fingers through it.
  const held=c.heldTransform();s.mesh.position.copy(held.position);s.mesh.quaternion.copy(held.rotation);
  s.body.quaternion.copy(held.rotation as any);c.offset.copy(held.position).sub(c.head.position);
 }else s.mesh.position.copy(c.head.position).add(c.offset);
 s.mesh.position.y=Math.max(s.mesh.position.y,types[s.kind].size[1]/2+.01);
 s.body.position.copy(s.mesh.position as any);
}
function moveRig(c:Rig,dt:number,dx:number,dz:number,engaged:boolean,heightGoal?:()=>number,motionGuard?:(stage:'travel'|'height')=>boolean){
 const oldX=c.panel.x,oldZ=c.panel.z,oldHeading=c.heading,oldHead=c.head.position.clone();
 obstacles.sync();
 // A loaded wreck lowered over the actual press must stop above its
 // raised steel bed, not at the ordinary ground-drop height. Otherwise
 // releasing it can start inside the solid base and launch the wreck.
 if(!heightGoal&&c===crane&&c.low&&c.load&&save.carPress&&isWreck(c.load.kind)
    &&Math.hypot(c.x+c.offset.x-CAR_BAY.x,c.z+c.offset.z-CAR_BAY.z)<.92){
  const bounds=new T.Box3().setFromObject(c.load.mesh,true),bottom=bounds.min.y-c.load.mesh.position.y;
  heightGoal=()=>CAR_BED_SURFACE-bottom+.035-c.offset.y;
 }
 c.move(dt,dx,dz,rigClear(c),engaged,heightGoal,motionGuard);
 if(!c.claw&&engaged&&!c.load)grip(c);
 carry(c);pos.copy(c.panel).setY(0);
 // The accepted carrier displacement, actual head displacement and rotation
 // drive three quiet textures. Blocked steering or reaching a hoist limit
 // produces silence; simply holding an input is not an acoustic event.
 const travel=Math.hypot(c.panel.x-oldX,c.panel.z-oldZ,Math.abs(c.heading-oldHeading)*.97)/Math.max(dt,.001);
 const hoist=Math.abs(c.head.position.y-oldHead.y)/Math.max(dt,.001);
 const slew=c.boomMode?Math.hypot(c.head.position.x-oldHead.x,c.head.position.z-oldHead.z)/Math.max(dt,.001):0;
 const listener=audioListener(),bodySound=spatialSound(c.panel,1,listener),headSound=spatialSound(c.head.position,1,listener);
 sound.rigMotion(travel,hoist,slew,bodySound.gain,headSound.gain,bodySound.pan,headSound.pan,c.claw);

}

function seedIndustry(){
 const pieces=[[3,55.3,6.85],[4,55.1,5.17],[3,57.05,7.7],[4,55.75,8.22],
  [6,54.15,6.42],[7,55.46,6.30],[5,54.7,7.84],[6,56.86,6.11],[1,56.43,5.28],[5,57.03,8.22]];
 for(const [kind,x,z] of pieces){const s=spawn(kind,x+cSite.mix.x-INDUSTRY_OLD.mix.x,z+cSite.mix.z-INDUSTRY_OLD.mix.z,.45);scatterPose(s,x*.34+z,.48);}
}
function lowerCraneLoad(){
 if(!crane.load)return;
 const s=crane.load;crane.load=null;
 s.mode='loose';s.body.position.set(s.mesh.position.x,s.mesh.position.y,s.mesh.position.z);
 s.body.velocity.setZero();s.body.angularVelocity.setZero();s.since=now+.14;
 phys.addBody(s.body);s.body.wakeUp();
}
function switchCraneMagnet(){
 crane.powered=!crane.powered;
 if(!crane.powered)lowerCraneLoad();
 crane.sync();emit('lever',cranePanel,.62);
 msg(crane.powered?'Magnet an · Zieht nur Stahl an.':'Magnet aus · Last fällt ins gewählte Feld.');
 persist();
}
function useCrane(){
 if(crane.working){
  if(!leaveCab(crane))return;crane.working=false;resetVehicleCamera();crane.powered=false;lowerCraneLoad();crane.sync();viewmodel.visible=true;clearInput();persist();return;
 }
 if(held.length||mag.length||tabletHeld){msg('Leg die Ladung zuerst ab.');return;}
 active=false;tool=false;device.visible=false;crane.working=true;resetVehicleCamera();viewmodel.visible=false;clearInput();
 msg(touch?'Fahren · Ausleger zum Schwenken':'WASD fahren · F Ausleger · Q Magnet · E aussteigen');
}
function updateIndustrial(dt:number,dx:number,dz:number){
 if(!crane.working)return;
 moveRig(crane,dt,dx,dz,crane.powered);
}
function steelCount(){
 return items.filter(s=>!s.gone&&s.mode==='loose'&&!isWreck(s.kind)&&isFerrous(s.kind)&&s.body.position.y<.79&&
 s.body.position.x>STEEL_BAY.minX&&s.body.position.x<STEEL_BAY.maxX&&s.body.position.z>STEEL_BAY.minZ&&s.body.position.z<STEEL_BAY.maxZ).length;
}
const carPressAimed=()=>!!save.carPress&&aimed(carPanel,2.85);
function loadedWreck(){return carLoad??items.find(s=>isWreck(s.kind)&&!s.gone&&s.mode==='loose'&&
   Math.hypot(s.body.position.x-CAR_BAY.x,s.body.position.z-CAR_BAY.z)<.92&&s.body.position.y<1.15);}
function handleCarPress(){
 if(carTime>0){msg('Die Kfz-Presse läuft.');return;}
 const wreck=loadedWreck();
 if(wreck){
  if(wreck.mode==='loose')phys.removeBody(wreck.body);
  carLoad=wreck;wreck.mode='carPress';positionCarLoad(wreck);carTime=.001;
  pullLever(carLever);emit('lever',carPanel,.93);emit('press_auto',carBed,1.08,.66);
  msg('Kfz-Presse läuft. Auszahlung erst nach dem Pressen.');persist();return;
 }
 if(items.some(s=>isWreck(s.kind)&&!s.gone)){msg('Bring das Autowrack mit dem Magnetkran in die Kfz-Presse.');return;}
 if(remainingFloor()<=0||liveStock()>=MAX_LIVE_STOCK){msg('Mach zuerst Platz für das nächste Wrack.');return;}
 const model=8+save.carsProcessed%3;
 spawn(model,CAR_ARRIVAL.x,CAR_ARRIVAL.z,.63);persist();
 emit('bin_heavy',V(CAR_ARRIVAL.x,.6,CAR_ARRIVAL.z),.83,.74);
 msg('Autowrack im gelben Ladefeld. Mit dem Magnetkran zur Kfz-Presse bringen.');
}
function tickCarPress(dt:number){
 if(!carLoad||carTime<=0){carDrive(0,!!carLoad);return;}
 carTime+=dt;
 const part=Math.min(1,carTime/CAR_CYCLE);
 const crush=T.MathUtils.smoothstep(part,.18,.55);
 const travel=stroke(part);
 const top=positionCarLoad(carLoad,Math.max(.22,1-crush*.78));
 carRam.position.y=Math.max(2.60-1.87*travel,top+carRam.scale.y/2);
 const cue=carDrive(part,!!carLoad);
 if(cue)emit(cue,carBed,1.1,.59);
 if(part<1)return;
 const wreck=carLoad;carLoad=null;carTime=0;carRam.position.y=2.6;carDrive(0,false);
 wreck.gone=true;scene.remove(wreck.mesh);
 works.recover('metal',4);works.recover('plastic',2);save.cash+=wreck.value;save.carsProcessed++;recordMaterial(1,wreck.value);
 const bonus=recordJob(save,0,0,'car',0,1);persist();
 msg(bonus?'Kfz-Auftrag erfüllt · +'+money(bonus)+' Bonus':'Autowrack gepresst · +'+money(wreck.value));
}
const industrialLineAimed=()=>!save.industry?null:aimed(fiberLine.point,2.85)?fiberLine:aimed(plasticLine.point,2.85)?plasticLine:null;
const supplyAimed=()=>!!save.industry&&aimed(industrySupply,2.65);
function restoreResidue(line:ResidueLine<Scrap>,s:Scrap){
 if(s.kind>=8||s.mass>2||!line.receive(s,true))return false;
 s.mode=line.accepts==='paper'?'industryFiber':'industryPlastic';return true;
}
function unloadResidue(line:ResidueLine<Scrap>,piece?:Scrap){
 const src=piece?[piece]:held.length?held:mag;
 const remaining:Scrap[]=piece?held.filter(item=>item!==piece):[];
 let received=0;
 for(const s of src){
  if(!restoreResidue(line,s)){remaining.push(s);continue;}
  phys.removeBody(s.body);received++;
 }
 held=remaining.filter(s=>s.mode==='hand');mag=remaining.filter(s=>s.mode==='magnet');
 active=mag.length>0;
 if(!received){msg(line.running?'Die Maschine läuft.':line.full?'Behälter voll. Starte die Maschine.':'Hier kommt nur '+line.label+' hinein.');return;}
 emit(line.accepts==='paper'?'cardboard':'plastic',line.point,.61);
 persist();msg(line.label+' · '+line.queue.length+'/'+line.capacity+(remaining.length?' · Der Rest bleibt in der Hand.':''));
}
function useResidue(line:ResidueLine<Scrap>,forceStart=false){
 if(!forceStart&&(held.length||mag.length)){unloadResidue(line);return;}
 if(line.start()){
  pullLever(line===fiberLine?fiberLever:plasticLever);emit('lever',line.point,.67,1.03);emit(line.accepts==='paper'?'press_manual':'granulator',line.point,.60,line.accepts==='paper'?.85:1);
  msg(line.label+' wird verarbeitet.');persist();
 }else msg(line.running?'Die Maschine läuft.':'Drei passende Teile einwerfen, dann starten.');
}
function tickResidues(dt:number){
 for(const line of [fiberLine,plasticLine]){
  const finished=line.update(dt,key=>emit(key,line.point,.84,line===fiberLine?1.21:.92));if(!finished.length)continue;
  const valid=finished.filter(s=>s.material===line.accepts);
  const earned=valid.reduce((n,s)=>n+(line.accepts==='paper'?s.value:6),0);
  finished.forEach(s=>{s.gone=true;scene.remove(s.mesh);});
  works.recover(line.accepts,valid.length);save.cash+=earned;save.sold+=valid.length;recordMaterial(valid.length,earned);
  chargeMisSort(finished.length-valid.length);
  let bonus=0;
  if(line.accepts==='paper'){save.earnedPaper+=valid.length;if(valid.length)bonus=recordJob(save,0,valid.length,'industry');}
  else{save.plasticProcessed+=valid.length;if(valid.length)bonus=recordJob(save,0,0,'industry',valid.length);}
  persist();checkAchievements();
  msg(bonus?'Auftrag erfüllt: +'+money(bonus)+' Bonus':line.label+' verarbeitet · +'+money(earned));
 }
}
function orderIndustrialMix(){
 const batch=[6,7,4,6,5,3,6,1,7,4,5,6] as const;
 if(now<industryReady){msg('Die nächste Mischanlieferung kommt gleich.');return;}
 const parked=items.filter(s=>!s.gone&&s.mode==='loose'&&s.body.position.x>cSite.mix.x-2.6&&s.body.position.x<cSite.mix.x+4.4&&s.body.position.z>cSite.mix.z-2.65&&s.body.position.z<cSite.mix.z+2.75).length;
 if(parked>11||liveStock()>MAX_LIVE_STOCK-batch.length||remainingFloor()<batch.length){msg('Räum zuerst etwas Platz im gelben Mischfeld frei.');return;}
 industryReady=now+INDUSTRY_SUPPLY_WAIT;deliveryVisualTotal[2]=INDUSTRY_SUPPLY_WAIT;
 for(const [i,kind] of batch.entries()){
  const s=spawn(kind,cSite.mix.x-1.6+(i%4)*.97,cSite.mix.z-1.74+Math.floor(i/4)*1.11,.46+.08*(i%4));
  scatterPose(s,i+now*.057,.83);
 }
 emit('bin_heavy',V(cSite.mix.x-.4,.36,cSite.mix.z-.15),.80,.92);
 persist();msg('Mischanlieferung: Stahl zum Kran, Papier/Karton und Kunststoff getrennt einwerfen.');
}
function aimedClaw(){
 if(!save.bulkLicense)return null;
 return aimed(bulkLoader.panel,3.25)?bulkLoader:aimed(bulkReceiver.panel,3.25)?bulkReceiver:null;
}
const bulkOrderAimed=()=>!!save.bulkLicense&&aimed(bulkOrder,2.8);
function requestBulk(kind:number){
 const good=bulkGood(kind);
 if(!good||!save.bulkLicense||!bulkMenu.open)return;
 if(items.some(s=>isBulky(s.kind)&&!s.gone)){msg('Das vorhandene Sperrgut erst zur Annahme bringen.');closeGameplayDialog(bulkMenu);return;}
 if(remainingFloor()<=0||liveStock()>=MAX_LIVE_STOCK){msg('Mach zuerst Platz für das Sperrgut.');closeGameplayDialog(bulkMenu);return;}
 spawn(kind,SOFA_SOURCE.x,SOFA_SOURCE.z,types[kind].size[1]*.55+.19);persist();closeGameplayDialog(bulkMenu);
 emit('bin_heavy',V(SOFA_SOURCE.x,.42,SOFA_SOURCE.z),.70,.82);
 msg(good.name+' im Ladefeld. Transporter am Ladekran parken und die Kralle benutzen.');
}
function orderBulk(){
 if(items.some(s=>isBulky(s.kind)&&!s.gone)){msg('Das vorhandene Sperrgut erst zur Annahme bringen.');return;}
 for(const g of BULK_GOODS){
  const b=q<HTMLButtonElement>('bulkOrder'+g.kind);
  const needed=(save.job===BULK_JOB||(save.job===BUSINESS_JOB&&g.kind===SOFA_KIND))&&!(save.jobBulkMask&bulkBit(g.kind));
  b.textContent=g.name+' · '+money(g.fee)+(needed?' · Auftrag braucht dieses Stück':'');
 }
 clearInput();bulkMenu.showModal();releasePointerLock();
}
for(const {kind} of BULK_GOODS)q('bulkOrder'+kind).onclick=()=>requestBulk(kind);
q('bulkClose').onclick=()=>closeGameplayDialog(bulkMenu);
function truckBed(){
 utility.model.updateMatrixWorld(true);return utility.model.localToWorld(V(0,1.2,.90));
}
function onClawParking(c:ClawStation<Scrap>){
 return utility.hasClawBed&&!utility.driving&&Math.abs(utility.speed)<.09&&
 Math.hypot(utility.model.position.x-c.park.x,utility.model.position.z-c.park.z)<1.58;
}
function lowerClaw(c:ClawStation<Scrap>){
 const s=c.load;if(!s)return;
 c.load=null;s.mode='loose';s.body.position.copy(s.mesh.position as any);
 s.body.velocity.setZero();s.body.angularVelocity.setZero();
 phys.addBody(s.body);s.body.wakeUp();
}
function operateClaw(c:ClawStation<Scrap>){
 if(clawActive){
  if(!leaveCab(clawActive))return;lowerClaw(clawActive);clawActive.resetGrip();clawActive.height=2.45;clawActive.sync(true);clawActive=null;resetVehicleCamera();viewmodel.visible=true;clearInput();persist();return;
 }
 if(held.length||mag.length||tabletHeld){msg('Leg zuerst ab, was du trägst.');return;}
 tool=false;active=false;device.visible=false;clawActive=c;resetVehicleCamera();viewmodel.visible=false;clearInput();
 msg(touch?'Fahren · Ausleger zum Schwenken':'WASD fahren · F Ausleger · Q Kralle · E aussteigen');
}
function toggleClaw(){
 const c=clawActive;if(!c)return;
 if(c.closed&&c.load&&utility.hasClawBed&&!utility.driving&&Math.abs(utility.speed)<.09){
  const s=c.load;
  utility.model.updateWorldMatrix(true,false);
  const local=utility.model.worldToLocal(s.mesh.position.clone());
  if(Math.abs(local.x)<.75&&local.z>.05&&local.z<1.74&&local.y>.68){
   if(utility.cargo.length){msg('Sperrgut braucht eine leere Ladefläche.');return;}
   utility.bedPose=[local.x,local.z,s.mesh.rotation.y-utility.model.rotation.y];
   utility.bedHeight=local.y;
   utility.bedRotation=utility.model.quaternion.clone().invert().multiply(s.mesh.quaternion).toArray();
   if(utility.receive(s)){
    s.mode='utility';c.load=null;c.resetGrip();c.sync();emit('claw_release',c.head.position,.42);persist();
    msg(bulkLabel(s.kind)+' geladen · Zur Sperrgutannahme fahren.');return;
   }
   utility.bedPose=undefined;utility.bedHeight=undefined;utility.bedRotation=undefined;
  }
 }
 // Existing one-press grab, second-press cancellation/release.
 // Starting descent no longer changes the jaw aperture.
 if(c.engaged){
  lowerClaw(c);c.resetGrip();emit('claw_release',c.head.position,.42);
 }else c.beginGrab();
 c.sync();emit('lever',c.panel,.56,1.06);persist();
}
function clawContact(c:ClawStation<Scrap>){
 // Search every eligible nearby bulky item under the real open jaws,
 // not just the old centre ray. Broadphase bounds only reject impossible
 // probes; actual model triangles determine the first physical contact.
 const targets:{item:Scrap;bounds:T.Box3;distance:number}[]=[];
 const parked=!utility.driving&&Math.abs(utility.speed)<.09;
 const reach=Math.max(...c.openSamples.map(p=>Math.hypot(p.x,p.z)));
 for(const item of items){
  if(item.gone||!isBulky(item.kind)||!(item.mode==='loose'||(parked&&item.mode==='utility')))continue;
  const distance=Math.hypot(item.mesh.position.x-c.x,item.mesh.position.z-c.z);
  if(distance>reach+Math.hypot(...types[item.kind].size)/2+.35)continue;
  item.mesh.updateWorldMatrix(false,true);
  const bounds=new T.Box3().setFromObject(item.mesh,true);
  if(c.x+reach<bounds.min.x||c.x-reach>bounds.max.x||c.z+reach<bounds.min.z||c.z-reach>bounds.max.z)continue;
  targets.push({item,bounds,distance});
 }
 const bed=utility.hasClawBed&&!utility.driving&&Math.abs(utility.speed)<.09;
 if(bed)utility.model.updateWorldMatrix(true,false);
 const inverse=bed?utility.model.matrixWorld.clone().invert():null;
 const yaw=c.heading+c.slew,cos=Math.cos(yaw),sin=Math.sin(yaw);
 let groundHeight=-Infinity,objectHeight=-Infinity,target:Scrap|null=null,nearest=Infinity;
 for(const p of c.openSamples){
  const x=c.x+p.x*cos+p.z*sin,z=c.z-p.x*sin+p.z*cos;
  const local=inverse?V(x,0,z).applyMatrix4(inverse):null;
  const ground=local&&Math.abs(local.x)<.84&&local.z>.04&&local.z<1.89 ? .735 : 0;
  groundHeight=Math.max(groundHeight,ground-p.y+.012);
  verticalPick.ray.origin.set(x,5,z);
  for(const candidate of targets){
   const b=candidate.bounds;
   if(x<b.min.x-.001||x>b.max.x+.001||z<b.min.z-.001||z>b.max.z+.001)continue;
   const at=verticalPick.intersectObject(candidate.item.mesh,true)[0]?.point;
   if(!at)continue;
   const height=at.y-p.y+.008;
   if(height>objectHeight+.002||(Math.abs(height-objectHeight)<=.002&&candidate.distance<nearest)){
    objectHeight=height;target=candidate.item;nearest=candidate.distance;
   }
  }
 }
 // Highest surface reached by any actual jaw/body probe wins (nearest
 // centre only breaks near-identical-height ties). Never select an
 // object just because it falls inside a broadphase box.
 return {target:objectHeight>=groundHeight-.008?target:null,height:Math.max(groundHeight,objectHeight)};
}
// Elevated articulated collision volumes from the actual steel geometry,
// existing Cannon boxes and registered machine/prop footprints. The truck
// is explicitly split into cab, deck and rails so its open bed stays usable.
function clawCollisionContext(c:ClawStation<Scrap>){
 const solids:HitBox[]=[],seen=new Set<P.Body>();
 const addBody=(b:P.Body)=>{
  if(seen.has(b))return;seen.add(b);
  if(b.aabbNeedsUpdate)b.updateAABB();
  const lo=b.aabb.lowerBound,hi=b.aabb.upperBound;
  if(hi.y<=.025||lo.y>4.45||hi.x<c.x-4||lo.x>c.x+4||hi.z<c.z-4||lo.z>c.z+4)return;
  solids.push(...cannonBoxes(b));
 };
 for(const {body,owner} of obstacles.elevatedBodies()){
  if(owner===c.carrier||owner===utility.model)continue;
  addBody(body);
 }
 for(const body of phys.bodies)if(body.type===P.Body.STATIC)addBody(body);
 if(save.utility&&Math.hypot(utility.model.position.x-c.x,utility.model.position.z-c.z)<5){
  utility.model.updateWorldMatrix(true,false);
  solids.push(localHitbox(utility.model,0,.99,-.74,1.38,1.72,1.44));
  if(utility.hasClawBed){
   solids.push(localHitbox(utility.model,0,.64,.94,1.70,.19,1.91));
   for(const side of [-1,1]){
    solids.push(localHitbox(utility.model,side*.86,.92,.94,.10,.52,1.91));
    solids.push(localHitbox(utility.model,0,.91,side===1?1.85:.04,1.72,.44,.105));
   }
  }else solids.push(localHitbox(utility.model,0,.71,.60,1.45,.31,1.30));
 }
 for(const rig of [crane,bulkLoader,bulkReceiver]){
  if(rig===c||!rig.root.visible||Math.hypot(rig.panel.x-c.x,rig.panel.z-c.z)>9)continue;
  rig.root.updateWorldMatrix(true,true);
  solids.push(localHitbox(rig.turret,-.46,2.35,-.35,1.17,1.37,1.43));
  for(const name of ['Ausleger · Außenprofil','Ausleger · Teleskopprofil']){
   const mesh=rig.root.getObjectByName(name);
   if(mesh instanceof T.Mesh)solids.push(meshHitbox(mesh));
  }
 }
 const surfaces=items.filter(s=>!s.gone&&s!==c.load&&(s.mode==='loose'||s.mode==='utility')&&
  Math.hypot(s.mesh.position.x-c.x,s.mesh.position.z-c.z)<3.2)
  .map(item=>({item,mesh:meshTriangles(item.mesh)}));
 const heldBoxes=()=>{
  if(!c.load)return [];
  const pose=c.heldTransform();
  return cannonBoxes(c.load.body,pose.position,pose.rotation);
 };
 const depths=(boxes:HitBox[])=>solids.map(solid=>Math.max(0,...boxes.map(box=>penetration(box,solid))));
 const initial=[...c.hitBoxes(),...heldBoxes()],baseline=depths(initial);
 const floorDepth=(boxes:HitBox[])=>Math.max(0,...boxes.map(box=>-worldBounds(box).min.y));
 const oldFloorDepth=floorDepth(initial);
 const initially=new Set(surfaces.filter(s=>initial.some(box=>touchesTriangles(box,s.mesh))).map(s=>s.item));
 let hit:Scrap|null=null,heightBlocked=false;
 function motion(stage:'travel'|'height'){
  const boxes=[...c.hitBoxes(),...heldBoxes()];
  const blocked=floorDepth(boxes)>Math.max(.005,oldFloorDepth)+1e-6||depths(boxes).some((value,i)=>value>Math.max(.006,baseline[i])+1e-6);
  const touched=surfaces.find(s=>!initially.has(s.item)&&boxes.some(box=>touchesTriangles(box,s.mesh)));
  if(blocked||touched){
   if(stage==='height'){heightBlocked=true;hit=touched?.item??null;}
   return false;
  }
  return true;
 }
 function closing(): 'target'|'blocked'|null{
  const boxes=c.hitBoxes(true);
  if(floorDepth(boxes)>Math.max(.005,oldFloorDepth)+1e-6||depths(boxes).some((value,i)=>value>Math.max(.006,baseline[i])+1e-6))return 'blocked';
  for(const surface of surfaces)if(boxes.some(box=>touchesTriangles(box,surface.mesh))){
   return surface.item===c.contactTarget?'target':'blocked';
  }
  return null;
 }
 return {motion,closing,heightBlocked:()=>heightBlocked,target:()=>hit};
}
function updateClaw(dt:number,dx:number,dz:number){
 const c=clawActive;if(!c)return;
 const collisions=clawCollisionContext(c);c.closeTest=collisions.closing;
 if(c.phase==='descending'){
  let candidate:{target:Scrap|null;height:number}|undefined;
  moveRig(c,dt,dx,dz,true,()=>{
   if(c.jawFraction<.999)return c.height; // finish reopening after a quick cancel
   candidate=clawContact(c);return candidate.height;
  },collisions.motion);
  if(collisions.heightBlocked()){
   const hit=collisions.target();c.touch(hit&&isBulky(hit.kind)?hit:null,c.height);emit('claw_contact',c.head.position,.57);
  }else if(candidate&&Math.abs(c.height-candidate.height)<.001){
   c.touch(candidate.target,c.height);emit('claw_contact',c.head.position,.57);
  }
 }else if(c.phase==='closing'){
  c.closingAge+=dt;c.speed=0;
  moveRig(c,dt,0,0,true,()=>Math.max(c.contactHeight,c.groundDepth+.012),collisions.motion);
  if(c.jawsSettled&&c.closingAge>=.12){
   // A moved/removed item must never snap across the yard. Only transfer
   // the same target when it remains beneath the jaws at closure.
   const target=c.contactTarget;
   const touching=target&&!target.gone?clawContact(c):null;
   const near=target&&!target.gone&&c.hitBoxes().some(box=>{box.halfSize.addScalar(.018);return touchesTriangles(box,meshTriangles(target.mesh));});
   if(!c.closureObstacle&&target&&(near||(touching?.target===target&&Math.abs(touching.height-c.contactHeight)<.18))){attachRig(c,target);c.hold();persist();}
   else c.returnEmpty();
  }
 }else if(c.phase==='returning'){
  moveRig(c,dt,dx,dz,false,undefined,collisions.motion);
  if(c.height>=2.449){c.resetGrip();emit('claw_release',c.head.position,.42);}
 }else moveRig(c,dt,dx,dz,false,undefined,collisions.motion);
 c.closeTest=null;
}
function checkBulkReceiving(){
 if(!save.bulkLicense)return;
 const s=items.find(s=>!s.gone&&s.mode==='loose'&&isBulky(s.kind)&&s.body.position.y<types[s.kind].size[1]*.56+.13&&s.body.velocity.lengthSquared()<2.3&&
  Math.abs(s.body.position.x-bulkSite.receiving.x)<1.38&&Math.abs(s.body.position.z-bulkSite.receiving.z)<.87);
 if(!s)return;
 s.gone=true;scene.remove(s.mesh);phys.removeBody(s.body);save.cash+=s.value;save.bulkDelivered++;recordMaterial(1,s.value);
 const bonus=recordJob(save,0,0,'bulk',0,0,s.kind);persist();checkAchievements();
 msg(bonus?'Auftrag abgeschlossen · +'+money(bonus)+' Bonus':bulkLabel(s.kind)+' an der Sperrgutannahme abgeladen · +'+money(s.value));
}
const helperAimed=()=>!!save.helper&&aimed(helperPanel,2.65);
const helperJobs=['Pause','Metall zum Sortierband','Karton zum Sortierband','Gemischte Lieferung'] as const;
const helperLabels={paused:'Pausiert',seeking:'Sucht Teile',returning:'Läuft zum Anlieferplatz',carrying:'Unterwegs mit Ladung',blocked:'Wartet an der Übergabe',waiting:'Wartet auf Kleinteile',obstructed:'Weg blockiert'};
function openHelper(){
 if(!save.helper||!helperAimed()||held.length||mag.length)return;
 const heldTypes=helper.load.map(item=>item.material==='metal'?'Metall':'Karton');
 q('helperCurrent').textContent='Aufgabe: '+helperJobs[save.helperTask]+
   (heldTypes.length?' · Trägt '+heldTypes.join(' + '):'')+(save.helperRack?' · Doppelgriff montiert':'');
 q('helperTally').textContent='Abgegebene Teile: '+save.helperDelivered;
 refreshHelperFeed();
 refreshHelperSupply();
 for(let i=0;i<helperJobs.length;i++)q('helperTask'+i).setAttribute('aria-pressed',String(i===save.helperTask));
 clearInput();helperMenu.showModal();releasePointerLock();
}
for(let i=0;i<helperJobs.length;i++)q('helperTask'+i).onclick=()=>{
 if(!helperMenu.open||!save.helper)return;
 save.helperTask=i;
 persist();closeGameplayDialog(helperMenu);msg('Hofhelfer · '+helperJobs[i]);hud();
};
function helperFeedState(paper:boolean){
 if(save.builtBeltsPaused)return 'eigene Förderbänder pausiert';
 const cell=builtBelts.at(helperFeedPoint.x,helperFeedPoint.z);
 if(!cell)return 'kein Bandstück im markierten Feld';
 const route=builtBelts.trace(cell,paper);
 if(route.loop)return 'geschlossener Kreislauf';
 const out=beltOutputs(route.end,paper);
 if(!out.sorter&&!(paper?out.paper:out.metal))return 'kein passender Ausgang';
 if(out.sorter&&!sorter.inletFree)return 'Sortierband belegt';
 if(!out.sorter&&(paper?paperLine.full||paperLine.running:!!cycle||volume>=capacity()))return 'Maschine belegt';
 if((beltBuffers.get(cell)?.queue.length??0)>=BUFFER_SIZE||
   items.some(s=>!s.gone&&s.mode==='loose'&&fitsBuiltBelt(s)&&s.body.position.y<.95&&
    Math.hypot(s.body.position.x-helperFeedPoint.x,s.body.position.z-helperFeedPoint.z)<.61))return 'Übergabe belegt';
 return '';
}
function refreshHelperFeed(){
 const button=q<HTMLButtonElement>('helperFeed'),status=q('helperFeedStatus');
 status.hidden=button.hidden=!save.bandbau;
 button.setAttribute('aria-pressed',String(!!save.helperFeed));
 button.textContent=save.helperFeed?'Zum festen Sortierband wechseln':'Eigene Bandstrecke nutzen';
 if(!save.helperFeed){status.textContent='Ziel: festes Sortierband';return;}
 status.textContent='Ziel: markierte Helfer-Übergabe neben dem Sortierband. Metall: '+(helperFeedState(false)||'bereit')+' · Karton: '+(helperFeedState(true)||'bereit')+'.';
}
q('helperFeed').onclick=()=>{
 if(!helperMenu.open||!save.helper||!save.bandbau)return;
 save.helperFeed=Number(!save.helperFeed);persist();refreshHelperFeed();refreshHelperSupply();
};
function helperSupplyStatus(){
 if(!save.helperSupply)return 'Aus';
 if(!save.helperTask)return 'Wartet · Helfer pausiert';
 if(save.job)return 'Wartet · Recyclingauftrag aktiv';
 if(save.helperFeed){
  if((save.helperTask===2||helperFeedState(false))&&(save.helperTask===1||helperFeedState(true)))return 'Wartet · eigene Bandstrecke nicht bereit';
 }else{
  if(save.helperTask===2&&(paperLine.full||paperLine.running))return 'Wartet · Kartonbox belegt';
  if(!sorter.inletFree)return 'Wartet · Sortierband voll';
 }
 const wait=yardArrival.remaining(now);
 return wait>0?'An · nächste Lieferung frühestens in '+Math.ceil(wait)+' s':'An · liefert bei niedrigem Bestand';
}
function refreshHelperSupply(){
 const button=q<HTMLButtonElement>('helperSupply');
 button.textContent=save.helperSupply?'Nachschub ausschalten':'Nachschub einschalten';
 button.setAttribute('aria-pressed',String(!!save.helperSupply));
 q('helperSupplyState').textContent='Nachschub: '+helperSupplyStatus();
}
q('helperSupply').onclick=()=>{
 if(!helperMenu.open||!save.helper)return;
 save.helperSupply=save.helperSupply?0:1;persist();refreshHelperSupply();
};
q('helperClose').onclick=()=>closeGameplayDialog(helperMenu);
const helperCompatible=(s:Scrap)=>s.volume<=2&&s.mass<=1.8&&(s.material==='metal'||s.material==='paper');
function pickHelperItem(first?:Scrap){
 const mixed=save.helperTask===3, paperSpace=save.helperFeed?!helperFeedState(true):!paperLine.full&&!paperLine.running;
 const metalSpace=!save.helperFeed||!helperFeedState(false);
 const preferred=first?(first.material==='metal'?'paper':'metal'):save.helperLast===1?'paper':save.helperLast===2?'metal':null;
 let nearest=1.68, favoredDistance=1.68, found:Scrap|null=null, favored:Scrap|null=null;
 for(const s of items){
  if(s.gone||s.mode!=='loose'||!helperCompatible(s)||(first&&s.volume!==1)||s.body.position.y>.65||s.body.velocity.lengthSquared()>.24)continue;
  if((save.helperFeed||mixed)&&(s.material==='paper'?!paperSpace:!metalSpace))continue;
  if(!mixed&&s.material!==(save.helperTask===1?'metal':'paper'))continue;
  const d=Math.hypot(s.body.position.x-HELPER_PICKUP.x,s.body.position.z-HELPER_PICKUP.z);
  if(d<nearest){nearest=d;found=s;}
  if(mixed&&s.material===preferred&&d<favoredDistance){favoredDistance=d;favored=s;}
 }
 const item=favored??found;
 if(!item)return null;
 item.mode='helper';item.auto=true;item.forkRouted=false;item.builtRouted=false;
 phys.removeBody(item.body);emit('bin_light',helper.root.position,.32);
 return item;
}
function pickForHelper(){
 const first=pickHelperItem();
 if(!first)return [];
 const second=save.helperRack&&first.volume===1?pickHelperItem(first):null;
 return second?[first,second]:[first];
}
let nextHelperSupplyCheck=0;
function tryHelperSupply(){
 if(!save.helperSupply||!save.helperTask||save.job||now<nextHelperSupplyCheck||
  yardArrival.remaining(now)>0||(!save.helperFeed&&!sorter.inletFree))return;
 nextHelperSupplyCheck=now+.65;
 const acceptsPaper=save.helperTask!==1&&(save.helperFeed?!helperFeedState(true):!paperLine.full&&!paperLine.running);
 const acceptsMetal=save.helperTask!==2&&(!save.helperFeed||!helperFeedState(false));
 if(!acceptsMetal&&!acceptsPaper)return;
 const local=inYard();
 if(local>=10||liveStock()>=MAX_LIVE_STOCK||!remainingFloor())return;
 const yardLoose=items.filter(s=>!s.gone&&s.mode==='loose'&&s.body.position.x>GATE_X&&s.body.position.x<DEPOT_GATE_X);
 const num=yardLoose.filter(s=>helperCompatible(s)&&(s.material==='paper'?acceptsPaper:acceptsMetal)&&
  Math.hypot(s.body.position.x-HELPER_PICKUP.x,s.body.position.z-HELPER_PICKUP.z)<1.68).length;
 if(num>=(save.helperDispatch?4:2))return;
 const slots=Array.from({length:8},(_,i)=>yardSlot(i)).filter(({x,z})=>
  Math.hypot(x-HELPER_PICKUP.x,z-HELPER_PICKUP.z)<1.55&&
  !yardLoose.some(s=>Math.hypot(s.body.position.x-x,s.body.position.z-z)<.40));
 const mix=acceptsMetal&&acceptsPaper?[0,5,1,5]:acceptsMetal?[0,1,2,0]:[5,5,5,5];
 const amount=Math.min(mix.length,slots.length,10-local,MAX_LIVE_STOCK-liveStock(),remainingFloor());
 if(!yardArrival.requestHelper(now,local,amount))return;
 for(let i=0;i<amount;i++){
  const {x,z}=slots[i];spawn(mix[i],x,z,.47+i*.041);
 }
 persist();emit('bin_heavy',yardControl,.62,.92);
 msg('Hofhelfer · '+amount+' Kleinteile am Anlieferplatz angekommen.');
}
function deliverForHelper(item:Scrap){
 if(save.helperFeed){
  if(helperFeedState(item.material==='paper'))return false;
  releaseBuffered(item,helperFeedPoint.x,helperFeedPoint.z,0,0);
  emit('bin_light',helperFeedPoint,.53);
 }else if(!loadSorter(item))return false;
 save.helperLast=item.material==='metal'?1:2;
 save.helperDelivered=Math.min(Number.MAX_SAFE_INTEGER,save.helperDelivered+1);
 return true;
}
const benchBounds=new T.Box3(benchTarget.clone().sub(V(.87,.15,.46)),benchTarget.clone().add(V(.87,.23,.46)));
const benchAimed=()=>!!(save.bandbau||save.trap)&&aimed(benchTarget,2.65);
function craftBelt(piece?:Scrap){
 const src=piece?[piece]:held.length?held:mag,recipe=benchRecipe(save);
 if(!src.length){openCraft();return;}
 const kept:Scrap[]=piece?held.filter(s=>s!==piece):[];let used=0;
 for(const item of src){
  const allowed=recipe==='trap'?trapAvailable(save):!!save.bandbau&&save.beltKits<MAX_KITS;
  if(item.material!=='metal'||item.kind>4||!allowed){kept.push(item);continue;}
  item.gone=true;scene.remove(item.mesh);phys.removeBody(item.body);used++;
  if(recipe==='trap'){
   save.trapPieces++;
   if(save.trapPieces>=TRAP_METAL){
    save.trapPieces=0;save.trapCrafted=1;save.craftMode=0;
    rats.setTrap(true,null);toolInventory.updateOwned(toolOwnership(save));
   }
  }else{
   save.benchPieces++;
   if(save.benchPieces===2){save.benchPieces=0;save.beltKits++;}
  }
 }
 held=kept.filter(s=>s.mode==='hand');mag=kept.filter(s=>s.mode==='magnet');active=mag.length>0;
 if(used){
  persist();emit('bin_light',benchTarget,.68);
  msg(recipe==='trap'?(save.trapCrafted?'Lebendfalle hergestellt · im Inventar (I) verfügbar.':'Werkbank: Falle '+save.trapPieces+'/'+TRAP_METAL+' Metall.'):
   'Werkbank: '+save.beltKits+' Bandstücke · '+save.benchPieces+'/2 Metall fürs nächste.');
 }else msg('Wähle ein freigeschaltetes Rezept (C) und gib gewöhnlichen Metallschrott ab.');
}
function buildCursor():BeltCell{
 const aim=forward(), distance=T.MathUtils.clamp(camera.position.y/Math.max(.13,-aim.y),1.2,4.2);
 const x=Math.round((pos.x+aim.x*distance)/GRID), z=Math.round((pos.z+aim.z*distance)/GRID);
 const direction=Math.abs(aim.x)>Math.abs(aim.z)?(aim.x>0?1:3):(aim.z>0?2:0);
 const planned=beltPlan?activeBeltPlan().find(cell=>cell[0]===x&&cell[1]===z):null;
 return planned??(beltVariant?[x,z,direction,beltVariant]:[x,z,direction]);
}
function validBuild(cell:BeltCell,restoring=false){
 const x=cell[0]*GRID,z=cell[1]*GRID;
 return (restoring||serviceZ===null||Math.abs(z-serviceZ)>1.1||Math.abs(x)>9.1)&&x>HALL.minX+1&&x<9.07&&z>HALL.minZ+1&&z<HALL.maxZ-1&&bulkPile.height(x,z)<.20&&
  !(Math.abs(x)<1.42+save.size*.27&&Math.abs(z+6.2)<1.39+save.size*.18)&&
  !(Math.abs(x-PAPER_BIN.x)<.91&&Math.abs(z-PAPER_BIN.z)<.86)&&
  !(Math.abs(x-WORKBENCH.x)<1&&Math.abs(z-WORKBENCH.z)<.68);
}
function toggleBuild(){
 if(!running||paused()||!save.bandbau||clawActive||crane.working||utility.driving||cart.pushing)return;
 if(pets.carrying||held.length||mag.length||tabletHeld){msg('Leg deine Ladung ab, bevor du baust.');return;}
 buildingBelt=!buildingBelt;
 if(buildingBelt&&vacuumEquipped())clearEquipment();
 if(!buildingBelt){beltVariant=0;beltPlan=0;builtBelts.preview(null,false);updateBeltPlan(false);}
 hud();msg(buildingBelt?'Bandbau: in Fahrtrichtung schauen, Segment setzen oder abbauen.':'Bandbau geschlossen.');
}
function toggleBeltPlan(){
 if(!buildingBelt||paused())return;
 beltPlan=beltPlan===0?1:beltPlan===1?2:0;
 if(!touch&&beltPlan)msg('Bauplan: Auf ein markiertes Feld schauen und E drücken. T wechselt den Plan.');
 hud();
}
function updateBeltPlan(active:boolean){
 const enabled=active&&beltPlan!==0, el=q('beltPlanStatus');
 el.hidden=!enabled;
 const btn=q('beltPlan');
 btn.setAttribute('aria-pressed',String(beltPlan!==0));
 btn.textContent=beltPlan===2?'Plan: Gemischt':beltPlan===1?'Plan: Metall':'Bauplan';
 planMarkers.forEach(marker=>{marker.visible=false;});mixedPlanMarkers.forEach(marker=>{marker.visible=false;});
 if(!enabled)return;
 const layout=activeBeltPlan(),markers=beltPlan===2?mixedPlanMarkers:planMarkers;
 let done=0,occupied=0,unbuildable=0,requiredKits=0,forkConflict=false;
 for(const [i,cell] of layout.entries()){
  const placed=builtBelts.at(cell[0]*GRID,cell[1]*GRID);
  const fitsMetalDirection=beltPlan===2&&i>3||!!placed&&beltDirection(placed)===cell[2];
  const fitsPaperDirection=beltPlan!==2||!!placed&&beltDirection(placed,true)===beltDirection(cell,true);
  if(placed&&fitsMetalDirection&&fitsPaperDirection){done++;continue;}
  if(placed){occupied++;if(beltPlan===2&&i===3)forkConflict=true;}
  else if(!validBuild(cell))unbuildable++;
  requiredKits+=beltCost(cell);markers[i].visible=true;
 }
 const missing=layout.length-done,kitsNeeded=Math.max(0,requiredKits-save.beltKits);
 el.setAttribute('data-state',occupied||unbuildable||kitsNeeded?'warning':'ready');
 const title=beltPlan===2?'Metall + Karton':'Metallstrecke';
 el.textContent=missing===0?'Bauplan vollständig · '+title+'.':
  title+' '+done+'/'+layout.length+' · '+(forkConflict?'Für Karton am letzten Metallfeld eine Weiche einsetzen. Nichts wird überschrieben.':
   occupied?occupied+' Feld(er) falsch belegt. Nichts wird überschrieben.':
   unbuildable?'Ein markiertes Feld ist blockiert.':kitsNeeded?kitsNeeded+' '+(kitsNeeded===1?'Bandstück fehlt':'Bandstücke fehlen')+'.':
   requiredKits+' '+(requiredKits===1?'Bandstück':'Bandstücke')+' zum Bauen nötig. Richtung ist vorgegeben.');
}
function changeBeltVariant(){
 if(!buildingBelt||paused())return;
 beltVariant=beltVariant===0?1:beltVariant===1?-1:beltVariant===-1?BUFFER:0;hud();
}
const bandName=(cell:BeltCell)=>cell[3]===BUFFER?'Materialpuffer':cell[3]?'Sortierweiche':'Bandstück';
function placeBand(){
 const cell=buildCursor();
 const cost=beltCost(cell);
 if(save.beltKits<cost){msg(bandName(cell)+' braucht '+cost+' Bandstück'+(cost===1?'':'e')+'. Nutze die Werkbank.');return;}
 if(!validBuild(cell)||!builtBelts.add(cell)){msg('Hier passt kein Bandstück, oder die Strecken-Grenze ist erreicht.');return;}
 save.beltKits-=cost;fitObstacles();persist();emit('tick_1',V(cell[0]*GRID,.35,cell[1]*GRID),.59,.85);
 hud();msg(bandName(cell)+' gesetzt · '+save.beltKits+' übrig.');
}
function removeBand(){
 const aim=buildCursor(),cell=builtBelts.at(aim[0]*GRID,aim[1]*GRID);
 if(!cell){msg('Schau auf das Bandstück, das du abbauen möchtest.');return;}
 const cost=beltCost(cell);
 if(save.beltKits+cost>MAX_KITS){msg('Kein Platz für weitere Bandstücke.');return;}
 if(!builtBelts.remove(cell))return;
 const buffered=beltBuffers.get(cell);
 if(buffered){
  beltBuffers.delete(cell);
  for(const [i,s] of buffered.queue.entries()){
   releaseBuffered(s,cell[0]*GRID+(i%2-.5)*.58,cell[1]*GRID+(Math.floor(i/2)-.5)*.58,0,0);
  }
 }
 save.beltKits+=cost;fitObstacles();persist();hud();msg(cost+' Bandstück'+(cost>1?'e':'')+' zurück. Lose Fracht bleibt liegen.');
}
function beltOutputs(cell:BeltCell,paper=false){
 const [dx,dz]=directions[beltDirection(cell,paper)];
 const x=(cell[0]+dx*.70)*GRID,z=(cell[1]+dz*.70)*GRID;
 return {
  sorter:!!save.belt&&Math.hypot(x-BELT_IN.x,z-BELT_IN.z)<1.08,
  metal:Math.hypot(x-pressPos.x,z-pressPos.z)<1.42,
  paper:Math.hypot(x-paperTarget.x,z-paperTarget.z)<1.22
 };
}
function updateBeltRoute(){
 const el=q('beltRoute');
 el.hidden=!buildingBelt||paused();
 if(el.hidden){builtBelts.markEnd(null);return;}
 const cell=buildCursor(),exists=builtBelts.has(cell);
 if(!exists&&(!validBuild(cell)||save.beltKits<beltCost(cell)||builtBelts.count>=MAX_MODULES)){
  builtBelts.markEnd(null);el.setAttribute('data-state','warning');
  el.textContent=!validBuild(cell)?'Hier kann kein Bandstück liegen.':save.beltKits<beltCost(cell)?
   (bandName(cell)+' braucht '+beltCost(cell)+' Bandstücke · Werkbank nutzen.'):'Streckenlimit erreicht.';
  return;
 }
 const metal=builtBelts.trace(cell),paper=builtBelts.trace(cell,true);
 const common=metal.end[0]===paper.end[0]&&metal.end[1]===paper.end[1]&&
  beltDirection(metal.end)===beltDirection(paper.end,true)&&metal.loop===paper.loop;
 builtBelts.markEnd(metal.end,common?null:paper.end);
 function endpoint(path:typeof metal,isPaper:boolean,single:boolean){
  if(path.loop)return {state:'warning',text:'Kreislauf ohne Ausgang'};
  const out=beltOutputs(path.end,isPaper);
  if(out.sorter)return {state:!sorter.inletFree?'busy':'ready',text:'Sortierband'};
  if(out.metal&&(single||!isPaper))return {state:cycle||volume>=capacity()?'busy':'ready',text:'Metallpresse (nur Metall)'};
  if(out.paper&&(single||isPaper))return {state:paperLine.full||paperLine.running?'busy':'ready',text:'Kartonbox (nur Karton)'};
  return {state:'warning',text:out.metal||out.paper?'Falsche Annahme':'Offenes Ende'};
 }
 function label(result:{state:string,text:string}){
  return result.text+(result.state==='busy'?' · Annahme belegt':result.state==='ready'?' · angeschlossen':'');
 }
 const m=endpoint(metal,false,common),p=endpoint(paper,true,common);
 el.setAttribute('data-state',m.state==='warning'||p.state==='warning'?'warning':m.state==='busy'||p.state==='busy'?'busy':'ready');
 el.textContent=common?metal.steps+' '+(metal.steps===1?'Stück':'Stücke')+' · '+label(m)+(m.text==='Offenes Ende'?' · Gelbe Markierung zeigt die letzte Stelle':''):
  'Metall (gelb): '+label(m)+' | Karton (blau): '+label(p);
 const cursorCell=exists?builtBelts.at(cell[0]*GRID,cell[1]*GRID):cell;
 if(cursorCell?.[3]===BUFFER)el.textContent='Puffer '+(beltBuffers.get(cursorCell)?.queue.length??0)+'/'+BUFFER_SIZE+' · '+el.textContent;
 if(save.builtBeltsPaused){
  el.setAttribute('data-state','busy');el.textContent='Pausiert · '+el.textContent;
 }
}

const fitsBuiltBelt=(s:Scrap)=>s.volume<=2&&s.mass<=1.8&&(s.material==='metal'||s.material==='paper');
// Keep the save anchor at the module centre, separate from the four visible slots.
function placeBuffered(cell:BeltCell,item:Scrap,i:number){
 bufferPose(cell,item.mesh,i);
}
function aimedBuffer(){
 if(!save.bandbau||!builtBelts.count)return;
 const dir=forward();
 if(dir.y>=0)return;
 for(const y of [.53,.29]){
  const distance=(y-camera.position.y)/dir.y;
  if(distance<0||distance>2.85)continue;
  const x=camera.position.x+dir.x*distance,z=camera.position.z+dir.z*distance;
  const cell=builtBelts.at(x,z);
  if(cell?.[3]===BUFFER&&Math.abs(x-cell[0]*GRID)<.59&&Math.abs(z-cell[1]*GRID)<.59&&
     (y===.29||(beltBuffers.get(cell)?.queue.length??0)>0))return cell;
 }
}
function storeBuffered(cell:BeltCell,s:Scrap){
 if(cell[3]!==BUFFER||!fitsBuiltBelt(s))return false;
 let buffer=beltBuffers.get(cell);
 if(!buffer){buffer={queue:[],readyAt:now+.35};beltBuffers.set(cell,buffer);}
 if(buffer.queue.length>=BUFFER_SIZE)return false;
 if(s.mode==='hand'){
  s.body.type=P.Body.DYNAMIC;s.body.collisionFilterMask=-1;s.body.updateMassProperties();
 }
 s.mode='buffer';s.auto=true;phys.removeBody(s.body);
 const i=buffer.queue.length,x=cell[0]*GRID,z=cell[1]*GRID;
 // Store actual items; body coordinates identify the module on reload.
 s.body.position.set(x,.5,z);s.body.velocity.setZero();s.body.angularVelocity.setZero();
 placeBuffered(cell,s,i);
 buffer.queue.push(s);return true;
}
function releaseBuffered(s:Scrap,x:number,z:number,dx:number,dz:number){
 s.mode='loose';s.body.position.set(x,.41+types[s.kind].size[1]*.25,z);
 s.body.velocity.set(dx*1.1,0,dz*1.1);s.body.angularVelocity.setZero();
 s.mesh.position.copy(s.body.position as any);phys.addBody(s.body);s.body.wakeUp();
}
function transferFromBelt(s:Scrap,c:BeltCell){
 const out=beltOutputs(c,s.material==='paper');
 const accepted=(out.sorter&&loadSorter(s))||(s.material==='metal'&&out.metal&&deposit(s))||(s.material==='paper'&&out.paper&&depositPaper(s));
 if(accepted){s.auto=true;s.builtRouted=true;}
 return accepted;
}
function toggleBuiltBelts(){
 save.builtBeltsPaused=Number(!save.builtBeltsPaused);
 if(save.builtBeltsPaused){
  // Remove momentum imparted by the belt, without freezing the player's dropped items or unrelated physics.
  for(const s of beltPropelled)if(!s.gone&&s.mode==='loose'&&builtBelts.at(s.body.position.x,s.body.position.z)){
   s.body.velocity.x=0;s.body.velocity.z=0;s.body.angularVelocity.setZero();
  }
  beltPropelled.clear();
 }
 persist();
}
function runBuiltBelts(){
 builtBelts.beginMotion();beltPropelled.clear();
 if(!save.bandbau||save.builtBeltsPaused||!builtBelts.count)return;
 let movedBuffer=false;
 for(const [c,buffer] of beltBuffers){
  const s=buffer.queue[0];if(!s||now<buffer.readyAt)continue;
  const [dx,dz]=directions[c[2]],x=c[0]*GRID,z=c[1]*GRID;
  const next=builtBelts.at(x+dx*GRID,z+dz*GRID);
  if(next){
   const outX=x+dx*GRID*.65,outZ=z+dz*GRID*.65;
   if((beltBuffers.get(next)?.queue.length??0)>=BUFFER_SIZE||
    items.some(other=>!other.gone&&other.mode==='loose'&&Math.hypot(other.body.position.x-outX,other.body.position.z-outZ)<.49))continue;
   releaseBuffered(s,outX,outZ,dx,dz);beltPropelled.add(s);
  }else if(!transferFromBelt(s,c))continue;
  buffer.queue.shift();buffer.readyAt=now+.35;movedBuffer=true;
  if(!buffer.queue.length)beltBuffers.delete(c);
  else for(const [i,queued] of buffer.queue.entries())placeBuffered(c,queued,i);
 }
 for(const s of items){
  if(s.gone||s.mode!=='loose'||!fitsBuiltBelt(s)||s.body.position.y>.91||s.body.velocity.y>1.2)continue;
  const b=s.body,c=builtBelts.at(b.position.x,b.position.z);if(!c)continue;
  const paper=s.material==='paper';
  const [dx,dz]=directions[beltDirection(c,paper)],x=c[0]*GRID,z=c[1]*GRID;
  const ox=b.position.x-x,oz=b.position.z-z;
  const along=ox*dx+oz*dz,sideX=ox-along*dx,sideZ=oz-along*dz;
  const lateral=Math.hypot(sideX,sideZ);
  if(lateral>.49){
   const sx=Math.abs(sideX)>.4?Math.sign(sideX):0,sz=Math.abs(sideZ)>.4?Math.sign(sideZ):0;
   const inbound=builtBelts.at(x+sx*GRID,z+sz*GRID);
   if(!inbound||lateral>.83||directions[beltDirection(inbound,paper)][0]!==-sx||directions[beltDirection(inbound,paper)][1]!==-sz)continue;
  }
  const next=builtBelts.at(x+dx*GRID,z+dz*GRID);
  if(c[3]===BUFFER){
   if(storeBuffered(c,s)){movedBuffer=true;continue;}
   b.velocity.x=0;b.velocity.z=0;continue;
  }
  if(isBranch(c[3])&&along>GRID*.18){s.auto=true;s.forkRouted=true;}
  if(!next&&along>GRID*.18){
   const already=s.auto;s.auto=true;
   if(transferFromBelt(s,c)){builtBelts.markTravel(c,paper,1.65);continue;}
   s.auto=already;
  }
  const min=BELT_SURFACE+types[s.kind].size[1]*.50;
  b.position.y=Math.max(min,b.position.y);b.velocity.y=0;
  // A real output that declined the piece must hold it on the module,
  // including a press running while a paused belt's backlog catches up.
  const out=!next&&along>GRID*.18?beltOutputs(c,paper):null;
  const waiting=out&&(out.sorter||(paper?out.paper:out.metal));
  if(waiting&&along>GRID*.31){
   const retreat=along-GRID*.31;b.position.x-=dx*retreat;b.position.z-=dz*retreat;
  }
  const speed=waiting?0:lateral>.51?.66:1.65;
  b.velocity.x=dx*speed-sideX*4.5;b.velocity.z=dz*speed-sideZ*4.5;
  b.wakeUp();s.auto=true;beltPropelled.add(s);builtBelts.markTravel(c,paper,speed);
 }
 if(movedBuffer)persist();
}
const miniAimed=()=>!!save.industry&&aimed(miniPanel,2.70);
function updateMiniUI(){
 const ui=q('miniSort');ui.hidden=!mini.open;if(ui.hidden)return;
 q('miniBins').hidden=!mini.running;q('miniResult').hidden=mini.running;
 q('miniCombo').textContent=mini.combo>=2?'Kombo ×'+mini.combo+(mini.fast?' / 12':''):mini.fast?'12 in Folge für $10 extra':'Kombo ab 2 richtigen Teilen';
 q('miniCount').textContent=mini.correct+' richtig · '+mini.attempted+'/'+mini.settings.limit+' Teile';
 q('miniBank').textContent=money(mini.earnings)+' / '+money(mini.settings.cap+mini.settings.bonus);
 q('miniState').textContent=!mini.running?'':mini.feedback<0?'Kombo zurückgesetzt':mini.ready?'Jetzt einsortieren':'Teil kommt an';
 const result=mini.won?'Glückwunsch, das hast du gut gemacht!':'Runde beendet';
 q('miniResultTitle').textContent=result;
 q('miniResultDetail').textContent=mini.correct+' richtig · Beste Kombo '+mini.best+' · '+money(mini.earnings)+' verdient';
 q('miniAgain').textContent=save.miniUpgrade?'Normales Band':'Nochmal';
 q('miniFast').hidden=!save.miniUpgrade;
 for(const [i,world] of mini.anchors.entries()){
  const b=q<HTMLButtonElement>('miniBin'+i);b.disabled=!mini.ready;
  b.setAttribute('data-hit',mini.destination===i&&mini.feedback!==0?(mini.feedback>0?'yes':'no'):'');
  const p=world.clone().project(mini.camera);
  b.style.left=Math.min(87,Math.max(13,(p.x+1)*50))+'%';b.style.top=(1-p.y)*50+'%';
 }
}
function enterMini(fast=false){
 if(!mini.open&&(!running||paused()||!save.industry))return;
 if(pets.carrying||held.length||mag.length||tabletHeld){msg('Leg deine Ladung ab, bevor du das Sortierspiel startest.');return;}
 if(fast&&!save.miniUpgrade)return;
 clearInput();mini.begin(fast);mini.resize(camera.aspect);sound.wheels(0);sound.drive(0,false);sound.belt(0);releasePointerLock();
 updateMiniUI();
}
function closeMini(){
 if(!mini.open)return;
 syncWorkClock();mini.close();updateMiniUI();resumeGameplayLook();
}
function pickMini(n:number){
 if(mini.choose(n)){sound.play(mini.feedback>0?'tick_1':'tick_0',.54,0,mini.feedback>0?1.16:.70);updateMiniUI();}
}
for(const [i,name] of MINI_NAMES.entries()){
 const btn=q<HTMLButtonElement>('miniBin'+i);
 btn.onclick=()=>pickMini(i);btn.setAttribute('aria-label',name+' · Taste '+(i+1));
}
q('miniExit').onclick=closeMini;q('miniAgain').onclick=()=>enterMini();q('miniFast').onclick=()=>enterMini(true);
const carried=(side:Hand)=>held.find(s=>s.hand===side||twoHanded(s));
function takeInHand(s:Scrap,silent=false,side?:Hand){
 s.roof=false;s.hand=side!==undefined&&!carried(side)?side:carried(0)?1:0;
 held.push(s);s.forkRouted=false;s.builtRouted=false;s.mode='hand';
 s.body.type=P.Body.KINEMATIC;s.body.collisionFilterMask=0;
 s.body.velocity.setZero();s.body.angularVelocity.setZero();
 const hands:Hand[]=twoHanded(s)?[0,1]:[s.hand!];
 for(const hand of hands){lastCarried[hand]=s;if(!silent)beginHandAction(hand,'grab',s);}
 if(!silent){sound.play(contactSound(s,'tick_0'),.42,0,.91);claimRare(s);}
}
function tryHandTarget(hit:HandTarget,side?:Hand){
 if(!canLift(hit)){msg(!canGrab()?'Hände voll. Leg zuerst etwas ab.':'Das Teil passt nicht in deine freien Hände.');return;}
 const s=hit.scrap??takePile(hit.pile);
 if(s?.mode==='rat'){
  const id=items.indexOf(s);
  if(rats.retrieve(id,()=>{
   if(s.gone||s.mode!=='rat'||s.body.world||!canLift(hit)||(side!==undefined&&carried(side)))return false;
   s.body.position.copy(s.mesh.position as any);s.body.quaternion.copy(s.mesh.quaternion as any);
   markRatRecovered(s);takeInHand(s,false,side);s.body.aabbNeedsUpdate=true;phys.addBody(s.body);
   return true;
  })){msg('Schrott zurückgeholt! Doppelter Verkaufspreis · '+money(s.value));persist();}
  return;
 }
 if(s)takeInHand(s,false,side);
}
function handMode(){
 return toolInventory.selectedTool!=='trap'&&!vacuumEquipped()&&!tool&&!mag.length&&!tabletHeld&&!buildingBelt&&!crane.working&&!clawActive&&!utility.driving&&!roadDriving()&&!cart.pushing;
}
function useHand(side:Hand){
 if(!running||paused()||!handMode())return;
 if(pets.carrying||petAimed()&&!held.length){interact();return;}
 const piece=carried(side);
 if(piece){
  if(piece.sack){if(sackMachineGrip())return;drop(false,piece);return;}
  if(benchAimed()&&handAimRay.set(camera.position,forward()).intersectsBox(benchBounds)){craftBelt(piece);return;}
  const cell=aimedBuffer();
  if(cell){
   if(storeBuffered(cell,piece))held=held.filter(s=>s!==piece);
   else msg(fitsBuiltBelt(piece)?'Puffer voll. Das Teil bleibt in der Hand.':'Nur kleine Metallteile und Kartons passen in den Puffer.');
   return;
  }
  drop(false,piece);return;
 }
 const industrial=industrialGrip();if(industrial){industrial();return;}
 if(aimTerminal()){openShop();return;}
 const grip=!held.length&&gripAimed();
 if(grip){useGrip(grip);return;}
 const target=handFocus();
 if(target.hit){tryHandTarget(target.hit,side);return;}
 if(target.item){retrieveLoad(side,target);return;}
 if(trapAimed()&&!held.length){placeOrCollectTrap();return;}
 // Never forward an empty-hand click to a bulk action with the other hand.
 if(side===0&&!held.length)interact(true);
 else msg(side===0?'Linke Hand frei':'Rechte Hand frei');
}
function interact(mouse=false){
 if(!running||paused())return;
 if(buildingBelt){placeBand();return;}
 if(clawActive){operateClaw(clawActive);return;}
 if(crane.working){useCrane();return;}
 if(roadDriving()){toggleRoadDrive();return;}
 if(utility.driving){toggleDrive();return;}
 if(cart.pushing){unloadCart();return;}
 if(tabletHeld){openTabletOverview();return;}
 if(vacuumEquipped()){vacuumActive=!vacuumActive;vacuumPulseAt=now;msg(vacuumActive?'Sauger an · '+vacuumMaterial(vacuum.mode):'Sauger aus · Tank bleibt gefüllt.');return;}
 const sack=held.find(s=>s.sack);if(sack){if(sackMachineGrip())return;const station=stationTarget();if(station)emptyVacuumSack(sack,station);else msg('Sack zur passenden Maschine tragen · L/R ablegen.');return;}
 // A second action aimed at the thanking owner must not activate an
 // unrelated nearby upgrade/dispatch panel before the farewell finishes.
 if(pets.acknowledging(camera.position,forward()))return;
 if((dispatchAimed()||warehouseMode())&&!held.length&&!mag.length){showJobBoard();return;}
 if(roadNear()&&!held.length&&!mag.length&&toggleRoadDrive())return;
 if(toolInventory.selectedTool==='trap'){placeOrCollectTrap();return;}
 const industrial=industrialGrip();if(industrial){industrial();return;}
 if(aimTerminal()){openShop();return;}
 if(petAimed()){
  if(held.length||mag.length){msg('Leg die Ladung ab, bevor du das Tier aufnimmst.');return;}
  if(!pets.carrying){
   tool=active=false;device.visible=false;
   pets.pickup();notifyPet(pets.kind+' aufgenommen','Suche die winkende Person. '+(touch?'Tippe auf „Abgeben“.':'Sieh die Person an und drücke E.'));return;
  }
  const reward=pets.rescue();if(reward){save.cash+=reward;save.petsHelped++;persist();notifyPet('Haustier gerettet','Finderlohn: +'+money(reward));checkAchievements();}
  return;
 }
 if(pets.carrying){msg('Bringe das Tier zur winkenden Person.');return;}
 const grip=!held.length&&!mag.length&&gripAimed();
 if(grip){useGrip(grip);return;}
 // A precise ray hit on a rat's cargo wins over broad station proximity;
 // actual terminal and lever hits above still take priority.
 if(handMode()){
  const focus=handFocus();
  if(focus.hit?.scrap?.mode==='rat'){tryHandTarget(focus.hit);return;}
 }
 // A mouse click on a physical part should not activate a nearby station.
 if((mouse||touch)&&!tool){
  const hit=aimHand();
  if(hit&&(mouse||(!held.length&&!mag.length&&!stationTarget()&&!aimedClaw()&&!atCrane()&&!upgradeAimed()&&!tabletAimed()))){tryHandTarget(hit);return;}
 }
 if((held.length||mag.length)&&stationTarget()==='depot'){drop(false);return;}
 if(!tool&&!mouse&&!touch&&!held.length&&!mag.length&&(lineAimed()||dockAimed())){
  const target=aimHand();if(target){tryHandTarget(target);return;}
 }
 const line=lineAimed();
 if(line&&!held.length&&!mag.length){switchLine(line);return;}
 const dock=dockAimed();
 if(dock&&!held.length&&!mag.length){supplyLine(lineFor(dock));return;}
 const claw=aimedClaw();if(claw){operateClaw(claw);return;}
 if(bulkOrderAimed()){if(held.length||mag.length){msg('Leg zuerst deine Ladung ab.');return;}orderBulk();return;}
 if(atCrane()){useCrane();return;}
 if(miniAimed()){enterMini(!!save.miniUpgrade);return;}
 if(carPressAimed()){handleCarPress();return;}
 if(helperAimed()&&!held.length&&!mag.length){openHelper();return;}
 if(benchAimed()){craftBelt();return;}
 if(collectorAimed()&&!held.length&&!mag.length){toggleCollector();return;}
 const residue=industrialLineAimed();if(residue){useResidue(residue);return;}
 if(industrialJobsAimed()&&!held.length&&!mag.length){showJobBoard();return;}
 if(supplyAimed()&&!held.length&&!mag.length){orderIndustrialMix();return;}
 if(trapAimed()&&!held.length&&!mag.length&&!tool){placeOrCollectTrap();return;}
 if(upgradeAimed()){openShop();return;}
 if(fleetAimed()){swapFleet();return;}
 if(utilityAimed()){toggleDrive();return;}
 if(beltAimed()&&(held.length||mag.length)){drop(true);return;}
 if(cartAimed()){
  if(held.length||mag.length){drop(true);return;}
  tool=false;active=false;device.visible=false;q('tool').textContent='Hand';
  cart.pushing=true;msg('Wagen schieben · An der Station abladen · E sonst parkt.');return;
 }
 if(roofAutoAimed()&&!held.length&&!mag.length){toggleRoofAuto();return;}
 if(cartonAutoAimed()&&!held.length&&!mag.length){toggleCartonAuto();return;}
 if(paperAimed()){
  if((!held.length&&!mag.length)||(paperLine.load.length&&!tool)){
   if(!launchPaper())msg(paperLine.running?'Kartonband läuft.':paperLine.load.length?'Die letzten Kartons landen noch.':'Lege mindestens einen Karton ein.');
   return;
  }
  drop(true);return;
 }
 if(jobAimed()&&!held.length&&!mag.length){showJobBoard();return;}
 if(xlAimed()&&!held.length&&!mag.length){orderXL();return;}
 if(depotAimed()&&!held.length&&!mag.length&&(tool||!inHandRange())){orderDepot();return;}
 if(yardAimed()&&!held.length&&!mag.length&&(tool||!inHandRange())){orderYard();return;}
 if(intakeAimed()&&!held.length&&!mag.length&&(tool||!inHandRange())){orderShipment();return;}
 if(pressAimed()&&(held.length||mag.length)&&(!load.length||tool)){drop(true);return;}
 if(pressAimed()&&(load.length>0||pos.z< -4.0)){
  activatePress();return;
 }
 if(tool){
  active=!active;sound.play('lever',.37,.2,active?1.36:1.04);
  if(!active) drop(false);
  return;
 }
 if(!canGrab()){msg('Hände voll. Wirf zuerst die Ladung ab.');return;}
 const hit=aimHand();
 if(!hit){msg('Richte das Fadenkreuz auf ein Teil in Reichweite.');return;}
 tryHandTarget(hit);
}
function setTool(){
 if(pets.carrying){msg('Gib zuerst das Tier zurück.');return;}
 if(activeRig()){rigMode();return;}
 if(!running||paused()||crane.working||clawActive)return;
 if(utility.driving||roadDriving()){msg('Steig zuerst aus.');return;}
 if(cart.pushing){msg('Parke zuerst den Rollwagen.');return;}
 if(!save.magnet){msg('Den Magneten schaltest du in den Upgrades frei.');return;}
 if(held.length||mag.length){msg('Leg zuerst den getragenen Schrott ab.');return;}
 toolInventory.updateOwned(toolOwnership(save));const slot=toolInventory.slots.indexOf('magnet')+1;if(slot>0)selectToolSlot(slot);q('tool').textContent=tool?'Magnet':'Hand';
}
function fitsMetal(s:Scrap,manual=false){return s.material==='metal'||(manual&&s.kind<8);}
function fitsPaper(s:Scrap,manual=false){return s.material==='paper'||(manual&&s.kind<8&&s.mass<=1.8&&s.volume<=2);}
// Pack the actual item widths into centered rows. Every row sits on the
// steel bed. Sorting is only for placement and leaves item identity intact.
function arrangePress(){
 const width=1.50+save.size*.45;
 const rows:{items:Scrap[],width:number,depth:number}[]=[];
 for(const item of [...load].sort((a,b)=>types[b.kind].size[2]-types[a.kind].size[2])){
  const [w,,d]=types[item.kind].size;
  let row=rows.find(r=>r.width+.028+w<=width);
  if(!row){row={items:[],width:0,depth:d+.025};rows.push(row);}
  if(row.items.length)row.width+=.028;
  row.items.push(item);row.width+=w;
 }
 let z=-6.2+.045+rows.reduce((s,r)=>s+r.depth,0)/2;
 for(const row of rows){
  let x=-row.width/2;
  for(const s of row.items){
   const [w,h]=types[s.kind].size;
   const dest=V(x+w/2,pressBed+h/2,z-row.depth/2);
   s.mesh.rotation.set(0,0,0);s.mesh.scale.setScalar(1);
   const delivery=deliveries.find(d=>d.s===s);
   (delivery?delivery.to:s.mesh.position).copy(dest);x+=w+.028;
  }
  z-=row.depth;
 }
}
function deposit(s:Scrap,manual=false){
 if(!fitsMetal(s,manual)||s.gone||s.mode==='inbin'||s.mode==='rat'||cycle||volume+s.volume>capacity())return false;
 clearPressBale();s.directSorted=manual;load.push(s); volume+=s.volume;s.mode='inbin';phys.removeBody(s.body);
 const loc=V();
 deliveries.push({s,start:now,from:s.mesh.position.clone(),to:loc,material:'metal'});arrangePress();
 if(save.auto)autoWait=pressStartDelay();
 return true;
}
function depositPaper(s:Scrap,manual=false){
 if(!fitsPaper(s,manual)||s.mode==='inbin'||s.gone)return false;
 const target=paperLine.put(s);if(!target)return false;
 s.directSorted=manual;
 const fromCart=s.mode==='cart'||s.mode==='belt'||s.mode==='utility';
 s.mode='inbin';if(!fromCart)phys.removeBody(s.body);
 deliveries.push({s,start:now,from:s.mesh.position.clone(),to:target,material:'paper'});return true;
}

// The black sack occupies one genuine world body, but retains exact original
// piece kinds. Each compatible machine admission reconstructs one real item;
// it is not a sale and cannot generate revenue merely by moving a sack.
function setSackContents(s:Scrap,counts:VacuumCounts){
 s.sack=[...counts] as VacuumCounts;
 const mode=sackMode(s.sack);
 if(mode!==null&&s.sackTab)s.sackTab.material=mat(VACUUM_COLORS[mode]);
}
function sackMachineGrip(){
 const grip=gripAimed();if(!grip||![lever,paperLever,depotLever,fiberLever,plasticLever].includes(grip))return false;
 useGrip(grip);return true;
}
function emptyVacuumSack(s:Scrap,target:Station){
 const counts=s.sack;if(!counts||s.gone||s.mode!=='hand')return false;
 const mode=sackMode(counts);
 const compatible=(target==='press'||target==='depot')?mode===0:
  (target==='paper'||target==='fiber')?mode===1||mode===2:target==='plastic'&&mode===3;
 if(!compatible){msg('Schwarzer Sack · Zur passenden '+(mode===0?'Metallpresse':mode===3?'Kunststofflinie':'Karton-/Papiermaschine')+' bringen. Zum Ablegen auf freien Boden zielen.');return false;}
 const line=target==='fiber'?fiberLine:target==='plastic'?plasticLine:null;
 const space=()=>target==='press'?(cycle?0:capacity()-volume):target==='depot'?(depotPress.running?0:depotPress.capacity-depotPress.volume):
  target==='paper'?(paperLine.running?0:paperLine.capacity-paperLine.load.length):line?.running?0:(line?line.capacity-line.queue.length:0);
 const room=space();if(room<=0){msg('Maschine belegt · Der Rest bleibt im Sack.');return false;}
 const moved=unloadSack(counts,Math.min(room,30),kind=>{
  const spec=types[kind],need=target==='press'||target==='depot'?spec.vol:1;
  // Direct machine inputs are not dropped on the floor. Keep the physical
  // body limit, but don't block a free machine because the loose floor is full.
  if(need>space()||liveStock()>=STREAM_LIMIT)return false;
  const p=s.mesh.position,part=spawn(kind,p.x,p.z,p.y);
  const accepted=target==='press'?deposit(part,true):target==='paper'?depositPaper(part,true):target==='depot'?restoreDepotMetal(part,true):!!line&&restoreResidue(line,part);
  if(!accepted){part.gone=true;phys.removeBody(part.body);scene.remove(part.mesh);retiredSlots.push(items.indexOf(part));return false;}
  if(part.body.world)phys.removeBody(part.body);
  return true;
 });
 if(!moved){msg('Kein Platz für passende Teile · Der Rest bleibt im Sack.');return false;}
 const left=vacuumCount(counts);
 if(!left){
  for(const hand of [0,1] as const){lastCarried[hand]=undefined;beginHandAction(hand,'put');}
  held=held.filter(v=>v!==s);s.gone=true;phys.removeBody(s.body);scene.remove(s.mesh);retiredSlots.push(items.indexOf(s));
 }
 msg(moved+' Teile eingelegt · '+(left?'Rest im Sack: '+left:'Sack leer.'));
 persist();return true;
}
function vacuumHint(){
 return 'Staubsauger '+vacuumMaterial(vacuum.mode)+' · '+tankCount(vacuum)+'/'+vacuumCapacity(save.vacuum)+' · '+(vacuumActive?'Saugt':'Aus')+' · '+(touch?'Aktion':'E')+' an/aus · '+(touch?'Material-Taste':'R/Rechtsklick')+' wechseln · Fundstücke/Rattenbeute per Hand';
}
function changeVacuumMaterial(){
 if(!running||paused()||!vacuumEquipped()||activeRig()||roadDriving()||utility.driving||cart.pushing||buildingBelt||pets.carrying)return;
 cycleVacuum(vacuum);vacuumPulseAt=now;msg(vacuumMaterial(vacuum.mode)+' · Tank '+tankCount(vacuum)+'/'+vacuumCapacity(save.vacuum));persist();hud();
}
function makeFullSack(){
 const bag=fullSack(vacuum,save.vacuum);if(!bag)return false;
 if(liveStock()>=STREAM_LIMIT||remainingFloor()<=0){if(now>=statusUntil)msg('Bestandsgrenze · Tank bleibt voll.');return false;}
 obstacles.sync();looseContacts.refresh(items);
 let point:T.Vector3|undefined;
 const dir=forward();dir.y=0;if(dir.lengthSq()<.01)dir.set(-Math.sin(yaw),0,-Math.cos(yaw));else dir.normalize();
 for(const distance of [1.16,1.62,2.12,2.55]){
  for(const angle of [0,-.65,.65,-1.3,1.3,Math.PI]){
   const p=pos.clone().addScaledVector(dir.clone().applyAxisAngle(V(0,1,0),angle),distance);
   const ground=bulkPile.height(p.x,p.z);
   if(!yardInside(p.x,p.z,!!save.yard,.40,!!save.depot,!!save.industry))continue;
   if(!obstacles.allowsAtHeight(p.x,p.z,.40,ground,ground+.72,0)||!looseContacts.allows(p.x,p.z,.40,ground,ground+.72,0))continue;
   // A player standing on the heap can place the bag at a nearby exposed
   // surface, but doesn't teleport it through a wall or high machine.
   if(Math.abs(ground-pos.y)>1.10||!magnetLineClear(p.x,ground+.34,p.z))continue;
   point=p.setY(ground+.34);break;
  }
  if(point)break;
 }
 if(!point){if(now>=statusUntil)msg('Tank voll · Geh auf einen freien Platz, um den Sack abzulegen.');return false;}
 const s=spawn(VACUUM_SACK_KIND,point.x,point.z,point.y);setSackContents(s,bag);s.since=now+.15;s.body.velocity.setZero();s.body.angularVelocity.setZero();
 removeFullSack(vacuum,bag);msg('Schwarzer Sack · '+vacuumMaterial(vacuum.mode)+' '+vacuumCount(bag)+' Teile · Mit freien Händen aufnehmen.');persist();return true;
}
function updateVacuum(){
 if(!vacuumEquipped()||!running||paused()||held.length||mag.length||activeRig()||roadDriving()||utility.driving||cart.pushing||buildingBelt||pets.carrying)return;
 if(now<vacuumPulseAt)return;vacuumPulseAt=now+.075;
 const cap=vacuumCapacity(save.vacuum);if(!cap)return;
 if(tankCount(vacuum)>=cap){makeFullSack();return;}
 if(!vacuumActive)return;
 const aim=forward(),range=5.8;
 // Two bounded pickups per pulse: no hundreds-of-bodies simulation burst.
 // Board state, rarity and recovered rat rewards are never consumed.
 const kindFilter=(kind:number)=>vacuumKindMode(kind)===vacuum.mode;
 for(let pulse=0;pulse<2&&tankCount(vacuum)<cap;pulse++){
  let target:Scrap|null=null,best=Infinity;
  for(const s of items){
   if(s.gone||s.mode!=='loose'||s.rare||s.ratRecovered||!kindFilter(s.kind)||s.mass>1.8||s.volume>2)continue;
   const off=V(s.body.position.x,s.body.position.y,s.body.position.z).sub(camera.position),d=off.length(),dot=off.normalize().dot(aim);
   if(d>range||dot<.76)continue;
   const rank=d+(1-dot)*11;if(rank<best&&magnetCandidateClear(s)){best=rank;target=s;}
  }
  if(target){
   if(!addVacuum(vacuum,save.vacuum,target.kind))break;
   target.gone=true;phys.removeBody(target.body);scene.remove(target.mesh);retiredSlots.push(items.indexOf(target));continue;
  }
  const pile=bulkPile.pick(camera.position,aim,range,.76,false,1.8,2,kindFilter);
  if(!pile||!magnetLineClear(pile.x,pile.y,pile.z)||!bulkPile.take(pile))break;
  addVacuum(vacuum,save.vacuum,pile.kind);
 }
 if(tankCount(vacuum)>=cap)makeFullSack();
}
function drop(toss=true,piece?:Scrap){
 if(reveal.active)return;
 if(buildingBelt){if(!paused())removeBand();return;}
 if(clawActive){if(!paused())toggleClaw();return;}
 if(crane.working){if(!paused())switchCraneMagnet();return;}
 if(tabletHeld){if(!paused())putTablet();return;}
 if(toolInventory.selectedTool==='trap'){if(!paused()){clearEquipment();persist();hud();}return;}
 if(paused())return;
 if(vacuumEquipped()&&!held.length){changeVacuumMaterial();return;}
 if(roadCargoAction())return;
 if(utility.driving){driveUnload();return;}
 if(cart.pushing){unloadCart();return;}
 const all=piece?[piece]:held.length?held.slice():mag.slice(); if(!all.length){active=false;return;}
 const target=stationTarget();
 const bag=all.find(s=>s.sack);if(bag&&target){emptyVacuumSack(bag,target);return;}
 if(target==='fiber'||target==='plastic'){unloadResidue(target==='fiber'?fiberLine:plasticLine,piece);return;}
 const remain:Scrap[]=piece?held.filter(item=>item!==piece):[];
 for(const [i,s] of all.entries()){
  if(target==='depot'){
   if(restoreDepotMetal(s,true))phys.removeBody(s.body);
   else {remain.push(s);msg(depotPress.running?'Lagerpresse läuft.':'Lagerpresse voll.');}
   continue;
  }
  if(target==='vehicle'){if(!loadUtility(s)){remain.push(s);msg('Der Transporter ist voll.');}continue;}
  if(target==='belt'){if(!loadSorter(s)){remain.push(s);msg('Band voll oder Teil zu groß für die Presse.');}continue;}
  if(target==='cart'){if(!receiveInCart(s)){remain.push(s);msg('Der Wagen ist voll.');}continue;}
  if(target==='paper'){
   if(depositPaper(s,true))continue;
   msg(fitsPaper(s,true)?'Die Box ist voll. Starte erst das Kartonband.':'Das Teil passt nicht in die Box.');remain.push(s);continue;
  }
  if(target==='press'&&deposit(s,true))continue;
  if(target==='press'){msg(cycle?'Die Presse ist gerade belegt.':'Zu wenig Platz. Presse zuerst die Ladung oder erweitere den Trichter.');remain.push(s);continue;}
  const hit=toss?null:aimHand();
  s.body.previousPosition.set(pos.x,pos.y+1,pos.z);
  if(s.mode==='hand'){
   // Re-enable the physical prop after taking it out of the hand.
   s.body.type=P.Body.DYNAMIC;s.body.collisionFilterMask=-1;s.body.updateMassProperties();
  }
  s.mode='loose';s.since=now+.07;s.body.wakeUp();
  const dir=forward();const spread=all.length>1?(i-(all.length-1)/2)*.40:0;
  if(!toss){
   // Intersect the aimed surface, including elevated pile pieces.
   const distance=hit?.distance??T.MathUtils.clamp(camera.position.y/Math.max(.05,-dir.y),.65,2.35);
   const x=pos.x+dir.x*distance+Math.cos(yaw)*spread,z=pos.z+dir.z*distance-Math.sin(yaw)*spread;
   const valid=yardInside(x,z,!!save.yard,.18,!!save.depot,!!save.industry)&&depotClear(x,z);
   const px=valid?x:pos.x,pz=valid?z:pos.z;
   s.body.position.set(px,hit?.scrap?Math.max(0,camera.position.y+dir.y*distance)+types[s.kind].size[1]*.5:0,pz);
   s.body.quaternion.setFromEuler(0,yaw,0);s.body.aabbNeedsUpdate=true;
   s.body.velocity.setZero();s.body.angularVelocity.setZero();clearSurfaces(s);continue;
  }
  s.body.velocity.set(dir.x*5.1+Math.cos(yaw)*spread,Math.max(.35,dir.y*3.8+1.0),dir.z*5.1-Math.sin(yaw)*spread);
  s.body.angularVelocity.set(.9,.6,1.8);
 }
 held=remain.filter(s=>s.mode==='hand');mag=remain.filter(s=>s.mode==='magnet');active=mag.length>0;
}
type Station='press'|'paper'|'depot'|'fiber'|'plastic'|'cart'|'vehicle'|'belt';
// One decision per drop, even when a parked vehicle overlaps a machine.
function stationTarget(){
 const direction=forward(),delta=V();
 let best=.71,result:Station|null=null;
 function offer(name:Station,at:T.Vector3,range:number){
  if(Math.hypot(pos.x-at.x,pos.z-at.z)>=range)return;
  const score=delta.copy(at).sub(camera.position).normalize().dot(direction);
  if(score>best){best=score;result=name;}
 }
 offer('press',pressPos,3.35);offer('paper',paperTarget,3.15);
 if(save.depotPress)offer('depot',depotMachine,3.15);
 if(save.industry){offer('fiber',fiberLine.point,2.85);offer('plastic',plasticLine.point,2.85);}
 if(save.belt)offer('belt',BELT_IN,3.25);
 if(save.cart)offer('cart',cart.handle,2.55);
 if(save.utility)offer('vehicle',utility.point(),2.85);
 return result as Station|null;
}
type Bay={items:Scrap[],material?:Material,busy?:boolean,remove:(item:Scrap)=>void};
function loadBay(station:Station|null,cell:BeltCell|null|undefined=aimedBuffer()):Bay|null{
 const buffer=cell&&beltBuffers.get(cell);
 if(cell&&buffer?.queue.length)return {items:buffer.queue,remove:s=>{
  buffer.queue.splice(buffer.queue.indexOf(s),1);
  if(!buffer.queue.length)beltBuffers.delete(cell);
  else buffer.queue.forEach((v,i)=>placeBuffered(cell,v,i));
 }};
 if(cell)return null;
 const simple=(items:Scrap[],busy=false,material?:Material):Bay=>({
  items,busy,material,remove:s=>items.splice(items.indexOf(s),1)
 });
 switch(station){
  case 'press':return simple(load,!!cycle,'metal');
  case 'paper':return simple(paperLine.load,paperLine.running,'paper');
  case 'depot':return simple(depotPress.queue,depotPress.running,'metal');
  case 'fiber':return simple(fiberLine.queue,fiberLine.running,'paper');
  case 'plastic':return simple(plasticLine.queue,plasticLine.running,'plastic');
  case 'cart':return simple(cart.cargo);
  case 'vehicle':return {items:utility.cargo.filter(s=>!isBulky(s.kind)),remove:s=>{
   utility.cargo.splice(utility.cargo.indexOf(s),1);utility.sync();
  }};
 }
 const close=(s:Scrap)=>camera.position.distanceToSquared(s.mesh.position)<3.4**2&&aimed(s.mesh.position,3.25);
 if(save.belt){
  const items=sorter.queue.map(e=>e.item).filter(close);
  if(items.length)return {items,remove:s=>sorter.queue.splice(sorter.queue.findIndex(e=>e.item===s),1)};
 }
 return null;
}
// Share the same nearest visible surface and fallback order between HUD and click.
function handFocus(enabled=true,onlyLoad=false){
 const buffer=enabled?aimedBuffer():null;
 const station=enabled&&!buffer?stationTarget():null;
 const bay=enabled?loadBay(station,buffer??null):null;
 const hit=enabled&&!onlyLoad?aimHand():null;
 if(!bay?.items.length)return {buffer,station,bay,hit,item:null,direct:false};
 // Prefer actual visible geometry. With no mesh hit, prioritise the sorting error.
 handRaycaster.set(camera.position,forward());handRaycaster.far=4.6;
 let direct:Scrap|null=null,distance=Infinity;
 for(const item of bay.items){
  item.mesh.updateWorldMatrix(false,true);handHits.length=0;
  handRaycaster.intersectObject(item.mesh,true,handHits);
  if(handHits.length&&handHits[0].distance<distance){direct=item;distance=handHits[0].distance;}
 }
 const wrong=bay.material&&bay.items.findLast(s=>s.material!==bay.material);
 if(hit&&hit.distance<distance)return {buffer,station,bay,hit,item:null,direct:false};
 return {buffer,station,bay,hit:null,distance,direct:!!direct,item:direct||wrong||bay.items.at(-1)!};
}
function retrieveLoad(side?:Hand,focus?:ReturnType<typeof handFocus>){
 if(pets.carrying||!running||paused()||buildingBelt||tabletHeld||tool||clawActive||crane.working||utility.driving||cart.pushing)return;
 const {station,bay,item:s}=focus??handFocus(true,true);
 if(!bay||!s){msg('Auf eine beladene Station zielen.');return;}
 if(bay.busy){msg('Die Maschine läuft. Jetzt lässt sich nichts entnehmen.');return;}
 const heavy=s.mass>2||s.volume>2;
 if(!heavy&&!canLift({kind:s.kind,scrap:s,pile:null,distance:0})){msg('Mach erst eine Hand frei.');return;}
 bay.remove(s);
 for(let i=deliveries.length-1;i>=0;i--)if(deliveries[i].s===s)deliveries.splice(i,1);
 if(station==='press'){volume-=s.volume;arrangePress();autoWait=load.length?pressStartDelay():0;}
 if(station==='cart'){fullCartTour=false;cart.sync();}
 if(station==='depot')positionDepotLoad();
 if(station==='fiber'||station==='plastic')(station==='fiber'?fiberLine:plasticLine).repack();
 if(station==='paper'){
  bay.items.forEach((item,i)=>{
   const target=paperLine.slot(i), delivery=deliveries.find(d=>d.s===item);
   (delivery?delivery.to:item.mesh.position).copy(target);
  });
 }
 s.mesh.scale.y=1;s.body.position.copy(s.mesh.position as any);phys.addBody(s.body);
 if(heavy){
  s.mode='loose';s.since=now+.5;s.body.position.set(pos.x,.6,pos.z);
  s.body.type=P.Body.DYNAMIC;s.body.collisionFilterMask=-1;s.body.updateMassProperties();
  s.body.velocity.setZero();s.body.angularVelocity.setZero();s.body.wakeUp();msg('Schweres Teil vor der Station abgestellt.');
 }else{takeInHand(s,false,side);msg('Teil entnommen.');}
 persist();
}
const PRESS_BATCH_WAIT=3, pressFillTarget=()=>Math.ceil(capacity()*.75);
let autoWait=0;
function pressStartDelay(){
 return load.some(s=>s.material!=='metal')?3:volume>=(save.pressBatch?pressFillTarget():capacity())?0:PRESS_BATCH_WAIT;
}
function activatePress(){
 const reason=cycle?'Die Presse läuft.':deliveries.some(d=>d.material==='metal')?'Die Ladung kommt noch an.':!load.length?'Erst Metall einlegen.':'';
 if(reason){
  if(pressFault<=now)emit('tick_0',pressPos,.66,.55);
  pressFault=now+.38;msg(reason);return;
 }
 beginPress(true);
}
function posePress(f:number){
 const bottom=1.99-1.024*T.MathUtils.smoothstep(f,.10,.54);
 jaw=bottom+1.024*T.MathUtils.smoothstep(f,.67,1);
 for(const s of load){
  const bounds=scrapBounds.get(s.kind)!,height=bounds.max.y-bounds.min.y;
  s.mesh.scale.y=Math.min(1,Math.max(.02,(bottom-.115-pressBed)/height));
  s.mesh.position.y=pressBed-bounds.min.y*s.mesh.scale.y;
 }
 showPressBale(f);
}
function beginPress(manual=false){
 if(!load.length||cycle||deliveries.some(d=>d.material==='metal'))return;
 clearPressBale();cycle=[1.72,1.15,.79][save.speed];elapsed=0;autoWait=0;
 const pressLeverPulled=manual||!save.auto;
 if(pressLeverPulled){pullLever(lever);statusUntil=now;pressFault=0;}
 if(pressLeverPulled)emit('lever',lever.position.clone().add(press.position),.96);
 const base=save.auto?'press_auto':'press_manual',fast=base+'_'+save.speed;
 // Use pitch-preserving edits for short cycles. The base clip is the download fallback.
 if(save.speed&&sound.buffers.has(fast))emit(fast,pressPos,1.08);
 else emit(base,pressPos,1.25,(save.auto?2.24:1.74)/cycle);
 if(save.auto)persist();
}
const collectorAimed=()=>!!save.collector&&(aimed(collectorPanel,2.66)||preciseControl(collectorArt.point(),2.66));
function toggleCollector(){
 save.collectorOn=save.collectorOn?0:1;if(!save.collectorOn)sound.robotFleet([]);persist();
 msg(save.collectorOn?'Sammler aktiv · '+save.collector+' / '+COLLECTOR_PRICES.length:'Sammler aus · Ladung bleibt erhalten.');
}
function robotGoals(bot:SmallCollector<Scrap>,pile:boolean):Goal<Scrap>[]{
 const reserved=new Set<object>();
 for(const other of robots)if(other!==bot&&other.claim)reserved.add(other.claim);
 const result:Goal<Scrap>[]=[];
 const compatible=(mass:number,volume:number)=>volume>capacity()||bot.full?false:bot.load?volume===1&&mass<=1.8:mass<=(bot.upgrades.heavy?4:1.8)&&volume<=(bot.upgrades.heavy?3:2);
 const collect=(s:Scrap)=>{
  s.mode='collector';s.auto=true;s.forkRouted=false;s.builtRouted=false;
  phys.removeBody(s.body);
  emit(s.material==='paper'?'cardboard':'tick_1',bot.point,.37,.91);
  return s;
 };
 if(pile){
  if(liveStock()>=MAX_LIVE_STOCK)return result;
  for(const target of bulkPile.collectable(reserved,56)){
   const {x,z,kind}=target;
   if(!compatible(types[kind].mass,types[kind].vol))continue;
   const valid=()=>target.live&&!target.above.size;
   result.push({x,z,key:target,valid,take:()=>{
    if(liveStock()>=MAX_LIVE_STOCK||!valid()||!bulkPile.take(target))return null;
    const s=spawn(kind,x,z,target.y);scatterPose(s,target.angle,.55);return collect(s);
   }});
  }
 }else for(const s of items){
  if(s.gone||s.mode!=='loose'||!compatible(s.mass,s.volume)||reserved.has(s)||
   (s.material!=='metal'&&s.material!=='paper'))continue;
  const {x,z,y}=s.body.position;
  if(x>HALL.maxX-.4||x<HALL.minX||Math.abs(z)>HALL.maxZ||y>bulkPile.height(x,z)+.54||s.body.velocity.lengthSquared()>.23||builtBelts.at(x,z))continue;
  const valid=()=>!s.gone&&s.mode==='loose'&&Math.hypot(s.body.position.x-x,s.body.position.z-z)<.32&&s.body.velocity.lengthSquared()<.45;
  result.push({x,z,key:s,valid,take:()=>valid()?collect(s):null});
 }
 return result;
}
// Loose physics props are not in the static obstacle registry. Index their
// real visible/body AABBs once per fleet tick, not once per pathfinding cell.
type RobotScrapBlock={item:Scrap,minX:number,maxX:number,minZ:number,maxZ:number};
function robotScrapGrid(){
 const grid=new Map<string,RobotScrapBlock[]>(),cell=1.5,pad=.74;
 for(const item of items){
  if(item.gone||item.mode!=='loose'||item.body.position.x>HALL.maxX||item.body.position.x<HALL.minX)continue;
  if(item.body.aabbNeedsUpdate)item.body.updateAABB();
  const {lowerBound:lo,upperBound:hi}=item.body.aabb;
  if(hi.y-lo.y<.07||Math.max(hi.x-lo.x,hi.z-lo.z)<.16)continue;
  const b={item,minX:lo.x,maxX:hi.x,minZ:lo.z,maxZ:hi.z};
  for(let x=Math.floor((lo.x-pad)/cell);x<=Math.floor((hi.x+pad)/cell);x++)for(let z=Math.floor((lo.z-pad)/cell);z<=Math.floor((hi.z+pad)/cell);z++){
   const key=x+','+z,entries=grid.get(key);
   if(entries)entries.push(b);else grid.set(key,[b]);
  }
 }
 const gap=(b:RobotScrapBlock,x:number,z:number)=>Math.max(b.minX-x,x-b.maxX,b.minZ-z,z-b.maxZ);
 return (x:number,z:number,old:T.Vector3)=>{
  for(const b of grid.get(Math.floor(x/cell)+','+Math.floor(z/cell))??[]){
   if(b.item.gone||b.item.mode!=='loose')continue;
   const g=gap(b,x,z);
   if(g<pad&&g<=gap(b,old.x,old.z)+1e-8)return false;
  }
  return true;
 };
}
const DOCK_RADIUS=2.65;
const dockDistance=(bot:SmallCollector<Scrap>)=>Math.hypot(bot.point.x-BELT_IN.x,bot.point.z-BELT_IN.z);
const dockExits=[
 {x:7.95,z:-8.2},{x:7.8,z:-6.2},{x:6.5,z:-5.6},{x:4.7,z:-5.2},
 {x:2.6,z:-5.0},{x:7.6,z:-11.7},{x:8.6,z:-10.4}
];
let dockOwner:SmallCollector<Scrap>|null=null,dockLeaving=false,ownerStuck=0,lastDockOwner=-1;
function sorterReadyFor(bot:SmallCollector<Scrap>){
 if(!bot.load)return false;
 return bot.cargo.some(s=>sorter.canLoad(s));
}
function runFleet(dt:number){
 let changed=false;
 const enabled=!!save.collectorOn,scrapClear=enabled?robotScrapGrid():()=>true,active=robots.filter(bot=>bot.id<save.collector);
 if(!enabled||!dockOwner||!active.includes(dockOwner)){dockOwner=null;dockLeaving=false;ownerStuck=0;}
 if(dockOwner){
  if(!dockOwner.load)dockLeaving=true;
  if(dockLeaving&&dockDistance(dockOwner)>=DOCK_RADIUS+.10){lastDockOwner=dockOwner.id;dockOwner=null;dockLeaving=false;ownerStuck=0;}
  // A blocked route outside the intake must not reserve the entire fleet
  // forever; hand the reservation to another ready loaded robot.
  else if(!dockLeaving&&ownerStuck>4&&dockDistance(dockOwner)>DOCK_RADIUS+.10){
   const alternate=active.filter(bot=>bot!==dockOwner&&sorterReadyFor(bot)).sort((a,b)=>dockDistance(a)-dockDistance(b))[0];
   if(alternate){lastDockOwner=dockOwner.id;dockOwner=alternate;ownerStuck=0;}
  }
 }
 if(enabled&&!dockOwner){
  dockOwner=active.filter(bot=>bot.load).sort((a,b)=>
   Number(!sorterReadyFor(a))-Number(!sorterReadyFor(b))||(lastDockOwner<0?dockDistance(a)-dockDistance(b):((a.id-lastDockOwner+active.length-1)%active.length)-((b.id-lastDockOwner+active.length-1)%active.length))||a.id-b.id)[0]??null;
  dockLeaving=false;ownerStuck=0;
 }
 const ordered=[...(dockOwner?[dockOwner]:[]),...active.filter(bot=>bot!==dockOwner)];
 for(const bot of ordered){
  const before=bot.cargo.length,isOwner=bot===dockOwner;
  const free=(x:number,z:number)=>{
   if((x-pos.x)**2+(z-pos.z)**2<1.02**2||!obstacles.allows(x,z,.55,bot.point,bot.cart)||!scrapClear(x,z,bot.point))return false;
   for(const other of active)if(other!==bot){
    const gap=(x-other.point.x)**2+(z-other.point.z)**2;
    if(gap<1.42**2&&gap<=(bot.point.x-other.point.x)**2+(bot.point.z-other.point.z)**2)return false;
   }
   // A single vehicle owns intake access. Everyone else may escape an old
   // save position within that zone but never enter it again while reserved.
   const next=Math.hypot(x-BELT_IN.x,z-BELT_IN.z);
   if(dockOwner&&!isOwner&&next<DOCK_RADIUS&&next<=dockDistance(bot))return false;
   return !builtBelts.count||!builtBelts.at(x,z)||builtBelts.at(x,z)===builtBelts.at(bot.point.x,bot.point.z);
  };
  let traffic:RobotTraffic={mode:'normal'};
  if(isOwner){
   if(dockLeaving)traffic={mode:'retreat',targets:dockExits};
   else traffic={mode:'approach',ready:sorterReadyFor(bot)};
  }else if(dockOwner&&dockDistance(bot)<DOCK_RADIUS+.10){
   traffic={mode:'retreat',targets:dockExits};
  }else if(bot.load){
   // Loaded robots wait at the pickup side rather than converge at the belt.
   // If a stalled owner is directly behind one, the waiter yields sideways.
   const owner=dockOwner,nearOwner=owner&&bot.point.distanceTo(owner.point)<2.3;
   if(ownerStuck>.55&&nearOwner&&owner){
    const targets=[];
    for(let i=0;i<8;i++){
     const angle=i*Math.PI/4,x=bot.point.x+2.0*Math.cos(angle),z=bot.point.z+2.0*Math.sin(angle);
     if(Math.hypot(x-owner.point.x,z-owner.point.z)>bot.point.distanceTo(owner.point)+.45&&Math.hypot(x-BELT_IN.x,z-BELT_IN.z)>DOCK_RADIUS+.2)targets.push({x,z});
    }
    traffic={mode:'retreat',targets};
   }else traffic={mode:'wait'};
  }
  bot.update(dt,enabled,(x,z)=>bulkPile.height(x,z),free,pile=>robotGoals(bot,pile),s=>isOwner&&sorter.canLoad(s)&&handOffCollector(s),traffic);
  if(isOwner){
   if(bot.motionSpeed>.03||(!dockLeaving&&!sorterReadyFor(bot)))ownerStuck=0;
   else ownerStuck+=dt;
  }
  if(before!==bot.cargo.length)changed=true;
 }
 if(changed)persist();
}
// Audio observes completed fleet updates. Route planning, clearance, load
// ownership and the five robot save slots remain independent of audio.
function runFleetWithAudio(dt:number){
 const before=robots.map(bot=>({x:bot.point.x,z:bot.point.z,count:bot.cargo.length}));
 runFleet(dt);
 if(!save.collectorOn){sound.robotFleet([]);return;}
 const listener=audioListener();
 const movement:{id:number,speed:number,gain:number,pan:number}[]=[];
 const actions:{key:string,gain:number,pan:number,rate:number}[]=[];
 for(const [i,bot] of robots.entries()){
  const previous=before[i],travel=Math.hypot(bot.point.x-previous.x,bot.point.z-previous.z);
  // Accepted horizontal travel after collision/route resolution. A teleport
  // or reposition during restoration must not create a drive sound.
  const accepted=(bot as typeof bot&{motionSpeed?:number}).motionSpeed;
  const speed=typeof accepted==='number'?accepted:travel<dt*7?travel/Math.max(.001,dt):0;
  const at=bot.point,dist=at.distanceTo(listener.position);
  const fade=1-T.MathUtils.smoothstep(dist,7,16),p=spatialSound(at,fade,listener);
  movement.push({id:bot.id,speed,gain:p.gain,pan:p.pan});
  if(previous.count!==bot.cargo.length&&p.gain>.012){
   actions.push({key:bot.cargo.length>previous.count?'robot_pickup':'robot_drop',gain:.61*p.gain,pan:p.pan,rate:.94+bot.id*.035});
  }
 }
 sound.robotFleet(movement);
 // Occasionally two nearby bots handle stock simultaneously. Prioritize
 // those near the listener and limit these extra servos to two per frame.
 actions.sort((a,b)=>b.gain-a.gain).slice(0,2).forEach(a=>sound.play(a.key,a.gain,a.pan,a.rate));
}
const fleetStatus=()=>robots.length===1?collector.state:
 robots.length+' Roboter · '+(save.collectorOn?'Aktiv':'Aus')+' · '+robots.filter(b=>b.load).length+' beladen';
function handOffCollector(s:Scrap){
 if(!sorter.load(s))return false;
 s.mode='belt';
 emit(contactSound(s,'bin_light'),BELT_IN,.53,1.09);
 return true;
}
// Track the actual supply path, not whether the receiving machine starts itself.
function recordMaterial(count:number,revenue:number,automated=false){
 if(automated){save.autoPieces+=count;save.autoRevenue+=revenue;}
 else{save.manualPieces+=count;save.manualRevenue+=revenue;}
}
function recordLineOutput(parts:readonly Scrap[]){
 for(const s of parts){
  works.recover(s.material);const sale=s.value;
  recordMaterial(1,sale,!!s.auto);
  if(s.auto&&s.builtRouted){
   if(s.material==='metal')save.builtMetal++;
   if(s.material==='paper')save.builtPaper++;
   save.builtRevenue+=sale;
  }
  if(s.auto&&s.forkRouted){
   if(s.material==='metal')save.forkMetal=1;
   if(s.material==='paper')save.forkPaper=1;
  }
 }
}
function chargeMisSort(incorrect:number){
 if(!incorrect)return;
 save.cash=Math.max(0,save.cash-incorrect*2);
 redUntil=now+.34;const el=q('missortFlash');el.hidden=false;el.style.opacity='.9';
}
const productionReceipt=new ProductionReceipt();
let sortingMilestone=0,sortingMilestoneUntil=0,comboUntil=0,comboBonus=0,heapMilestone=false;
function recordHallCombo(valid:readonly Scrap[],wrong:number){
 const manual=valid.filter(s=>s.directSorted&&!s.auto).length;
 const bonus=sortingCombo(save,manual,wrong);
 if(bonus){save.cash+=bonus;comboBonus=bonus;comboUntil=now+2.4;emit('tick_1',pressPos,.43,1.4);}
 else if(wrong){comboUntil=0;comboBonus=0;}
}

function recordHallProgress(count:number){
 const previous=save.sortShifts;
 const stage=advanceSortingShift(save,count,bulkPile.total+inHall()+chutePending+count,!!save.auto);
 if(save.sortShifts!==previous){save.sortCombo=0;save.sortComboPaidShift=0;}
 if(stage){heapMilestone=false;sortingMilestone=stage;sortingMilestoneUntil=now+2.4;emit('tick_1',pressPos,.35,stage===100?1.55:1.18);}
}

function finishPress(){
 const beforeCash=save.cash;
 const valid=load.filter(s=>s.material==='metal'),wrong=load.length-valid.length;
 const earned=valid.reduce((n,s)=>n+s.value,0);
 for(const s of load){
  s.gone=true;scene.remove(s.mesh);
 }
 save.sold+=valid.length;save.earnedMetal+=valid.length;save.cash+=earned;recordLineOutput(valid);
 const bonus=valid.length?recordJob(save,valid.length,0):0;
 chargeMisSort(wrong);recordHallCombo(valid,wrong);recordHallProgress(valid.length);
 pressResult=now+.85;
 if(wrong){pressFault=pressResult;clearPressBale();}
 else{pressBaleUntil=now+.72;emit('tick_2',pressPos,.78,1.48);productionReceipt.record('Metall',save.cash-beforeCash,valid.length,now);}
 if(valid.length)msg(bonus?'Auftrag erfüllt: +'+money(bonus)+' Bonus':'Gepresst: +'+money(earned));
 load=[];volume=0;cycle=0;
 if(bulkPile.total===0&&inHall()<10&&liveStock()<=MAX_LIVE_STOCK-BASE_BATCH.length&&remainingFloor()>=BASE_BATCH.length){
  deliverFromRoof(BASE_BATCH);
 }
 persist();checkAchievements();
}
const offerings=[
 {title:()=>save.magnet?'Magnetstärke '+Math.min(3,save.magnet+1):'Magnetwerkzeug', key:'magnet',cost:[15,23,38],text:['1 leichtes Teil · 3,5 m','Bis zu 4 Teile · 4,35 m · Doppelpuls','Bis zu 7 Teile · 5,2 m · Dreifachpuls und schwere Geräte']},
 {title:()=>save.vacuum?'Staubsauger-Gun · Tank '+vacuumCapacity(Math.min(4,save.vacuum+1)):'Staubsauger-Gun',key:'vacuum',cost:[95,145,230,360],text:['250 Teile pro schwarzem Sack · Magnet III erforderlich','500 Teile pro Sack','750 Teile pro Sack','1.000 Teile pro Sack']},
 {title:()=> 'Größerer Trichter', key:'size',cost:[12,27],text:['8 Volumen und Platz für große Geräte','15 Volumen für größere Ladungen']},
 {title:()=> 'Schnellere Presse', key:'speed',cost:[10,21],text:['Pressen dauert 1,15 statt 1,72 Sekunden','Pressen dauert nur noch 0,79 Sekunden']},
 {title:()=> 'Rollwagen', key:'cart',cost:[18],text:['10 Volumen transportieren und an den Stationen passend abladen']},
 {title:()=> 'Bauplan: Lebendfalle', key:'trap',cost:[11],text:['Schaltet das Rezept frei. Stelle die Falle aus 3 Metallschrott an der Werkbank her; danach steht sie im Inventar zur Verfügung. Geretteter Schrott bringt $5 Bonus.']},
 {title:()=> 'Automatik der Metallpresse', key:'auto',cost:[35],text:['Die Presse startet selbst, sobald du Schrott einwirfst']},
 {title:()=> 'Karton-Automatik', key:'cartonAuto',cost:[58],text:['Startet das Kartonband nur bei voller Box. Am blauen Schalter neben der Box ein- oder ausschalten.']},
 {title:()=> 'Anlieferhof erweitern', key:'yard',cost:[stage(save,works,'yard').price],text:['A · Handbetrieb ×1. Metall, Papier und Mischgut. Je 2 Teile pro Start. Hinter dem grünen Tor links.']},
 {title:()=> 'Betriebs-Tablet kaufen', key:'tablet',cost:[32],text:['Nach dem Anlieferhof verfügbar. Inventar-Werkzeug für die Übersicht deiner Maschinen, keine Upgrades.']},
 {title:()=> 'Elektrotransporter', key:'utility',cost:[68],text:['Fahrbarer Elektrotransporter mit 19 Volumen. Benötigt den Anlieferhof.']},
 {title:()=> 'Pickup freischalten', key:'pickup',cost:[48],text:['12 Volumen. Mit Lagerpresse bringt jede Pickup-Kurztour $24 Bonus. Wechsel mit leerem Fahrzeug am türkisen Platz im Anlieferhof. Kein Sperrgut.']},
 {title:()=> 'Großes Ladebett', key:'utilityBed',cost:[79],text:['Breitere 3D-Ladefläche, 30 statt 19 Volumen. Benötigt Elektrotransporter und Umschlaglager.']},
 {title:()=> 'Umschlaglager erschließen', key:'depot',get cost(){return [stage(save,works,'depot').price]},text:['B · Chargenautomatik ×1,5. Bis zu 3 Teile pro Takt. Du bestellst die Lieferung. Hinter dem zweiten Tor rechts.']},
 {title:()=> 'Lagerpresse bauen', key:'depotPress',cost:[55],text:['Eigener Metall-Entladeplatz im Umschlaglager. 19 Volumen, automatische Verarbeitung. Karton bleibt im Fahrzeug.']},
 {title:()=> 'Lagerpresse XL', key:'depotPressXL',cost:[68],text:['Verstärkter Rahmen, 30 statt 19 Volumen. Läuft 1,65 statt 2,4 Sekunden. Nimmt eine volle Metallladung des großen Ladebetts an.']},
 {title:()=> 'Dachtrichter ausbauen', key:'chuteUpgrade',cost:[42],text:['Breiterer Dachtrichter: sichtbar mehr fallende Teile zugleich und 5 statt 7 Sekunden bis zur nächsten Lieferung. Die Lieferung bleibt bei 500.']},
 {title:()=> 'Trichter-Automatik', key:'chuteAuto',cost:[64],text:['Am grünen Schalter neben dem Anlieferpult einschalten. Unter 250 Teilen in der Halle kommt eine volle Lieferung mit 500 Teilen. Manuelle Bestellungen bleiben möglich.']},
 {title:()=> 'Industriehof erschließen', key:'industry',get cost(){return [stage(save,works,'industry').price]},text:['C · Vollautomatik ×2. Eine Linie übernimmt Nachschub und Verkauf. Bis zu 4 Teile pro Takt. Hinter dem Magnetkran geradeaus.']},
 {title:()=> 'Kfz-Presse bauen', key:'carPress',cost:[95],text:['Nach der Kranprobe im Industriehof. Wrack anfordern, mit dem Magnetkran einlegen und die Presse selbst starten.']},
 {title:()=> 'Krallenkräne für Sperrgut', key:'bulkLicense',cost:[110],text:['Ladekran im Industriehof, Entladekran am Umschlaglager. Benötigt Industriehof und das große Transporter-Ladebett.']},
 {title:()=> 'Hofhelfer anstellen', key:'helper',cost:[76],text:['Trägt leichte Teile vom Anlieferhof zum Sortierband. Aufgabe am gelben Helferpult wählen. Voller Erlös. Sperrgut bleibt Handarbeit.']},
 {title:()=> 'Hofhelfer: Doppelgriff', key:'helperRack',cost:[55],text:['Trägt zwei kleine Teile pro Weg statt einem. Ein größeres Teil trägt er weiter allein. Für Sperrgut brauchst du Kran und Fahrzeug.']},
 {title:()=> 'Kleinteile-Sammler',key:'collector',cost:COLLECTOR_PRICES,
  text:COLLECTOR_PRICES.map((_,i)=>'Roboter '+(i+1)+' sucht selbstständig leichtes Metall und Karton in der Halle. Voller Erlös. Alle Roboter haben einen gemeinsamen Schalter.') },
 {title:()=> 'Roboter: Doppelablage',key:'collectorRack',cost:[62],text:['Zwei kleine, erreichbare Teile auf einem Fahrzeug statt einem. Große Teile bleiben einzeln.']},
 {title:()=> 'Roboter: Schwerlastfahrwerk',key:'collectorHeavy',cost:[84],text:['Bis 4 kg und 3 Volumen pro Teil (z. B. Metallplatte); mit schwerer Ladung deutlich langsamer. Sperrgut bleibt Handarbeit.']},
 {title:()=> 'Roboter: Fahrmotor',key:'collectorDrive',cost:[58],text:['22 % höheres Fahrtempo, mit Kollisionsbremse und gemeinsamer Warteschlange.']},
 {title:()=> 'Roboter: Greifarm',key:'collectorReach',cost:[46],text:['Greifradius 1,55 m statt 1,28 m, auch am Rand eines Haufens.']},
 {title:()=> 'Hofhelfer: Arbeitsausrüstung',key:'helperBoots',cost:[52],text:['20 % schneller zu Fuß, weiterhin mit Kollisionsprüfung.']},
 {title:()=> 'Hofhelfer: Schnellgriff',key:'helperHandling',cost:[38],text:['Doppelt so schnelle Aufnahme und Übergabe von Material.']},
 {title:()=> 'Hofhelfer: Nachschubplanung',key:'helperDispatch',cost:[45],text:['Bei aktivem Nachschub: bestellt schon unter vier statt zwei verfügbaren Kleinteilen; behält bis zu zehn Teile am Hof.']},
 {title:()=> 'Förderband-Werkbank' , key:'bandbau',cost:[65],text:['Vier Bandstücke inklusive. Zwei Metallteile ergeben ein weiteres Stück. Du erhältst den vollen Erlös.']},
 {title:()=> 'Minispiel: Schnelles Band', key:'miniUpgrade',cost:[50],text:['Nach einer gewonnenen Sortierrunde. Schnelleres Band, Ziel: 12 richtige Teile in Folge. Bei Sieg $10 extra. Insgesamt bis zu $36 pro Runde.']},
 {title:()=> 'Hallenbeleuchtung',key:'hallLights',cost:[18,42],text:['Zusätzliche Hallenlampen für abends','Hellerer Arbeitsbereich bei Nacht']},
 {title:()=> 'Hofbeleuchtung A',key:'yardLights',cost:[38,72],text:['Arbeitslicht im Anlieferhof bei Nacht','Stärkere Ausleuchtung von Hof A']},
 {title:()=> 'Lagerbeleuchtung B',key:'depotLights',cost:[55,98],text:['Arbeitslicht im Umschlaglager bei Nacht','Stärkere Ausleuchtung von Lager B']},
 {title:()=> 'Industriebeleuchtung C',key:'industryLights',cost:[85,135],text:['Arbeitslicht im Industriehof bei Nacht','Stärkere Ausleuchtung von Industrie C']},
 {title:()=> 'Sortierband', key:'belt',cost:[48],text:['Eine Annahme für Metall und Karton, getrennte Ausgänge. Benötigt Automatikpresse und eine erste Sortierschicht: mindestens 8 Metallteile und 6 Kartons verarbeiten.']}
] as const;
type UpgradeKey=(typeof offerings)[number]['key'];
let localStation:Terminal|undefined;
const screenRay=new T.Raycaster();
function aimTerminal(){
 if(tabletHeld||pets.carrying||buildingBelt||utility.driving||cart.pushing||clawActive||crane.working)return;
 let best:Terminal|undefined;
 screenRay.set(camera.position,forward());screenRay.far=3.1;
 for(const t of terminals){
  if(!t.parent.visible||camera.position.distanceToSquared(t.center)>15)continue;
  t.gauge?.face.updateWorldMatrix(true,false);
  const hit=screenRay.intersectObject(t.face,false)[0]??
   (t.gauge?.root.visible?screenRay.intersectObject(t.gauge.face,false)[0]:undefined);
  if(hit){best=t;screenRay.far=hit.distance;}
 }
 if(best&&handMode()){
  const target=handFocus();
  if((target.hit?.distance??Infinity)<screenRay.far||target.direct&&(target.distance??Infinity)<screenRay.far)return;
 }
 return best;
}
const highlight=selection(scene,fullHall);
function updateSelection(){
 const enabled=running&&!paused()&&handMode()&&held.length<2&&!pets.carrying&&!petAimed()&&
  (held.length||!gripAimed())&&!aimTerminal();
 if(!enabled){highlight();return;}
 const {hit,item,bay,direct}=handFocus();
 const target=hit?.scrap??(direct&&!bay?.busy?item:undefined);
 highlight(hit?.pile?bulkPile.visiblePiece(hit.pile):target?.mesh,!!(target?.ratRecovered||target?.mode==='rat'));
}
function purchaseTip(key:UpgradeKey){
 const tips:Record<UpgradeKey,string>={
  hallLights:'Die Hallenbeleuchtung ist bei Dunkelheit ausgebaut.',yardLights:'Hof A erhält mehr Arbeitslicht bei Nacht.',depotLights:'Lager B erhält mehr Arbeitslicht bei Nacht.',industryLights:'Industriehof C erhält mehr Arbeitslicht bei Nacht.',
  vacuum:'Staubsauger-Gun im Inventar wählen. E saugt; R/Rechtsklick wechselt die Materialart. Fundstücke und Rattenbeute bleiben Handarbeit.',
  magnet:'Mit leeren Händen den Magneten wählen. Mit '+(touch?'Aktion':'E')+' einschalten.',
  size:'Die Metallpresse fasst jetzt '+capacity()+' Volumen. Wirf Metall in den Trichter.',
  speed:'Der nächste Pressgang dauert '+(save.speed===2?'0,79':'1,15')+' Sekunden.',
  cart:'Nimm den Griff am Rollwagen. Lade bis zu 10 Volumen und fahre zur Station.',
  trap:'Bauplan erworben. Öffne Crafting (C), wähle Lebendfalle und bring drei Metallteile zur Werkbank.',
  auto:'Wirf Metall ein. Die Presse startet selbst. Unter „Anlagensteuerung“ kannst du die Teile erst sammeln.',
  cartonAuto:'Schalte die Karton-Automatik unter „Anlagensteuerung“ ein. Sie startet bei drei Kartons.',
  yard:'Bestelle Material am gelben Pult. Starte die Maschine am grünen Pult.',
  tablet:'Wähle das Tablet im Inventar für Füllstände und Betriebszustände. Upgrades bleiben am Bildschirm.',
  utility:'Steige im Anlieferhof in den Transporter. Er fasst 19 Volumen.',
  pickup:'Fahre mit leerem Fahrzeug zum türkisen Platz im Anlieferhof. Wechsle dort zum Pickup.',
  utilityBed:'Der Transporter fasst jetzt 30 Volumen. Fahre mit Metall zur Lagerpresse.',
  depot:'Bestelle Material am gelben Pult. Die Maschine verarbeitet bis zu drei Teile pro Takt.',
  depotPress:'Fahre mit Metall zum Entladeplatz im Lager. Die Presse startet nach dem Abladen.',
  depotPressXL:'Lade bis zu 30 Volumen Metall an der Lagerpresse ab. Ein Durchgang dauert 1,65 Sekunden.',
  chuteUpgrade:'Bestelle am Anlieferpult 500 Teile. Nach fünf Sekunden kannst du wieder bestellen.',
  chuteAuto:'Schalte die Trichter-Automatik unter „Anlagensteuerung“ ein. Unter 250 Teilen kommt Nachschub.',
  industry:'Starte eine Linie am grünen Pult. Sie bestellt und verkauft selbst.',
  carPress:'Fordere ein Wrack an. Lege es mit dem Magnetkran ein. Starte die Kfz-Presse.',
  bulkLicense:'Lade Sperrgut im Industriehof mit der Kralle auf den Transporter. Entlade es am Lagerkran.',
  helper:'Wähle am gelben Helferpult eine Aufgabe. Der Helfer bringt die Teile zum Band.',
  helperRack:'Der Helfer trägt jetzt zwei kleine Teile pro Weg. Die Aufgabe bleibt gleich.',
  collector:save.collectorOn?'Der neue Roboter sammelt mit den anderen. Halte beide Ausgänge am Sortierband frei.':'Schalte die Sammler unter „Anlagensteuerung“ ein. Sie liefern zum Sortierband.',
  collectorRack:'Die Roboter nutzen bei kleinen Teilen jetzt zwei Ablageplätze.',
  collectorHeavy:'Schwere Metallteile werden einzeln und langsam transportiert.',
  collectorDrive:'Die Roboter fahren schneller, halten weiterhin vor Hindernissen.',
  collectorReach:'Der Greifarm erreicht jetzt weiter entfernte Teile.',
  helperBoots:'Der Hofhelfer legt die Strecke schneller zurück.',
  helperHandling:'Der Hofhelfer greift und übergibt schneller.',
  helperDispatch:'Der Helfer bestellt Nachschub früher, solange Lagerplatz frei ist.',
  bandbau:'Vier Bandstücke für die Metallstrecke sind dabei. Öffne den Bandbau und wähle „Bauplan“.',
  miniUpgrade:'Das Sortierspiel im Industriehof startet jetzt schnell. Sortiere 12 Teile in Folge für $10 extra.',
  belt:'Gib Metall und Karton auf dasselbe Band. Starte die Kartonbox von Hand oder mit der Karton-Automatik.'
 };
 return tips[key];
}
const sortTargets={metal:8,paper:6};
function upgradeRequirements(key:UpgradeKey):string[]{
 if(key==='yard'||key==='depot'||key==='industry'){
  const p=stage(save,works,key);
  const missing=key==='depot'&&!save.utility?['Elektrotransporter kaufen']:key==='industry'&&!save.depotPressXL?['Lagerpresse XL bauen']:[];
  if(!p.ready)missing.push(key==='yard'?p.goals.filter(g=>g.done<g.target).map(g=>g.name+' '+g.done+'/'+g.target).join(' · '):
    'Ausbauziele '+p.completed+'/'+p.required+' · Öffne „Werk“');
  return missing;
 }
 switch(key){
  case 'vacuum':return save.magnet===3?[]:['Magnetstärke III kaufen'];
  case 'belt':return [
   ...(!save.auto?['Automatikpresse kaufen']:[]),
   ...(save.earnedMetal<sortTargets.metal?['Metall '+save.earnedMetal+'/'+sortTargets.metal]:[]),
   ...(save.earnedPaper<sortTargets.paper?['Karton '+save.earnedPaper+'/'+sortTargets.paper]:[])
  ];
  case 'yardLights':case 'utility':case 'tablet':return save.yard?[]:['Anlieferhof öffnen'];
  case 'depotLights':case 'pickup':case 'depotPress':return save.depot?[]:['Umschlaglager öffnen'];
  case 'depotPressXL':return save.depotPress?[]:['Lagerpresse bauen'];
  case 'industryLights':return save.industry?[]:['Industriehof öffnen'];
  case 'carPress':return !save.industry?['Industriehof öffnen']:save.craneDone?[]:['Kranprobe: Drei Stahlteile ins grüne Feld legen'];
  case 'bulkLicense':return [...(!save.industry?['Industriehof öffnen']:[]),...(!save.utilityBed?['Großes Ladebett montieren']:[])];
  case 'chuteAuto':return [...(!save.chuteUpgrade?['Dachtrichter ausbauen']:[]),...(!save.belt?['Sortierband kaufen']:[])];
  case 'cartonAuto':return [...(!save.belt?['Sortierband kaufen']:[]),...(save.earnedPaper<12?['Karton '+save.earnedPaper+'/12 verarbeiten']:[])];
  case 'helper':return [...(!save.yard?['Anlieferhof öffnen']:[]),...(!save.belt?['Sortierband kaufen']:[]),...(save.earnedMetal<8||save.earnedPaper<6?['Erste Sortierschicht: 8 Metall und 6 Karton verarbeiten']:[])];
  case 'collectorRack':case 'collectorHeavy':case 'collectorDrive':case 'collectorReach':return save.collector?[]:['Ersten Roboter kaufen'];
  case 'helperBoots':case 'helperHandling':case 'helperDispatch':return save.helper?[]:['Hofhelfer einstellen'];
  case 'helperRack':return [...(!save.helper?['Hofhelfer einstellen']:[]),...(save.helperDelivered<4?['Helfer-Übergaben '+save.helperDelivered+'/4']:[])];
  case 'collector':case 'bandbau':return [...(!save.yard?['Anlieferhof öffnen']:[]),...(!save.belt?['Sortierband kaufen']:[])];
  case 'miniUpgrade':return [...(!save.industry?['Industriehof öffnen']:[]),...(!save.miniWins?['Eine Sortierrunde gewinnen']:[])];
  case 'utilityBed':
   if(save.pickupMode)return ['Am Anlieferhof zum Transporter wechseln'];
   if(!save.utility||!save.depot)return [...(!save.utility?['Elektrotransporter kaufen']:[]),...(!save.depot?['Umschlaglager öffnen']:[])];
   return utility.fits(utility.model.position.x,utility.model.position.z,utility.model.rotation.y,vanSpace,true)?[]:['Transporter mit Platz um das Ladebett frei abstellen'];
  default:return [];
 }
}
function renderRoadmap(id:string){
 const need=(key:UpgradeKey)=>{
  const offer=offerings.find(o=>o.key===key)!;
  const price=(offer.cost as readonly number[])[save[key]];
  return price===undefined?'':offer.title()+' · '+money(price)+(save.cash<price?' (noch '+money(price-save.cash)+')':'');
 };
 const automation=!save.auto?need('auto') : !save.belt?
  (upgradeRequirements('belt').length?'Erst weiter sortieren: Metall '+Math.min(save.earnedMetal,sortTargets.metal)+'/'+sortTargets.metal+' · Karton '+Math.min(save.earnedPaper,sortTargets.paper)+'/'+sortTargets.paper:need('belt')) :
  !save.yard?'Der Kleinteile-Sammler braucht den Anlieferhof.':
  !save.collector?need('collector') : 'Sammler '+(save.collectorOn?'läuft.':'am Pult einschalten.')+' Große Teile bleiben Handarbeit.';
 const expansion=!save.yard?need('yard'):!save.utility?need('utility'):!save.depot?need('depot'):
  !save.depotPress?need('depotPress'):!save.depotPressXL?need('depotPressXL'):!save.industry?need('industry'):
  !save.craneDone?'Kranprobe: Drei Stahlteile ins grüne Feld legen.':
  !save.carPress?need('carPress'):'Industriehof und Kfz-Presse sind bereit.';
 const root=q(id);
 root.replaceChildren();
 for(const [title,value] of [['Automatisierung',automation],['Firmengelände',expansion]]) {
  const line=document.createElement('p'), label=document.createElement('strong'), detail=document.createElement('span');
  label.textContent=title;detail.textContent=value;line.append(label,detail);root.append(line);
 }
}
const canOperateShop=()=>running&&!reveal.active&&!crane.working&&!clawActive&&!utility.driving&&!cart.pushing&&!tabletHeld&&(upgradeAimed()||!!aimTerminal());
const shopMachines=[
 {name:'Roof',unlock:'chuteAuto',state:'chuteAutoOn',toggle:toggleRoofAuto,
  detail:()=>chutePending?'Laufende Lieferung fällt noch in die Halle.':'Liefert automatisch, wenn weniger als 250 Teile in der Halle liegen.'},
 {name:'Carton',unlock:'cartonAuto',state:'cartonAutoOn',toggle:toggleCartonAuto,
  detail:()=>paperLine.running?'Das Band beendet die laufende Ladung.':'Startet automatisch, sobald drei Kartons in der Box liegen.'},
 {name:'Collector',unlock:'collector',state:'collectorOn',toggle:toggleCollector,
  detail:()=>fleetStatus()+' · Sammelt in der Starthalle. Sperrgut bleibt Handarbeit.'}
] as const;
function renderShopMachines(){
 const list=q('yardLedger');list.replaceChildren();q('yardReport').hidden=!save.yard;
 for(const l of lines){
  if(!save[l.dock.sector.key])continue;
  const row=document.createElement('div'),label=document.createElement('strong'),detail=document.createElement('span');
  label.textContent=l.dock.label+' · '+l.name+' '+lineRate(l)+' · '+money(save[l.sales]);
  detail.textContent=l.material+' · '+l.limit+' Teile / '+String(l.seconds).replace('.',',')+' s · '+lineStatus(l);
  row.append(label,detail);
  if(l.tier){
   const button=document.createElement('button');
   button.textContent=lineEnabled(l)?'Stoppen':'Starten';
   button.onclick=()=>{
    if(shop.open&&canOperateShop()&&save[l.dock.sector.key]){switchLine(l);renderShopMachines();}
   };
   row.append(button);
  }
  list.append(row);
 }
 q('shopMachines').hidden=!save.auto&&!save.belt&&!save.bandbau&&!shopMachines.some(machine=>save[machine.unlock]);
 const build=q<HTMLButtonElement>('buildMetalPlan');
 const count=firstBeltPlan.filter(([x,z])=>!builtBelts.at(x*GRID,z*GRID)).length;
 build.hidden=!save.bandbau||!count;
 build.textContent='Metallstrecke bauen · '+count+(count===1?' Stück':' Stücke');
 const own=q<HTMLButtonElement>('machineBuiltSwitch');
 q('machineBuilt').hidden=own.disabled=!save.bandbau;
 own.textContent=save.builtBeltsPaused?'Fortsetzen':'Pausieren';
 own.setAttribute('aria-pressed',String(!!save.builtBeltsPaused));
 q('machineBuiltDetail').textContent=save.builtBeltsPaused?'Pausiert. Teile und Puffer bleiben auf der Strecke.':'Ein. Das feste Sortierband läuft unabhängig weiter.';
 q('machineSorter').hidden=!save.belt;
 q('machineSorterDetail').textContent=save.belt?sorter.volume+'/'+sorter.capacity+' Volumen · '+
  (sorterBlockDetails()||(sorter.volume?'Teile unterwegs':'Bereit für Metall und Karton')):'';
 const pressSwitch=q<HTMLButtonElement>('machinePressSwitch');
 q('machinePress').hidden=pressSwitch.disabled=!save.auto;
 pressSwitch.textContent=save.pressBatch?'Sammeln':'Sofort';
 pressSwitch.setAttribute('aria-pressed',String(!!save.pressBatch));
 q('machinePressDetail').textContent=save.pressBatch?'Startet bei ¾ Füllung oder 3 Sekunden nach dem letzten Einwurf. Der Hebel startet eine Teilcharge.':'Sammelt weitere Teile vor dem Start. Bei voller Ladung startet die Presse sofort; der Hebel funktioniert weiterhin.';
 for(const machine of shopMachines){
  const visible=!!save[machine.unlock],enabled=!!save[machine.state];
  const row=q('machine'+machine.name),btn=q<HTMLButtonElement>('machine'+machine.name+'Switch');
  row.hidden=!visible;btn.disabled=!visible;
  btn.textContent=enabled?'Ein':'Aus';btn.setAttribute('aria-pressed',String(enabled));
  q('machine'+machine.name+'Detail').textContent=visible?machine.detail():'';
 }
}
for(const machine of shopMachines){
 q('machine'+machine.name+'Switch').onclick=()=>{
  if(!shop.open||!canOperateShop()||!save[machine.unlock])return;
  machine.toggle();renderShopMachines();
  q('quickSetup').hidden=q('purchaseTip').hidden=true;
 };
}
q('machineBuiltSwitch').onclick=()=>{
 if(!shop.open||!canOperateShop()||!save.bandbau)return;
 toggleBuiltBelts();renderShopMachines();sound.play('tick_1',.45);
};
q('machinePressSwitch').onclick=()=>{
 if(!shop.open||!canOperateShop()||!save.auto)return;
 save.pressBatch=Number(!save.pressBatch);
 if(load.length&&!cycle)autoWait=pressStartDelay();
 persist();renderShopMachines();sound.play('tick_1',.45);
};
let shopFilter=0;
// Only add missing, unobstructed modules. Never replace or charge for an existing belt.
function installMetalPlan(){
 const missing:BeltCell[]=[];
 for(const cell of firstBeltPlan){
  const existing=builtBelts.at(cell[0]*GRID,cell[1]*GRID);
  if(existing&&beltDirection(existing)===cell[2])continue;
  if(existing||!validBuild(cell))return 'Ein Feld ist belegt. Prüfe den Metallplan im Bandbau.';
  missing.push(cell);
 }
 const cost=missing.reduce((n,cell)=>n+beltCost(cell),0);
 if(!cost)return 'Die Metallstrecke ist schon fertig.';
 if(cost>save.beltKits)return 'Es fehlen '+(cost-save.beltKits)+' Bandstücke. Gib Metall an der Werkbank ab.';
 if(builtBelts.count+missing.length>MAX_MODULES)return 'Die Strecke ist zu lang.';
 for(const cell of missing)builtBelts.add(cell);
 fitObstacles();save.beltKits-=cost;persist();
 return 'Metallstrecke fertig. Lege Metall auf das erste Bandstück neben dem Sortierband.';
}
q('buildMetalPlan').onclick=()=>{
 if(!shop.open||!canOperateShop()||!save.bandbau)return;
 q('planResult').textContent=installMetalPlan();
 q('quickSetup').hidden=true;
 q('purchaseTip').hidden=true;
 renderShopMachines();
};
function offerSetup(key:UpgradeKey){
 const button=q<HTMLButtonElement>('quickSetup');
 const machine=shopMachines.find(m=>m.unlock===key);
 button.hidden=true;
 if(machine&&!save[machine.state])button.textContent='Jetzt einschalten';
 else if(key==='bandbau')button.textContent='Metallstrecke bauen · 4 Bandstücke';
 else if(key==='helper')button.textContent='Metall sammeln und Nachschub bestellen';
 else return;
 button.hidden=false;
 button.onclick=()=>{
  if(button.hidden||!shop.open||!canOperateShop()||!save[key])return;
  button.hidden=true;
  const tip=q('purchaseTip');
  if(machine){
   if(!save[machine.state])machine.toggle();
   tip.textContent=offerings.find(o=>o.key===key)!.title()+' aktiv. '+machine.detail();
  }else if(key==='helper'){
   save.helperTask=1;save.helperSupply=1;persist();
   tip.textContent='Der Helfer holt Metall und bestellt bei Bedarf Nachschub. Ändere die Aufgabe am gelben Pult.';
  }else tip.textContent=installMetalPlan();
  renderShopMachines();sound.play('tick_1',.4);
 };
}
// Additional genuine, shared upgrades available at the equipment they
// support. Primary labels remain separate for gauges/gates/interaction
// geometry. Buying here is the same real upgrade, never a second entitlement.
const relatedUpgrades:Record<string,Partial<Record<UpgradeKey,string>>>={
 Metallpresse:{belt:'Sortierband',bandbau:'Förderband-Werkbank',collector:'Kleinteile-Sammler',hallLights:'Hallenbeleuchtung'},
 Kartonband:{belt:'Sortierband',bandbau:'Förderband-Werkbank',helper:'Hofhelfer',helperRack:'Doppelgriff',hallLights:'Hallenbeleuchtung'},
 Dachtrichter:{belt:'Sortierband',collector:'Sammler',bandbau:'Förderband-Werkbank',hallLights:'Hallenbeleuchtung'},
 Sortierband:{auto:'Automatikpresse',cartonAuto:'Karton-Automatik',collector:'Kleinteile-Sammler',bandbau:'Förderband-Werkbank'},
 Förderband:{belt:'Sortierband',auto:'Automatikpresse',cartonAuto:'Karton-Automatik',helper:'Hofhelfer',hallLights:'Hallenbeleuchtung'},
 Werkzeuge:{vacuum:'Staubsauger-Gun',trap:'Lebendfallen-Bauplan',cart:'Rollwagen',hallLights:'Hallenbeleuchtung'},
 Rollwagen:{magnet:'Magnetwerkzeug',utility:'Elektrotransporter',belt:'Sortierband',hallLights:'Hallenbeleuchtung'},
 Gully:{magnet:'Magnetwerkzeug',collector:'Kleinteile-Sammler',tablet:'Betriebs-Tablet',hallLights:'Hallenbeleuchtung'},
 Fuhrpark:{depotPress:'Lagerpresse',depotPressXL:'Lagerpresse XL',yardLights:'Hofbeleuchtung'},
 Lagerpresse:{utilityBed:'Großes Ladebett',pickup:'Pickup',bulkLicense:'Krallenkräne',depotLights:'Lagerbeleuchtung'},
 'Kfz-Presse':{utilityBed:'Großes Ladebett',bulkLicense:'Krallenkräne',industryLights:'Industriebeleuchtung',industry:'Industriehof'},
 Sortierspiel:{belt:'Sortierband',cartonAuto:'Karton-Automatik',tablet:'Betriebs-Tablet',industryLights:'Industriebeleuchtung'},
 Sperrgut:{utilityBed:'Großes Ladebett',utility:'Elektrotransporter',pickup:'Pickup',industryLights:'Industriebeleuchtung'},
 'Hof A · Anlieferhof':{utility:'Elektrotransporter',helper:'Hofhelfer',tablet:'Betriebs-Tablet',yardLights:'Hofbeleuchtung'},
 Umschlaglager:{depotPress:'Lagerpresse',depotPressXL:'Lagerpresse XL',utilityBed:'Großes Ladebett',depotLights:'Lagerbeleuchtung'},
 Industriehof:{carPress:'Kfz-Presse',bulkLicense:'Krallenkräne',miniUpgrade:'Sortierspiel-Tempo',industryLights:'Industriebeleuchtung'},
 Gießerei:{size:'Metallpresse · Volumen',speed:'Pressentempo',auto:'Presse-Automatik',belt:'Sortierband',yardLights:'Hofbeleuchtung'},
 Papiermühle:{cartonAuto:'Karton-Automatik',bandbau:'Förderband-Werkbank',belt:'Sortierband',helper:'Hofhelfer',yardLights:'Hofbeleuchtung'},
 Montage:{depotPress:'Lagerpresse',depotPressXL:'Lagerpresse XL',utilityBed:'Großes Ladebett',pickup:'Pickup',depotLights:'Lagerbeleuchtung'},
 Motorenwerk:{carPress:'Kfz-Presse',bulkLicense:'Krallenkräne',utilityBed:'Großes Ladebett',industryLights:'Industriebeleuchtung',industry:'Industriehof'},
 Windpark:{industryLights:'Industriebeleuchtung',industry:'Industriehof-Ausbau',carPress:'Metall- und Kunststoffversorgung',bulkLicense:'Sperrgut-Logistik',utilityBed:'Materialtransport'}
};
function stationOptions(t:Terminal){return {...relatedUpgrades[t.name],...t.labels};}
function showMachineUpgrade(key:UpgradeKey){
 if(!terminalView.active)return;
 const view=(offset:T.Vector3)=>({offset,clear:cameraClear});
 const grow=(o:T.Object3D,from:T.Vector3)=>(p:number)=>o.scale.copy(from).lerp(V(1,1,1),p);
 if(key==='depotPress'||key==='depotPressXL'){
  terminalView.upgrade(depotMachine.clone().setY(save.depotPressXL?1.92:1.35),key==='depotPressXL'?grow(depotPressTower,V(1,.025,1)):()=>{},view(V(4,1.8,-5.4)));
 }else if(key==='utility'||key==='pickup'||key==='utilityBed'){
  const animate=key==='utilityBed'&&!utility.cargo.length&&utility.expandedBed.visible;
  terminalView.upgrade(utility.model.position.clone().add(V(0,.85,0)),animate?grow(utility.expandedBed,V(.81,1,.67)):()=>{},view(V(3.8,2.35,4.0)));
 }else if(key==='chuteUpgrade'||key==='chuteAuto'){
  terminalView.upgrade(roofFeedArt.root.position.clone().add(V(0,.55,0)),key==='chuteUpgrade'?grow(chuteExtension,V(.35,.35,.35)):()=>{},view(V(-4,-2.1,5)));
 }else if(key==='belt'||key==='cartonAuto'){
  terminalView.upgrade(key==='belt'?V(.44,1.1,-8.68):cartonControl.clone().add(V(0,.15,0)),()=>{},view(V(-3,1.8,3.8)));
 }else if(key==='carPress'){
  terminalView.upgrade(V(CAR_BAY.x,1.4,CAR_BAY.z),()=>{},view(V(4,2.1,-5)));
 }else if(key==='collector'||key==='collectorRack'||key==='collectorHeavy'||key==='collectorDrive'||key==='collectorReach'){
  const bot=robots[key==='collector'?save.collector-1:0];if(!bot)return;
  const names:Partial<Record<UpgradeKey,string>>={collectorRack:'rack',collectorHeavy:'heavy',collectorDrive:'drive',collectorReach:'reach'},module=names[key]?bot.cart.getObjectByName('Sammler · Upgrade '+names[key]):undefined;
  if(module)module.visible=true;
  terminalView.upgrade(bot.point.clone().add(V(0,.40,0)),module&&!bot.cargo.length?grow(module,V(.55,.55,.55)):()=>{},view(V(1.8,1.35,1.85)));
 }else return;
 menuFrameDirty=true;
}
function renderShop(){
 q('shopMoney').textContent=money(save.cash);
 const nav=q('shopCategories');nav.replaceChildren();
 const context=localStation?stationOptions(localStation):null;
 const visible=(group:number,index:number)=>{const o=offerings[index];return (!context||!!context[o.key])&&(group===0||categories[group-1].keys.includes(o.key));};
 ['Alle',...categories.map(group=>group.name)].forEach((label,i)=>{
  const tab=document.createElement('button');tab.textContent=label;
  tab.setAttribute('aria-pressed',String(i===shopFilter));
  tab.onclick=()=>{
   shopFilter=i;
   Array.from(nav.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
   Array.from(q('upgrades').children).forEach((el,j)=>{
    (el as HTMLElement).hidden=!visible(i,j);
   });
   shop.scrollTop=0;
  };
  nav.append(tab);
 });
 drawStage(q('shopStage'),save,works);
 const area=q('upgrades');area.replaceChildren();renderRoadmap('shopRoadmap');renderShopMachines();
 for(const o of offerings){
  const tier=save[o.key], price=(o.cost as readonly number[])[tier];
  const missing=price==null?[]:upgradeRequirements(o.key);
  const b=document.createElement('button');b.className='upgrade';b.disabled=price==null||save.cash<price||missing.length>0;
  const group=categories.findIndex(cat=>cat.keys.includes(o.key));
  b.hidden=!visible(shopFilter,offerings.indexOf(o));
  b.setAttribute('data-group',String(group));
  b.setAttribute('data-state',price==null?'done':b.disabled?'locked':'ready');
  const name=document.createElement('strong');name.textContent=context?.[o.key]??o.title();
  const descr=document.createElement('span');descr.textContent=(o.text as readonly string[])[tier]??o.text[o.text.length-1];
  b.append(name,descr);
  if(price!=null){
   const reasons=[...missing,...(save.cash<price?['Noch '+money(price-save.cash)]:[])];
   if(reasons.length){const why=document.createElement('span');why.className='upgradeMissing';why.textContent='Fehlt: '+reasons.join(' · ');b.append(why);}
  }
  const art=document.createElement('span');art.className='shopArt';art.innerHTML=upgradeArt(o.key);
  const meta=document.createElement('small');meta.className='shopGroup';
  meta.textContent=categories[group].name+(o.cost.length>1?' · '+tier+'/'+o.cost.length:'');
  const score=document.createElement('span');score.className='shopPrice';score.textContent=price==null?'✓ Ausgebaut':money(price);
  descr.className='shopInfo';b.append(art,meta,score);
  b.onclick=()=>{
   if(b.hidden||!shop.open||save[o.key]!==tier||reveal.active||price==null||o.cost[tier]!==price||save.cash<price||upgradeRequirements(o.key).length)return;
   const pressBefore=[1.84+save.size*.55,pressVisualHeight(),1.56+save.size*.36];
   save.cash-=price;save[o.key]++;
   if(o.key==='bandbau')save.beltKits=Math.min(MAX_KITS,save.beltKits+firstBeltPlan.reduce((n,cell)=>n+beltCost(cell),0));
   syncFleet();fitObstacles();if(o.key==='industry')seedIndustry();
   if(o.key==='size'||o.key==='auto'||o.key==='speed'){showHopper();if(!cycle)arrangePress();}
   workbench.visible=!!(save.bandbau||save.trap);helperFeedMark.visible=!!save.helper&&!!save.bandbau;helper.root.visible=helperDesk.visible=!!save.helper;cartonSwitch.visible=!!save.cartonAuto;chuteExtension.visible=!!save.chuteUpgrade;roofAutoSwitch.visible=!!save.chuteAuto;rats.setTrap(!!save.trapCrafted);toolInventory.updateOwned(toolOwnership(save));cart.root.visible=!!save.cart;sorter.root.visible=!!save.belt;utility.model.visible=!!save.utility;utility.setBed(!!save.utilityBed);showTablet();persist();
   if(o.key==='yard'||o.key==='depot'||o.key==='industry'){playAreaReveal(o.key);return;}
   syncYard();renderShop();sound.play('tick_1',.45);
   const tip=q('purchaseTip');tip.hidden=false;
   tip.textContent=name.textContent+' · '+purchaseTip(o.key);
   offerSetup(o.key);
   if(terminalView.active&&(o.key==='size'||o.key==='speed'||o.key==='auto')){
    const ratio=V(pressBefore[0]/(1.84+save.size*.55),pressBefore[1]/pressVisualHeight(),pressBefore[2]/(1.56+save.size*.36));
    const animate=!cycle&&!load.length;
    terminalView.upgrade(press.position.clone().add(V(0,pressVisualHeight()*.45,0)),p=>{if(animate)press.scale.copy(ratio).lerp(V(1,1,1),p);},{offset:V(4,2.1,5),clear:cameraClear});menuFrameDirty=true;
   }else showMachineUpgrade(o.key);
   if(o.key==='magnet'&&save.magnet===1&&!tabletHeld&&!held.length&&!mag.length&&!pets.carrying){toolInventory.select(toolInventory.slots.indexOf('magnet')+1);tool=true;device.visible=true;q('tool').textContent='Magnet';persist();}
  };area.append(b);
 }
}
function openShop(){
 if(!running||paused()||crane.working||clawActive)return;
 if(!canOperateShop()){msg('Gehe zu einem Upgrade-Bildschirm. Das Tablet zeigt nur Maschinen an.');return;}
 localStation=aimTerminal();
 if(localStation?.recipe!==undefined){openWorks(localStation.recipe);return;}
 showUpgradeShop();
}
function showUpgradeShop(){
 shopFilter=0;
 shop.setAttribute('data-view',!localStation?'all':localStation.labels.yard||localStation.labels.depot||localStation.labels.industry?'gate':'local');
 q('planResult').textContent='';
 q('purchaseTip').hidden=q('quickSetup').hidden=true;
 q('shopTitle').textContent=localStation?localStation.name:'Upgrade-Bildschirm';
 q('shopHelp').textContent='Der feste Bildschirm für alle Betriebs-Upgrades.';
 clearInput();renderShop();shop.showModal();shop.scrollTop=0;focusTerminalPanel(shop,localStation);releasePointerLock();
}
q('close').onclick=()=>closeGameplayDialog(shop);
q('mute').onclick=()=>{const muted=sound.mute();soundtrack.setMuted(muted);q('mute').textContent=muted?'Ton aus':'Ton an';};
q('start').onclick=async()=>{
 if(!worldReady||starting)return;
 starting=true;
 const b=q<HTMLButtonElement>('start');b.disabled=true;
 if(!touch)lock(); // Keep this synchronous with the desktop click.
 sound.setVisible(!document.hidden);sound.resume();soundtrack.retry();
 if(!playStarted){
  q('startupTitle').textContent='Schicht wird vorbereitet';
  q('startupStatus').textContent='Spielgeräusche werden geladen …';
  q('startup').hidden=false;
  q('game').inert=true;
  const progress=q<HTMLProgressElement>('startupProgress');progress.max=sound.names.length;
  let timeout:ReturnType<typeof setTimeout>|undefined;
  try{
   const firstSounds=sound.start(count=>{if(starting)progress.value=count;});
   soundtrack.setVisible(!document.hidden);soundtrack.start(sound.context);
   // Enter once the sound effects needed in the starter hall are ready.
   // Delayed downloads continue without blocking movement or the scene.
   void sound.decoding?.then(()=>{if(sound.buffers.size<sound.names.length)msg('Einige Spielgeräusche sind nicht verfügbar.');});
   await Promise.race([firstSounds,new Promise<void>(resolve=>{timeout=setTimeout(resolve,700);})]);
  }catch{}finally{clearTimeout(timeout);}
 }
 clearInput();prev=performance.now();workClockAt=prev;running=true;playStarted=true;starting=false;
 b.disabled=false;b.textContent='Weiterspielen';q('overlay').hidden=true;q('workButton').hidden=q('planButton').hidden=q('pauseButton').hidden=false;
 q('game').inert=false;q('startup').hidden=true;syncGameplayCursor();
};
function lock(){if(document.pointerLockElement===q('view'))return;try{const r=q('view').requestPointerLock?.();(r as unknown as Promise<void>|undefined)?.catch?.(()=>{});}catch{}}
function look(dx:number,dy:number){
 const sensitivity=(touch?.0055:.00225)*prefs.sensitivity/100;
 if(inVehicle()&&vehicleCameras.mode!=='cab'){vehicleCameras.look(dx,dy,sensitivity);return;}
 if(walkingOrbit()){walkCameras.look(dx,dy,sensitivity);return;}
 if(crane.working||clawActive)return;
 if(utility.driving||roadDriving())driveLook=T.MathUtils.clamp(driveLook-dx*sensitivity,-.66,.66);else yaw-=dx*sensitivity;pitch=T.MathUtils.clamp(pitch-dy*sensitivity,-1.26,1.18);
}
const view=q('view');
view.oncontextmenu=e=>{if(running&&!paused())e.preventDefault();};
// Pointer Events fire pointerdown only on the first pressed mouse button;
// subsequent button transitions arrive as pointermove (even with no pointer
// displacement). A compatibility mousedown can also arrive, unless the
// primary pointerdown was cancelled. Share the buttons mask so the two event
// paths cannot unload twice, even under pointer lock.
function mouseChord(e:MouseEvent){
 if(!Number.isFinite(e.buttons))return;
 const before=mouseButtons;mouseButtons=e.buttons&3;
 if(mouseButtons!==3||(before!==1&&before!==2)||!running||paused()||walkingOrbit()||!handMode())return;
 const side:Hand=before===1?1:0;
 // The primary click already performed its normal action. The chord only
 // unloads an occupied hand, never grabs after a shared two-handed release.
 if(!carried(side))return;
 e.preventDefault();useHand(side);persist();
}
view.onmousedown=mouseChord;
view.onmouseup=e=>{mouseButtons=e.buttons&3;};
view.onpointerdown=e=>{
 if(!running||paused())return;
 sound.resume();soundtrack.retry();
 if(e.pointerType==='mouse'||(!touch&&!e.pointerType)){
  if(e.button!==0&&e.button!==2)return;
  mouseButtons=(Number.isFinite(e.buttons)?e.buttons:e.button===0?1:2)&3;
  e.preventDefault();
  if((inVehicle()&&vehicleCameras.mode==='orbit')||walkingOrbit()){
   if(e.button===0&&!document.pointerLockElement){dragLook=e.pointerId;lastX=e.clientX;lastY=e.clientY;try{view.setPointerCapture?.(e.pointerId);}catch{dragLook=null;}if(!touch)lock();}
   return;
  }
  const manual=handMode();
  if(manual){
   const side:Hand=e.button===0?0:1,other:Hand=side===0?1:0;
   // Some mouse reports already include BOTH buttons on the initial event.
   // In that case release each originally carried prop exactly once.
   if(mouseButtons===3&&held.length){
    const a=carried(side),b=carried(other);
    if(a)useHand(side);
    if(b&&b!==a&&carried(other)===b)useHand(other);
   }else useHand(side);
  }
  if(e.button===0){
   if(!manual)interact(true);
   if(!paused()&&!document.pointerLockElement){
    dragLook=e.pointerId;lastX=e.clientX;lastY=e.clientY;
    // Pointer capture is unavailable while the browser grants a mouse lock.
    try{view.setPointerCapture?.(e.pointerId);}catch{dragLook=null;}
   }
  }else if(!manual)drop(false);
  if(!paused()&&!touch&&!document.pointerLockElement)lock();
  persist();return;
 }
 dragLook=e.pointerId;lastX=e.clientX;lastY=e.clientY;view.setPointerCapture(e.pointerId);
};
view.onpointermove=e=>{
 if(e.pointerType==='mouse'||(!touch&&!e.pointerType))mouseChord(e);
 if(!running||paused()||document.pointerLockElement===view){freeLookX=null;return;}
 if(dragLook!==null&&dragLook===e.pointerId){
  look(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY;return;
 }
 // Browsers can refuse a pointer-lock request even in a close-button gesture.
 // In that case let desktop players look immediately using normal cursor
 // movement over the scene, with no click required. UI and touch are unaffected.
 if(!touch&&e.pointerType==='mouse'&&dragLook===null){
  if(freeLookX!==null){
   look(T.MathUtils.clamp(e.clientX-freeLookX,-80,80),T.MathUtils.clamp(e.clientY-freeLookY,-80,80));
  }
  freeLookX=e.clientX;freeLookY=e.clientY;
 }
};
view.addEventListener('wheel',e=>{if(!running||paused())return;if(inVehicle()&&vehicleCameras.mode==='orbit'){e.preventDefault();vehicleCameras.zoom(e.deltaY);}else if(walkingOrbit()){e.preventDefault();walkCameras.zoom(e.deltaY);}}, {passive:false});
view.onpointerleave=()=>{freeLookX=null;if(dragLook===null&&document.pointerLockElement!==view)mouseButtons=0;};
function endPointerLook(e:PointerEvent){if(dragLook===e.pointerId)dragLook=null;freeLookX=null;}
view.onpointerup=view.onpointercancel=e=>{endPointerLook(e);if(e.pointerType==='mouse'||(!touch&&!e.pointerType))mouseButtons=0;};
view.onlostpointercapture=endPointerLook;
addEventListener('mousemove',e=>{if(running&&document.pointerLockElement===view&&!paused())look(e.movementX,e.movementY);});
let performanceCamera:T.Camera=camera;
const performancePanel=PLAYTEST?new PerformancePanel(()=>({
 renderer,scene:mini.open?mini.scene:scene,camera:mini.open?mini.camera:performanceCamera,bodies:phys.bodies,
 position:pos,area:mini.open?'Sortier-Minispiel':customerSiteAt(pos.x,pos.z)?.name??parkRegionAt(pos.x,pos.z)??sectorAt(pos.x,pos.z)?.name??(pos.x>=221?'Landstraße':pos.x<=HALL.maxX?'Starthalle':'Verbindungsstraße')
}),touch):null;
addEventListener('keydown',e=>{
 if(performancePanel&&e.code==='F3'){e.preventDefault();if(!e.repeat){if(e.shiftKey){if(performancePanel.enabled)performancePanel.download();}else performancePanel.toggle();}return;}
 if(qa&&e.code==='F4'){e.preventDefault();if(!e.repeat)qa.toggle();return;}
 if(qa?.key(e))return;
 if(playStarted&&!e.repeat){sound.resume();soundtrack.retry();}
 if(mini.open){
  if(e.repeat)return;
  if(e.code==='Escape'){e.preventDefault();closeMini();return;}
  const m=/^(?:Digit|Numpad)([1-6])$/.exec(e.code);
  if(m){e.preventDefault();pickMini(Number(m[1])-1);}
  return;
 }
 if(!e.repeat&&e.code==='KeyC'&&craftDialog.open){e.preventDefault();closeGameplayDialog(craftDialog);return;}
 if(!e.repeat&&e.code==='KeyI'&&inventoryDialog.open){e.preventDefault();closeInventory();return;}
 if(!e.repeat&&e.code==='KeyQ'&&quickMenu.open){e.preventDefault();closeQuickMenu();return;}
 if(e.code==='KeyG'&&!e.repeat){if(workDialog.open)closeWorks();else openWorks();return;}
 if(e.code==='KeyM'&&!e.repeat){if(yardPlan.open)closePlan();else openPlan();return;}
 if(!running||paused())return;
 if(e.code==='Escape'&&buildingBelt){e.preventDefault();toggleBuild();return;}
 if(e.code==='KeyT'&&buildingBelt){e.preventDefault();if(!e.repeat)toggleBeltPlan();return;}
 if(e.code==='KeyR'&&buildingBelt){e.preventDefault();if(!e.repeat)changeBeltVariant();return;}
 if(e.code==='KeyV'){e.preventDefault();if(!e.repeat)cycleVehicleCamera();return;}
 if(e.code==='KeyB'){e.preventDefault();if(!e.repeat)toggleBuild();return;}
 if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();showPause();return;}
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE','KeyQ','KeyF','KeyU','KeyH','ShiftLeft','ShiftRight','Space'].includes(e.code))e.preventDefault();
 if(e.repeat)return;keys.add(e.code);
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')startSprint(e.code);
 if(e.code==='KeyE'){interact();persist();}
 if(e.code==='KeyR'&&!buildingBelt){e.preventDefault();if(activeRig())lowerMode();else if(vacuumEquipped())changeVacuumMaterial();else retrieveLoad();}
 if(e.code==='Space'){
  if(utility.driving||roadDriving()||cart.pushing||activeRig()||buildingBelt){drop(true);persist();}
  else jump();
 }
 if(e.code==='KeyI'){e.preventDefault();openInventory();return;}
 if(e.code==='KeyC'){e.preventDefault();openCraft();return;}
 const slot=/^(?:Digit|Numpad)([1-5])$/.exec(e.code);if(slot){e.preventDefault();selectToolSlot(Number(slot[1]));return;}
 if(e.code==='KeyQ'){if(e.shiftKey||keys.has('ShiftLeft')||keys.has('ShiftRight')||activeRig()||utility.driving||roadDriving()||cart.pushing||buildingBelt){drop(true);persist();}else openQuickMenu();}
 if(e.code==='KeyX'){e.preventDefault();drop(true);persist();}
 if(e.code==='KeyF')setTool();
 if(e.code==='KeyU'){if(tabletHeld)openTabletOverview();else openShop();}
 if(e.code==='KeyH')openAchievements();
});
addEventListener('keyup',e=>{qa?.release(e.code);keys.delete(e.code);sprint.release(e.code);});
document.addEventListener('click',()=>{if(playStarted){sound.resume();soundtrack.retry();}},true);
addEventListener('blur',()=>{if(qa?.open)qa.setFree(false);clearInput();sound.interrupt();});
function interruptDiagnostics(){performancePanel?.interrupt();qa?.interrupt();}
document.addEventListener('visibilitychange',()=>{prev=performance.now();workClockAt=prev;interruptDiagnostics();sound.setVisible(!document.hidden);soundtrack.setVisible(!document.hidden);if(document.hidden){clearInput();persist();}});
addEventListener('pagehide',()=>{interruptDiagnostics();sound.setVisible(false);soundtrack.setVisible(false);persist();});
addEventListener('pageshow',()=>{interruptDiagnostics();sound.setVisible(!document.hidden);soundtrack.setVisible(!document.hidden);});
let airborne=false,verticalSpeed=0;
function jump(){
 if(!running||paused()||airborne||reveal.active||utility.driving||roadDriving()||cart.pushing||activeRig()||buildingBelt)return;
 airborne=true;verticalSpeed=5.35;
 sound.play('step_2',.40,0,1.28);
}
q('jump').onclick=jump;
function sprintBlocked(){return cart.pushing||utility.driving||roadDriving()||tabletHeld||crane.working||!!clawActive;}
function startSprint(input:string){
 if(running&&!paused()&&!sprintBlocked())sprint.press(input,prefs.toggleSprint);
}
const sprintButton=q<HTMLButtonElement>('sprint');
sprintButton.onpointerdown=e=>{
 if(e.button!==0||prefs.toggleSprint)return;
 sprintButton.setPointerCapture(e.pointerId);startSprint('touch'+e.pointerId);
};
sprintButton.onpointerup=sprintButton.onpointercancel=sprintButton.onlostpointercapture=e=>sprint.release('touch'+e.pointerId);
sprintButton.onclick=()=>{if(prefs.toggleSprint)startSprint('toggle');};
q('buildMode').onclick=toggleBuild;q('beltVariant').onclick=changeBeltVariant;q('beltPlan').onclick=toggleBeltPlan;
q('leftHand').onclick=()=>{useHand(0);persist();};
q('rightHand').onclick=()=>{useHand(1);persist();};
q('action').onclick=()=>{interact();persist();};q('place').onclick=()=>{drop(false);persist();};q('retrieve').onclick=()=>activeRig()?lowerMode():retrieveLoad();q('drop').onclick=()=>{drop(true);persist();};q('tool').onclick=setTool;q('vacuumMaterial').onclick=changeVacuumMaterial;
const stick=q('stick');let stickId=-1;
function resetStick(){stickId=-1;joy.x=joy.y=0;(stick.firstElementChild as HTMLElement).style.transform='';}
function moveStick(e:PointerEvent){
 if(stickId<0||e.pointerId!==stickId||paused())return;
 const r=stick.getBoundingClientRect(), x=(e.clientX-r.left-r.width/2)/(r.width*.37), y=(e.clientY-r.top-r.height/2)/(r.height*.37), div=Math.max(1,Math.hypot(x,y));
 joy.x=x/div;joy.y=y/div;(stick.firstElementChild as HTMLElement).style.transform='translate('+joy.x*r.width*.32+'px,'+joy.y*r.height*.32+'px)';
}
stick.onpointerdown=e=>{if(!running||paused())return;stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e);};
stick.onpointermove=moveStick;
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===stickId){stickId=-1;joy.x=joy.y=0;(stick.firstElementChild as HTMLElement).style.transform='';}};
const magnetAttachAge=new WeakMap<Scrap,number>(),magnetStrain=new WeakMap<Scrap,number>();
function updateMag(dt:number){
 if(!tool||!active)return;
 const {capacity:max,range,mass,pulse}=magnetTiers[save.magnet];
 const previous=mag.length;
 for(let i=0;i<pulse&&mag.length<max;i++){
  const s=choose(range,.15,false,mass)??takePile(grabPile(false,range,.26,mass));
  if(s && s.mass<=mass){
   s.forkRouted=false;s.builtRouted=false;s.mode='magnet';s.since=now+.065;s.body.wakeUp();mag.push(s);magnetAttachAge.set(s,0);magnetStrain.set(s,0);claimRare(s);
  }else break;
 }
 if(mag.length>previous)sound.play('tick_'+(mag.length%4),.36,.32,1+.08*(save.magnet-1));
 mag.forEach((s,i)=>{
  const col=i%3-1,row=Math.floor(i/3);
  const spot=V(.22+col*.32,-.05-row*.20,-(s.mass>5?1.65:1.28)-row*.32).applyQuaternion(camera.quaternion).add(camera.position);
  const distance=spot.clone().sub(V(s.body.position.x,s.body.position.y,s.body.position.z));
  const age=(magnetAttachAge.get(s)??0)+dt;magnetAttachAge.set(s,age);
  // Allow a distant item to be pulled in initially. Once attached, an
  // item stuck behind a structure must not remain an invisible tether.
  const separation=distance.length(),strain=age>.75&&separation>2.25?(magnetStrain.get(s)??0)+dt:0;
  magnetStrain.set(s,strain);
  if(separation>5.8||strain>.42){
   s.mode='loose';s.since=now+.065;magnetReleasedAt.set(s,now+1.2);
   magnetAttachAge.delete(s);magnetStrain.delete(s);s.body.wakeUp();return;
  }
  const k=s.mass>5?36:50, d=s.mass>5?8.4:7.5, vel=s.body.velocity;
  const f=distance.multiplyScalar(k).sub(V(vel.x,vel.y,vel.z).multiplyScalar(d));f.y+=9.81;
  if(f.lengthSq()>4800)f.setLength(Math.sqrt(4800));
  s.body.wakeUp();
  s.body.applyForce(new P.Vec3(f.x*s.mass,f.y*s.mass,f.z*s.mass));
  const sv=s.body.angularVelocity;
  sv.scale(Math.max(0,1-dt*1.7),sv);
 });
 mag=mag.filter(s=>s.mode==='magnet');
}
function resize(){
 menuFrameDirty=true;
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),scale=prefs.lowRes?.75:1;
 camera.aspect=w/h;camera.updateProjectionMatrix();
 if(renderer instanceof SimpleRenderer)renderer.setSize(w,h,false,scale);
 else renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio,1.5)*scale);
 if(mini.open)mini.resize(camera.aspect);
}
addEventListener('resize',resize);resize();
function transportTarget(){
 const pos=utility.model.position;
 if(utility.cargo.some(s=>isBulky(s.kind)))return {name:'Sperrgut-Entladekran',x:bulkReceiver.park.x,z:bulkReceiver.park.z,ready:vanDock(bulkReceiver.park,1.45),action:'Abstellen'};
 const metal=utility.cargo.some(s=>s.material==='metal'), paper=utility.cargo.some(s=>s.material==='paper');
 const area=sectorAt(pos.x,pos.z);
 if(!metal&&!paper&&save.bulkLicense&&items.some(s=>!s.gone&&s.mode==='loose'&&isBulky(s.kind)&&Math.hypot(s.body.position.x-SOFA_SOURCE.x,s.body.position.z-SOFA_SOURCE.z)<5))return {name:'Sperrgut-Beladekran',x:bulkLoader.park.x,z:bulkLoader.park.z,ready:vanDock(bulkLoader.park,1.45),action:'Abstellen'};
 if(!metal&&!paper){
  const hub=freightHubs.filter(h=>save[h.b.sector]&&items.some(s=>!s.gone&&s.mode==='loose'&&ordinaryFreight(s)&&logisticsStockNear(h.b,s.body.position.x,s.body.position.z))).sort((a,b)=>a.park.distanceToSquared(pos)-b.park.distanceToSquared(pos))[0];
  if(hub)return {name:hub.b.name,x:hub.park.x,z:hub.park.z,ready:hubLoad()===hub,action:'Laden'};
 }
 if(area&&!metal&&!paper){
  const pad=docks.filter(p=>p.sector===area).sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];
  const stop=dockStop(pad);return {name:'Rampe '+pad.label,x:stop.x,z:stop.z,ready:pad.relocated?Math.hypot(pos.x-stop.x,pos.z-stop.z)<1.35:padAt(pos)===pad,action:'Laden'};
 }
 const hallPress={name:'Hallenpresse',x:0,z:-3.8,ready:vanDock(pressPos,3.15),action:'Abladen'};
 const lagerPress={name:'Lagerpresse',x:depotDock.x,z:depotDock.z,ready:vanDock(depotDock,1.9),action:'Abladen'};
 if(metal&&(save.job===DEPOT_JOB||save.job===PICKUP_JOB||save.job===BUSINESS_JOB)&&save.depotPress)return lagerPress;
 if(save.belt&&metal&&paper)return {name:'Sortierband',x:BELT_IN.x,z:BELT_IN.z+1.8,ready:vanDock(BELT_IN,3.55),action:'Abladen'};
 if(metal)return save.depotPress&&pos.x>17?lagerPress:hallPress;
 if(paper)return {name:'Kartonbox',x:paperTarget.x,z:paperTarget.z+1.99,ready:vanDock(paperTarget,3.2),action:'Abladen'};
 if(!metal&&!paper&&save.job===PICKUP_JOB&&!utility.isPickup){const pad=roadEnabled()?roadUtilityPad:fleetPad;return {name:'Fahrzeugwechsel',x:pad.x,z:pad.z,ready:vanDock(pad,1.85),action:'Abstellen'};}
 if(save.depot&&pos.x>DEPOT_GATE_X&&save.job!==FLEET_JOB&&save.job!==DEPOT_JOB&&save.job!==PICKUP_JOB&&save.job!==BUSINESS_JOB)return {name:'Laderampe im Umschlaglager',x:depotControl.x,z:depotControl.z,ready:vanDock(depotControl,3.9),action:'Laden'};
 return {name:'Anlieferhof',x:yardControl.x,z:yardControl.z,ready:vanDock(yardControl,3.9),action:'Laden'};
}
function freightFeedback(){
 const travel=()=>({text:'Zur Haltezone fahren',state:'approach',bay:null,label:'Zur Haltezone',disabled:true});
 if(utility.cargo.some(s=>isBulky(s.kind)))return {text:'Sperrgut mit dem Entladekran abladen',state:'waiting',bay:null,label:'Kran nötig',disabled:true};
 if(save.bulkLicense&&vanDock(bulkLoader.park,1.45)&&items.some(s=>!s.gone&&s.mode==='loose'&&isBulky(s.kind)&&Math.hypot(s.body.position.x-SOFA_SOURCE.x,s.body.position.z-SOFA_SOURCE.z)<5))return {text:'Abstellen und den Beladekran bedienen',state:'waiting',bay:null,label:'Kran nötig',disabled:true};
 const loadSite=vanLoadSite();
 const bay=loadSite==='hub'?hubLoad()?.bay??null:loadSite==='yard'?yardBay:!loadSite&&save.depotPress&&vanDock(depotDock,1.9)?pressBay:null;
 const stop=(action:string)=>({text:'Anhalten zum '+action,state:'stop',bay,label:'Anhalten',disabled:true});
 const ready=(action:string)=>({text:'Bereit zum '+action,state:'ready',bay,label:action,disabled:false});
 const blocked=(why:string)=>({text:why,state:'waiting',bay,label:'Warten',disabled:true});
 if(loadSite){
  if(!parkedForFreight())return stop('Laden');
  const free=utility.cap-utility.volume;
  if(free===0)return {...blocked('Fahrzeug voll · zur Annahme fahren'),label:'Voll'};
  if(!items.some(s=>s.volume<=free&&loadInReach(s)))return {...blocked('Keine passende Ladung in Reichweite'),label:'Nichts laden'};
  return ready('Laden');
 }
 if(bay===pressBay){
  if(!parkedForFreight())return stop('Abladen');
  if(depotPress.running)return blocked('Lagerpresse läuft');
  if(!utility.cargo.some(s=>s.material==='metal'))return {...blocked('Hier wird nur Metall angenommen'),label:'Kein Metall'};
  const free=depotPress.capacity-depotPress.volume;
  if(!utility.cargo.some(s=>s.material==='metal'&&s.volume<=free))return blocked('Lagerpresse hat zu wenig Platz');
  return ready('Abladen');
 }
 if((save.belt&&vanDock(BELT_IN,3.55))||vanDock(paperTarget,3.2)||vanDock(pressPos,3.15)){
  if(!parkedForFreight())return stop('Abladen');
  return {text:'Hallenstation · Ladung prüfen',state:'approach',bay,label:'Abladen',disabled:false};
 }
 return travel();
}
function updateDriveRoute(){
 const el=q('driveRoute'), indicator=q('freightState'), dropButton=q<HTMLButtonElement>('drop');
 el.hidden=indicator.hidden=!utility.driving;
 const status=utility.driving?freightFeedback():null;
 pressBay.group.visible=!!save.depotPress;
 for(const bay of [yardBay,pressBay,...freightHubs.map(h=>h.bay)]){
  const color=status?.bay===bay?(status.state==='ready'?0x6fe5aa:status.state==='stop'?0xff963e:0xe9c263):0xe9c263;
  for(const stripe of bay.stripes)stripe.material=mat(color);
 }
 dropButton.disabled=status?.disabled??false;
 if(!status)return;
 dropButton.textContent=status.label;indicator.textContent=status.text;indicator.setAttribute('data-state',status.state);
 const dir=vehicleCameras.mode==='cab'?null:vehicleView().getWorldDirection(V());
 const goal=transportTarget(), route=routeTo(utility.model.position,goal,dir?Math.atan2(-dir.x,-dir.z):utility.model.rotation.y);
 const arrow=q('routeArrow');
 arrow.hidden=goal.ready;arrow.style.transform='rotate('+route.angle+'rad)';
 q('routeText').textContent=goal.name+' · '+(goal.ready?(status.state==='ready'&&status.label===goal.action?goal.action:'Haltezone'):route.metres+' m'+(route.viaGate?' · durchs EXIT-Tor':''));
}
function hud(){
 updateToolUI();updateTrackedAchievement();q('quickMenuButton').hidden=!running;q('craftButton').hidden=!running||!touch;updateCameraButton();
 const free=!tabletHeld&&!buildingBelt&&!utility.driving&&!roadDriving()&&!cart.pushing&&!clawActive&&!crane.working;
 const {hit,buffer,bay,item,direct,distance:focusDistance,station:handStation}=handFocus(handMode()&&!paused());
 if(walkCameras.mode==='chase')walkFocusDistance=hit?.distance??(direct?focusDistance??2.35:2.35);
 guideToLine();guideYard();refreshMeters();updateDriveRoute();updateBeltRoute();updateBeltPlan(buildingBelt&&!paused());
 const residue=industrialLineAimed();
 const line=!hit&&!utility.driving&&!cart.pushing&&!held.length&&!mag.length&&lineAimed();
 const dock=!hit&&!utility.driving&&dockAimed();
 const district=sectorAt(pos.x,pos.z);
 // The independent 2D district map works in both WebGL and Canvas fallback.
 // Its own quantized movement key avoids unnecessary redraws.
 {
  const rig=activeRig(),dir=rig||utility.driving||roadDriving()?vehicleView().getWorldDirection(V()):null;
  const player=rig?rig.carrier.position:pos;
  siteMap(rig?sectorAt(player.x,player.z):district,player,dir?Math.atan2(-dir.x,-dir.z):yaw,destination?.dock,productionLayout);
 }
 q('district').hidden=!district;
 const nearby=district&&lines.find(l=>l.dock.sector===district&&Math.hypot(pos.x-l.dock.x,pos.z-l.dock.z)<8);
 const summary=q('yardHud'),meter=q('yardMeter');
 summary.hidden=!district;
 const progress=nearby&&cycles[nearby.id].batch.length?(now-cycles[nearby.id].start)/nearby.seconds:0;
 meter.hidden=!nearby||progress<=0;
 if(!meter.hidden)q('yardFill').style.width=Math.min(100,progress*100)+'%';
 if(district){
  const local=lines.filter(l=>l.dock.sector===district);
  const heading=nearby?nearby.dock.label+' · '+nearby.name:district.code+' · '+stages[local[0].tier];
  q('district').textContent=heading+' '+lineRate(local[0]);
  const detail=nearby?lineStatus(nearby):local.map(l=>l.dock.label+' '+(lineEnabled(l)?'▶ ':'')+l.material).join('  ·  ');
  if(summary.textContent!==detail)summary.textContent=detail;
 }
 const floorCount=bulkPile.total+items.reduce((n,s)=>n+(!s.gone&&s.mode==='loose'?1:0),0);
 q('pileHud').textContent=chutePending?'Trichter · noch '+chutePending+(chutePending===1?' Teil':' Teile'):'Teile am Boden · '+floorCount.toLocaleString('de-DE')+' / 10.000';
 const heap=qaSession?{count:bulkPile.total,percent:0,reached:0}:observeHeap(save,bulkPile.total);
 const sortHud=q('sortHud');sortHud.hidden=pos.x>GATE_X+.28;
 if(!sortHud.hidden){
  const h=q('heapProgress'),heapText='Haufen · '+heap.count.toLocaleString('de-DE')+' · '+heap.percent+'% abgebaut';
  if(h.textContent!==heapText)h.textContent=heapText;
  if(heap.reached){sortingMilestone=heap.reached;sortingMilestoneUntil=now+2.4;heapMilestone=true;emit('tick_1',camera.position,.36,1.45);}
  const percent=Math.floor(100*save.sortDone/Math.max(1,save.sortGoal)),label=q('sortLabel');
  const text='Hallensortierung · '+save.sortDone+'/'+save.sortGoal+' ('+percent+'%)';
  if(label.textContent!==text)label.textContent=text;
  q('sortFill').style.width=percent+'%';
  const mark=q('sortMilestone');mark.hidden=now>=sortingMilestoneUntil;
  if(!mark.hidden)mark.textContent=heapMilestone?(sortingMilestone===100?'Haufen abgebaut!':sortingMilestone+'% vom Haufen abgebaut!'):sortingMilestone===100?'Schicht geschafft!':sortingMilestone+'% · Gut sortiert!';
  const combo=q('sortCombo');combo.hidden=save.sortCombo<2;
  if(!combo.hidden)combo.textContent='Handsortier-Serie ×'+save.sortCombo+(save.sortComboPaidShift>=3?' · max. Bonus':'')+(now<comboUntil?' · +$'+comboBonus:'');
 }
 const goal=works.order,work=q('workGoal');
 const working=works.left.findIndex(t=>t>0);
 const task=!save.yard?(save.earnedMetal<8||save.earnedPaper<6?'Hof A · Metall '+Math.min(8,save.earnedMetal)+'/8 · Karton '+Math.min(6,save.earnedPaper)+'/6':save.cash>=45?(touch?'Upgrades → Hof A öffnen · $45':'E drücken → Hof A öffnen · $45'):'Hof A · '+money(save.cash)+' / $45'):
  works.canBuild(save)?'Windrad '+(works.turbines+1)+' bauen':
  working>=0?goods[working+3]+' · '+Math.ceil(works.left[working]/works.speed)+' s':
  works.stock[goal.index+3]>0?'Export · '+goods[goal.index+3]+' +$'+works.price(save,goal.index):
  !works.unlocked(save,goal.index)?(goal.index===2?'Lager B ausbauen':'Industrie C ausbauen'):
  works.ready(save,goal.index)?goods[goal.index+3]+' fertigen':
  recipes[goal.index].needs.filter(([j,n])=>works.stock[j]<n).map(([j,n])=>goods[j]+' '+works.stock[j]+'/'+n).join(' · ');
 if(work.textContent!==task)work.textContent=task;
 const cash=money(save.cash);if(cash!==cashText){cashText=cash;q('cash').textContent=cash;}
 const receipt=productionReceipt.view(now),receiptElement=q('productionReceipt');receiptElement.hidden=!receipt;
 if(receipt){receiptElement.textContent='+'+money(receipt.shown)+' · '+receipt.parts+' '+(receipt.parts===1?'Teil':'Teile')+' '+receipt.kind;receiptElement.style.opacity=String(receipt.opacity);}
 const contract=jobs[save.job-1];
 q('jobHud').hidden=!contract;
 if(contract)q('jobHud').textContent=(save.job===BUSINESS_JOB?businessProgress():[contract.metal?(save.job===DEPOT_JOB?'Lagerpresse · ':save.job===PICKUP_JOB?'Pickup zur Lagerpresse · ':'Metall ')+save.jobMetal+'/'+contract.metal:'',contract.paper?(save.job===RESIDUE_JOB?'Papier/Karton ':'Karton ')+save.jobPaper+'/'+contract.paper:'',save.job===RESIDUE_JOB?'Kunststoff '+save.jobPlastic+'/6':'',save.job===WRECK_JOB?'Autowracks '+save.jobWrecks+'/3':'',save.job===BULK_JOB?'Sperrgut · '+BULK_GOODS.map(g=>g.name+(save.jobBulkMask&bulkBit(g.kind)?' ✓':'')).join(' / '):''].filter(Boolean).join(' · '))+'  |  +'+money(contract.bonus);
 const waiting=save.auto&&load.length&&!cycle;
 const incoming=waiting&&deliveries.some(d=>d.material==='metal');
 const seconds=(t:number)=>(Math.max(1,Math.ceil(t*10))/10).toFixed(1).replace('.',',')+' s';
 const timing=cycle?' · läuft '+seconds(cycle-elapsed):waiting&&incoming?' · Zulauf':'';
 pressLight.material=mat(cycle?0xff8c19:load.length?0x56f6bf:0x607783);
 const label=(save.auto?(save.pressBatch?'Presse · Sammeln':'Automatikpresse'):'Handpresse')+' · '+volume+'/'+capacity()+timing;
 if(q('press').textContent!==label)q('press').textContent=label;
 let text='';
 if(now<statusUntil)text=status;
 else if(hit?.scrap?.mode==='rat')text=canLift(hit)?(touch?'Freie Hand':'Freie Maustaste')+' · Schrott von der Ratte nehmen (Wert ×2)':'Mach eine Hand frei, um den Schrott zurückzuholen';
 else if(line)text=line.material+' · '+(touch?'':'E · ')+(lineEnabled(line)?'Stoppen':'Starten');
 else if(dock&&!held.length&&!mag.length){
  const l=lineFor(dock);
  text=dock.label+' · '+l.material+' · '+(lineWait(l)?Math.ceil(lineWait(l))+' s':(touch?'':'E · ')+'Lieferung')+' · Grün startet '+l.name;
 }
 else if(!fullHall&&district&&!activeRig()&&!utility.driving&&!held.length&&!mag.length&&!hit){
  const {angle,metres}=routeTo(pos,district.exit,yaw);
  text=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8]+' Zurück zum Tor · '+metres+' m';
 }
 else if(buildingBelt)text='Bandbau · '+(save.builtBeltsPaused?'Pausiert · ':'')+save.beltKits+' Stück · '+builtBelts.count+'/'+MAX_MODULES+' gesetzt';
 else if(helperAimed())text='Hofhelfer · '+helperLabels[helper.state]+' · '+helperJobs[save.helperTask];
 else if(save.builtBeltsPaused&&builtBelts.count&&!utility.driving&&!crane.working&&!clawActive&&builtBelts.has(buildCursor()))text='Eigenes Förderband pausiert · Unter Anlagensteuerung fortsetzen';
 else if(benchAimed())text=benchRecipe(save)==='trap'?'Werkbank · Falle '+save.trapPieces+'/'+TRAP_METAL+' Metall · C Rezept':'Werkbank · '+save.benchPieces+'/2 Metall · '+save.beltKits+' Bandstücke · C Rezept';
 else if(save.depotPress&&((utility.driving&&vanDock(depotDock,1.9))||aimed(depotMachine,4)))text=depotPress.running?'Lagerpresse läuft · '+Math.round(depotPress.progress*100)+' %':utility.driving?'Metall abladen · '+(touch?'Abladen':'Q'):'Lagerpresse · '+depotPress.volume+'/'+depotPress.capacity+' · Metall vom Transporter';
 else if(utility.driving)text=utility.name+' · '+utility.volume+'/'+utility.cap+' · '+Math.round(Math.abs(utility.speed)*3.6)+' km/h';
 else if(clawActive)text=clawActive.load?bulkLabel(clawActive.load.kind)+' an der Kralle · über Ladefläche oder Annahme öffnen':clawActive.phase==='descending'?'Kralle offen · Senkt sich':clawActive.phase==='closing'?'Kontakt · Kralle schließt':clawActive.phase==='returning'?'Keine Last · Kralle hebt an':'Kralle offen · Über das Sperrgut fahren und absenken';
 else if(aimedClaw())text=touch?'Krallenkran bedienen':'E · Krallenkran bedienen';
 else if(bulkOrderAimed())text=touch?'Sperrgut anfordern':'E · Sperrgut anfordern';
 else if(crane.working)text='Magnet '+(crane.powered?'an':'aus')+' · Stahlfeld '+Math.min(steelCount(),3)+'/3'+(crane.load?' · Stahl am Magneten':'');
 else if(collectorAimed())text='Kleinteile-Sammler · '+fleetStatus();
 else if(carPressAimed())text=carTime?'Kfz-Presse läuft · '+Math.floor(carTime/CAR_CYCLE*100)+' %':'Kfz-Presse · Wrack anfordern oder Presse starten';
 else if(residue)text=residue.label+' · '+residue.queue.length+'/'+residue.capacity+(residue.running?' · läuft':residue.full?' · Start bereit':' · Einwerfen');
 else if(industrialJobsAimed())text='Auftragstafel · Industriehof';
 else if(supplyAimed())text=touch?'Mischanlieferung anfordern':'E · Mischanlieferung anfordern';
 else if(miniAimed())text=touch?'Sortier-Minispiel starten':'E · Sortier-Minispiel';
 else if(atCrane())text=touch?'Magnetkran bedienen':'E · Magnetkran bedienen';
 else if(tabletHeld)text=touch?'Maschinenübersicht öffnen':'Tablet · E/U Maschinenübersicht · erneut Slot wählen zum Verstauen';
 else if(toolInventory.selectedTool==='trap')text=rats.trapPlacement?(trapAimed()?'Falle aufnehmen':'Falle ist aufgestellt'): 'Falle auf freiem Boden platzieren';
 else if(upgradeAimed())text=touch?'Upgrade-Bildschirm öffnen':'E/U · Upgrade-Bildschirm';
 else if(tabletAimed())text=touch?'Tablet aufheben':'E · Tablet aufheben';
 else if(fleetAimed())text='Fahrzeugwechsel · '+(utility.isPickup?'zum Transporter':'zum Pickup');
 else if(utilityAimed())text=utility.name+' · '+utility.volume+'/'+utility.cap+(held.length||mag.length?' · Einladen':' · Einsteigen');
 else if(cart.pushing)text=pressAimed()||paperAimed()||beltAimed()?'Wagen abladen · '+cart.volume+'/'+cart.capacity:'Wagen · '+cart.volume+'/'+cart.capacity+(touch?' · Aktion parkt':' · E parkt');
 else if(beltAimed())text='Sortierband · '+sorter.volume+'/'+sorter.capacity+(sorter.blocked?' · '+sorterBlockDetails():!sorter.inletFree?' · Einlauf belegt, Teile unterwegs':' · Metall und Karton einwerfen');
 else if(cartAimed())text='Rollwagen · '+cart.volume+'/'+cart.capacity+(held.length||mag.length?' · Einladen':' · Schieben');
 else if(cartonAutoAimed()&&!held.length&&!mag.length)text='Karton-Automatik · '+(save.cartonAutoOn?'Ein':'Aus')+' · Umschalten';
 else if(paperAimed())text=paperLine.running?'Kartonband läuft':'Kartonbox · '+paperLine.load.length+'/'+paperLine.capacity+(paperLine.load.length?(touch?' · Band starten':' · E startet das Band'):' · Karton einwerfen');
 else if(xlAimed())text=xlUnlocked()?'XL-Metalllieferung · 30 Volumen':'XL-Lieferung · Großes Ladebett + Lagerpresse XL nötig';
 else if(depotAimed())text='Umschlaglager · Mischladung anfordern';
 else if(jobAimed())text='Auftragstafel · Optionalen Recyclingauftrag wählen';
 else if(yardAimed()&&(tool||!inHandRange()))text=aimedHub()||save.utility&&preciseControl(yardReceiving,2.66)?'Warenannahme Nord · Lieferung rufen':'Anlieferhof · Kleinabholung';
 else if(roofAutoAimed()&&!held.length&&!mag.length)text='Trichter-Automatik · '+(save.chuteAutoOn?'Ein':'Aus')+' · Umschalten';
 else if(intakeAimed()&&(tool||!inHandRange()))text=touch?'Dachtrichter · Lieferung auslösen':'E · Lieferung durch den Dachtrichter';
 else if(pressAimed()){
  if(held.length&&!load.length)text=touch?'L oder R · Teil einlegen':'Mit der belegten Hand klicken zum Einlegen';
  else if(mag.length)text=cycle?'Presse läuft':'Schrott in den Trichter werfen';
  else if(load.length)text=cycle?'Presse läuft':save.pressBatch&&volume<pressFillTarget()?
   'Sammelt '+volume+'/'+pressFillTarget()+' · '+(touch?'Teilcharge starten':'E · Teilcharge starten'):
   save.auto?'Automatik startet · Hebel auch von Hand nutzbar':(touch?'Aktion: Hebel ziehen':'E · Hebel ziehen');
  else text='Gelber Einwurf · Noch leer';
 }else if(held.length){
  if(canLift(hit))text=touch?'Mit der freien Hand greifen':(carried(0)?'Rechtsklick':'Linksklick')+' · Zweites Teil greifen';
  else text=touch?'L oder R · Teil ablegen':(held.length===2?'Linke oder rechte Maustaste':carried(0)?'Linksklick':'Rechtsklick')+' · Teil ablegen';
 }
 else if(vacuumEquipped())text=vacuumHint();
 else if(tool){const spec=magnetTiers[save.magnet];text='Magnet '+['','I','II','III'][save.magnet]+' · '+(active?mag.length+'/'+spec.capacity+' Teile':(touch?'Aktion':'E')+' zum Einschalten')+' · '+String(spec.range).replace('.',',')+' m';}
 else if(canLift(hit))text=touch?'L oder R · Greifen':'Linksklick oder Rechtsklick · Greifen';
 const bench=free&&!tool&&benchAimed()&&handAimRay.set(camera.position,forward()).intersectsBox(benchBounds);
 const station=free&&(tool||mag.length)?stationTarget():handStation;
 const grip=free&&handMode()&&!held.length&&gripAimed();
 const nearLoad=!grip&&item&&bay&&!bay.busy;
 const wrong=item&&bay?.material&&item.material!==bay.material;
 const heavy=item&&(item.mass>2||item.volume>2);
 const fits=!!nearLoad&&(heavy||canLift({kind:item.kind,scrap:item,pile:null,distance:0}));
 const marker=q('focusLabel'),kind=item?.kind??hit?.kind;
 marker.hidden=grip||!!item&&!direct||kind===undefined||held.length===2;
 if(!marker.hidden){
  const bag=(item??hit?.scrap)?.sack;
  const name=bag?'Schwarzer Sack · '+vacuumMaterial(sackMode(bag)!)+' '+vacuumCount(bag)+' Teile':(item??hit?.scrap)?.rare?'Kupfermotor · Fundstück':kind===6?'Kunststoff':kind===5?'Karton':kind===7?'Papier':(kind??0)>=11?'Sperrgut':(kind??0)>=8?'Autowrack':'Metall';
  const note=item&&bay?.busy?'Läuft':heavy?'Abstellen':item&&!fits?'Hand frei machen':hit&&!canLift(hit)?(types[hit.kind].mass>2?'Zu schwer':'Hand frei machen'):wrong?'Fehlwurf':'';
  const recovered=(item??hit?.scrap)?.ratRecovered;
  const titled=recovered?name+' · Gerettet ×2':name;
  const caption=hit?.scrap?.mode==='rat'?titled+' · Ratte'+(note?' · '+note:' · Zurückholen ×2'):note?titled+' · '+note:titled;
  if(marker.textContent!==caption)marker.textContent=caption;
  marker.setAttribute('data-alert',note?'yes':'no');
 }
 for(const side of [0,1] as const){
  const b=q<HTMLButtonElement>(side?'rightHand':'leftHand');
  b.hidden=!touch||!handMode()||pets.carrying||walkingOrbit();
  if(!b.hidden){
   const full=!!carried(side);
   b.disabled=!full&&!canGrab()&&!fits;
   b.textContent=(side?'R':'L')+' · '+(grip?'Hebel':full?(bench?'Craften':buffer||station?'Einlegen':'Ablegen'):nearLoad?(heavy?'Abstellen':'Nehmen'):'Greifen');
   b.setAttribute('data-full',String(full));
  }
 }
 q('place').hidden=!touch||!free||!mag.length;
 q('place').textContent=station?'Einlegen':'Ablegen';
 q('retrieve').hidden=true;
 if(nearLoad&&now>=statusUntil){
  const take=carried(0)?(touch?'R':'Rechtsklick'):carried(1)?(touch?'L':'Linksklick'):touch?'L oder R':'Linksklick oder Rechtsklick';
  const instruction=fits?take+(heavy?' · Abstellen':' · Entnehmen'):'Erst eine Hand frei machen';
  text=(wrong?'Falsches Material · ':text?text+' · ':'')+instruction;
 }
 if(buffer&&now>=statusUntil)text='Puffer · '+(beltBuffers.get(buffer)?.queue.length??0)+'/'+BUFFER_SIZE+' · '+(touch?'L oder R':'Linksklick oder Rechtsklick');
 if(grip&&now>=statusUntil)text=grip===lever&&!load.length?'Metallpresse · Noch leer':touch?'Hebel ziehen · L oder R':'Hebel ziehen · Klick oder E';
 if(cycle&&(pressAimed()||grip===lever))text=(elapsed/cycle<.15?'Hebel eingerastet':elapsed/cycle<.54?'Verdichten':elapsed/cycle<.67?'Druck halten':'Rückhub')+' · '+Math.round(100*elapsed/cycle)+' %';
 q('cross').setAttribute('data-grab',grip||canLift(hit)||fits?'yes':'no');
 const rig=activeRig();
 const keyGuide=controlGuide(roadDriving()?'road':utility.driving?'utility':'walk',prefs.detailedGuide);
 if(q('keys').textContent!==keyGuide)q('keys').textContent=keyGuide;
 q('keys').hidden=!!rig;q('sprint').hidden=!!rig;q('jump').hidden=!touch||!!rig||cart.pushing||utility.driving||roadDriving()||buildingBelt;q('jump').disabled=airborne;
 if(!rig){q('cross').style.left='50%';q('cross').style.top='50%';q('cross').hidden=((utility.driving||roadDriving())&&vehicleCameras.mode!=='cab')||walkingOrbit();}
 if(rig){
  text=(rig.boomMode?'Ausleger · schwenken / ausfahren':'Fahrwerk · lenken / fahren')+(touch?'':' · F wechseln · Q greifen · E aussteigen · V Kamera')+(rig.load?(touch?' · Last':' · R Höhe'):'');
  if(rig.blocked)text=rig.boomMode?'Ausleger blockiert · einfahren oder schwenken':'Fahrweg blockiert · zurücksetzen oder lenken';
  else if(rig.boomMode)text=text.replace('Ausleger','Ausleger '+rig.reach.toFixed(1).replace('.',',')+' m');
  q('retrieve').hidden=!touch||!rig.load;
 }
 q('retrieve').textContent=rig?(rig.low?'Heben':'Senken'):'Entnehmen';
 if(free&&petAimed()&&!held.length&&!mag.length){
  marker.hidden=true;
  text=(touch?'':'E · ')+(pets.carrying?'Haustier abgeben':'Haustier aufnehmen');
 }else if(pets.carrying){
  marker.hidden=true;
  text='Suche die winkende Person.';
 }
 const carriedBag=held.find(s=>s.sack);
 if(vacuumEquipped()&&!rig&&!roadDriving()&&!utility.driving&&!cart.pushing&&!buildingBelt)text=vacuumHint()+(now<statusUntil?' · '+status:'');
 if(carriedBag?.sack)text='Schwarzer Sack · '+vacuumMaterial(sackMode(carriedBag.sack)!)+' · '+vacuumCount(carriedBag.sack)+' Teile · '+(stationTarget()?'E / L/R entleeren':'Zur passenden Maschine bringen')+(now<statusUntil?' · '+status:'');
 q('hint').textContent=text;
 const blocked=sprintBlocked();
 sprintButton.disabled=blocked;
 sprintButton.setAttribute('aria-pressed',String(sprint.active));
 sprintButton.textContent=sprint.active?'Sprint an':'Sprint';
 q('sprintHud').textContent=blocked?'Sprint gesperrt':sprint.active?'Sprint aktiv':prefs.toggleSprint?'Sprint · Umschalten':'Sprint · Halten';
 updatePetClock();
 q('paperHud').textContent='Kartonbox · '+paperLine.load.length+'/'+paperLine.capacity+(paperLine.running?' · Band läuft':paperLine.full&&save.cartonAutoOn?' · Auto startet':paperLine.load.length?' · Band starten':'');
 xlLamp.material=mat(xlUnlocked()&&now>=xlReadyAt?0x7ad3a0:0xf2c56d);

 q('beltPlan').hidden=!buildingBelt;
 q('beltVariant').hidden=!buildingBelt;q('beltVariant').textContent=beltVariant===0?'Gerade':beltVariant===1?'Weiche rechts':beltVariant===-1?'Weiche links':'Puffer';
 q('buildMode').hidden=!!rig||!save.bandbau;q('buildMode').textContent=buildingBelt?'Bandbau aus':'Bandbau';
 if(!utility.driving)q('drop').textContent=buildingBelt?'Abbauen':clawActive?(clawActive.load?'Kralle öffnen':clawActive.engaged?'Abbrechen':'Kralle absenken'):crane.working?(crane.powered?'Magnet aus':'Magnet an'):tabletHeld?'Verstauen':toolInventory.selectedTool==='trap'?'Verstauen':'Werfen';
 q('tool').textContent=rig?(rig.boomMode?'Fahren':'Ausleger'):tabletHeld?'Tablet':toolInventory.selectedTool==='trap'?'Falle':tool?'Magnet':'Hand';
 q('action').textContent=rig?'Aussteigen':line?(lineEnabled(line)?'Stoppen':'Starten'):dock&&!held.length&&!mag.length?'Lieferung':buildingBelt?'Band setzen':!utility.driving&&!cart.pushing&&benchAimed()?'Craften':!utility.driving&&!cart.pushing&&!tabletHeld&&!clawActive&&!crane.working&&!held.length&&!mag.length&&helperAimed()?'Helfer':clawActive?'Kran verlassen':crane.working?'Kran verlassen':utility.driving?'Aussteigen':!cart.pushing&&aimedClaw()&&!tabletHeld?'Kralle bedienen':!cart.pushing&&bulkOrderAimed()&&!tabletHeld?'Sperrgut anfordern':!cart.pushing&&collectorAimed()&&!tabletHeld?(save.collectorOn?'Sammler aus':'Sammler an'):!cart.pushing&&atCrane()&&!tabletHeld?'Kran bedienen':!cart.pushing&&miniAimed()&&!tabletHeld?'Sortierspiel':!cart.pushing&&carPressAimed()&&!tabletHeld?'Kfz-Presse':!cart.pushing&&residue&&!tabletHeld?(held.length||mag.length?'Einwerfen':'Starten'):!cart.pushing&&industrialJobsAimed()&&!tabletHeld?'Aufträge':!cart.pushing&&supplyAimed()&&!tabletHeld?'Lieferung':!cart.pushing&&tabletAimed()?'Aufheben':!cart.pushing&&(tabletHeld||upgradeAimed())?'Upgrades':!cart.pushing&&fleetAimed()?'Wechseln':utilityAimed()?(held.length||mag.length?'Einladen':'Einsteigen'):petAimed()&&!cart.pushing?(pets.carrying?'Abgeben':'Retten'):cart.pushing?(paperAimed()&&paperLine.full?'Parken':paperAimed()||pressAimed()||beltAimed()?'Abladen':'Parken'):roofAutoAimed()&&!held.length&&!mag.length?(save.chuteAutoOn?'Trichter-Auto aus':'Trichter-Auto an'):cartonAutoAimed()&&!held.length&&!mag.length?(save.cartonAutoOn?'Auto aus':'Auto an'):beltAimed()&&(held.length||mag.length)?'Einwerfen':cartAimed()?(held.length||mag.length?'Einladen':'Schieben'):paperAimed()?(paperLine.running?'Band läuft':paperLine.load.length?'Band starten':'Einwerfen'):jobAimed()&&!held.length&&!mag.length?'Aufträge':(xlAimed()||depotAimed()||yardAimed()||intakeAimed())&&!held.length&&!mag.length&&(tool||!inHandRange())?'Lieferung':pressAimed()&&(held.length||mag.length)?'Einwerfen':pressAimed()&&load.length?'Pressen':tool?(active?'Magnet aus':'Magnet an'):canGrab()?'Greifen':'Hände voll';
 if(touch&&handMode()){
  if(grip&&grip!==lever)q('action').textContent='Hebel';
  else if((grip||station==='press')&&load.length)q('action').textContent=cycle?'Läuft':'Pressen';
  else if(held.length===2&&station&&!(station==='paper'&&paperLine.load.length))q('action').textContent='Beide einlegen';
  if(held.length===2)q('drop').textContent='Beide werfen';
 if(tabletHeld)q('action').textContent='Übersicht';
 else if(toolInventory.selectedTool==='trap'||trapAimed()&&!held.length&&!mag.length)q('action').textContent=rats.trapPlacement?'Falle aufnehmen':'Falle setzen';
 }
 q('vacuumMaterial').hidden=!touch||!vacuumEquipped()||!!rig||utility.driving||roadDriving()||cart.pushing||buildingBelt||pets.carrying;
 if(vacuumEquipped()&&!rig&&!utility.driving&&!roadDriving()&&!cart.pushing&&!buildingBelt){q('action').textContent=vacuumActive?'Sauger aus':'Sauger an';q('drop').textContent='Material wechseln';q('tool').textContent='Sauger '+tankCount(vacuum)+'/'+vacuumCapacity(save.vacuum);q('vacuumMaterial').textContent=vacuumMaterial(vacuum.mode)+' ↻';q('vacuumMaterial').setAttribute('aria-label','Material wechseln: '+vacuumMaterial(vacuum.mode));}
 if(carriedBag?.sack)q('action').textContent=stationTarget()?'Sack leeren':'Zur Maschine';
 if(touch){
  q('tool').hidden=pets.carrying;
  // One material switch is sufficient; avoid a duplicate button-row on phones.
  q('drop').hidden=pets.carrying||!q('vacuumMaterial').hidden;
  if(pets.carrying)q('action').textContent=petAimed()?'Abgeben':'Suchen';
  else if(free&&petAimed()&&!held.length&&!mag.length)q('action').textContent='Aufnehmen';
 }
 const customer=empire.active;
 const driver=empire.driverJob,driver2=empire.secondDriverJob,queued=empire.driverQueue.length,driverHud=q('driverHud');driverHud.hidden=!save.industry||(!driver&&!driver2&&!queued);
 const driverStatus=(job:DriverJob,fleet:DispatchRoute|null,slot:DriverSlot)=>{const label=driverWaitingForBay(slot)?'Wartet auf Linien-Lkw':fleet?.blocked?'Fahrweg blockiert · wartet':job.phase==='outbound'?'zum Kunden':job.phase==='loading'?'Abholung':job.phase==='returning'?'Rückfahrt':'Entladung';return 'Fahrer'+(slot===2?' 2':'')+': '+label+' · '+Math.ceil(job.remaining)+' s · '+money(job.netReward);};
 if(driver||driver2||queued){
  const head=empire.nextQueued,waiting=!!head&&(driver?.site===head.site||driver2?.site===head.site)?'wartet auf Kundenstandort':driver&&(!empire.secondDriver||driver2)?'wartet auf Fahrer':'wartet auf Abfahrt';
  const text=[driver?driverStatus(driver,dispatchFleet,1):'',driver2?driverStatus(driver2,dispatchFleet2,2):'',queued?queued+' vorgemerkt · '+waiting:''].filter(Boolean).join(' · ');
  if(driverHud.textContent!==text)driverHud.textContent=text;
 }
 const customerHud=q('customerHud');customerHud.hidden=!save.industry||(!customer&&!warehouse.shipment&&!plannedSortMaterial&&!stockroom.shipment&&!plannedStock&&!shuttle.job);
 const internal=warehouse.shipment?.owner==='shuttle'?null:warehouse.shipment;
 const ss=stockroom.shipment;if(ss||plannedStock){const p=ss??plannedStock!;customerHud.textContent='Lagerfracht: '+goods[p.good]+' · '+(!ss?'Quelle '+stockSourcePlot(p):ss.loaded?'Ziel '+stockTargetPlot(p):'Beladung');}
 else if(internal)customerHud.textContent='Interne Fracht: '+internal.amount+' × '+MATERIAL_NAMES[internal.material]+' · '+(internal.loaded?(isSatelliteRoute(internal.route)?'Warenannahme 05':internal.route==='receipt-storage'?'Zwischenlager 06':internal.route.endsWith('-dismantle')?'Autoverwertung 12':internal.route.endsWith('-wood')?'Holzverwertung 14':routePlant(internal.route)?PLANTS[routePlant(internal.route)!].name+' '+PLANTS[routePlant(internal.route)!].plot:'Sortierzentrum 07'):'Beladung');
 else if(plannedSortMaterial)customerHud.textContent='Interner Transport: '+MATERIAL_NAMES[plannedSortMaterial]+' · '+(isSatelliteRoute(plannedTransferRoute)?'Außenlagerbucht':isResidueRoute(plannedTransferRoute)?'Ladebucht 13':plannedTransferRoute.startsWith('receipt-')?'Waage 05':'Ladebucht 06');
 else if(shuttle.job&&!customer){const j=shuttle.job;customerHud.textContent='Werksfahrer: '+(shuttleFleet?.blocked?'Fahrweg blockiert':j.leg===0?'zur Annahme 05':j.leg===1?'zum Lager 06':'zum Stellplatz');}
 else if(customer){const site=CUSTOMER_SITES.find(s=>s.id===customer.site)!;
  customerHud.textContent=customer.phase==='loaded'?'Kundenauftrag: Rücklieferung · '+money(customer.reward):'Kundenauftrag: '+site.name+' · '+customer.distanceKm.toFixed(2).replace('.',',')+' km · '+money(customer.reward);}
 if(roadDriving()&&roadFleet){
  const service=fleetService.state(roadFleet.type),spec=SERVICE_SPECS[roadFleet.type];
  q('hint').textContent=EMPIRE_VEHICLES[roadFleet.type].name+' · '+Math.round(Math.abs(roadFleet.speed)*3.6)+' km/h · Tank '+Math.round(service.fuel/spec.tank*100)+' % · Zustand '+Math.round(service.condition)+' %'+(fleetService.factor(roadFleet.type)<1?' · Notlauf/Verschleiß':'')+' · E Aussteigen';
  q('action').textContent='Aussteigen';q('drop').textContent='Laden';q('tool').hidden=true;q('jump').hidden=true;q('leftHand').hidden=q('rightHand').hidden=true;
  q('buildMode').hidden=true;q('yardGuide').hidden=true;q('routeArrow').hidden=true;return;
 }
 const currentWarehouse=warehouseMode();
 if(currentWarehouse&&!held.length&&!mag.length){q('hint').textContent=currentWarehouse==='satellite'?'Außenlager · E Lagerlogistik':currentWarehouse==='stockroom'?'Zentrallager · E Lagerlogistik':currentWarehouse==='research'?'Forschung & Entwicklung · E Labor öffnen':warehouseMode()==='receipt'?'Warenannahme · E Material einlagern':warehouseMode()==='sorting'?'Sortierzentrum · E Charge starten':warehouseMode()==='plastic'?'Kunststoffverarbeitung · E Fertigung':warehouseMode()==='service'?'Tankstelle / Wartung · E Fahrzeugservice':warehouseMode()==='dismantle'?'Autoverwertung · E Demontage':warehouseMode()==='wood'?'Holzverwertung · E Demontage und Plattenpresse':isPlant(currentWarehouse)?PLANTS[currentWarehouse].name+' · E Fertigung':'Zwischenlager · E Materialfluss öffnen';q('action').textContent=currentWarehouse==='stockroom'?'Lager öffnen':currentWarehouse==='research'?'Labor öffnen':warehouseMode()==='plastic'||isPlant(currentWarehouse)?'Fertigung öffnen':warehouseMode()==='service'?'Service öffnen':'Lager öffnen';return;}
 if(dispatchAimed()&&!held.length&&!mag.length){q('hint').textContent=(Math.hypot(pos.x-PARK_OFFICE.x,pos.z-PARK_OFFICE.z)<3.1?'Verwaltung':'Fuhrpark')+' · E Kundenaufträge und Unternehmen';q('action').textContent='Aufträge';return;}
 if(roadNear()&&roadFleet&&!held.length&&!mag.length&&!tabletHeld){
  q('hint').textContent=roadFleet.phase!=='idle'?'Verladung läuft · bitte warten':EMPIRE_VEHICLES[roadFleet.type].name+' · E Einsteigen · X '+((roadFleet.cargo||customer?.phase==='loaded')?'Entladen':'Laden');
  q('action').textContent='Einsteigen';q('drop').textContent=(roadFleet.cargo||customer?.phase==='loaded')?'Entladen':'Laden';return;
 }
 if(pos.x>=221){const place=customerSiteAt(pos.x,pos.z);q('district').hidden=false;q('district').textContent=roadDepotNear(pos)?'Fuhrpark':place?.name??parkRegionAt(pos.x,pos.z)??'Landstraße';q('yardGuide').hidden=true;q('routeArrow').hidden=true;}
 const screen=aimTerminal();
 q('hint').setAttribute('data-terminal',screen?'yes':'no');
 if(screen){
  marker.hidden=true;q('action').textContent='Upgrades';
  q('hint').textContent=screen===yardTerminal&&!save.yard?
   (touch?'Upgrades antippen':'E drücken')+' · Hof A für $45 öffnen':(touch?'': 'E/U · ')+screen.name+' · Upgrades';
 }
}
let prev=performance.now(),nextShiftSave=2.2, frameId=0, jaw=1.93, pausedFrameDrawn=false;
function renderWorld(view:T.PerspectiveCamera){
 const walkingExternal=view===walkCameras.camera;
 walkAvatar.root.visible=walkingExternal;
 if(walkingExternal)walkAvatar.update(pos,yaw,walkDistance/.86*Math.PI*2,kinetic>.28,airborne,gloves);
 const clock=qa?.hour==null?dayClock:Math.floor(dayClock/DAY_SECONDS)*DAY_SECONDS+((qa.hour-10+24)%24)/24*DAY_SECONDS;
 atmosphere.update(clock,view,scene.background as T.Color,save,[!!save.yard,!!save.depot,!!save.industry],()=>{if(running&&!paused())sound.play('thunder',.54);},qa?.weather);
 (scene.fog as T.Fog).color.copy(scene.background as T.Color);
 if(running&&!paused())sound.weather(atmosphere.weather.rain,view.position.x>=HALL.maxX);
 const far=sectorAt(view.position.x,view.position.z)?80:69;
 // The large master-plan section is not traversed by the renderer from
 // the starting hall; terrain and old customer routes remain independent.
 const showPark=!!save.industry&&view.position.x>145&&view.position.x<850&&view.position.z<80,wasParkVisible=empireCampusArt.visible;
 empireCampusArt.visible=showPark;
 if(showPark&&!wasParkVisible)syncParkSavedVisuals();
 parkedVehicleParent.visible=empireCampusArt.visible;
 if(view.far!==far){view.far=far;view.updateProjectionMatrix();}
 bulkPile.cull(view);
 qa?.updateBoxes();
 if(!(renderer instanceof SimpleRenderer))atmosphere.renderReflections(renderer,view,performance.now(),prefs.lowRes);
 renderer.render(scene,view);
 if(performancePanel?.enabled)performanceCamera=view;
}
// Simulation time and display time are different. At normal/low display
// rates, cover the complete elapsed interval with collision-safe substeps.
// Severe visible stalls may exhaust the bounded movement budget; production
// and countdowns still use elapsed active time, not the short physics step.
const MAX_MOTION_STEP=1/30,MAX_MOTION_STEPS=8;
function frame(t:number){
 requestAnimationFrame(frame);
 syncGameplayCursor();
 const delta=(t-prev)/1000;prev=Math.max(prev,t);syncWorkClock(t);
 const frameSeconds=Number.isFinite(delta)?Math.max(0,delta):0;
 // A backgrounded/suspended tab never grants production or movement debt.
 if(document.hidden)return;
 // A minute-long gap (system suspend/debugger) is an interruption,
 // not offline work. Every shorter visible interval is counted in full.
 const elapsedSeconds=frameSeconds<INTERRUPTED_FRAME_SECONDS?frameSeconds:0;
 if(frameSeconds>=INTERRUPTED_FRAME_SECONDS)interruptDiagnostics();
 if(performancePanel?.enabled)performancePanel.frame(t,running&&(mini.open||!paused()||reveal.active));
 if(qa){
  qa.launchButton.hidden=!running||qa.open||paused();
  if(running&&qa.open){qa.frame(t,Math.min(.1,elapsedSeconds));return;}
 }
 if(!running){
  if(menuFrameDirty){menuFrameDirty=false;bulkPile.sync(camera.position);renderWorld(camera);}
  return;
 }
 if(mini.open){pausedFrameDrawn=false;const slices=Math.max(1,Math.ceil(elapsedSeconds/.1));for(let i=0;i<slices;i++)mini.update(elapsedSeconds/slices);updateMiniUI();renderer.render(mini.scene,mini.camera);return;}
 const inReveal=reveal.active,still=paused()&&!inReveal&&!terminalView.moving;
 // Static dialogs only need a new 3D frame on entry or when the canvas size changes.
 if(still&&pausedFrameDrawn&&!menuFrameDirty)return;
 pausedFrameDrawn=still;menuFrameDirty=false;
 reveal.tick(elapsedSeconds);
 if(running&&!inReveal&&!paused()){
  const steps=Math.min(MAX_MOTION_STEPS,Math.max(1,Math.ceil(elapsedSeconds/MAX_MOTION_STEP-1e-7)));
  const clockDt=elapsedSeconds/steps,dt=Math.min(MAX_MOTION_STEP,clockDt);
  // Walking is kinematic, not Cannon physics. Permit full 2 FPS
  // progress while checking intermediate crossings of thin obstacles.
  const walkDt=Math.min(1/15,clockDt);
  // Both vehicle paths sweep their footprints independently of Cannon; the
  // same real-time motion budget as walking keeps driving correct at 2 FPS.
  const driveDt=walkDt;
  let hudDirty=false;
  for(let substep=0;substep<steps;substep++){
  if(sprintBlocked())sprint.reset();
  now+=clockDt;dayClock=(dayClock+clockDt)%(DAY_SECONDS*8);if(save.yard){tickLines();updateDockVisuals();}utility.settleBed(dt);tickBulkDelivery();tickRoofAuto();roofFeedArt.update(clockDt,chutePending,now<intake.cooldownUntil);roofAutoArt.set(!!save.chuteAutoOn,clockDt);cartonAutoArt.set(!!save.cartonAutoOn,clockDt);collectorArt.set(!!save.collectorOn,clockDt);tickCarPress(clockDt);if(save.industry)tickResidues(clockDt);
  let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joy.x;
  let z=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+joy.y;
  const movement=V(x,0,z);if(movement.lengthSq()>1)movement.normalize();
  movement.applyAxisAngle(V(0,1,0),yaw);const old=pos.clone();
  looseContacts.refresh(items);
  tickRoadFleet(driveDt,clockDt,-T.MathUtils.clamp(z,-1,1),T.MathUtils.clamp(x,-1,1));
  if(save.industry){if(warehouse.tickDismantle(clockDt,works)){msg('Altfahrzeug demontiert · Metall und Kunststoff zurückgewonnen.');persist();}
   parkWreckMotion?.(warehouse.dismantling,warehouse.dismantleLeft>0?1-warehouse.dismantleLeft/dismantleSeconds:0,warehouse.dismantleLeft>0);
   const researchBefore=warehouse.research.owned,plantsChanged=warehouse.tickPlants(clockDt),energyIncome=warehouse.claimEnergy('bio');if(plantsChanged||energyIncome){if(energyIncome)save.cash+=energyIncome;msg(energyIncome?'Biogas eingespeist · +'+money(energyIncome):researchBefore!==warehouse.research.owned?'Forschung abgeschlossen · Automatik verfügbar.':'Recyclingcharge fertig.');persist();}
   parkStockMotion?.(stockroom.stock);
   const rs=warehouse.research;parkResearchMotion?.(rs.owned,rs.active?.id??-1,rs.active?1-rs.active.left/RESEARCH[rs.active.id].seconds:0);
   syncParkPlantVisuals();
   if(warehouse.tickWood(clockDt,works)){msg('Holzverwertung · Charge fertig.');persist();}
   parkWoodMotion?.(warehouse.woodQueue,warehouse.woodLeft>0?1-warehouse.woodLeft/woodDismantleSeconds:-1,warehouse.woodRaw,warehouse.boardLeft>0?1-warehouse.boardLeft/woodBoardSeconds:-1,warehouse.woodBoards);
   if(parkPlastic.tick(clockDt)){msg('Kunststoffcharge fertig.');persist();}
   parkPlasticMotion?.(parkPlastic.remaining('granulate')>0?1-parkPlastic.remaining('granulate')/PLASTIC_PROCESS.granulate.seconds:-1,parkPlastic.remaining('mold')>0?1-parkPlastic.remaining('mold')/PLASTIC_PROCESS.mold.seconds:-1,parkPlastic.granulate,parkPlastic.crates);
  }
  if(roadDriving()){}
  else if(clawActive){updateClaw(dt,x,z);}
  else if(crane.working){updateIndustrial(dt,x,z);}
  else if(utility.driving){utility.update(driveDt,-T.MathUtils.clamp(z,-1,1),T.MathUtils.clamp(x,-1,1),vanSpace,vehicleClearOfHelper);pos.copy(utility.model.position);yaw=utility.model.rotation.y+driveLook;}else{
  const moveDt=cart.pushing?dt:walkDt;
  const step=(cart.pushing?2.75:sprint.active?(held.length?5.45:6.50):held.length||tabletHeld?3.25:4.0)*moveDt;
  const stepUp=airborne||cart.pushing?0:.21;
  const walkable=(x:number,z:number)=>yardInside(x,z,!!save.yard,0,!!save.depot,!!save.industry)&&
   obstacles.allowsAtHeight(x,z,.245,pos.y,pos.y+1.78,stepUp,pos,cart.pushing?cart.root:undefined)&&
   looseContacts.allows(x,z,.245,pos.y,pos.y+1.78,stepUp,pos);
  // Sliding along a face also works at corners and with diagonal stick input.
  obstacles.sync();
  const nx=pos.x+movement.x*step,nz=pos.z+movement.z*step;
  if(nx!==pos.x&&walkable(nx,pos.z)&&(moveDt<=MAX_MOTION_STEP||walkable((nx+pos.x)/2,pos.z)))pos.x=nx;
  if(nz!==pos.z&&walkable(pos.x,nz)&&(moveDt<=MAX_MOTION_STEP||walkable(pos.x,(nz+pos.z)/2)))pos.z=nz;
  }
  if(!utility.driving&&!roadDriving()&&!cart.pushing&&!activeRig()){
   const pile=bulkPile.height(pos.x,pos.z);
   // Top support on actual low machinery or a loose item's rotated
   // physical box. A high block cannot lift a player who is still below
   // its top; jumping over it requires genuine vertical clearance.
   const support=(max:number)=>Math.max(pile,obstacles.supportHeight(pos.x,pos.z,max),looseContacts.support(pos.x,pos.z,max));
   let floor=support(pos.y+(airborne?.025:.23));
   if(!airborne&&floor<pos.y-.30&&pile<pos.y-.30){airborne=true;verticalSpeed=0;}
   if(airborne){
    const from=pos.y;pos.y+=verticalSpeed*walkDt-7.5*walkDt*walkDt;
    verticalSpeed-=15*walkDt;
    const ceiling=pos.x<GATE_X?HALL.height-1.86:Infinity;
    if(pos.y>ceiling){pos.y=ceiling;verticalSpeed=Math.min(0,verticalSpeed);}
    floor=support(Math.max(from,pos.y)+.025);
    if(pos.y<=floor&&verticalSpeed<=0){
     pos.y=floor;airborne=false;verticalSpeed=0;
     sound.play(footSound(pos.x,pos.z,4,pile),.85,0,.80);
    }
   }else{
    // Keep walking up the large pile as smooth as before; low isolated
    // objects use their actual top and a small deliberate step.
    if(floor===pile)pos.y+=Math.min(1,walkDt*15)*(floor-pos.y);
    else if(pos.y<floor)pos.y=floor;
    else pos.y+=Math.min(1,walkDt*15)*(floor-pos.y);
    if(Math.abs(pos.y-floor)<.005)pos.y=floor;
   }
  }else{pos.y=0;airborne=false;verticalSpeed=0;}
  let dist=Math.hypot(old.x-pos.x,old.z-pos.z);
  const oldCartX=cart.root.position.x,oldCartZ=cart.root.position.z;
  if(!cart.update(pos,yaw,dist,cartSpace)){pos.copy(old);dist=0;}
  kinetic=dist/Math.max(utility.driving||roadDriving()?driveDt:cart.pushing||activeRig()?dt:walkDt,.001);
  // Only sound wheels after both player motion and the cart's accepted change
  // of position. A held key at a wall, or rotating the view in place, is silent.
  const cartKinetic=cart.pushing?Math.min(kinetic,Math.hypot(cart.root.position.x-oldCartX,cart.root.position.z-oldCartZ)/Math.max(dt,.001)):0;
  sound.wheels(cartKinetic,dt);
  if(!activeRig())sound.rigMotion(0,0,0);
  const stride=sprint.active?1.14:cart.pushing?.78:held.length||tabletHeld?.82:.86;
  if(!airborne&&!utility.driving&&!roadDriving()&&!activeRig()&&kinetic>.28){
   walkDistance+=dist;
   if(walkDistance>=stride){
    walkDistance-=stride;foot=(foot+3)%8;
    sound.play(footSound(pos.x,pos.z,foot,bulkPile.height(pos.x,pos.z)),sprint.active?1.08:cart.pushing?.72:.95,foot%2?.09:-.09,.93+Math.random()*.14);
   }
  }
  const bob=!airborne&&prefs.bob&&kinetic>.28&&!utility.driving&&!roadDriving()?Math.sin(walkDistance/stride*Math.PI*2)*.032:0;
  if(roadDriving()&&roadFleet){camera.position.copy(roadFleet.model.position).add(V(-roadFleet.spec.width*.19,roadFleet.spec.seatY,roadFleet.spec.seatZ).applyAxisAngle(V(0,1,0),roadFleet.model.rotation.y));}
  else camera.position.copy(pos).add(V(0,(utility.driving?1.43:1.66)+bob,0));
  camera.rotation.set(pitch,yaw,0,'YXZ');
  viewmodel.position.y=-.255-bob*.9;
  if(utility.driving){
   const p=spatialSound(utility.point(),1,audioListener());
   sound.drive(Math.abs(utility.speed),utility.isPickup,utility.hasClawBed,p.pan,p.gain);
  }else sound.drive(0,false);

  suctionArt.sync(vacuum.mode,tankCount(vacuum),vacuumCapacity(save.vacuum),vacuumEquipped()&&vacuumActive);
  if(device.visible){
   magnetStatus.material=active?statusOn:statusOff;
   coilBoost.visible=save.magnet>=2;powerBoost.visible=save.magnet>=3;
   for(let i=0;i<magnetStageLights.length;i++)magnetStageLights[i].visible=i<save.magnet;
  }
  held.forEach(s=>{
   const i=s.hand===0;
   const side=s.volume===1?(i?-0.23:0.23):0;
   const spot=V(side,-.265,-.79).applyQuaternion(camera.quaternion).add(camera.position);
   s.body.position.set(spot.x,spot.y,spot.z);if(twoHanded(s))s.body.quaternion.copy(camera.quaternion as any);else s.body.quaternion.setFromEuler(0,yaw+(i?-.13:.13),i?-.08:.08);
  });
  for(const s of items){
   if(s.mode==='loose'&&!s.gone&&now>=s.since&&s.body.position.y<1.09&&s.body.position.y>.58&&Math.abs(s.body.position.x)<.72+save.size*.24&&Math.abs(s.body.position.z+6.2)<.57+save.size*.16)deposit(s);
  }
  runBuiltBelts();builtBelts.animate(dt,!!save.bandbau&&!save.builtBeltsPaused);updateMag(dt);updateVacuum();obstacles.sync();
  // The powered belt carries cargo through the receiving slot of the machine.
  for(const s of beltPropelled)s.body.collisionFilterGroup=BELT_CARGO;
  const flight=items.some(s=>!s.gone&&s.mode==='loose'&&(s.roof||(s.body.position.x< -8&&s.body.velocity.y< -1)));
  if(flight)phys.step(1/120,dt,5);else phys.step(1/60,dt,2);
  for(const s of beltPropelled)s.body.collisionFilterGroup=1;
  if(flight){
   for(const s of items)if(!s.gone&&s.mode==='loose')clearSurfaces(s);
   separateFlight(items,clearSurfaces);
  }
  for(const s of items){
   if(s.gone||s.mode==='inbin'||s.mode==='buffer'||s.mode==='rat'||s.mode==='cart'||s.mode==='belt'||s.mode==='utility'||s.mode==='depotPress'||s.mode==='dockPress'||s.mode==='crane'||s.mode==='carPress'||s.mode==='industryFiber'||s.mode==='industryPlastic'||s.mode==='claw'||s.mode==='collector')continue;
   if(s.mode==='loose'&&!flight)clearSurfaces(s);
   s.mesh.position.copy(s.body.position as any);s.mesh.quaternion.copy(s.body.quaternion as any);
  }
  rats.update(dt,items.flatMap((s,i)=>s.material==='metal'&&s.mode==='loose'&&!s.gone&&s.mass<1.3&&s.body.position.y<.45&&s.body.velocity.length()<.8? [{x:s.body.position.x,z:s.body.position.z,id:i}]:[]),
    (i)=>{const s=items[i];if(!s||s.mode!=='loose'||s.gone)return false;s.mode='rat';phys.removeBody(s.body);return true;},
    (i)=>{items[i].gone=true;scene.remove(items[i].mesh);},
    (i,x,z)=>{items[i].mesh.position.set(x,.15,z);},
    (i,x,z)=>{const s=items[i];if(s.mode!=='rat')return false;
     const firstRecovery=markRatRecovered(s);if(firstRecovery)save.cash+=5;
     {
      s.body.position.set(x,.28,z);s.body.velocity.setZero();s.body.angularVelocity.setZero();
      s.since=now+.12;s.mode='loose';phys.addBody(s.body);s.body.wakeUp();
     }
     persist();return firstRecovery;
    },msg);
  for(let i=deliveries.length-1;i>=0;i--){
   const entry=deliveries[i], fraction=Math.min(1,(now-entry.start)/.26);
   entry.s.mesh.position.copy(entry.from).lerp(entry.to,fraction).add(V(0,.35*Math.sin(fraction*Math.PI),0));
   if(fraction>=1){
    if(entry.material==='paper')emit('cardboard',paperTarget,.81,.94+Math.random()*.11);
    else emit(entry.s.mass>3?'bin_heavy':'bin_light',pressPos,entry.s.mass>3?1:.84,.94+Math.random()*.13);
    deliveries.splice(i,1);
   }
  }
  pets.update(clockDt,notifyPet,save.industry?4:save.depot?3:save.yard?2:1,emitPetCue);if(popupUntil&&now>=popupUntil){q('petNotice').hidden=true;popupUntil=0;}
  tickCartonAuto(clockDt);
  const paperDone=paperLine.update(clockDt,key=>emit(key,paperTarget,.61,1.18));
  if(paperDone.length){
   const beforeCash=save.cash;
   const valid=paperDone.filter(s=>s.material==='paper');
   const earnings=valid.reduce((n,s)=>n+s.value,0);
   for(const s of paperDone){s.gone=true;scene.remove(s.mesh);}
   save.cash+=earnings;save.sold+=valid.length;save.earnedPaper+=valid.length;recordLineOutput(valid);
   const bonus=valid.length?recordJob(save,0,valid.length):0;
   chargeMisSort(paperDone.length-valid.length);recordHallCombo(valid,paperDone.length-valid.length);recordHallProgress(valid.length);
   if(valid.length===paperDone.length){productionReceipt.record('Karton',save.cash-beforeCash,valid.length,now);emit('tick_2',paperTarget,.56,1.42);}
   persist();checkAchievements();
   if(valid.length)msg(bonus?'Auftrag erfüllt: +'+money(bonus)+' Bonus':'Kartonladung verkauft: +'+money(earnings));
  }
  if(save.depotPress)updateDepotPress(clockDt);
  if(save.collector)runFleetWithAudio(dt);else sound.robotFleet([]);
  if(save.helper){
   tryHelperSupply();
   const before=helper.load.length,hx=helper.root.position.x,hz=helper.root.position.z;
   helper.speedFactor=save.helperBoots?1.20:1;helper.handlingFactor=save.helperHandling?2:1;
   helper.update(dt,!!save.helperTask,pickForHelper,deliverForHelper,pos,helperCanWalk,(x,z)=>robots.every(b=>!b.root.visible||Math.hypot(x-b.point.x,z-b.point.z)>.93),
    (x,z)=>yardInside(x,z,!!save.yard,.35,!!save.depot,!!save.industry)&&obstacles.allows(x,z,.33,helper.root.position,helper.root));
   const h=helper.root.position,travel=Math.hypot(h.x-hx,h.z-hz);
   if(travel>.001&&travel<dt*6){
    helperFootMeters+=travel;
    if(helperFootMeters>=.65){
     helperFootMeters-=.65;helperFootIndex=(helperFootIndex+3)%8;
     emit(footSound(h.x,h.z,helperFootIndex),h,.42,1.06);
    }
   }
   if(before!==helper.load.length)persist();
  }
  if(save.belt)sorter.update(Math.min(.125,clockDt),s=>s.material==='paper'?depositPaper(s):deposit(s),()=>emit('tick_2',V(1.15,1,-8.68),.74,1.27));
  sound.belt(Math.max(sorter.moving?.15/(1+pos.distanceTo(BELT_IN)*.28):0,paperLine.running?.18/(1+pos.distanceTo(paperTarget)*.28):0));
  if(save.auto&&load.length&&!cycle&&!deliveries.some(d=>d.material==='metal')){autoWait-=clockDt;if(autoWait<=0)beginPress();}
  if(cycle){
   const old=elapsed/cycle;
   elapsed+=clockDt;const f=elapsed/cycle;
   posePress(f);
   if(old<.51&&f>=.51){
    emit('bin_heavy',pressPos,1.35,.68);
    if(load.some(s=>s.material==='metal'))impactAge=0;
   }
   if(elapsed>=cycle)finishPress();
  }else{jaw=1.99;if(pressBaleUntil&&now>=pressBaleUntil)clearPressBale();}
  animateHandles(clockDt);animateHandActions(clockDt);animateReach(clockDt);animateEquipment(clockDt);for(const fingers of gloveFingers)curlGloveDigits(fingers);connectArmSleeves();moveJaw(jaw);
  if(impactAge<.45){
   impactAge+=clockDt;
   sparks.forEach((m,i)=>{
    const t=impactAge;
    m.visible=t<.18+.014*i;
    if(!m.visible)return;
    const side=i%2?1:-1,vy=1.1+(i*7%9)*.24;
    m.position.set(side*(.24+(i%5)*.058+t*(.62+i*.052)),.86+vy*t-4.905*t*t,.68+save.size*.18+t*(1+i%4*.37));
    m.rotation.set(Math.atan2(9.81*t-vy,1.5),side*.55,0);
   });
  }
  const fill=cycle?(1.99-jaw)/1.024:volume/capacity();
  const signal=now<pressFault?0xff3825:cycle?0xffb722:now<pressResult||load.length?0x53ffbf:0x42586b;
  beacon.material=mat(signal);
  for(let i=0;i<lamps.length;i++)lamps[i].material=mat(i<Math.ceil(fill*7)||now<pressResult||now<pressFault?signal:0x1b3545);
  if(frameId++%4===0){
   checkBulkReceiving();
   const activeStock=liveStock();
   if(activeStock>=80||items.some(s=>!s.gone&&(s.roof||s.pileSupport))){
    let moved=0;
    for(const s of items){
     if(moved>=8)break;
     if(s.gone||s.mode!=='loose')continue;
     if(!s.roof&&!s.pileSupport&&activeStock-moved<80)continue;
     const {x,y,z}=s.body.position;
     if(s.roof&&(x< -31||x> -9||z< -8||z>20)){s.roof=false;continue;}
     if(s.body.velocity.lengthSquared()>(s.roof?.72:.11))continue;
     // The walking surface is smoothed around the player's feet. Use actual
     // contact underneath the rotated load, especially for large housings.
     if(s.body.aabbNeedsUpdate)s.body.updateAABB();
     if(s.body.aabb.lowerBound.y>(s.pileSupport??0)+.035)continue;
     if(s.roof&&slideFromEdge(s))continue;
     // Flagged loot retains its real body and value; compressed pile kinds cannot store this bonus.
     if(s.rare||s.ratRecovered||s.sack)continue;
     if(!bulkPile.settle(s.kind,x,z,new T.Quaternion().copy(s.body.quaternion as any),y))continue;
     retiredSlots.push(items.indexOf(s));
     s.gone=true;scene.remove(s.mesh);phys.removeBody(s.body);moved++;
    }
   }
   if(save.industry&&!save.craneDone&&steelCount()>=3){
    save.craneDone=1;persist();msg('Kranprobe geschafft: Drei Stahlteile liegen im Stahlfeld.');
   }
   hudDirty=true;
  }
  } // bounded simulation substeps
  if(hudDirty)hud();
  updateOutdoorVoices();
  if(now>=nextShiftSave){nextShiftSave=now+2.2;persist();}
 }
 if(!running||paused()){sound.wheels(0);sound.drive(0,false);sound.rigMotion(0,0,0);sound.robotFleet([]);sound.belt(0);sound.weather(0,false);}
 if(redUntil){
  const flash=q('missortFlash');
  if(now>=redUntil){redUntil=0;flash.hidden=true;flash.style.opacity='';}
  else flash.style.opacity=String(Math.min(.90,(redUntil-now)*3.15));
 }
 terminalView.tick(elapsedSeconds,camera);
 if(terminalPanel){const opacity=terminalView.panelOpacity;terminalPanel.style.opacity=String(opacity);terminalPanel.style.pointerEvents=opacity>=.999?'':'none';}
 const sight=reveal.active?exitCam.position:terminalView.active?terminalView.camera.position:camera.position,sightX=sight.x;
 const skyEnd=save.depot?45.5:22.0;
 const clearSky=save.yard?T.MathUtils.smoothstep(sightX,8.7,12.0)*(1-T.MathUtils.smoothstep(sightX,skyEnd,skyEnd+3.8)):0;
 (scene.background as T.Color).copy(regularSky).lerp(yardSky,clearSky).lerp(industrySky,save.industry?T.MathUtils.smoothstep(sightX,46.5,50.5):0);
 const outdoors=sectorAt(sight.x,sight.z);
 if(running&&!paused()&&outdoors)campusAmbient[outdoors.code.charCodeAt(0)-65]?.(now);
 if(outdoors)(scene.background as T.Color).copy(yardSky);
 const fog=scene.fog as T.Fog;
 fog.near=outdoors?43:33;fog.far=outdoors?79:68;
 fog.color.copy(scene.background as T.Color);
 const cursor=buildingBelt&&!paused()?buildCursor():null;
 if(!cursor){builtBelts.markEnd(null);q('beltRoute').hidden=true;if(beltPlan)updateBeltPlan(false);}
 builtBelts.preview(cursor,!!cursor&&validBuild(cursor)&&save.beltKits>=beltCost(cursor)&&!builtBelts.has(cursor));
 shadeLoose?.(items,types);
 bulkPile.sync(reveal.active?exitCam.position:terminalView.active?terminalView.camera.position:vehicleView().position,paused()?0:Math.min(elapsedSeconds,.5));
 updateSelection();
 if(crane.working||clawActive){
  const machine=clawActive??crane;
  craneCam.aspect=camera.aspect;craneCam.fov=79;craneCam.updateProjectionMatrix();
  const usedCamera=vehicleView();renderWorld(usedCamera);
  const {target,top}=contact(machine),cross=q('cross');
  const point=V(machine.x,machine.load?.mesh.position.y??(target?top:.08),machine.z).project(usedCamera);
  cross.hidden=point.z>1||point.z< -1||Math.abs(point.x)>1||Math.abs(point.y)>1;
  cross.style.left=(50+point.x*50)+'%';cross.style.top=(50-point.y*50)+'%';
  cross.setAttribute('data-grab',target||machine.load?'yes':'no');
 }
 else if(reveal.active){exitCam.aspect=camera.aspect;exitCam.updateProjectionMatrix();renderWorld(exitCam);}
 else {
  if(terminalView.active){const visible=viewmodel.visible;viewmodel.visible=false;try{renderWorld(terminalView.camera);}finally{viewmodel.visible=visible;}}
  else {
   const view=vehicleView();renderWorld(view);
   if(view===walkCameras.camera){
    const cross=q('cross');
    if(walkingOrbit())cross.hidden=true;
    else{const p=camera.position.clone().addScaledVector(forward(),walkFocusDistance).project(view);cross.hidden=p.z< -1||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1;cross.style.left=(50+p.x*50)+'%';cross.style.top=(50-p.y*50)+'%';}
   }
  }
 }
}
const savedPose=(p:T.Vector3,angle:number):Pose=>[p.x,p.z,angle];
function captureShift():Shift{
 const rows:ItemRow[]=[], roofRows:number[]=[], autoRows:number[]=[], forkRows:number[]=[], builtRows:number[]=[], manualRows:number[]=[],rareRows:[number,1|2][]=[], ratRecoveryRows:number[]=[], sackRows:[number,VacuumCounts][]=[], seen=new Set<Scrap>();
 const take=(owner:Owner,list:Iterable<Scrap>)=>{
  for(const s of list){
   if(s.gone||seen.has(s))continue;
   seen.add(s);
   const p=(owner==='loose'&&s.mode!=='rat')||owner==='buffer'?s.body.position:s.mesh.position;
   const row:ItemRow=[owner,s.kind,p.x,p.y,p.z];
   if(owner==='hand')row.push(s.hand??0);
   if(owner==='collector')row.push(robots.find(b=>b.cargo.includes(s))?.id??0);
   if(owner==='loose'&&(s.mode==='loose'||s.mode==='dockPress')){
    const v=s.body.velocity,q=s.body.quaternion;const fly=p.y>1.15;
    row.push(fly?v.x:0,fly?v.y:0,fly?v.z:0,q.x,q.y,q.z,q.w);
    if(s.roof){const w=s.body.angularVelocity;row.push(...[w.x,w.y,w.z].map(v=>T.MathUtils.clamp(v,-95,95)));}
   }
   if(s.roof&&owner==='loose')roofRows.push(rows.length);
   if(s.auto)autoRows.push(rows.length);
   if(s.directSorted&&!s.auto&&(owner==='press'||owner==='paper'))manualRows.push(rows.length);
   if(s.rare)rareRows.push([rows.length,s.rare]);
   if(s.ratRecovered)ratRecoveryRows.push(rows.length);
   if(s.sack)sackRows.push([rows.length,[...s.sack] as VacuumCounts]);
   if(s.auto&&s.forkRouted)forkRows.push(rows.length);
   if(s.auto&&s.builtRouted)builtRows.push(rows.length);
   rows.push(row);
  }
 };
 // Each physical piece has exactly one owner, even inside a transfer event.
 take('press',load.filter(s=>s.mode==='inbin'));take('paper',paperLine.load.filter(s=>s.mode==='inbin'));
 take('cart',cart.cargo.filter(s=>s.mode==='cart'));take('utility',utility.cargo.filter(s=>s.mode==='utility'));
 if(carLoad)take('carPress',[carLoad]);
 take('industryFiber',fiberLine.queue);take('industryPlastic',plasticLine.queue);
 take('depotPress',depotPress.queue.filter(s=>s.mode==='depotPress'));
 for(const bot of robots)take('collector',bot.cargo);
 take('helper',helper.load);
 for(const buffer of beltBuffers.values())take('buffer',buffer.queue);
 take('hand',held);
 take('sorter',sorter.queue.map(e=>e.item).filter(s=>s.mode==='belt'));take('loose',items);
 return {v:1,vacuum:{mode:vacuum.mode,counts:[...vacuum.counts] as VacuumCounts},sackRows,pet:pets.snapshot(),pressDuration:cycle||undefined,pressProgress:cycle?elapsed/cycle:undefined,
   paperElapsed:paperLine.running?paperLine.elapsed:undefined,
   sorterProgress:sorter.queue.filter(e=>!e.item.gone&&e.item.mode==='belt').map(e=>e.t),
   fiberProgress:fiberLine.running?fiberLine.progress:undefined,plasticProgress:plasticLine.running?plasticLine.progress:undefined,
   carProgress:carLoad&&carTime>0?carTime/CAR_CYCLE:undefined,depotProgress:depotPress.running?depotPress.progress:undefined,roofRows,robots:save.collector?robots.map(b=>savedPose(b.point,b.cart.rotation.y)):[],rigs:[crane.pose(),bulkLoader.pose(),bulkReceiver.pose()],bedPose:utility.bedPose,bedRotation:utility.bedRotation,depotWait:Math.max(0,depotReady-now),items:rows,autoRows,forkRows,builtRows,manualRows,rareRows,ratRecoveryRows,helperProgress:save.helper?helper.progress:undefined,yardWait:yardArrival.remaining(now),belts:builtBelts.data,pile:bulkPile.encoded,pileLayout:bulkPile.layout,chutePending,chuteWait:Math.max(0,intake.cooldownUntil-now),player:savedPose(pos,yaw),cart:savedPose(cart.root.position,cart.root.rotation.y),
   utility:savedPose(utility.model.position,utility.model.rotation.y),paperCycle:paperLine.running,pressWait:Math.max(0,autoWait),cartTour:fullCartTour,industryWait:Math.max(0,industryReady-now),xlWait:Math.max(0,xlReadyAt-now),
   tablet:save.tablet?(tabletHeld&&tabletFloor(pos.x,pos.z)?savedPose(pos,yaw):savedPose(groundTablet.position,groundTablet.rotation.y)):undefined};
}
function resumeShift(data:Shift){
 if(data.rigs)[crane,bulkLoader,bulkReceiver].forEach((rig,i)=>{
  const p=data.rigs![i];
  if(i<2&&productionLayout.industry&&typeof priorProduction?.industry!=='boolean'){
   const before=i===0?INDUSTRY_OLD.crane:{x:INDUSTRY_OLD.sofa.x-3.2,z:INDUSTRY_OLD.sofa.z};
   const after=i===0?INDUSTRY_NEW.crane:{x:INDUSTRY_NEW.sofa.x-3.2,z:INDUSTRY_NEW.sofa.z};
   if(Math.hypot(p[0]-before.x,p[1]-before.z)<1.5){rig.restore([p[0]+after.x-before.x,p[1]+after.z-before.z,p[2],p[3],p[4]],craneClear);return;}
  }
  if(i===2&&productionLayout.bulk&&!priorProduction&&Math.hypot(p[0]-(BULK_LEGACY.home.x-3.2),p[1]-BULK_LEGACY.home.z)<1.5)rig.restore([p[0]+BULK_PRODUCTION.home.x-BULK_LEGACY.home.x,p[1]+BULK_PRODUCTION.home.z-BULK_LEGACY.home.z,p[2],p[3],p[4]],craneClear);
  else rig.restore(p,craneClear);
 });
 utility.bedPose=data.bedPose;utility.bedRotation=data.bedRotation;depotReady=now+(data.depotWait??0);
 autoWait=data.pressWait??0;
 yardArrival.restore(now,data.yardWait??0);
 xlReadyAt=data.xlWait??0;industryReady=data.industryWait??0;chutePending=data.chutePending??0;intake.cooldownUntil=now+(data.chuteWait??0);
 const restorePose=(target:T.Vector3,p:Pose,allowed:(x:number,z:number)=>boolean)=>{
  if(!allowed(p[0],p[1]))return false;
  target.set(p[0],0,p[1]);return true;
 };
 if(restorePose(pos,data.player,(x,z)=>yardInside(x,z,!!save.yard,0,!!save.depot,!!save.industry)||parkServiceConflict(x,z,.245)))yaw=data.player[2];
 if(save.tablet&&data.tablet&&restorePose(groundTablet.position,data.tablet,(x,z)=>tabletFloor(x,z)||parkServiceConflict(x,z,.12)))groundTablet.rotation.y=data.tablet[2];
 if(save.cart&&restorePose(cart.root.position,data.cart,(x,z)=>cartSpace(x,z,data.cart[2])))cart.root.rotation.y=data.cart[2];
 if(save.utility&&restorePose(utility.model.position,data.utility,vanSpace))utility.model.rotation.y=data.utility[2];
 if(save.helper)helper.restoreProgress(data.helperProgress??0);
 if(data.pile!==undefined)bulkPile.restore(data.pile,data.pileLayout);
 if(save.collector)data.robots?.forEach(([x,z,yaw],i)=>robots[i]?.position(x,z,yaw,bulkPile.height(x,z)));
 obstacles.sync();
 if(save.bandbau){for(const cell of data.belts??[])if(validBuild(cell,true))builtBelts.add(cell);fitObstacles();}
 let sorterIndex=0;
 const autoRows=new Set(data.autoRows??[]), forkRows=new Set(data.forkRows??[]), ownRows=new Set(data.builtRows??[]),manualRows=new Set(data.manualRows??[]),rareRows=new Map(data.rareRows??[]), ratRecoveryRows=new Set(data.ratRecoveryRows??[]), sacks=new Map(data.sackRows??[]);
 for(const [i,row] of data.items.entries()){
  let [owner,type,x,y,z,vx,vy,vz,qx,qy,qz,qw,wx,wy,wz]=row;
  if(!priorRamps&&owner==='loose'&&type<8){const d=docks.find(d=>d.relocated&&Math.abs(x-d.legacyX)<2.17&&Math.abs(z-d.legacyZ)<2.04&&y>=-.1&&y<1.4);if(d){x+=d.x-d.legacyX;z+=d.z-d.legacyZ;}}
  if(productionLayout.industry&&typeof priorProduction?.industry!=='boolean'&&owner==='loose'&&isWreck(type)&&Math.hypot(x-INDUSTRY_OLD.car.x,z-INDUSTRY_OLD.car.z)<.92){x+=INDUSTRY_NEW.car.x-INDUSTRY_OLD.car.x;z+=INDUSTRY_NEW.car.z-INDUSTRY_OLD.car.z;}
  if(!priorProduction&&productionLayout.bulk&&owner==='loose'&&isBulky(type)&&Math.abs(x-BULK_LEGACY.receiving.x)<1.38&&Math.abs(z-BULK_LEGACY.receiving.z)<.87){x+=BULK_PRODUCTION.receiving.x-BULK_LEGACY.receiving.x;z+=BULK_PRODUCTION.receiving.z-BULK_LEGACY.receiving.z;}
  const safe=yardInside(x,z,!!save.yard,0,!!save.depot,!!save.industry)||owner==='loose'&&parkServiceConflict(x,z,0);
  const s=spawn(type,safe?x:1.5,safe?z:3.7,Math.max(.28,Math.min(HALL.height-.45,y)));
  const sack=sacks.get(i);if(type===VACUUM_SACK_KIND&&sack)setSackContents(s,sack);
  s.roof=data.roofRows?.includes(i);s.auto=autoRows.has(i);const rare=rareRows.get(i);if(rare)markRare(s,rare);if(ratRecoveryRows.has(i))markRatRecovered(s);
  s.forkRouted=s.auto&&forkRows.has(i);
  if(safe&&owner==='loose'){
   if(vx!==undefined&&vy!==undefined&&vz!==undefined)s.body.velocity.set(vx,vy,vz);
   if(s.roof&&wx!==undefined&&wy!==undefined&&wz!==undefined)s.body.angularVelocity.set(wx,wy,wz);
   if(qx!==undefined&&qy!==undefined&&qz!==undefined&&qw!==undefined&&Math.hypot(qx,qy,qz,qw)>.5){
    s.body.quaternion.set(qx,qy,qz,qw);s.body.quaternion.normalize();s.mesh.quaternion.copy(s.body.quaternion as any);
   }
  }
  if(owner==='loose'){
   s.body.aabbNeedsUpdate=true;
   // Legacy flights saved inside the former high outlet emerge below the
   // new visible lip, preserving item identity and its saved velocity.
   if(s.roof&&Math.hypot(s.body.position.x-CHUTE.x,s.body.position.z-CHUTE.z)<2.2){
    s.body.updateAABB();
    if(s.body.aabb.upperBound.y>CHUTE_MOUTH.y-.085)alignRoofMouth(s,(i%5)*.08);
   }
   if(save.industry){
    const b=s.body;b.updateAABB();const lo=b.aabb.lowerBound,hi=b.aabb.upperBound;
    const px=(hi.x+lo.x)/2,pz=(hi.z+lo.z)/2,rx=(hi.x-lo.x)/2,rz=(hi.z-lo.z)/2;
    if(parkServiceConflict(px,pz,rx,rz,lo.y,hi.y)){
     const pad=Math.max(rx,rz);looseContacts.refresh(items);
     const to=parkServiceEscape(px,pz,pad,(x,z)=>yardInside(x,z,!!save.yard,pad,!!save.depot,!!save.industry)&&obstacles.allows(x,z,pad)&&looseContacts.allows(x,z,pad,lo.y,hi.y,0,undefined,b));
     if(to){b.position.x+=to.x-px;b.position.z+=to.z-pz;b.previousPosition.copy(b.position);b.aabbNeedsUpdate=true;}
    }
   }
   clearSurfaces(s);s.mesh.position.copy(s.body.position as any);
  }
  if(owner==='hand'&&canGrab()&&s.mass<=2&&s.volume<=(held.length?1:2)){
   takeInHand(s,true,vx===0||vx===1?vx:held.length?0:1);
  }else if(owner==='press'&&fitsMetal(s,true)&&volume+s.volume<=capacity()){
   load.push(s);volume+=s.volume;s.mode='inbin';arrangePress();
  }else if(owner==='paper'&&fitsPaper(s,true)){
   const slot=paperLine.put(s);if(slot){s.mode='inbin';s.mesh.position.copy(slot);}
  }else if(owner==='depotPress'&&save.depotPress&&restoreDepotMetal(s,s.material!=='metal')){
   // The active cycle is restored below after the complete queue is rebuilt.
  }else if(owner==='industryFiber'&&save.industry&&restoreResidue(fiberLine,s)){
   // The active cycle is restored below after the complete queue is rebuilt.
  }else if(owner==='industryPlastic'&&save.industry&&restoreResidue(plasticLine,s)){
  }else if(owner==='carPress'&&save.carPress&&isWreck(s.kind)&&!carLoad){
   carLoad=s;s.mode='carPress';positionCarLoad(s);
  }else if(owner==='cart'&&save.cart&&cart.receive(s))s.mode='cart';
  else if(owner==='utility'&&save.utility&&utility.receive(s))s.mode='utility';
  else if(owner==='collector'&&save.collector){
   // The load was stored directly above its carrier. Legacy saves had only one.
   const d=(b:SmallCollector<Scrap>)=>Math.hypot(b.point.x-x,b.point.z-z);
   const assigned=vx===undefined?undefined:robots[vx];
   const bot=assigned??robots.filter(b=>!b.full).sort((a,b)=>d(a)-d(b))[0];
   if(bot?.restore(s)){s.mode='collector';s.auto=true;}
  }
  else if(owner==='helper'&&save.helper&&helperCompatible(s)&&(!helper.cargo||(save.helperRack&&helper.load.length===1&&helper.cargo.volume===1&&s.volume===1))){s.mode='helper';s.auto=true;helper.restoreCargo(s);}
  else if(owner==='buffer'&&safe){const cell=builtBelts.at(x,z);if(cell)storeBuffered(cell,s);}
  else if(owner==='sorter'&&save.belt&&sorter.restore(s,data.sorterProgress?.[sorterIndex++]))s.mode='belt';
  if(s.mode!=='loose'&&s.mode!=='hand')phys.removeBody(s.body);
  s.builtRouted=!!(s.auto&&ownRows.has(i)&&(s.mode==='inbin'||s.mode==='belt'));
  s.directSorted=s.mode==='inbin'&&!s.auto&&manualRows.has(i);
 }
 if(data.fiberProgress!==undefined&&fiberLine.restoreProgress(data.fiberProgress))fiberLine.update(0);
 if(data.plasticProgress!==undefined&&plasticLine.restoreProgress(data.plasticProgress))plasticLine.update(0);
 if(carLoad&&data.carProgress!==undefined){
  carTime=Math.max(.001,data.carProgress*CAR_CYCLE);tickCarPress(0);
 }
 if(data.depotProgress!==undefined)depotPress.restoreProgress(data.depotProgress);
 if(data.paperCycle&&paperLine.start(false)){
  paperLine.elapsed=data.paperElapsed??0;
  paperLine.update(0);
 }
 if(load.length&&data.pressDuration&&data.pressProgress!==undefined){
  cycle=data.pressDuration;elapsed=cycle*data.pressProgress;autoWait=0;
  // During retraction the load stays compressed at the deepest stroke.
  posePress(data.pressProgress);moveJaw(jaw);
 }
 if(!held.length)pets.restore(data.pet,save.industry?4:save.depot?3:save.yard?2:1);
 if(paperLine.load.some(s=>s.material!=='paper'))cartonReadyIn=3;
 if(load.some(s=>s.material!=='metal')&&!autoWait)autoWait=3;
 chutePending=Math.min(chutePending,Math.max(0,FLOOR_LIMIT-bulkPile.total-liveStock()));
 pos.y=bulkPile.height(pos.x,pos.z);
 groundTablet.position.y=bulkPile.height(groundTablet.position.x,groundTablet.position.z);
 cart.sync();utility.sync();fullCartTour=data.cartTour&&cart.cargo.length>0;
}
if(previousShift)resumeShift(previousShift);else{starterStock();bulkPile.addMixed(START_TOTAL-liveStock());if(PLAYTEST)seedIndustry();}
if(!save.rareInitial){
 const candidates=items.filter(s=>!s.gone&&s.mode==='loose'&&s.kind===2&&s.body.position.x<-13&&s.body.position.z>-5);
 candidates.sort((a,b)=>Math.hypot(a.body.position.x+20,a.body.position.z-6)-Math.hypot(b.body.position.x+20,b.body.position.z-6));
 for(const s of candidates.slice(0,2))markRare(s);
 save.rareInitial=1;
}
save.heapPeak=Math.min(10000,save.heapPeak);save.heapStage=Math.min(4,save.heapStage);observeHeap(save,bulkPile.total);
initializeSortingShift(save,bulkPile.total+inHall()+chutePending,!!save.auto);save.sortCombo=Math.min(15,save.sortCombo);save.sortComboPaidShift=Math.min(3,save.sortComboPaidShift);
if(roadFleet?.model.visible){fitObstacles();looseContacts.refresh(items);restoreRoadFleet();syncParkedFleet();autoFleet?.align(empire.autoRemaining,!!save.industry&&empire.autoRoute);dispatchFleet?.align(empire.driverJob);dispatchFleet2?.align(empire.secondDriverJob);fitObstacles();repairRoadPlayerPose();parkDefaultUtilityForRoadFleet();}
repairParkServicePlayerPose();

if(save.trapCrafted&&previousTrap&&typeof previousTrap==='object'){const t=previousTrap as {x:number,z:number,yaw:number};if([t.x,t.z,t.yaw].every(Number.isFinite)&&trapFloor(t.x,t.z))rats.placeTrap(t.x,t.z,t.yaw);}
if(held.length||mag.length||pets.carrying)toolInventory.clearSelection();else {tool=toolInventory.selectedTool==='magnet';tabletHeld=toolInventory.selectedTool==='tablet';device.visible=tool;showTablet();}
equipmentMotion.reset(selectedEquipment());animateEquipment(0);
camera.position.copy(pos).add(V(0,1.66,0));camera.rotation.set(pitch,yaw,0,'YXZ');
if(PLAYTEST){
 const target=(label:string,point:T.Vector3,distance?:number):QATarget=>({label,point:()=>point.clone(),distance});
 const destinations:QATarget[]=[
  target('Starthalle',V(-7,1.3,5)),target('Anlieferhof',V(18,1,6.85)),target('Anlieferhof · Bestellpult',yardReceiving),...freightHubs.map(h=>target(h.b.name,h.panel)),target('Umschlaglager',V(40,1,6.85)),target('Industriehof',V(114,1,7.5)),
  target('Metallpresse',pressPos),target('Kartonpresse',paperTarget),target('Dachtrichter',intakeTarget),target('Trichterautomatik',roofAutoTarget),
  target('Kartonautomatik',cartonControl),target('Sortierband',BELT_IN),target('Werkbank',benchTarget),target('Helfer',helperPanel),target('Sammler',collectorPanel),
  target('Lagerpresse',depotMachine),target('Kfz-Presse',carPanel),target('Magnetkran',cranePanel,4.5),target('Krallenkran Beladung',bulkLoader.panel,4.5),
  target('Krallenkran Entladung',bulkReceiver.panel,4.5),target('Kunststoffanlage',plasticLine.point),target('Faseranlage',fiberLine.point),
  target('Sortierspiel',miniPanel),target('Fahrzeugwechsel',roadEnabled()?roadUtilityPanel:fleetPanel),target('Industrieaufträge',industrialJobs),
  {label:'Rollwagen',point:()=>cart.root.position.clone().add(V(0,.8,0)),distance:3.3},{label:'Transporter / Pickup',point:()=>utility.model.position.clone().add(V(0,1,0)),distance:4.5},
  ...lines.map(l=>target(l.dock.label+' · '+l.name,V(l.dock.x,1,l.dock.z))),
  ...terminals.map((t,i)=>target('Terminal '+(i+1),t.center)),target('Fuhrpark C',V(ROAD_DISPATCH.x,1.1,ROAD_DISPATCH.z)),target('Fahrer-Depot',V(DRIVER_DEPOT.x,1,DRIVER_DEPOT.z)),target('Fahrer-Depot 2',V(DRIVER_DEPOT_2.x,1,DRIVER_DEPOT_2.z)),...CUSTOMER_SITES.map(s=>target(s.name,V(s.x,1,s.z))),target('Außenlager · Pult',V(SATELLITE_PANEL.x,1,SATELLITE_PANEL.z)),target('Park Fahrzeugservice · Pult',V(PARK_SERVICE_PANEL.x,1,PARK_SERVICE_PANEL.z)),target('Park Fahrzeugservice · Servicebucht',V(PARK_SERVICE_BAY.x,1,PARK_SERVICE_BAY.z)),target('Park Fuhrpark · Wechselpult',V(PARK_FLEET_PANEL.x,1,PARK_FLEET_PANEL.z)),target('Park Autoverwertung · Entladebucht',V(PARK_WRECK_BAY.x,1,PARK_WRECK_BAY.z)),target('Park Holzverwertung · Entladebucht',V(PARK_WOOD_BAY.x,1,PARK_WOOD_BAY.z)),target('Park Holzverwertung · Pult',V(PARK_WOOD.x,1,PARK_WOOD.z)),target('Werksfahrer · Stellplatz',V(SHUTTLE_BERTH.x,1,SHUTTLE_BERTH.z)),target('Park Waage · Entladebucht',V(PARK_DROP.x,1,PARK_DROP.z)),target('Park Lager · Ladebucht',V(PARK_STORAGE_BAY.x,1,PARK_STORAGE_BAY.z)),target('Park Sortierzentrum · Entladebucht',V(PARK_SORT_BAY.x,1,PARK_SORT_BAY.z)),...plantMaterials.map(m=>target('Park '+PLANTS[m].name+' · Entladebucht',V(PARK_PLANTS[m].bay.x,1,PARK_PLANTS[m].bay.z))),...Object.entries(STOCK_BAYS).map(([id,b])=>target('Park '+id+' · Lagerfracht-Bucht',V(b.x,1,b.z))),...PARK_PLOTS.map(p=>target('Park '+p.id+' · '+p.name,V(p.entry.x,1.3,p.entry.z)))
 ];
 qa=new PlaytestQA({
  eligible:()=>running&&!paused(),targets:destinations,camera,scene,
  open:()=>{qaSession=true;q('playtestBadge').textContent='QA · NICHT GESPEICHERT';clearInput();releasePointerLock();sound.wheels(0);sound.drive(0,false);sound.rigMotion(0,0,0);sound.robotFleet([]);sound.belt(0);sound.weather(0,false);},
  close:()=>{menuFrameDirty=true;resumeGameplayLook();},
  teleport:(at,distance=1.65)=>{
   if(activeRig()||utility.driving||roadDriving()||cart.pushing||buildingBelt||!running)return false;
   obstacles.sync();looseContacts.refresh(items);
   // Test true collision and yard bounds at the destination, never force a
   // player inside a machine, locked wall or tall pile.
   for(let radius=distance;radius<=8;radius+=.55)for(let i=0;i<24;i++){
    const angle=i*Math.PI/12,x=at.x+Math.sin(angle)*radius,z=at.z+Math.cos(angle)*radius;
    if(!yardInside(x,z,!!save.yard,.30,!!save.depot,!!save.industry)||bulkPile.height(x,z)>.12||
       !obstacles.allowsAtHeight(x,z,.30,0,1.8,0)||!looseContacts.allows(x,z,.30,0,1.8,0))continue;
    pos.set(x,0,z);airborne=false;verticalSpeed=0;clearInput();yaw=Math.atan2(x-at.x,z-at.z);pitch=Math.atan2(at.y-1.66,radius);
    camera.position.copy(pos).add(V(0,1.66,0));camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();bulkPile.sync(camera.position);return true;
   }
   return false;
  },
  scrap:n=>{
   const liveLoose=items.filter(s=>!s.gone&&s.mode==='loose').length;
   const desired=Math.max(0,Math.min(n-liveLoose,FLOOR_LIMIT-liveStock()-chutePending));
   if(desired<bulkPile.total)bulkPile.restore(bulkPile.encoded.split('|').map(()=> '').join('|'));
   bulkPile.addMixed(Math.max(0,desired-bulkPile.total));bulkPile.sync(camera.position);
   return bulkPile.total+liveLoose;
  },
  count:()=>bulkPile.total+items.filter(s=>!s.gone&&s.mode==='loose').length,
  boxes:()=>Array.from(new Set([...phys.bodies,...obstacles.elevatedBodies().map(b=>b.body)])).flatMap(b=>cannonBoxes(b)),
  settings:()=>({renderer:renderer instanceof SimpleRenderer?'Canvas2D':'WebGL',width:renderer.domElement.width,height:renderer.domElement.height}),
  render:view=>{
   // Reset the base sky for previews, matching the regular frame path.
   (scene.background as T.Color).copy(sectorAt(view.position.x,view.position.z)?yardSky:regularSky);
   bulkPile.sync(view.position,0);renderWorld(view);
   const info=renderer instanceof SimpleRenderer?null:renderer.info.render;
   return {drawCalls:info?.calls??null,triangles:info?.triangles??null};
  }
 });
}
// Paint one real scene frame behind the loading screen. This uploads the
// initial visible meshes and warms their renderer programs before the player moves.
requestAnimationFrame(()=>{
 try{
  q('startupStatus').textContent='Startszene wird vorbereitet …';
  bulkPile.sync(camera.position);
  refreshMeters();renderWorld(camera);
  menuFrameDirty=false;
 }catch(error){
  console.error(error);
  q('startupStatus').textContent='Die Startszene konnte nicht geladen werden.';
  q('startupProgress').hidden=true;q('startupRetry').hidden=false;return;
 }
 requestAnimationFrame(at=>{
  sound.prefetch();
  worldReady=true;prev=at;
  q('overlay').hidden=false;q('game').inert=false;q('startup').hidden=true;
  if(typeof dispatchEvent==='function')dispatchEvent(new Event('recycling-ready'));
  requestAnimationFrame(frame);
 });
});
