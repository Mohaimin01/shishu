"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { speak } from "@/lib/audio";
import { EXPLORE_UI, L, scriptClass, type ExploreLang, type Localized } from "@/lib/exploreData";
import { applyStudioEnvironment } from "./studioEnv";
import { loadNormalizedGLB } from "./glbLoader";

type PartId = "wall" | "nucleus" | "chloroplast" | "vacuole" | "mitochondria" | "golgi";

const PARTS: Record<PartId, { emoji: string; color: string; nodeMatches: string[]; name: Localized; desc: Localized }> = {
  wall: {
    emoji: "🧱",
    color: "#4ade80",
    nodeMatches: ["cell-wall", "cell-membrane", "plasmodesmata"],
    name: { en: "Cell Wall", bn: "কোষ প্রাচীর" },
    desc: {
      en: "Strong outer cellulose shell that helps plants stand tall and stay protected.",
      bn: "শক্ত বাইরের সেলুলোজ আবরণ যা গাছকে সোজা দাঁড়িয়ে থাকতে সাহায্য করে।",
    },
  },
  nucleus: {
    emoji: "🟣",
    color: "#a78bfa",
    nodeMatches: ["nucleus", "nucleolus"],
    name: { en: "Nucleus", bn: "নিউক্লিয়াস" },
    desc: {
      en: "The control center of the cell — holds DNA instructions like a tiny brain!",
      bn: "কোষের নিয়ন্ত্রক কেন্দ্র — ঠিক যেন ছোট্ট মস্তিষ্ক!",
    },
  },
  chloroplast: {
    emoji: "🌿",
    color: "#22c55e",
    nodeMatches: ["chloroplasts", "grana"],
    name: { en: "Chloroplast", bn: "ক্লোরোপ্লাস্ট" },
    desc: {
      en: "Turns sunlight into food inside stacked green grana disks and gives leaves their green color.",
      bn: "সূর্যের আলো দিয়ে খাবার বানায় এবং পাতাকে সবুজ রঙ দেয়।",
    },
  },
  vacuole: {
    emoji: "💧",
    color: "#38bdf8",
    nodeMatches: ["vacuole"],
    name: { en: "Vacuole", bn: "কোষ গহ্বর" },
    desc: {
      en: "Big water tank inside a plant cell that stores water and nutrients to keep leaves crisp.",
      bn: "উদ্ভিদ কোষের বড় পানির ট্যাংক, যা পানি ও পুষ্টি জমা রাখে।",
    },
  },
  mitochondria: {
    emoji: "⚡",
    color: "#f97316",
    nodeMatches: ["mitochondria"],
    name: { en: "Mitochondria", bn: "মাইটোকন্ড্রিয়া" },
    desc: {
      en: "The cell's tiny powerhouse with folded cristae membranes that generate energy every day.",
      bn: "কোষের ছোট্ট শক্তিঘর, যা প্রতিদিন শক্তি তৈরি করে।",
    },
  },
  golgi: {
    emoji: "📦",
    color: "#facc15",
    nodeMatches: ["golgi"],
    name: { en: "Golgi Body", bn: "গলগি বডি" },
    desc: {
      en: "The cell's post office — packs proteins and ships them where the plant needs them!",
      bn: "কোষের ডাকঘর — প্রোটিন প্যাকেট করে সঠিক জায়গায় পৌঁছে দেয়!",
    },
  },
};

