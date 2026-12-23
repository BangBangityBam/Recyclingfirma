# Recyclinghalle
A first-person 3D prototype for desktop and touch browsers. Local saves only. The first hall includes physics, a hand-operated bench press, a magnet tool, an economy, press upgrades, rat theft and a live trap. Vehicles and additional production areas unlock as the company grows.
`npm ci && npm test && npm run build` from this directory. Serve dist/ via HTTP. Audio files in dist/audio/ combine edited CC0 recordings with original synthesized effects. See AUDIO-CREDITS.txt. For active development, src/ uses TypeScript, Three.js and cannon-es.

### Betrieb und Steuerung

Im normalen Spiel öffnet der Upgrade-Bildschirm die Tore nach und nach.
Mit `?playtest=1` steht ein getrennter Spielstand mit freigeschalteter Ausrüstung bereit.

- Von der Starthalle aus führt der erste Abzweig links zum Anlieferhof (84 × 84).
  Weiter hinten geht es rechts zum Umschlaglager (96 × 96). Geradeaus hinter den
  Kränen liegt der Industriehof (112 × 112). Jedes Gelände hat drei Laderampen.
- Linksklick steuert die linke, Rechtsklick die rechte Hand. Auf Touch heißen
  die Tasten L und R. Eine leere Hand greift oder entnimmt ein Teil. Eine
  belegte Hand legt nur ihr eigenes Teil ab. Bei zwei kleinen Teilen bleibt
  die andere Hand belegt. Direkt anvisierte Teile haben Vorrang. Beim Zielen
  auf den Behälter werden Fehlwürfe bevorzugt. Shift+Q oder X wirft die gesamte Ladung; Q öffnet beim Gehen das Schnellmenü.
- Am Bandpuffer direkt auf das gewünschte Teil zielen. Die Werkbank verarbeitet
  per Handtaste ein einzelnes Metallteil, mit E die passende Ladung.
- Die Kartonbox lässt sich ab einem Teil mit E oder „Band starten“ bedienen.
  Die Automatik wartet weiterhin auf drei Teile.
- Shift oder die Sprinttaste halten. „Sprint umschalten“ in den Einstellungen
  aktiviert und beendet den Sprint mit jeweils einem Tastendruck.
- Bei Transporter, Pickup und Kränen wechselt V bzw. die Kamera-Taste zwischen Kabine, Außenansicht und Orbit. Orbit per Maus oder Touch drehen; Mausrad zoomt.
- An der Kabine mit E einsteigen oder aussteigen. W/S fährt vor und zurück,
  A/D lenkt. F schaltet auf den Ausleger um. Dann ändert W/S die Reichweite
  und A/D schwenkt. Q betätigt Magnet oder Kralle. R senkt und hebt die Last.
  Auf Touch steuert der Stick den gewählten Modus.
  Im Auslegermodus zeigt die Anzeige die Reichweite in Metern an.
  Bei blockierter Fahrt kannst du auf der Stelle lenken. Ist nur eine
  Auslegerbewegung blockiert, bleibt die andere Achse steuerbar.
- Den Zielring über das gewünschte Teil bewegen. Der Magnet greift nur Eisen
  und Stahl, die Krallen greifen Sperrgut. Beim Öffnen über der leeren Ladefläche
  bleibt der seitliche Versatz auf der Ladefläche erhalten. Zum Entladen muss
  das Fahrzeug stillstehen. Vor dem Aussteigen die Last ablegen.

### Werkzeuge, Ratten und Erfolge

Die fünf Werkzeugplätze sind frei belegbar (I bzw. Inventar, per Ziehen oder Antippen tauschen). 1–5 wählen, erneutes Wählen verstaut das Werkzeug. Mit der ausgewählten Falle E oder Linksklick auf freiem Boden; zum Einsammeln anvisieren. Ratten tragen Teile sichtbar im Maul: mit einer freien Hand direkt anvisieren und greifen. Das Tablet zeigt Betriebszustände und Füllstände, Upgrades bleiben am Bildschirm. Q → Erfolge: einen Knoten auswählen, um das Ziel oben links zu verfolgen; eine verfügbare Belohnung sammelt alle fertigen Erfolge ein.

### Manufacturing and payout
Small materials start as hands-on work. Later, the collector and player-built
conveyors reduce that work. The collector, helper and conveyors earn the full item price.
The shift report tracks manual and automated sales separately. Large signed deliveries,
like vehicles and sofas, remain manual and pay more per operation. The workbench includes four conveyor kits for the first plan.
Each additional kit takes two metal pieces. The first construction stage is in the main hall and supports turns.

Manually feeding a wrong small item into the metal, cardboard, paper or plastic machines is possible.
The error is resolved at the end of the physical processing cycle: a brief red signal
and a small charge, no sale or task credit for the wrong material, and no explanatory
popup. Automatic feeds still sort correctly. The labels on the machine are the clue.

### Spielstart messen (interne Browser-QA, nicht veröffentlichen)
1. Mit `npm run build` bauen. Für den Test `tests/browser-start-probe.js`
   vor `boot.js` in eine temporäre Kopie von `dist/index.html` einbinden;
   die Probe und die HTML-Kopie anschließend aus `dist` entfernen.
2. In der verwalteten Vorschau „Spielen“ drücken, drei Sekunden lang nicht
   bewegen. Optional `?touch=1` für Touch und `audioDelay=1600` für einen
   absichtlich verspäteten Pressen-Sound (ab Klick).
3. Die Probe meldet Millisekunden bis zum ersten steuerbaren Browser-Frame
   und separat die Frame-Abstände der nächsten drei Sekunden. Mit identischer
   Umgebung wiederholen; Einzelwerte sind keine Geräte-FPS.

### Browser regression tests

After building, run `python tests/hands.py` with Python Playwright and Chromium
installed. It serves an instrumented copy on a temporary loopback port and
checks mouse and emulated touch controls. The release bundle stays unchanged.

### Musik
Der optionale Hintergrundtrack „Backed Vibes“ von Kevin MacLeod ist [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lizenziert. [Originalquelle](https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100422); nur MP3-Kompression, keine musikalischen Änderungen. Separate Musiklautstärke in den Einstellungen, Ton aus schaltet Musik und Effekte ab.

### V100.3: Ruhige Beschilderung
Die 33 projizierten Maschinenbeschriftungen wurden entfernt. Maschinen tragen fest montierte Schilder und ihre bisherigen Füllstandsanzeigen; der Zielpfeil bleibt im HUD.
