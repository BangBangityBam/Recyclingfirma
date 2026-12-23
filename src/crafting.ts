// Recipes describe actual existing build/craft costs (no fake inventory).
export const TRAP_METAL=3;
export type CraftSave={trap:number;trapCrafted:number;trapPieces:number;craftMode:number;bandbau:number;benchPieces:number;beltKits:number};
export function craftedTrapMigration(raw:{trap?:unknown;trapCrafted?:unknown}){
 // Owners of the old purchased trap already possess the physical item.
 // New blueprint-only saves explicitly record 0; never silently grant it.
 return raw.trapCrafted===undefined?(raw.trap===1?1:0):raw.trapCrafted;
}
export function toolOwnership<T extends {trap:number;trapCrafted:number}>(s:T){return {...s,trap:s.trap&&s.trapCrafted?1:0};}
export function trapAvailable(s:CraftSave){return !!s.trap&&!s.trapCrafted;}
export function benchRecipe(s:CraftSave):'trap'|'belt'{
 return trapAvailable(s)&&(s.craftMode===1||!s.bandbau)?'trap':'belt';
}
export function craftViews(s:CraftSave){
 return [
  {id:'belt',name:'Förderbandstück',cost:'2 Metallschrott',where:'Werkbank',locked:!s.bandbau,detail:s.bandbau?s.benchPieces+'/2 Metall · '+s.beltKits+' Bandstücke im Vorrat':'Förderband-Werkbank freischalten',selectable:!!s.bandbau},
  {id:'switch',name:'Sortierweiche (links/rechts)',cost:'2 Bandstücke',where:'Bandbaumodus · R, dann setzen',locked:!s.bandbau,detail:s.bandbau?s.beltKits+'/2 Bandstücke':'Förderband-Werkbank freischalten',selectable:false},
  {id:'buffer',name:'Materialpuffer',cost:'3 Bandstücke',where:'Bandbaumodus · R, dann setzen',locked:!s.bandbau,detail:s.bandbau?s.beltKits+'/3 Bandstücke · lagert bis zu 4 kleine Teile':'Förderband-Werkbank freischalten',selectable:false},
  {id:'trap',name:'Lebendfalle',cost:TRAP_METAL+' Metallschrott',where:'Werkbank · danach Inventar (I)',locked:!s.trap,detail:!s.trap?'Bauplan „Lebendfalle“ am Gully-Bildschirm kaufen':s.trapCrafted?'Hergestellt · im Inventar verfügbar':s.trapPieces+'/'+TRAP_METAL+' Metall',selectable:trapAvailable(s)}
 ] as const;
}
