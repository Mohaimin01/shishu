"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang } from "@/lib/exploreData";
import { createBrushedMetalBump } from "./pbrTextures";
import { applyStudioEnvironment } from "./studioEnv";

const STROKES = [
  { name: { en: "1. Intake", bn: "১. ইনটেক (বাতাস ও জ্বালানি প্রবেশ)" }, color: "#38bdf8", desc: { en: "Piston moves down, pulling fresh air & fuel inside.", bn: "পিস্টন নিচে নামে এবং ভেতরে বাতাস ও জ্বালানি টেনে আনে।" } },
  { name: { en: "2. Compression", bn: "২. কমপ্রেশন (চাপ দেওয়া)" }, color: "#eab308", desc: { en: "Piston moves up, squeezing the mixture tightly.", bn: "পিস্টন ওপরে উঠে মিশ্রণকে খুব চাপে সংকুচিত করে।" } },
  { name: { en: "3. Power!", bn: "৩. পাওয়ার (বিস্ফোরণ ও শক্তি!)" }, color: "#f97316", desc: { en: "Spark plug ignites the gas — pushing the piston down with force!", bn: "স্পার্ক প্লাগ আগুন ধরায় — প্রচণ্ড শক্তিতে পিস্টন নিচে নেমে চাকা ঘোরায়!" } },
  { name: { en: "4. Exhaust", bn: "৪. এক্সহস্ট (ধোঁয়া বের হওয়া)" }, color: "#94a3b8", desc: { en: "Piston moves up again, pushing out the used gas.", bn: "পিস্টন আবার ওপরে উঠে ব্যবহৃত ধোঁয়া বাইরে বের করে দেয়।" } },
] as const;

export default function EngineScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [rpm, setRpm] = useState(1.6);
  const [strokeIdx, setStrokeIdx] = useState(0);
  const stateRef = useRef({ rpm: 1.6, angle: 0 });

  useEffect(() => {
    stateRef.current.rpm = rpm;
  }, [rpm]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080c22");

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 9.5);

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

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.7));
    const l1 = new THREE.DirectionalLight("#ffffff", 1.8);
    l1.position.set(6, 8, 8);
    scene.add(l1);

    // Translucent Cylinder Wall
    const cylinder = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 3.8, 32, 1, true),
      new THREE.MeshStandardMaterial({ color: "#94a3b8", transparent: true, opacity: 0.28, side: THREE.DoubleSide }),
    );
    cylinder.position.y = 1.2;
    scene.add(cylinder);

    // Gas Chamber glow
    const chamberMat = new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.35 });
    const chamber = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 1, 28), chamberMat);
    scene.add(chamber);

    // Piston (CNC machined brushed aluminum)
    const piston = new THREE.Mesh(
      new THREE.CylinderGeometry(1.38, 1.38, 0.9, 40),
      new THREE.MeshStandardMaterial({ color: "#d8e0e8", metalness: 0.92, roughness: 0.22, bumpMap: brushed, bumpScale: 0.015 }),
    );
    scene.add(piston);

    // Spark plug on top
    const spark = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 16),
      new THREE.MeshBasicMaterial({ color: "#fef08a" }),
    );
    spark.position.set(0, 3.05, 0);
    scene.add(spark);

    // Crankshaft wheel
    const crank = new THREE.Group();
    crank.position.set(0, -2.0, 0);
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.15, 0.35, 28),
      new THREE.MeshStandardMaterial({ color: "#475569", metalness: 0.55, roughness: 0.4 }),
    );
    wheel.rotation.x = Math.PI / 2;
    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 16),
      new THREE.MeshBasicMaterial({ color: "#f6c959" }),
    );
    pin.position.set(0, 0.85, 0.22);
    crank.add(wheel, pin);
    scene.add(crank);

    // Connecting rod
    const rod = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 2.5, 0.18),
      new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.4 }),
    );
    scene.add(rod);

    let rafId = 0;
    let last = performance.now();
    let prevStroke = -1;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      stateRef.current.angle = (stateRef.current.angle + dt * stateRef.current.rpm * 2.2) % (Math.PI * 4);
      const a = stateRef.current.angle;
      const stroke = Math.floor(a / Math.PI) % 4;

      // Piston sinusoidal stroke
      const pistonY = 0.85 + Math.cos(a) * 0.95;
      piston.position.y = pistonY;

      // Chamber stretches between piston top and cylinder head (y = 3.0)
      const chHeight = Math.max(0.25, 3.0 - (pistonY + 0.45));
      chamber.scale.set(1, chHeight, 1);
      chamber.position.y = pistonY + 0.45 + chHeight / 2;
      chamberMat.color.set(STROKES[stroke].color);
      chamberMat.opacity = stroke === 2 ? 0.6 : 0.28;

      // Spark flash at top of Power stroke
      spark.visible = stroke === 2 && (a % Math.PI) < 0.6;

      // Rotate crankshaft & connect rod
      crank.rotation.z = -a;
      const pinX = Math.sin(a) * 0.85;
      const pinY = -2.0 + Math.cos(a) * 0.85;
      const dx = 0 - pinX;
      const dy = pistonY - pinY;
      rod.position.set(pinX / 2, (pinY + pistonY) / 2, 0.22);
      rod.scale.set(1, Math.hypot(dx, dy) / 2.5, 1);
      rod.rotation.z = -Math.atan2(dx, dy);

      if (stroke !== prevStroke) {
        prevStroke = stroke;
        setStrokeIdx(stroke);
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
      brushed.dispose();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const st = STROKES[strokeIdx];

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[235px] sm:w-[270px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-white/60">
          {lang === "bn" ? "৪-স্ট্রোক ইঞ্জিন" : "4-Stroke Engine"}
        </p>
        <h2 className="text-base font-bold" style={{ color: st.color }}>
          {lang === "bn" ? st.name.bn : st.name.en}
        </h2>
        <p className="text-xs sm:text-sm text-white/85 leading-snug">
          {lang === "bn" ? st.desc.bn : st.desc.en}
        </p>
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto glass rounded-full px-4 py-2 flex items-center gap-3 text-xs font-semibold">
          <span>🐢 {lang === "bn" ? "গতি (RPM)" : "Engine RPM"}</span>
          <input type="range" min="0.4" max="4.0" step="0.2" value={rpm} onChange={(e) => setRpm(Number(e.target.value))} className="w-28 accent-[#f6c959]" />
          <span className="text-[#f6c959]">{Math.round(rpm * 1000)}</span>
        </div>
      </div>
    </div>
  );
}
