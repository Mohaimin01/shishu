"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { speak } from "@/lib/audio";
import { EXPLORE_UI, L, scriptClass, type ExploreLang, type Localized } from "@/lib/exploreData";
import { applyStudioEnvironment } from "./studioEnv";
import { loadNormalizedGLB } from "./glbLoader";
import { assetPath } from "@/lib/paths";

type PartId = "wall" | "nucleus" | "chloroplast" | "vacuole" | "mitochondria";

const PARTS: Record<PartId, { emoji: string; color: string; name: Localized; desc: Localized; render?: string }> = {
  wall: {
    emoji: "🧱",
    color: "#4ade80",
    name: { en: "Cell Wall", bn: "কোষ প্রাচীর" },
    desc: {
      en: "Strong outer cellulose shell that helps plants stand tall and stay protected.",
      bn: "শক্ত বাইরের সেলুলোজ আবরণ যা গাছকে সোজা দাঁড়িয়ে থাকতে সাহায্য করে।",
    },
  },
  nucleus: {
    emoji: "🟣",
    color: "#a78bfa",
    name: { en: "Nucleus", bn: "নিউক্লিয়াস" },
    desc: {
      en: "The control center of the cell — holds DNA instructions like a tiny brain!",
      bn: "কোষের নিয়ন্ত্রক কেন্দ্র — ঠিক যেন ছোট্ট মস্তিষ্ক!",
    },
    render: "/renders/biology_nucleus.jpg",
  },
  chloroplast: {
    emoji: "🌿",
    color: "#22c55e",
    name: { en: "Chloroplast", bn: "ক্লোরোপ্লাস্ট" },
    desc: {
      en: "Turns sunlight into food inside stacked green grana disks and gives leaves their green color.",
      bn: "সূর্যের আলো দিয়ে খাবার বানায় এবং পাতাকে সবুজ রঙ দেয়।",
    },
    render: "/renders/biology_chloroplast.jpg",
  },
  vacuole: {
    emoji: "💧",
    color: "#38bdf8",
    name: { en: "Vacuole", bn: "কোষ গহ্বর" },
    desc: {
      en: "Big water tank inside a plant cell that stores water and nutrients to keep leaves crisp.",
      bn: "উদ্ভিদ কোষের বড় পানির ট্যাংক, যা পানি ও পুষ্টি জমা রাখে।",
    },
  },
  mitochondria: {
    emoji: "⚡",
    color: "#f97316",
    name: { en: "Mitochondria", bn: "মাইটোকন্ড্রিয়া" },
    desc: {
      en: "The cell's tiny powerhouse with folded cristae membranes that generate energy every day.",
      bn: "কোষের ছোট্ট শক্তিঘর, যা প্রতিদিন শক্তি তৈরি করে।",
    },
    render: "/renders/biology_mitochondria.jpg",
  },
};

function setGroupHighlight(objects: THREE.Object3D[], active: boolean, hex: string) {
  objects.forEach((root) => {
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          const std = m as THREE.MeshStandardMaterial;
          if (std && std.emissive) {
            std.emissive.set(active ? hex : "#000000");
            std.emissiveIntensity = active ? 0.42 : 0;
          }
        });
      }
    });
  });
}

