# V100.26 · QA und Performance

## Grundlage und Datenintegrität

Die vorherige veröffentlichte Version V100.25 ist als unveränderter Commit `fb0184e618a5bc5dec404495b8d3275bce41930e` gesichert. Alle Änderungen bauen darauf auf; bestehende Spielfunktionen und Spielbalance wurden nicht absichtlich geändert. Der normale Spielstand und der separate Spieltest behalten ihre bisherigen Speicher-Schlüssel; die QA-Werkzeuge sind ausschließlich mit `?playtest=1` verfügbar.

## Bestätigter Zeitsteuerungsfehler

V100.24/25 begrenzte den Simulationsschritt auf 35 ms je gerendertem Bild und die Fertigung separat auf 250 ms. Bei zwei Bildern pro Sekunde wurden je 500 ms Realzeit nur 250 ms Herstellungszeit gutgeschrieben; die allgemeine Simulation erhielt nur 35 ms. Dies erklärt die vom unabhängigen Tester beobachtete Verlangsamung plausibel, ohne eine damals nicht erfasste FPS-Zahl zu unterstellen.

## Unabhängiger Testbericht (V100.24, vor der Änderung)

| Vorgang | Angegeben | Gemessen |
| --- | ---: | ---: |
| Barren | 4 s | 9,4 s |
| Barren (Wiederholung) | 4 s | 8,6 s |
| Barren (reduzierte Auflösung) | 4 s | 9,6 s |
| Karton | 4 s | 9,5 s |

Linux-Cloud; hardwarebeschleunigte GPU war nicht bestätigt. Dies sind reale Nutzerbefunde, keine Messung auf RTX 2070 SUPER.

## Zielhardware

Windows, Ryzen 7 3700X, RTX 2070 SUPER, 32 GB RAM, 1920×1080, normale Grafikqualität. Ziel: möglichst stabile 60 FPS, nicht als erreicht zu verstehen. Spezifische Hardware-FPS müssen mit F3 und dem QA-Benchmark auf diesem Rechner gemessen werden.

## Neue Spieltest-Werkzeuge

- F3 (Touch: FPS) blendet eine Leistungsdiagnose ein. Umschalt+F3 oder Export-Knopf speichert den letzten JSON-Bericht lokal. Gemessen werden tatsächliche Browser-Frameintervalle; es gibt keine interpolierten GPU-Messwerte. GPU-Name und JS-Heap werden nur angezeigt, wenn der Browser sie liefert. Die Anzeige kostet selbst etwas Rechenzeit und ist geschlossen inaktiv.
- F4 (Touch: QA) öffnet einen **temporären, nicht gespeicherten** Testzustand. Die bestehende gespeicherte Spieltest-Sitzung bleibt unverändert, und alle QA-Änderungen sind nach Neuladen verworfen. Teleportiert wird an einen freien Standpunkt im Umfeld der Maschine/des Gebiets, nicht in das Objekt hinein.
- Freie Kamera: WASD, Q/E für Höhe, Pfeiltasten für Blick, Umschalt schnell; auf Touch stehen Richtungstasten zur Verfügung.
- Uhrzeit und Wetter überschreiben die Darstellung nur in der QA-Sitzung. Kollisionsboxen zeigen die realen Cannon-Boxen einschließlich der erhöhten logischen Maschinenhüllen; der analytisch verwaltete Schrotthaufen ist kein Satz ständig aktiver Cannon-Körper.
- Schrottmenge: Maximal 10.000 unter Berücksichtigung des aktiven Materialbestands und reservierter Lieferung. Absenken regeneriert den analytischen Bodenhaufen; aktive/transportierte Teile bleiben erhalten.
- Reproduzierbare Messfahrt durch vier Teilbereiche, je acht Warm-up-Bilder und 42 gemessene Bilder. Sie nutzt eine definierte Kamerafahrt bei klarem Wetter und 12 Uhr, mit eingefrorener Simulation. JSON enthält Einstellungen, Einzelmessungen und aggregierte Werte pro Bereich. Das misst Renderlast (einschließlich Browser-Frameintervalle), nicht die CPU-Last aktiver Roboter/Physik; dafür F3 im laufenden Spiel verwenden.

## Kontrollierte Vorher-Nachher-Zeitmessungen

Der Test führt die echten Herstellungsbuttons und die echte Spiel-Framefunktion in einer Node-VM mit reproduzierbaren synthetischen Framezeitstempeln aus. Es handelt sich um **simulierte Frameraten**, nicht um gemessene Bildschirm-FPS auf einem PC.

