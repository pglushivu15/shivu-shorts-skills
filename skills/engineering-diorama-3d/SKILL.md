---
name: engineering-diorama-3d
description: >-
  Creates deterministic 9:16 (1080x1920, 24fps) stylized industrial-engineering
  3D diorama explainer Shorts/Reels in Three.js 0.186.1 rendered via headless
  Chrome (SwiftShader) and FFmpeg. Features bright hazy-daylight lighting with
  deep grounded shadows, weathered concrete aprons, beveled safety-orange/teal/charcoal
  modular machinery, painterly alpine foliage, pixel-locked 3D-to-2D holographic
  callouts and black-outlined motion arrows, chunky Poppins-ExtraBold captions,
  and offline Web Audio SFX. Use when the user asks to make a daylight 3D
  engineering explainer, mechanical "how does X work" diorama Short/Reel, civil
  or industrial mechanism breakdown, or a video in the engineering diorama style.
---

# Stylized Engineering Diorama 3D Skill (`engineering-diorama-3d`)

Produces crisp, bright hazy-daylight 3D engineering-explainer Shorts (`1080×1920`, 9:16, `24 fps`) using **Three.js `0.186.1` (ESM)** + procedural Canvas PBR textures + pixel-locked 2D HUD/caption compositing + headless Chrome (`SwiftShader`) + FFmpeg + offline Web Audio SFX.

> **Style-Only Rule:** Copy the *visual craft* (daylight/shadow ratio, palette, beveled modular hardware, weathered concrete, painterly foliage, holographic callouts, chunky captions) — **always build an original subject and story** for the user's topic. Never reuse characters, vehicles, or logos from reference videos.

---

## Mandatory Read Before Building

Read [references/style_blueprint.md](./references/style_blueprint.md) (especially **Section 12 — Verified `v2` Production Calibrations**) for the exact measured hex palette, lighting ratios, material roughness/clearcoat specs, foliage card technique, overlay stroke weights, and caption rules.

---

## Toolchain Paths (Windows Machine)

- **Node.js:** `node`
- **Renderer (`render.mjs`):** Auto-resolves local Three.js (`0.186.1`), `puppeteer-core`, Chrome/Edge, bundled `Poppins-ExtraBold.ttf`, and FFmpeg (WinGet `Gyan.FFmpeg` or `PATH`). Override any path via `THREE_PATH`, `PUPPETEER_PATH`, `CHROME_PATH`, or `FFMPEG_PATH`.
- **Important:** `render.mjs` runs an in-process Node HTTP server (`127.0.0.1:0`) so Three.js ES module imports work offline with zero CORS issues.

---

## End-to-End Production Workflow

### 1. Plan Script & Beat Sheet
Break the explanation into `3–5 s` mechanical beats (`10–18` beats for a `45–75 s` Short):
- For every beat define: `id`, `start`, `end`, `narration`, `camera_path` (`3/4 isometric`, `overhead plan`, or `low mechanical closeup`), `animated_parts` (pistons, gates, gears, valves, cranes, fluid gates — **no static stills**), `overlays` (black-outlined cyan/gold/coral arrows, glowing leader + hollow dot `○`, perimeter strip, amber lock arcs), `caption` (Mode A cyan uppercase callout, Mode B coral alert callout, or Mode C white sentence-case with optional highlighted word), and `sfx_cue`.
- If a voiceover MP3/WAV exists, probe its exact duration with `ffprobe` and align beat boundaries to speech phrasing.

### 2. Scaffold a Standalone Project
Run [scripts/scaffold.mjs](./scripts/scaffold.mjs):
```powershell
node ".agents\skills\engineering-diorama-3d\scripts\scaffold.mjs" "<project_dir>"
```
Creates:
```text
<project_dir>/
├── 05_Audio/
├── 07_Export/
└── 06_Edit/diorama_3d/
    ├── index.html             # Three.js 0.186.1 ESM import map + Poppins-ExtraBold
    ├── fonts/Poppins-ExtraBold.ttf
    ├── lib/sound.js           # Offline Web Audio SFX synthesis kit
    ├── src/engine.js          # Calibrated v2 daylight rig, AgX tone mapping, PBR material presets & easing
    ├── src/textures.js        # Procedural PBR maps (concrete, deck, steel, leaf clusters, pine fronds, PMREM sky)
    ├── src/geometry_kits.js   # Modular 3D corrugated walls, roofs, hydraulic rams, clamps, valves, drains, trees, mountains
    ├── src/overlays.js        # 3D-to-2D projected arrows, glowing leaders/dots, perimeter strips, lock arcs, captions
    ├── src/scenes.js          # Your shots & deterministic window.seek(t) animation loop
    ├── src/sound_score.js     # Synced offline Web Audio SFX cues
    └── render.mjs             # Headless Chrome SwiftShader -> PNG keyframes / H.264 MP4 + effects.wav
```

