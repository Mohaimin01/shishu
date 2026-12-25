"use client";

import * as THREE from "three";

/** Fast deterministic hash noise for multi-octave fBm surface detail. */
function hash2(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise(x: number, y: number, seed: number, periodX = 0): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const wrap = (n: number) => (periodX > 0 ? ((n % periodX) + periodX) % periodX : n);
  const aa = hash2(wrap(xi), yi, seed);
  const ba = hash2(wrap(xi + 1), yi, seed);
  const ab = hash2(wrap(xi), yi + 1, seed);
  const bb = hash2(wrap(xi + 1), yi + 1, seed);
  return (aa * (1 - u) + ba * u) * (1 - v) + (ab * (1 - u) + bb * u) * v;
}

function fbm(x: number, y: number, seed: number, octaves = 4, periodX = 0): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += smoothNoise(x * freq, y * freq, seed + i * 31, periodX > 0 ? periodX * freq : 0) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

export interface PBRMapSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates seamless 512x256 fBm PBR Earth maps (deep bathymetric oceans,
 * mountain-shaded continents, polar ice caps, bump map, and matte/specular roughness map
 * so sunlight glints realistically off oceans while continents stay diffuse).
 */
export function createEarthPBRMaps(): PBRMapSet {
  const w = 512;
  const h = 256;
  const colorC = document.createElement("canvas");
  colorC.width = w; colorC.height = h;
  const colorCtx = colorC.getContext("2d")!;
  const colorImg = colorCtx.createImageData(w, h);

  const bumpC = document.createElement("canvas");
  bumpC.width = w; bumpC.height = h;
  const bumpCtx = bumpC.getContext("2d")!;
  const bumpImg = bumpCtx.createImageData(w, h);

  const roughC = document.createElement("canvas");
  roughC.width = w; roughC.height = h;
  const roughCtx = roughC.getContext("2d")!;
  const roughImg = roughCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const lat = Math.abs(y / h - 0.5) * 2; // 0 equator .. 1 poles
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const n = fbm((x / w) * 8, (y / h) * 4, 17, 5, 8);
      const detail = fbm((x / w) * 24, (y / h) * 12, 91, 3, 24);
      const elev = n * 0.8 + detail * 0.2;

      const polarIce = lat > 0.84 - n * 0.08;
      let r = 0, g = 0, b = 0, bump = 0, rough = 220;

      if (polarIce) {
        r = 228; g = 236; b = 242;
        bump = Math.round(135 + detail * 55);
        rough = 210;
      } else if (elev < 0.505) {
        // Ocean bathymetry: darker deep sea, brighter coastal shelves
        const depth = Math.max(0, Math.min(1, (0.505 - elev) / 0.32));
        r = Math.round(28 - depth * 18);
        g = Math.round(108 - depth * 64);
        b = Math.round(168 - depth * 72);
        bump = 80;
        rough = 68; // glossy ocean glint!
      } else {
        // Land biomes by elevation & latitude
        const landH = (elev - 0.505) / 0.495;
        if (landH > 0.62) {
          // High mountains & snow ridges
          r = Math.round(125 + landH * 90);
          g = Math.round(118 + landH * 90);
          b = Math.round(112 + landH * 92);
        } else if (lat > 0.18 && lat < 0.44 && detail > 0.42) {
          // Arid desert belts
          r = Math.round(178 + detail * 28);
          g = Math.round(152 + detail * 22);
          b = Math.round(108 + detail * 16);
        } else {
          // Lush temperate & tropical forest
          r = Math.round(46 + landH * 65);
          g = Math.round(92 + landH * 42 + (1 - lat) * 18);
          b = Math.round(44 + landH * 28);
        }
        bump = Math.round(128 + landH * 127);
        rough = 228; // matte land
      }

      colorImg.data[idx] = r; colorImg.data[idx + 1] = g; colorImg.data[idx + 2] = b; colorImg.data[idx + 3] = 255;
      bumpImg.data[idx] = bump; bumpImg.data[idx + 1] = bump; bumpImg.data[idx + 2] = bump; bumpImg.data[idx + 3] = 255;
      roughImg.data[idx] = rough; roughImg.data[idx + 1] = rough; roughImg.data[idx + 2] = rough; roughImg.data[idx + 3] = 255;
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = THREE.RepeatWrapping;

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => { map.dispose(); bumpMap.dispose(); roughnessMap.dispose(); },
  };
}

/** Realistic brushed stainless-steel / aluminum micro-grain bump texture for gears, pistons & rockets. */
export function createBrushedMetalBump(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d")!;
  for (let y = 0; y < h; y++) {
    const shade = 110 + Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, w, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/** Realistic rubber tire tread bump texture for Car Assembly Studio. */
export function createTireTreadBump(): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#505050";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#e0e0e0";
  ctx.lineWidth = 5;
  for (let y = 0; y < h; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w / 2, y + 6);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}