export default function BiologyScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<PartId>("mitochondria");
  const partGroupsRef = useRef<Record<PartId, THREE.Object3D[]>>({
    wall: [],
    nucleus: [],
    chloroplast: [],
    vacuole: [],
    mitochondria: [],
  });

  useEffect(() => {
    (Object.keys(partGroupsRef.current) as PartId[]).forEach((id) => {
      setGroupHighlight(partGroupsRef.current[id], id === selected, PARTS[id].color);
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
    camera.position.set(0, 4.8, 7.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 3.8;
    controls.maxDistance = 15;

    scene.add(new THREE.AmbientLight("#d1fae5", 0.75));
    const dir = new THREE.DirectionalLight("#ffffff", 1.9);
    dir.position.set(6, 10, 7);
    scene.add(dir);
    const rim = new THREE.DirectionalLight("#38bdf8", 0.75);
    rim.position.set(-7, 4, -6);
    scene.add(rim);

    const cellGroup = new THREE.Group();
    scene.add(cellGroup);

    // Organic Hexagonal Plant Cell Wall Cutaway (open-top thick cellulose dish)
    const wallOuter = new THREE.Shape();
    const R = 3.35;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * R;
      const y = Math.sin(a) * R * 0.82;
      if (i === 0) wallOuter.moveTo(x, y);
      else wallOuter.lineTo(x, y);
    }
    wallOuter.closePath();

    const innerHole = new THREE.Path();
    const Ri = 2.95;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * Ri;
      const y = Math.sin(a) * Ri * 0.82;
      if (i === 0) innerHole.moveTo(x, y);
      else innerHole.lineTo(x, y);
    }
    innerHole.closePath();
    wallOuter.holes.push(innerHole);

    const wallMat = new THREE.MeshPhysicalMaterial({
      color: "#15803d",
      roughness: 0.42,
      metalness: 0.05,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
    });
    const wallRim = new THREE.Mesh(
      new THREE.ExtrudeGeometry(wallOuter, { depth: 1.25, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 3 }),
      wallMat,
    );
    wallRim.rotation.x = Math.PI / 2;
    wallRim.position.y = 0.6;

    // Solid bottom floor + translucent gel cytoplasm
    const floorShape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * R;
      const y = Math.sin(a) * R * 0.82;
      if (i === 0) floorShape.moveTo(x, y);
      else floorShape.lineTo(x, y);
    }
    floorShape.closePath();
    const wallFloor = new THREE.Mesh(
      new THREE.ExtrudeGeometry(floorShape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06 }),
      wallMat,
    );
    wallFloor.rotation.x = Math.PI / 2;
    wallFloor.position.y = -0.55;

    const cyto = new THREE.Mesh(
      new THREE.ExtrudeGeometry(floorShape, { depth: 0.72, bevelEnabled: false }),
      new THREE.MeshPhysicalMaterial({
        color: "#86efac",
        roughness: 0.25,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
      }),
    );
    cyto.scale.set(0.92, 0.92, 1);
    cyto.rotation.x = Math.PI / 2;
    cyto.position.y = 0.22;

    const wallGroup = new THREE.Group();
    wallGroup.add(wallRim, wallFloor);
    cellGroup.add(wallGroup, cyto);
    partGroupsRef.current.wall = [wallGroup];

    // Shimmering Refractive Central Vacuole (organic squashed ellipsoid)
    const vacuole = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 40, 32),
      new THREE.MeshPhysicalMaterial({
        color: "#38bdf8",
        roughness: 0.1,
        metalness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.74,
      }),
    );
    vacuole.scale.set(1.12, 0.62, 0.92);
    vacuole.position.set(0.95, 0.22, 0.1);
    cellGroup.add(vacuole);
    partGroupsRef.current.vacuole = [vacuole];

    // REAL Nano Banana -> 3D GLB Nucleus (with sculpted procedural cutaway fallback)
    const nucleusGroup = new THREE.Group();
    nucleusGroup.position.set(-1.25, 0.45, -0.35);
    cellGroup.add(nucleusGroup);
    partGroupsRef.current.nucleus = [nucleusGroup];

    const disposers: (() => void)[] = [];
    let cancelled = false;

    loadNormalizedGLB("/models/biology_nucleus.glb", { targetSize: 1.65, envMapIntensity: 1.25 })
      .then(({ group, dispose }) => {
        if (cancelled) {
          dispose();
          return;
        }
        disposers.push(dispose);
        nucleusGroup.add(group);
        if (selected === "nucleus") setGroupHighlight([nucleusGroup], true, PARTS.nucleus.color);
      })
      .catch(() => {
        const nucShell = new THREE.Mesh(
          new THREE.SphereGeometry(0.84, 36, 28, 0, Math.PI * 1.55),
          new THREE.MeshPhysicalMaterial({ color: "#7c3aed", roughness: 0.3, clearcoat: 0.7, side: THREE.DoubleSide }),
        );
        const nucleolus = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 24, 20),
          new THREE.MeshStandardMaterial({ color: "#e879f9", emissive: "#c026d3", emissiveIntensity: 0.45, roughness: 0.25 }),
        );
        nucleusGroup.add(nucShell, nucleolus);
      });

    // REAL Nano Banana -> 3D GLB Chloroplasts (x3) & Mitochondria (x2)

    const chloroPositions: [number, number, number, number][] = [
      [-1.55, 0.42, 1.15, 0.4],
      [0.15, 0.44, -1.35, -0.5],
      [1.85, 0.42, -1.05, 1.1],
    ];
    loadNormalizedGLB("/models/biology_chloroplast.glb", { targetSize: 1.12, envMapIntensity: 1.2 })
      .then(({ group, dispose }) => {
        if (cancelled) {
          dispose();
          return;
        }
        disposers.push(dispose);
        const list: THREE.Object3D[] = [];
        chloroPositions.forEach(([x, y, z, rotY], idx) => {
          const clone = idx === 0 ? group : group.clone(true);
          clone.position.set(x, y, z);
          clone.rotation.set(0.25, rotY, 0.12);
          cellGroup.add(clone);
          list.push(clone);
        });
        partGroupsRef.current.chloroplast = list;
        if (selected === "chloroplast") setGroupHighlight(list, true, PARTS.chloroplast.color);
      })
      .catch(() => {
        const list: THREE.Object3D[] = [];
        chloroPositions.forEach(([x, y, z]) => {
          const m = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.24, 0.42, 8, 16),
            new THREE.MeshStandardMaterial({ color: "#22c55e", roughness: 0.4 }),
          );
          m.rotation.z = Math.PI / 2.2;
          m.position.set(x, y, z);
          cellGroup.add(m);
          list.push(m);
        });
        partGroupsRef.current.chloroplast = list;
      });

    const mitoPositions: [number, number, number, number][] = [
      [-0.25, 0.45, 1.32, 0.35],
      [1.92, 0.44, 1.1, -0.75],
    ];
    loadNormalizedGLB("/models/biology_mitochondria.glb", { targetSize: 1.15, envMapIntensity: 1.25 })
      .then(({ group, dispose }) => {
        if (cancelled) {
          dispose();
          return;
        }
        disposers.push(dispose);
        const list: THREE.Object3D[] = [];
        mitoPositions.forEach(([x, y, z, rotY], idx) => {
          const clone = idx === 0 ? group : group.clone(true);
          clone.position.set(x, y, z);
          clone.rotation.set(0.2, rotY, 0.08);
          cellGroup.add(clone);
          list.push(clone);
        });
        partGroupsRef.current.mitochondria = list;
        setGroupHighlight(list, true, PARTS.mitochondria.color);
      })
      .catch(() => {
        const list: THREE.Object3D[] = [];
        mitoPositions.forEach(([x, y, z]) => {
          const m = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.2, 0.4, 8, 16),
            new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.35 }),
          );
          m.rotation.x = Math.PI / 2;
          m.position.set(x, y, z);
          cellGroup.add(m);
          list.push(m);
        });
        partGroupsRef.current.mitochondria = list;
      });

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      cellGroup.rotation.y += dt * 0.18;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const info = PARTS[selected];
  const cls = scriptClass;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[240px] sm:w-[275px] glass rounded-3xl p-4 bg-[#0b1f26]/92 border border-white/20 text-white space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden>{info.emoji}</span>
          <h2 className={`text-lg font-bold ${cls(L(info.name, lang))}`}>{L(info.name, lang)}</h2>
        </div>
        {info.render && (
          <div className="rounded-2xl overflow-hidden bg-white p-1 border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetPath(info.render)}
              alt={info.name.en}
              className="w-full h-32 object-contain"
            />
          </div>
        )}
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
