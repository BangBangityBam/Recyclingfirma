# Recyclinghalle · v98

## Bedienung

Sieh auf den Bildschirm an der Maschine. Öffne ihn mit E, U oder der Touch-Taste „Upgrades“. An der Metallpresse kannst du Volumen, Tempo und Automatik kaufen. Der große Bildschirm und das Tablet zeigen weiterhin alle 26 Angebote. Die Preise und die gekauften Stufen sind überall gleich. Die vier Werkstätten zeigen jeweils ihre eigene Fertigung und Automatik. Das Motorenwerk bietet zusätzlich den Auto-Export an. Am Ostzaun von Hof C kannst du den Windpark ausbauen.

Das Ziel der freien Hand leuchtet gelb. Die Auswahl folgt dem Fadenkreuz und berücksichtigt die Reichweite. Auch ein zu schweres Teil kann markiert sein. Der Hinweis am Fadenkreuz erklärt die Einschränkung.

## Spielfortschritt

- Verarbeite 8 Metallteile und 6 Kartons. Öffne Hof A für $45.
- Kaufe den Transporter. Erfülle zwei von drei Zielen für Lager B. Das dritte Ziel senkt den Preis von $520 auf $400.
- Baue die Lagerpresse XL. Erfülle drei von fünf Zielen für Hof C. Jedes weitere Ziel spart $300. Der Preis fällt von $1.650 auf bis zu $1.050.
- Baue drei Windräder und erfülle zwei von vier Zielen. Als Meisterbetrieb erhältst du $160 statt $128 pro Generator. Du kannst weiterspielen.

Bereits geöffnete Gebiete bleiben offen. Die Ziele verwenden die gespeicherten Zähler.

## Zeitmessung ab einem leeren Spielstand

| Automatischer Lauf | Hof A | Lager B | Hof C | Meisterbetrieb |
| --- | ---: | ---: | ---: | ---: |
| v97, direkter Stationszugriff | 0:48 | 1:43 | 2:25 | – |
| v98, direkter Stationszugriff | 1:06 | 3:45 | 10:34 | 13:28 |
| v98, zusätzlich drei Hofaufträge | 1:06 | 3:20 | 9:41 | 12:35 |
| v98, mit Laufwegen bis Hof C | 1:50 | 5:56 | 13:07 | – |

Alle Angaben sind simulierte Minuten und Sekunden. Die direkten Läufe rechnen Sammelzeit pauschal ein. Der letzte Lauf verwendet Laufsteuerung und Interaktionen an den Stationen. Die Tests messen keine menschliche Spielzeit. Suche, Einarbeitung und persönliche Spielweise verändern die Dauer.

Der Funktionstest `python tests/terminals.py` prüft die 23 Bildschirme, die Zuordnung der 26 Angebote, den Kauf von Volumen und die Auswahl einzelner Teile. Er prüft die Szenendaten und das Menü in Chromium mit WebGL sowie mit Touch im Canvas-Modus. Er prüft keine Bildpunkte.

Die Befehle für die drei v98-Läufe sind `node tests/game.test.cjs --campaign`, `node tests/game.test.cjs --campaign --jobs` und `node tests/game.test.cjs --campaign --walk --gates`. Der erste Lauf prüft auch den Verkauf nach dem Endziel und das Neuladen.

# Recyclinghalle · v97

## Spieltempo

Die Rechnung für v89 nennt den Umsatz pro Minute bei sofortiger Lieferung. Sie enthält keine Zielzeit für das gesamte Spiel. Für v97 lief jede Metalllinie zwei Minuten lang mit eigenem Startbestand. Der Test prüfte die Pulte einmal je Sekunde und bediente sie, sobald es möglich war. Er enthält die tatsächliche Verarbeitung und die Lieferpausen. Laufwege, Menüzeit, Nebenaufträge, Reststoffverkauf und Windräder fehlen.

| Metalllinie | Erwartet in 120 s nach v89 | Tatsächlich in 120 s | Teile verkauft | Bestellungen und Starts |
| --- | ---: | ---: | ---: | ---: |
| A1 Metallwaage | $560 | $515 | 74 | 48 |
| B1 Schrottpresse | $645 | $631 | 59 | 9 |
| C1 Stahlwerk | $672 | $672 | 48 | 1 |

Der feste Messzeitraum endet auch dann, wenn eine Charge noch läuft. A1 blieb 8,0 % unter der Rechnung, B1 blieb 2,2 % darunter. C1 erreichte die Rechnung. Gegenüber B1 brachte C1 in zwei Minuten $41 mehr. Der größere Vorteil ist der automatische Nachschub. Währenddessen kannst du den Kran bedienen oder Aufträge erledigen.

Für alle drei Tore brauchst du insgesamt $531. Das umfasst Hof A für $45, Transporter und Lager B für weitere $188 sowie beide Lagerpressen und Hof C für weitere $298. Bei den gemessenen Durchschnittserlösen dauert es rechnerisch ab Hof A rund 44 Sekunden an A1 und weitere 57 Sekunden an B1, um die nächsten Käufe zu finanzieren. Diese Rechnung berücksichtigt keine Wege.

Die 34 Käufe kosten zusammen $1.858. Hinzu kommen $519 für die vier Werksautomatiken und den Auto-Export. Nach dem direkten Weg zu Hof C bleiben davon $1.846. Das entspricht rund 5 Minuten und 30 Sekunden Umsatz am Stahlwerk. Damit ist nur das Geld für die Käufe vorhanden. Für die Freischaltungen brauchst du zusätzlich unter anderem Kartons, Helferlieferungen, die Kranprobe, einen Sortiersieg und verkaufte Generatoren. Das ist keine Messung der gesamten Spielzeit.

