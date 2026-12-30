"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { L, scriptClass, type ExploreLang, type Localized } from "@/lib/exploreData";
import { applyStudioEnvironment } from "./studioEnv";
import { createBrushedMetalBump } from "./pbrTextures";
import { loadNormalizedGLB } from "./glbLoader";
import { assetPath } from "@/lib/paths";

type WorldId = "earth" | "moon" | "mars" | "jupiter";

const WORLDS: Record<WorldId, { g: number; color: string; emoji: string; tex: string; name: Localized }> = {
  earth: { g: 9.8, color: "#38bdf8", emoji: "🌍", tex: "/textures/earth_atmos_2048.jpg", name: { en: "Earth", bn: "পৃথিবী" } },
  moon: { g: 1.6, color: "#cbd5e1", emoji: "🌙", tex: "/textures/moon_1024.jpg", name: { en: "Moon", bn: "চাঁদ" } },
  mars: { g: 3.7, color: "#ef6b5c", emoji: "🔴", tex: "/textures/marsmap1k.jpg", name: { en: "Mars", bn: "মঙ্গল" } },
  jupiter: { g: 24.8, color: "#f0a54b", emoji: "🟠", tex: "/textures/jupitermap.jpg", name: { en: "Jupiter", bn: "বৃহস্পতি" } },
};

/** Precision lathe-turned solid polished brass physics pendulum bob with top eyelet ring. */
function buildBrassPendulumBob(brushed: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: "#e6b84c",
    metalness: 0.94,
    roughness: 0.18,
    bumpMap: brushed,
    bumpScale: 0.012,
  });

  // Turned teardrop-sphere lathe profile
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.78),
    new THREE.Vector2(0.14, -0.62),
    new THREE.Vector2(0.46, -0.25),
    new THREE.Vector2(0.56, 0.05),
    new THREE.Vector2(0.5, 0.36),
    new THREE.Vector2(0.28, 0.56),
    new THREE.Vector2(0.14, 0.64),
    new THREE.Vector2(0.0, 0.66),
  ];
  const bobMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 44), brassMat);
  g.add(bobMesh);

  // Machined decorative equatorial grip rings
  [-0.08, 0.08].forEach((y) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.022, 10, 44), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    g.add(ring);
  });

  // Suspension eyelet loop at top
  const eyelet = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.032, 12, 24), brassMat);
  eyelet.position.y = 0.74;
  g.add(eyelet);

  return g;
}

