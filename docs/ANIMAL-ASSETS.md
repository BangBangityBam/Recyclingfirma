# Tiermodelle / Animal assets (V100.11)

Quaternius, Public Domain Dedication (CC0 1.0): https://creativecommons.org/publicdomain/zero/1.0/

Die folgenden drei vom Urheber bei Poly Pizza veröffentlichten Modelle wurden am 23.12.2026 als GLB heruntergeladen. Alle drei Modellseiten weisen Quaternius als Urheber und Public Domain (CC0) aus.

| Model | Original model and license page | Original GLB SHA-256 |
|---|---|---|
| Rat | https://poly.pizza/m/iltq5bVNaV | 68f67077981102e957059fd00aaf3799e6867c269de900bd52c9f12cec1d5f56 |
| Cat (quadruped, 2023) | https://poly.pizza/m/qKICY6xla2 | 842c5f96c480b9a7800994345ed83be5e9ba5fc8e18be633f2b7cfe09cf8fef7 |
| Dog | https://poly.pizza/m/2kUk0QqpCg | 4beaff05eca771dab58479316e410a721e5c04660169e5b6e231839855bbec2d |

The original skeletal animations (idle, walk, and rat run) were sampled using Blender 4.3, scaled to the existing game interaction sizes, and baked into indexed position-delta frames with the original palette colors. The meshes' visual animation is separate from gameplay target locations, rat theft timing, rescue payouts, and saves. Only visible animals allocate and update geometry; there is no runtime request to the asset host. The same geometries render in WebGL and the Canvas fallback. Rebuild with:

`blender -b -P art/import-animals.py -- /folder/with/rat-cat-dog-glb src/animal-meshes.json`

Thanks to Quaternius for publishing these models and animations.