## Was bringt der Kauf?

- Zwei abgeschlossene Pickup-Kurztouren bringen je $24 Bonus. Sie decken den neuen Kaufpreis von $48. Vorher waren vier Bonuszahlungen für $90 nötig. Transporter, Lager und Lagerpresse sind vorausgesetzt. Für Sperrgut und große Ladungen bleibt der Transporter sinnvoll.
- Die schnellste Metallpresse spart bei zehn Hüben 9,3 Sekunden gegenüber der Grundstufe. Bei seltenen Einwürfen hilft die Automatik mehr. Der größere Trichter nimmt auch sperrige Metallgeräte an.
- Die Lebendfalle kostet $11. Drei gerettete Teile bringen $15 zusätzlich. Das schnelle Sortierband kostet $50. Vier Siege mit je $36 decken den Kaufpreis gegenüber vier normalen Siegen mit je $20.
- Die Werkbank enthält vier Bandstücke. Du kannst die Metallstrecke beim Kauf oder später unter „Anlagensteuerung“ bauen. Bereits passende Abschnitte bleiben erhalten. Bei einem Hindernis oder fehlendem Material bleibt der Bestand unverändert.
- Der Helfer kann beim Kauf die Metallversorgung übernehmen und Material nachbestellen. Sammler, Trichter und Kartonband lassen sich ebenfalls beim Kauf einschalten. Alle Starts sind freiwillig. Bestehende Spielstände behalten ihre Einstellungen.

## Sammelroboter

Jede Flottengröße startete mit derselben Halle und 4.000 Teilen. Das Sortierband sowie die Automatik der Metallpresse und der Kartonbox waren eingeschaltet. Kein Helfer und keine Hoflinie arbeiteten mit. Die Roboter benötigen freie Fahrwege.

| Anzahl | Verkaufte Teile in 120 s | Erlös | Mehrerlös gegenüber einem Roboter weniger | Einzelpreis v96 → v97 | Geschätzte Zeit bis zur Kostendeckung des letzten Kaufs |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 14 | $76 | $76 | $65 → $65 | 1,7 min |
| 2 | 27 | $136 | $60 | $90 → $65 | 2,2 min |
| 3 | 33 | $164 | $28 | $120 → $65 | 4,6 min |
| 4 | 38 | $191 | $27 | $150 → $65 | 4,8 min |
| 5 | 40 | $202 | $11 | $180 → $35 | 6,4 min |

Die Kostendeckung ergibt sich aus dem Einzelpreis geteilt durch den zusätzlichen Erlös pro Minute. Sie setzt voraus, dass der Mehrerlös gleich bleibt. Die Teile liegen mit der Zeit weiter auseinander. Laufwege, Rückstau und die Auswahl der Teile können das Ergebnis ändern. Pro Flottengröße gab es einen Durchlauf. Frühe Käufe lohnen sich hier am schnellsten. Bei kurzer Restspielzeit kann der fünfte Roboter trotz des niedrigeren Preises zu spät kommen.

Die gesamte Flotte kostet jetzt $295 statt $605. Preise gelten ab dem Kauf. Bei älteren Spielständen bleiben vorhandene Roboter und Guthaben unverändert.

## Ton

Rollwagen, Elektrotransporter und Pickup haben getrennte Fahrgeräusche. Das Fahrtempo steuert Lautstärke und Tonhöhe. Kunststoff hat eigene Geräusche für den Aufprall und die Zerkleinerung. Die schnellen Pressen verwenden zeitlich gekürzte Aufnahmen mit erhaltener Tonhöhe. An den Rampen beginnt das Arbeitsgeräusch beim Einzug. Der Abschluss hat ein kurzes eigenes Signal.

## Tests

- `npm run build` und `npm test` prüfen die Spiellogik, darunter blockierte Baupläne und die Abrechnung.
- `node tests/game.test.cjs --pace` startet die acht getrennten Zeitmessungen. Einzelne Läufe lassen sich mit `--pace A1 B1 C1` oder `--pace R1 R5` auswählen. Der Startwert des Zufallsgenerators ist 97. Die Simulation läuft mit 60 Bildern pro Sekunde.
- `python tests/audio.py` dekodiert alle 32 Dateien in Chromium. Der Test misst Dauer, Pegel, Stummschaltung und den Unterschied zwischen den Fahrgeräuschen. Er ersetzt keine subjektive Hörprobe.
- `python tests/upgrades.py`, `python tests/activation.py` und `python tests/resume.py` prüfen den Kauf, die Schnellstarts, die Bedienung mit Maus und simuliertem Touch sowie das Neuladen.

# Recyclinghalle · v96

## Was sich beim Ausbau ändert

| Kauf oder Ertrag | v95 | v96 |
| --- | ---: | ---: |
| Erster Sammelroboter | $135 | $65 |
| Alle fünf Roboter zusammen | $1.230 | $605 |
| Alle 34 Käufe am Upgrade-Bildschirm einschließlich Roboter | $2.835 | $2.210 |
| Vier Werksautomatiken und Auto-Export zusammen | $890 | $519 |
| Automatisch angelieferter Karton | $2 | $4 |
| Bandstücke beim Kauf der Werkbank | 0 | 4 |
| Höchster Erlös pro schneller Sortierrunde | $26 | $36 |

Die Metallpresse und die Kartonbox zahlen für richtig sortierte Teile den vollen Preis. Das gilt auch für Teile vom Helfer, von Robotern und von eigenen Förderbändern. Die Abrechnung erfolgt nach der Verarbeitung. Der Schichtbericht zeigt die beiden Lieferwege getrennt.

