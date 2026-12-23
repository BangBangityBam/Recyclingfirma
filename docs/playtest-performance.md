# Playtest-Leistungsdiagnose
Nur mit `?playtest=1` verfügbar. Im Spiel F3 zum Öffnen/Schließen, Umschalt+F3 speichert den zuletzt aktualisierten JSON-Bericht. Touchgeräte haben zusätzlich einen FPS-Knopf. Normaler Spielmodus: keine Diagnose-UI und keine Messung. F4 bleibt für separate QA-Werkzeuge frei.

Die Anzeige aktualisiert einmal pro Sekunde. Bei geschlossenem Panel findet keine Messung oder Szenentraversierung statt. FPS und Framezeiten sind Browser-Frameintervalle (keine CPU-/GPU-Zeit), aus bis zu 600 gültigen aktiven Intervallen. 1%-Low ist der Kehrwert der durchschnittlichen langsamsten 1% der Intervalle; im pausierten Spiel gibt es keine FPS-Messung. Die Messung selbst kann etwas Leistung kosten.

Die Auflösung ist die tatsächliche Canvas-Pixelgröße. WebGL-Drawcalls und Dreiecke stammen aus dem zuletzt gemeldeten Render; Canvas-Fallback meldet sie als nicht verfügbar. Sichtbare Mesh-Kandidaten berücksichtigen Sichtbarkeit, Kamera-Layer und Frustum; Instanzen sind Instanzzahlen der Kandidaten und keine Einzelobjekt-Occlusion-Messung. Physik meldet die Gesamtzahl registrierter Körper, dynamische Körper sowie nicht schlafende dynamische Körper. GPU-Name kann maskiert oder vollständig nicht verfügbar sein. Speicher ist ausschließlich der vom Browser optional gemeldete JavaScript-Heap (kein VRAM); nicht verfügbare Metriken werden als n.v. bzw. JSON null ausgewiesen. Der Export verbleibt lokal auf dem Gerät und enthält weder Spielstand noch Credentials.

Tests: `node tests/performance-panel.test.cjs`, `node tests/game.test.cjs --performance-panel`.