| Anzeigefrequenz | Barren/Karton vorher | Barren/Karton nachher | Laufstrecke in 2 s vorher | Laufstrecke in 2 s nachher |
|---:|---:|---:|---:|---:|
| 60 FPS | 4,00 s | 4,00 s | 8,00 m | 8,00 m |
| 12 FPS | 4,00 s | 4,00 s | 3,36 m | 8,00 m |
| 2 FPS | 8,00 s | 4,00 s | 0,56 m | 8,00 m |
| 1 FPS | nicht vollständig gemessen | 4,00 s | nicht separat gemessen | 4,27 m |
| 0,5 FPS | nicht vollständig gemessen | 4,00 s | nicht separat gemessen | 2,13 m |

Welt- und Tageszeit laufen über zwei sichtbare aktive Sekunden bei allen fünf getesteten Bildraten zwei Sekunden weiter. Bei einer nominalen Metallpresszeit von 1,72 s wurde die einmalige Auszahlung bei 60 FPS nach 1,733 s, 12 FPS nach 1,75 s und 2/1/0,5 FPS am nächsten darstellbaren Frame nach 2 s beobachtet. Ausgeblendete Tabs und normale Pausen werden nicht nachgeholt. Ein Zeitabstand von mindestens einer Minute gilt als Unterbrechung; es gibt bewusst keine Offline-Fertigung. Die tatsächliche Reaktion ist auf dem nächsten Browserframe sichtbar, nicht mitten zwischen zwei Bildern.

Die Physik bleibt zur Sicherheit auf acht Schritte pro Bild mit je maximal 1/30 s (Cannon intern seine bisherigen Substeps) begrenzt. Zu Fuß werden bei Bedarf zusätzlich Zwischenpunkte geprüft. Bei extrem niedrigen FPS sind dynamische Körper, Roboter, Kräne und Fahrzeuge bewusst begrenzt, um Kollisionen und einen wachsenden Nachholstau zu vermeiden. Das ist eine verbleibende technische Grenze, keine Aussage, dass alle Bewegungen unabhängig von beliebig niedrigen FPS sind.

Test: `node tests/game.test.cjs --frame-time`.

## Gemessener Engpass: Kollisionsabfragen und Roboter

Die ursprüngliche breite Kollisionssuche prüfte bei jeder Anfrage alle Hindernisse. Das ist insbesondere bei Roboter-Wegfindung mit fünf Sammlern teuer. Ein räumliches Raster von 3 × 3 m sammelt statische Kandidaten; bewegliche/rotierte Hindernisse werden weiter exakt geprüft. Der bestehende schmale Kollisions-, Höhen-, Kontakt- und Überlappungstest bleibt gleich.

Reproduzierbarer Vergleich mit fünf aktiven Sammlern, dem Starthaufen und 293 registrierten Hindernissen. Die alte lineare und die neue räumliche Methode wurden für exakt dieselben Abfragen und Argumente abwechselnd ausgeführt; die Entscheidungen waren identisch.

| Durchlauf | Tatsächliche Abfragen | Alte Methode (CPU-ms gesamt) | Neue Methode (CPU-ms gesamt) | Verringerung |
|---|---:|---:|---:|---:|
| 1 | 54.723 | 343,462 | 131,228 | 61,8 % |
| 2 | 54.894 | 430,025 | 180,667 | 58,0 % |
| Finaler integrierter Stand | 45.023 | 346,188 | 127,529 | 63,2 % |

Die Laufzeit wurde mit `performance.now()` gemessen. Das sind **CPU-Zeiten der engen Abfrage**, kein FPS-Gewinn und kein GPU-Benchmark. Zusätzlich 90.000 deterministische Vergleiche über Punkt-, Höhen-, Stütz- und Fahrzeugabfragen mit beweglichen/rotierten und versetzten Hindernissen, negativen Koordinaten und Randkontakten ohne Abweichung.

Tests: `node tests/obstacle-index.test.cjs`, `node tests/benchmark-obstacles.cjs` (opt-in, echter Spiel-VM-Workload, abwechselnde Referenz und Index). Werte schwanken je nach CPU-Auslastung.

Ein zusätzlicher Canvas-Renderkandidat wurde verworfen: 1280 × 720 im Software-Canvas (20 alternierende Messungen je Ansicht nach sechs Warm-ups), Halle 122,76 → 121,04 ms Median, Industrie 44,90 → 47,53 ms. Die Pixel waren identisch, doch der Nutzen war nicht verlässlich; die Grafik und der bestehende Renderer bleiben daher unverändert.

