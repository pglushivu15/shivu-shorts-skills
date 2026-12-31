---
name: 3d-explainer
description: >-
  Creates deterministic, low-poly 3D documentary explainer Shorts (9:16, 1080x1920,
  24/30 fps) in the exact moody night-lit Fern/Neo/Hoog CGI style using Three.js WebGL
  rendered via headless Chrome (SwiftShader) composited with crisp 2D Canvas HUD overlays
  (radar sweeps, target callouts, digital clocks, telemetry, vignettes), offline Web Audio
  SFX, and FFmpeg encoding. Use when the user asks to create a 3D explainer video,
  3D documentary Short/Reel, low-poly 3D mystery/aviation/history/science animation,
  3D map flyover, X-ray cutaway explainer, or "ditto same 3D style" video.
---

# 3D Documentary Explainer Skill (`3d-explainer`)

## Engine Chosen for This Machine

- **Primary engine (zero extra installs):** `Three.js` (bundled locally in [resources/lib/three.min.js](./resources/lib/three.min.js)) + offscreen WebGL composited onto a `1080×1920` 2D `<canvas>` + headless **Google Chrome** (`--use-gl=angle --use-angle=swiftshader --enable-webgl`) + **FFmpeg** H.264 encoder + bundled offline **Web Audio SFX** ([resources/lib/sound.js](./resources/lib/sound.js)).
- **Why offscreen WebGL + 2D Canvas composite?** Every frame is rendered **deterministically** via `window.seek(t)` with:
  1. True 3D low-poly geometry, lighting, shadows, fog, bloom sprites, animated props, and moving cameras.
  2. Razor-sharp 2D HUD overlays (radar sweeps, `MAS370`-style target callouts, clocks, glowing borders, subtitles) drawn directly on top in the exact same frame—zero sync drift, zero garbled AI text.
- **Note on Node.js path:** If `node` is not on `PATH` in PowerShell, invoke:
  `node`
- **Optional HyperFrames / Blender paths:**
  - To wrap scenes with HyperFrames typography or audio editing, export the video-only MP4 and composite in `ytb-edit-kit`.
  - If Blender is installed later, see [references/blender_upgrade.md](./references/blender_upgrade.md) for the `bpy` + EEVEE Next upgrade path.

> **Important Three.js API version note:** The bundled `three.min.js` uses legacy encoding constants (`THREE.sRGBEncoding`, `renderer.outputEncoding`, `texture.encoding`). Always use `outputEncoding` / `encoding`—never `outputColorSpace` / `colorSpace`—and wrap hex material colors with `EXPLAINER3D.cLin(0xRRGGBB)` (which calls `.convertSRGBToLinear()`) so orange, gold, green, and deep navy stay vivid instead of gamma-washed.

---

## Mandatory Read-Before-Building

1. Read [references/style_bible.md](./references/style_bible.md) for the exact visual DNA (palette, lighting, faceted low-poly proportions, bloom/glow, camera language, pacing, audio mix).
2. Read [references/building_blocks.md](./references/building_blocks.md) when authoring scenes that need cockpits, ATC rooms, 3D relief maps, glowing airspace walls, X-ray fuselage cutaways, ocean buoys, rotating radar towers, or low-poly characters.

---

## End-to-End Workflow

### 1. Plan Script & Beat Sheet (Before Writing Code)
Break the story into timed beats (~3–5 seconds per shot, average ~4.5 s; 15–22 beats for a 60–90 s Short):
- Record for every beat: `id`, `start` (s), `end` (s), `narration_line`, `scene_type` (exterior, interior, map, xray, radar_ui, prop_closeup), `camera_move` (push-in, orbit, bank-follow, crane, top-down), `key_animation` (what physically moves in 3D), `hud_overlay` (exact text/callouts/numbers), and `sfx_cue`.
- **Verify every real fact, date, callsign, and number** before putting text on screen.
- If a voiceover exists, get exact word timestamps first (`ffprobe` for total duration; align shot cuts to sentence onsets).

### 2. Scaffold the Project
Run the scaffold script to create a standalone 3D project folder:
```powershell
node ".agents\skills\3d-explainer\scripts\scaffold.mjs" "<project_dir>"
```
This creates:
```text
<project_dir>/
├── 05_Audio/
├── 06_Edit/explainer_3d/
│   ├── lib/three.min.js
│   ├── lib/sound.js
│   ├── src/engine_3d.js        # Reusable 3D kit + 2D HUD helpers
│   ├── src/scenes.js           # Your shot definitions & drawReel(vctx, t)
│   ├── src/sound_score.js      # Synced offline SFX score
│   ├── src/runner_9x16.js      # Exposes window.seek(t) & window.READY
│   ├── shell_9x16.html
│   └── render.mjs              # Headless Chrome -> FFmpeg + effects.wav renderer
└── 07_Export/
```

