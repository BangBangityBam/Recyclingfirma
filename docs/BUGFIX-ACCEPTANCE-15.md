# Recycling Empire – Abnahme des 15-Punkte-Gameplay-Auftrags
Stand 24.12.2026, 20:43 CET. Grafikpolitur bleibt pausiert.

**Öffentlich:** V102.97. **Abnahmekandidat:** V102.98, Produktcommit `ba38c17df74bb547f9594c4a78e29313ef271934`. WebGL, responsive Browser- und Anlagen-CI erfolgreich; vollständige Funktion läuft. Kein Release vor vier grünen, exakt zugeordneten CI-Läufen. Die folgenden Ergebnisse sind gezielte lokale Tests bzw. frühere Browserprüfungen, nicht die endgültige Releasefreigabe.

| Auftrag | Geprüfte Umsetzung und Nachweis |
|---|---|
| 1 Straßen/Fahrzeuge | Tatsächlicher Stellplatz-/A2-Querstraßenkonflikt behoben; 80 gerade Torüberfahrten, 9 Rampenfahrten, 298 Kreuzungs-/Zufahrtsbewegungen, 592 echte Fahrten und 139.464 Hüllproben für 4 Straßenfahrzeuge einschließlich Last, Rückwärtsfahrt und Einfahrt. |
| 2 Metallform | Individuelle Silhouetten flachgepresst; reale temporäre Cannon-Körper je Teil, passende Abmessungen und Entfernen bei Anzeigeende. |
| 3 Fahrhände | Zwei Hände folgen realen Lenkrädern/Bedienhebeln, Perspektivwechsel und Ein-/Ausstieg geprüft; Hüllen-/Bodenfehler bei inaktivem Ärmel korrigiert. |
| 4 Magnet | Beide Hände folgen der Magnetpistole und Bewegung; sichtbare dreistufige Zusatzmodule. |
| 5 Magnetablösung | Tatsächlich am Upgrade-Bildschirm hängendes Metall löst sich, fällt mit derselben Physik auf den Boden, wieder aufhebbar; kein unsichtbarer Tether, keine Kopie. |
| 6 Maschinenstufen | Starterpresse 4→8→15 Volumen und 18 Geometrie-/Kollisionskombinationen; XL-Pressenturm, Ladebett, Trichter, Sorter, Automatik und Robotermodule überprüft. Stufe14 zusätzliche 5 echte Käufe auch unter Last/laufendem Hub, Reload und einmalige Auszahlung, privat als Testpatch gesichert. |
| 7 Inventar | Zusammenhängende Zieh-/Verstauanimation, schnelle Wechsel, leere Hände, reale Tablet-/Magnet-/Fallenmodelle und Speicherung geprüft. |
| 8 Überlappungen | Verarbeitungsschild vor Träger; XL-Pult freigestellt. 514 statische Körper/131.841 Paarprüfungen, 122 dokumentierte beabsichtigte Montagekontakte; 18 Sichtstrahlen. Das ist eine systematische Prüfung des erfassten physischen Satzes, keine Garantie für jede rein dekorative Fläche aus jedem Blickwinkel. |
| 9 Straße frei | Stellplätze und Lagergut auf eigene Flächen abseits Fahrbahn, reale Einfahrts- und Rangierprüfungen unter Punkt 1. |
| 10 Mauszeiger | Sofortige Rückkehr der Maussteuerung, auch bei verweigertem Pointer Lock; kein zusätzlicher Klick, Touch ohne Mausfang. Stufe14 nochmals 14 Menü-Rückkehrpfade einschließlich tatsächlichem Tablet und Inventar lokal geprüft; Chromium-CI bereits grün. |
| 11 Regen | Nahe sichtbare Regentropfen, trockene Innenräume, feuchte Flächen/16 nicht überlappende Pfützensektoren, Nachregen und Austrocknung geprüft. |
| 12 Automatikpressen | 16 Fertigungslinien und 9 alte Scan-Anlagen mechanisch umgebaut; geordneter realer Presshub, Einzug/Rollen/Auswurf/Container, exklusive Originalteile, Sicherheitsstopp, Reload und nur einmalige Auszahlung geprüft. |
| 13 Upgradekamera | Heranzoomen zum realen Bildschirm, tatsächliche 11 Kaufvarianten, 3 geschützte Rückschnitte bei verdeckten/entfernten Szenen, Rückzoom, keine Spielerpositionsänderung, kein doppelter Kauf; Stufe14 zusätzlich aktive Pressenlast. |
| 14 Haustiergeräusche | Richtungsabhängige Cue-Logik, Abstand, zufällige Pfeifzeit, Dankesanzeige/Verbeugung und einmalige Belohnung geprüft. **Offen:** echte passende neue Tierlaute und Suchpfeifen erzeugen und Josip einzeln zur Anhörung geben. Keine Audio-Integration ohne seine ausdrückliche Freigabe; Sound-Generierung aktuell nicht verfügbar. |
| 15 Haustierdistanz | Bereichsübergreifende zufällige Suche nur in freien Bereichen, tatsächliche Wegdistanz, begrenzte dynamische Belohnung, Rückgabe/Reload einmalig; 112 Suchfälle, korrigierte Suchdeadline abhängig von Freischaltung, wiederholte Dankesaktion öffnet kein fremdes Menü. Letzter historischer Multitask-Reload prüft jetzt Lohn exakt nach ursprünglicher Distanz statt veralteter Fixsumme; dieser gezielte Test einschließlich nur einmaligem Retterzähler, Reload und Speicherquota ist grün. |

## Verbleibende Abnahme
1. Exakte vier CI-Prüfungen des aktuellen Produktcommits vollständig erfolgreich beenden.
2. Echte Sound-Hörproben nach Zugang zur Generierung einzeln vorlegen, erst nach ausdrücklicher Zustimmung integrieren. Keine Ersatzgeräusche.
3. Josips tatsächliche Windows-/RTX-2070-SUPER- und Mobilgeräteprüfung bleibt von VM-/Software-WebGL-/Chromium-Tests getrennt. Keine ungemessene FPS-Zusage.
4. Zusätzliche Stufe14-Testregressionen nach laufendem CI sichern, ohne den exakten laufenden Produktlauf abzubrechen.
