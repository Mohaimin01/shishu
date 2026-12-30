"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang, Localized } from "@/lib/exploreData";
import { createTireTreadBump } from "./pbrTextures";
import { applyStudioEnvironment } from "./studioEnv";
import { loadNormalizedGLB } from "./glbLoader";
import { assetPath } from "@/lib/paths";

type BodyId = "sport" | "sedan" | "suv" | "pickup";
type EngineId = "ev" | "hybrid" | "v4" | "v8";
type GearId = "single" | "manual5" | "auto8" | "cvt";
type WheelId = "city" | "offroad" | "sport";

const BODIES: Record<BodyId, { label: Localized; h: number; w: number; len: number; aero: number; weight: number; thumb?: string; glb?: string }> = {
  sport: { label: { en: "Sport Coupe (3D Ferrari)", bn: "স্পোর্টস কার (আসল ৩ডি)" }, h: 0.56, w: 2.1, len: 4.3, aero: 1.25, weight: 0.92 },
  sedan: { label: { en: "Luxury Sedan (3D)", bn: "সেডান (৩ডি)" }, h: 0.72, w: 2.0, len: 4.3, aero: 1.05, weight: 1.0, thumb: "/renders/car_sedan.jpg", glb: "/models/car_sedan.glb" },
  suv: { label: { en: "4x4 SUV (3D)", bn: "এসইউভি (৩ডি)" }, h: 1.1, w: 2.18, len: 4.45, aero: 0.86, weight: 1.35, thumb: "/renders/car_suv.jpg", glb: "/models/car_suv.glb" },
  pickup: { label: { en: "4x4 Pickup (3D)", bn: "পিকআপ ট্রাক (৩ডি)" }, h: 1.0, w: 2.2, len: 4.8, aero: 0.8, weight: 1.45, thumb: "/renders/car_pickup.jpg", glb: "/models/car_pickup.glb" },
};

const ENGINES: Record<EngineId, { label: Localized; power: number; eco: number }> = {
  ev: { label: { en: "Electric EV", bn: "ইলেকট্রিক EV" }, power: 1.25, eco: 98 },
  hybrid: { label: { en: "Hybrid", bn: "হাইব্রিড" }, power: 1.05, eco: 88 },
  v4: { label: { en: "V4 Turbo", bn: "V4 টার্বো" }, power: 1.12, eco: 70 },
  v8: { label: { en: "V8 Muscle", bn: "V8 মাসল" }, power: 1.55, eco: 42 },
};

const GEARS: Record<GearId, { label: Localized; speedMult: number; accelMult: number }> = {
  single: { label: { en: "1-Speed EV", bn: "১-স্পিড EV" }, speedMult: 0.95, accelMult: 1.3 },
  manual5: { label: { en: "5-Speed Manual", bn: "৫-স্পিড ম্যানুয়াল" }, speedMult: 1.12, accelMult: 1.1 },
  auto8: { label: { en: "8-Speed Auto", bn: "৮-স্পিড অটো" }, speedMult: 1.2, accelMult: 1.18 },
  cvt: { label: { en: "CVT Smooth", bn: "CVT স্মুথ" }, speedMult: 1.0, accelMult: 1.05 },
};

const WHEELS: Record<WheelId, { label: Localized; radius: number; width: number }> = {
  city: { label: { en: "City", bn: "সিটি" }, radius: 0.46, width: 0.32 },
  offroad: { label: { en: "Off-Road", bn: "অফ-রোড" }, radius: 0.58, width: 0.44 },
  sport: { label: { en: "Sport Wide", bn: "স্পোর্টস" }, radius: 0.48, width: 0.4 },
};

const PAINTS = ["#dc2626", "#2563eb", "#f6c959", "#10b981", "#e2e8f0"];

