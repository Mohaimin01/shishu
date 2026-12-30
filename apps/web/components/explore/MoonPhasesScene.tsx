"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EXPLORE_UI, L, moonPhaseInfo, scriptClass, type ExploreLang } from "@/lib/exploreData";
import { createStarfield } from "./textures";
import { createAtmosphereMesh } from "./studioEnv";
import { assetPath } from "@/lib/paths";

/** Live SVG inset preview showing how the Moon looks from Earth at any orbital angle. */
function MoonPhasePreview({ angleRad, lang }: { angleRad: number; lang: ExploreLang }) {
  const info = moonPhaseInfo(angleRad);
  const norm = (((angleRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2);
  const r = 34;
  // Simple, accurate-feeling phase terminator path using cosine ellipse
  const waxing = norm <= 0.5;
  const k = Math.cos(norm * Math.PI * 2);
  const rx = Math.abs(k) * r;
  const sweepInner = waxing ? (k > 0 ? 0 : 1) : k > 0 ? 1 : 0;
  const sweepOuter = waxing ? 1 : 0;
  const d =
    info.illumination <= 2
      ? ""
      : info.illumination >= 98
      ? `M 40 ${40 - r} A ${r} ${r} 0 1 0 40 ${40 + r} A ${r} ${r} 0 1 0 40 ${40 - r}`
      : `M 40 ${40 - r} A ${r} ${r} 0 0 ${sweepOuter} 40 ${40 + r} A ${rx} ${r} 0 0 ${sweepInner} 40 ${40 - r} Z`;

  return (
    <div className="glass rounded-3xl p-3 bg-[#0f163b]/88 border border-white/20 flex items-center gap-3">
      <svg width="68" height="68" viewBox="0 0 80 80" aria-label={L(info.name, lang)}>
        <circle cx="40" cy="40" r={r} fill="#1b2242" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        {d && <path d={d} fill="#fef3c7" />}
      </svg>
      <div className="pr-1">
        <p className="text-[11px] text-white/60">{L(EXPLORE_UI.fromEarth, lang)}</p>
        <p className={`text-sm sm:text-base font-bold text-[#f6c959] ${scriptClass(L(info.name, lang))}`}>
          {info.emoji} {L(info.name, lang)}
        </p>
        <p className="text-xs text-white/80">
          {info.illumination}% {L(EXPLORE_UI.lit, lang)}
        </p>
      </div>
    </div>
  );
}

export default function MoonPhasesScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [angleDeg, setAngleDeg] = useState(90); // First Quarter default
  const angleRef = useRef((90 * Math.PI) / 180);

  useEffect(() => {
    angleRef.current = (angleDeg * Math.PI) / 180;
  }, [angleDeg]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#060918");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 200);
    camera.position.set(0, 10, 13);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 6;
    controls.maxDistance = 30;

    scene.add(createStarfield(900, 120));
    scene.add(new THREE.AmbientLight("#1e293b", 0.35));

    // Sun rays coming from +X (right side)
    const sunLight = new THREE.DirectionalLight("#fff8df", 3.4);
    sunLight.position.set(18, 0, 0);
    scene.add(sunLight);

    const loader = new THREE.TextureLoader();
    const sunTex = loader.load(assetPath("/textures/sunmap.jpg"));
    sunTex.colorSpace = THREE.SRGBColorSpace;
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 36, 36),
      new THREE.MeshBasicMaterial({ map: sunTex }),
    );
    sunOrb.add(createAtmosphereMesh(1.9, "#ffbe3b", 0.85, 2.2));
    sunOrb.position.set(13, 0, 0);
    scene.add(sunOrb);

    // Earth in the center (real 2K NASA texture + atmosphere)
    const earthTex = loader.load(assetPath("/textures/earth_atmos_2048.jpg"));
    earthTex.colorSpace = THREE.SRGBColorSpace;
    const earthNormal = loader.load(assetPath("/textures/earth_normal_2048.jpg"));
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 56, 42),
      new THREE.MeshStandardMaterial({ map: earthTex, normalMap: earthNormal, roughness: 0.72 }),
    );
    earth.add(createAtmosphereMesh(1.76, "#56b4ff", 0.65, 3.0));
    scene.add(earth);

    // Orbit circle
    const pts: THREE.Vector3[] = [];
    const orbitR = 5.4;
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * orbitR, 0, Math.sin(a) * orbitR));
    }
    scene.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: "#94a3b8", transparent: true, opacity: 0.38 }),
      ),
    );

    // Moon (real 1K NASA lunar surface + crater bump relief)
    const moonTex = loader.load(assetPath("/textures/moon_1024.jpg"));
    moonTex.colorSpace = THREE.SRGBColorSpace;
    const moonBump = loader.load(assetPath("/textures/moonbump1k.jpg"));
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 48, 36),
      new THREE.MeshStandardMaterial({ map: moonTex, bumpMap: moonBump, bumpScale: 0.035, roughness: 0.96 }),
    );
    scene.add(moon);

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      earth.rotation.y += dt * 0.25;
      const a = angleRef.current;
      // 0 = New Moon between Earth & Sun (+X)
      moon.position.set(Math.cos(a) * orbitR, 0, -Math.sin(a) * orbitR);
      moon.rotation.y = a;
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
      sunTex.dispose();
      earthTex.dispose();
      earthNormal.dispose();
      moonTex.dispose();
      moonBump.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const angleRad = (angleDeg * Math.PI) / 180;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Live "From Earth" preview card top-right */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
        <MoonPhasePreview angleRad={angleRad} lang={lang} />
      </div>

      {/* Bottom Moon orbital slider */}
      <div className="absolute bottom-4 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto glass rounded-3xl px-4 py-3 w-full max-w-md space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-white/85">
            <span>🌑</span>
            <span className={scriptClass(L(EXPLORE_UI.moveMoon, lang))}>
              {L(EXPLORE_UI.moveMoon, lang)}
            </span>
            <span>🌕</span>
          </div>
          <input
            type="range"
            min="0"
            max="360"
            value={angleDeg}
            onChange={(e) => setAngleDeg(Number(e.target.value))}
            aria-label={L(EXPLORE_UI.moveMoon, lang)}
            className="w-full accent-[#f6c959]"
          />
          <div className="flex justify-between text-[11px] text-white/65">
            <button onClick={() => setAngleDeg(0)} className="hover:text-[#f6c959]">🌑</button>
            <button onClick={() => setAngleDeg(90)} className="hover:text-[#f6c959]">🌓</button>
            <button onClick={() => setAngleDeg(180)} className="hover:text-[#f6c959]">🌕</button>
            <button onClick={() => setAngleDeg(270)} className="hover:text-[#f6c959]">🌗</button>
            <button onClick={() => setAngleDeg(360)} className="hover:text-[#f6c959]">🌑</button>
          </div>
        </div>
      </div>
    </div>
  );
}