Die vier Bandstücke reichen für den ersten Metallbauplan. Für jedes weitere Stück benötigt die Werkbank zwei Metallteile. Nach dem Kauf des schnellen Bandes startet das Sortierspiel im schnellen Modus. Zwölf richtige Teile in Folge bringen zusätzlich $10. Nach der Runde kannst du das normale Band wählen.

Die neuen Preise gelten für künftige Käufe. Frühere Zahlungen und der Bestand im Spielstand bleiben erhalten.

## Bedienung und Tests

Beim Öffnen eines Gebiets erscheint die Anleitung für 16 Sekunden. Bei anderen Käufen zeigt der Bildschirm den nächsten Schritt. Die Anlagensteuerung schaltet Sammler, Kartonband und Nachschub. Beim ersten Magnetkauf bleiben belegte Hände aktiv.

Starte nach dem Build `npm test`. Für den Browser-Test benötigst du Chromium und Python mit Playwright. `python tests/upgrades.py` verwendet für Maus und simulierte Touch-Eingabe je ein neues Browserprofil. Der Test setzt Geld und Aufgabenfortschritt vorab. Er prüft alle 34 Käufe, die drei Gebietshinweise, fünf Schalter und den Spielstand nach dem Neuladen.

# Recyclinghalle · v95

## Spielstand

Die Metallpresse behält den Fortschritt und die Dauer des laufenden Hubs. Beim Rückhub bleibt die Ladung zusammengedrückt. Das Kartonband setzt seine Bewegung an der gespeicherten Position fort. Die Auszahlung erfolgt jeweils nach Abschluss. Ältere Spielstände bleiben lesbar. Sie enthalten noch keine Zeitangaben für diese Abläufe.

Auch beim Neuladen bleibt die Tiersuche aktiv. Das Spiel speichert das Tier, die suchende Person und die Restzeit. Ein getragenes Tier belegt die Hände. Der Magnet schaltet sich bei der Aufnahme aus. Die Suche bleibt ohne Richtungs- und Entfernungshinweise.

Wenn der Browser den Spielstand nicht speichern kann, erscheint eine Warnung. Sie erlischt nach dem nächsten erfolgreichen Speichern. Das Spiel speichert weiterhin pro Browser und Webadresse.

## Bedienung und Prüfung

Der virtuelle Steuerknüppel geht bei Verlust des Zeigerkontakts oder beim Öffnen eines Menüs in die Mitte zurück. Eine automatisch wiederholte Taste startet nach einer Unterbrechung keine neue Bewegung.

Nach dem Build prüft `python tests/resume.py` die Speicherwarnung, den Steuerknüppel und zwei Ladevorgänge im Browser mit simuliertem Touch. `npm test` prüft zusätzlich den Arbeitsfortschritt, die Tierübergabe und die einmalige Auszahlung.

# Recyclinghalle · v94

## Schrott

Am Auslass prüft das Spiel die gedrehten Kollisionskörper. Ist der Platz besetzt, sucht es einen freien Platz innerhalb des Trichters. Der ausgebaute Trichter nutzt zusätzlich den Raum über der Öffnung. Ist auch dort kein Platz, wartet die Ausgabe.

Bei einer Lieferung berechnet Cannon die Bewegung in Schritten von 1/120 Sekunde. Vor der Bildausgabe prüft das Spiel, ob sich die bewegten Quader überschneiden. Es korrigiert Positionen und Geschwindigkeiten. Die Schleife endet, sobald kein Paar mehr korrigiert werden muss, spätestens nach 36 Durchläufen. Bei dichtem Gedränge ist das eine Näherung. Die ruhende Schüttung verwendet weiter die Modellflächen aus v93.

Neue Spielstände enthalten auch die Winkelgeschwindigkeit der Lieferteile. Version 94 liest weiterhin die kürzeren Einträge früherer Spielstände. Ein Teil, das auf einer Rampe nachspringt, bleibt in der Ladung. Die Anlage wartet, bis das Teil wieder ruhig liegt.

## Gebiete und Tiere

Nach dem Öffnen jedes der drei Tore erscheint für 16 Sekunden ein Hinweis zur Bedienung der Linien. Die Lebendfalle bringt sofort 5 $ je gerettetem Teil. Das Teil bleibt für die Verarbeitung erhalten.

Katze und Hund erscheinen jeweils mit einer suchenden Person. Die Person bewegt sich langsam und bleibt in der Nähe des Spielers stehen. Zum Aufnehmen und Abgeben das Ziel ansehen und E drücken oder die Aktion antippen. Für die Rückgabe bleiben 90 Sekunden. Erst die Übergabe bringt 15 $ für eine Katze oder 18 $ für einen Hund. Ein laufender Suchauftrag endet beim Neuladen.

## Zusätzliche Tests

- `node tests/search.cjs` prüft die Bewegungen und die Rückgabe in 50 Suchaufträgen.
- `python tests/stream.py --contacts` prüft die gedrehten Quader der Lieferteile mit einer unabhängigen Berechnung in 1.000 Schritten. Zum Ausschluss von Randberührungen verkleinert der Test jede Halbausdehnung um 0,0001 Spieleinheiten.
- `python tests/stream.py` lädt eine laufende Bestellung erneut. `python tests/stream.py --capacity` prüft zwölf Lieferungen. Alle drei Varianten unterstützen `--wide` für den ausgebauten Trichter.

# Recyclinghalle · v93

## Kontakt im Schrotthaufen

Das Spiel prüft die Dreiecke der sichtbaren Modelle. Das Raster mit 1,6 cm Abstand beschleunigt die Suche. Die Oberflächen bestimmen die endgültige Höhe. Eine Berührung an einer senkrechten Wand genügt nicht als Auflage.

