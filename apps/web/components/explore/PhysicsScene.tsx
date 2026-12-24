"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang } from "@/lib/exploreData";

type WorldId = "earth" | "moon" | "mars" | "jupiter";

const WORLDS: Record<WorldId, { g: number; color: string; emoji: string; name: Record<ExploreLang, string> }> = {
  earth: { g: 9.8, color: "#38bdf8", emoji: "🌍", name: { en: "Earth", bn: "পৃথিবী" } },
  moon: { g: 1.6, color: "#cbd5e1", emoji: "🌙", name: { en: "Moon", bn: "চাঁদ" } },
  mars: { g: 3.7, color: "#ef6b5c", emoji: "🔴", name: { en: "Mars", bn: "মঙ্গল" } },
  jupiter: { g: 24.8, color: "#f0a54b", emoji: "🟠", name: { en: "Jupiter", bn: "বৃহস্পতি" } },
};

const BN = /[\u0980-\u09FF]/;

export default function PhysicsScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [world, setWorld] = useState<WorldId>("earth");
  const [lengthM, setLengthM] = useState(2.2);
  const simRef = useRef({ g: 9.8, len: 2.2, color: "#38bdf8", theta: 0.72, omega: 0 });
  const meshRef = useRef<{ bob?: THREE.Mesh; rope?: THREE.Mesh; pivot?: THREE.Group }>({});

  useEffect(() => {
    simRef.current.g = WORLDS[world].g;
    simRef.current.len = lengthM;
    simRef.current.color = WORLDS[world].color;
    if (meshRef.current.bob) {
      (meshRef.current.bob.material as THREE.MeshStandardMaterial).color.set(WORLDS[world].color);
    }
  }, [world, lengthM]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080c22");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 9.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 5;
    controls.maxDistance = 16;

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.7));
    const light = new THREE.DirectionalLight("#ffffff", 1.8);
    light.position.set(5, 8, 6);
    scene.add(light);

    // Top support beam
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.28, 0.5),
      new THREE.MeshStandardMaterial({ color: "#94a3b8", roughness: 0.4 }),
    );
    beam.position.set(0, 3.0, 0);
    scene.add(beam);

    const pivot = new THREE.Group();
    pivot.position.set(0, 2.86, 0);
    scene.add(pivot);

    const rope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1, 12),
      new THREE.MeshStandardMaterial({ color: "#e2e8f0" }),
    );
    pivot.add(rope);

    const bob = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 32, 24),
      new THREE.MeshStandardMaterial({ color: WORLDS.earth.color, roughness: 0.25, metalness: 0.2 }),
    );
    pivot.add(bob);

    meshRef.current = { bob, rope, pivot };

    const grid = new THREE.GridHelper(16, 16, "#334155", "#1e293b");
    grid.position.y = -2.6;
    scene.add(grid);

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const s = simRef.current;
      // Simple pendulum ODE: alpha = -(g / L) * sin(theta)
      const alpha = -(s.g / (s.len * 1.15)) * Math.sin(s.theta);
      s.omega += alpha * dt;
      s.omega *= 0.9992; // tiny air damping
      s.theta += s.omega * dt;

      const visualLen = s.len * 1.55;
      pivot.rotation.z = s.theta;
      rope.scale.set(1, visualLen, 1);
      rope.position.set(0, -visualLen / 2, 0);
      bob.position.set(0, -visualLen, 0);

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
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const period = (2 * Math.PI * Math.sqrt(lengthM / WORLDS[world].g)).toFixed(2);
  const cls = (s: string) => (BN.test(s) ? "font-bengali" : "");

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[235px] sm:w-[260px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2.5">
        <h2 className={`text-base font-bold ${cls(WORLDS[world].name[lang])}`}>
          {WORLDS[world].emoji} {WORLDS[world].name[lang]}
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
          onClick={() => { simRef.current.theta = 0.78; simRef.current.omega = 0; }}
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
            max="3.2"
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
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition flex items-center gap-1 ${cls(WORLDS[id].name[lang])} ${
                world === id
                  ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]"
                  : "glass border-white/20 text-white hover:border-[#f6c959]/70"
              }`}
            >
              <span>{WORLDS[id].emoji}</span>
              <span>{WORLDS[id].name[lang]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
