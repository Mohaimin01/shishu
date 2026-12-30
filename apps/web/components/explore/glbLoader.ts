"use client";

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { assetPath } from "@/lib/paths";

let sharedDraco: DRACOLoader | null = null;
const ktx2ByRenderer = new WeakMap<THREE.WebGLRenderer, KTX2Loader>();

function getDracoLoader(): DRACOLoader {
  if (!sharedDraco) {
    sharedDraco = new DRACOLoader();
    sharedDraco.setDecoderPath(assetPath("/draco/"));
  }
  return sharedDraco;
}

function getKTX2Loader(renderer: THREE.WebGLRenderer): KTX2Loader {
  let ktx2 = ktx2ByRenderer.get(renderer);
  if (!ktx2) {
    ktx2 = new KTX2Loader();
    ktx2.setTranscoderPath(assetPath("/basis/"));
    ktx2.detectSupport(renderer);
    ktx2ByRenderer.set(renderer, ktx2);
  }
  return ktx2;
}

export interface LoadGLBOptions {
  /** WebGLRenderer required when loading KTX2 / Basis Universal textures (e.g. NVIDIA SimReady GLBs). */
  renderer?: THREE.WebGLRenderer;
  /** Target largest dimension (bounding box max extent) in Three.js world units. */
  targetSize?: number;
  /** Place bottom of bounding box at y = 0 instead of centering vertically. */
  groundOnY?: boolean;
  /** Optional PBR environment reflection boost for metallic/clearcoat surfaces. */
  envMapIntensity?: number;
}

/**
 * Loads a local offline GLB/glTF 3D model with full offline support for:
 * - Draco mesh compression (/draco/)
 * - Meshopt compression (EXT_meshopt_compression)
 * - Basis Universal / KTX2 GPU textures (/basis/)
 * Normalizes pivot and scale into a wrapper THREE.Group and returns a full GPU dispose helper.
 */
export function loadNormalizedGLB(
  publicPath: string,
  options: LoadGLBOptions = {},
): Promise<{ group: THREE.Group; dispose: () => void }> {
  const { renderer, targetSize = 3.0, groundOnY = false, envMapIntensity = 1.25 } = options;

  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.setDRACOLoader(getDracoLoader());
    loader.setMeshoptDecoder(MeshoptDecoder);
    if (renderer) {
      loader.setKTX2Loader(getKTX2Loader(renderer));
    }

    loader.load(
      assetPath(publicPath),
      (gltf) => {
        const root = gltf.scene;
        const wrapper = new THREE.Group();

        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
        const scale = targetSize / maxDim;
        root.scale.setScalar(scale);

        root.position.x = -center.x * scale;
        root.position.z = -center.z * scale;
        root.position.y = groundOnY ? -box.min.y * scale : -center.y * scale;

        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            if (mesh.geometry && !mesh.geometry.attributes.normal) {
              mesh.geometry.computeVertexNormals();
            }
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => {
              if (m && "envMapIntensity" in m) {
                (m as THREE.MeshStandardMaterial).envMapIntensity = envMapIntensity;
              }
            });
          }
        });

        wrapper.add(root);

        const dispose = () => {
          root.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              mesh.geometry?.dispose();
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              mats.forEach((m) => {
                if (!m) return;
                for (const val of Object.values(m)) {
                  if (val && typeof val === "object" && (val as THREE.Texture).isTexture) {
                    (val as THREE.Texture).dispose();
                  }
                }
                m.dispose();
              });
            }
          });
        };

        resolve({ group: wrapper, dispose });
      },
      undefined,
      (err) => reject(err),
    );
  });
}
