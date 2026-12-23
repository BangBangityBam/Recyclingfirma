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

## Sperrgut, Autowracks und Maschinenbedienung (V100.14)

- Sechs originale Kenney-Modelle (Sofa, Sessel, Schrank, Limousine, Kleintransporter und Kompaktwagen) ersetzen die vorherigen massiven Boxen. Die Modellgrenzen stimmen millimetergenau mit den bisherigen Hüllen überein; Massen, Abholpunkte, Krangriffe, Ladungsvolumen und Pressenregeln bleiben unverändert. Originale CC0-Möbel- und Fahrzeuggeometrie, vorgebackene matte Schrottfarben und gemeinsam genutzte Materialien. Doppelte, deckungsgleiche Dreiecke aus dem älteren Möbel-OBJ-Export werden entfernt (verhindert schwarze Flächen und Flackern). Die Assets werden nicht zur Laufzeit aus dem Internet geladen.
- Der Rollwagen besitzt einen sichtbaren Unterrahmen, Griffe, Stoßkanten und drehbare Rollen. Die Räder folgen ihrer tatsächlichen Bewegung, auch beim seitlichen Schieben und Drehen. Bei einer blockierten Bewegung oder einer einmaligen Neupositionierung drehen sie nicht.
- Papier- und Kunststoffpressen haben Seitenverkleidungen aus dem Factory Kit, animierte Druckanzeigen und Lüfter. Hubstangen, Druckanzeige und Kolben werden am Ende des Pressvorgangs im selben Frame zurückgesetzt. Die Kompression und Auszahlung bleiben identisch.
- Beide First-Person-Handschuhe halten die Finger nach dem Greifen geschlossen, öffnen sie beim Ablegen und kehren unabhängig in ihre Ruhepose zurück.

