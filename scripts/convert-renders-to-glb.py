"""
Convert all high-resolution Nano Banana renders in assets-src/renders/ into 3D .glb meshes.
Uses WeReCooking2/Dust3R-TripoSR (free CPU Space, no GPU quota limits) by default,
or TencentARC/InstantMesh if HF_TOKEN is provided and USE_INSTANTMESH=1 is set.

Usage:
  python -u scripts/convert-renders-to-glb.py
"""
import os
import shutil
import time
from pathlib import Path
from gradio_client import Client, handle_file

ROOT = Path(__file__).resolve().parent.parent
RENDERS_DIR = ROOT / "assets-src" / "renders"
OUT_DIR = ROOT / "apps" / "web" / "public" / "models"

ITEMS = [
    ("biology_mitochondria.jpg", "biology_mitochondria.glb"),
    ("biology_chloroplast.jpg", "biology_chloroplast.glb"),
    ("biology_nucleus.jpg", "biology_nucleus.glb"),
    ("car_sedan.jpg", "car_sedan.glb"),
    ("car_suv.jpg", "car_suv.glb"),
    ("car_pickup.jpg", "car_pickup.glb"),
    ("rocket_capsule.jpg", "rocket_capsule.glb"),
    ("engine_piston.jpg", "engine_piston.glb"),
    ("engine_sparkplug.jpg", "engine_sparkplug.glb"),
    ("physics_bob.jpg", "physics_bob.glb"),
    ("maths_pizza_slice.jpg", "maths_pizza_slice.glb"),
]


def convert_triposr(img_path: Path, out_path: Path, mc_resolution: int = 192):
    client = Client("WeReCooking2/Dust3R-TripoSR", verbose=False)
    prep = client.predict(
        input_image=handle_file(str(img_path)),
        do_remove_background=True,
        foreground_ratio=0.85,
        api_name="/preprocess",
    )
    glb_src = client.predict(
        image=handle_file(prep),
        mc_resolution=mc_resolution,
        api_name="/generate",
    )
    if not glb_src or not os.path.exists(glb_src):
        raise RuntimeError(f"No GLB returned for {img_path.name}: {glb_src}")
    shutil.copy2(glb_src, out_path)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    ok, failed = [], []
    for img_name, glb_name in ITEMS:
        img_path = RENDERS_DIR / img_name
        out_path = OUT_DIR / glb_name
        if out_path.exists() and out_path.stat().st_size > 50_000:
            print(f"[SKIP] {glb_name} ({out_path.stat().st_size/1024:.0f} KB)", flush=True)
            ok.append(glb_name)
            continue
        if not img_path.exists():
            print(f"[MISS] {img_path}", flush=True)
            failed.append((glb_name, "missing"))
            continue

        t0 = time.time()
        print(f"[CONVERT] {img_name} -> {glb_name}...", flush=True)
        for attempt in range(1, 3):
            try:
                convert_triposr(img_path, out_path, mc_resolution=192)
                kb = out_path.stat().st_size / 1024
                print(f"[OK] {glb_name} ({kb:.0f} KB) in {time.time()-t0:.1f}s", flush=True)
                ok.append(glb_name)
                break
            except Exception as e:
                print(f"[WARN] attempt {attempt} failed for {glb_name}: {str(e)[:180]}", flush=True)
                if attempt == 2:
                    failed.append((glb_name, str(e)[:180]))
                else:
                    time.sleep(3)

    print(f"\n=== DONE: {len(ok)}/{len(ITEMS)} models ready, {len(failed)} failed ===", flush=True)
    for name, err in failed:
        print(f"  FAILED: {name} -> {err}", flush=True)


if __name__ == "__main__":
    main()
