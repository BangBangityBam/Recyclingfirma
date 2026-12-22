// Small original SVG drawings. Coordinates share a 96 by 76 view box.
const orange='#ff903e',gold='#ffce48',ice='#d9f7ff',blue='#459af6',navy='#163854',mint='#42ddad',red='#ff6354';
const path=(d:string,fill:string)=>`<path d="${d}" fill="${fill}"/>`;
const rect=(x:number,y:number,w:number,h:number,fill:string,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const dot=(x:number,y:number,r:number,fill:string)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const wheel=(x:number,y:number)=>dot(x,y,8,navy)+dot(x,y,4,ice);
const box=(x:number,y:number)=>rect(x,y,23,20,orange)+rect(x+8,y,7,9,gold,0);
const bolt=path('M51 6L32 38H45L41 56L64 25H51L57 6Z',gold);
const belt=rect(9,45,78,18,navy,9)+[19,33,48,63,77].map(x=>dot(x,54,6,ice)).join('');
const press=rect(17,11,62,53,orange)+rect(25,22,46,34,navy)+rect(41,22,14,11,ice)+rect(28,31,40,9,gold)+rect(29,49,38,7,ice);
const hopper=path('M11 17H85L59 44V61L37 67V44Z',blue)+rect(7,12,82,10,ice)+path('M29 25L44 43V57','none');
const truck=(c:string)=>rect(7,34,52,21,c)+path('M56 19H74L88 38V55H56Z',c)+path('M62 25H72L81 38H62Z',ice)+wheel(24,56)+wheel(71,56);
const helper=rect(24,44,48,21,blue,9)+rect(31,18,34,33,'#ffb786',10)+path('M25 27Q26 5 48 5Q70 5 71 27Z',gold)+rect(20,22,56,7,orange)+dot(41,36,1.6,navy)+dot(55,36,1.6,navy);
const gate=(c:string,label:string)=>rect(13,23,70,40,c)+path('M6 24L48 6L90 24Z',ice)+rect(24,32,48,31,navy)+`<text x="48" y="56" font-family="sans-serif" font-weight="900" text-anchor="middle" stroke="none" fill="white" font-size="26">${label}</text>`;
const play=dot(73,50,16,mint)+path('M69 42L81 50L69 58Z',ice);
const fast=path('M45 36L57 48L45 60H57L69 48L57 36Z',gold)+path('M64 36L76 48L64 60H76L88 48L76 36Z',gold);
const drawings={
 magnet:path('M17 12H37V40A11 11 0 0 0 59 40V12H79V40A31 30 0 0 1 17 40Z',red)+rect(17,10,20,14,ice)+rect(59,10,20,14,ice)+path('M44 5L39 18H47L44 30L57 14H50L54 5Z',gold),
 size:hopper+path('M8 33L20 27V39ZM88 33L76 27V39Z',gold),
 speed:press+fast, auto:press+play,
 cart:rect(17,42,67,10,mint)+path('M22 41L15 15H6','none')+box(28,21)+box(51,21)+wheel(30,58)+wheel(72,58),
 trap:rect(12,18,72,43,ice)+dot(56,40,13,'#9596c9')+dot(46,33,7,'#f79caf')+dot(51,42,2,navy)+path('M22 21V60M33 21V60M66 21V60M76 21V60','none')+rect(9,12,78,9,gold),
 cartonAuto:belt+box(27,24)+play,yard:gate(mint,'A'),depot:gate(blue,'B'),industry:gate(orange,'C'),
 tablet:rect(14,10,68,55,navy,7)+rect(20,16,56,38,blue)+path('M27 44L39 35L49 39L67 23M55 23H67V34','none')+dot(48,60,3,ice),
 utility:truck(mint)+'<g transform="translate(1 6) scale(.66)">'+bolt+'</g>',pickup:truck(red),
 utilityBed:truck(gold)+path('M6 22L15 15V20H46V15L55 22L46 29V24H15V29Z',ice),
 depotPress:press+box(12,45),depotPressXL:press+rect(43,40,43,25,blue)+'<text x="50" y="59" font-family="sans-serif" stroke="none" font-weight="900" fill="white" font-size="19">XL</text>',
 chuteUpgrade:hopper+path('M8 24L48 4L88 24','none'),chuteAuto:hopper+play,
 carPress:press+'<g transform="translate(17 25) scale(.65)">'+truck(red)+'</g>',
 bulkLicense:rect(44,3,8,29,ice)+path('M41 21L15 38L24 63L33 66L26 43L48 34L70 43L63 66L72 63L81 38L55 21Z',gold)+dot(48,25,10,orange),
 helper,helperRack:helper+box(9,44)+box(64,44),
 collector:rect(19,48,58,18,navy,8)+rect(44,10,8,16,ice)+dot(48,9,6,red)+rect(12,20,72,36,gold,12)+rect(21,26,54,22,navy,9)+dot(36,37,5,mint)+dot(60,37,5,mint)+wheel(28,59)+wheel(68,59),
 bandbau:belt+path('M19 13L32 24L42 15L33 5Q52 4 51 22L76 43L65 54L40 31Q18 36 19 13Z',ice),
 miniUpgrade:belt+fast+path('M18 10L42 24L18 38Z',mint),belt:belt+box(15,24)+dot(61,32,12,blue)+dot(61,32,4,ice)
};
type Key=keyof typeof drawings;
export const categories=[
 {name:'Ausrüstung',keys:['magnet','trap','tablet','miniUpgrade']},
 {name:'Maschinen',keys:['size','speed','depotPress','depotPressXL','chuteUpgrade','carPress','belt','bandbau']},
 {name:'Automatik',keys:['auto','cartonAuto','chuteAuto','helper','helperRack','collector']},
 {name:'Transport',keys:['cart','utility','pickup','utilityBed','bulkLicense']},
 {name:'Hofausbau',keys:['yard','depot','industry']}
] satisfies {name:string,keys:Key[]}[];
export function upgradeArt(key:Key){
 return `<svg viewBox="0 0 96 76" width="96" height="76" aria-hidden="true" fill="none" stroke="#122e49" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="48" cy="64" rx="36" ry="6" stroke="none" fill="#143456" opacity=".17"/>${drawings[key]}</svg>`;
}
