"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang } from "@/lib/exploreData";
import { createBrushedMetalBump } from "./pbrTextures";
import { applyStudioEnvironment } from "./studioEnv";
import { loadNormalizedGLB } from "./glbLoader";

/** Extrude a realistic machined involute spur gear with weight-reduction cutouts, hub & steel shaft. */
function buildMachinedGear(
  teeth: number,
  pitchRadius: number,
  colorHex: string,
  brushed: THREE.Texture,
  thickness = 0.46,
): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const toothDepth = Math.min(0.32, (Math.PI * pitchRadius) / (teeth * 1.45));
  const innerR = pitchRadius - toothDepth * 0.55;
  const outerR = pitchRadius + toothDepth * 0.45;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.16;
    const a2 = a0 + step * 0.28;
    const a3 = a0 + step * 0.54;
    const a4 = a0 + step * 0.66;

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

  const holeR = Math.max(0.24, pitchRadius * 0.24);
  const centerHole = new THREE.Path();
  centerHole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(centerHole);

  // Add machined weight-reduction holes on medium/large gears
  if (innerR > 0.95) {
    const count = teeth >= 18 ? 6 : 5;
    const orbitR = (innerR + holeR) * 0.52;
    const cutR = Math.min((innerR - holeR) * 0.26, (Math.PI * orbitR) / (count * 1.9));
    if (cutR > 0.1) {
      for (let k = 0; k < count; k++) {
        const ang = (k / count) * Math.PI * 2;
        const cut = new THREE.Path();
        cut.absarc(Math.cos(ang) * orbitR, Math.sin(ang) * orbitR, cutR, 0, Math.PI * 2, true);
        shape.holes.push(cut);
      }
    }
  }

  const gearGeo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 3,
  });
  gearGeo.center();

  const metalMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    metalness: 0.92,
    roughness: 0.22,
    bumpMap: brushed,
    bumpScale: 0.018,
  });
  const gearMesh = new THREE.Mesh(gearGeo, metalMat);
  g.add(gearMesh);

  // Raised machined boss collar & steel axle shaft
  const steelMat = new THREE.MeshStandardMaterial({
    color: "#cbd5e1",
    metalness: 0.95,
    roughness: 0.18,
    bumpMap: brushed,
    bumpScale: 0.012,
  });
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(holeR * 1.48, holeR * 1.56, thickness + 0.22, 28),
    metalMat,
  );
  hub.rotation.x = Math.PI / 2;
  g.add(hub);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(holeR * 0.92, holeR * 0.92, thickness + 1.15, 24),
    steelMat,
  );
  shaft.rotation.x = Math.PI / 2;
  g.add(shaft);

  // Precision hex bolts on hub collar
  const boltMat = new THREE.MeshStandardMaterial({ color: "#475569", metalness: 0.9, roughness: 0.3 });
  for (let b = 0; b < 4; b++) {
    const ba = (b / 4) * Math.PI * 2 + Math.PI / 4;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, thickness + 0.28, 6), boltMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(Math.cos(ba) * holeR * 1.22, Math.sin(ba) * holeR * 1.22, 0);
    g.add(bolt);
  }

  return g;
}

