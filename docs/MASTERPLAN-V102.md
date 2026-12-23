# Recycling Empire – Neuaufbau des Industrieparks
## Vorgaben
- Ausgangspunkt ist V101.0, Commit 9691c10b52c366defe03de149c7d285216086125. Stabile Version und bisherige Spielstände nicht überschreiben.
- Neue Spiele beginnen weiterhin in der Starthalle. Fortschritt: Handbetrieb → Personal und Fahrzeuge → spezialisierte Produktion → Industriepark → mehrere Standorte und internationale Logistik.
- Funktion, Stabilität, Speichern, Performance und Bedienbarkeit gehen vor Grafik und Audio. Bestehende Spielmechaniken werden weiterverwendet statt neu erfunden.
- Langfristig: bis 1 km² Werksfläche, 20 × 20 km Außenwelt, 60–80 Gebäude, 300+ Maschinen, 500+ Mitarbeiter, 265 Fahrzeuge/Roboter; diese sind Skalierungsziele, keine gleichzeitige Vollsimulation.

## V102: erster überprüfbarer räumlicher Umbau
- Die verstreuten neun Hallenterminals bilden eine Servicegalerie. Die große zentrale Upgrade-Tafel, Maschine/Trichter, Aufnahmepunkte und alte Startmechanik bleiben. Altsaves mit belegter Galerie erhalten eine konfliktfreie Alternative oder behalten die alten Terminalpositionen. Neue Baumaßnahmen dürfen die Galerie nicht überbauen. Bestehende Bänder bleiben erhalten.
- A/B/C: aus 84 verstreuten reinen Lager-Dekorationsflächen werden 36 verbleibende, in Gruppen ausgerichtete Lagerstreifen. Alte Fahrwege, Docks und Lager-Funktionalität bleiben; keine neuen Hindernisse an bisherigen entfernten Lagerstreifen.
- 21 Grundstücke in einem orthogonalen Werksplan mit 12 m Straßen und 31 m+ Rangierflächen. Eine befahrbare Zufahrt vom bestehenden Straßennetz führt zum Park. Straßen, Böden, Kollisionskörper, Plan und QA-Ziele leiten sich aus denselben Koordinaten ab.
- Fünf Grundstücke sind funktional angebunden: Verwaltung öffnet die bestehende echte Auftragsverwaltung; Metall, Papier, Montage und Motoren nutzen die vier vorhandenen Fertigungsketten mit denselben Lagern, Produktionszeiten, Erlösen und sichtbaren Werkstücken. Die alten Fabriken funktionieren weiterhin. Die übrigen 16 Grundstücke sind **reserviert**, keine fertigen Abteilungen.
- Der Testmodus behält QA-Werkzeuge und alle Freischaltungen. Ein separates Layout-Preview verwendet einen eigenen lokalen Speicher, kopiert einen vorhandenen V101-Preview-Stand einmalig; ältere Saves werden nicht geschrieben. Der exakte alte Stand bleibt zusätzlich sicherbar, bevor Migration geschrieben wird.
- Spielstandkoordinaten für lose Teile bis in den Park erweitert. RoadFleet speichert Position und Ladung unverändert.

## V102.1: Warenannahme und Materialfluss
- Park-Grundstücke 5/6 sind nun an den echten Kundenauftrag und seine Materialbuchung angeschlossen. Alte Rücklieferorte bleiben nutzbar; die neue Wiege-/Entladebucht ist zusätzlich anfahrbar. Servicegebühr erst nach echter Entladung unverändert.
- Fahreraufträge und eigene Touren schreiben jede bezahlte Lieferung genau einmal in den Annahmepuffer. Vom physischen Annahmepult werden Chargen ins Lager (120 Einheiten Kapazität) gebucht; vom Lagerpult werden Metall, Karton, Kunststoff und Mischschrott an die vorhandene Fertigung abgegeben. Altfahrzeug/Sperrgut bleiben für spätere Demontage reserviert. Auch diese Lagerbestände können zurück in den Annahmepuffer gestellt werden, damit es keinen Kapazitäts-Deadlock gibt.
- Materialgewichte sind ausdrücklich Schätzwerte pro Spieleinheit. Auftragskarten zeigen Gewicht und untere Fahrtzeitschätzung. Keine doppelten Bestände oder Belohnungen und kein rückwirkend erfundener Altbestand.
- Einzige gemeinsame Bestandsquelle für die vier vorhandenen Werkstätten; noch keine individuellen physischen Containertransporte zwischen den Hallen. Das ist nächster Ausbauschritt.

