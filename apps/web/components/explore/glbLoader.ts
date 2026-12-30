"use client";

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { assetPath } from "@/lib/paths";

let sharedDraco: DRACOLoader | null = null;

function getDracoLoader(): DRACOLoader {
  if (!sharedDraco) {
    sharedDraco = new DRACOLoader();
    sharedDraco.setDecoderPath(assetPath("/draco/"));
  }
  return sharedDraco;
}

export interface LoadGLBOptions {
  /** Target largest dimension (bounding box max extent) in Three.js world units. */
  targetSize?: number;
  /** Place bottom of bounding box at y = 0 instead of centering vertically. */
  groundOnY?: boolean;
  /** Optional PBR environment reflection boost for metallic/clearcoat surfaces. */
  envMapIntensity?: number;
}

/**
 * Loads a local offline GLB/glTF 3D model (with offline Draco support),
 * normalizes its pivot and scale cleanly into a wrapper THREE.Group, and returns
 * a dispose helper so React scenes never leak GPU buffers.
 */
export function loadNormalizedGLB(
  publicPath: string,
  options: LoadGLBOptions = {},
): Promise<{ group: THREE.Group; dispose: () => void }> {
  const { targetSize = 3.0, groundOnY = false, envMapIntensity = 1.25 } = options;

  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.setDRACOLoader(getDracoLoader());

    loader.load(
      assetPath(publicPath),
      (gltf) => {
        const root = gltf.scene;
        const wrapper = new THREE.Group();

        // Compute bounds & normalize scale + pivot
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
            const hasVertexColor = Boolean(mesh.geometry?.attributes?.color);
            if (hasVertexColor) {
              const oldMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              const isBasicOrUnlit = oldMats.every((m) => !m || (m as THREE.MeshStandardMaterial).roughness === undefined);
              if (isBasicOrUnlit) {
                mesh.material = new THREE.MeshStandardMaterial({
                  vertexColors: true,
                  roughness: 0.38,
                  metalness: 0.08,
                  envMapIntensity,
                });
              }
            }
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => {
              if (m && "envMapIntensity" in m) {
                (m as THREE.MeshStandardMaterial).envMapIntensity = envMapIntensity;
              }
              if (hasVertexColor && m && "vertexColors" in m) {
                (m as THREE.MeshStandardMaterial).vertexColors = true;
                m.needsUpdate = true;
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