Wenn ein Teil weit über den Rand ragt, sucht das Spiel eine tiefere Position. Nach der Entnahme einer Stütze prüft das Spiel die Auflagen der betroffenen Teile neu. Beim Nachrutschen und Kippen prüft es auch die Zwischenlagen gegen die darunterliegenden Teile.

Das Spiel verwendet 128 Drehlagen pro Material für ruhende Teile. Für den freien Fall verwendet Cannon vereinfachte Körper. Bei schnellen Bewegungen können kurzzeitig Überschneidungen auftreten. Zwischen unregelmäßigen Teilen bleiben Hohlräume.

## Start und Spielstände

Vor jedem Build berechnet `bake-pile.cjs` die Auflagen für den Startbestand und schreibt sie in `src/initial-contacts.json`. Der erste Aufruf mit einem Spielstand aus v92 berechnet die Auflagen neu. Dadurch können Teile ihre Lage ändern. Das Spiel kennzeichnet die neuen Daten in `pileLayout` mit @.

## Prüfung

Führe `npm run build`, `npm test` und `node tests/contacts.cjs` aus. Die zusätzliche Kontaktprüfung schneidet die projizierten Dreiecke der Modelle unabhängig von der Berechnung im Spiel. Sie prüft die ruhenden Teile nach dem Start, bei voller Kapazität und nach der Entnahme von 24 Stützen. In v93 bestanden alle drei Prüfungen mit 3.936, 10.000 und 9.976 Teilen. Der Startbestand enthält zusätzlich 64 freie Teile.

# Recyclinghalle · v92

## Schrott und Greifen

Die sechs Materialarten verwenden im Haufen und in der Hand dieselbe Geometrie und dieselben Grundfarben. Bei der Aufnahme dreht der Spieler das Teil in die Griffposition. WebGL zeichnet jede Materialart als Gruppe von Instanzen.

Wenn ein Teil zur Ruhe kommt, prüft das Spiel seine Auflage mit den Oberflächen des 3D-Modells. Das Spiel berechnet diese Flächen für 128 Drehlagen je Materialart und tastet die Dreiecke in einem Raster von 1,6 cm ab. Löcher und Rohrbögen können andere Teile aufnehmen. Die Berechnung ist eine Näherung. Kleine Spalten und Überschneidungen bleiben möglich.

Wenn du eine Stütze entfernst, fallen die Teile darüber nach. Freie Teile können seitlich kippen. Unbeteiligte Teile ruhen. Das Spiel speichert die Reihenfolge, die Lage und die Drehung der ruhenden Teile. Beim ersten Laden aus v91 berechnet das Spiel die Auflagen neu.

## Dachtrichter

Eine volle Bestellung enthält 500 Teile. Das Spiel begrenzt die Menge auf die freien Plätze. Jedes Teil startet am Auslass mit eigener Geschwindigkeit und Drehung. Die Anzeige zählt die verbleibenden Teile. Die Ausgabe dauert normalerweise etwa 14 Sekunden. Der ausgebaute Trichter braucht etwa 10 Sekunden. Wenn viele Teile gleichzeitig in Bewegung sind, wartet der Trichter auf freie Plätze für die Physikberechnung.

Cannon berechnet die Bewegung der losen Teile mit vereinfachten Kollisionskörpern. Bei geringer Geschwindigkeit prüft das Spiel die Neigung in acht Richtungen. Auf steilen Abschnitten rutschen Teile weiter. Runde Teile rollen leichter. Erst wenn ein Teil aufliegt, kann es in den ruhenden Bestand wechseln. Beim erneuten Laden setzt der Trichter die Ausgabe fort.

## Prüfungen

- npm run build erstellt die Spieldateien. npm test prüft unter anderem Spielstände, Entnahmen, Lieferungen und die Bestandsgrenze.
- node tests/motion.cjs prüft Bewegungen und Tonsignale bei 30, 60 und 120 Hz.
- python tests/activation.py prüft Sprünge und Hebel mit Tastatur, Maus und simuliertem Touch.
- python tests/stream.py zählt die Ausgaben direkt am Trichter und lädt den Spielstand während der Lieferung.
- python tests/stream.py --capacity prüft zwölf Bestellungen bis 10.000 Teile. Dieser Test deaktiviert den Diebstahl durch Ratten und überspringt die Bildausgabe während der Simulation. Er misst keine Bildrate.

---

# Recyclinghalle · v91

## Schrotthaufen

Der Hallenboden bleibt eben. Die Schrottteile fallen mit unterschiedlichen Drehungen auf den Boden oder auf bereits gelandete Teile. Die Berechnung prüft bei jeder Bahn die erste Berührung der gedrehten Hüllboxen. Die Teile rutschen und rollen nach dem Kontakt nicht weiter. Bei runden Teilen kann deshalb ein kleiner sichtbarer Spalt bleiben.

Der Haufen speichert die Auflage jedes Teils. Wenn du ein tragendes Teil entfernst, berechnet das Spiel die Auflage der betroffenen Teile neu. Die anderen Teile ruhen. WebGL zeigt bis zu 10.000 Teile mit sechs Modellen. Die Entfernung zur Kamera ändert die Modelle nicht. Ohne WebGL zeigt die Ersatzansicht die nächsten 150 Teile als einfache Körper.

Die Materialfolge bleibt erhalten. Der zusätzliche Eintrag pileLayout speichert die Reihenfolge und die Lage. Beim ersten Laden eines alten Spielstands verteilt das Spiel die Teile neu.

## Bedienung

Drücke zu Fuß die Leertaste oder tippe auf „Springen“. Mit Q wirfst du ein Teil. Fahrzeuge, Kräne, Rollwagen und Bandbau behalten ihre bisherige Bedienung.