## V102.2: zentraler Fuhrpark
- Grundstücke 3 (Fuhrpark) und 4 (Parken) sind als weitere funktionale Standorte angebunden. Die vorhandenen vier Fahrzeugtypen werden als echte physische Modelle auf ihren Stellplätzen dargestellt; nur besessene, momentan nicht aktive Fahrzeuge sind dort sichtbar.
- Der Fahrzeugwechsel am neuen Platz funktioniert nur bei anwesendem, leerem, geparktem Fahrzeug. Das alte Depot bleibt nutzbar. Nach dem Wechsel erscheint kein Duplikat des aktiven Fahrzeugs. Standort, ausgewählter Fahrzeugtyp, Ladung und Besitz bleiben gespeichert.
- Fahrzeuge außerhalb des aktuellen Fuhrparks bleiben weiterhin durch das vorhandene RoadFleet-System gesteuert. Volle Flotten-Dispositionszustände, Sprit, Verschleiß und Reparatur sind noch offen, ebenso weitere Spezialfahrzeugtypen. Parkgebäude sind zunächst funktionale Außenpulte statt begehbare Innenwerkstätten.
- Alle neuen Gebäudeflächen werden aus dem Grundstücksplan abgeleitet; Modelle abseits der Kamera sind nicht sichtbar und nicht gekaufte Fahrzeuge werden nicht erzeugt.

## Weiterentwicklung in festen Etappen (offen)
1. Räumliche Abnahme des bestehenden Startbereichs und des modularen Parks, reale Fahr-/Fußwege und Ladeflächen, Spielstandmigration, FPS-Diagnose. Einheitliche Zonendaten für jede künftige Maschine (Fläche, Ein-/Ausgang, Zufahrt, Fußweg, Stellplätze). Keine zusätzlichen Maschinen an beliebigen Koordinaten.
2. Warenannahme, LKW-Waage, Container- und Rohstofflager. Material-/Gewichtsledger vom Kundenauftrag bis zum Lager; getrennte physische und vereinfachte Fernsimulation. Freie Stellplätze, eindeutige Buchungen, kein Recyclingmaterial doppelt vergüten.
3. Physisch bedienbare Fuhrpark-Werkstatt und Stellplätze, Ladebordwände, Container-Systeme, Kran-LKW, Mehrfach-PKW-Transport, Müllpress-, Tank-, Schwerlast-, Gabelstapler- und Radlader-Funktionen. Wartung, Ladung, Kraftstoff/Ladezustand, Kosten und Mitarbeiterzuweisung.
4. Je Produktionsabteilung echte Eingänge, Sortieren, Aufbereitung, Fertigungszeiten, Ausgänge, Lager und Verkauf. Metalle, Kunststoff, Papier/Karton, Glas, Fahrzeugdemontage, Elektro/Batterie, Holz, Textil, Gummi/Reifen, Bauschutt, Sondermüll/Altöl, Biomüll/Biogas/Kompost, Möbel und Reststoffe. Neue Rezepte müssen vorhandene Bestände und Schichtfortschritt erhalten.
5. dynamische Aufträge: Gewicht/Menge, Dauer, Schwierigkeitsgrad, optional Frist, regelmäßige Verträge, Großaufträge, alternative eigene Fahrt oder Fahrer. Keine doppelten Zahlungen. Neue Regionen und Straßen nicht nur weiter an eine Linie anhängen: zusammenhängendes Straßennetz, Kundenhöfe, Autobahn, Stadt, Landwirtschaft, Hafen/Bahn.
6. Mitarbeiterverwaltung, Roboter, warteschlangenfreie Arbeitswege, Automatisierung, Buchhaltung, Preise/Nachfrage, Energie-/Wasseraufbereitung, Forschung/Qualitätskontrolle, Verkauf/Versand, Erweiterungsgrundstücke, weitere Standorte.
7. Skalierung: Streaming/Chunking, instanzierte Geometrie, Entfernungs-Simulation, schlafende Physik, Speicher- und Zeitmessung. Verifizierbare Tests und Benchmarks. Erst danach Grafik, Animationen und Sound.

Jede Stufe sichert einen eigenständigen Stand. Keine Freigabe auf der stabilen Version, bis Regressionen und echte Bedienung geprüft wurden. Die 21 Grundstücke sind die räumliche Grundlage, nicht die Behauptung, alle Endgame-Systeme seien bereits fertig.
