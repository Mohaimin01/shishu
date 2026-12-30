"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExploreLang } from "@/lib/exploreData";
import { createBrushedMetalBump } from "./pbrTextures";
import { applyStudioEnvironment } from "./studioEnv";
import { loadNormalizedGLB } from "./glbLoader";
import { assetPath } from "@/lib/paths";

const STROKES = [
  {
    name: { en: "1. Intake", bn: "১. ইনটেক (বাতাস ও জ্বালানি প্রবেশ)" },
    color: "#38bdf8",
    desc: {
      en: "Intake valve opens! Piston moves down, pulling fresh air & fuel inside.",
      bn: "ইনটেক ভালভ খোলে! পিস্টন নিচে নেমে বাতাস ও জ্বালানি ভেতরে টেনে আনে।",
    },
  },
  {
    name: { en: "2. Compression", bn: "২. কমপ্রেশন (চাপ দেওয়া)" },
    color: "#eab308",
    desc: {
      en: "Both valves seal shut! Piston rises, squeezing the fuel mixture tightly.",
      bn: "দুটি ভালভই বন্ধ থাকে! পিস্টন ওপরে উঠে মিশ্রণকে প্রচণ্ড চাপে সংকুচিত করে।",
    },
  },
  {
    name: { en: "3. Power!", bn: "৩. পাওয়ার (বিস্ফোরণ ও শক্তি!)" },
    color: "#f97316",
    desc: {
      en: "Spark plug fires! Combustion pushes the piston down with huge force to spin the crankshaft.",
      bn: "স্পার্ক প্লাগে স্ফুলিঙ্গ! বিস্ফোরণের প্রচণ্ড শক্তিতে পিস্টন নিচে নেমে ক্র্যাংকশ্যাফট ঘোরায়।",
    },
  },
  {
    name: { en: "4. Exhaust", bn: "৪. এক্সহস্ট (ধোঁয়া বের হওয়া)" },
    color: "#94a3b8",
    desc: {
      en: "Exhaust valve opens! Piston pushes used hot gas out through the exhaust manifold.",
      bn: "এক্সহস্ট ভালভ খোলে! পিস্টন ব্যবহৃত গরম গ্যাস বাইরে বের করে দেয়।",
    },
  },
] as const;

