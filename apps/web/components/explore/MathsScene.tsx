"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang } from "@/lib/exploreData";
import { applyStudioEnvironment } from "./studioEnv";
import { loadNormalizedGLB } from "./glbLoader";
import { assetPath } from "@/lib/paths";

const BN = /[\u0980-\u09FF]/;

export default function MathsScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [denom, setDenom] = useState(4);
  const [numer, setNumer] = useState(3);
  const [viewMode, setViewMode] = useState<"pizza" | "blocks">("pizza");
  const [pizzaGlbReady, setPizzaGlbReady] = useState(false);
  const groupRef = useRef<THREE.Group | null>(null);
  const pizzaTemplateRef = useRef<THREE.Group | null>(null);

  const safeNumer = Math.min(numer, denom);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;
    while (group.children.length > 0) group.remove(group.children[0]);

    if (viewMode === "pizza") {
      const radius = 2.65;
      const sliceAngle = (Math.PI * 2) / denom;
      const tmpl = pizzaTemplateRef.current;

      if (tmpl) {
        // Arrange REAL Nano Banana -> 3D GLB pizza slices radially around the plate!
        const scaleW = Math.min(1.15, (6 / denom) * 0.92);
        for (let i = 0; i < denom; i++) {
          const lit = i < safeNumer;
          const mid = (i + 0.5) * sliceAngle;
          const sliceG = tmpl.clone(true);
          sliceG.scale.setScalar(scaleW);
          sliceG.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              const orig = mesh.material as THREE.MeshStandardMaterial;
              if (orig) {
                const mat = orig.clone();
                mat.transparent = !lit;
                mat.opacity = lit ? 1 : 0.24;
                if (!lit && mat.color) mat.color.multiplyScalar(0.45);
                mesh.material = mat;
              }
            }
          });
          const dist = lit ? 1.55 : 1.32;
          sliceG.position.set(Math.cos(mid) * dist, lit ? 0.35 : 0.08, -Math.sin(mid) * dist);
          sliceG.rotation.y = mid + Math.PI / 2;
          group.add(sliceG);
        }
        return;
      }

      // Procedural 3D Pizza fallback if GLB not yet present

      const crustMat = new THREE.MeshStandardMaterial({ color: "#d99142", roughness: 0.72, metalness: 0.04 });
      const cheeseMat = new THREE.MeshPhysicalMaterial({ color: "#f6c959", roughness: 0.34, clearcoat: 0.35 });
      const dimMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.8, transparent: true, opacity: 0.35 });
      const pepMat = new THREE.MeshStandardMaterial({ color: "#b91c1c", roughness: 0.45 });
      const basilMat = new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.55 });

      for (let i = 0; i < denom; i++) {
        const lit = i < safeNumer;
        const a0 = i * sliceAngle + 0.03;
        const a1 = (i + 1) * sliceAngle - 0.03;
        const mid = (a0 + a1) / 2;

        const sliceG = new THREE.Group();

        // Triangular wedge shape
        const wedge = new THREE.Shape();
        wedge.moveTo(0, 0);
        const segs = 16;
        for (let s = 0; s <= segs; s++) {
          const a = a0 + (a1 - a0) * (s / segs);
          wedge.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        }
        wedge.closePath();

        const base = new THREE.Mesh(
          new THREE.ExtrudeGeometry(wedge, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03 }),
          lit ? cheeseMat : dimMat,
        );
        base.rotation.x = -Math.PI / 2;
        sliceG.add(base);

        if (lit) {
          // Baked outer crust arc
          const crust = new THREE.Mesh(
            new THREE.TorusGeometry(radius, 0.16, 12, 20, a1 - a0),
            crustMat,
          );
          crust.rotation.x = Math.PI / 2;
          crust.rotation.z = -a0;
          crust.position.y = 0.14;
          sliceG.add(crust);

          // Pepperoni & basil toppings
          [0.42, 0.7].forEach((rRatio, idx) => {
            const ang = mid + (idx === 0 ? 0 : (a1 - a0) * 0.16);
            const pep = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 20), pepMat);
            pep.position.set(Math.cos(ang) * radius * rRatio, 0.29, -Math.sin(ang) * radius * rRatio);
            sliceG.add(pep);
          });
          const basil = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), basilMat);
          basil.scale.set(1.4, 0.25, 0.8);
          basil.position.set(Math.cos(mid - 0.08) * radius * 0.56, 0.3, -Math.sin(mid - 0.08) * radius * 0.56);
          sliceG.add(basil);
        }

        // Lift & gently separate active shaded slices
        const pull = lit ? 0.22 : 0.05;
        sliceG.position.set(Math.cos(mid) * pull, lit ? 0.26 : 0, -Math.sin(mid) * pull);
        group.add(sliceG);
      }
      return;
    }

    // Precision Studio Montessori Fraction Blocks
    const totalW = 6.4;
    const gap = 0.16;
    const pieceW = (totalW - gap * (denom - 1)) / denom;

    for (let i = 0; i < denom; i++) {
      const lit = i < safeNumer;
      const geo = new THREE.BoxGeometry(pieceW, 1.4, 1.4);
      const mat = new THREE.MeshPhysicalMaterial({
        color: lit ? "#f6c959" : "#334155",
        roughness: lit ? 0.18 : 0.7,
        metalness: lit ? 0.45 : 0.08,
        clearcoat: lit ? 0.9 : 0.1,
        transparent: !lit,
        opacity: lit ? 1 : 0.42,
      });
      const box = new THREE.Mesh(geo, mat);
      const x = -totalW / 2 + pieceW / 2 + i * (pieceW + gap);
      box.position.set(x, lit ? 0.3 : 0, 0);
      group.add(box);
    }
  }, [denom, safeNumer, viewMode, pizzaGlbReady]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b1e");

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 5.2, 6.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 15;

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.72));
    const dir = new THREE.DirectionalLight("#ffffff", 2.0);
    dir.position.set(6, 10, 6);
    scene.add(dir);

    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.6, 0.16, 48),
      new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.65, roughness: 0.32 }),
    );
    plate.position.y = -0.25;
    scene.add(plate);

    const group = new THREE.Group();
    scene.add(group);
    groupRef.current = group;

    let disposePizza: (() => void) | null = null;
    let cancelled = false;
    loadNormalizedGLB("/models/maths_pizza_slice.glb", { targetSize: 2.35, groundOnY: true, envMapIntensity: 1.25 })
      .then(({ group: glbGroup, dispose }) => {
        if (cancelled) { dispose(); return; }
        disposePizza = dispose;
        pizzaTemplateRef.current = glbGroup;
        setPizzaGlbReady(true);
      })
      .catch(() => { /* keep procedural 3D pizza fallback */ });

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      group.rotation.y += dt * 0.18;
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
      disposePizza?.();
      pizzaTemplateRef.current = null;
      disposeEnv();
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

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[230px] sm:w-[260px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white text-center space-y-2">
        <div className="flex rounded-full bg-white/10 p-0.5 text-[11px] font-bold">
          <button
            onClick={() => setViewMode("pizza")}
            className={`flex-1 rounded-full py-1 transition ${viewMode === "pizza" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            🍕 {lang === "bn" ? "পিৎজা" : "3D Pizza"}
          </button>
          <button
            onClick={() => setViewMode("blocks")}
            className={`flex-1 rounded-full py-1 transition ${viewMode === "blocks" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            🧱 {lang === "bn" ? "ব্লক" : "Blocks"}
          </button>
        </div>

        {viewMode === "pizza" && (
          <div className="rounded-2xl overflow-hidden bg-white p-1 border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetPath("/renders/maths_pizza_slice.jpg")}
              alt="Pizza fraction slice"
              className="w-full h-20 object-contain"
            />
          </div>
        )}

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
              onClick={() => {
                setDenom(d);
                if (numer > d) setNumer(d);
              }}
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
