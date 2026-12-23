# Recycling Empire · V101.0
## Funktionales Endgame: Außendienst, Fuhrpark und zweiter Standort

V100.26 (Zeitsteuerung und Leistungsdiagnose) bleibt unverändert über den veröffentlichten Quellstand `ec0ba0d5ab9a85d375f7034d7e48b8d8da4da791` wiederherstellbar. Die Spielstände bleiben auf ihren bestehenden normalen bzw. separaten Spieltest-Schlüsseln; neue Geschäfts- und Fahrzeugdaten haben einen eigenen versionierten Teil der Speicherung. Beim ersten Speichern eines alten Spielstandes wird zusätzlich eine bytegenaue V100.26-Sicherung im Browser angelegt, bevor die neue Version denselben Fortschritt speichert. QA-Änderungen via F4 bleiben ungespeichert.

### So spielt sich der Außendienst

1. Industriehof freischalten, an einer Auftragstafel im Tab **Unternehmen** die Straßenlizenz erwerben. Der Straßentransporter steht anschließend hinter der Ostausfahrt des Industriehofs.
2. **Kundenaufträge** (Selbst fahren oder Fahrer losschicken) zeigt bis zu vier Angebote mit Region, Material, Menge, erforderlichem Fahrzeug, einfacher Wegstrecke in Kilometern und Belohnung. Ablehnen entfernt das Angebot sofort; neue Angebote werden nach 75 aktiven Spielsekunden nachgefüllt. Ein eigener Kundenauftrag und nach Anstellung des Vertragsfahrers ein unabhängig delegierter Kundenauftrag können parallel laufen; der interne Betriebsauftrag ist davon unabhängig.
3. Mit **M** die schematische Regionskarte ansehen. Die Kundenregion wird farblich markiert, nicht der genaue Kundenstandort; es gibt keine neue GPS-Nadel. Die Straße hat Beschilderung und ausgewiesene freie Ladebuchten.
4. Am Fuhrpark in den gewünschten freigeschalteten Wagen einsteigen (**E**), mit **WASD** fahren, mit **V** die Kamera wechseln. Fahrzeuge wechseln nur am Fuhrpark bei freier/unbeladener Parkposition; die vorherigen Fahrzeuge der Fabrik bleiben erhalten.
5. Innerhalb der Abholbucht beim Kunden parken, aussteigen und seitlich neben das Fahrzeug stellen. **X** (Touch: Laden) löst den passenden echten animierten Ladevorgang aus. Das passende Fahrzeug und der tatsächliche Standort werden geprüft; bei blockierter Rampe wartet die Verladung. Die transportierte Kundenladung bleibt beim Speichern und Laden erhalten; ein in der Fahrerkabine gespeicherter Spieler steht nach Neuladen sicher daneben.
6. Zur Rückgabestelle am Fuhrpark fahren, parken, aussteigen, **X** (Touch: Entladen). Alternativ kann nach Kauf das eigene Außenlager Waren annehmen. Erst nach vollständigem Entladen wird der Bonus einmalig ausgezahlt. Laden ohne Rückgabe ergibt noch kein Geld.

### Erweiterung der Welt

Physisch zusammenhängendes Straßennetz vom Industriehof aus, mit fünf Kundenregionen (Wohngebiet, Supermarkt, Baustelle, Werkstatt, Logistikzentrum) sowie einem eigenen kaufbaren Satellitenhof. Hauptstraße und Seitenstraßen besitzen feste Paving- und Bodenkollisionen. Standorte haben einfache Gebäudehüllen, freie Abholbuchten; die bisherigen Fahrspuren im Industriehof bleiben frei, da der Fuhrpark auf eine separate neue befestigte Fläche hinter der Ostausfahrt verlegt wurde. Entfernungen sind entlang der Straßenachsen vom Fuhrpark berechnet, maximal etwas über einen Kilometer einfach.

### Fuhrpark und Unternehmensausbau

| Option | Preis | Funktion |
|---|---:|---|
| Straßenlizenz | $150 | neuer Transporter und erste Kundenaufträge |
| Abschleppwagen | $185 | einzelne Wracks; animiertes Hochziehen per Seilwinde |
| Tieflader | $280 | Pkw-/Wracktransport mit absenkbarer Fahrzeugrampe |
| Lkw | $360 | größere Gewerbeladungen/Sperrgut |
| Außenlager | $400 | zweiter tatsächlicher Abgabeort, nach vier manuellen Rücklieferungen |
| Vertragsfahrer | $220 | nach drei manuellen Rücklieferungen; einzelne Angebote delegieren |
| Geplante Abholroute | $200 | nach fünf Touren plus Lkw, Außenlager und Fahrer |

Alle Fahrzeugklassen sind im separaten Playtest freigeschaltet und können am Fuhrpark ausgewählt werden.