/** Sculpted aerodynamic clearcoat car body for modular Sedan & SUV presets with real glass, alloy rims & brake calipers. */
function buildSculptedCar(body: "sedan" | "suv", paint: string, wheel: WheelId, engine: EngineId): { group: THREE.Group; wheels: THREE.Object3D[] } {
  const g = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const w = WHEELS[wheel];
  const isSuv = body === "suv";

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: paint,
    metalness: 0.55,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#0b1424",
    roughness: 0.06,
    metalness: 0.25,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.9,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.4, metalness: 0.65 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.96, roughness: 0.12 });

  // Sculpted side-profile ExtrudeGeometry for realistic aerodynamic silhouette
  const profile = new THREE.Shape();
  if (isSuv) {
    profile.moveTo(-2.25, 0.35);
    profile.lineTo(2.25, 0.35);
    profile.lineTo(2.3, 0.85);
    profile.lineTo(2.12, 1.15);
    profile.lineTo(1.15, 1.22);
    profile.lineTo(0.68, 1.88);
    profile.lineTo(-1.65, 1.88);
    profile.lineTo(-2.15, 1.22);
    profile.lineTo(-2.28, 0.72);
    profile.closePath();
  } else {
    profile.moveTo(-2.28, 0.32);
    profile.lineTo(2.28, 0.32);
    profile.lineTo(2.32, 0.68);
    profile.lineTo(2.02, 0.95);
    profile.lineTo(1.05, 1.02);
    profile.lineTo(0.32, 1.52);
    profile.lineTo(-0.98, 1.52);
    profile.lineTo(-1.95, 1.04);
    profile.lineTo(-2.28, 0.82);
    profile.closePath();
  }

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: isSuv ? 1.88 : 1.8,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.12,
    bevelSegments: 4,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
  bodyMesh.position.y = w.radius + (isSuv ? 0.64 : 0.46);
  g.add(bodyMesh);

  // Tinted panoramic glass greenhouse inset
  const glassW = isSuv ? 1.72 : 1.62;
  const greenhouse = new THREE.Mesh(
    new THREE.BoxGeometry(isSuv ? 2.45 : 2.15, isSuv ? 0.56 : 0.42, glassW),
    glassMat,
  );
  greenhouse.position.set(isSuv ? -0.35 : -0.26, w.radius + (isSuv ? 1.18 : 0.9), 0);
  g.add(greenhouse);

  // Front grille + glowing LED headlights + rear LED lightbar
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 1.25), trimMat);
  grille.position.set(2.32, w.radius + 0.38, 0);
  g.add(grille);

  [-0.68, 0.68].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.44), new THREE.MeshBasicMaterial({ color: "#f8fafc" }));
    hl.position.set(2.26, w.radius + 0.56, z);
    g.add(hl);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.46), new THREE.MeshBasicMaterial({ color: "#ef4444" }));
    tl.position.set(-2.32, w.radius + 0.56, z);
    g.add(tl);
    // Side wing mirrors
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.24), paintMat);
    mirror.position.set(0.75, w.radius + (isSuv ? 1.05 : 0.82), z * 1.48);
    g.add(mirror);
  });

  // Engine accent badge glowing through hood intake
  const engineGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.06, 0.72),
    new THREE.MeshBasicMaterial({
      color: engine === "ev" ? "#38bdf8" : engine === "hybrid" ? "#4ade80" : engine === "v8" ? "#f97316" : "#f6c959",
    }),
  );
  engineGlow.position.set(1.45, w.radius + (isSuv ? 0.94 : 0.76), 0);
  g.add(engineGlow);

  // 4 Multi-Spoke Alloy Wheels + Red Brake Calipers
  const treadBump = createTireTreadBump();
  const tireMat = new THREE.MeshStandardMaterial({ color: "#14171c", roughness: 0.88, bumpMap: treadBump, bumpScale: 0.045 });
  const caliperMat = new THREE.MeshStandardMaterial({ color: "#ef4444", metalness: 0.5, roughness: 0.3 });
  const offsets: [number, number][] = [
    [1.42, isSuv ? 1.02 : 0.96],
    [1.42, isSuv ? -1.02 : -0.96],
    [-1.42, isSuv ? 1.02 : 0.96],
    [-1.42, isSuv ? -1.02 : -0.96],
  ];
  offsets.forEach(([x, z]) => {
    const wheelG = new THREE.Group();
    wheelG.position.set(x, w.radius, z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(w.radius, w.radius, w.width, 36), tireMat);
    tire.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(w.radius * 0.64, w.radius * 0.64, w.width + 0.02, 24), chromeMat);
    rim.rotation.x = Math.PI / 2;
    wheelG.add(tire, rim);
    for (let s = 0; s < 5; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(w.radius * 1.15, 0.06, w.width + 0.04), trimMat);
      sp.rotation.z = (s / 5) * Math.PI;
      wheelG.add(sp);
    }
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(w.radius * 0.34, w.radius * 0.42, w.width * 0.55), caliperMat);
    caliper.position.set(-w.radius * 0.25, 0, 0);
    wheelG.add(caliper);
    g.add(wheelG);
    wheels.push(wheelG);
  });

  return { group: g, wheels };
}