### Herkunft der sechs neuen Modelle
Kenney [Furniture Kit](https://poly.pizza/bundle/Furniture-Kit-NoG1sEUD1z) CC0 1.0, Originaldateien aus dem archivierten Furniture Kit 2.0 unter [Arcane-WD/MajorProject, c0733d8](https://github.com/Arcane-WD/MajorProject/tree/c0733d8ec8bf5d4e4d2f2c31a62ababa87a1cb7f/assets/furniture/kenney_furniture-kit): loungeSofa, loungeChair, bookcaseClosedDoors; mitgelieferte Lizenz in KENNEY-FURNITURE-KIT-LICENSE.txt. Kenney [Car Kit 3.1](https://kenney-assets.itch.io/car-kit), CC0 1.0, archivierte Originaldateien aus [Arslan12216775/kenney_car-kit, 153591d](https://github.com/Arslan12216775/kenney_car-kit/tree/153591d606970058a4d0e44aeadf435c2d3f89ed): sedan, van und hatchback-sports. Die bereits vorhandene KENNEY-CAR-KIT-LICENSE.txt gilt weiterhin. Konverter: art/import-scrap.py.

## Gelände und Rolltore (V100.15)

Die drei Verbindungsstraßen folgen jetzt der tatsächlichen gemeinsamen Tor-Mittellinie. Asphalt, Betonfugen, Reifenabrieb, farbige Randstreifen und Fußweg-Markierungen sind in Weltmetern gezeichnet; die zusätzliche Textur mit versetzter gestrichelter Mittellinie ist entfernt (die vorhandenen physischen Markierungen bleiben). Die Textur liegt ausschließlich auf der Oberseite; in der vereinfachten Ansicht zeigen flache Farbstreifen dieselbe Fahrbahnbreite und bleiben unter den Ladezonenmarkierungen. Fahrzeugschatten sitzen dicht über dem Boden. Überlappende sichtbare Bodenplatten treffen sich an den Toren exakt, ohne die absichtlich überlappenden Physikböden zu ändern (kein Z-Flackern an den Nähten). Die drei Großflächen bekommen Fußwegstreifen und aufgemalte Gullyroste sowie Stationskennzeichen an der jeweiligen Laderampe.

Die Werkstore fahren mit sichtbaren Lamellen in das Gehäuse am oberen Rand, statt als komplette Platte durch die Hallendecke zu fahren. Abschlussleiste, Antrieb und Statuslampe (rot, gelb, grün) reagieren auf die tatsächliche Freischaltphase. Der ursprüngliche Kollisionskörper und der Zeitpunkt der Freigabe bleiben unverändert. Auf den freigeschalteten Großflächen bewegen sich die freien Fahnenenden mit begrenzter Aktualisierungsrate; Seile und Aufhängung bleiben fest. Nur das betretene Gebiet erhält diese Updates.

Die beiden Industriehallen C2/C3 haben echte visuelle Türnischen, getrennte Fenster mit Glas und Rahmen, nummerierte Ladebuchten, schützende Eckprofile und Dachfittings aus dem bereits vorhandenen CC0 Kenney Factory Kit. Alle Fassadendetails teilen sich vorhandene Geometrie-Batches. Gebäudegrundrisse, gesperrte Zugänge, Fahrspuren und Kollisionskörper bleiben unverändert.

## Sortierspiel und Fördertechnik (V100.16)

Das Sortierspiel hat sechs erkennbar unterschiedliche 3D-Teile (Stahlflansch mit Zahnrad, Aludose, Kunststoffflasche, Papierstapel, Karton und Glasflasche), offene farbige Sammelbehälter mit dunklen Müllbeuteln, fest montierte Beschriftungen, Statuslampen, abgestützte Rollenbahn, Einfülltrichter und Auffangschale. Stahl- und Kartongeometrie verwenden bereits gebündelte CC0-Modelle aus Kenneys Factory Kit. Alle Gegenstände liegen anhand ihrer tatsächlichen Modellgrenzen auf den Rollen; zuvor schwebten besonders flache Teile. Die Wurfbewegung hat einen zeitabhängigen Bogen und eine feste Drehkurve statt einer pro Frame aufaddierten Drehung. Verpasste Teile fallen sichtbar in die Auffangschale. Kombo, Zeitlimits, Auszahlungen und PC-/Mobilsteuerung bleiben unverändert.

Die echte Sortierbahn hat drei getrennte visuelle Rollenabschnitte. Nur der jeweils bewegte Abschnitt dreht sich, insbesondere steht eine blockierte Ausgabe still. Wartende Teile werden auf der Einlaufplattform anhand ihrer Modellgrenzen gepackt statt alle am ersten Rollenpunkt angezeigt. Die Kartonwalze nimmt Druck synchron mit der Ware auf; die sichtbare Kompression erhält Bodenkontakt, die Walze durchdringt den Karton nicht und die Statuslampe wird direkt am Zyklusende zurückgesetzt. Keine Änderung an Verarbeitungsgeschwindigkeit oder Erlösen.

## Spieler-Fördermodule und Materialpuffer (V100.17)

Eigenbau-Bänder erhalten sichtbare Fußplatten und Träger, feststehende Antriebsgehäuse aus dem gebündelten CC0 Kenney Factory Kit, bündige Richtungsmarkierungen und beim Abzweig drei echte Querrollen statt einer flachen Pfeilplatte. Die Seitenführung hat dort eine Öffnung und der Querantrieb eigene kleine Bodenstützen. Statische farbige Teile teilen pro Modul einen WebGL-Drawcall, der Canvas-Fallback behält Einzelteile. Kurze Förderrollen stehen auf der ursprünglichen Transporthöhe; die animierten Wellen drehen sich entsprechend tatsächlicher Bewegung und nur auf dem genutzten Modul bzw. der genutzten Weichenseite. Pausierte, leere und am belegten Auslauf wartende Teile lösen keine Rollbewegung aus.

Der Materialpuffer zeigt vier markierte Liegeflächen statt zwei scheinbar schwebender Stapellagen. Jede Fracht liegt anhand ihrer tatsächlichen Modellgrenzen auf dem Pufferboden; lange Teile drehen in die freie Richtung. Reihenfolge, Kapazität, gespeicherter Ankerpunkt und Rücknahme bleiben unverändert. Keine Änderung an Geschwindigkeit, Erlösen, Preisen oder Freischaltungen.

## Dachtrichter und Soundtrack (V100.18)

Die Starthalle besitzt einen einzigen aufgeräumten Dachverteiler mit vier Schiebern, sichtbaren Sicherheitskanten, CC0-Kenney-Antrieben und einem beschrifteten Lieferpult. Bei Materialabwurf öffnet der Verteiler das ursprüngliche Abwurfvolumen; der Antrieb dreht bei tatsächlichem Materialfluss und stoppt bei Rückstau. Die Schieber schließen nach Ende der Lieferung weich. Die Statuslampen zeigen Bereitschaft, Nachlauf, Rückstau und Abkühlphase. Liefermenge, Abwurfphysik, Preis und Bedienpunkt bleiben unverändert.

In den Einstellungen stehen vier Hintergrundmusik-Titel (Backed Vibes, Bossa Antigua, Lobby Time, Funkorama) sowie die fortlaufende Wiedergabe aller Titel zur Wahl. Es spielt jeweils nur ein gestreamtes Medienobjekt; die neue Auswahl und der separate Musikregler werden lokal gespeichert. Alte Einstellungen wählen weiterhin Backed Vibes. Ein ausgeblendeter Browser-Tab und stummgeschalteter Ton beenden die Wiedergabe vorübergehend, ohne den Titel neu zu beginnen. Alle Titel von Kevin MacLeod, CC BY 4.0; Quellen und Änderungen siehe `dist/audio/AUDIO-CREDITS.txt` und im Einstellungsdialog.

## Kompakter Dachtrichter und Rampenbedienung (V100.19)

Der Dachtrichter wurde nach visueller Rückmeldung komplett neu gestaltet. Die vier nach außen schwenkenden Klappen sind verschwunden. Ein fester, tiefer, doppelwandiger konischer Stahltrichter mit seitlichen Führungen und eingefassten Antrieben bleibt in Ruhe und bei Materialfluss gleich breit. Zwei seitliche Teleskopschiebergruppen fahren horizontal innerhalb feststehender Gehäuse; Öffnen und Schließen sind weich animiert. Die Hallendecke hat eine echte sichtbare Öffnung mit dunklem Schacht nach oben; Träger wurden um die Öffnung geführt und die vorher hindurchragende Deckenleuchte versetzt. Die bewegten Schieber liegen oberhalb der tatsächlichen Abwurfkante. Die gedrehte Oberkante jedes neuen Physikkörpers wird direkt unter dieser Kante ausgerichtet. Wartende Teile wählen horizontale Ausweichpositionen statt in den Trichterwänden aufzutauchen. Auch alte gespeicherte Teile im früheren höheren Auslauf werden unter der neuen Kante wiederhergestellt. 500er-Liefermenge, Streurichtung, Geschwindigkeiten, Kosten und bestehendes Speicherformat bleiben erhalten; die Abwurfhöhe passt jetzt zur Form.

Die neun Rampen der drei Campusbereiche haben 18 kompakte Liefer- und Bedienpulte mit fest verankerten Anzeigen und CC0-Rahmen. Zustände und Fortschrittsbalken folgen dem tatsächlichen Materialbestand, der laufenden Verarbeitung, dem Lieferblock und der realen Wartezeit. Anzeigen und Lampen werden in Spielernähe gedrosselt aktualisiert. Bedienung, Zeiten, Geld, Save-Format und Kollisionskörper bleiben unverändert.

## Dachtrichter und Industrieflächen (V100.20)

Der Trichter besitzt einen festen, geschweißten, verjüngten Stahlkörper und einen einzelnen innenliegenden Lamellen-Rollschieber. Die dicken seitlichen Schieberkästen entfallen. Die kompakte Antriebseinheit zieht die Lamellen vollständig aus der 2,54 × 2,44 m großen Öffnung zurück. Geschlossen bildet der Schieber eine durchgängige Fläche; offen bleibt das Abwurfvolumen frei. Die reale Auslaufkante, Materialphysik, 500er-Liefermenge, Rückstau, Bedienung und Speicherformat bleiben erhalten.

In den drei großen Industriegebieten ergänzen 36 räumlich getrennte Lager- und Servicezonen die Maschinenbereiche (je zwölf pro Abschnitt): Materialbehälter, Paletten mit Kisten, Container, Regale, offene Rohre und Metallcoils, Wartungsmodule und Tankgruppen. Die jeweiligen Formen verwenden die bereits gebündelten CC0-Modelle aus Kenneys Factory Kit sowie gemeinsame einfache Geometrien. Markierte Stellflächen sind auf dem Boden verankert; die Karte zeigt die Servicezonen. Einzelne physische Kollisionsflächen folgen den tatsächlichen Umrissen. Die 7,1 m breiten Fahrspuren, Laderampen und Wendebereiche bleiben frei; alte Speicherstände können eine neu überlagerte Position verlassen. WebGL bündelt statische Modelle nach Geometrie und Material im jeweiligen Gebiet; der Canvas-Fallback behält dieselben Einzelgeometrien. Ein Hardware-FPS-Messwert wird daraus nicht abgeleitet.

## Zusammenhängende Industrie-Verkehrsflächen (V100.21)

Alle drei Großflächen besitzen nun einen gemeinsamen, in Weltmetern definierten Bodenplan. Die 7,1 m breiten Asphaltstraßen, gestrichelten Mittellinien, farbigen Bezirksränder, weißen Fahrbahnränder und Fußgängerquerungen zeichnen die tatsächliche Anordnung der Werke nach. Die Einfahrten, einschließlich der versetzten Einfahrt B, schließen an die Straßen an. Betonfelder mit Dehnfugen, markierte Werkaprons und Lagerstellflächen, umlaufende Fußwege mit bündigen Entwässerungsrosten sowie farbige Ladezonen und Richtungspfeile gliedern die zuvor leeren Flächen. Die Fußwege enden vor den Toröffnungen; keine neue Physik oder Hindernisse. Auch die vorhandenen Mauerkappen und Markierungen auf den Verbindungsstraßen erscheinen in der vereinfachten Ansicht. Der bestätigte Trichter und alle Produktions-/Transportabläufe bleiben unverändert.

WebGL zeichnet die gemeinsame Planbeschreibung in je eine Bodentextur pro Bezirk. Der Canvas-Fallback projiziert dieselben geordneten Farbpolygone aus einem einzigen Geometrieobjekt pro Bezirk, verwirft vollständig außerhalb des Sichtfelds liegende Polygone und schneidet an der Kamera-Nahgrenze. Dadurch erscheinen die Straßen und Markierungen jetzt auch im vereinfachten Renderer, ohne für jede Linie einen 3D-Gegenstand zu erzeugen. Die sichtbare Darstellung wurde mit identischen Spielkameras im Canvas-Renderer lokal verglichen; die WebGL-Textur verwendet dieselbe Planbeschreibung. Keine Aussage zu gemessenen FPS auf einem privaten PC.
