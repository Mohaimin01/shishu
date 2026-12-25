"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang, Localized } from "@/lib/exploreData";
import { createTireTreadBump } from "./pbrTextures";
import { applyStudioEnvironment } from "./studioEnv";

type BodyId = "sedan" | "suv" | "sport" | "pickup";
type EngineId = "ev" | "hybrid" | "v4" | "v8";
type GearId = "single" | "manual5" | "auto8" | "cvt";
type WheelId = "city" | "offroad" | "sport";

const BODIES: Record<BodyId, { label: Localized; h: number; w: number; len: number; aero: number; weight: number }> = {
  sedan: { label: { en: "Sedan", bn: "সেডান" }, h: 0.72, w: 2.0, len: 4.2, aero: 1.0, weight: 1.0 },
  suv: { label: { en: "SUV", bn: "এসইউভি" }, h: 1.15, w: 2.2, len: 4.4, aero: 0.85, weight: 1.35 },
  sport: { label: { en: "Sport Coupe", bn: "স্পোর্টস কার" }, h: 0.56, w: 2.1, len: 4.3, aero: 1.25, weight: 0.92 },
  pickup: { label: { en: "Pickup", bn: "পিকআপ" }, h: 1.0, w: 2.2, len: 4.9, aero: 0.8, weight: 1.45 },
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
  city: { label: { en: "City", bn: "সিটি" }, radius: 0.48, width: 0.32 },
  offroad: { label: { en: "Off-Road", bn: "অফ-রোড" }, radius: 0.62, width: 0.46 },
  sport: { label: { en: "Sport Wide", bn: "স্পোর্টস" }, radius: 0.5, width: 0.42 },
};

const PAINTS = ["#4da8da", "#f6c959", "#ef6b5c", "#45c49e", "#e2e8f0"];

