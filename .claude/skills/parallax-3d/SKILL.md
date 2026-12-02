---
name: parallax-3d
description: 2.5D/3D parallax from stills or gameplay frames – layered depth, camera push through layers, "photo comes alive". Use for "Parallax", "3D-Effekt", "räumliche Tiefe", depth layers, still image animation.
---

# 3D-Parallax

## Prinzip
Mehrere Ebenen bewegen sich unterschiedlich stark: hinten wenig, vorne viel. `ParallaxLayer` (src/camera/Parallax.tsx) mit `depth` 0…1.

```tsx
<CameraRig zoom={[1, 1.15]}>
  <ParallaxLayer depth={0.15}><Img src={staticFile('assets/images/bg.jpg')} /></ParallaxLayer>
  <ParallaxLayer depth={0.5}><Img src={staticFile('assets/images/subject-cutout.png')} /></ParallaxLayer>
  <ParallaxLayer depth={1}><Particles /></ParallaxLayer>
</CameraRig>
```

## Ebenen gewinnen (kostenlos)
0. **Automatisch (empfohlen):** `python tools/segment.py still.png out` → `out.fg.png` (freigestellt), `out.bg.png` (Clean Plate), `out.mask.png`. BiRefNet-lite (MIT) via onnxruntime, ~25 s CPU. Darstellung: `src/camera/LayerSplit.tsx`.
1. Standbild aus Gameplay: `ffmpeg -ss <t> -i clip.proxy.mp4 -frames:v 1 public/assets/images/<name>.png`
2. Vordergrund freistellen: kostenlos mit `rembg` (pip, Modell via Hugging Face → nur in GitHub Actions oder Umgebung mit HF-Zugang) oder manuell per Maske (ImageMagick).
3. Hintergrund-Loch füllen: Ebene leicht vergrößern + weichzeichnen (`filter: blur(6px)`) – reicht bei kleinen Bewegungen.
4. Zusätzliche Tiefe: Nebel-/Licht-Ebene (`GradientField` mit niedriger Intensität, `mixBlendMode: 'screen'`).

## Regeln
- Bewegung klein halten (travelX 80–200 px), sonst sieht man Kanten.
- Immer zusammen mit leichter Kamerafahrt (`CameraRig`), Easing `sine` oder `cinematic`.
- Dauer 2–4 s pro Parallax-Shot.
