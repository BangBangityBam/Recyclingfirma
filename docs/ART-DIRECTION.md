# Starthalle: erster Grafikpass

Die [offiziellen Screenshots von Quadrillion Carrots](https://store.steampowered.com/app/5152560/Quadrillion_Carrots/) dienen als Richtung, nicht als Assetquelle: klare Formen aus der Ich-Perspektive, satte Funktionsfarben, warme Böden und kühle Technik. Von dort werden keine Modelle, Texturen oder UI-Elemente eingebaut.

**Modelle:** Kenney, [Factory Kit 3.0](https://opengameart.org/content/factory-kit), CC0 1.0. Dieses Projekt nutzt 44 originale Modelle bzw. Formvarianten, darunter Trichter, Maschinenaufsätze, Fenster, Rohrsegmente, Kisten und Sicherheitsdetails. Das Importskript unter art/import-factory.py liest die OBJ-Dateien mit der mitgelieferten Palette. Die Geometrie und Materialien werden bei mehreren Vorkommen wiederverwendet. Lizenz: KENNEY-FACTORY-KIT-LICENSE.txt.

Die Überarbeitung ändert keine Spawnpunkte, Kollisionen, Wege, Sortierregeln oder Spielstände. Die nächsten Bereiche behalten vorerst ihren alten Stand.

Im zweiten Pass erhalten Presse und Kartonstation tragende Rahmen, Maschinenfüße, einen neuen sichtbaren Handhebel und ein Kenney-Bandgehäuse unter den unverändert animierten Rollen.

Verschiedene greifbare Metallteile nutzen jetzt Kenney-Zahnrad, Kolben, Anschlussplatte und Rohrbogen. Die ursprünglichen Größen und Physikboxen bleiben erhalten.

Der erste Außenzugang und Anlieferhof nutzen zusätzliche Originalgeometrie für Torrahmen, Seitenpaneele, Schutzleisten, Richtungspfeile und Betriebsdetails. Alles bleibt rein optisch; unabhängige spätere Bereiche wurden nicht verändert.

Das Umschlaglager erhält eine überdachte, markierte Laderampe, seitliche Fensterfassaden und eine klarere Lagerpresse. Stützen bleiben hinter dem bestehenden Zaun. Heller Himmel reicht bis zur Ausfahrt des Umschlaglagers; der Industriehof behält seinen eigenen Grafikstand.

Der Industriehof unterscheidet die grüne Stahlablage von der orange markierten Kfz-Presse. Kranbrücke, Laufkatze und Magnet tragen Originalmodelle von Kenney und verwenden unveränderte Bewegungsgruppen. Zusätzliche Fassaden stehen außerhalb der Fahrfläche.

Die Ego-Ansicht zeigt orangefarbene Arbeitshandschuhe mit dunklen Griffzonen. Der Handmagnet verwendet zwei vorhandene CC0-Modelle aus Kenneys Factory Kit (Magnetkopf und Kolben), eine Statusanzeige und eine Markierung für die Ausbaustufe. Die Greifpositionen, Bedienung und Physik bleiben unverändert.

Transporter und Pickup verwenden Fahrerkabinen und Räder aus Kenneys [Car Kit 3.1](https://opengameart.org/content/car-kit), CC0 1.0. Die Kabinen sind aus den Original-OBJ-Modellen ausgeschnitten und an die bisherige Ladefläche angepasst. Die Kameras beim Fahren, Abmessungen für Kollisionen und Ladevolumen bleiben unverändert. Lizenz: KENNEY-CAR-KIT-LICENSE.txt.

### Site wayfinding
The green gate plaques use original procedural geometry with two readable faces per gate, and floor paint follows the existing 6.85 centerline. No external font or artwork and no new colliders are required. The warm yellow paint intentionally differs from the turquoise vehicle parking bay and individual machine work zones.

### Lesbare Einzelteile im Schrotthaufen
Nah am Spieler zeigt der Haufen für einen kleinen, festen Ausschnitt die Originalformen aus Kenneys Factory Kit: Zahnräder, Kolben, Anschlussstücke, große Maschinengehäuse, Rohrbögen und Kartons. In der Ferne bleibt die bisherige sparsame Darstellung aktiv. Die neuen Modelle kommen aus demselben bereits gebündelten CC0-Paket. Mengen, Positionen, Greifboxen und Lagerstände ändern sich nicht.

## Grafikpass für den Einstieg ab 730ac8d

Die WebGL-Ansicht verwendet eine gemeinsame Bodentextur für Betonfugen, Lichtflächen, Stationsschatten und die blauen und gelben Leitlinien. Die Kontaktflächen der losen Teile folgen den vorhandenen Körpern. Die Fenster, Leuchten, Dachträger und Schilder entstehen lokal in src/hall-art.ts. Der vereinfachte Canvas-Renderer behält die bisherigen Markierungen und Textschilder.

Die obersten Teile außerhalb des Nahbereichs verwenden sechs selbst erstellte Geometrien aus src/pile-art.ts. Die beiden darunterliegenden Schichten teilen sich einen Zeichenaufruf mit dem Haufenkern. Nur die nächsten 16 Teile in WebGL bzw. 8 in der Ersatzansicht wechseln zum detaillierten Kenney-Modell. Die Grafik verwendet keine zusätzlichen Physikkörper. Die Auswahl arbeitet wie bisher mit den vorhandenen Greifboxen.

### Blender

Nach npm ci erzeugt der Befehl `node art/export-hall.mjs Starthalle.glb` eine Modellübersicht. In Blender über Datei → Importieren → glTF 2.0 öffnen. Die 44 Kenney-Objekte stammen aus dem oben verlinkten Factory Kit 3.0 (CC0). Die sechs weiteren Objekte „Fernmodell 0“ bis „Fernmodell 5“ stammen aus dem Projekt (ISC). Alle Modelle sind für die Verwendung im Spiel auf Einheitsmaße normalisiert. Die Szene im Spiel setzt die einzelnen Abmessungen, Positionen und Drehungen. Änderungen an der GLB-Datei werden nicht automatisch ins Spiel übernommen.

## Kräne und Hofhelfer (V100.10)

Die drei Fahrzeugkräne nutzen die wiederverwendeten CC0-Räder aus Kenneys Car Kit, transparente Sicht im Kabinenmodus (die Außenverglasung wird dann ausgeblendet), einen zweiteiligen Teleskopausleger, Seilrolle, Hubseil und rotierende Seiltrommel. Der Magnetkopf und der Krallenadapter kommen aus dem bereits gebündelten Factory Kit. Die Krallenfinger schließen und öffnen mit zwei sichtbaren Gelenken; Fahr-, Greif- und Hubparameter bleiben unverändert. Beim Hofhelfer sind Helm, Arbeitskleidung und Schuhe detaillierter; Knie-, Hüft- und Fußgelenke folgen einem gegenphasigen Gang mit bodennaher Standphase. Ladungspositionen und Routen bleiben unverändert.

## Tiere (V100.11)

Ratte, Katze und Hund verwenden echte Quaternius-Modelle und deren originale Lauf- und Ruheanimationen; die Ratte zusätzlich einen Run-Zyklus. Die Rig-Posen sind für den Browser vorgebacken und werden als interpolierte, gemeinsame Geometrie geladen. Die Ratten-Lebendfalle besitzt jetzt ein sichtbar schließendes und wieder öffnendes Gitter. Interaktionspositionen, Beute, Rettungsbelohnung und Spielstände bleiben unverändert. Herkunft und Lizenz: [ANIMAL-ASSETS.md](ANIMAL-ASSETS.md).

## Fertigungswerke und Windpark (V100.12)

Die vier weiterverarbeitenden Werke zeigen unterscheidbare Produkte: gestapelte Barren, gepresste Kartonlagen mit Bändern, Ersatzteilkiste (Kenney Factory Kit) und Generator mit Gehäuse, Kühlrippen und Anschlusskasten (Kenney Factory Kit). Die beweglichen Werkzeugköpfe folgen der Produktionsphase, laufen auf sichtbaren Führungen und bleiben oberhalb der Ware. Die Förderrollen schließen den letzten Weg eines fertigen Produkts jetzt auch beim sofortigen automatischen Neustart ab; bei Produktionsfortschritt exakt null wird das neue Werkstück bereits am Eingang angezeigt. Im Leerlauf stehen Rollen und Werkzeug still. Der Windpark hat neu profilierte, verjüngte Rotorblätter, Naben, Sockel, Servicezugang und Lüftungsschlitze; drei Anlagen werden weiterhin aus sechs gemeinsam genutzten Meshes dargestellt. Keine Änderung an Wirtschaftslogik, Wegeführung oder Kollisionsmaßen.

## Sammelroboter und Tierbesitzer (V100.13)

Die fünf kleinen Sammelroboter erhalten ein einheitliches, farbcodiertes AMR-Gehäuse mit Stoßfängern, Scanner, Ladefläche, Statusleuchte und originalen CC0-Rädern aus Kenneys bereits gebündeltem Car Kit. Die normale WebGL-Ansicht verwendet die Originalräder, die vereinfachte Canvas-Ansicht verwendet ein gemeinsames rundes Modell mit 48 statt 856 Dreiecken pro Rad. Die Räder rollen proportional zur tatsächlich zurückgelegten Strecke und drehen beim blockierten oder pausierten Zustand nicht weiter. Schrott auf der Ladefläche wird anhand der lokalen Modellgrenzen platziert: selbst dünnes Papier liegt an der Oberfläche statt zu schweben. Der winkende Tierbesitzer hat nun artikulierte Hüften, Knie, Füße und Ellenbogen, eine Kappe und Arbeitskleidung. Der Körper bleibt in der Standphase geerdet, die Winke-Bewegung benutzt den Ellenbogen. Suchdauer, Fundorte, Belohnungen, Roboterpfade und Kollisionslogik bleiben unverändert.
