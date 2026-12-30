"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang, Localized } from "@/lib/exploreData";
import { applyStudioEnvironment } from "./studioEnv";
import { loadNormalizedGLB } from "./glbLoader";

type BodyId = "sport" | "sedan" | "suv" | "pickup";
type EngineId = "ev" | "hybrid" | "v4" | "v8";
type GearId = "single" | "manual5" | "auto8" | "cvt";
type WheelId = "city" | "offroad" | "sport";

const BODIES: Record<
  BodyId,
  {
    label: Localized;
    glb: string;
    paintMaterials: string[];
    aero: number;
    weight: number;
    credit: string;
  }
> = {
  sport: {
    label: { en: "Ferrari 458 Sport", bn: "ফেরারি স্পোর্টস কার" },
    glb: "/models/opensource/ferrari.glb",
    paintMaterials: ["Body_Color"],
    aero: 1.28,
    weight: 0.92,
    credit: "Three.js (MIT)",
  },
  sedan: {
    label: { en: "BMW 320i Sedan", bn: "বিএমডব্লিউ সেডান" },
    glb: "/models/opensource/bmw-320i.glb",
    paintMaterials: ["material_0"],
    aero: 1.06,
    weight: 1.0,
    credit: "rifdanzz (CC-BY)",
  },
  suv: {
    label: { en: "Audi Q3 SUV", bn: "অডি Q3 এসইউভি" },
    glb: "/models/opensource/audi-q3.glb",
    paintMaterials: ["Carpaint_Pearl_Orange"],
    aero: 0.88,
    weight: 1.32,
    credit: "3DCars4U (CC-BY)",
  },
  pickup: {
    label: { en: "Chevy Silverado 4x4", bn: "সিলভারাডো পিকআপ" },
    glb: "/models/opensource/chevrolet-silverado.glb",
    paintMaterials: ["M_Body_paint.002"],
    aero: 0.8,
    weight: 1.48,
    credit: "Ddiaz Design (CC-BY)",
  },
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

const WHEELS: Record<WheelId, { label: Localized }> = {
  city: { label: { en: "City", bn: "সিটি" } },
  offroad: { label: { en: "Off-Road", bn: "অফ-রোড" } },
  sport: { label: { en: "Sport Wide", bn: "স্পোর্টস" } },
};

const PAINTS = ["#dc2626", "#2563eb", "#f6c959", "#10b981", "#e2e8f0"];

export default function CarBuilderScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState<BodyId>("sport");
  const [engine, setEngine] = useState<EngineId>("ev");
  const [gear, setGear] = useState<GearId>("auto8");
  const [wheel, setWheel] = useState<WheelId>("sport");
  const [paint, setPaint] = useState(PAINTS[0]);
  const [driving, setDriving] = useState(true);
  const [loading, setLoading] = useState(true);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const carGroupRef = useRef<THREE.Group | null>(null);
  const ferrariWheelsRef = useRef<THREE.Object3D[]>([]);
  const paintMatsRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const driveRef = useRef(true);

  useEffect(() => {
    driveRef.current = driving;
  }, [driving]);

  // Live paint update without reloading the 3D car mesh
  useEffect(() => {
    paintMatsRef.current.forEach((m) => {
      m.color.set(paint);
    });
  }, [paint]);

  // Load real high-quality artist-modeled car GLB whenever user switches vehicle
  useEffect(() => {
    const g = carGroupRef.current;
    if (!g) return;
    while (g.children.length > 0) g.remove(g.children[0]);
    ferrariWheelsRef.current = [];
    paintMatsRef.current = [];
    setLoading(true);

    let cancelled = false;
    let disposeCurrent: (() => void) | null = null;
    const spec = BODIES[body];

    loadNormalizedGLB(spec.glb, {
      renderer: rendererRef.current ?? undefined,
      targetSize: 5.4,
      groundOnY: true,
      envMapIntensity: 1.55,
    })
      .then(({ group, dispose }) => {
        if (cancelled) {
          dispose();
          return;
        }
        disposeCurrent = dispose;
        const paintMat = new THREE.MeshPhysicalMaterial({
          color: paint,
          metalness: 0.78,
          roughness: 0.22,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          envMapIntensity: 1.6,
        });
        const targets = new Set(spec.paintMaterials);
        const ferrariWheelNames = new Set(["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"]);

        group.traverse((obj) => {
          if (ferrariWheelNames.has(obj.name)) {
            ferrariWheelsRef.current.push(obj);
          }
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            if (mats.length === 1 && mats[0] && targets.has(mats[0].name)) {
              mesh.material = paintMat;
            } else if (mats.length > 1) {
              mesh.material = mats.map((m) => (m && targets.has(m.name) ? paintMat : m));
            }
          }
        });
        paintMatsRef.current = [paintMat];
        g.add(group);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      disposeCurrent?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [body]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b1d");

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(5.2, 2.5, 6.0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    const disposeEnv = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.85, 0);
    controls.minDistance = 3.2;
    controls.maxDistance = 14;

    scene.add(new THREE.AmbientLight("#e2e8f0", 0.78));
    const d1 = new THREE.DirectionalLight("#ffffff", 2.1);
    d1.position.set(6, 10, 8);
    scene.add(d1);
    const d2 = new THREE.DirectionalLight("#7dd3fc", 0.9);
    d2.position.set(-6, 4, -6);
    scene.add(d2);

    // Showroom studio turntable + glowing ring edge
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(4.1, 4.3, 0.22, 64),
      new THREE.MeshStandardMaterial({ color: "#131c31", metalness: 0.75, roughness: 0.22 }),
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
        carGroup.rotation.y += dt * 0.34;
        ferrariWheelsRef.current.forEach((wh) => {
          wh.rotation.x -= dt * 4.8;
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
      rendererRef.current = null;
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const topSpeed = Math.round(145 * ENGINES[engine].power * GEARS[gear].speedMult * BODIES[body].aero);
  const accel = Math.max(2.6, +(9.2 / ((ENGINES[engine].power * GEARS[gear].accelMult) / BODIES[body].weight)).toFixed(1));
  const eco = Math.min(99, Math.round(ENGINES[engine].eco / Math.sqrt(BODIES[body].weight)));

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
          <span className="glass rounded-full px-4 py-2 text-xs font-semibold text-[#f6c959]">
            {lang === "bn" ? "৩ডি গাড়ি লোড হচ্ছে..." : "Loading 3D vehicle..."}
          </span>
        </div>
      )}

      {/* Live performance card */}
      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[220px] sm:w-[250px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2">
        <h2 className="text-sm font-bold">🚗 {lang === "bn" ? BODIES[body].label.bn : BODIES[body].label.en}</h2>
        <p className="text-[10px] text-white/55">3D Model: {BODIES[body].credit}</p>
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
          {driving ? (lang === "bn" ? "⏸ থামাও" : "⏸ Park") : (lang === "bn" ? "▶️ ঘোরাও" : "▶️ Spin Showroom")}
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