export default function EngineScene({ lang }: { lang: ExploreLang }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [rpm, setRpm] = useState(1.4);
  const [strokeIdx, setStrokeIdx] = useState(0);
  const [mode, setMode] = useState<"cutaway" | "cad">("cutaway");
  const [showPartCard, setShowPartCard] = useState<"none" | "piston" | "spark">("none");

  const stateRef = useRef({ rpm: 1.4, angle: 0, mode: "cutaway" as "cutaway" | "cad" });
  const cutawayRef = useRef<THREE.Group | null>(null);
  const cadRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    stateRef.current.rpm = rpm;
    stateRef.current.mode = mode;
    if (cutawayRef.current) cutawayRef.current.visible = mode === "cutaway";
    if (cadRef.current) cadRef.current.visible = mode === "cad";
  }, [rpm, mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b1d");

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(3.2, 2.0, 9.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    const disposeEnv = applyStudioEnvironment(renderer, scene);
    const brushed = createBrushedMetalBump();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.6, 0);
    controls.minDistance = 4.0;
    controls.maxDistance = 18;

    scene.add(new THREE.AmbientLight("#cbd5e1", 0.65));
    const keyLight = new THREE.DirectionalLight("#ffffff", 2.1);
    keyLight.position.set(7, 9, 8);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight("#60a5fa", 0.9);
    rimLight.position.set(-7, 3, -6);
    scene.add(rimLight);
    const combLight = new THREE.PointLight("#ff7a18", 0, 8, 1.5);
    combLight.position.set(0, 2.3, 0.4);
    scene.add(combLight);

    // =========================================================================
    // MODE 1: REALISTIC WORKING 4-STROKE CUTAWAY ENGINE (FULL KINEMATICS)
    // =========================================================================
    const cutaway = new THREE.Group();
    scene.add(cutaway);
    cutawayRef.current = cutaway;

    const castAlumMat = new THREE.MeshStandardMaterial({
      color: "#7c8899",
      metalness: 0.82,
      roughness: 0.34,
      bumpMap: brushed,
      bumpScale: 0.02,
    });
    const forgedSteelMat = new THREE.MeshStandardMaterial({
      color: "#aeb8c6",
      metalness: 0.92,
      roughness: 0.22,
      bumpMap: brushed,
      bumpScale: 0.015,
    });
    const cncPistonMat = new THREE.MeshStandardMaterial({
      color: "#e2e8f0",
      metalness: 0.95,
      roughness: 0.16,
      bumpMap: brushed,
      bumpScale: 0.012,
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: "#334155",
      metalness: 0.88,
      roughness: 0.32,
      bumpMap: brushed,
      bumpScale: 0.02,
    });
    const chromeRingMat = new THREE.MeshStandardMaterial({
      color: "#f8fafc",
      metalness: 0.98,
      roughness: 0.1,
    });
    const ceramicMat = new THREE.MeshPhysicalMaterial({
      color: "#f8fafc",
      roughness: 0.12,
      clearcoat: 1.0,
    });

    // Cutaway Cylinder Block (220-degree open cutaway so internal motion is crystal clear)
    const blockSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(1.52, 1.52, 3.6, 48, 1, true, Math.PI * 0.36, Math.PI * 1.28),
      new THREE.MeshStandardMaterial({
        color: "#64748b",
        metalness: 0.85,
        roughness: 0.28,
        side: THREE.DoubleSide,
        bumpMap: brushed,
        bumpScale: 0.015,
      }),
    );
    blockSleeve.position.y = 1.2;
    cutaway.add(blockSleeve);

    // Translucent Front Glass Cutaway Liner
    const glassLiner = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 3.6, 40, 1, true, -Math.PI * 0.36, Math.PI * 0.72),
      new THREE.MeshPhysicalMaterial({
        color: "#93c5fd",
        transparent: true,
        opacity: 0.14,
        roughness: 0.08,
        metalness: 0.1,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    glassLiner.position.y = 1.2;
    cutaway.add(glassLiner);

    // Cooling Fins around outer rear half of cylinder block
    for (let i = 0; i < 8; i++) {
      const fin = new THREE.Mesh(
        new THREE.CylinderGeometry(1.88, 1.88, 0.1, 40, 1, false, Math.PI * 0.4, Math.PI * 1.2),
        castAlumMat,
      );
      fin.position.y = -0.1 + i * 0.38;
      cutaway.add(fin);
    }

    // Cylinder Head Cap + Intake & Exhaust Manifolds
    const headBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.85, 1.85, 0.55, 40, 1, false, Math.PI * 0.35, Math.PI * 1.3),
      castAlumMat,
    );
    headBase.position.y = 3.25;
    cutaway.add(headBase);

    const intakeManifold = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.42, 1.65, 24),
      new THREE.MeshStandardMaterial({ color: "#38bdf8", metalness: 0.72, roughness: 0.32 }),
    );
    intakeManifold.rotation.z = Math.PI / 2.6;
    intakeManifold.position.set(-1.55, 3.55, 0);
    cutaway.add(intakeManifold);

    const exhaustManifold = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.42, 1.65, 24),
      new THREE.MeshStandardMaterial({ color: "#f97316", metalness: 0.78, roughness: 0.35 }),
    );
    exhaustManifold.rotation.z = -Math.PI / 2.6;
    exhaustManifold.position.set(1.55, 3.55, 0);
    cutaway.add(exhaustManifold);

    // Working Intake & Exhaust Poppet Valves + Springs + Overhead Camshaft Lobes
    function createValveAssembly(xOffset: number, tintColor: string) {
      const valveGroup = new THREE.Group();
      valveGroup.position.set(xOffset, 3.05, 0);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.25, 16), forgedSteelMat);
      stem.position.y = 0.62;
      const head = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.16, 28),
        new THREE.MeshStandardMaterial({ color: tintColor, metalness: 0.85, roughness: 0.25 }),
      );
      head.rotation.x = Math.PI;
      head.position.y = 0.02;
      valveGroup.add(stem, head);

      // Coil spring rings around stem
      const springGroup = new THREE.Group();
      springGroup.position.set(xOffset, 3.42, 0);
      for (let s = 0; s < 5; s++) {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 8, 20), darkSteelMat);
        coil.rotation.x = Math.PI / 2;
        coil.position.y = s * 0.14;
        springGroup.add(coil);
      }

      // Rotating Cam Lobe above valve
      const camPivot = new THREE.Group();
      camPivot.position.set(xOffset, 4.55, 0);
      const camShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.55, 20), forgedSteelMat);
      camShaft.rotation.x = Math.PI / 2;
      const camLobe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.3, 20), darkSteelMat);
      camLobe.rotation.x = Math.PI / 2;
      camLobe.position.set(0, -0.18, 0);
      camPivot.add(camShaft, camLobe);

      cutaway.add(valveGroup, springGroup, camPivot);
      return { valveGroup, springGroup, camPivot };
    }

    const intakeValve = createValveAssembly(-0.68, "#7dd3fc");
    const exhaustValve = createValveAssembly(0.68, "#fdba74");

    // Detailed Ceramic & Steel Spark Plug (loads Nano Banana 3D GLB when present, procedural fallback)
    const sparkPlug = new THREE.Group();
    sparkPlug.position.set(0, 3.05, 0);
    const sparkPlugFallback = new THREE.Group();
    const spThread = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 18), darkSteelMat);
    spThread.position.y = 0.22;
    const spHex = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.24, 6), forgedSteelMat);
    spHex.position.y = 0.52;
    const spCeramic = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.85, 20), ceramicMat);
    spCeramic.position.y = 1.05;
    const spStripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.12, 20),
      new THREE.MeshStandardMaterial({ color: "#2563eb", roughness: 0.2 }),
    );
    spStripe.position.y = 1.05;
    const spTerminal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.22, 14), forgedSteelMat);
    spTerminal.position.y = 1.56;
    sparkPlugFallback.add(spThread, spHex, spCeramic, spStripe, spTerminal);
    const sparkArc = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 1),
      new THREE.MeshBasicMaterial({ color: "#fef08a" }),
    );
    sparkArc.position.y = -0.06;
    sparkPlug.add(sparkPlugFallback, sparkArc);
    cutaway.add(sparkPlug);

    // Volumetric Gas / Combustion Chamber Glow
    const chamberMat = new THREE.MeshBasicMaterial({
      color: "#38bdf8",
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    const chamber = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 1, 36), chamberMat);
    cutaway.add(chamber);

    // Detailed Forged CNC Piston (loads Nano Banana 3D GLB when present, procedural fallback)
    const pistonGroup = new THREE.Group();
    const pistonFallback = new THREE.Group();
    const pistonBody = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.36, 0.96, 48), cncPistonMat);
    pistonFallback.add(pistonBody);
    [0.34, 0.22, 0.1].forEach((ry) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.39, 0.028, 10, 48), chromeRingMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = ry;
      pistonFallback.add(ring);
    });
    const wristPin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.3, 20), forgedSteelMat);
    wristPin.rotation.x = Math.PI / 2;
    wristPin.position.y = -0.15;
    pistonFallback.add(wristPin);
    pistonGroup.add(pistonFallback);
    cutaway.add(pistonGroup);

    // Counterweighted Forged Crankshaft + Flywheel
    const crank = new THREE.Group();
    crank.position.set(0, -2.05, 0);
    // Rear toothed flywheel
    const flywheel = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 0.24, 48), darkSteelMat);
    flywheel.rotation.x = Math.PI / 2;
    flywheel.position.z = -0.55;
    // Counterweight webs (half-moon counterweights opposite the crank pin)
    const webShape = new THREE.Shape();
    webShape.absarc(0, 0, 1.15, Math.PI * 1.05, Math.PI * 1.95, false);
    webShape.lineTo(0.42, 0.95);
    webShape.lineTo(-0.42, 0.95);
    webShape.closePath();
    const webGeo = new THREE.ExtrudeGeometry(webShape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03 });
    webGeo.center();
    const webFront = new THREE.Mesh(webGeo, forgedSteelMat);
    webFront.position.z = 0.28;
    const webBack = new THREE.Mesh(webGeo, forgedSteelMat);
    webBack.position.z = -0.28;
    // Main journal + crank pin
    const mainJournal = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.7, 24), chromeRingMat);
    mainJournal.rotation.x = Math.PI / 2;
    const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.56, 20), chromeRingMat);
    crankPin.rotation.x = Math.PI / 2;
    crankPin.position.set(0, 0.85, 0);
    crank.add(flywheel, webFront, webBack, mainJournal, crankPin);
    cutaway.add(crank);

    // Forged I-Beam Connecting Rod with Big-End Bearing Cap
    const rodGroup = new THREE.Group();
    const rodBeam = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.55, 0.2), forgedSteelMat);
    const rodFlangeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 0.28), darkSteelMat);
    rodFlangeL.position.x = -0.12;
    const rodFlangeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.4, 0.28), darkSteelMat);
    rodFlangeR.position.x = 0.12;
    const bigEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.34, 24), forgedSteelMat);
    bigEnd.rotation.x = Math.PI / 2;
    bigEnd.position.y = -1.25;
    const smallEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.32, 20), forgedSteelMat);
    smallEnd.rotation.x = Math.PI / 2;
    smallEnd.position.y = 1.25;
    rodGroup.add(rodBeam, rodFlangeL, rodFlangeR, bigEnd, smallEnd);
    cutaway.add(rodGroup);

    // =========================================================================
    // MODE 2: REAL OPEN-SOURCE CAD 2-CYLINDER ENGINE (Khronos Group CC-BY 4.0)
    // =========================================================================
    const cadGroup = new THREE.Group();
    cadGroup.visible = false;
    scene.add(cadGroup);
    cadRef.current = cadGroup;

    const glbDisposers: (() => void)[] = [];
    let cancelled = false;
    loadNormalizedGLB("/models/opensource/2CylinderEngine.glb", { targetSize: 6.2, envMapIntensity: 1.4 })
      .then(({ group, dispose }) => {
        if (cancelled) { dispose(); return; }
        glbDisposers.push(dispose);
        cadGroup.add(group);
      })
      .catch(() => { /* keep cutaway mode working */ });

    // Replace procedural piston & spark plug with Nano Banana 3D GLB models automatically when present
    loadNormalizedGLB("/models/engine_piston.glb", { targetSize: 2.75, envMapIntensity: 1.45 })
      .then(({ group, dispose }) => {
        if (cancelled) { dispose(); return; }
        glbDisposers.push(dispose);
        pistonFallback.visible = false;
        pistonGroup.add(group);
      })
      .catch(() => { /* keep CNC procedural piston */ });

    loadNormalizedGLB("/models/engine_sparkplug.glb", { targetSize: 1.65, groundOnY: true, envMapIntensity: 1.4 })
      .then(({ group, dispose }) => {
        if (cancelled) { dispose(); return; }
        glbDisposers.push(dispose);
        sparkPlugFallback.visible = false;
        sparkPlug.add(group);
      })
      .catch(() => { /* keep procedural spark plug */ });

    let rafId = 0;
    let last = performance.now();
    let prevStroke = -1;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const st = stateRef.current;
      if (st.mode === "cad") {
        cadGroup.rotation.y += dt * 0.35 * Math.max(0.5, st.rpm * 0.5);
        combLight.intensity = 0;
        controls.update();
        renderer.render(scene, camera);
        return;
      }

      st.angle = (st.angle + dt * st.rpm * 2.2) % (Math.PI * 4);
      const a = st.angle;
      const stroke = Math.floor(a / Math.PI) % 4;
      const phase = (a % Math.PI) / Math.PI; // 0..1 within current stroke

      // Exact slider-crank piston motion
      const crankR = 0.85;
      const rodL = 2.65;
      const pinX = Math.sin(a) * crankR;
      const pinY = -2.05 + Math.cos(a) * crankR;
      const pistonY = pinY + Math.sqrt(Math.max(0.2, rodL * rodL - pinX * pinX));
      pistonGroup.position.y = pistonY;

      // Connecting rod spans exactly between crank pin and piston wrist pin
      const wristY = pistonY - 0.15;
      const dx = 0 - pinX;
      const dy = wristY - pinY;
      rodGroup.position.set(pinX / 2, (pinY + wristY) / 2, 0);
      rodGroup.scale.set(1, Math.hypot(dx, dy) / 2.55, 1);
      rodGroup.rotation.z = -Math.atan2(dx, dy);
      crank.rotation.z = -a;

      // Overhead camshafts spin at half crankshaft speed (4-stroke timing!)
      intakeValve.camPivot.rotation.z = -(a / 2) + Math.PI * 0.25;
      exhaustValve.camPivot.rotation.z = -(a / 2) - Math.PI * 0.25;

      // Real Valve Lift Timing: Intake opens during stroke 0; Exhaust opens during stroke 3
      const intakeLift = stroke === 0 ? Math.sin(phase * Math.PI) * 0.42 : 0;
      const exhaustLift = stroke === 3 ? Math.sin(phase * Math.PI) * 0.42 : 0;
      intakeValve.valveGroup.position.y = 3.05 - intakeLift;
      intakeValve.springGroup.scale.y = 1 - intakeLift * 0.55;
      exhaustValve.valveGroup.position.y = 3.05 - exhaustLift;
      exhaustValve.springGroup.scale.y = 1 - exhaustLift * 0.55;

      // Chamber stretches between piston crown and cylinder head
      const crownY = pistonY + 0.48;
      const chHeight = Math.max(0.18, 3.02 - crownY);
      chamber.scale.set(1, chHeight, 1);
      chamber.position.y = crownY + chHeight / 2;
      chamberMat.color.set(STROKES[stroke].color);
      chamberMat.opacity = stroke === 2 ? 0.65 * (1 - phase * 0.5) : 0.28;

      // Live spark flash & orange combustion point light at ignition
      const igniting = stroke === 2 && phase < 0.28;
      sparkArc.visible = igniting;
      sparkArc.scale.setScalar(igniting ? 0.9 + Math.random() * 0.5 : 0.01);
      combLight.intensity = stroke === 2 ? Math.max(0, (1 - phase) * 5.0) : 0;

      if (stroke !== prevStroke) {
        prevStroke = stroke;
        setStrokeIdx(stroke);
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
      glbDisposers.forEach((d) => d());
      disposeEnv();
      brushed.dispose();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const st = STROKES[strokeIdx];

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <aside className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 w-[250px] sm:w-[285px] glass rounded-3xl p-4 bg-[#0f163b]/92 border border-white/20 text-white space-y-2.5">
        <div className="flex rounded-full bg-white/10 p-0.5 text-[11px] font-bold">
          <button
            onClick={() => setMode("cutaway")}
            className={`flex-1 rounded-full py-1.5 transition ${mode === "cutaway" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            🔥 {lang === "bn" ? "৪-স্ট্রোক লাইভ" : "Live 4-Stroke"}
          </button>
          <button
            onClick={() => setMode("cad")}
            className={`flex-1 rounded-full py-1.5 transition ${mode === "cad" ? "bg-[#f6c959] text-[#0b1230]" : "text-white/75"}`}
          >
            🏭 {lang === "bn" ? "আসল ২-সিলিন্ডার" : "Real CAD Engine"}
          </button>
        </div>

        {mode === "cutaway" ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-white/60">
              {lang === "bn" ? "৪-স্ট্রোক ইঞ্জিন · ভালভ ও ক্যামশ্যাফট" : "4-Stroke Engine · Live Valves & Cams"}
            </p>
            <h2 className="text-base font-bold" style={{ color: st.color }}>
              {lang === "bn" ? st.name.bn : st.name.en}
            </h2>
            <p className="text-xs text-white/85 leading-snug">
              {lang === "bn" ? st.desc.bn : st.desc.en}
            </p>

            {/* Photorealistic Nano Banana component close-ups */}
            <div className="pt-1 flex gap-1.5">
              <button
                onClick={() => setShowPartCard((p) => (p === "piston" ? "none" : "piston"))}
                className={`flex-1 rounded-xl py-1.5 text-[11px] font-semibold border transition ${
                  showPartCard === "piston" ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]" : "bg-white/10 border-white/15"
                }`}
              >
                🔩 {lang === "bn" ? "পিস্টন" : "Piston"}
              </button>
              <button
                onClick={() => setShowPartCard((p) => (p === "spark" ? "none" : "spark"))}
                className={`flex-1 rounded-xl py-1.5 text-[11px] font-semibold border transition ${
                  showPartCard === "spark" ? "bg-[#f6c959] text-[#0b1230] border-[#f6c959]" : "bg-white/10 border-white/15"
                }`}
              >
                ⚡ {lang === "bn" ? "স্পার্ক প্লাগ" : "Spark Plug"}
              </button>
            </div>

            {showPartCard !== "none" && (
              <div className="rounded-2xl overflow-hidden bg-white p-1.5 border border-white/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={assetPath(showPartCard === "piston" ? "/renders/engine_piston.jpg" : "/renders/engine_sparkplug.jpg")}
                  alt={showPartCard === "piston" ? "CNC Forged Engine Piston" : "Iridium Spark Plug"}
                  className="w-full h-36 object-contain rounded-xl"
                />
              </div>
            )}
          </>
        ) : (
          <>
            <h2 className="text-base font-bold">🏭 {lang === "bn" ? "আসল ২-সিলিন্ডার CAD ইঞ্জিন" : "Real 2-Cylinder CAD Engine"}</h2>
            <p className="text-xs text-white/85 leading-snug">
              {lang === "bn"
                ? "এটি একটি আসল প্রকৌশলী ৩ডি ইঞ্জিন মডেল (Khronos CC-BY 4.0)। ঘুরিয়ে জুম করে পুলি, ফ্লাইহুইল ও সিলিন্ডার হেড দেখো!"
                : "Genuine multi-part engineering CAD 2-Cylinder Engine model (Khronos Group, CC-BY 4.0). Drag & zoom to explore real pulleys, cylinders & bolts!"}
            </p>
          </>
        )}
      </aside>

      <div className="absolute bottom-4 left-3 right-3 z-20 flex flex-col items-center gap-2 pointer-events-none">
        <div className="pointer-events-auto glass rounded-full px-4 py-2 flex items-center gap-3 text-xs font-semibold">
          <span>🐢 {lang === "bn" ? "গতি (RPM)" : "Engine RPM"}</span>
          <input
            type="range"
            min="0.3"
            max="4.0"
            step="0.1"
            value={rpm}
            onChange={(e) => setRpm(Number(e.target.value))}
            className="w-28 accent-[#f6c959]"
          />
          <span className="text-[#f6c959]">{Math.round(rpm * 1000)}</span>
        </div>
      </div>
    </div>
  );
}
