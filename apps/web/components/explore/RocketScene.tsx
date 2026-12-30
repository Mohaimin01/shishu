"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { speak } from "@/lib/audio";
import { EXPLORE_UI, L, scriptClass, type ExploreLang, type Localized } from "@/lib/exploreData";
import { createStarfield } from "./textures";
import { createBrushedMetalBump } from "./pbrTextures";
import { applyStudioEnvironment } from "./studioEnv";
import { loadNormalizedGLB } from "./glbLoader";

type PartId = "capsule" | "second" | "first" | "fins" | "engines" | "tower";

const PARTS: Record<PartId, { emoji: string; name: Localized; desc: Localized }> = {
  capsule: {
    emoji: "🧑‍🚀",
    name: { en: "Crew Capsule", bn: "ক্যাপসুল", ar: "كبسولة الطاقم", hi: "क्रू कैप्सूल", ur: "کیپسول", es: "Cápsula", fr: "Capsule" },
    desc: {
      en: "Astronauts ride inside here! It has heat shields to return safely back to Earth.",
      bn: "মহাকাশচারীরা এর ভেতরে বসেন! পৃথিবীতে নিরাপদে ফিরতে এতে বিশেষ তাপ-নিরোধক আবরণ থাকে।",
      ar: "يركب رواد الفضاء داخل هذه الكبسولة، ولديها دروع حرارية للعودة بأمان إلى الأرض.",
      hi: "अंतरिक्ष यात्री इसके अंदर बैठते हैं! सुरक्षित लौटने के लिए इसमें हीट शील्ड होती है।",
      ur: "خلا باز اس کے اندر بیٹھتے ہیں! محفوظ واپسی کے لیے اس پر ہیٹ شیلڈ لگی ہوتی ہے۔",
      es: "¡Los astronautas viajan aquí dentro! Tiene escudos térmicos para volver seguros a la Tierra.",
      fr: "Les astronautes voyagent ici ! Elle possède un bouclier thermique pour revenir en sécurité.",
    },
  },
  second: {
    emoji: "🛰️",
    name: { en: "Upper Stage", bn: "দ্বিতীয় ধাপ", ar: "المرحلة العليا", hi: "दूसरा चरण", ur: "دوسرا مرحلہ", es: "Segunda etapa", fr: "Deuxième étage" },
    desc: {
      en: "Takes over high in space to push the capsule all the way into orbit.",
      bn: "মহাকাশের উঁচুতে গিয়ে এই ধাপটি ক্যাপসুলকে কক্ষপথে পৌঁছে দেয়।",
      ar: "تعمل هذه المرحلة في أعالي الفضاء لدفع الكبسولة إلى المدار.",
      hi: "यह चरण अंतरिक्ष की ऊँचाई पर कैप्सूल को कक्षा में पहुँचाता है।",
      ur: "یہ مرحلہ خلا کی بلندی پر کیپسول کو مدار تک پہنچاتا ہے۔",
      es: "Se enciende en lo alto del espacio para llevar la cápsula hasta la órbita.",
      fr: "Prend le relais dans l'espace pour placer la capsule en orbite.",
    },
  },
  first: {
    emoji: "🛢️",
    name: { en: "Main Booster", bn: "প্রথম ধাপ (বুস্টার)", ar: "المعزز الرئيسي", hi: "मुख्य बूस्टर", ur: "مین بوسٹر", es: "Propulsor", fr: "Booster principal" },
    desc: {
      en: "The biggest tank packed with fuel to lift the heavy rocket off the ground!",
      bn: "জ্বালানিতে ভরা সবচেয়ে বড় অংশ, যা ভারী রকেটটিকে মাটি থেকে আকাশে তোলে!",
      ar: "أكبر خزان وقود يرفع الصاروخ الثقيل عن الأرض!",
      hi: "ईंधन से भरा सबसे बड़ा टैंक जो भारी रॉकेट को जमीन से उठाता है!",
      ur: "ایندھن سے بھرا سب سے بڑا حصہ جو بھاری راکٹ کو زمین سے اٹھاتا ہے!",
      es: "¡El tanque más grande lleno de combustible para despegar del suelo!",
      fr: "Le plus grand réservoir de carburant pour soulever la fusée du sol !",
    },
  },
  fins: {
    emoji: "📐",
    name: { en: "Grid Fins", bn: "পাখনা (ফিন)", ar: "الزعانف", hi: "पंख (फ़िन)", ur: "فِنز", es: "Aletas", fr: "Ailerons" },
    desc: {
      en: "Helps keep the rocket flying straight and steers it safely during landing.",
      bn: "রকেটকে সোজা উড়তে এবং নিরাপদে নামতে সাহায্য করে।",
      ar: "تساعد على إبقاء الصاروخ مستقيماً وتوجيهه بأمان أثناء الهبوط.",
      hi: "रॉकेट को सीधा उड़ाने और सुरक्षित उतारने में मदद करते हैं।",
      ur: "راکٹ کو سیدھا اڑانے اور محفوظ اتارنے میں مدد دیتے ہیں۔",
      es: "Ayudan a mantener el cohete recto y guiarlo al aterrizar.",
      fr: "Aident à garder la fusée droite et à la diriger à l'atterrissage.",
    },
  },
  engines: {
    emoji: "🔥",
    name: { en: "Engines", bn: "ইঞ্জিন", ar: "المحركات", hi: "इंजन", ur: "انجن", es: "Motores", fr: "Moteurs" },
    desc: {
      en: "Pushes hot gas downward very fast — Newton's law pushes the rocket upward!",
      bn: "নিচের দিকে প্রচণ্ড বেগে গরম গ্যাস ছাড়ে, ফলে রকেট ওপরের দিকে উঠে যায়!",
      ar: "تدفع الغاز الساخن للأسفل بقوة، فيندفع الصاروخ للأعلى!",
      hi: "गर्म गैस को तेज़ी से नीचे धकेलते हैं, जिससे रॉकेट ऊपर उड़ता है!",
      ur: "گرم گیس کو تیزی سے نیچے دھکیلتے ہیں، جس سے راکٹ اوپر اٹھتا ہے!",
      es: "Empujan gas caliente hacia abajo muy rápido y elevan el cohete.",
      fr: "Poussent les gaz chauds vers le bas pour propulser la fusée vers le haut !",
    },
  },
  tower: {
    emoji: "🗼",
    name: { en: "Launch Tower", bn: "লঞ্চ টাওয়ার", ar: "برج الإطلاق", hi: "लॉन्च टावर", ur: "لانچ ٹاور", es: "Torre de lanzamiento", fr: "Tour de lancement" },
    desc: {
      en: "Holds the rocket steady before liftoff and supplies fuel, power, and crew access.",
      bn: "উৎক্ষেপণের আগে রকেটকে ধরে রাখে এবং জ্বালানি ও বিদ্যুৎ সরবরাহ করে।",
      ar: "يثبّت الصاروخ قبل الإطلاق ويزوده بالوقود والكهرباء.",
      hi: "उड़ान से पहले रॉकेट को थामे रखता है और ईंधन व बिजली देता है।",
      ur: "پرواز سے پہلے راکٹ کو تھامے رکھتا ہے اور ایندھن و بجلی فراہم کرتا ہے۔",
      es: "Sostiene el cohete antes del despegue y suministra combustible y energía.",
      fr: "Maintient la fusée avant le décollage et fournit carburant et énergie.",
    },
  },
};

