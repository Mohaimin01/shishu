"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { speak } from "@/lib/audio";
import { EXPLORE_UI, SHAPES, type ExploreLang, type ShapeId } from "@/lib/exploreData";

const BN = /[\u0980-\u09FF]/;

function buildGeometry(id: ShapeId): THREE.BufferGeometry {
  switch (id) {
    case "cube":
      return new THREE.BoxGeometry(2.3, 2.3, 2.3);
    case "sphere":
      return new THREE.SphereGeometry(1.55, 32, 24);
    case "cylinder":
      return new THREE.CylinderGeometry(1.15, 1.15, 2.5, 32);
    case "cone":
      return new THREE.ConeGeometry(1.35, 2.7, 32);
    case "pyramid":
      return new THREE.ConeGeometry(1.65, 2.6, 4);
    case "prism":
      return new THREE.CylinderGeometry(1.4, 1.4, 2.6, 3);
    case "torus":
      return new THREE.TorusGeometry(1.25, 0.5, 20, 48);
  }
}

export default function ShapesScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [shapeId, setShapeId] = useState<ShapeId>("cube");
  const [showEdges, setShowEdges] = useState(false);
  const [spinning, setSpinning] = useState(true);
  const stateRef = useRef({ shapeId: "cube" as ShapeId, showEdges: false, spinning: true });
  const sceneRef = useRef<{
    mesh?: THREE.Mesh;
    wire?: THREE.LineSegments;
    group?: THREE.Group;
  }>({});

  const active = SHAPES.find((s) => s.id === shapeId) ?? SHAPES[0];

  useEffect(() => {
    stateRef.current = { shapeId, showEdges, spinning };
    const { group } = sceneRef.current;
    if (!group) return;

    // Swap geometry smoothly
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose();
    }

    const geo = buildGeometry(shapeId);
    const mat = new THREE.MeshStandardMaterial({
      color: active.color,
      roughness: 0.72,
      metalness: 0.04,
      transparent: showEdges,
      opacity: showEdges ? 0.25 : 1,
    });
    const mesh = new THREE.Mesh(geo, mat);
    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: "#e9e2d4" }),
    );
    wire.visible = true;
    group.add(mesh, wire);
    sceneRef.current.mesh = mesh;
    sceneRef.current.wire = wire;
  }, [shapeId, showEdges, spinning, active.color]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#142127");

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(3.2, 2.6, 5.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 3;
    controls.maxDistance = 12;

    scene.add(new THREE.AmbientLight("#e2e8f0", 0.65));
    const dir1 = new THREE.DirectionalLight("#ffffff", 1.8);
    dir1.position.set(6, 8, 6);
    scene.add(dir1);
    const dir2 = new THREE.DirectionalLight("#7dd3fc", 0.8);
    dir2.position.set(-6, -3, -4);
    scene.add(dir2);

    const grid = new THREE.GridHelper(14, 14, "#334155", "#1e293b");
    grid.position.y = -2.2;
    scene.add(grid);

    const group = new THREE.Group();
    scene.add(group);
    sceneRef.current.group = group;

    // Initial shape
    const geo = buildGeometry("cube");
    const mat = new THREE.MeshStandardMaterial({ color: SHAPES[0].color, roughness: 0.72, metalness: 0.04 });
    const mesh = new THREE.Mesh(geo, mat);
    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: "#e9e2d4" }),
    );
    group.add(mesh, wire);
    sceneRef.current.mesh = mesh;
    sceneRef.current.wire = wire;

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      stateRef.current.spinning = false;
      setSpinning(false);
    }

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (stateRef.current.spinning) {
        group.rotation.y += dt * 0.55;
        group.rotation.x += dt * 0.18;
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
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const cls = (s: string) => (BN.test(s) ? "font-bengali" : "");

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Clean info card top-right */}
      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[235px] sm:w-[270px] glass rounded-3xl p-4 bg-[#142228]/90 border border-white/15 text-[#F3EFE6] space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="text-3xl" aria-hidden>{active.emoji}</span>
          <h2 className={`text-lg font-bold ${cls(active.name[lang])}`}>{active.name[lang]}</h2>
        </div>

        <p className={`text-xs sm:text-sm text-white/85 leading-snug ${cls(active.desc[lang])}`}>
          {active.desc[lang]}
        </p>

        <div className="grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-xl bg-white/10 py-1.5">
            <span className="block text-[10px] text-white/60">{EXPLORE_UI.faces[lang]}</span>
            <b className="text-base text-[#D4A373]">{active.faces}</b>
          </div>
          <div className="rounded-xl bg-white/10 py-1.5">
            <span className="block text-[10px] text-white/60">{EXPLORE_UI.edges[lang]}</span>
            <b className="text-base text-[#9EC2CF]">{active.edges}</b>
          </div>
          <div className="rounded-xl bg-white/10 py-1.5">
            <span className="block text-[10px] text-white/60">{EXPLORE_UI.vertices[lang]}</span>
            <b className="text-base text-[#9BC4B5]">{active.vertices}</b>
          </div>
        </div>

        <p className={`text-[11px] text-white/75 ${cls(active.examples[lang])}`}>
          <b className="text-white/95">{EXPLORE_UI.realWorld[lang]}:</b> {active.examples[lang]}
        </p>

        <button
          onClick={() => speak(`${active.name[lang]}. ${active.desc[lang]}`, lang, 0.9)}
          className="w-full rounded-xl py-2 bg-[#7FA99B] text-[#101B20] text-xs font-semibold min-h-[36px]"
        >
          🔊 {EXPLORE_UI.listen[lang]}
        </button>
      </aside>

      {/* Bottom controls + shape selector */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2 glass rounded-full p-1 text-xs font-semibold">
          <button
            onClick={() => setShowEdges((v) => !v)}
            aria-pressed={showEdges}
            className={`px-3.5 py-1.5 rounded-full transition ${
              showEdges ? "bg-[#7FA99B] text-[#101B20]" : "bg-white/10 text-[#F3EFE6]"
            }`}
          >
            {showEdges ? `🧊 ${EXPLORE_UI.solid[lang]}` : `⬡ ${EXPLORE_UI.wireframe[lang]}`}
          </button>
          <button
            onClick={() => setSpinning((v) => !v)}
            aria-pressed={spinning}
            className={`px-3.5 py-1.5 rounded-full transition ${
              spinning ? "bg-[#7FA99B]/30 text-[#C9E0D7]" : "bg-white/10 text-white/75"
            }`}
          >
            {spinning ? `⏸ ${EXPLORE_UI.pause[lang]}` : `▶️ ${EXPLORE_UI.spin[lang]}`}
          </button>
        </div>

        <div className="pointer-events-auto max-w-full overflow-x-auto flex items-center gap-1.5 pb-0.5">
          {SHAPES.map((s) => (
            <button
              key={s.id}
              onClick={() => setShapeId(s.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border transition flex items-center gap-1 ${cls(
                s.name[lang],
              )} ${
                shapeId === s.id
                  ? "bg-[#7FA99B] text-[#101B20] border-[#7FA99B]"
                  : "glass border-white/15 text-[#F3EFE6] hover:border-[#7FA99B]/70"
              }`}
            >
              <span aria-hidden>{s.emoji}</span>
              <span>{s.name[lang]}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