export default function GearsScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [driverTeeth, setDriverTeeth] = useState(12);
  const [drivenTeeth, setDrivenTeeth] = useState(20);
  const [spinning, setSpinning] = useState(true);
  const [speed, setSpeed] = useState(1.2);
  const [mode, setMode] = useState<"lab" | "trans" | "cad">("lab");

  const labGroupRef = useRef<THREE.Group | null>(null);
  const transGroupRef = useRef<THREE.Group | null>(null);
  const cadGroupRef = useRef<THREE.Group | null>(null);
  const gearsRef = useRef<{ driver?: THREE.Object3D; driven?: THREE.Object3D }>({});
  const stateRef = useRef({ driverTeeth: 12, drivenTeeth: 20, spinning: true, speed: 1.2, mode: "lab" as "lab" | "trans" | "cad" });

  useEffect(() => {
    stateRef.current = { driverTeeth, drivenTeeth, spinning, speed, mode };
    if (labGroupRef.current) labGroupRef.current.visible = mode === "lab";
    if (transGroupRef.current) transGroupRef.current.visible = mode === "trans";
    if (cadGroupRef.current) cadGroupRef.current.visible = mode === "cad";
  }, [driverTeeth, drivenTeeth, spinning, speed, mode]);

  // Rebuild interlocking meshed machined gears whenever tooth counts change
  useEffect(() => {
    const group = labGroupRef.current;
    if (!group) return;
    while (group.children.length > 0) {
      const c = group.children[0];
      group.remove(c);
    }

    const moduleSize = 0.16;
    const r1 = (driverTeeth * moduleSize) / 2;
    const r2 = (drivenTeeth * moduleSize) / 2;

    const brushed = createBrushedMetalBump();
    const driver = buildMachinedGear(driverTeeth, r1, "#e5b84b", brushed);
    const driven = buildMachinedGear(drivenTeeth, r2, "#9bb5cf", brushed);

    const centerDist = r1 + r2 + 0.04;
    driver.position.set(-centerDist / 2, 0, 0);
    driven.position.set(centerDist / 2, 0, 0);
    driven.rotation.z = Math.PI / drivenTeeth;

    // Steel mounting backplate connecting both shafts
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(centerDist + 1.6, 1.35, 0.24),
      new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.78, roughness: 0.35, bumpMap: brushed, bumpScale: 0.01 }),
    );
    plate.position.set(0, 0, -0.62);

    group.add(plate, driver, driven);
    gearsRef.current = { driver, driven };
    return () => {
      brushed.dispose();
    };
  }, [driverTeeth, drivenTeeth]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080c22");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.2, 8.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 3.5;
    controls.maxDistance = 16;

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.7));
    const l1 = new THREE.DirectionalLight("#ffffff", 2.0);
    l1.position.set(6, 8, 8);
    scene.add(l1);
    const l2 = new THREE.DirectionalLight("#7dd3fc", 0.85);
    l2.position.set(-6, -4, -4);
    scene.add(l2);

    const labGroup = new THREE.Group();
    scene.add(labGroup);
    labGroupRef.current = labGroup;

    // Real NVIDIA SimReady Manual Transmission (CC-BY 4.0) & Khronos CAD Gearbox (CC-BY 4.0)
    const transGroup = new THREE.Group();
    transGroup.visible = false;
    scene.add(transGroup);
    transGroupRef.current = transGroup;

    const cadGroup = new THREE.Group();
    cadGroup.visible = false;
    scene.add(cadGroup);
    cadGroupRef.current = cadGroup;

    const disposers: (() => void)[] = [];
    let cancelled = false;
    loadNormalizedGLB("/models/opensource/NVIDIA_ManualTransmission.glb", { renderer, targetSize: 5.6, envMapIntensity: 1.45 })
      .then(({ group, dispose }) => {
        if (cancelled) { dispose(); return; }
        disposers.push(dispose);
        transGroup.add(group);
      })
      .catch(() => { /* ignore */ });

    loadNormalizedGLB("/models/opensource/GearboxAssy.glb", { renderer, targetSize: 5.4, envMapIntensity: 1.35 })
      .then(({ group, dispose }) => {
        if (cancelled) { dispose(); return; }
        disposers.push(dispose);
        cadGroup.add(group);
      })
      .catch(() => { /* keep lab mode available */ });

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const st = stateRef.current;
      const { driver, driven } = gearsRef.current;
      if (st.mode === "lab" && st.spinning && driver && driven) {
        const w1 = dt * st.speed;
        driver.rotation.z += w1;
        driven.rotation.z -= w1 * (st.driverTeeth / st.drivenTeeth);
      } else if (st.mode === "trans" && st.spinning) {
        transGroup.rotation.y += dt * 0.35 * st.speed;
      } else if (st.mode === "cad" && st.spinning) {
        cadGroup.rotation.y += dt * 0.35 * st.speed;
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
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      disposers.forEach((d) => d());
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

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[240px] sm:w-[275px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2.5">
        <div className="flex rounded-full bg-white/10 p-0.5 text-[10px] font-bold">
          <button
            onClick={() => setMode("lab")}
            className={`flex-1 rounded-full py-1.5 transition ${mode === "lab" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            ⚙️ {lang === "bn" ? "রেশিও" : "Ratio"}
          </button>
          <button
            onClick={() => setMode("trans")}
            className={`flex-1 rounded-full py-1.5 transition ${mode === "trans" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            🏎️ {lang === "bn" ? "ট্রান্সমিশন" : "Car Box"}
          </button>
          <button
            onClick={() => setMode("cad")}
            className={`flex-1 rounded-full py-1.5 transition ${mode === "cad" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            🏭 CAD
          </button>
        </div>

        {mode === "lab" ? (
          <>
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
          </>
        ) : mode === "trans" ? (
          <>
            <h2 className="text-base font-bold">🏎️ {lang === "bn" ? "আসল ম্যানুয়াল ট্রান্সমিশন" : "Real Manual Transmission"}</h2>
            <p className="text-xs text-white/85 leading-snug">
              {lang === "bn"
                ? "আসল গাড়ির ম্যানুয়াল গিয়ারবক্স (NVIDIA SimReady, CC-BY 4.0) — ঘুরিয়ে জুম করে বেলহাউজিং ও শ্যাফট দেখো!"
                : "Studio-grade real automotive manual transmission (NVIDIA SimReady, CC-BY 4.0) — orbit & zoom to inspect every housing bolt & shaft!"}
            </p>
          </>
        ) : (
          <>
            <h2 className="text-base font-bold">🏭 {lang === "bn" ? "আসল ইন্ডাস্ট্রিয়াল গিয়ারবক্স" : "Real CAD Gearbox"}</h2>
            <p className="text-xs text-white/85 leading-snug">
              {lang === "bn"
                ? "এটি একটি সত্যিকারের প্রকৌশলী CAD ৩ডি গিয়ারবক্স অ্যাসেম্বলি — জুম করে ভেতরের শ্যাফট ও গিয়ার দেখো!"
                : "Real engineering CAD multi-stage gearbox assembly (Khronos Group, CC-BY 4.0) — orbit & zoom to inspect every shaft, bearing & tooth!"}
            </p>
          </>
        )}

        <button
          onClick={() => setSpinning((v) => !v)}
          className="w-full rounded-xl py-2 bg-[#f6c959] text-[#0b1230] text-xs font-bold min-h-[36px]"
        >
          {spinning ? (lang === "bn" ? "⏸ থামাও" : "⏸ Pause") : (lang === "bn" ? "▶️ ঘোরাও" : "▶️ Spin")}
        </button>
      </aside>

      {mode === "lab" && (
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
      )}
    </div>
  );
}
