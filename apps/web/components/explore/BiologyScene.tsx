"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { speak } from "@/lib/audio";
import type { ExploreLang } from "@/lib/exploreData";

type PartId = "wall" | "nucleus" | "chloroplast" | "vacuole" | "mitochondria";

const PARTS: Record<PartId, { emoji: string; color: string; name: Record<ExploreLang, string>; desc: Record<ExploreLang, string> }> = {
  wall: {
    emoji: "🧱",
    color: "#4ade80",
    name: { en: "Cell Wall", bn: "কোষ প্রাচীর" },
    desc: { en: "Strong outer shell that helps plants stand tall and stay safe.", bn: "শক্ত বাইরের আবরণ যা গাছকে সোজা দাঁড়িয়ে থাকতে সাহায্য করে।" },
  },
  nucleus: {
    emoji: "🟣",
    color: "#a78bfa",
    name: { en: "Nucleus", bn: "নিউক্লিয়াস" },
    desc: { en: "The control center of the cell — like a tiny brain!", bn: "কোষের নিয়ন্ত্রক কেন্দ্র — ঠিক যেন ছোট্ট মস্তিষ্ক!" },
  },
  chloroplast: {
    emoji: "🌿",
    color: "#22c55e",
    name: { en: "Chloroplast", bn: "ক্লোরোপ্লাস্ট" },
    desc: { en: "Turns sunlight into food and gives leaves their green color.", bn: "সূর্যের আলো দিয়ে খাবার বানায় এবং পাতাকে সবুজ রঙ দেয়।" },
  },
  vacuole: {
    emoji: "💧",
    color: "#38bdf8",
    name: { en: "Vacuole", bn: "কোষ গহ্বর" },
    desc: { en: "Big water tank inside a plant cell that stores water and nutrients.", bn: "উদ্ভিদ কোষের বড় পানির ট্যাংক, যা পানি ও পুষ্টি জমা রাখে।" },
  },
  mitochondria: {
    emoji: "⚡",
    color: "#f97316",
    name: { en: "Mitochondria", bn: "মাইটোকন্ড্রিয়া" },
    desc: { en: "The cell's tiny powerhouse that makes energy every day.", bn: "কোষের ছোট্ট শক্তিঘর, যা প্রতিদিন শক্তি তৈরি করে।" },
  },
};

const BN = /[\u0980-\u09FF]/;

export default function BiologyScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<PartId>("nucleus");
  const partMeshesRef = useRef<Record<PartId, THREE.Mesh[]>>({
    wall: [],
    nucleus: [],
    chloroplast: [],
    vacuole: [],
    mitochondria: [],
  });

  useEffect(() => {
    (Object.keys(partMeshesRef.current) as PartId[]).forEach((id) => {
      partMeshesRef.current[id].forEach((m) => {
        const mat = m.material as THREE.MeshStandardMaterial;
        mat.emissive.set(id === selected ? PARTS[id].color : "#000000");
        mat.emissiveIntensity = id === selected ? 0.5 : 0;
      });
    });
  }, [selected]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#071419");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 14;

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.75));
    const dir = new THREE.DirectionalLight("#ffffff", 1.5);
    dir.position.set(6, 9, 6);
    scene.add(dir);

    const cellGroup = new THREE.Group();
    scene.add(cellGroup);

    // Outer Cell Wall (open-top box look)
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.5, 4.1),
      new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.6, transparent: true, opacity: 0.55 }),
    );
    cellGroup.add(wall);
    partMeshesRef.current.wall = [wall];

    // Inner cytoplasm base
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 1.25, 3.6),
      new THREE.MeshStandardMaterial({ color: "#86efac", roughness: 0.85, transparent: true, opacity: 0.25 }),
    );
    cellGroup.add(base);

    // Large Central Vacuole
    const vacuole = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 1.35, 1.9),
      new THREE.MeshStandardMaterial({ color: "#38bdf8", roughness: 0.25, transparent: true, opacity: 0.82 }),
    );
    vacuole.position.set(0.95, 0.25, 0.15);
    cellGroup.add(vacuole);
    partMeshesRef.current.vacuole = [vacuole];

    // Nucleus
    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 28, 22),
      new THREE.MeshStandardMaterial({ color: "#8b5cf6", roughness: 0.35 }),
    );
    nucleus.position.set(-1.35, 0.4, -0.35);
    cellGroup.add(nucleus);
    partMeshesRef.current.nucleus = [nucleus];

    // Chloroplasts (green capsules)
    const chloroplasts: THREE.Mesh[] = [];
    [[-1.7, 0.45, 1.1], [0.2, 0.45, -1.25], [1.9, 0.45, -1.1]].forEach(([x, y, z]) => {
      const ch = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.24, 0.42, 8, 16),
        new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.4 }),
      );
      ch.rotation.z = Math.PI / 2.2;
      ch.position.set(x, y, z);
      cellGroup.add(ch);
      chloroplasts.push(ch);
    });
    partMeshesRef.current.chloroplast = chloroplasts;

    // Mitochondria (warm orange energy beans)
    const mitos: THREE.Mesh[] = [];
    [[-0.35, 0.45, 1.2], [2.0, 0.45, 1.15]].forEach(([x, y, z]) => {
      const mi = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.2, 0.4, 8, 16),
        new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.35 }),
      );
      mi.rotation.x = Math.PI / 2;
      mi.position.set(x, y, z);
      cellGroup.add(mi);
      mitos.push(mi);
    });
    partMeshesRef.current.mitochondria = mitos;

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      cellGroup.rotation.y += dt * 0.22;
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

  const info = PARTS[selected];
  const cls = (s: string) => (BN.test(s) ? "font-bengali" : "");

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[235px] sm:w-[270px] glass rounded-3xl p-4 bg-[#0b1f26]/90 border border-white/20 text-white space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden>{info.emoji}</span>
          <h2 className={`text-lg font-bold ${cls(info.name[lang])}`}>{info.name[lang]}</h2>
        </div>
        <p className={`text-xs sm:text-sm text-white/85 leading-snug ${cls(info.desc[lang])}`}>
          {info.desc[lang]}
        </p>
        <button
          onClick={() => speak(`${info.name[lang]}. ${info.desc[lang]}`, lang, 0.9)}
          className="w-full rounded-xl py-2 bg-[#f6c959] text-[#0b1230] text-xs font-bold min-h-[36px]"
        >
          🔊 {lang === "bn" ? "শোনো" : "Listen"}
        </button>
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex justify-center pointer-events-none">
        <div className="pointer-events-auto max-w-full overflow-x-auto flex items-center gap-1.5 pb-0.5">
          {(Object.keys(PARTS) as PartId[]).map((id) => (
            <button
              key={id}
              onClick={() => setSelected(id)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold border transition flex items-center gap-1.5 ${cls(PARTS[id].name[lang])} ${
                selected === id
                  ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]"
                  : "glass border-white/20 text-white hover:border-[#f6c959]/70"
              }`}
            >
              <span>{PARTS[id].emoji}</span>
              <span>{PARTS[id].name[lang]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