const COUNTDOWN: Localized = {
  en: "Three, two, one, liftoff!",
  bn: "তিন, দুই, এক, উৎক্ষেপণ!",
  ar: "ثلاثة، اثنان، واحد، انطلاق!",
  hi: "तीन, दो, एक, लॉन्च!",
  ur: "تین، دو، ایک، لانچ!",
  es: "¡Tres, dos, uno, despegue!",
  fr: "Trois, deux, un, décollage !",
};

const BTN_LAUNCH: Localized = {
  en: "🚀 Launch!",
  bn: "🚀 উৎক্ষেপণ!",
  ar: "🚀 إطلاق!",
  hi: "🚀 लॉन्च!",
  ur: "🚀 لانچ!",
  es: "🚀 ¡Lanzar!",
  fr: "🚀 Décollage !",
};

const BTN_RESET: Localized = {
  en: "↺ Reset",
  bn: "↺ রিসেট",
  ar: "↺ إعادة",
  hi: "↺ रीसेट",
  ur: "↺ دوبارہ",
  es: "↺ Reiniciar",
  fr: "↺ Réinitialiser",
};

export default function RocketScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<PartId>("capsule");
  const [launched, setLaunched] = useState(false);
  const [altitude, setAltitude] = useState(0);
  const [noVoiceWarn, setNoVoiceWarn] = useState(false);
  const [craft, setCraft] = useState<"saturnv" | "lunar" | "shuttle">("saturnv");
  const simRef = useRef({ launched: false, y: 0, vy: 0, separated: false, craft: "saturnv" as "saturnv" | "lunar" | "shuttle" });
  const rocketRef = useRef<THREE.Group | null>(null);
  const towerRef = useRef<THREE.Group | null>(null);
  const lunarRef = useRef<THREE.Group | null>(null);
  const shuttleRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    simRef.current.craft = craft;
    if (rocketRef.current) rocketRef.current.visible = craft === "saturnv";
    if (towerRef.current) towerRef.current.visible = craft === "saturnv";
    if (lunarRef.current) lunarRef.current.visible = craft === "lunar";
    if (shuttleRef.current) shuttleRef.current.visible = craft === "shuttle";
  }, [craft]);

  const reset = () => {
    simRef.current = { launched: false, y: 0, vy: 0, separated: false, craft: "saturnv" };
    setLaunched(false);
    setCraft("saturnv");
    setAltitude(0);
    setNoVoiceWarn(false);
  };

  const launch = () => {
    simRef.current.launched = true;
    setLaunched(true);
    const ok = speak(L(COUNTDOWN, lang), lang, 0.92);
    setNoVoiceWarn(!ok);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070d22");

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 300);
    camera.position.set(7.5, 5.2, 13);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);
    const brushed = createBrushedMetalBump();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 3.2, 0);
    controls.minDistance = 4;
    controls.maxDistance = 30;

    scene.add(createStarfield(900, 140));
    scene.add(new THREE.AmbientLight("#cbd5e1", 0.7));
    const sun = new THREE.DirectionalLight("#fff8df", 1.8);
    sun.position.set(10, 14, 10);
    scene.add(sun);

    // Launchpad ground
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 6.2, 0.5, 32),
      new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.85 }),
    );
    pad.position.y = -0.25;
    scene.add(pad);

    // Steel Truss Launch Tower (detailed lattice frame + crew umbilical arm)
    const tower = new THREE.Group();
    const redSteel = new THREE.MeshStandardMaterial({ color: "#dc2626", metalness: 0.65, roughness: 0.4, bumpMap: brushed, bumpScale: 0.015 });
    const graySteel = new THREE.MeshStandardMaterial({ color: "#94a3b8", metalness: 0.8, roughness: 0.35 });
    const cornerOffsets: [number, number][] = [[-2.75, -0.45], [-2.75, 0.45], [-1.95, -0.45], [-1.95, 0.45]];
    cornerOffsets.forEach(([x, z]) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8.6, 10), redSteel);
      col.position.set(x, 4.3, z);
      tower.add(col);
    });
    for (let lvl = 0; lvl < 8; lvl++) {
      const y = 0.6 + lvl * 1.05;
      const plat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 1.02), redSteel);
      plat.position.set(-2.35, y, 0);
      tower.add(plat);
    }
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.22, 0.32), graySteel);
    arm.position.set(-1.1, 6.4, 0);
    tower.add(arm);
    scene.add(tower);
    towerRef.current = tower;

    // Rocket Assembly — Official NASA Saturn V 3D GLB Model (905 KB, Public Domain)
    const rocket = new THREE.Group();
    scene.add(rocket);
    rocketRef.current = rocket;

    // Official NASA Apollo Lunar Module & Space Shuttle 3D GLB Models (NASA Public Domain)
    const lunarGroup = new THREE.Group();
    lunarGroup.visible = false;
    lunarGroup.position.y = 3.2;
    scene.add(lunarGroup);
    lunarRef.current = lunarGroup;

    const shuttleGroup = new THREE.Group();
    shuttleGroup.visible = false;
    shuttleGroup.position.y = 3.2;
    scene.add(shuttleGroup);
    shuttleRef.current = shuttleGroup;

    const disposers: (() => void)[] = [];
    let cancelled = false;
    loadNormalizedGLB("/models/opensource/SaturnV.glb", { renderer, targetSize: 8.6, groundOnY: true, envMapIntensity: 1.35 })
      .then(({ group, dispose }) => {
        if (cancelled) { dispose(); return; }
        disposers.push(dispose);
        group.position.y = 0.15;
        rocket.add(group);
      })
      .catch(() => { /* keep pad visible */ });

    loadNormalizedGLB("/models/opensource/ApolloLunarModule.glb", { renderer, targetSize: 5.6, envMapIntensity: 1.4 })
      .then(({ group, dispose }) => {
        if (cancelled) { dispose(); return; }
        disposers.push(dispose);
        lunarGroup.add(group);
      })
      .catch(() => { /* ignore */ });

    loadNormalizedGLB("/models/opensource/SpaceShuttle.glb", { renderer, targetSize: 6.4, envMapIntensity: 1.4 })
      .then(({ group, dispose }) => {
        if (cancelled) { dispose(); return; }
        disposers.push(dispose);
        shuttleGroup.add(group);
      })
      .catch(() => { /* ignore */ });

    // Multi-layered Volumetric Exhaust Flame + Glow Core
    const flameGroup = new THREE.Group();
    const outerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.72, 3.2, 24),
      new THREE.MeshBasicMaterial({ color: "#fb923c", transparent: true, opacity: 0.78 }),
    );
    outerFlame.rotation.x = Math.PI;
    outerFlame.position.y = -1.5;
    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.38, 2.2, 20),
      new THREE.MeshBasicMaterial({ color: "#fef08a", transparent: true, opacity: 0.95 }),
    );
    innerFlame.rotation.x = Math.PI;
    innerFlame.position.y = -1.0;
    const exhaustLight = new THREE.PointLight("#ff8c24", 0, 14, 1.4);
    exhaustLight.position.set(0, -1.0, 0);
    flameGroup.add(outerFlame, innerFlame, exhaustLight);
    flameGroup.visible = false;
    rocket.add(flameGroup);

    let rafId = 0;
    let last = performance.now();
    let altTick = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = simRef.current;

      if (s.craft === "lunar") {
        lunarGroup.rotation.y += dt * 0.38;
      } else if (s.craft === "shuttle") {
        shuttleGroup.rotation.y += dt * 0.38;
      } else if (s.launched) {
        s.vy = Math.min(s.vy + dt * 5.2, 16);
        s.y += s.vy * dt;
        flameGroup.visible = true;
        flameGroup.scale.set(0.9 + Math.random() * 0.28, 0.8 + Math.random() * 0.5, 0.9 + Math.random() * 0.28);
        exhaustLight.intensity = 6 + Math.random() * 3;
        rocket.position.y = s.y;
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 5.2 + Math.min(s.y, 26), dt * 2.5);
        controls.target.y = THREE.MathUtils.lerp(controls.target.y, 3.6 + Math.min(s.y, 26), dt * 2.5);
        altTick += dt;
        if (altTick > 0.12) {
          altTick = 0;
          setAltitude(Math.round(s.y * 42));
        }
      } else {
        s.y = 0;
        rocket.position.y = 0;
        flameGroup.visible = false;
        exhaustLight.intensity = 0;
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 5.2, dt * 3);
        controls.target.y = THREE.MathUtils.lerp(controls.target.y, 3.6, dt * 3);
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
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      disposers.forEach((d) => d());
      disposeEnv();
      brushed.dispose();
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

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[245px] sm:w-[280px] glass rounded-3xl p-4 bg-[#0f163b]/90 border border-white/20 text-white space-y-2.5">
        <div className="flex rounded-full bg-white/10 p-0.5 text-[10px] font-bold">
          <button
            onClick={() => setCraft("saturnv")}
            className={`flex-1 rounded-full py-1 transition ${craft === "saturnv" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            🚀 Saturn V
          </button>
          <button
            onClick={() => setCraft("lunar")}
            className={`flex-1 rounded-full py-1 transition ${craft === "lunar" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            🌕 Lunar
          </button>
          <button
            onClick={() => setCraft("shuttle")}
            className={`flex-1 rounded-full py-1 transition ${craft === "shuttle" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            🛸 Shuttle
          </button>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl" aria-hidden>{info.emoji}</span>
            <h2 className={`text-base font-bold ${cls(L(info.name, lang))}`}>{L(info.name, lang)}</h2>
          </div>
          {launched && craft === "saturnv" && <span className="text-xs font-bold text-[#f6c959]">{altitude} km</span>}
        </div>
        <p className={`text-xs sm:text-sm text-white/85 leading-snug ${cls(L(info.desc, lang))}`}>
          {L(info.desc, lang)}
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const ok = speak(`${L(info.name, lang)}. ${L(info.desc, lang)}`, lang, 0.9);
              setNoVoiceWarn(!ok);
            }}
            className="flex-1 rounded-xl py-2 bg-white/15 hover:bg-white/25 text-xs font-semibold min-h-[36px]"
          >
            🔊 {L(EXPLORE_UI.listen, lang)}
          </button>
          <button
            onClick={launched ? reset : launch}
            className={`flex-1 rounded-xl py-2 text-xs font-bold min-h-[36px] ${
              launched ? "bg-sky-400 text-[#0b1230]" : "bg-[#f6c959] text-[#0b1230]"
            }`}
          >
            {launched ? L(BTN_RESET, lang) : L(BTN_LAUNCH, lang)}
          </button>
        </div>
        {noVoiceWarn && (
          <p className="text-[11px] text-amber-200/90 leading-snug">
            {lang === "bn"
              ? "এই ডিভাইসে এখনো বাংলা ভয়েস প্যাক ইনস্টল নেই (Windows/Chrome Settings → Speech-এ Bangla (Bangladesh) যোগ করুন)।"
              : "No voice pack for this language was found on this device."}
          </p>
        )}
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex justify-center pointer-events-none">
        <div className="pointer-events-auto max-w-full overflow-x-auto flex items-center gap-1.5 pb-0.5">
          {(Object.keys(PARTS) as PartId[]).map((id) => (
            <button
              key={id}
              onClick={() => setSelected(id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border transition flex items-center gap-1 ${cls(L(PARTS[id].name, lang))} ${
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
