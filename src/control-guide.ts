export type GuideMode='walk'|'utility'|'road';
const short:Record<GuideMode,string>={
 walk:'WASD Laufen · Maus L/R Greifen · E Bedienen · Q Menü · I Inventar · V Kamera · P Pause',
 utility:'WASD Fahren · E Aussteigen · Q/X Laden · V Kamera · P Pause',
 road:'WASD Fahren · E Aussteigen · V Kamera · M Karte · P Pause',
};
const detailed:Record<GuideMode,string>={
 walk:'WASD Laufen · Shift Sprint · Leertaste Springen · Maus Blick · Maus links / rechts · jeweilige Hand · E Bedienen · Shift+Q / X Werfen · Q Menü · I Inventar · 1–5 Werkzeug · F Hand / Magnet · V Kamera · Maus Orbit · Rad Zoom · U Upgrades · H Erfolge · M Hofplan · G Werk · P Pause',
 utility:'WASD Fahren · E Aussteigen · Q/X Laden oder Abladen · V Kamera · Maus Orbit · Mausrad Zoom · P Pause',
 road:'WASD Fahren · E Aussteigen · V Kamera · Maus Orbit · Mausrad Zoom · M Regionenkarte · P Pause',
};
export function controlGuide(mode:GuideMode,detail:boolean){return (detail?detailed:short)[mode];}