export default function CarBuilderScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState<BodyId>("sport");
  const [engine, setEngine] = useState<EngineId>("ev");
  const [gear, setGear] = useState<GearId>("auto8");
  const [wheel, setWheel] = useState<WheelId>("sport");
  const [paint, setPaint] = useState(PAINTS[0]);
  const [driving, setDriving] = useState(true);

  const carGroupRef = useRef<THREE.Group | null>(null);
  const ferrariWheelsRef = useRef<THREE.Object3D[]>([]);
  const customWheelsRef = useRef<THREE.Object3D[]>([]);
  const ferrariBodyMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const driveRef = useRef(true);

  useEffect(() => {
    driveRef.current = driving;
  }, [driving]);

  // Swap real GLB models (Ferrari 458 for Sport, Cesium Truck for Pickup) & sculpted PBR bodies (Sedan/SUV)
  useEffect(() => {
    const g = carGroupRef.current;
    if (!g) return;
    while (g.children.length > 0) g.remove(g.children[0]);
    ferrariWheelsRef.current = [];
    customWheelsRef.current = [];
    ferrariBodyMatRef.current = null;

    let cancelled = false;
    let disposeCurrent: (() => void) | null = null;

    if (body === "sport") {
      loadNormalizedGLB("/models/opensource/ferrari.glb", { targetSize: 5.2, groundOnY: true, envMapIntensity: 1.55 })
        .then(({ group, dispose }) => {
          if (cancelled) {
            dispose();
            return;
          }
          disposeCurrent = dispose;
          const paintMat = new THREE.MeshPhysicalMaterial({
            color: paint,
            metalness: 0.9,
            roughness: 0.25,
            clearcoat: 1.0,
            clearcoatRoughness: 0.04,
          });
          ferrariBodyMatRef.current = paintMat;
          const wheelNames = new Set(["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"]);
          group.traverse((obj) => {
            if (wheelNames.has(obj.name)) {
              ferrariWheelsRef.current.push(obj);
            }
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              const mat = mesh.material as THREE.MeshStandardMaterial;
              if (mat && mat.name === "Body_Color") {
                mesh.material = paintMat;
              }
            }
          });
          g.add(group);
        })
        .catch(() => {
          if (!cancelled) {
            const fb = buildSculptedCar("sedan", paint, wheel, engine);
            g.add(fb.group);
            customWheelsRef.current = fb.wheels;
          }
        });
    } else {
      const targetGlb = BODIES[body].glb;
      const loadFallback = () => {
        if (cancelled) return;
        if (body === "pickup") {
          loadNormalizedGLB("/models/opensource/CesiumMilkTruck.glb", { targetSize: 5.0, groundOnY: true, envMapIntensity: 1.3 })
            .then(({ group, dispose }) => {
              if (cancelled) { dispose(); return; }
              disposeCurrent = dispose;
              group.traverse((obj) => {
                if (obj.name.toLowerCase().includes("wheel")) customWheelsRef.current.push(obj);
                if ((obj as THREE.Mesh).isMesh) {
                  const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
                  if (mat && mat.name === "truck") { mat.color.set(paint); mat.metalness = 0.35; mat.roughness = 0.3; }
                }
              });
              g.add(group);
            })
            .catch(() => {
              const fb = buildSculptedCar("suv", paint, wheel, engine);
              g.add(fb.group);
              customWheelsRef.current = fb.wheels;
            });
        } else {
          const built = buildSculptedCar(body, paint, wheel, engine);
          g.add(built.group);
          customWheelsRef.current = built.wheels;
        }
      };

      if (targetGlb) {
        loadNormalizedGLB(targetGlb, { targetSize: 5.2, groundOnY: true, envMapIntensity: 1.4 })
          .then(({ group, dispose }) => {
            if (cancelled) {
              dispose();
              return;
            }
            disposeCurrent = dispose;
            // Apply subtle metallic clearcoat tint matching user's paint choice
            const tint = new THREE.Color(paint).lerp(new THREE.Color("#ffffff"), 0.45);
            group.traverse((obj) => {
              if ((obj as THREE.Mesh).isMesh) {
                const mats = Array.isArray((obj as THREE.Mesh).material)
                  ? ((obj as THREE.Mesh).material as THREE.MeshStandardMaterial[])
                  : [(obj as THREE.Mesh).material as THREE.MeshStandardMaterial];
                mats.forEach((m) => {
                  if (m && m.color) {
                    m.color.copy(tint);
                    m.metalness = 0.35;
                    m.roughness = 0.26;
                  }
                });
              }
            });
            g.add(group);
          })
          .catch(loadFallback);
      } else {
        loadFallback();
      }
    }

    return () => {
      cancelled = true;
      disposeCurrent?.();
    };
  }, [body, engine, wheel, paint]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b1d");

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(5.2, 2.6, 6.0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.85, 0);
    controls.minDistance = 3.5;
    controls.maxDistance = 14;

    scene.add(new THREE.AmbientLight("#e2e8f0", 0.72));
    const d1 = new THREE.DirectionalLight("#ffffff", 2.0);
    d1.position.set(6, 10, 8);
    scene.add(d1);
    const d2 = new THREE.DirectionalLight("#7dd3fc", 0.85);
    d2.position.set(-6, 4, -6);
    scene.add(d2);

    // Showroom studio turntable + glowing ring edge
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(4.1, 4.3, 0.22, 56),
      new THREE.MeshStandardMaterial({ color: "#131c31", metalness: 0.75, roughness: 0.25 }),
    );
    stage.position.y = -0.11;
    const stageRim = new THREE.Mesh(
      new THREE.TorusGeometry(4.12, 0.035, 12, 72),
      new THREE.MeshBasicMaterial({ color: "#f6c959" }),
    );
    stageRim.rotation.x = Math.PI / 2;
    stageRim.position.y = 0.01;
    scene.add(stage, stageRim);

    const carGroup = new THREE.Group();
    scene.add(carGroup);
    carGroupRef.current = carGroup;

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (driveRef.current) {
        carGroup.rotation.y += dt * 0.32;
        ferrariWheelsRef.current.forEach((wh) => {
          wh.rotation.x -= dt * 4.8;
        });
        customWheelsRef.current.forEach((wh) => {
          wh.rotation.z -= dt * 4.8;
        });
      }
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
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      disposeEnv();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const topSpeed = Math.round(145 * ENGINES[engine].power * GEARS[gear].speedMult * BODIES[body].aero);
  const accel = Math.max(2.6, +(9.2 / ((ENGINES[engine].power * GEARS[gear].accelMult) / BODIES[body].weight)).toFixed(1));
  const eco = Math.min(99, Math.round(ENGINES[engine].eco / Math.sqrt(BODIES[body].weight)));

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Live performance card + Nano Banana concept studio preview */}
      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[225px] sm:w-[255px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2">
        <h2 className="text-sm font-bold">🚗 {lang === "bn" ? "গাড়ির পারফরম্যান্স" : "Your Car Stats"}</h2>
        {BODIES[body].thumb && (
          <div className="rounded-2xl overflow-hidden bg-white p-1 border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetPath(BODIES[body].thumb!)}
              alt={BODIES[body].label.en}
              className="w-full h-24 object-contain"
            />
          </div>
        )}
        <div className="grid grid-cols-1 gap-1.5 text-xs">
          <div className="flex justify-between rounded-xl bg-white/10 px-3 py-1.5">
            <span className="text-white/70">{lang === "bn" ? "সর্বোচ্চ গতি" : "Top Speed"}</span>
            <b className="text-[#f6c959]">{topSpeed} km/h</b>
          </div>
          <div className="flex justify-between rounded-xl bg-white/10 px-3 py-1.5">
            <span className="text-white/70">0–100 km/h</span>
            <b className="text-sky-300">{accel} s</b>
          </div>
          <div className="flex justify-between rounded-xl bg-white/10 px-3 py-1.5">
            <span className="text-white/70">{lang === "bn" ? "দক্ষতা" : "Efficiency"}</span>
            <b className="text-emerald-300">{eco}%</b>
          </div>
        </div>
        <button
          onClick={() => setDriving((d) => !d)}
          className="w-full rounded-xl py-1.5 bg-[#f6c959] text-[#0b1230] text-xs font-bold min-h-[34px]"
        >
          {driving ? (lang === "bn" ? "⏸ থামাও" : "⏸ Park") : (lang === "bn" ? "▶️ চালাও" : "▶️ Spin Wheels")}
        </button>
      </aside>

      {/* Assembly controls bottom bar */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto glass rounded-3xl px-3.5 py-2.5 max-w-full overflow-x-auto flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
          <select value={body} onChange={(e) => setBody(e.target.value as BodyId)} aria-label="Body" className="rounded-xl bg-white/15 px-2.5 py-1.5 [&>option]:text-black">
            {(Object.keys(BODIES) as BodyId[]).map((id) => (
              <option key={id} value={id}>
                🚘 {lang === "bn" ? BODIES[id].label.bn : BODIES[id].label.en}
              </option>
            ))}
          </select>
          <select value={engine} onChange={(e) => setEngine(e.target.value as EngineId)} aria-label="Engine" className="rounded-xl bg-white/15 px-2.5 py-1.5 [&>option]:text-black">
            {(Object.keys(ENGINES) as EngineId[]).map((id) => (
              <option key={id} value={id}>
                🔥 {lang === "bn" ? ENGINES[id].label.bn : ENGINES[id].label.en}
              </option>
            ))}
          </select>
          <select value={gear} onChange={(e) => setGear(e.target.value as GearId)} aria-label="Gearbox" className="rounded-xl bg-white/15 px-2.5 py-1.5 [&>option]:text-black">
            {(Object.keys(GEARS) as GearId[]).map((id) => (
              <option key={id} value={id}>
                ⚙️ {lang === "bn" ? GEARS[id].label.bn : GEARS[id].label.en}
              </option>
            ))}
          </select>
          <select value={wheel} onChange={(e) => setWheel(e.target.value as WheelId)} aria-label="Wheels" className="rounded-xl bg-white/15 px-2.5 py-1.5 [&>option]:text-black">
            {(Object.keys(WHEELS) as WheelId[]).map((id) => (
              <option key={id} value={id}>
                🛞 {lang === "bn" ? WHEELS[id].label.bn : WHEELS[id].label.en}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-1 pl-1">
            {PAINTS.map((c) => (
              <button
                key={c}
                onClick={() => setPaint(c)}
                aria-label={`Paint ${c}`}
                style={{ backgroundColor: c }}
                className={`w-6 h-6 rounded-full border-2 transition ${paint === c ? "border-white scale-110" : "border-transparent"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
