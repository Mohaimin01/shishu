"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { speak } from "@/lib/audio";
import { EXPLORE_UI, L, scriptClass, type ExploreLang, type Localized } from "@/lib/exploreData";
import { createStarfield } from "./textures";
import { assetPath } from "@/lib/paths";

type ContinentId = "asia" | "africa" | "europe" | "namerica" | "samerica" | "australia";

const CONTINENTS: Record<ContinentId, { emoji: string; name: Localized; fact: Localized; lat: number; lon: number }> = {
  asia: {
    emoji: "🐅",
    name: { en: "Asia", bn: "এশিয়া", ar: "آسيا", hi: "एशिया", ur: "ایشیا", es: "Asia", fr: "Asie" },
    fact: { en: "The largest continent — home to Bangladesh, Mount Everest, and over half the world's people!", bn: "সবচেয়ে বড় মহাদেশ — বাংলাদেশ, মাউন্ট এভারেস্ট আর বিশ্বের অর্ধেকের বেশি মানুষ এখানে!" },
    lat: 28,
    lon: 90,
  },
  africa: {
    emoji: "🦁",
    name: { en: "Africa", bn: "আফ্রিকা", ar: "أفريقيا", hi: "अफ़्रीका", ur: "افریقہ", es: "África", fr: "Afrique" },
    fact: { en: "Home to the Sahara Desert, the Nile River, lions, giraffes, and elephants.", bn: "সাহারা মরুভূমি, নীল নদ, সিংহ, জিরাফ আর হাতির আবাসস্থল।" },
    lat: 6,
    lon: 20,
  },
  europe: {
    emoji: "🏰",
    name: { en: "Europe", bn: "ইউরোপ", ar: "أوروبا", hi: "यूरोप", ur: "یورپ", es: "Europa", fr: "Europe" },
    fact: { en: "Known for historic castles, snowy Alps, and over 40 countries close together.", bn: "ঐতিহাসিক দুর্গ, বরফ-ঢাকা আল্পস পর্বত আর পাশাপাশি অনেক দেশের জন্য পরিচিত।" },
    lat: 50,
    lon: 12,
  },
  namerica: {
    emoji: "🦅",
    name: { en: "North America", bn: "উত্তর আমেরিকা", ar: "أمريكا الشمالية", hi: "उत्तरी अमेरिका", ur: "شمالی امریکہ", es: "Norteamérica", fr: "Amérique du Nord" },
    fact: { en: "Stretch from icy Arctic Canada down to sunny Mexico and giant redwood forests.", bn: "বরফের কানাডা থেকে রোদেলা মেক্সিকো ও বিশাল রেডউড বন পর্যন্ত বিস্তৃত।" },
    lat: 40,
    lon: -100,
  },
  samerica: {
    emoji: "🦜",
    name: { en: "South America", bn: "দক্ষিণ আমেরিকা", ar: "أمريكا الجنوبية", hi: "दक्षिण अमेरिका", ur: "جنوبی امریکہ", es: "Sudamérica", fr: "Amérique du Sud" },
    fact: { en: "Home to the Amazon rainforest, colorful parrots, and the tall Andes mountains.", bn: "আমাজন রেইনফরেস্ট, রঙিন টিয়া আর সুউচ্চ আন্দিজ পর্বতমালা এখানে।" },
    lat: -18,
    lon: -60,
  },
  australia: {
    emoji: "🦘",
    name: { en: "Australia", bn: "অস্ট্রেলিয়া", ar: "أستراليا", hi: "ऑस्ट्रेलिया", ur: "آسٹریلیا", es: "Australia", fr: "Australie" },
    fact: { en: "The smallest continent — famous for kangaroos, koalas, and the Great Barrier Reef.", bn: "সবচেয়ে ছোট মহাদেশ — ক্যাঙ্গারু, কোয়ালা ও গ্রেট ব্যারিয়ার রিফের জন্য বিখ্যাত।" },
    lat: -25,
    lon: 134,
  },
};

export default function MapsScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [flatMode, setFlatMode] = useState(false);
  const [selected, setSelected] = useState<ContinentId>("asia");
  const modeRef = useRef({ flat: false });

  useEffect(() => {
    modeRef.current.flat = flatMode;
  }, [flatMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#060b1d");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 200);
    camera.position.set(0, 1.2, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 16;

    scene.add(createStarfield(700, 110));
    scene.add(new THREE.AmbientLight("#cbd5e1", 0.85));
    const light = new THREE.DirectionalLight("#ffffff", 1.5);
    light.position.set(6, 7, 8);
    scene.add(light);

    const tex = new THREE.TextureLoader().load(assetPath("/textures/earth_atmos_2048.jpg"));
    tex.colorSpace = THREE.SRGBColorSpace;
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 64, 48),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 }),
    );
    scene.add(globe);

    const flatMap = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 3.6),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, side: THREE.DoubleSide }),
    );
    flatMap.visible = false;
    scene.add(flatMap);

    let rafId = 0;
    let last = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const flat = modeRef.current.flat;
      globe.visible = !flat;
      flatMap.visible = flat;
      if (!flat) globe.rotation.y += dt * 0.22;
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
      tex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const info = CONTINENTS[selected];
  const cls = scriptClass;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[235px] sm:w-[270px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden>{info.emoji}</span>
          <h2 className={`text-lg font-bold ${cls(L(info.name, lang))}`}>{L(info.name, lang)}</h2>
        </div>
        <p className={`text-xs sm:text-sm text-white/85 leading-snug ${cls(L(info.fact, lang))}`}>
          {L(info.fact, lang)}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => speak(`${L(info.name, lang)}. ${L(info.fact, lang)}`, lang, 0.9)}
            className="flex-1 rounded-xl py-2 bg-white/15 hover:bg-white/25 text-xs font-semibold min-h-[36px]"
          >
            🔊 {L(EXPLORE_UI.listen, lang)}
          </button>
          <button
            onClick={() => setFlatMode((f) => !f)}
            className="flex-1 rounded-xl py-2 bg-[#f6c959] text-[#0b1230] text-xs font-bold min-h-[36px]"
          >
            {flatMode ? (lang === "bn" ? "🌐 গ্লোব" : "🌐 Globe") : (lang === "bn" ? "🗺️ মানচিত্র" : "🗺️ Flat map")}
          </button>
        </div>
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex justify-center pointer-events-none">
        <div className="pointer-events-auto max-w-full overflow-x-auto flex items-center gap-1.5 pb-0.5">
          {(Object.keys(CONTINENTS) as ContinentId[]).map((id) => (
            <button
              key={id}
              onClick={() => setSelected(id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border transition flex items-center gap-1 ${cls(L(CONTINENTS[id].name, lang))} ${
                selected === id
                  ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]"
                  : "glass border-white/20 text-white hover:border-[#f6c959]/70"
              }`}
            >
              <span>{CONTINENTS[id].emoji}</span>
              <span>{L(CONTINENTS[id].name, lang)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