Die Lagerpresse, die Autopresse und die beiden Pressen im Industriehof haben sichtbare Kolben, Markierungen und Leuchten. Bei Druck und Rücklauf hörst du verschiedene Geräusche. Die Kunststoffpresse öffnet sich zum Hebel. Die Kartonwalze hebt sich für jeden Karton. Der Pfeil am Sortierband zeigt den Weg des Materials. An den neun Rampen bewegen sich die Führungen mit dem Scanner.

## Tests

Mit npm run build erstellst du die Spieldateien. npm test prüft auch den Haufen und die Spielstände. node tests/motion.cjs prüft die Bewegungen und Tonsignale bei 30, 60 und 120 Hz. python tests/activation.py prüft Sprung, Hebel und Pressen in Chromium mit Maus, Tastatur und simuliertem Touch.

---

# Recyclinghalle · v90

## Schrotthaufen

Die WebGL-Ansicht zeigt eine zusammenhängende Oberfläche aus Dreiecken. Jedes obere Teil hat eine eigene Auflagefläche. Die Materialfolge und die Zellen des Spielstands bleiben erhalten. Die Drehung, die Neigung und die Position hängen von der Zelle und der Füllhöhe ab. Deshalb liegen einzelne Teile nach dem Laden von v89 etwas anders.

Der Haufen verwendet weiterhin Instanzen. Nur lose Teile haben einen eigenen Physikkörper. Die Kontaktprüfung nutzt die gedrehte Hüllbox des losen Teils. Sie prüft die oberen Teile und die Dreiecke in den benachbarten Zellen. Die Hüllboxen vereinfachen Rundungen und Öffnungen. Die Ansicht ohne WebGL verwendet waagerechte Auflagen.

## Maschinen

Ziele mit leeren Händen auf den Griff. Klicke mit einer Maustaste oder drücke L oder R auf dem Touchscreen. Die Aktionstaste und E funktionieren weiterhin. Ziele auf das Material, wenn du ein Teil entnehmen willst. Die Lagerpresse lässt sich auch vor Ablauf der Wartezeit starten.

Die Metallpresse hat eine durchgehende Kolbenstange. Jede Ladung liegt auf der Stahlplatte. Die Pressplatte verformt jedes Teil erst bei Kontakt. Die Teile bleiben während des Rückhubs flach. Die grünen Segmente zeigen den Füllstand. Die gelben Segmente zeigen den Hub. Die rote Leuchte zeigt eine blockierte Aktion oder einen Fehlwurf an.

Für den automatischen Betrieb bleibt der eigene Startablauf erhalten. Ein automatischer Start bewegt die Hand des Spielers nicht.

## Tests

- `npm run build` erstellt das Spiel.
- `npm test` prüft auch die Auflage bei Startbestand und bei 10.000 Teilen. Der Pressentest prüft die Position der Ladung und den Kontakt der Kolbenstange während des gesamten Hubs.
- `python tests/activation.py` prüft in Chromium die Trefferbereiche aller 15 Griffe. Der Test startet die Metallpresse und das Kartonband mit Maus und simulierten Berührungen. Er prüft beide Auszahlungen.
- `python tests/hands.py` prüft die Handsteuerung. In der Cloud kann Playwright die Testdateien direkt aus einer temporären Kopie ausliefern.

# Recyclinghalle · v89

## Starthaufen und Hände

Die Materialfolge und die Speicherfelder sind unverändert. Das Raster ist jetzt 0,63 × 0,85 m groß, damit auch Gehäuse und Rohrbögen hineinpassen. Deshalb können die Teile eines alten Haufens an etwas anderen Orten liegen. Die sichtbare Oberseite jeder belegten Säule steht auf verdichteten, eingefärbten Schichten. Die Schichthöhen variieren je Säule reproduzierbar. Die untersten Teile stehen direkt auf dem Boden.

Lose Körper prüfen die überdeckten Zellen mit ihrer achsenparallelen Hüllbox. Fällt eine Auflage weg, wird der Körper wieder aktiv. Für Fußwege bleibt die geglättete Höhe erhalten. Die grobe Hülle kann an runden Teilen oder Modellöffnungen noch zu früh Kontakt melden. Die verdichteten Schichten haben keine Einzelphysik.

Die WebGL-Zielprüfung nutzt auch für instanzierte Teile die Modellgeometrie. Die Randtoleranz für Maus und Touch bleibt erhalten. Beim Ablegen über einem anvisierten Teil bestimmt dessen Trefferentfernung den Ablagepunkt. Die sechs Hilfsmodelle zur Trefferprüfung werden wiederverwendet. Position und Ausrichtung des obersten Teils werden je Säule zwischengespeichert.

## Lieferpausen

An B-Rampen sinkt die Lieferpause von 20 auf 16 Sekunden. Jede gebaute Windkraftanlage verkürzt die Pause an C-Rampen um zwei Sekunden. Der Werkbildschirm zeigt die aktuelle Zeit. Laufende Timer bleiben beim Laden erhalten. Für die separaten, gemischten Lieferungen bleiben die alten Zeiten bestehen.

Rechnerischer Umsatz pro Minute bei sofortigem Abruf jeder vollständigen Standardlieferung, ohne Laufwege, Aufträge oder Reststoffverkauf. Alle Rampen eines Hofs teilen sich das Lieferfenster. Die Werte lassen sich daher nicht addieren.

| Hof und Lieferpause | Metall | Papier | Sortierung bzw. Granulator |
| --- | ---: | ---: | ---: |
| A · 12 s | $280 | $145 | $235 |
| B bis v88 · 20 s | $258 | $135 | $216 |
| B ab v89 · 16 s | $322,50 | $168,75 | $270 |
| C · 20 s | $336 | $174 | $288 |
| C mit drei Windrädern · 14 s | $480 | $248,57 | $411,43 |

