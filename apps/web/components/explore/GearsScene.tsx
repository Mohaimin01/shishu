"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang } from "@/lib/exploreData";
import { createBrushedMetalBump } from "./pbrTextures";
import { applyStudioEnvironment } from "./studioEnv";

/** Extrude a realistic procedural spur gear with involute-style teeth in pure Three.js. */
function buildGearGeometry(teeth: number, pitchRadius: number, thickness = 0.45): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const toothDepth = Math.min(0.32, (Math.PI * pitchRadius) / (teeth * 1.45));
  const innerR = pitchRadius - toothDepth * 0.55;
  const outerR = pitchRadius + toothDepth * 0.45;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.3;
    const a3 = a0 + step * 0.52;
    const a4 = a0 + step * 0.64;

    const p0x = Math.cos(a0) * innerR;
    const p0y = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  shape.closePath();

  // Center axle hole
  const hole = new THREE.Path();
  const holeR = Math.max(0.24, pitchRadius * 0.24);
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  geo.center();
  return geo;
}

export default function GearsScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [driverTeeth, setDriverTeeth] = useState(12);
  const [drivenTeeth, setDrivenTeeth] = useState(20);
  const [spinning, setSpinning] = useState(true);
  const [speed, setSpeed] = useState(1.2);
  const groupRef = useRef<THREE.Group | null>(null);
  const gearsRef = useRef<{ driver?: THREE.Mesh; driven?: THREE.Mesh }>({});
  const stateRef = useRef({ driverTeeth: 12, drivenTeeth: 20, spinning: true, speed: 1.2 });

  useEffect(() => {
    stateRef.current = { driverTeeth, drivenTeeth, spinning, speed };
  }, [driverTeeth, drivenTeeth, spinning, speed]);

  // Rebuild interlocking meshed gears whenever tooth counts change
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    while (group.children.length > 0) {
      const c = group.children[0] as THREE.Mesh;
      group.remove(c);
      c.geometry?.dispose();
    }

    const moduleSize = 0.16; // matching pitch ensures teeth mesh cleanly
    const r1 = (driverTeeth * moduleSize) / 2;
    const r2 = (drivenTeeth * moduleSize) / 2;

    const brushed = createBrushedMetalBump();
    const driver = new THREE.Mesh(
      buildGearGeometry(driverTeeth, r1),
      new THREE.MeshStandardMaterial({
        color: "#e2b857",
        metalness: 0.9,
        roughness: 0.28,
        bumpMap: brushed,
        bumpScale: 0.015,
      }),
    );
    const driven = new THREE.Mesh(
      buildGearGeometry(drivenTeeth, r2),
      new THREE.MeshStandardMaterial({
        color: "#b4c5d6",
        metalness: 0.92,
        roughness: 0.24,
        bumpMap: brushed,
        bumpScale: 0.015,
      }),
    );

    const centerDist = r1 + r2 + 0.04;
    driver.position.set(-centerDist / 2, 0, 0);
    driven.position.set(centerDist / 2, 0, 0);
    // Slight angular offset so teeth interlock between valleys
    driven.rotation.z = Math.PI / drivenTeeth;

    group.add(driver, driven);
    gearsRef.current = { driver, driven };
  }, [driverTeeth, drivenTeeth]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080c22");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.8, 9.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 16;

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.7));
    const l1 = new THREE.DirectionalLight("#ffffff", 1.8);
    l1.position.set(6, 8, 8);
    scene.add(l1);
    const l2 = new THREE.DirectionalLight("#7dd3fc", 0.7);
    l2.position.set(-6, -4, -4);
    scene.add(l2);

    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const st = stateRef.current;
      const { driver, driven } = gearsRef.current;
      if (st.spinning && driver && driven) {
        const w1 = dt * st.speed;
        driver.rotation.z += w1;
        // Opposite direction, scaled by tooth ratio
        driven.rotation.z -= w1 * (st.driverTeeth / st.drivenTeeth);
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

  const ratio = (drivenTeeth / driverTeeth).toFixed(2);
  const moreTorque = drivenTeeth > driverTeeth;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[235px] sm:w-[270px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2.5">
        <h2 className="text-base font-bold">⚙️ {lang === "bn" ? "গিয়ার অনুপাত" : "Gear Ratio"}</h2>
        <p className="text-3xl font-extrabold text-[#f6c959]">{ratio} : 1</p>
        <p className="text-xs text-white/85 leading-snug">
          {moreTorque
            ? lang === "bn"
              ? "বড় গিয়ার ধীরে ঘোরে কিন্তু বেশি শক্তি (টর্ক) দেয় — পাহাড়ে উঠতে দারুণ!"
              : "Larger output gear spins slower but multiplies force (torque) — great for climbing hills!"
            : lang === "bn"
            ? "ছোট গিয়ার দ্রুত ঘোরে — বেশি গতির জন্য দারুণ!"
            : "Smaller output gear spins faster — built for high speed!"}
        </p>
        <button
          onClick={() => setSpinning((v) => !v)}
          className="w-full rounded-xl py-2 bg-[#f6c959] text-[#0b1230] text-xs font-bold min-h-[36px]"
        >
          {spinning ? (lang === "bn" ? "⏸ থামাও" : "⏸ Pause") : (lang === "bn" ? "▶️ ঘোরাও" : "▶️ Spin")}
        </button>
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto glass rounded-3xl px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-semibold w-full max-w-xl">
          <label className="flex flex-col gap-1">
            <span className="text-[#f6c959]">🟡 {lang === "bn" ? `ড্রাইভার: ${driverTeeth} দাঁত` : `Driver: ${driverTeeth} teeth`}</span>
            <input type="range" min="8" max="24" value={driverTeeth} onChange={(e) => setDriverTeeth(Number(e.target.value))} className="accent-[#f6c959]" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sky-300">🔵 {lang === "bn" ? `ড্রিভেন: ${drivenTeeth} দাঁত` : `Driven: ${drivenTeeth} teeth`}</span>
            <input type="range" min="8" max="24" value={drivenTeeth} onChange={(e) => setDrivenTeeth(Number(e.target.value))} className="accent-sky-300" />
          </label>
          <label className="flex flex-col gap-1">
            <span>🐢 {lang === "bn" ? "গতি" : "Speed"} 🐇</span>
            <input type="range" min="0.4" max="3.0" step="0.1" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="accent-emerald-300" />
          </label>
        </div>
      </div>
    </div>
  );
}
