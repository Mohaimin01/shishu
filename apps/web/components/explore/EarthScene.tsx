"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EXPLORE_UI, L, scriptClass, type ExploreLang } from "@/lib/exploreData";
import { createCityLightsTexture, createStarfield } from "./textures";
import { createAtmosphereMesh } from "./studioEnv";
import { assetPath } from "@/lib/paths";

export default function EarthScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [showEquator, setShowEquator] = useState(true);
  const [showPoles, setShowPoles] = useState(false);
  const [showClimate, setShowClimate] = useState(false);
  const [spinning, setSpinning] = useState(true);

  const flagsRef = useRef({ showEquator: true, showPoles: false, showClimate: false, spinning: true });
  useEffect(() => {
    flagsRef.current = { showEquator, showPoles, showClimate, spinning };
  }, [showEquator, showPoles, showClimate, spinning]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#060918");

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    camera.position.set(0, 1.4, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 16;

    scene.add(createStarfield(900, 120));

    // Strong directional Sunlight creating clear day/night terminator
    const sunDir = new THREE.DirectionalLight("#fff7e0", 3.2);
    sunDir.position.set(12, 2, 4);
    scene.add(sunDir);
    scene.add(new THREE.AmbientLight("#1e293b", 0.35));

    const loader = new THREE.TextureLoader();

    // Realistic textured Sun marker with corona glow
    const sunTex = loader.load(assetPath("/textures/sunmap.jpg"));
    sunTex.colorSpace = THREE.SRGBColorSpace;
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 32, 32),
      new THREE.MeshBasicMaterial({ map: sunTex }),
    );
    sunOrb.add(createAtmosphereMesh(1.12, "#ffbe3b", 0.85, 2.2));
    sunOrb.position.set(11.5, 1.8, 3.6);
    scene.add(sunOrb);

    const earthGroup = new THREE.Group();
    earthGroup.rotation.z = 0.41; // 23.5 deg axial tilt
    scene.add(earthGroup);

    const earthColor = loader.load(assetPath("/textures/earth_atmos_2048.jpg"));
    earthColor.colorSpace = THREE.SRGBColorSpace;
    const earthNormal = loader.load(assetPath("/textures/earth_normal_2048.jpg"));
    const earthSpec = loader.load(assetPath("/textures/earth_specular_2048.jpg"));
    const cloudTex = loader.load(assetPath("/textures/earth_clouds_1024.png"));
    const lightsTex = createCityLightsTexture();

    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(2.3, 64, 48),
      new THREE.MeshPhongMaterial({
        map: earthColor,
        normalMap: earthNormal,
        normalScale: new THREE.Vector2(0.85, 0.85),
        specularMap: earthSpec,
        specular: new THREE.Color("#4a8fd4"),
        shininess: 22,
        emissiveMap: lightsTex,
        emissive: new THREE.Color("#ffd066"),
        emissiveIntensity: 0.35,
      }),
    );
    earthGroup.add(earthMesh);

    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 36, 28),
      new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, opacity: 0.65, depthWrite: false }),
    );
    earthGroup.add(clouds);

    // Equator belt
    const equator = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.04, 12, 72),
      new THREE.MeshBasicMaterial({ color: "#f6c959" }),
    );
    equator.rotation.x = Math.PI / 2;
    earthGroup.add(equator);

    // Poles axis + caps
    const polesGroup = new THREE.Group();
    const axis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 6.1, 10),
      new THREE.MeshBasicMaterial({ color: "#7dd3fc" }),
    );
    const northCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 16),
      new THREE.MeshBasicMaterial({ color: "#38bdf8" }),
    );
    northCap.position.y = 3.05;
    const southCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 16),
      new THREE.MeshBasicMaterial({ color: "#38bdf8" }),
    );
    southCap.position.y = -3.05;
    polesGroup.add(axis, northCap, southCap);
    earthGroup.add(polesGroup);

    // Climate zones overlay (muted warm equatorial band + soft frost polar caps)
    const climateGroup = new THREE.Group();
    const hotBand = new THREE.Mesh(
      new THREE.CylinderGeometry(2.41, 2.41, 1.45, 48, 1, true),
      new THREE.MeshBasicMaterial({ color: "#ef6b5c", transparent: true, opacity: 0.3, side: THREE.DoubleSide }),
    );
    const coldNorth = new THREE.Mesh(
      new THREE.SphereGeometry(2.42, 32, 16, 0, Math.PI * 2, 0, 0.55),
      new THREE.MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.42 }),
    );
    const coldSouth = new THREE.Mesh(
      new THREE.SphereGeometry(2.42, 32, 16, 0, Math.PI * 2, Math.PI - 0.55, 0.55),
      new THREE.MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.42 }),
    );
    climateGroup.add(hotBand, coldNorth, coldSouth);
    earthGroup.add(climateGroup);

    // Lifelike GLSL Fresnel atmospheric scattering rim
    earthGroup.add(createAtmosphereMesh(2.48, "#56b4ff", 0.78, 3.0));

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      flagsRef.current.spinning = false;
      setSpinning(false);
    }

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const f = flagsRef.current;
      equator.visible = f.showEquator;
      polesGroup.visible = f.showPoles;
      climateGroup.visible = f.showClimate;
      if (f.spinning) {
        earthMesh.rotation.y += dt * 0.32;
        clouds.rotation.y += dt * 0.38;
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
      sunTex.dispose();
      earthColor.dispose();
      earthNormal.dispose();
      earthSpec.dispose();
      lightsTex.dispose();
      cloudTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const hint = showClimate
    ? {
        en: "Hot near the red Equator belt · icy cold at the blue Poles!",
        bn: "লাল নিরক্ষরেখার কাছে গরম · নীল মেরু অঞ্চলে বরফ-ঠান্ডা!",
      }
    : showPoles
    ? {
        en: "Earth spins on a slightly tilted axis between the North & South Poles.",
        bn: "পৃথিবী উত্তর ও দক্ষিণ মেরুর মাঝে একটু কাত হয়ে ঘোরে।",
      }
    : {
        en: "Bright side = Day (facing the Sun) · Dark side = Night (glowing cities).",
        bn: "আলোকিত পাশে দিন (সূর্যের দিকে) · অন্ধকার পাশে রাত (ঝিকমিকে শহর)।",
      };

  const cls = scriptClass;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <div className="absolute bottom-4 left-3 right-3 z-20 flex flex-col items-center gap-2.5 pointer-events-none">
        <p className={`glass rounded-full px-4 py-1.5 text-xs sm:text-sm text-center max-w-lg ${cls(L(hint, lang))}`}>
          {L(hint, lang)}
        </p>
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 glass rounded-full p-1.5 text-xs font-semibold">
          <button
            onClick={() => setShowEquator((v) => !v)}
            aria-pressed={showEquator}
            className={`px-3.5 py-2 rounded-full transition ${
              showEquator ? "bg-[#f6c959] text-[#0b1230]" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            ⭕ {L(EXPLORE_UI.equator, lang)}
          </button>
          <button
            onClick={() => setShowPoles((v) => !v)}
            aria-pressed={showPoles}
            className={`px-3.5 py-2 rounded-full transition ${
              showPoles ? "bg-sky-300 text-[#0b1230]" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            ↕️ {L(EXPLORE_UI.poles, lang)}
          </button>
          <button
            onClick={() => setShowClimate((v) => !v)}
            aria-pressed={showClimate}
            className={`px-3.5 py-2 rounded-full transition ${
              showClimate ? "bg-rose-400 text-[#0b1230]" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            🌡️ {L(EXPLORE_UI.climate, lang)}
          </button>
          <button
            onClick={() => setSpinning((v) => !v)}
            aria-pressed={spinning}
            className={`px-3.5 py-2 rounded-full transition ${
              spinning ? "bg-emerald-300/25 text-emerald-200" : "bg-white/10 text-white/75"
            }`}
          >
            {spinning ? `⏸ ${L(EXPLORE_UI.pause, lang)}` : `▶️ ${L(EXPLORE_UI.spin, lang)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