## Regressionstests

`npm test` prüft auch die 15 Hebel, Kontaktflächen und Zellgrenzen bei Startbestand und 10.000 Teilen, das Aufwachen nach Entnahme der Unterlage, den Erlös je Lieferintervall und alle vier Windparkzustände. Für die Handtests siehe README. Ein echter Smartphone-Test und eine Messung der Bildrate auf schwacher Hardware stehen aus.

# Recyclinghalle · v88

Die Unterkante im Starthaufen berücksichtigt die Drehung des Teils. Lose Fracht verwendet die Modellmaße einschließlich Anbauteilen. Nach dem Physikschritt werden Überschneidungen mit dem Boden und festen, achsenparallelen Wänden korrigiert. Die verdichteten Schichten des großen Haufens bleiben eine vereinfachte Darstellung.

Handsteuerung und Zielanzeige verwenden dieselbe Trefferreihenfolge. Der Materialhinweis kennzeichnet Fehlwürfe. Hebel an Pressen, den beiden Reststoffmaschinen und neun Hoframpen schwenken bei erfolgreicher Betätigung nach unten und federn zurück.

## v87

## Einzelne Hände an Puffer und Werkbank

Der Bandpuffer zeigt bis zu vier Teile in getrennten Plätzen. Die Plätze folgen der Bandrichtung und rücken nach der Entnahme wieder zusammen. Der Spielstand merkt sich weiter die Mitte des Moduls. Wer einen vollen Puffer oder ein ungeeignetes Teil anvisiert, behält das Teil in der Hand.

An der Werkbank verarbeitet die Maustaste oder die Touch-Taste L/R nur das Metall dieser Hand. E verarbeitet weiterhin die gesamte passende Ladung. Die Werkbank verbraucht das Metall beim Einlegen.

Alle neun Rampen haben Materialzeichen und farbige Einfahrtspfeile. Die Wimpel über den Fahrbahnen und die Bäume hinter den Außenmauern lassen die bisherigen Wege frei. Die neuen Details sind für die WebGL-Ansicht gedacht.

## Prüfablauf

Nach dem Build prüft `python tests/hands.py` in Chromium mit Python Playwright je 42 Fälle mit Maus und emuliertem Touch. Die lokale Testkopie setzt Position, Blickrichtung und Ladung und unterdrückt das Zeichnen während der Interaktion. Sie prüft die Identität der Teile in beiden Händen, einschließlich der falschen Materialien an den Rampen. Kran und Schüttgut haben eigene Bedienelemente.

## v86

## Zwei Hände, Sprint und Tiersuche

Linke und rechte Maustaste bedienen jeweils eine Hand. Auf Touch gibt es L und R. Beim Ablegen eines Teils bleibt das andere in derselben Hand. Vor dem Verarbeiten lässt sich ein bestimmtes Teil direkt anvisieren und mit der freien Hand entnehmen. Für größere Stücke gelten weiterhin die Traglimits. Ältere Spielstände übernehmen die bisherige Reihenfolge. Neue Spielstände speichern für jedes getragene Teil die Hand.

Das Kartonband startet von Hand ab einem Teil. Die Automatik startet bei drei Teilen. Während der Verarbeitung ist die Entnahme gesperrt.

Shift oder die Sprinttaste halten, um ohne Zeitlimit zu sprinten. Der Modus „Sprint umschalten“ wird in den Einstellungen gespeichert. Pausen und Fokusverlust beenden den aktuellen Sprint. Mit Rollwagen, Tablet oder im Fahrzeug ist Sprinten gesperrt.

Eine Tiersuche dauert 45 Sekunden, ab Freischaltung des Umschlaglagers 60 Sekunden. Die Anzeige wechselt in den letzten zehn Sekunden die Farbe. In Menüs und bei ausgeblendetem Tab steht die Zeit still. Nach Ablauf verschwindet das Tier ohne Finderlohn.

## Upgrades

Bildschirm und Tablet bieten dieselben 26 illustrierten Karten. Die Kategorien Ausrüstung, Maschinen, Automatik, Transport und Hofausbau filtern die Karten. „Alle“ zeigt den gesamten Katalog. Oben stehen der Kontostand und der Rückweg. Ausbauziele, Anlagensteuerung und Maschinenabrechnung lassen sich bei Bedarf öffnen. Die Zeichnungen sind eigene Vektorgrafiken in `src/upgrade-art.ts`.

## Version 85

## Windpark und Reservierungen

Im Werk (G) liefert „Liefern“ bis zur offenen Auftragsmenge auf einmal. Teilmengen bleiben angerechnet. Der Preis auf der Taste berücksichtigt den Bonus nur bei Abschluss. Die nächste Bestellung erfordert einen neuen Tastendruck.

Unter „Für Automatik sperren“ lässt sich die restliche Auftragsmenge oder der Bedarf für das nächste Windrad schützen. Die Automatik verarbeitet und verkauft dann nur den Überschuss. Handbetrieb bleibt möglich. Ohne Auswahl arbeiten die Maschinen wie in v84. Die Reservierung wird gespeichert.

Ab Industriehof C kann man mit den fertigen Produkten drei Windräder bauen. Der Bau verbraucht den Bestand ohne Verkaufserlös. Die Windräder drehen sich hinter dem Ostzaun im WebGL-Modus. Der Bonus gilt auch bei vereinfachter Darstellung.

| Bau | Bedarf für dieses Windrad | Gesamttempo der Fertigung |
| --- | --- | --- |
| 1 | 1 Generator | 115 % |
| 2 | 2 Generatoren und 2 Ersatzteilkisten | 130 % |
| 3 | 3 Generatoren, 3 Ersatzteilkisten und 6 Barren | 145 % |

