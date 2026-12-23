import * as T from 'three';
import {Kit,navy,ivory,gold,blue} from './enamel';

// Front is local -Z. The load plane, driver sight line and wheel pivots stay free.
export function vanGrille(parent:T.Group){
 const k=new Kit();
 k.add('case',0,.612,-1.236,.83,.23,.068,navy);
 for(const y of [.565,.63,.695])k.add('strip',0,y,-1.271,.66,.022,.02,0x9cbfd3);
 for(const side of [-1,1]){
  k.add('pin',side*.523,.63,-1.223,.208,.082,.208,navy,Math.PI/2);
  k.add('pin',side*.523,.63,-1.268,.153,.024,.153,ivory,Math.PI/2);
 }
 k.finish(parent,'Transporter · Kühler');
}
export function workerPPE(torso:T.Group){
 const k=new Kit();
 for(const side of [-1,1]){
  const x=side*.055;
  k.add('pad',x,1.696,-.124,.103,.087,.04,navy);
  k.add('pad',x,1.696,-.142,.086,.068,.021,0x5ebecf);
  k.add('cap',x,1.694,-.153,.039,.052,.017,0x142b44);
  k.add('cap',x-.007,1.705,-.162,.012,.014,.006,ivory);
  k.add('strip',side*.112,1.696,-.04,.017,.028,.154,navy);
  k.add('pin',side*.128,1.673,.009,.119,.042,.119,navy,0,Math.PI/2);
  k.add('pin',side*.15,1.673,.009,.083,.018,.083,gold,0,Math.PI/2);
 }
 k.add('cap',0,1.81,0,.319,.15,.319,gold);
 k.add('pad',0,1.821,-.158,.087,.057,.026,navy);
 k.add('strip',0,1.821,-.173,.05,.014,.008,ivory);
 k.finish(torso,'Hofhelfer · Visier und Gehörschutz');
}
export function scanner(frame:T.Group){
 const k=new Kit();
 k.add('pad',0,.425,-.537,.58,.147,.089,navy);
 for(const s of [-1,1]){
  k.add('pin',s*.153,.43,-.58,.113,.024,.113,blue,Math.PI/2);
  k.add('pin',s*.153,.43,-.595,.079,.011,.079,0x96f9ff,Math.PI/2);
  k.add('pad',s*.345,.294,-.583,.086,.079,.023,gold);
 }
 k.finish(frame,'Sammler · Stereosensor');
}

// External views only. Keep the original width, roof line, bonnet and rear plane.
export function cabShell(group:T.Group,make:Parameters<typeof import('./enamel').mould>[0],pickup:boolean){
 const c=pickup?0x10ac9f:0xffa41b;
 const roof=pickup?1.64:1.79,front=pickup?-1.284:-1.28,rear=pickup?.136:.21;
 const nose=pickup?-.52:-.99;
 const glass=0x275277;
 const middle=(nose+rear)/2,depth=rear-nose;
 make(group,0,.692,(front+rear+.07)/2,1.49,.424,rear-front-.07,c);
 make(group,0,.494,front+.058,1.452,.132,.116,navy);
 make(group,0,.877,(nose+front)/2,1.408,.128,nose-front,c);
 make(group,0,(roof+.758)/2,middle,1.336,roof-.95,depth,glass);
 make(group,0,roof-.086,middle-.048,1.455,.172,depth+.096,c);
 for(const s of [-1,1]){
  for(const z of [nose+.035,rear-.068])make(group,s*.629,(roof+.80)/2,z,.112,roof-.916,.131,c);
  make(group,s*.684,(roof+.80)/2,rear-.258,.033,roof-.951,.037,navy);
  make(group,s*.669,(roof+.84)/2,middle,.023,.046,depth-.16,0x3782a6);
  make(group,s*.728,.786,rear-.236,.034,.047,.187,navy);
  make(group,s*.712,.99,nose+.056,.066,.113,.17,navy);
 }
 vanGrille(group);
}
