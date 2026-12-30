# 3D Models & Textures Attributions

All bundled 3D models and planetary textures in Shishu are free, open-source, or public domain, bundled locally for 100% offline PWA & Android APK operation.

## Open-Source & Public Domain 3D Models (`public/models/opensource/`)
- **`SaturnV.glb`** — NASA 3D Resources (`nasa/NASA-3D-Resources`). License: Public Domain (NASA Media Usage Guidelines).
- **`2CylinderEngine.glb`** — Khronos Group glTF Sample Models (`KhronosGroup/glTF-Sample-Models`). License: CC-BY 4.0.
- **`GearboxAssy.glb`** — Khronos Group glTF Sample Models (`KhronosGroup/glTF-Sample-Models`). License: CC-BY 4.0.
- **`CesiumMilkTruck.glb`** — Khronos Group / Analytical Graphics glTF Sample Models. License: CC-BY 4.0.
- **`ferrari.glb`** — Three.js official examples (`mrdoob/three.js`). License: MIT.

## Nano Banana → Image-to-3D Generated Models (`public/models/`, `public/renders/`, `assets-src/renders/`)
All 11 high-resolution Nano Banana studio renders were reconstructed into textured/vertex-colored 3D `.glb` meshes via InstantMesh (Apache 2.0) and TripoSR (MIT) and wired directly into Shishu's 3D labs:
- **`biology_mitochondria.glb`** (73.8k faces) — `BiologyScene.tsx`
- **`biology_chloroplast.glb`** (85.7k faces) — `BiologyScene.tsx`
- **`biology_nucleus.glb`** (200.1k faces) — `BiologyScene.tsx`
- **`car_sedan.glb`** (48.1k faces) — `CarBuilderScene.tsx`
- **`car_suv.glb`** (58.6k faces) — `CarBuilderScene.tsx`
- **`car_pickup.glb`** (55.0k faces) — `CarBuilderScene.tsx`
- **`rocket_capsule.glb`** (62.7k faces) — `RocketScene.tsx`
- **`engine_piston.glb`** (122.1k faces) — `EngineScene.tsx`
- **`engine_sparkplug.glb`** (19.8k faces) — `EngineScene.tsx`
- **`physics_bob.glb`** (47.1k faces) — `PhysicsScene.tsx`
- **`maths_pizza_slice.glb`** (46.8k faces) — `MathsScene.tsx`

## Planetary Textures (`public/textures/`)
- Earth (2K color, normal, specular, 1K clouds) & Moon (1K color, 1K bump): NASA Visible Earth / JPL / Three.js examples (Public Domain / MIT).
- Sun, Mercury (+ bump), Venus, Mars (+ bump), Jupiter, Saturn (+ ring color), Uranus, Neptune: NASA / JPL planetary maps via `threex.planets` (MIT / Public Domain).
