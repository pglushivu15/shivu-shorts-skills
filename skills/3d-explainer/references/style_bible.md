# Style Bible — Low-Poly Night Documentary 3D Short

Extracted from the reference MH370-style vertical documentary Short (`89.4 s`, `9:16`, `24 fps`).

---

## 1. Core Look & Feel
- **Genre:** Stylized matte **low-poly 3D CGI** (Fern / Neo / Hoog / Lemmino Shorts aesthetic).
- **Characters vs. Machines:**
  - Humans: faceted low-poly (`flatShading: true`), simple geometric faces (no photoreal eyes/wrinkles), clean uniform color blocks, matte fabric (`roughness: 0.85`).
  - Aircraft / Vehicles / Props: cleaner smooth-shaded primitives with subtle painted stripes, panel details, and controlled specular (`roughness: 0.35–0.5`, `metalness: 0.1–0.4`).
- **Never:** photoreal skin, cartoon outlines, noisy textures, or flat 2D slides masquerading as 3D.

---

## 2. Color Palette (Night Documentary Mood)

| Role | Hex | Usage |
|---|---|---|
| Deep zenith night sky | `#071636` → `#0d2552` | Starry exterior sky top |
| Horizon night mist | `#1b3d6e` → `#2d5885` | Cloud deck edge, atmospheric fog |
| Ocean surface base | `#0a2647` / `#133b66` | Moonlit sea waves (with bright `#b9d7f5` specular glints) |
| Terrain landmass (map) | `#284a34` / `#3e633b` | Low-poly faceted hills/mountains |
| City lights cluster | `#ffd479` / `#ffaa33` | Additive glowing dot clusters on maps |
| ATC / control room walls | `#0d2745` (KL) / `#193b26` (VN) | Distinct color identity per location! |
| Radar screen phosphor | `#39ff88` / `#0a291a` | Radar grid, sweep, target track |
| Alert / target / transponder | `#ff6b35` / `#ff922b` | Dashed lock rings, `TRANSPONDER`, airspace wall |
| X-ray hull shell | `#2d8cff` (opacity `0.22–0.32`) | Translucent aircraft cutaway |
| Flight trail / active pin | `#5ce1ff` / `#d8f8ff` | Glowing ribbon behind moving aircraft |
| Signal wave arcs | `#ffd166` | Concentric radio/radar arcs |
| Crisp UI / 3D label text | `#f4f8ff` | High-contrast bold sans-serif |

---

## 3. Lighting & Atmosphere Recipe

1. **Three-point moody night rig:**
   - **Key light (moonlight / overhead fixture):** cool blue-white (`#c8dcff` or warm `#ffe2b5` inside cockpits/rooms), intensity `1.4–2.0`, soft shadow map `2048×2048`.
   - **Rim light (silhouette separation):** cyan-blue (`#66c8ff`), intensity `0.9–1.2`, positioned behind subject so dark low-poly figures pop clearly off navy backgrounds.
   - **Fill / hemisphere light:** sky `#3a5f8c` / ground `#101b29`, intensity `0.45–0.75`. Never leave shadows pure `#000000`.
2. **Fog:** `THREE.FogExp2(hex, 0.012–0.028)` matching the shot's horizon color.
3. **Fake Bloom / Glow Sprites:** Since standard `WebGLRenderer` without post-processing avoids SwiftShader glitches, fake rich cinematic bloom using **additive radial-gradient `THREE.Sprite`s** (`AdditiveBlending`, `depthWrite: false`) placed on:
   - Airport floodlights, runway lights, landing beams, jet exhausts
   - Cockpit panel LEDs & overhead indicator glows
   - Buoy beacon lights, radar tower warning beacons
   - Map city light hubs & pulsing pin cores
4. **Lens Finish (2D Composite Pass):**
   - Soft **corner vignette** (`rgba(3,8,18,0.52)` edge fade) on every shot.
   - Subtle contrast boost & filmic grain (optional `2–3%` alpha) so frames feel like rendered Blender/UE5 cinema rather than raw WebGL.

---

## 4. Camera Grammar & Pacing

- **Cadence:** `24 fps` (cinematic documentary feel).
- **Shot length:** `3.0–5.5 s` per shot (hook shots `2.5–4.0 s`; complex X-ray or map beats up to `7–8 s` only if camera continues revealing new info).
- **Camera moves (always smooth `easeIO` or gentle constant drift, never jerky):**
  1. **Establishing cruise:** wide side-3/4 follow camera slightly ahead/below wings.
  2. **Cockpit interior:** rear-center looking up at illuminated overhead switches, then gentle dolly-in toward the speaking pilot.
  3. **ATC radar zoom:** behind controller's shoulder → push straight into the radar screen until screen fills frame.
  4. **Bank / turn drama:** aircraft banks `28–38°` right/left while camera tracks and gently rolls `3–6°`.
  5. **3D map flyover:** elevated oblique chase (`35–48°` pitch) tracking the glowing flight trail toward extruded 3D country/city labels.
  6. **X-ray cutaway reveal:** start tight on internal highlighted box (`TRANSPONDER 2157`), then **pull back smoothly** to reveal the entire translucent fuselage and radiating signal arcs.
  7. **Low-angle hero takeoff:** camera near runway centerline looking slightly up as landing lights flare over the lens.
- **No static shots:** even a talking-head cockpit shot has subtle breathing drift, head turn, cloud parallax, or twinkling lights.

---

## 5. Typography & On-Screen UI Rules

- **Safe zone (`1080×1920`):** Keep essential text inside `x: 80–1000`, `y: 220–1480` (clear of Reels/Shorts top headers & bottom caption/button bars).
- **3D world labels (maps, wall signs):** Clean bold geometric sans-serif (`Inter`, `Segoe UI`, `Arial`), ALL CAPS, tight tracking, crisp shadow or dark outline so labels read effortlessly against water or walls.
- **HUD numbers & callsigns:** Monospace or tabular figures (`Consolas`, `Courier New`, `monospace`) for radar tags (`MAS370`, `350 471`, `2157`), digital clocks (`00:21`), and telemetry.
- **Visual distinction between rooms:** Give every real-world location a distinct wall tint + flag/sign + clock (e.g., Kuala Lumpur = blue walls; Ho Chi Minh = olive-green walls + flag) so viewers recognize cuts instantly without reading subtitles.

---

## 6. Audio DNA

- **Narration:** Deep, calm, dramatic storytelling voice (Hinglish or English, crisp consonants, short punchy pauses before twists).
- **Bed:** Low atmospheric drone / subtle heartbeat-style suspense pulse under the narration.
- **Synced SFX (sparse, one at a time):**
  - Low jet engine / cabin rumble on exterior/cockpit shots
  - Soft crisp radar ping on screen blips/zooms
  - Muted bass boom or filtered whoosh on major reveals (blip vanish, X-ray transition, airspace border crossing)
  - Subtle relay click when a device turns off
- **Master target:** `-14 LUFS`, true peak `-1.5 dBTP`.