## Überprüfung weiterer möglicher Engpässe

| Bereich | Feststellung / Entscheidung |
|---|---|
| Instancing | Schrotthaufen in WebGL bereits je Material/Modell als InstancedMesh, Kontaktschatten als Instanz-Batch. Kapazitätswachstum ersetzt und entsorgt alte Instanzpuffer. Ruhender Haufen wird nur bei Änderung synchronisiert. |
| Frustum/Distanz/LOD | Haufen hat gemeinsame Sichtprüfung, Canvas-Fallback einen Modellpool mit Dirty-/0,8-m-Kameragrenze und vorhandene Außenbereich-LOD- und Sektorprüfungen. Keine neue aggressive Sichtgrenze oder Grafikreduktion. WebGL-LOD entfernter Gebäude/Maschinen bleibt ein Prüfpunkt auf der Zielhardware. |
| Physik | Cannon Sleep aktiviert; lose Körper schlafen nach Stillstand, getragene/verarbeitete Körper werden entfernt und bei Freigabe geweckt. 4.000 Bodenstücke sind nicht 4.000 dauernd aktive Rigid Bodies. |
| Licht/Wetter | Sechs wiederverwendete, weich umgeschaltete Punktleuchten; wiederverwendeter Regen-Vertexpuffer und Pfützenmaterial. Keine spekulativen Licht-/Schattenabschaltungen. |
| Entfernte Bereiche | Gesperrte Sektoren haben ausgeblendete Modelle. Freigeschaltete entfernte Produktionslogik bleibt aktiv; keine Fortschrittsverluste durch Entfernung. |
| Suche und Kollision | Gemessener Hotspot durch räumliches Raster behoben, Entscheidungen identisch. Roboter-Test für fünf wartende Sammler mit Hindernis, erneutem Laden und anschließendem Handoff bestanden. |
| Speicher | Wiederverwendung bei Haufen-Instanzen, Licht, Wetter. Weitere temporäre Allokationen in Stock-Filtern und Canvas-Sortierung möglich. Kein bestätigtes Speicherleck im Spiel; Langzeit-Heap- und VRAM-Profiling auf echter Hardware noch offen. |
| GPU | WebGL fragt weiterhin `powerPreference: low-power` an. Ein GPU-Auswahlproblem ist nicht bestätigt; keine Änderung ohne vergleichbaren Test. Ziel-PC hat keine bestätigte alternative integrierte GPU für diesen Test. |

Ein Hardware-FPS-Nachweis fehlt. Der lokale Chromium-Start zur Wiederholung in dieser Umgebung scheiterte daran, dass der Chromium-Wrapper das ausführbare Programm nicht enthielt. Aus Node-Simulation, Software-Canvas und Abfrageprofilen folgt keine Framerate der RTX 2070 SUPER. Mit F3 im aktiven Spiel und F4-Messfahrt können nun reproduzierbare Berichte auf der Zielhardware erstellt werden. Optional lässt sich ein isolierter Chromium-Software-Benchmark mit `python qa/browser-performance.py /pfad/zu/dist --browser=/pfad/zu/chrome --software` ausführen (Playwright benötigt; in dieser Umgebung nicht gestartet).

## Zwischen zwei Bildern und bei Pausen

Eine zusätzliche Sicherung synchronisiert die Fertigungsuhr unmittelbar vor UI-Aktionen und Dialogwechseln. So wird ein während eines langsamen Frames neu gestarteter Auftrag nicht schon für die Zeit vor seinem Klick bearbeitet. Ein älterer paralleler Auftrag verliert dabei keine Zeit. Im Test bei 0,5 FPS wurde der zweite Auftrag eine Sekunde nach dem ersten gestartet: die Restzeiten betrugen 3/4 s, am nächsten Frame 2/3 s. Eine Pause mitten im Frame fror beide verbleibenden Zeiten bei 1,5/2,5 s ein; nach Fortsetzung wurde nur die tatsächlich aktive Sekunde gutgeschrieben. Beide Aufträge wurden anschließend genau einmal fertiggestellt.

## Abschlussprüfung

