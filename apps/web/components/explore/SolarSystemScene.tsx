"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { speak } from "@/lib/audio";
import { EXPLORE_UI, L, PLANETS, scriptClass, type ExploreLang, type PlanetId, type PlanetSpec } from "@/lib/exploreData";
import { createPlanetTexture, createRingTexture, createStarfield } from "./textures";
import { createAtmosphereMesh } from "./studioEnv";
import { assetPath } from "@/lib/paths";

export default function SolarSystemScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [selectedId, setSelectedId] = useState<PlanetId | null>(null);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(0.8);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showNames, setShowNames] = useState(true);
  const [speaking, setSpeaking] = useState(false);

  const stateRef = useRef({
    paused: false,
    speed: 0.8,
    selectedId: null as PlanetId | null,
    showOrbits: true,
    showNames: true,
    focusMoon: false,
  });

  useEffect(() => {
    stateRef.current.paused = paused;
    stateRef.current.speed = speed;
    stateRef.current.selectedId = selectedId;
    stateRef.current.showOrbits = showOrbits;
    stateRef.current.showNames = showNames;
  }, [paused, speed, selectedId, showOrbits, showNames]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#060918");

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 600);
    camera.position.set(0, 26, 48);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.4;
    controls.maxDistance = 120;

    // Lights
    scene.add(new THREE.AmbientLight("#64748b", 0.55));
    const sunLight = new THREE.PointLight("#fff3cf", 3.6, 260, 0.18);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    // Stars
    const stars = createStarfield(1200, 240);
    scene.add(stars);

    // Orbit lines & planets
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const disposableTextures: THREE.Texture[] = [];
    const loader = new THREE.TextureLoader();
    const planetObjects: Record<
      string,
      {
        spec: PlanetSpec;
        pivot: THREE.Group;
        mesh: THREE.Mesh;
        cloud?: THREE.Mesh;
        moonPivot?: THREE.Group;
        moonMesh?: THREE.Mesh;
        angle: number;
      }
    > = {};

    const PLANET_TEXTURES: Partial<Record<PlanetId, { map: string; bump?: string; bumpScale?: number }>> = {
      sun: { map: "/textures/sunmap.jpg" },
      mercury: { map: "/textures/mercurymap.jpg", bump: "/textures/mercurybump.jpg", bumpScale: 0.04 },
      venus: { map: "/textures/venusmap.jpg" },
      mars: { map: "/textures/marsmap1k.jpg", bump: "/textures/marsbump1k.jpg", bumpScale: 0.05 },
      jupiter: { map: "/textures/jupitermap.jpg" },
      saturn: { map: "/textures/saturnmap.jpg" },
      uranus: { map: "/textures/uranusmap.jpg" },
      neptune: { map: "/textures/neptunemap.jpg" },
    };

    PLANETS.forEach((spec, i) => {
      const pivot = new THREE.Group();
      scene.add(pivot);

      const geo = new THREE.SphereGeometry(spec.radius, 56, 42);
      let mat: THREE.Material;
      if (spec.id === "sun") {
        const sunTex = loader.load(assetPath("/textures/sunmap.jpg"));
        sunTex.colorSpace = THREE.SRGBColorSpace;
        disposableTextures.push(sunTex);
        mat = new THREE.MeshBasicMaterial({ map: sunTex });
      } else if (spec.id === "earth") {
        const eColor = loader.load(assetPath("/textures/earth_atmos_2048.jpg"));
        eColor.colorSpace = THREE.SRGBColorSpace;
        const eNormal = loader.load(assetPath("/textures/earth_normal_2048.jpg"));
        const eSpec = loader.load(assetPath("/textures/earth_specular_2048.jpg"));
        disposableTextures.push(eColor, eNormal, eSpec);
        mat = new THREE.MeshPhongMaterial({
          map: eColor,
          normalMap: eNormal,
          normalScale: new THREE.Vector2(0.7, 0.7),
          specularMap: eSpec,
          specular: new THREE.Color("#4a8fd4"),
          shininess: 22,
        });
      } else if (PLANET_TEXTURES[spec.id]) {
        const cfg = PLANET_TEXTURES[spec.id]!;
        const pMap = loader.load(assetPath(cfg.map));
        pMap.colorSpace = THREE.SRGBColorSpace;
        disposableTextures.push(pMap);
        let pBump: THREE.Texture | undefined;
        if (cfg.bump) {
          pBump = loader.load(assetPath(cfg.bump));
          disposableTextures.push(pBump);
        }
        mat = new THREE.MeshStandardMaterial({
          map: pMap,
          bumpMap: pBump,
          bumpScale: cfg.bumpScale ?? 0,
          roughness: spec.id === "jupiter" || spec.id === "saturn" ? 0.84 : 0.78,
          metalness: 0.04,
        });
      } else {
        const tex = createPlanetTexture(spec.id);
        disposableTextures.push(tex);
        mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.76, metalness: 0.04 });
      }
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.z = spec.tilt;
      if (spec.id === "earth") {
        mesh.add(createAtmosphereMesh(spec.radius * 1.08, "#56b4ff", 0.72, 3.0));
      } else if (spec.id === "mars") {
        mesh.add(createAtmosphereMesh(spec.radius * 1.06, "#e87a4a", 0.32, 3.6));
      } else if (spec.id === "venus") {
        mesh.add(createAtmosphereMesh(spec.radius * 1.07, "#f6c97a", 0.42, 3.2));
      } else if (spec.id === "neptune") {
        mesh.add(createAtmosphereMesh(spec.radius * 1.07, "#3b82f6", 0.45, 3.2));
      } else if (spec.id === "uranus") {
        mesh.add(createAtmosphereMesh(spec.radius * 1.07, "#67e8f9", 0.38, 3.4));
      }
      pivot.add(mesh);

      let cloud: THREE.Mesh | undefined;
      if (spec.id === "earth") {
        const cTex = loader.load(assetPath("/textures/earth_clouds_1024.png"));
        disposableTextures.push(cTex);
        cloud = new THREE.Mesh(
          new THREE.SphereGeometry(spec.radius * 1.03, 28, 20),
          new THREE.MeshStandardMaterial({ map: cTex, transparent: true, opacity: 0.7, depthWrite: false }),
        );
        mesh.add(cloud);
      }

      // Multi-layer solar corona glow
      if (spec.id === "sun") {
        const glow = new THREE.Mesh(
          new THREE.SphereGeometry(spec.radius * 1.24, 32, 32),
          new THREE.MeshBasicMaterial({
            color: "#ffaa22",
            transparent: true,
            opacity: 0.2,
            side: THREE.BackSide,
          }),
        );
        mesh.add(glow);
        mesh.add(createAtmosphereMesh(spec.radius * 1.15, "#ffcf55", 0.85, 2.2));
      }

      // Planetary rings (Saturn & Uranus)
      if (spec.hasRing && spec.ringInner && spec.ringOuter) {
        const rGeo = new THREE.RingGeometry(spec.ringInner, spec.ringOuter, 96);
        const pos = rGeo.attributes.position;
        const uv = rGeo.attributes.uv;
        for (let k = 0; k < pos.count; k++) {
          const x = pos.getX(k);
          const y = pos.getY(k);
          const len = Math.hypot(x, y);
          uv.setXY(k, (len - spec.ringInner) / (spec.ringOuter - spec.ringInner), 0.5);
        }
        const rTex =
          spec.id === "saturn"
            ? (() => {
                const t = loader.load(assetPath("/textures/saturnringcolor.jpg"));
                t.colorSpace = THREE.SRGBColorSpace;
                return t;
              })()
            : createRingTexture("uranus");
        disposableTextures.push(rTex);
        const rMat = new THREE.MeshBasicMaterial({
          map: rTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: spec.id === "saturn" ? 0.88 : 0.55,
          depthWrite: false,
        });
        const ring = new THREE.Mesh(rGeo, rMat);
        ring.rotation.x = Math.PI / 2;
        mesh.add(ring);
      }

      // Earth's Moon (real 1K NASA lunar surface + crater bump relief)
      let moonPivot: THREE.Group | undefined;
      let moonMesh: THREE.Mesh | undefined;
      if (spec.hasMoon) {
        moonPivot = new THREE.Group();
        pivot.add(moonPivot);
        const mTex = loader.load(assetPath("/textures/moon_1024.jpg"));
        mTex.colorSpace = THREE.SRGBColorSpace;
        const mBump = loader.load(assetPath("/textures/moonbump1k.jpg"));
        disposableTextures.push(mTex, mBump);
        moonMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 28, 22),
          new THREE.MeshStandardMaterial({ map: mTex, bumpMap: mBump, bumpScale: 0.018, roughness: 0.95 }),
        );
        moonMesh.position.set(1.75, 0.12, 0);
        moonPivot.add(moonMesh);
      }

      // Orbit ring
      if (spec.orbit > 0) {
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 96; k++) {
          const a = (k / 96) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * spec.orbit, 0, Math.sin(a) * spec.orbit));
        }
        const oGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const oMat = new THREE.LineBasicMaterial({ color: "#94a3b8", transparent: true, opacity: 0.3 });
        orbitGroup.add(new THREE.Line(oGeo, oMat));
      }

      const startAngle = i * 0.92 + 0.4;
      pivot.position.set(Math.cos(startAngle) * spec.orbit, 0, Math.sin(startAngle) * spec.orbit);
      planetObjects[spec.id] = { spec, pivot, mesh, cloud, moonPivot, moonMesh, angle: startAngle };
    });

    // 3D Rocky Instanced Asteroid Belt between Mars & Jupiter
    const beltCount = 320;
    const rockGeo = new THREE.DodecahedronGeometry(0.09, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: "#9ca3af", roughness: 0.92, metalness: 0.08 });
    const belt = new THREE.InstancedMesh(rockGeo, rockMat, beltCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < beltCount; i++) {
      const a = (i / beltCount) * Math.PI * 2 + (i % 7) * 0.09;
      const r = 15.0 + ((i * 19) % 100) / 100 * 1.5;
      dummy.position.set(Math.cos(a) * r, (((i * 37) % 100) / 100 - 0.5) * 0.65, Math.sin(a) * r);
      dummy.rotation.set(i * 0.7, i * 1.3, i * 0.4);
      const sx = 0.6 + ((i * 13) % 10) * 0.12;
      const sy = 0.5 + ((i * 23) % 10) * 0.1;
      const sz = 0.6 + ((i * 31) % 10) * 0.12;
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      belt.setMatrixAt(i, dummy.matrix);
    }
    scene.add(belt);

    // Raycast click to pick planets directly in 3D
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownAt = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownAt = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - pointerDownAt.x, e.clientY - pointerDownAt.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const meshes = Object.values(planetObjects).map((p) => p.mesh);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object;
        const found = Object.values(planetObjects).find((p) => p.mesh === hitMesh);
        if (found) {
          stateRef.current.focusMoon = false;
          setSelectedId(found.spec.id);
        }
      }
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      stateRef.current.paused = true;
      setPaused(true);
    }

    const tempVec = new THREE.Vector3();
    const targetGoal = new THREE.Vector3();
    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const st = stateRef.current;
      orbitGroup.visible = st.showOrbits;

      Object.values(planetObjects).forEach((p) => {
        if (!st.paused) {
          p.angle += dt * p.spec.speed * 0.28 * st.speed;
          p.mesh.rotation.y += dt * p.spec.spinSpeed * 0.55;
          if (p.cloud) p.cloud.rotation.y += dt * 0.12;
          if (p.moonPivot) p.moonPivot.rotation.y += dt * 1.1 * st.speed;
        }
        p.pivot.position.set(
          Math.cos(p.angle) * p.spec.orbit,
          0,
          Math.sin(p.angle) * p.spec.orbit,
        );
      });

      // Smoothly track focused planet (or overview center)
      if (st.selectedId && planetObjects[st.selectedId]) {
        const obj = planetObjects[st.selectedId];
        if (st.focusMoon && obj.moonMesh) {
          obj.moonMesh.getWorldPosition(targetGoal);
        } else {
          obj.pivot.getWorldPosition(targetGoal);
        }
        const delta = targetGoal.clone().sub(controls.target);
        controls.target.lerp(targetGoal, Math.min(1, dt * 6));
        camera.position.addScaledVector(delta, Math.min(1, dt * 6));
      } else {
        targetGoal.set(0, 0, 0);
        controls.target.lerp(targetGoal, Math.min(1, dt * 4));
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected 3D labels
      const rw = container.clientWidth || width;
      const rh = container.clientHeight || height;
      Object.values(planetObjects).forEach((p) => {
        const el = labelRefs.current[p.spec.id];
        if (!el) return;
        if (!st.showNames) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          return;
        }
        p.pivot.getWorldPosition(tempVec);
        tempVec.y += p.spec.radius + 0.65;
        tempVec.project(camera);
        const visible = tempVec.z < 1 && tempVec.x > -1.05 && tempVec.x < 1.05 && tempVec.y > -1.05 && tempVec.y < 1.05;
        if (!visible) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          return;
        }
        const x = (tempVec.x * 0.5 + 0.5) * rw;
        const y = (-tempVec.y * 0.5 + 0.5) * rh;
        el.style.transform = `translate(-50%, -100%) translate(${x}px, ${y}px)`;
        el.style.opacity = st.selectedId && st.selectedId !== p.spec.id ? "0.45" : "1";
        el.style.pointerEvents = "auto";
      });
    };
    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      disposableTextures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const selected = selectedId ? PLANETS.find((p) => p.id === selectedId) ?? null : null;

  const speakPlanet = (p: PlanetSpec) => {
    const text = `${L(p.name, lang)}. ${L(p.tagline, lang)}. ${L(p.facts, lang).join(" ")}`;
    setSpeaking(true);
    speak(text, lang, 0.9);
    setTimeout(() => setSpeaking(false), 6000);
  };

  const resetAll = () => {
    stateRef.current.focusMoon = false;
    setSelectedId(null);
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  const cls = scriptClass;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Projected clickable 3D labels */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {PLANETS.map((p) => (
          <button
            key={p.id}
            ref={(el) => {
              labelRefs.current[p.id] = el;
            }}
            onClick={() => {
              stateRef.current.focusMoon = false;
              setSelectedId(p.id);
            }}
            style={{ opacity: 0, left: 0, top: 0 }}
            className={`absolute px-2 py-0.5 rounded-full text-[11px] font-semibold backdrop-blur-sm border transition-opacity whitespace-nowrap ${cls(
              L(p.name, lang),
            )} ${
              selectedId === p.id
                ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]"
                : "bg-[#12183a]/80 text-white border-white/25 hover:border-[#f6c959]"
            }`}
          >
            {L(p.name, lang)}
          </button>
        ))}
      </div>

      {/* Right-hand detail card (never overlaps bottom selector or top nav!) */}
      {selected && (
        <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[268px] sm:w-[300px] max-h-[calc(100%-130px)] overflow-y-auto glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-3 fade-up">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-2xl leading-none mb-1" aria-hidden>{selected.emoji}</p>
              <h2 className={`text-xl font-bold ${cls(L(selected.name, lang))}`}>{L(selected.name, lang)}</h2>
              <p className={`text-xs text-[#f6c959] ${cls(L(selected.tagline, lang))}`}>{L(selected.tagline, lang)}</p>
            </div>
            <button
              onClick={resetAll}
              aria-label={L(EXPLORE_UI.close, lang)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-xs shrink-0"
            >
              ✕
            </button>
          </div>

          <ul className={`space-y-1.5 text-xs sm:text-sm text-white/90 list-disc pl-4 ${cls(L(selected.facts, lang)[0])}`}>
            {L(selected.facts, lang).map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>

          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
              <span className="block text-white/60">{L(EXPLORE_UI.oneDay, lang)}</span>
              <b className={cls(L(selected.stats.day, lang))}>{L(selected.stats.day, lang)}</b>
            </div>
            <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
              <span className="block text-white/60">{L(EXPLORE_UI.oneYear, lang)}</span>
              <b className={cls(L(selected.stats.year, lang))}>{L(selected.stats.year, lang)}</b>
            </div>
            <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
              <span className="block text-white/60">{L(EXPLORE_UI.distance, lang)}</span>
              <b className={cls(L(selected.stats.distance, lang))}>{L(selected.stats.distance, lang)}</b>
            </div>
            <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
              <span className="block text-white/60">{L(EXPLORE_UI.moons, lang)}</span>
              <b>{selected.stats.moons}</b>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => speakPlanet(selected)}
              className="flex-1 rounded-xl px-3 py-2 bg-[#f6c959] text-[#0b1230] text-xs font-bold min-h-[38px]"
            >
              {speaking ? "🔊 ..." : `🔊 ${L(EXPLORE_UI.listen, lang)}`}
            </button>
            {selected.hasMoon && (
              <button
                onClick={() => {
                  stateRef.current.focusMoon = !stateRef.current.focusMoon;
                }}
                className="rounded-xl px-3 py-2 bg-white/15 hover:bg-white/25 text-xs font-semibold min-h-[38px]"
              >
                🌙 {L(EXPLORE_UI.watchMoon, lang)}
              </button>
            )}
          </div>
        </aside>
      )}

      {/* Bottom controls + Planet selector pills */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 glass rounded-full px-3 py-1.5 text-xs">
          <button
            onClick={() => setPaused((p) => !p)}
            className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 font-semibold"
          >
            {paused ? `▶️ ${L(EXPLORE_UI.play, lang)}` : `⏸ ${L(EXPLORE_UI.pause, lang)}`}
          </button>
          <label className="flex items-center gap-1.5 text-white/85">
            <span>🐢</span>
            <input
              type="range"
              min="0.2"
              max="2.5"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              aria-label={L(EXPLORE_UI.speed, lang)}
              className="w-16 sm:w-20 accent-[#f6c959]"
            />
            <span>🐇</span>
          </label>
          <button
            onClick={() => setShowOrbits((v) => !v)}
            aria-pressed={showOrbits}
            className={`px-2.5 py-1 rounded-full font-semibold ${
              showOrbits ? "bg-[#f6c959]/25 text-[#f6c959]" : "bg-white/10 text-white/70"
            }`}
          >
            ⭕ {L(EXPLORE_UI.orbitLines, lang)}
          </button>
          <button
            onClick={() => setShowNames((v) => !v)}
            aria-pressed={showNames}
            className={`px-2.5 py-1 rounded-full font-semibold ${
              showNames ? "bg-[#f6c959]/25 text-[#f6c959]" : "bg-white/10 text-white/70"
            }`}
          >
            🏷️ {L(EXPLORE_UI.showNames, lang)}
          </button>
          {selectedId && (
            <button
              onClick={resetAll}
              className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 font-semibold"
            >
              🔭 {L(EXPLORE_UI.resetView, lang)}
            </button>
          )}
        </div>

        <div className="pointer-events-auto max-w-full overflow-x-auto flex items-center gap-1.5 pb-0.5">
          {PLANETS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                stateRef.current.focusMoon = false;
                setSelectedId(p.id);
              }}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border transition flex items-center gap-1 ${cls(
                L(p.name, lang),
              )} ${
                selectedId === p.id
                  ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]"
                  : "glass border-white/20 text-white hover:border-[#f6c959]/70"
              }`}
            >
              <span aria-hidden>{p.emoji}</span>
              <span>{L(p.name, lang)}</span>
            </button>
          ))}
        </div>

        <p className={`text-[10px] sm:text-[11px] text-white/55 text-center ${cls(L(EXPLORE_UI.scaleNote, lang))}`}>
          {L(EXPLORE_UI.scaleNote, lang)}
        </p>
      </div>
    </div>
  );
}