### 3. Build Scenes (`src/scenes.js`) & Audio (`src/sound_score.js`)
- Start from `createDioramaEngine()` and `createPaletteMaterials()` in `src/engine.js` so the calibrated `v2` daylight-to-shadow ratio (`keySun = 2.95`, `hemiFill = 0.68`, `environmentIntensity = 0.42`, `AgXToneMapping`) and surface tactility are locked in from frame 1.
- Reuse modular builders from `src/geometry_kits.js` (`createCorrugatedPanel`, `createStandingSeamRoof`, `createHydraulicRam`, `createSealClampBlock`, `createNotchedDrainChannel`, `createDeciduousTree`, `createFacetedPineTree`, `createMountainRidge`) and compose custom hero mechanisms with `RoundedBoxGeometry` / beveled `ExtrudeGeometry` + `MeshPhysicalMaterial` (`clearcoat: 0.72` for hero painted casings).
- **Hard Rules:**
  - Every shot needs **continuous smooth 3D camera motion** AND **visible mechanical animation**.
  - Group each distinct shot/set in its own `THREE.Group` and toggle `.visible` cleanly inside `window.seek(t)`.
  - Place **under-deck & base contact-AO quads** (`makeAOQuad`) beneath heavy foundations and overhangs so machinery sits with real physical weight.
  - Project every 2D overlay anchor (`projectToScreen`) dynamically from live 3D world coordinates inside `seek(t)` so arrows, leader dots, and lock arcs never drift during camera moves.
  - Keep captions clear of top `14%` and bottom `22%` mobile safe zones (primary upper-third anchor: `24–27% Y`).
  - **Brand Outro CTA (Mandatory Default):** Always display **`FOLLOW BETTER EXPLAINER`** via `drawFollowCTA(ctx, W * 0.5, 1465)` during the closing beat (last `4–6 s`) of every video, unless the user explicitly asks to omit or replace it.

### 4. Visual Smoke Test (Mandatory Before Full Render)
Capture one keyframe per beat (plus transition moments) into `debug/`:
```powershell
node "<project_dir>\06_Edit\diorama_3d\render.mjs" test 0.5 2.0 4.5 7.0
```
Inspect **every PNG** with `read_file` and confirm:
- `errors: []` (zero JS, WebGL, or network errors).
- Deep, grounded cast shadows under elevated structures (not flat ambient wash).
- Clear 6-band vertical separation (sky/mountains → soft painterly trees → corrugated industrial backdrop → beveled hero mechanism → weathered concrete apron).
- Zero overlap between captions, arrows, leader lines, and lock arcs.
- Closing beat clearly displays the **`FOLLOW BETTER EXPLAINER`** CTA badge inside the mobile safe zone.

Fix any visual flaw and re-run `test` before encoding video.

### 5. Full Render & Audio Master
```powershell
# Renders 1080x1920 H.264 MP4 + 05_Audio/effects.wav at 24 fps
node "<project_dir>\06_Edit\diorama_3d\render.mjs" full 24
```
If mixing a voiceover (`voiceover.mp3`) with `05_Audio/effects.wav`, normalize to `-14 LUFS`:
```powershell
ffmpeg `
  -y -i "<video_only.mp4>" -i "<voiceover.mp3>" -i "<effects.wav>" `
  -filter_complex "[1:a]volume=1.0[vo];[2:a]volume=0.45[fx];[vo][fx]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-14:TP=-1.5:LRA=11[a]" `
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "<final_9x16.mp4>"
```
Without a voiceover, mux `effects.wav` directly onto the video-only MP4 with `-c:v copy -c:a aac -b:a 192k -shortest`.

### 6. Final Verification Gate
1. Probe the final MP4 with `ffprobe` to verify `1080×1920`, `24` fps, `h264` (`yuv420p`), expected duration, and valid AAC audio.
2. Extract 2–3 spot frames from the final MP4 and inspect with `read_file` to verify zero black/frozen frames or sync drift.