- Build: erfolgreich (inklusive Asset-Hashes).
- 87/87 getrennt ausgeführte Regressionstests am gemeinsamen Stand vor der letzten Präzisionskorrektur erfolgreich.
- 55/55 plus 32/32 erneut am **endgültigen** integrierten V100.26-Stand erfolgreich. Damit wurden alle 87 gezielten Tests auf dem finalen Code ausgeführt.
- Testumfang: Produktion/Rezepte, Auftrag/Bonus/Verkauf, Upgrade-Freigaben/Regelwerk, Speichern/Laden, separater Playtest, 600 Presszyklen, fünf Roboter mit blockiertem Förderband und anschließendem Handoff, Kollisionen an Pressen/anderen Maschinen, Fahrzeuge/Kransteuerung, Förderbandweiche/Materialrückerstattung, Inventar/Tablet, Audio/Musik, Wetter/Gebiete, F3/F4, Kamera und Karten.
- Eine ununterbrochene Ausführung des alten monolithischen `npm test`-Schlussszenarios wird nicht behauptet. Die sehr große VM-Testdatei wird bewusst in separaten Prozessen ausgeführt, um den wiederholt aufgetretenen hohen Speicherverbrauch des Testharness zu vermeiden.
- Das zusätzliche paarweise Kollisionsprofil am endgültigen Stand bestätigt 45.023 identische Abfragen bei 63,2 % weniger CPU-Zeit für den geprüften Hotspot.
- Keine Änderung an Preisen oder Rezeptmengen. Keine bestehende Grafik entfernt oder absichtlich vereinfacht. F4-Teständerungen werden nicht gespeichert.

**Offen:** echte 1080p/60-FPS-Messung auf dem Ziel-Windows-PC, GPU-/VRAM- und Langzeit-Heap-Analyse, Kontrolle von WebGL-Fillrate und entfernten Maschinen/Gebäuden unter realer Last. Bei sehr langsamen Frames bleibt die physikalische Bewegung bewusst begrenzt. Es gibt keine Garantie, dass alle denkbaren Bugs beseitigt wurden.

Empfohlener Windows-Abnahmelauf: im separaten Playtest bei 1920 × 1080 und normaler Grafik 30–60 s in der Starthalle mit fünf aktiven Robotern verbringen, F3-Bericht speichern; dieselbe Route in allen Gebieten und F4-Benchmark bei 4.000, 7.500, 10.000 Bodenteilen wiederholen. F4-Auswertung zeigt reine Renderlast bei eingefrorener Simulation; F3 im Spiel erfasst die gesamte aktive Browser-Framezeit. Den GPU-Namen und das 1%-Low gemeinsam auswerten. Für den normalen Testspielstand nach F4 die Seite neu laden.

## Live-Abnahme der veröffentlichten Vorschau

Die öffentliche Vorschau zeigte V100.26 und lud HTML sowie JavaScript bytegleich zum geprüften Build. F3 und F4 öffneten sich im echten Cloud-Browser; der Teleport zur Starthalle und die vollständige Messfahrt mit 168 Messpunkten waren erfolgreich.

Die Cloud-Browser-Messung lief über **Canvas 2D, ohne bestätigten WebGL-GPU-Renderer**, mit 1360 × 934 Pixeln und 3.996 Bodenteilen. Sie ist nicht mit dem 1080p-Windows-Ziel vergleichbar. Ein aktiver F3-Schnappschuss am Verbindungsweg meldete 9,5 FPS Durchschnitt, 6,7 FPS 1%-Low und 105,4 ms mittlere Framezeit. Diese einzelne Messung ist kein Vorher-Nachher-Vergleich.

F4: eingefrorene Simulation, vier feste Kamerasegmente, 42 gültige Messwerte je Bereich, 12 Uhr/klar. Gemessene Browser-Framezeiten:

| Gebiet | Ø Framezeit | P95 | Ø FPS (nur Render-Messfahrt) |
|---|---:|---:|---:|
| Starthalle | 39,28 ms | 50,00 ms | 25,46 |
| Anlieferhof | 16,66 ms | 16,80 ms | 60,02 |
| Umschlaglager | 16,66 ms | 16,80 ms | 60,02 |
| Industriehof | 16,66 ms | 16,70 ms | 60,02 |
| Gesamt (168 Messungen) | 22,32 ms | 50,00 ms | 44,81 |

Das bestätigt, dass der Bericht auch im veröffentlichten Spiel funktionsfähig ist. Es beweist weder 60 FPS bei laufender Physik noch eine konkrete Verbesserung der GPU-Framerate. Die Windows-Abnahme bleibt offen.