Der Bonus gilt nur für die vier Werkstätten. Nach dem letzten Ausbau endet die Windparkreservierung. Die Produktion läuft im Werkfenster weiter. Bei niedriger Bildrate läuft die Fertigungsuhr unabhängig von der kürzeren Schrittweite für die Physik. Im Leerlauf entfallen wiederholte Aktualisierungen des Menüs.

## Version 84

### Vom Schrott zum Generator

Korrekt verarbeitete Teile liefern neben dem bisherigen Erlös verwertbare Reste. Das Lager zählt Metall, Altpapier und Kunststoff. Der erste Ausbau kostet $45 am großen Bildschirm in der Halle. Mit G oder „Werk“ öffnet sich die Fertigung.

| Hof | Werk | Pro Durchgang | Zeit | Verkauf |
| --- | --- | --- | --- | --- |
| A | Gießerei | 3 Metallreste → 1 Barren | 4 s | $9 |
| A | Papiermühle | 3 Altpapier → 1 Karton | 4 s | $7 |
| B | Montage | 1 Barren + 1 Karton → 1 Ersatzteilkiste | 7 s | $34 |
| C | Motorenwerk | 2 Ersatzteilkisten + 3 Kunststoff → 1 Generator | 12 s | $128 |

Ein Verkauf verbraucht das Produkt. Wer es einlagert, kann es später weiterverarbeiten. Der erste verkaufte Barren bringt zusätzlich $10 Auftragsbonus. Die Aufträge wechseln anschließend und verlangen mit der Zeit größere Mengen.

Nach zwei Durchgängen pro Rezept lässt sich die jeweilige Automatik kaufen. Nach drei verkauften Generatoren ist der automatische Generatorverkauf erhältlich. Die Fertigung läuft im Spiel und im Werkfenster. Beim Beenden wird der Fortschritt gespeichert. Es gibt keinen Offline-Ertrag. Alte Spielstände übernehmen den bestehenden Betrieb und starten mit leerem Restelager.

Die vier Werkstätten nutzen vorhandene Bauflächen. Die Animationen zeigen die Produktion an. Der Materialtransport zwischen den Werkstätten erfolgt über das gemeinsame Lager. Die neuen Fassaden, Stationsgesichter und Hallenpanoramen sind für WebGL erstellt. Die vereinfachte Darstellung behält das gleiche Fertigungsmenü. Die neuen Formen und Symbole sind im Projekt erzeugt.

## Version 83

An jeder der neun Hofmaschinen erscheinen im Umkreis von acht Metern Name, Preisfaktor und Zustand. Während der Verarbeitung zeigt die Anzeige den Fortschritt, die Stückzahl und den erwarteten Erlös der laufenden Charge. Fremdmaterial wird separat gezählt. Ohne Nachschub zeigt die Vollautomatik die verbleibende Wartezeit oder die Ursache der Blockade.

Die Pulte reagieren auf das Bedienfeld und dessen Schild. Beim Aufheben neben einem Pult hat ein direkt anvisiertes Teil Vorrang. Auf der Hand getragene Teile haben im Spielstand einen eigenen Eintrag und bleiben nach dem Laden in der Hand. Bestehende lose Gegenstände aus früheren Versionen bleiben lose.

Jeder Takt arbeitet mit einer festen Gruppe passender Teile. Entnommene Teile bringen keinen Erlös. Neu hinzugekommene Teile müssen einen eigenen Takt durchlaufen. Der nächste Takt beginnt nach dem Absetzen der Ware. Die automatische Anlieferung prüft neben der Position auch die Ausrichtung und den Überstand abgestellter Fahrzeuge. Inaktive Maschinen benötigen keine regelmäßige Aktualisierung der Animation. Gleichzeitig abgeschlossene Takte werden gemeinsam gespeichert.

## Version 82

M oder „Hofplan“ öffnet den Gesamtplan. Eine Maschine in einem freigeschalteten Abteil lässt sich als Ziel markieren. Der weiße Punkt zeigt den eigenen Standort. Die Richtung orientiert sich an den Toren. Der Pfeil berücksichtigt keine einzelnen Hindernisse. An der Rampe liefert das gelbe Pult acht Teile. Das grüne Pult startet und stoppt die Verarbeitung. Die Ware lässt sich auch selbst hinlegen, mitnehmen oder vor der Abrechnung wieder aufheben. Falsches Material bleibt auf der Fläche liegen und verhindert die automatische Nachbestellung.

| Bereich | Arbeitsweise | Je Takt | Metall | Papier | Dritte Linie |
| --- | --- | --- | ---: | ---: | --- |
| A · Anlieferhof | Ein Start je Portion | 2 Teile in 2,4 s | $56 | $29 | Handsortierung $47 |
| B · Umschlaglager | Eigenständige Verarbeitung nach Anlieferung | 3 Teile in 1,8 s | $86 | $45 | Sortierband $72 |
| C · Industriehof | Verarbeitung mit automatischer Nachbestellung | 4 Teile in 1,2 s | $112 | $58 | Kunststoffgranulat $96 |

Die Erlöse gelten je vollständiger Standardlieferung mit acht passenden Teilen. Die Berechnung erfolgt pro Teil mit dem Faktor 1, 1,5 oder 2, auf ganze Dollar gerundet. Für Kunststoff gilt der Grundwert der Kunststoffmaschine von $6. Die Erlöse zählen zum Schichtbericht. Spezialaufträge an den bisherigen Pressen behalten ihre eigenen Bedingungen.

