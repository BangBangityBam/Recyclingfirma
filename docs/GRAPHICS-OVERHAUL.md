# Recycling Empire · Grafik und Übergabe

Basis ist V102.20 auf `v102-layout` bei `30087d7`. Die Quelländerungen reichen bis `69a8340`. Der letzte Commit des Grafikbranches enthält ausschließlich den erzeugten Web-Build.

## Integration für General Bob

Für den Abgleich mit V102.22 (`e0fb58e`) ließ sich der Quellstand mit `git merge-tree --write-tree 69a8340 e0fb58e` konfliktfrei zusammenführen. Aus dem resultierenden Baum wurden in einem separaten Verzeichnis der Build und fünf Tests ausgeführt. Auftragstafel, Grafikgrenzen, Fahrerwarteschlange, Rahmenverträge und Straßenfahrzeuge bestanden. Es wurde kein Merge in den Entwicklungsbranch geschrieben.

Beim Zusammenführen den Stand vor dem letzten Build-Commit verwenden und nach der Integration `npm ci` und `npm run build` ausführen. Die generierten Dateien `dist/game.js`, `dist/boot.js` und `dist/index.html` enthalten versionsgebundene Daten und Cache-Schlüssel.

Gemeinsame Stellen in `src/game.ts` sind die Grafikimporte, Farben und Markierungen, die WebGL-Parameter der Welt- und Fahrzeugkonstruktoren, `batchBoxes`, `showHopper` und die Roboterinstanzen. In `src/bulk-pile.ts` betreffen die Änderungen die Aufteilung der Zeichengruppen und deren Sichtbarkeit. Lose Teile behalten ihre ursprünglichen Kontaktflächen. Das erneute Backen von `src/initial-contacts.json` ergab bytegenau den Ausgangsstand.

## Modelle, Texturen und Rechte

Die neuen Formen, Farben und Oberflächen sind im Projekt prozedural modelliert. Die Referenzübersichten dienten der Stilwahl. Keine Bilddateien oder Texturen daraus sind enthalten.

- `enamel.ts` erzeugt abgerundete Geometrien und fasst wiederholte Bauteile zusammen. `hall-finish.ts` erzeugt Fassungsprofile, Rohrschellen und die Betonbemalung.
- `press-art.ts` und `fleet-finish.ts` enthalten Pressen-, Kran- und Fahrzeugteile, Sensoren sowie Schutzkleidung. `recovered-metal.ts` stellt Formteile für Lagerbehälter bereit. Lose Schrottteile erhalten in `pile-art.ts` andere Farben und geglättete Normalen.
- `park-finish.ts` erzeugt die Fassaden und Parkmarkierungen für 21 Grundstücke und 16 Kundengebäude. Feindetails der Werke werden entfernungsabhängig ausgeblendet. Die Canvas-Ansicht verwendet vereinfachte Modelle.
- Projektlizenz laut `package.json` ist ISC. Die Geometriehilfen RoundedBoxGeometry und BufferGeometryUtils stammen aus [Three.js r180](https://github.com/mrdoob/three.js/tree/r180/examples/jsm), [MIT-Lizenz](../dist/THREE-LICENSE.txt).
- Weiterverwendete Modelle von [Kenney](https://kenney.nl/assets) unter CC0 sind mit den vorhandenen Lizenzbelegen dokumentiert. Siehe [Factory Kit](KENNEY-FACTORY-KIT-LICENSE.txt), [Car Kit](KENNEY-CAR-KIT-LICENSE.txt) und [Furniture Kit](KENNEY-FURNITURE-KIT-LICENSE.txt). Die neuen Außenkabinen des Transporters und Pickups ersetzen die in der früheren Art-Direction beschriebenen Kabinen.

## Prüfung

- `node tests/graphics-overhaul.test.cjs` prüft räumliche Grenzen und 16 Kamerarichtungen mit 4.000 Teilen. Kein sichtbares Teil wurde fälschlich ausgeblendet. Die gespeicherten Daten und Instanzmatrizen blieben beim Drehen unverändert.
- `node tests/contacts.cjs` prüfte 3.936, 10.000 und nach Entnahme 9.976 Teile. Es gab keine Durchdringungen oder fehlenden Auflagen. Nach Entnahme kamen 358 bewegte Teile in 22 Simulationsschritten zur Ruhe.
- Im isolierten Playtest startete der Build mit WebGL 2 in Chromium bei 1920 × 1080 und mit Touch-Emulation bei 844 × 390. Auch der Canvas-Start ohne WebGL bei 844 × 390 gelang. Die Cloud nutzte SwiftShader. Echte Mobilgeräte, die RTX 2070 SUPER und stabile 60 FPS sind ungeprüft.
- Bei gleicher Startkamera im WebGL-Test mit 960 × 540 sank die Zahl übermittelter Dreiecke von 1.374.670 auf 216.300. Die Zeichenaufrufe stiegen von 656 auf 672. Die Werte gelten für diese Blickrichtung. Bei direkter Sicht auf den Schrotthaufen ist der Effekt geringer.
- Die UI-Tests benötigten nach Einbindung der Grafikmodule zunächst einen AbortController. Die Markierung der nebenwirkungsfreien Grafikinitialisierung erlaubt es esbuild, sie bei reinem Import der Fahrzeugdaten wegzulassen. Der unveränderte Test `node tests/customer-job-ui.test.cjs` besteht.
- **Offen bleibt eine ältere Rollwagenprüfung.** In `node tests/game.test.cjs` scheitert die Erwartung von mehr als 0,25 m Bewegung nach 14 Schritten. Auf der Basisversion trat sie ebenfalls auf, nachdem in einer isolierten Testkopie eine vorher fehlschlagende Prüfung der Straßenmarkierung übersprungen wurde. Die Markierung ist im Grafikbranch korrigiert. Die separaten Tests `--cart-gate` und `--cart-footprint` bestehen. Die Fahrmechanik und die Testgrenzwerte blieben unverändert.
