// Off-spine working areas: the original small helper pickup remains usable,
// while bulk receiving and depot replenishment have their own yards.
export const LOGISTICS_BAYS=[
 {sector:'yard',name:'A · Warenannahme',rect:{x:24,z:-26,w:14,d:8},park:{x:31.4,z:-21.5},
  stock:{x:28.4,z:-22.9},panel:{x:35.2,z:-23.8},xl:{x:35.2,z:-21.3},approach:{x:31.4,z:-14.56}},
 {sector:'depot',name:'B · Laderampe',rect:{x:44,z:30,w:14,d:9},park:{x:51.4,z:34.5},
  stock:{x:48.4,z:33.1},panel:{x:55.2,z:36.8},xl:null,approach:{x:51.4,z:26.64}}
] as const;
export type LogisticsBay=typeof LOGISTICS_BAYS[number];
export function logisticsSlot(b:LogisticsBay,i:number){return {x:b.stock.x+(i%3)*.72,z:b.stock.z+Math.floor(i/3)*.70};}
export function inLogisticsBay(b:LogisticsBay,x:number,z:number){const r=b.rect;return x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d;}
export function logisticsStockNear(b:LogisticsBay,x:number,z:number){return x>=b.stock.x-.55&&x<=b.stock.x+2.05&&z>=b.stock.z-.55&&z<=b.stock.z+3.35;}