Nach Freischaltung des Fahrers kann jedes Angebot einzeln über „Selbst fahren“ oder „Fahrer losschicken“ übernommen werden. Eine delegierte Tour benutzt ein separates Dienstfahrzeug der geforderten Klasse, fährt tatsächlich von einem eigenen Fahrer-Depot zum betreffenden Kunden, lädt, kehrt zurück und entlädt. Auftragsfortschritt, genaue Phase, Fahrzeug und Fracht bleiben über Neuladen erhalten. Bei blockiertem Weg pausiert der Fortschritt. Der Auftrag zahlt nach abgeschlossener Rückkehr einmalig 60 % der manuellen Prämie netto; ein eigener Auftrag kann gleichzeitig weiterlaufen. Der Spieler behält seinen normalen Fuhrpark unabhängig vom Fahrer.

Der zusätzliche Vertrags-Lkw für die fest geplante Route fährt eine feste Rundtour von rund 484 m zwischen Außenlager und Logistikzentrum: leer zum Kunden, lädt dort, fährt beladen zurück, entlädt am eigenen Standort. Die Route läuft rund 180 aktive Sekunden und verdient erst bei vollständiger Rückkehr $42. Wenn der Spieler, ein Fahrzeug oder eine Ladung den Fahrweg blockiert, wartet der Lkw und die zugehörige Tourzeit pausiert, bis der Weg frei ist. Gespeicherte Position und Ladezustand werden aus dem bestehenden Routentimer abgeleitet. Start/Stopp im Unternehmen möglich, keine Offline-Einnahmen. Bei einem delegierten Auftrag zum gemeinsamen Logistikzentrum wird die Ladebucht durch eine einfache Tour-Reihenfolge reserviert: Die begonnene Linienfahrt fährt zu Ende, dann wartet der Linien-Lkw am Außenlager, bis der Kundenfahrer zurück ist. Manuelle Kundenaufträge sind lukrativer.

### Design- und Umfangsentscheidung

In dieser Phase haben die Funktion, Kollisionen, Steuerung, Fahrzeugbetrieb, Speicherstände, Auszahlung und Progression Vorrang. Außenwelt und Lkw nutzen einfache funktionale Modelle; aufwendiger Stadtbau, komplexere individuelle Kunden-Animationen, Audio, Verkehrssysteme mit mehreren autonomen Fahrern und weitere Satellitenstandorte folgen als mögliche spätere Ausbaustufen. Es handelt sich nicht um die grafische Endabnahme einer vollständigen Open World.

### Abnahme

- 66/66 plus 32/32 getrennte Regressionsszenarien nach Integration der Fahrerwahl erfolgreich (98 erfolgreiche Szenarien, keine Fehlermeldungen). Nach der zusätzlichen Absicherung der gemeinsamen Logistikladebucht wurden beide vollständigen Außendienst-Einstiegstests am neu gebauten Release nochmals bestanden.
- Die manuelle Integrationstour nutzt die echten Fahrzeugbewegungs- und Kollisionsfunktionen auf der vollständigen Strecke, nicht Produktions-Teleports. Abgelehntes Angebot verschwindet; angenommene Abholung, Laden, Speichern/Neuladen mit Fracht, Rückfahrt und einmalige Belohnung erfolgreich.
- Abschleppwagen / Tieflader / Lkw je einzeln über die echten Spielaktionen verladen, gespeicherte Ladung/Position (einschließlich Außenlager) korrekt wiederhergestellt und einmalig entladen; Prämien $170, $185 und $345 im gewählten Fixture. Ein in der Kabine gespeicherter Spieler steht beim erneuten Laden sicher daneben.
- Fest geplanter Linien-Lkw: 9.001 Positionen in 20-ms-Abständen mit tatsächlicher Straßen-/Fahrzeughülle, Ladungswechsel und Blockieren getestet. 483,65 m Rundfahrt; reale Spielintegration bei Hindernis, Neuladen während der Tour und einmaligen $42 über den tatsächlichen Routentimer.
- Beauftragter Einzel-Fahrer: fünf Kundenregionen × vier Fahrzeugklassen, 94.297 Prüfpunkte (40-ms-Positionen mit 12-ms-Kollisionsunterteilung); alle Fahrwege auf befestigtem Grund, keine Überlappung der manuellen Ladebuchten, kontinuierliche Rückfahrt. Zusätzlich tatsächliche Auftragstafel, gleichzeitiger manueller Auftrag, blockierter Start, Neuladen mitten auf der Strecke, reduzierte einmalige Auszahlung und gemeinsame Ladebucht geprüft.
- Alte Pressen, Sortierbänder, Roboter, Werkstätten, Upgrades, bestehende Fahrzeugkamera, Musik, F3/F4, C-Menü und 4-Sekunden-Fertigung bei niedriger simulierter Framerate bleiben in den gezielten Regressionen funktionsfähig. Die ursprünglichen Spielstanddaten bleiben erhalten. Keine neue Windows-Hardware-FPS-Messung.
- Die QA-Suite läuft in getrennten Prozessen; eine komplett durchlaufene alte monolithische Langsequenz wird nicht behauptet. Der Browser-Live-Einstieg wird zusätzlich nach Veröffentlichung überprüft.

