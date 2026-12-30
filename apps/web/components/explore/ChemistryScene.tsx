"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { speak } from "@/lib/audio";
import { EXPLORE_UI, L, scriptClass, type ExploreLang, type Localized } from "@/lib/exploreData";
import { applyStudioEnvironment } from "./studioEnv";

type MoleculeId = "h2o" | "co2" | "o2" | "ch4" | "atom";

type MoleculeSpec = {
  id: MoleculeId;
  formula: string;
  emoji: string;
  name: Localized;
  desc: Localized;
  atoms: { el: string; color: string; r: number; pos: [number, number, number] }[];
  bonds?: [number, number][];
};

const MOLECULES: MoleculeSpec[] = [
  {
    id: "h2o",
    formula: "H₂O",
    emoji: "💧",
    name: { en: "Water", bn: "পানি" },
    desc: {
      en: "One big Oxygen atom holds two small Hydrogen atoms — together they make every drop of water!",
      bn: "একটি বড় অক্সিজেন পরমাণুর সাথে দুটি ছোট হাইড্রোজেন পরমাণু যুক্ত হয়ে এক ফোঁটা পানি তৈরি করে!",
    },
    atoms: [
      { el: "O", color: "#ef5b5b", r: 0.95, pos: [0, 0.25, 0] },
      { el: "H", color: "#e2e8f0", r: 0.56, pos: [-1.45, -0.78, 0] },
      { el: "H", color: "#e2e8f0", r: 0.56, pos: [1.45, -0.78, 0] },
    ],
    bonds: [[0, 1], [0, 2]],
  },
  {
    id: "co2",
    formula: "CO₂",
    emoji: "🌬️",
    name: { en: "Carbon Dioxide", bn: "কার্বন ডাই-অক্সাইড" },
    desc: {
      en: "One Carbon atom in the middle with two Oxygen atoms on opposite sides. Plants breathe it in!",
      bn: "মাঝে একটি কার্বন আর দুই পাশে দুটি অক্সিজেন পরমাণু। গাছেরা এটি গ্রহণ করে খাবার বানায়!",
    },
    atoms: [
      { el: "C", color: "#64748b", r: 0.86, pos: [0, 0, 0] },
      { el: "O", color: "#ef5b5b", r: 0.78, pos: [-1.95, 0, 0] },
      { el: "O", color: "#ef5b5b", r: 0.78, pos: [1.95, 0, 0] },
    ],
    bonds: [[0, 1], [0, 2]],
  },
  {
    id: "o2",
    formula: "O₂",
    emoji: "🫁",
    name: { en: "Oxygen", bn: "অক্সিজেন" },
    desc: {
      en: "Two Oxygen atoms linked tightly together. Every breath we take brings Oxygen to our body!",
      bn: "দুটি অক্সিজেন পরমাণু একসাথে যুক্ত থাকে। আমরা প্রতি শ্বাসে এই অক্সিজেন গ্রহণ করি!",
    },
    atoms: [
      { el: "O", color: "#ef5b5b", r: 0.9, pos: [-1.05, 0, 0] },
      { el: "O", color: "#ef5b5b", r: 0.9, pos: [1.05, 0, 0] },
    ],
    bonds: [[0, 1]],
  },
  {
    id: "ch4",
    formula: "CH₄",
    emoji: "🔥",
    name: { en: "Methane", bn: "মিথেন" },
    desc: {
      en: "One Carbon atom surrounded by four Hydrogen atoms in a 3D pyramid shape.",
      bn: "একটি কার্বন পরমাণুকে ঘিরে চারটি হাইড্রোজেন পরমাণু সুন্দর ৩ডি আকৃতিতে থাকে।",
    },
    atoms: [
      { el: "C", color: "#64748b", r: 0.88, pos: [0, 0, 0] },
      { el: "H", color: "#e2e8f0", r: 0.52, pos: [1.2, 1.2, 1.2] },
      { el: "H", color: "#e2e8f0", r: 0.52, pos: [-1.2, -1.2, 1.2] },
      { el: "H", color: "#e2e8f0", r: 0.52, pos: [-1.2, 1.2, -1.2] },
      { el: "H", color: "#e2e8f0", r: 0.52, pos: [1.2, -1.2, -1.2] },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  {
    id: "atom",
    formula: "C",
    emoji: "⚛️",
    name: { en: "Carbon Atom", bn: "কার্বন পরমাণু" },
    desc: {
      en: "Inside an atom: protons & neutrons sit in the center nucleus while tiny electrons zoom around!",
      bn: "একটি পরমাণুর কেন্দ্রে থাকে প্রোটন ও নিউট্রন, আর চারপাশে ছোট ছোট ইলেকট্রন দ্রুত ঘোরে!",
    },
    atoms: [],
  },
];

export default function ChemistryScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [molId, setMolId] = useState<MoleculeId>("h2o");
  const groupRef = useRef<THREE.Group | null>(null);
  const electronPivotsRef = useRef<THREE.Group[]>([]);

  const active = MOLECULES.find((m) => m.id === molId) ?? MOLECULES[0];

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    while (group.children.length > 0) group.remove(group.children[0]);
    electronPivotsRef.current = [];

    if (active.id === "atom") {
      // Glowing Bohr model of Carbon (6 protons/neutrons nucleus + 6 orbiting electrons)
      const nuc = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(
          new THREE.SphereGeometry(0.34, 20, 16),
          new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? "#ef5b5b" : "#94a3b8", roughness: 0.35 }),
        );
        p.position.set(Math.cos(a) * 0.3, Math.sin(a * 2) * 0.25, Math.sin(a) * 0.3);
        nuc.add(p);
      }
      group.add(nuc);

      const shells = [
        { r: 1.8, count: 2, tilt: 0.2 },
        { r: 2.9, count: 4, tilt: -0.5 },
      ];
      shells.forEach((sh) => {
        const ringPts: THREE.Vector3[] = [];
        for (let i = 0; i <= 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          ringPts.push(new THREE.Vector3(Math.cos(a) * sh.r, 0, Math.sin(a) * sh.r));
        }
        const pivot = new THREE.Group();
        pivot.rotation.x = sh.tilt;
        pivot.rotation.z = sh.tilt * 0.7;
        pivot.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(ringPts),
            new THREE.LineBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.55 }),
          ),
        );
        for (let k = 0; k < sh.count; k++) {
          const a = (k / sh.count) * Math.PI * 2;
          const e = new THREE.Mesh(
            new THREE.SphereGeometry(0.18, 16, 16),
            new THREE.MeshBasicMaterial({ color: "#f6c959" }),
          );
          e.position.set(Math.cos(a) * sh.r, 0, Math.sin(a) * sh.r);
          pivot.add(e);
        }
        group.add(pivot);
        electronPivotsRef.current.push(pivot);
      });
      return;
    }

    // Photorealistic clearcoat atomic spheres + scientifically accurate single/double covalent bonds
    active.atoms.forEach((at) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(at.r, 44, 32),
        new THREE.MeshPhysicalMaterial({
          color: at.color,
          roughness: 0.14,
          metalness: 0.25,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
        }),
      );
      m.position.set(...at.pos);
      group.add(m);
    });

    const isDoubleBond = active.id === "co2" || active.id === "o2";
    const bondMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.85, roughness: 0.22 });
    (active.bonds ?? []).forEach(([i, j]) => {
      const a = new THREE.Vector3(...active.atoms[i].pos);
      const b = new THREE.Vector3(...active.atoms[j].pos);
      const dir = b.clone().sub(a);
      const len = dir.length();
      const unit = dir.clone().normalize();
      const offsets = isDoubleBond ? [-0.15, 0.15] : [0];
      offsets.forEach((off) => {
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(isDoubleBond ? 0.095 : 0.15, isDoubleBond ? 0.095 : 0.15, len, 18), bondMat);
        cyl.position.copy(a).add(b).multiplyScalar(0.5);
        cyl.position.y += off;
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), unit);
        group.add(cyl);
      });
    });
  }, [active]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080c22");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 7.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 3.5;
    controls.maxDistance = 14;

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.75));
    const l1 = new THREE.DirectionalLight("#ffffff", 1.8);
    l1.position.set(6, 7, 6);
    scene.add(l1);
    const l2 = new THREE.DirectionalLight("#818cf8", 0.8);
    l2.position.set(-6, -4, -3);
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
      group.rotation.y += dt * 0.45;
      electronPivotsRef.current.forEach((p, idx) => {
        p.rotation.y += dt * (idx === 0 ? 2.1 : 1.3);
      });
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

  const cls = scriptClass;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[235px] sm:w-[270px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="text-3xl" aria-hidden>{active.emoji}</span>
          <div>
            <h2 className={`text-lg font-bold ${cls(L(active.name, lang))}`}>{L(active.name, lang)}</h2>
            <p className="text-xs font-semibold text-[#f6c959]">{active.formula}</p>
          </div>
        </div>
        <p className={`text-xs sm:text-sm text-white/85 leading-snug ${cls(L(active.desc, lang))}`}>
          {L(active.desc, lang)}
        </p>
        <button
          onClick={() => speak(`${L(active.name, lang)}. ${L(active.desc, lang)}`, lang, 0.9)}
          className="w-full rounded-xl py-2 bg-[#f6c959] text-[#0b1230] text-xs font-bold min-h-[36px]"
        >
          🔊 {L(EXPLORE_UI.listen, lang)}
        </button>
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex justify-center pointer-events-none">
        <div className="pointer-events-auto max-w-full overflow-x-auto flex items-center gap-1.5 pb-0.5">
          {MOLECULES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMolId(m.id)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold border transition flex items-center gap-1.5 ${cls(L(m.name, lang))} ${
                molId === m.id
                  ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]"
                  : "glass border-white/20 text-white hover:border-[#f6c959]/70"
              }`}
            >
              <span aria-hidden>{m.emoji}</span>
              <span>{m.formula} · {L(m.name, lang)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
