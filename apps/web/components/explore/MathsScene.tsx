"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang } from "@/lib/exploreData";

const BN = /[\u0980-\u09FF]/;

export default function MathsScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [denom, setDenom] = useState(4);
  const [numer, setNumer] = useState(3);
  const groupRef = useRef<THREE.Group | null>(null);

  const safeNumer = Math.min(numer, denom);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    while (group.children.length > 0) group.remove(group.children[0]);

    const totalW = 6.4;
    const gap = 0.14;
    const pieceW = (totalW - gap * (denom - 1)) / denom;

    for (let i = 0; i < denom; i++) {
      const lit = i < safeNumer;
      const geo = new THREE.BoxGeometry(pieceW, 1.4, 1.4);
      const mat = new THREE.MeshStandardMaterial({
        color: lit ? "#f6c959" : "#334155",
        roughness: lit ? 0.3 : 0.7,
        metalness: lit ? 0.15 : 0.05,
        transparent: !lit,
        opacity: lit ? 1 : 0.5,
      });
      const box = new THREE.Mesh(geo, mat);
      const x = -totalW / 2 + pieceW / 2 + i * (pieceW + gap);
      box.position.set(x, lit ? 0.25 : 0, 0);
      group.add(box);
    }
  }, [denom, safeNumer]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080c22");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 14;

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.75));
    const dir = new THREE.DirectionalLight("#ffffff", 1.7);
    dir.position.set(6, 8, 6);
    scene.add(dir);

    const grid = new THREE.GridHelper(14, 14, "#334155", "#1e293b");
    grid.position.y = -1.2;
    scene.add(grid);

    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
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

  const pct = Math.round((safeNumer / denom) * 100);
  const dec = (safeNumer / denom).toFixed(2);
  const cls = (s: string) => (BN.test(s) ? "font-bengali" : "");

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[220px] sm:w-[250px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white text-center space-y-2">
        <p className={`text-xs text-white/65 ${cls(lang === "bn" ? "ভগ্নাংশ" : "Fraction")}`}>
          {lang === "bn" ? "ভগ্নাংশ" : "Fraction"}
        </p>
        <p className="text-4xl font-extrabold text-[#f6c959]">
          {safeNumer} / {denom}
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
          <div className="rounded-xl bg-white/10 py-1.5">
            <span className="block text-white/60">{lang === "bn" ? "দশমিক" : "Decimal"}</span>
            <b>{dec}</b>
          </div>
          <div className="rounded-xl bg-white/10 py-1.5">
            <span className="block text-white/60">{lang === "bn" ? "শতকরা" : "Percent"}</span>
            <b className="text-emerald-300">{pct}%</b>
          </div>
        </div>
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto glass rounded-full px-4 py-2 flex items-center gap-3 text-xs font-semibold">
          <span>{lang === "bn" ? "রঙিন অংশ" : "Shaded"}</span>
          <input
            type="range"
            min="0"
            max={denom}
            value={safeNumer}
            onChange={(e) => setNumer(Number(e.target.value))}
            className="w-28 accent-[#f6c959]"
          />
          <span className="text-[#f6c959]">{safeNumer}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 glass rounded-full px-3 py-1.5 text-xs font-semibold">
          <span className="text-white/70 pr-1">{lang === "bn" ? "মোট ভাগ:" : "Parts:"}</span>
          {[2, 3, 4, 5, 6, 8].map((d) => (
            <button
              key={d}
              onClick={() => { setDenom(d); if (numer > d) setNumer(d); }}
              className={`w-8 h-8 rounded-full transition ${
                denom === d ? "bg-[#f6c959] text-[#0b1230]" : "bg-white/10 hover:bg-white/20 text-white"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