export default function CarBuilderScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState<BodyId>("sport");
  const [engine, setEngine] = useState<EngineId>("ev");
  const [gear, setGear] = useState<GearId>("auto8");
  const [wheel, setWheel] = useState<WheelId>("sport");
  const [paint, setPaint] = useState(PAINTS[0]);
  const [driving, setDriving] = useState(true);

  const carGroupRef = useRef<THREE.Group | null>(null);
  const wheelsRef = useRef<THREE.Mesh[]>([]);
  const driveRef = useRef(true);

  useEffect(() => {
    driveRef.current = driving;
  }, [driving]);

  // Rebuild 3D car whenever user swaps body, engine, wheels, or paint
  useEffect(() => {
    const g = carGroupRef.current;
    if (!g) return;
    while (g.children.length > 0) g.remove(g.children[0]);
    wheelsRef.current = [];

    const b = BODIES[body];
    const w = WHEELS[wheel];

    // Automotive clearcoat metallic paint
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(b.len, b.h * 0.8, b.w),
      new THREE.MeshPhysicalMaterial({
        color: paint,
        metalness: 0.45,
        roughness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
    );
    chassis.position.y = w.radius + b.h * 0.4;
    g.add(chassis);

    // Tinted automotive glass cabin
    const cabinLen = body === "pickup" ? b.len * 0.42 : body === "suv" ? b.len * 0.68 : b.len * 0.52;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(cabinLen, b.h * 0.78, b.w * 0.86),
      new THREE.MeshPhysicalMaterial({
        color: "#0b1320",
        roughness: 0.08,
        metalness: 0.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      }),
    );
    cabin.position.set(body === "pickup" ? 0.55 : -0.1, w.radius + b.h * 1.15, 0);
    g.add(cabin);

    // Engine bay indicator color on hood
    const hoodBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.14, 0.9),
      new THREE.MeshBasicMaterial({
        color: engine === "ev" ? "#38bdf8" : engine === "hybrid" ? "#4ade80" : engine === "v8" ? "#f97316" : "#f6c959",
      }),
    );
    hoodBadge.position.set(b.len * 0.3, w.radius + b.h * 0.85, 0);
    g.add(hoodBadge);

    // Headlights
    [-b.w * 0.34, b.w * 0.34].forEach((z) => {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.2, 0.42),
        new THREE.MeshBasicMaterial({ color: "#fef9c3" }),
      );
      hl.position.set(b.len / 2 + 0.02, w.radius + b.h * 0.46, z);
      g.add(hl);
    });

    // 4 Spinning Wheels
    const wheelOffsets: [number, number][] = [
      [b.len * 0.31, b.w * 0.52],
      [b.len * 0.31, -b.w * 0.52],
      [-b.len * 0.31, b.w * 0.52],
      [-b.len * 0.31, -b.w * 0.52],
    ];
    const treadBump = createTireTreadBump();
    const tireMat = new THREE.MeshStandardMaterial({
      color: "#14171c",
      roughness: 0.9,
      bumpMap: treadBump,
      bumpScale: 0.04,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: "#d4dce4",
      metalness: 0.92,
      roughness: 0.2,
    });
    wheelOffsets.forEach(([x, z]) => {
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(w.radius, w.radius, w.width, 32),
        tireMat,
      );
      tire.rotation.x = Math.PI / 2;
      tire.position.set(x, w.radius, z);
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(w.radius * 0.58, w.radius * 0.58, w.width + 0.02, 16),
        rimMat,
      );
      tire.add(rim);
      g.add(tire);
      wheelsRef.current.push(tire);
    });
  }, [body, engine, wheel, paint]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080c22");

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(5.4, 3.0, 6.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1.0, 0);
    controls.minDistance = 4;
    controls.maxDistance = 14;

    scene.add(new THREE.AmbientLight("#e2e8f0", 0.72));
    const d1 = new THREE.DirectionalLight("#ffffff", 1.8);
    d1.position.set(6, 10, 8);
    scene.add(d1);
    const d2 = new THREE.DirectionalLight("#7dd3fc", 0.7);
    d2.position.set(-6, 4, -6);
    scene.add(d2);

    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(4.2, 4.4, 0.2, 40),
      new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.65 }),
    );
    stage.position.y = -0.1;
    scene.add(stage);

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
        carGroup.rotation.y += dt * 0.35;
        wheelsRef.current.forEach((t) => {
          t.rotation.y += dt * 5.2;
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
  const accel = Math.max(2.6, +(9.2 / (ENGINES[engine].power * GEARS[gear].accelMult / BODIES[body].weight)).toFixed(1));
  const eco = Math.min(99, Math.round(ENGINES[engine].eco / Math.sqrt(BODIES[body].weight)));

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Live performance card */}
      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[210px] sm:w-[240px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2">
        <h2 className="text-sm font-bold">🚗 {lang === "bn" ? "গাড়ির পারফরম্যান্স" : "Your Car Stats"}</h2>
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
            {(Object.keys(BODIES) as BodyId[]).map((id) => <option key={id} value={id}>🚘 {lang === "bn" ? BODIES[id].label.bn : BODIES[id].label.en}</option>)}
          </select>
          <select value={engine} onChange={(e) => setEngine(e.target.value as EngineId)} aria-label="Engine" className="rounded-xl bg-white/15 px-2.5 py-1.5 [&>option]:text-black">
            {(Object.keys(ENGINES) as EngineId[]).map((id) => <option key={id} value={id}>🔥 {lang === "bn" ? ENGINES[id].label.bn : ENGINES[id].label.en}</option>)}
          </select>
          <select value={gear} onChange={(e) => setGear(e.target.value as GearId)} aria-label="Gearbox" className="rounded-xl bg-white/15 px-2.5 py-1.5 [&>option]:text-black">
            {(Object.keys(GEARS) as GearId[]).map((id) => <option key={id} value={id}>⚙️ {lang === "bn" ? GEARS[id].label.bn : GEARS[id].label.en}</option>)}
          </select>
          <select value={wheel} onChange={(e) => setWheel(e.target.value as WheelId)} aria-label="Wheels" className="rounded-xl bg-white/15 px-2.5 py-1.5 [&>option]:text-black">
            {(Object.keys(WHEELS) as WheelId[]).map((id) => <option key={id} value={id}>🛞 {lang === "bn" ? WHEELS[id].label.bn : WHEELS[id].label.en}</option>)}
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