### 3. Build Scenes (`src/scenes.js`) & SFX (`src/sound_score.js`)
- Reuse helpers from `window.EXPLAINER3D` (`src/engine_3d.js`):
  - `makeSkyTex`, `createStarfield`, `createGlowSprite`, `createLowPolyHuman`
  - `createOceanPlane`, `updateOceanPlane`
  - `createReliefMap`, `createFlightTrail`, `createAirspaceWall`, `createMapPin`, `createPulseRings`
  - `createXRayHull`, `createSignalArcs`, `createRadarTower`, `createLabelPlane`
  - `drawRadarHUD`, `drawCalloutBox`, `drawDigitalClock`, `drawVignette`, `drawSafeTitle`
- **Hard animation rules:**
  - Every shot must have **continuous 3D camera motion** AND **at least one animated 3D object** (no static stills).
  - Use **faceted shading** (`flatShading: true`) on low-poly characters/terrain/rocks; smooth shading with subtle specular on machined hulls, glass, and metallic props.
  - Keep **one dedicated `THREE.Group` per scene/set** and toggle `.visible = true/false` per shot so assets never leak across shots and render stays fast on SwiftShader.
  - Place **no critical text** in the top 10% or bottom 22% of the `1080×1920` frame (safe from Reels/Shorts UI chrome).
- **Audio (`src/sound_score.js`):**
  - Schedule ambient beds (jet hum, ocean wind, control room hum), reveal booms/whooshes, radar pings, and subtle suspense pulse aligned to shot timestamps.

### 4. Visual Smoke Test (ALWAYS Before Full Render)
Capture one keyframe per shot (plus transition frames) to `debug/`:
```powershell
node "<project_dir>\06_Edit\explainer_3d\render.mjs" test 0.5 3.5 7.0 12.0 ...
```
Inspect **every single PNG** with `read_file` and verify:
- `errors: []` (zero JS/WebGL console errors)
- Framing keeps subject centered in the `9:16` safe zone (nothing clipped at sides)
- Readable, crisp 3D labels & 2D HUD text with zero overlap
- Mood, contrast, bloom glows, fog, and shadow depth match [references/style_bible.md](./references/style_bible.md)
- Faceted geometry reads cleanly (not pitch black, not blown-out white)

Fix any visual flaw and re-run `test` for the affected timestamps before full render.

### 5. Full Render & Master
```powershell
# Renders video-only H.264 MP4 + 05_Audio/effects.wav at 24 fps (matches documentary film feel)
node "<project_dir>\06_Edit\explainer_3d\render.mjs" full 24
```
Then mix voiceover (if provided) + `effects.wav` + optional music bed and normalize to `-14 LUFS`:
```powershell
# With voiceover (ducks SFX slightly under speech)
ffmpeg -y -i "<video_only.mp4>" -i "<voiceover.mp3>" -i "<effects.wav>" `
  -filter_complex "[1:a]volume=1.0[vo];[2:a]volume=0.45[fx];[vo][fx]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-14:TP=-1.5:LRA=11[a]" `
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "<final_9x16.mp4>"
```

### 6. Final Verification Gate
Before handing off any rendered video:
1. Run `ffprobe` to verify exact resolution (`1080×1920`), fps (`24` or `30`), duration, video codec (`h264`/`yuv420p`), and audio stream.
2. Extract spot frames from the final MP4 with `ffmpeg` or inspect with `read_file` to confirm smooth playback, audio sync, and zero black/frozen frames.
3. Report exact output path, duration, frame count, and any warnings honestly.

---

## Troubleshooting

- **`puppeteer-core` not found:** Pass `PUPPETEER_PATH=<path-to-puppeteer-core>` or keep it resolved from the workspace (`your-project/06_Edit/shadow_puppet/node_modules/puppeteer-core`).
- **Chrome WebGL crashes / blank frames:** Ensure `--use-gl=angle --use-angle=swiftshader --enable-webgl --ignore-gpu-blocklist` flags are present (already configured in `render.mjs`) and avoid exceeding 2048×2048 shadow maps.
- **Slow render on CPU SwiftShader:** Render at `24 fps` (true cinematic documentary cadence, 20% faster than 30 fps), keep total poly count sensible (<80k tris active per shot), and disable heavy shadows on distant map/ocean shots.
