"use client";

import * as THREE from "three";
import type { PlanetId } from "@/lib/exploreData";

/**
 * Deterministic pseudo-random generator so planets look identical on every visit
 * and work 100% offline with zero external texture downloads.
 */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function makeCanvas(w = 512, h = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function createPlanetTexture(id: PlanetId): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  const w = c.width;
  const h = c.height;

  switch (id) {
    case "sun": {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#ff9900");
      g.addColorStop(0.5, "#ffdd55");
      g.addColorStop(1, "#ff8800");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const r = rng(101);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = r() > 0.4 ? "rgba(255,245,170,0.45)" : "rgba(230,90,10,0.35)";
        ctx.beginPath();
        ctx.arc(r() * w, r() * h, 6 + r() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "mercury": {
      ctx.fillStyle = "#9d9790";
      ctx.fillRect(0, 0, w, h);
      const r = rng(202);
      for (let i = 0; i < 140; i++) {
        const x = r() * w;
        const y = r() * h;
        const rad = 2 + r() * 14;
        ctx.fillStyle = `rgba(${100 + Math.floor(r() * 50)},${95 + Math.floor(r() * 45)},${90 + Math.floor(r() * 45)},0.55)`;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(220,215,205,0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      break;
    }
    case "venus": {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#b87a2e");
      g.addColorStop(0.3, "#e8bc66");
      g.addColorStop(0.6, "#d99d43");
      g.addColorStop(1, "#a66d26");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const r = rng(303);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = r() > 0.5 ? "rgba(255,235,175,0.22)" : "rgba(170,100,25,0.2)";
        ctx.fillRect(0, r() * h, w, 4 + r() * 18);
      }
      break;
    }
    case "earth": {
      // Deep ocean gradient
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#124e89");
      g.addColorStop(0.5, "#1d70b8");
      g.addColorStop(1, "#0f4273");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Stylized, recognizable continents (America, Europe/Africa, Asia, Australia)
      ctx.fillStyle = "#3f8f54";
      const land = (pts: [number, number][]) => {
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.closePath();
        ctx.fill();
      };
      // North America
      land([[50, 40], [130, 35], [148, 70], [118, 108], [92, 118], [68, 92], [44, 65]]);
      // South America
      land([[112, 128], [150, 134], [156, 175], [134, 212], [118, 198], [108, 160]]);
      // Europe
      land([[230, 42], [282, 40], [295, 68], [268, 82], [236, 76]]);
      // Africa
      land([[232, 86], [286, 86], [306, 124], [288, 186], [258, 188], [242, 146], [220, 116]]);
      // Asia
      land([[292, 36], [420, 38], [446, 82], [408, 122], [358, 136], [326, 112], [298, 92]]);
      // Australia
      land([[395, 162], [444, 158], [452, 192], [408, 200]]);

      // Warm desert highlights
      ctx.fillStyle = "#c9a86c";
      ctx.beginPath();
      ctx.ellipse(264, 106, 26, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(340, 86, 24, 10, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Polar ice caps
      ctx.fillStyle = "rgba(245,250,255,0.92)";
      ctx.fillRect(0, 0, w, 18);
      ctx.fillRect(0, h - 22, w, 22);
      break;
    }
    case "mars": {
      ctx.fillStyle = "#c4512d";
      ctx.fillRect(0, 0, w, h);
      const r = rng(404);
      for (let i = 0; i < 95; i++) {
        ctx.fillStyle = r() > 0.45 ? "rgba(150,48,22,0.45)" : "rgba(225,120,75,0.35)";
        ctx.beginPath();
        ctx.arc(r() * w, r() * h, 4 + r() * 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(245,235,228,0.85)";
      ctx.fillRect(0, 0, w, 12);
      ctx.fillRect(0, h - 12, w, 12);
      break;
    }
    case "jupiter": {
      const bands = [
        "#c9a07a", "#e6cfb0", "#a66c42", "#f0dec4", "#c48458",
        "#b07046", "#ebd6b8", "#9c5e3a", "#d9b38c", "#c29268",
      ];
      const bh = h / bands.length;
      bands.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * bh, w, bh + 1);
      });
      // Great Red Spot
      ctx.fillStyle = "#b8442e";
      ctx.beginPath();
      ctx.ellipse(w * 0.62, h * 0.62, 34, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f2ceb2";
      ctx.lineWidth = 3;
      ctx.stroke();
      break;
    }
    case "saturn": {
      const bands = [
        "#b5a076", "#e8d5a8", "#d4bd8c", "#f0e1ba", "#c7af7e",
        "#e0cba0", "#b8a070", "#d9c294",
      ];
      const bh = h / bands.length;
      bands.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * bh, w, bh + 1);
      });
      break;
    }
    case "uranus": {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#7dd3df");
      g.addColorStop(0.5, "#a8e8f0");
      g.addColorStop(1, "#62c1d1");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "neptune": {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#1e3a8a");
      g.addColorStop(0.5, "#3b82f6");
      g.addColorStop(1, "#1d4ed8");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const r = rng(808);
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = "rgba(180,220,255,0.2)";
        ctx.fillRect(0, r() * h, w, 3 + r() * 7);
      }
      break;
    }
  }
  return toTexture(c);
}

export function createCloudTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  const r = rng(909);
  ctx.clearRect(0, 0, c.width, c.height);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.18 + r() * 0.25})`;
    ctx.beginPath();
    ctx.ellipse(r() * c.width, r() * c.height, 14 + r() * 34, 5 + r() * 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c);
}

export function createMoonTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  ctx.fillStyle = "#c8c6c0";
  ctx.fillRect(0, 0, c.width, c.height);
  const r = rng(707);
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = `rgba(${120 + Math.floor(r() * 45)},${118 + Math.floor(r() * 45)},${112 + Math.floor(r() * 45)},0.5)`;
    ctx.beginPath();
    ctx.arc(r() * c.width, r() * c.height, 2 + r() * 10, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c);
}

export function createRingTexture(palette: "saturn" | "uranus"): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 32);
  const r = rng(palette === "saturn" ? 505 : 606);
  for (let x = 0; x < c.width; x++) {
    const t = x / c.width;
    const edgeFade = Math.sin(t * Math.PI);
    if (palette === "saturn") {
      const gap = t > 0.56 && t < 0.62 ? 0.12 : 1;
      const alpha = Math.max(0, (0.35 + r() * 0.5) * edgeFade * gap);
      const tone = 190 + Math.floor(r() * 55);
      ctx.fillStyle = `rgba(${tone},${tone - 22},${tone - 62},${alpha.toFixed(2)})`;
    } else {
      const alpha = Math.max(0, (0.18 + r() * 0.25) * edgeFade);
      ctx.fillStyle = `rgba(170,235,245,${alpha.toFixed(2)})`;
    }
    ctx.fillRect(x, 0, 1, c.height);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createStarfield(count = 1100, spread = 220): THREE.Points {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const r = rng(42);
  for (let i = 0; i < count; i++) {
    const theta = r() * Math.PI * 2;
    const phi = Math.acos(2 * r() - 1);
    const rad = spread * (0.55 + r() * 0.45);
    pos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
    pos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
    pos[i * 3 + 2] = rad * Math.cos(phi);
    const warm = r();
    col[i * 3] = warm > 0.8 ? 1 : 0.88 + r() * 0.12;
    col[i * 3 + 1] = warm > 0.8 ? 0.92 : 0.9 + r() * 0.1;
    col[i * 3 + 2] = warm > 0.8 ? 0.72 : 1;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.75,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
  });
  return new THREE.Points(geo, mat);
}

/** Creates a gentle night-lights canvas texture matching the land masses on our Earth texture. */
export function createCityLightsTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, c.width, c.height);
  const hubs: [number, number][] = [
    [95, 75], [120, 82], [132, 62], [138, 155], [136, 178],
    [252, 58], [268, 55], [278, 66], [248, 118], [272, 165],
    [325, 74], [352, 92], [375, 102], [395, 86], [420, 74], [422, 184],
  ];
  const r = rng(1212);
  hubs.forEach(([x, y]) => {
    for (let i = 0; i < 16; i++) {
      const dx = (r() - 0.5) * 26;
      const dy = (r() - 0.5) * 16;
      ctx.fillStyle = `rgba(255,215,110,${0.35 + r() * 0.55})`;
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 0.8 + r() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return toTexture(c);
}