export default function BiologyScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<PartId>("nucleus");
  const [loading, setLoading] = useState(true);
  const partMeshesRef = useRef<Record<PartId, THREE.Mesh[]>>({
    wall: [],
    nucleus: [],
    chloroplast: [],
    vacuole: [],
    mitochondria: [],
    golgi: [],
  });

  useEffect(() => {
    (Object.keys(partMeshesRef.current) as PartId[]).forEach((id) => {
      const active = id === selected;
      partMeshesRef.current[id].forEach((mesh) => {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          const std = m as THREE.MeshStandardMaterial;
          if (std && std.emissive) {
            std.emissive.set(active ? PARTS[id].color : "#000000");
            std.emissiveIntensity = active ? 0.6 : 0;
          }
        });
      });
    });
  }, [selected]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#061318");

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 4.4, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 3.2;
    controls.maxDistance = 14;

    scene.add(new THREE.AmbientLight("#d1fae5", 0.8));
    const dir = new THREE.DirectionalLight("#ffffff", 2.0);
    dir.position.set(6, 10, 7);
    scene.add(dir);
    const rim = new THREE.DirectionalLight("#38bdf8", 0.85);
    rim.position.set(-7, 4, -6);
    scene.add(rim);

    const cellGroup = new THREE.Group();
    scene.add(cellGroup);

    // Load real artist-modeled scientific PlantCell.glb (MIT — BioEZ-assets) with 10 named organelles
    let disposeCell: (() => void) | null = null;
    let cancelled = false;
    setLoading(true);

    loadNormalizedGLB("/models/opensource/PlantCell.glb", {
      renderer,
      targetSize: 5.8,
      envMapIntensity: 1.3,
    })
      .then(({ group, dispose }) => {
        if (cancelled) {
          dispose();
          return;
        }
        disposeCell = dispose;

        const map: Record<PartId, THREE.Mesh[]> = {
          wall: [],
          nucleus: [],
          chloroplast: [],
          vacuole: [],
          mitochondria: [],
          golgi: [],
        };

        // Match each named node inside PlantCell.glb to its educational PartId
        group.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            // Clone materials so highlighting one organelle never affects another
            if (Array.isArray(mesh.material)) {
              mesh.material = mesh.material.map((m) => m.clone());
            } else if (mesh.material) {
              mesh.material = mesh.material.clone();
            }
            const nameChain: string[] = [];
            let cur: THREE.Object3D | null = mesh;
            while (cur) {
              if (cur.name) nameChain.push(cur.name.toLowerCase());
              cur = cur.parent;
            }
            const joined = nameChain.join(" ");
            (Object.keys(PARTS) as PartId[]).forEach((pid) => {
              if (PARTS[pid].nodeMatches.some((kw) => joined.includes(kw))) {
                map[pid].push(mesh);
              }
            });
          }
        });

        partMeshesRef.current = map;
        // Trigger initial highlight
        map.nucleus.forEach((mesh) => {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            const std = m as THREE.MeshStandardMaterial;
            if (std && std.emissive) {
              std.emissive.set(PARTS.nucleus.color);
              std.emissiveIntensity = 0.6;
            }
          });
        });

        cellGroup.add(group);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      cellGroup.rotation.y += dt * 0.2;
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
      disposeCell?.();
      disposeEnv();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const info = PARTS[selected];
  const cls = scriptClass;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {loading && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-10">
          <span className="glass rounded-full px-4 py-2 text-xs font-semibold text-[#f6c959]">
            {lang === "bn" ? "৩ডি উদ্ভিদ কোষ লোড হচ্ছে..." : "Loading 3D Plant Cell..."}
          </span>
        </div>
      )}

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[235px] sm:w-[270px] glass rounded-3xl p-4 bg-[#0b1f26]/92 border border-white/20 text-white space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden>{info.emoji}</span>
          <h2 className={`text-lg font-bold ${cls(L(info.name, lang))}`}>{L(info.name, lang)}</h2>
        </div>
        <p className={`text-xs sm:text-sm text-white/85 leading-snug ${cls(L(info.desc, lang))}`}>
          {L(info.desc, lang)}
        </p>
        <button
          onClick={() => speak(`${L(info.name, lang)}. ${L(info.desc, lang)}`, lang, 0.9)}
          className="w-full rounded-xl py-2 bg-[#f6c959] text-[#0b1230] text-xs font-bold min-h-[36px]"
        >
          🔊 {L(EXPLORE_UI.listen, lang)}
        </button>
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex justify-center pointer-events-none">
        <div className="pointer-events-auto max-w-full overflow-x-auto flex items-center gap-1.5 pb-0.5">
          {(Object.keys(PARTS) as PartId[]).map((id) => (
            <button
              key={id}
              onClick={() => setSelected(id)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold border transition flex items-center gap-1.5 ${cls(L(PARTS[id].name, lang))} ${
                selected === id
                  ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]"
                  : "glass border-white/20 text-white hover:border-[#f6c959]/70"
              }`}
            >
              <span>{PARTS[id].emoji}</span>
              <span>{L(PARTS[id].name, lang)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
