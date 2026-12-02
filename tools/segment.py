#!/usr/bin/env python3
"""Foreground cut-out (person/subject) for parallax & layer-split effects.

Model: BiRefNet-lite ONNX (MIT license, onnx-community/BiRefNet_lite-ONNX on Hugging Face),
run with onnxruntime on CPU – no torch needed. Downloads the model once to .cache/models/.

  python tools/segment.py in.png out_prefix [--threshold 0.5] [--feather 2]
  → out_prefix.fg.png (RGBA cut-out), out_prefix.mask.png (8-bit matte), out_prefix.bg.png (subject removed, inpainted blur)
"""
import argparse, os, urllib.request, pathlib
import numpy as np
from PIL import Image, ImageFilter

URL = "https://huggingface.co/onnx-community/BiRefNet_lite-ONNX/resolve/main/onnx/model.onnx"
CACHE = pathlib.Path(os.environ.get("MODEL_CACHE", ".cache/models")); CACHE.mkdir(parents=True, exist_ok=True)
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32); STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)

def model_path():
    p = CACHE / "birefnet_lite.onnx"
    if not p.exists():
        print("downloading", URL); urllib.request.urlretrieve(URL, p)
    return str(p)

def matte(img: Image.Image) -> np.ndarray:
    import onnxruntime as ort
    sess = ort.InferenceSession(model_path(), providers=["CPUExecutionProvider"])
    x = np.asarray(img.convert("RGB").resize((1024, 1024), Image.BILINEAR), dtype=np.float32) / 255.0
    x = ((x - MEAN) / STD).transpose(2, 0, 1)[None]
    out = sess.run(None, {sess.get_inputs()[0].name: x})[-1][0, 0]
    m = 1 / (1 + np.exp(-out))
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize(img.size, Image.BILINEAR), dtype=np.float32) / 255.0

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("inp"); ap.add_argument("out")
    ap.add_argument("--threshold", type=float, default=0.0, help="hard cut below this (0 = soft matte)")
    ap.add_argument("--feather", type=float, default=1.5); a = ap.parse_args()
    img = Image.open(a.inp).convert("RGB"); m = matte(img)
    if a.threshold > 0: m = np.where(m < a.threshold, 0, m)
    mimg = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(a.feather))
    mimg.save(f"{a.out}.mask.png")
    fg = img.copy(); fg.putalpha(mimg); fg.save(f"{a.out}.fg.png")
    # Clean plate approximation: dilate mask, fill with heavy blur of surroundings (good enough under parallax)
    big = mimg.filter(ImageFilter.MaxFilter(31)).filter(ImageFilter.GaussianBlur(12))
    blur = img.filter(ImageFilter.GaussianBlur(40))
    bg = Image.composite(blur, img, big); bg.save(f"{a.out}.bg.png")
    cov = float((np.asarray(mimg) > 128).mean())
    print(f"saved {a.out}.fg.png / .mask.png / .bg.png  (subject covers {cov:.0%} of the frame)")

if __name__ == "__main__":
    main()