B und C sind ab Werk ausgeschaltet. Im Upgrade-Menü unter „Recyclinghof · Maschinen und Erlöse“ lassen sie sich auch aus der Ferne steuern. C hat eine gemeinsame Anlieferung für alle drei Linien und die bisherige Mischlieferung. Das Umschalten auf eine andere C-Linie stoppt die vorherige. Der Nachschub braucht mindestens 20 Sekunden zwischen Lieferungen, eine freie Fläche und Platz im Bestand. Während Pausen oder außerhalb des Spiels entsteht kein Umsatz.

Bestehende Spielstände erhalten die neuen Zähler mit dem Wert null. Die laufende Verarbeitung startet nach dem Laden mit den noch vorhandenen Teilen neu. Die Aktivierung, Erlöse und die verbleibende Lieferzeit bleiben gespeichert. Es gibt keine neuen externen Assets.

## Version 81

Im Anlieferhof A stehen türkisfarbene Umschlaghallen, im Lager B Containerstapel mit Portalkränen und im Industriehof C Silos und Schornsteine. Alle neun Rampen sind überdacht und von mehreren Seiten beschriftet. Der Hofplan zeigt die drei Rampen des aktuellen Bereichs. Der weiße Pfeil zeigt die Blickrichtung. Der gelbe Pfeil unter dem Plan weist zum nächsten Wegpunkt der Ausfahrt. Die Distanz ist eine Orientierung über die Tordurchfahrt und berücksichtigt Umwege um Gebäude nicht.

Die neuen Modelle und Texturen entstehen im Spiel aus eigener Geometrie und Canvas-Zeichnungen. Für diesen Stand kamen keine externen Assets hinzu. Die Szenerie jenseits der Zäune ist Kulisse. Bewegliche Tore, Pressenstempel und die veränderliche Kontrollleuchte bleiben unabhängig von den zusammengefassten statischen Bauteilen. Die WebGL-Ansicht nutzt eine kürzere Sichtweite mit Nebel. Im einfachen Renderer bleiben die reduzierte Geometrie und der Rückweghinweis erhalten. Die Maße der Höfe und das Speicherformat sind unverändert.

## Version 80

In Version 80 suchen bis zu fünf Kleinteile-Sammler selbst Ziele in der Starthalle. Der Ausbau kostet nacheinander $135, $175, $230, $300 und $390. Die gemeinsame Steuerung bleibt am Sortierband und im Maschinenmenü. Der Spieltest schaltet alle fünf frei. Im normalen Spiel ist der erste Kauf nach der Freischaltung von Sortierband und Anlieferhof möglich.

Die Wegsuche bevorzugt lose kleine Metallteile und Karton. Sind keine erreichbar, überprüft sie eine wechselnde Auswahl der obersten Teile des Haufens. Reservierungen werden beim Pausieren oder bei einem verlorenen Ziel freigegeben. Beim Laden eines älteren Spielstands übernimmt der erste Roboter die vorhandene Ladung. In neuen Spielständen werden Position und Ausrichtung jedes Roboters gespeichert. Das laufende Ziel wird nach dem Laden neu bestimmt.

## Vorheriger Stand

Ausgangspunkt von Version 79 war v78. Der erste Sicherungspunkt 21a917e entfernt die vier grünen Balken vor dem METALL-Schild. Der zweite ergänzt die rechte Hebelkonsole, die positionsabhängige Hebelgeräuschquelle und die Anzeige der Presszeiten. Nur Änderungen an Größe, Geschwindigkeit oder Automatik bauen den Trichter neu auf.

Die Kontrollleuchte ist im Leerlauf graublau, bei Beladung türkis und während des Pressens orange. Die Anzeige nennt die Restzeit in Sekunden. Bei weiterer Beladung kann die Automatik ihre Wartezeit neu setzen.

## Wiederaufnahme

Im Projektordner mit npm ci, npm run build und npm test prüfen. Der Build aktualisiert die Dateiadressen für den Browser. Im Spieltest unter /?playtest=1 die Automatik prüfen, im normalen Spiel unter / die Handpresse. Die Spielstände liegen getrennt im jeweiligen Browser und sind im Quellcodearchiv nicht enthalten.

Vor dem nächsten Update die Versionsnummer in src/game.ts mit der nächsten Sites-Version abgleichen. Fertige Änderungen jeweils in Git sichern und nach der Veröffentlichung eine neue Projektkopie exportieren.

## Kollisionen und Darstellung

Die Kollisionen für Fußwege verwenden an die Grundflächen angepasste Rechtecke. Bei gedrehten Fahrzeugen dreht sich das Rechteck mit. Bei einem alten Spielstand innerhalb einer neuen Sperrfläche bleiben Schritte zum Rand möglich. Die Sammelmaschine hält vor dem Spieler und setzt ihre Fahrt fort, sobald der Weg frei ist. Der Hofhelfer wartet ebenfalls. Der Magnetkran startet für neue Freischaltungen etwas neben der Fahrspur, mit dem Magneten über dem bisherigen Ziel.

Für losen Schrott verwenden Maschinen und Sammelroboter vereinfachte Physikkörper. Der elektrische Transporter, die Kräne und der Hofhelfer müssen an den Lieferstellen über lose Ware greifen können. Ihre Sperrflächen gelten daher für die Bewegung des Spielers. Beim automatischen Übergang in die Maschinen wird die Förderbandfracht durch die Einlassfläche geführt.

WebGL fasst feste Gehäuseteile zusammen und prüft den Sichtbereich des Schrotthaufens vor dem Zeichnen. Die Haufenform wird für diesen Test als elliptischer Zylinder mit Sicherheitsrand behandelt. Die gespeicherten Teile und ihre Positionen bleiben erhalten.
