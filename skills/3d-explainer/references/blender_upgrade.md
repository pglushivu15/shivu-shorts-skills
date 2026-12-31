# Optional Blender (`bpy`) Upgrade Path

If you later install **Blender 4.x+** (for even richer global illumination, volumetric clouds, Cycles/EEVEE Next bloom, and imported Sketchfab/Tripo/Mint `.glb` assets), pair this skill with a headless `bpy` script:

1. Check install: `blender --version` (typically `C:\Program Files\Blender Foundation\Blender 4.x\blender.exe`).
2. Author scenes in Python (`build_scene.py`) using `bpy.ops` + procedural materials (`Principled BSDF`, `Emission`, `Glass BSDF` for X-ray shells) and import `.glb` models via `bpy.ops.import_scene.gltf(filepath=...)`.
3. Configure vertical render:
   - `scene.render.resolution_x = 1080`
   - `scene.render.resolution_y = 1920`
   - `scene.render.fps = 24`
   - `scene.render.engine = 'BLENDER_EEVEE_NEXT'`
   - Enable compositor **Glare (Fog Glow)** node for natural cinematic bloom on radar lights, cockpit switches, and map trails.
4. Render headlessly:
   ```powershell
   blender --background --python build_scene.py --render-anim
   ```
5. Composite crisp 2D radar HUDs, digital clocks, and audio muxing with **FFmpeg** (or `ytb-edit-kit` / HyperFrames).

Until Blender is installed, the bundled **Three.js + headless Chrome + FFmpeg** engine in this skill runs immediately with zero extra downloads.