export default function PhysicsScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [world, setWorld] = useState<WorldId>("earth");
  const [lengthM, setLengthM] = useState(2.2);
  const simRef = useRef({ g: 9.8, len: 2.2, theta: 0.72, omega: 0 });
  const meshRef = useRef<{
    bob?: THREE.Group;
    rope?: THREE.Mesh;
    pivot?: THREE.Group;
    planetDisc?: THREE.Mesh;
    textures?: Record<WorldId, THREE.Texture>;
  }>({});

  useEffect(() => {
    simRef.current.g = WORLDS[world].g;
    simRef.current.len = lengthM;
    if (meshRef.current.planetDisc && meshRef.current.textures) {
      const mat = meshRef.current.planetDisc.material as THREE.MeshStandardMaterial;
      mat.map = meshRef.current.textures[world];
      mat.needsUpdate = true;
    }
  }, [world, lengthM]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b1e");

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(1.6, 0.8, 9.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);
    const brushed = createBrushedMetalBump();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4.5;
    controls.maxDistance = 16;

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.65));
    const light = new THREE.DirectionalLight("#ffffff", 2.1);
    light.position.set(6, 9, 7);
    scene.add(light);
    const rim = new THREE.DirectionalLight("#7dd3fc", 0.85);
    rim.position.set(-6, 3, -5);
    scene.add(rim);

    // Machined Laboratory A-Frame Steel Gantry Stand
    const steelMat = new THREE.MeshStandardMaterial({
      color: "#64748b",
      metalness: 0.88,
      roughness: 0.28,
      bumpMap: brushed,
      bumpScale: 0.015,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.7, roughness: 0.4 });

    const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 0.44), steelMat);
    beam.position.set(0, 3.05, 0);
    scene.add(beam);

    // Side angled steel support legs
    [-2.55, 2.55].forEach((x) => {
      const legF = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.0, 16), steelMat);
      legF.position.set(x, 0.15, 0.72);
      legF.rotation.x = -0.22;
      const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.0, 16), steelMat);
      legB.position.set(x, 0.15, -0.72);
      legB.rotation.x = 0.22;
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 2.9), darkMat);
      foot.position.set(x, -2.72, 0);
      scene.add(legF, legB, foot);
    });

    // Precision bearing pivot housing
    const bearing = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.56, 24), darkMat);
    bearing.rotation.x = Math.PI / 2;
    bearing.position.set(0, 2.86, 0);
    scene.add(bearing);

    const pivot = new THREE.Group();
    pivot.position.set(0, 2.86, 0);
    scene.add(pivot);

    const rope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1, 14),
      new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.85, roughness: 0.25 }),
    );
    pivot.add(rope);

    const bob = new THREE.Group();
    const bobFallback = buildBrassPendulumBob(brushed);
    bob.add(bobFallback);
    pivot.add(bob);

    let disposeBobGlb: (() => void) | null = null;
    let cancelled = false;
    loadNormalizedGLB("/models/physics_bob.glb", { targetSize: 1.55, envMapIntensity: 1.5 })
      .then(({ group, dispose }) => {
        if (cancelled) { dispose(); return; }
        disposeBobGlb = dispose;
        bobFallback.visible = false;
        bob.add(group);
      })
      .catch(() => { /* keep lathe-turned brass bob */ });

    // Real NASA-textured planetary gravity stage below the pendulum
    const loader = new THREE.TextureLoader();
    const textures: Record<WorldId, THREE.Texture> = {
      earth: loader.load(assetPath(WORLDS.earth.tex)),
      moon: loader.load(assetPath(WORLDS.moon.tex)),
      mars: loader.load(assetPath(WORLDS.mars.tex)),
      jupiter: loader.load(assetPath(WORLDS.jupiter.tex)),
    };
    Object.values(textures).forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
    });

    const planetDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.45, 0.24, 56),
      new THREE.MeshStandardMaterial({ map: textures.earth, roughness: 0.72, metalness: 0.08 }),
    );
    planetDisc.position.y = -2.86;
    scene.add(planetDisc);

    meshRef.current = { bob, rope, pivot, planetDisc, textures };

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const s = simRef.current;
      const alpha = -(s.g / (s.len * 1.15)) * Math.sin(s.theta);
      s.omega += alpha * dt;
      s.omega *= 0.9992;
      s.theta += s.omega * dt;

      const visualLen = s.len * 1.48;
      pivot.rotation.z = s.theta;
      rope.scale.set(1, visualLen, 1);
      rope.position.set(0, -visualLen / 2, 0);
      bob.position.set(0, -visualLen - 0.65, 0);
      planetDisc.rotation.y += dt * 0.08;

      controls.update();
      renderer.render(scene, camera);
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
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      disposeBobGlb?.();
      Object.values(textures).forEach((t) => t.dispose());
      disposeEnv();
      brushed.dispose();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const period = (2 * Math.PI * Math.sqrt(lengthM / WORLDS[world].g)).toFixed(2);
  const cls = scriptClass;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[235px] sm:w-[260px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2.5">
        <h2 className={`text-base font-bold ${cls(L(WORLDS[world].name, lang))}`}>
          {WORLDS[world].emoji} {L(WORLDS[world].name, lang)}
        </h2>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-white/10 p-2">
            <span className="block text-white/60">{lang === "bn" ? "মাধ্যাকর্ষণ" : "Gravity"}</span>
            <b className="text-[#f6c959]">{WORLDS[world].g} m/s²</b>
          </div>
          <div className="rounded-xl bg-white/10 p-2">
            <span className="block text-white/60">{lang === "bn" ? "১ দোলন" : "1 Swing"}</span>
            <b className="text-sky-300">{period} s</b>
          </div>
        </div>
        <button
          onClick={() => {
            simRef.current.theta = 0.78;
            simRef.current.omega = 0;
          }}
          className="w-full rounded-xl py-2 bg-[#f6c959] text-[#0b1230] text-xs font-bold min-h-[36px]"
        >
          {lang === "bn" ? "আবার দোলাও" : "Push & swing"}
        </button>
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto glass rounded-full px-4 py-2 flex items-center gap-3 text-xs font-semibold">
          <span>{lang === "bn" ? "দড়ির দৈর্ঘ্য" : "String length"}</span>
          <input
            type="range"
            min="1.0"
            max="3.0"
            step="0.1"
            value={lengthM}
            onChange={(e) => setLengthM(Number(e.target.value))}
            className="w-24 accent-[#f6c959]"
          />
          <span className="text-[#f6c959]">{lengthM.toFixed(1)}m</span>
        </div>

        <div className="pointer-events-auto flex flex-wrap justify-center gap-1.5">
          {(Object.keys(WORLDS) as WorldId[]).map((id) => (
            <button
              key={id}
              onClick={() => setWorld(id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition flex items-center gap-1 ${cls(L(WORLDS[id].name, lang))} ${
                world === id
                  ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]"
                  : "glass border-white/20 text-white hover:border-[#f6c959]/70"
              }`}
            >
              <span>{WORLDS[id].emoji}</span>
              <span>{L(WORLDS[id].name, lang)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
