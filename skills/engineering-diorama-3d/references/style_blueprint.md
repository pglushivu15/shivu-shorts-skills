# Industrial Engineering Diorama — Quantitative Style Blueprint

> **Purpose:** Complete, quantitative visual specification extracted from 24 frames (`ref_00_5s.png` – `ref_72_2s.png`, 478×850 @ 24fps, 9:16 vertical) of the reference 3D engineering-explainer style, engineered for deterministic Three.js WebGL + 2D Canvas compositing at **1080×1920**.
> **Core Rule:** **STYLE TRANSFER ONLY.** Every color, material, lighting ratio, bevel proportion, camera lens, foliage shape, overlay graphic, and caption parameter below defines the *visual language* — NEVER reuse reference vehicles, trains, tracks, stories, brands, or logos.

---

## 1. Overall Aesthetic & Visual DNA

- **Archetype:** **Tactile Stylized Industrial-Engineering Miniature Diorama** (high-craft soft-daylight CGI explainer — think architectural scale-model precision meets clean broadcast motion-graphics).
- **What it IS:**
  - Bright, slightly hazy open-air daylight over a clean industrial/civil-engineering test site nestled against misty alpine pines and meadow hills.
  - Chunky, beveled, toy-like-yet-credible heavy mechanical hardware with rich surface micro-variation (weathered poured concrete slabs, mottled worn decking, powder-coated satin paint, brushed steel shafts, corrugated ribbed cladding).
  - Soft, sky-filled shadows with strong local contact ambient occlusion under heavy assemblies so objects feel weighty and grounded without dark moody contrast.
  - High-clarity diagrammatic motion graphics floating over the 3D scene: crisp black-outlined pastel vector motion arrows, thin glowing leader callouts terminating in hollow circular target dots, and subtle 3D-aligned cyan/amber holographic edge strips.
- **What it is NOT (Strict Anti-Patterns):**
  - **NOT** dark moody night-lit / cyberpunk / Fern-noir (no dark blue voids, no neon grid floors, no heavy vignettes).
  - **NOT** flat untextured low-poly / cel-shaded toon (every surface has subtle mottled tonal wear, slab grooves, seam lines, or brushed grain).
  - **NOT** noisy grungy photorealism (clean color blocking, exaggerated chunky bevels, stylized tiered pine conifers, readable silhouette separation at phone scale).
  - **NOT** oversaturated candy plastic (meadow grass is dry olive-sage, concrete is warm taupe-grey, sky is hazy overcast silver-blue, captions are soft pastel ice-cyan and coral-salmon).

---

## 2. Exact Measured Color Palette (sRGB Hex)

All values were pixel-sampled (median + quartile ranges) directly from `references/frames/`. Use `THREE.SRGBColorSpace` for all albedo/canvas textures and renderer output (`renderer.outputColorSpace = THREE.SRGBColorSpace`).

### 2.1 Environment, Sky & Landscape

| Role | Measured Hex (Lit / Mid) | Shadow / Variant Hex | Usage & Notes |
|---|---|---|---|
| **Daylight Sky Zenith** | `#C5C7CC` | `#D4D8DC` (horizon mist) | Soft hazy overcast daylight — never saturated cartoon blue |
| **Far Misty Mountain Ridge** | `#94A1AB` | `#8998A1` | Heavy atmospheric desaturation; blends into sky fog |
| **Mid-Far Mountain Ridge** | `#7F919B` | `#788B88` | Cool sage-slate blue-grey silhouette layer |
| **Near-Mid Mountain Foothills** | `#728482` | `#697C6C` | Subtle green tint re-entering through distance haze |
| **Meadow Grass (Sunlit)** | `#8E9360` | `#858753` (mid) | Warm dry olive-sage turf — NOT emerald green |
| **Meadow Grass (Cast Shadow)** | `#707345` | `#696D3E` | ~18–22% luminance dip; retains warm-olive chroma |
| **Faceted Pine Conifers** | `#2E3C28` | `#24321E` (inner) / `#46563E` (tips) | Deep muted dark-spruce; low saturation |
| **Deciduous Foliage Clusters** | `#3A4B18` | `#28370C` (shadow) / `#556826` (top) | Warmer olive-moss clustered canopies |
| **Tree Trunks & Fence Posts** | `#524334` | `#3B2F24` | Matte weathered timber |

### 2.2 Ground, Concrete & Decking

| Role | Measured Hex (Lit / Mid) | Shadow / Variant Hex | Usage & Notes |
|---|---|---|---|
| **Concrete Apron (Sunlit)** | `#9B9591` | `#968F8C` – `#9F9895` | Warm dusty taupe-grey — critical warm tint vs sterile grey |
| **Concrete Apron (Mid / Shaded)** | `#847F7C` | `#7A736E` (cast shadow) | Soft sky-filled shadow (~22% darker than sunlit) |
| **Concrete Expansion Grooves** | `#4A4644` | `#2E2C2D` (deep slot) | Dark recessed seams dividing square/rectangular pour slabs |
| **Worn Deck / Roadway Surface** | `#6C6F73` | `#5F6062` (dark) / `#7D8185` (worn streaks) | Mottled cool-neutral charcoal-grey with longitudinal wear |
| **Painted Deck Edge Stripes** | `#D8D5CF` | `#BEB9B2` (scuffed) | Warm off-white safety lane/edge stripes |
| **Drainage / Guide Grate Blocks** | `#2B333B` | `#1C2127` (recess) | Deep blue-charcoal notched modular floor channel blocks |

### 2.3 Signature Industrial Hardware & Cladding

| Role | Measured Hex (Lit / Mid) | Shadow / Variant Hex | Usage & Notes |
|---|---|---|---|
| **Safety Orange (Primary Hero Accent)** | `#DF5A2B` | `#C84B1C` (mid) / `#E86B3E` (bevel highlight) | Signature warm industrial vermilion-orange (trusses, pylons, trim, doors) |
| **Industrial Teal Corrugated Cladding** | `#156F82` | `#0A5868` (rib shadow) / `#248194` (rib crest) | Hero architectural/industrial contrast color against safety orange |
| **Slate Steel-Blue Secondary Cladding** | `#354D5F` | `#273B46` (shaded) | Secondary industrial bay / structural panel tone |
| **Terracotta-Rust Metal Panel** | `#963A19` | `#7A2E12` | Alternate warm industrial corrugated housing |
| **Industrial Pine-Green Metal** | `#3A7C6B` | `#2B6153` | Optional tertiary industrial cladding variant |
| **Charcoal Structural Steel / Chassis** | `#2F3A44` | `#222930` (deep) / `#43505C` (bevel edge) | Cool blue-charcoal I-beams, frames, bases, housings |
| **Cream-White Molded Bumpers / Trim** | `#CFC8C2` | `#BEB7B0` (side) / `#DFDAD4` (top) | Warm industrial off-white bumper blocks & reflective dashes |
| **Matte Cool-Grey Standing-Seam Roof** | `#9DA4AC` | `#848C95` | Clean neutral-cool corrugated roof metal |
| **Brushed Machined Steel / Rods / Bolts** | `#8B959A` | `#6D7A7F` (mid) / `#B8C2C7` (specular) | Hydraulic piston rods, axles, cables, hex bolts, washers |
| **Warm Amber-Gold Hydraulic Shaft** | `#E6B480` | `#CC9760` | Occasional anodized brass/amber tie-rod accent (`ref_24_2s`) |

### 2.4 Holographic Overlays, Arrows & Captions

| Role | Exact Measured Hex | Stroke / Glow Spec | Usage |
|---|---|---|---|
| **Cyan Caption Fill (Uppercase Callout)** | `#98E4F1` | Outline `#0B0E14`, hard drop `#07090D` | Primary callouts (`ROAD`, `OPEN BOTH DOORS`, `FOUR CABLES`) |
| **Coral-Salmon Caption Fill (Alert/Focus)** | `#F48F78` | Outline `#0B0E14`, hard drop `#07090D` | Emphasis / danger / highlight callouts (`PIECE OF ROAD`, `BACK THERE`) |
| **White Caption Fill (Narration)** | `#FDFCFE` | Outline `#0B0E14`, hard drop `#07090D` | Sentence-case running narration (`But your exit's`, `the two together`) |
| **Cyan Motion Arrow Fill** | `#8CCFE0` | Crisp solid black stroke `#0B1016` | Directional translation / lift / slide vectors |
| **Yellow-Gold Motion Arrow Fill** | `#E8BA40` | Crisp solid black stroke `#0B1016` | Primary trajectory / forward path vector |
| **Vermilion-Red Motion Arrow Fill** | `#DD5243` | Crisp solid black stroke `#0B1016` | Alert / distance / return-gap vector |
| **Holo Cyan Glow Core / Halo** | `#E2FAFF` core / `#6FD7EC` halo | Additive bloom + crisp 1.5px dark contrast edge on leader | Leader callout lines, active 3D perimeter edge strips, target dot |
| **Holo Amber Glow Core / Halo** | `#FFF0B8` core / `#EDB84A` halo | Additive bloom; arcs also get thin dark outline `#14120C` | Cut planes, clamp/torque pulse arcs, zone footprints |
| **Holo Red Laser Core / Halo** | `#FFD4CC` core / `#EE543F` halo | Vertical/edge collision & limit scan beam | Clearance limit / impact plane indicators |

---

## 3. Lighting, Sky, Fog & Shadow Rig (Three.js Spec)

The single biggest visual differentiator of this style is **soft, sky-filled open daylight** with **grounded contact AO** (never harsh black shadows, never washed-out flat ambient).

### 3.1 Tone Mapping & Renderer
- `renderer.toneMapping = THREE.ACESFilmicToneMapping` (or `THREE.AgXToneMapping` if available in r162+ — AgX preserves `#DF5A2B` orange and `#156F82` teal chroma cleanly without clipping!).
- `renderer.toneMappingExposure = 1.08` (calibrate so sunlit concrete `#9B9591` lands at sRGB ~152–160, never blown out >185 and never muddy <125).
- `renderer.shadowMap.enabled = true`; `renderer.shadowMap.type = THREE.PCFSoftShadowMap` (with `2048×2048` shadow map tightly fitted to the visible hero diorama frustum, e.g., `left=-18, right=18, top=18, bottom=-18, near=1, far=80`!).
- **Shadow Bias:** `shadow.bias = -0.0004`, `shadow.normalBias = 0.025`, `shadow.radius = 3.5` (soft diffused overcast-sun penumbra!).

### 3.2 Procedural Daylight IBL Environment (`PMREMGenerator`)
- **MANDATORY:** Generate an offscreen procedural daylight sky-dome environment via `THREE.PMREMGenerator` and assign to `scene.environment` (`scene.environmentIntensity = 0.65`).
  - Upper hemisphere gradient: `#DCE4EC` (zenith) → `#E8ECEF` (horizon band).
  - Lower hemisphere ground bounce: `#7A776F` (warm concrete/earth bounce).
  - Subtle soft bright sun-disk spot in the upper-left quadrant matching key azimuth.
  - Why: Gives brushed steel hydraulic pistons, hex bolts, charcoal frames, and beveled orange edges realistic soft sky-specular reflections instead of looking flat plastic!

### 3.3 Exact Light Rig (Matching `ref_06_2s.png` Shadow Geometry)
- **Key Sun (`DirectionalLight`):**
  - Color: `#FFF5E6` (warm-neutral daylight — subtle warmth, not orange sunset)
  - Intensity: `1.95`
  - Direction: **Upper-left-front relative to camera** → in world space with camera at `(+X, +Y, +Z)` looking toward `(0, 1.5, 0)`, place key sun at `position.set(-14, 24, 16)` (Elevation **~48°**, Azimuth **~40° left of camera axis**). This casts clean diagonal shadows from elevated structures onto the concrete apron toward **lower-right-back** — matching `ref_06_2s.png`!
- **Sky-to-Ground Bounce Fill (`HemisphereLight`):**
  - Sky Color: `#C8D8E6` (cool misty daylight sky)
  - Ground Color: `#877F72` (warm taupe concrete + olive meadow bounce)
  - Intensity: `1.35`
  - **Key-to-Fill Ratio:** ~`1.45 : 1` — guarantees sunlit concrete `#9B9591` drops to a soft sky-filled `#78726E` in open cast shadow (~20–24% drop), never crushing into charcoal!
- **Subtle Back-Right Rim/Bounce (`DirectionalLight`, no shadows):**
  - Color: `#D6E4F0`, Intensity: `0.35`, Position: `(16, 10, -14)` — gently separates dark charcoal housings & corrugated ribs from shadowed backgrounds.
- **Explicit Contact Ambient Occlusion (CRITICAL FOR DIORAMA WEIGHT):**
  - Three.js shadow maps alone do NOT produce tight dark contact crevices under low overhangs, heavy steel shoes, bumper blocks, and tree trunks!
  - Place **soft procedural radial/rounded-box multiply/transparent contact-AO shadow quads** (`y = groundY + 0.008`, `depthWrite: false`, `polygonOffset`) under:
    - Each hydraulic base flange & steel foot (`opacity: 0.48`, dark warm charcoal `#1D1B1A`)
    - Underneath the elevated deck / sluice leaf footprint (`opacity: 0.34`, feathered soft gradient)
    - Base of every pine tree & deciduous tree (`opacity: 0.40`, feathered circle)
    - Base of cream/orange bumper blocks on top of deck (`opacity: 0.32`).

### 3.4 Sky Backdrop & Atmospheric Depth Fog
- **Sky Dome / Background:** Large sky gradient sphere (`#B9C5CE` top → `#CDD4D9` mid → `#D9DFE2` horizon) so the top 10% of the frame reads as soft hazy daylight.
- **Distance Fog:** `scene.fog = new THREE.FogExp2('#BCC8CE', 0.0085)` OR `new THREE.Fog('#BCC8CE', 32, 115)` tuned carefully:
  - Hero hardware (distance 12–28m): **0% fog** (100% crisp color & contrast).
  - Pump-house & near meadow (distance 28–45m): **5–12% mist** (very slight atmospheric separation).
  - Mid pine treeline (distance 45–68m): **20–32% mist**.
  - Layered mountain ridges (distance 70–110m): **55–80% mist** (smoothly dissolving into `#7F919B` → `#94A1AB` → `#C5C7CC`!).

---

## 4. PBR Materials & Procedural Texture Rules

**ZERO raw untextured `MeshStandardMaterial({ color })` on large hero planes!** Every major architectural and ground surface uses deterministic seeded 2D Canvas procedural PBR maps (`map` + `roughnessMap` + `bumpMap`, wrapped with `RepeatWrapping` and `anisotropy = 8`).

| Material Class | Roughness | Metalness | Procedural Canvas Texture Recipe |
|---|---|---|---|
| **Weathered Concrete Apron** | `0.85 – 0.94` | `0.00` | 1024×1024 canvas: base `#98928E`, multi-scale mottled cloudy patches (±7% value variation), fine mineral aggregate noise, dark recessed slab joint grid (`#44403E` core with subtle `#B0AAA5` beveled lip highlights along edges), subtle faint oil/water staining near drains. Pair with matching `bumpMap` (`bumpScale: 0.02`) and `roughnessMap`. |
| **Worn Non-Slip Decking** | `0.78 – 0.90` | `0.04` | 1024×512 canvas: base `#6A6D71`, directional brushed/wear streaks along deck travel axis (`#7D8084` light scuff tracks, `#55585C` dark crevices), subtle aggregate grit, crisp slightly-weathered off-white edge stripes `#D8D5CF`. |
| **Safety-Orange Powder Coat** | `0.36 – 0.44` | `0.10` | Subtle fine orange-peel micro-grain roughness map (`0.36–0.44` range) + faint edge darkening at panel seams. Reads as rich tactile painted steel. |
| **Corrugated Painted Steel (Teal / Slate / Rust)** | `0.44 – 0.54` | `0.18` | **TRUE 3D GEOMETRY corrugation** (extruded sinusoidal/trapezoidal vertical ribs, pitch ~0.22–0.28m, depth ~0.06m) — NOT a fake normal map! Add subtle vertical grime gradient near bottom sill and crisp reflective cream-white horizontal dashed stripe decals (`#DFDDD7`). |
| **Charcoal Structural Chassis / I-Beams** | `0.48 – 0.58` | `0.28` | Subtle fine matte-metallic roughness texture, crisp chamfered edges catching sky IBL highlights so dark parts never turn into flat black blobs. |
| **Cream-White Molded Bumper Blocks** | `0.38 – 0.46` | `0.04` | Smooth satin urethane finish (`#CFC8C2`), slight micro-speckle, recessed safety-orange inset panel (`#D85020`) + raised silver bolt caps on top face. |
| **Brushed Machined Steel (Pistons, Bolts, Pipes)** | `0.24 – 0.32` | `0.86` | Fine anisotropic linear brush lines in canvas roughness/bump map; relies on daylight PMREM `scene.environment` for realistic sky reflection bands. |
| **Standing-Seam Cool-Grey Roof** | `0.58 – 0.68` | `0.22` | True 3D shallow standing seams (`0.30m` spacing) over `#9DA4AC` matte galvanized coating. |
| **Meadow Grass Ground** | `0.92 – 0.98` | `0.00` | 1024×1024 mottled dry-olive grass canvas (`#8E9360` with soft organic variation `#7B804E` to `#9BA06C`, subtle fine blade noise, dirt/wear transition strip `#7D786A` where meadow meets concrete apron). Zero specular sheen. |
| **Stylized Pine & Deciduous Foliage** | `0.90 – 0.96` | `0.00` | Flat-faceted or gently vertex-shaded dark spruce (`#2E3C28`) and olive-moss (`#3A4B18`) with per-tier color variation (slightly darker inner/lower tiers, slightly lighter sunlit upper tips). |

---

## 5. Geometry & Modular Hardware Language

Every hero mechanical piece obeys a **chunky, chamfered, fastener-detailed scale-model rule**:

1. **Bevels & Chamfers (Mandatory on Hero Parts):**
   - Never use raw razor-sharp `BoxGeometry` on hero structural blocks, bumper pads, clamp housings, or pylon caps!
   - Use `ExtrudeGeometry` with `bevelEnabled: true, bevelThickness: 0.03–0.06, bevelSize: 0.03–0.06, bevelSegments: 2–3` (or `RoundedBoxGeometry` from `three/addons/geometries/RoundedBoxGeometry.js`) so every hero edge catches a crisp soft sky-key rim highlight!
2. **Modular Industrial Micro-Details (The "Engineering Credibility" Layer):**
   - **Hex Bolts, Studs & Washers:** Instanced hexagonal nuts/bolt heads (`CylinderGeometry(r, r, h, 6)`) on every base flange, bumper top face (3 bolts per bumper!), truss gusset plate, and hydraulic collar.
   - **Reflective White Dash Stripes:** Small thin raised white plates (`0.22m × 0.05m × 0.015m`, `#E0DDD8`) spaced evenly along dark I-beams, orange deck edges, and corrugated walls (signature motif seen in `ref_02_2s`, `ref_06_2s`, `ref_12_2s`, `ref_48_2s`, `ref_70_2s`).
   - **Telescopic Hydraulic Lift Cylinders:** Stepped multi-diameter assembly — heavy charcoal base foot (`RoundedBoxGeometry`) → safety-orange outer cylinder collar (`#DF5A2B`) → dark rubber seal ring (`#22282F`) → gleaming brushed-steel piston shaft (`#8B959A`) → upper clevis bracket.
   - **Open Diagonal Truss Beams (when overhead gantries are used):** Twin safety-orange top/bottom rails connected by alternating diagonal triangular braces (`±45°`) mounted atop a dark charcoal I-beam rail with white dash tabs (`ref_48_2s`, `ref_64_2s`).
   - **Notched Concrete Drainage / Track Grates:** Recessed dark trench in concrete apron lined with evenly spaced beveled charcoal modular blocks (`ref_06_2s`, `ref_42_2s`).
   - **Industrial Corrugated Wall Accessories:** Thin dark charcoal ladder rails with horizontal rungs, dark horizontal louvered air-vent boxes with silver slats (`ref_02_2s`, `ref_06_2s`), and bold charcoal framing channels around doors/bays.
3. **Stylized Landscape Kit:**
   - **Multi-Tier Faceted Pine Trees:** 4 to 6 stacked irregular low-poly cones (`ConeGeometry` with 6–8 radial segments, slight vertex jitter/droop, progressively narrower from bottom to top, slightly offset/rotated per tier, resting on a slender brown trunk `#4D3E30`). Vary heights (`4.5m – 9.5m`) and cluster them in organic groupings along the far bank!
   - **Deciduous Trees:** Clustered low-poly deformed icosahedrons (`IcosahedronGeometry(r, 1)` with organic scale variation, 5–8 overlapping lobes per tree in `#3A4B18`–`#526424`) atop forked matte brown trunks.
   - **Sparse Grass Tufts:** Instanced small clusters of 3–5 dark olive triangular blades (`#5E6438`, height `0.15–0.32m`) scattered sparsely across the meadow (especially near fences and concrete edges — matches `ref_00_5s`, `ref_10_2s`, `ref_66_2s`).
   - **Wooden Post-and-Wire Fence + Utility Pole:** Thin weathered wood posts spaced `3m` apart along the meadow/concrete border with 2 faint wire rails; 1 tall wooden utility pole with T-crossbar & faint catenary wires in the upper-back treeline (`ref_06_2s`, `ref_18_2s`, `ref_72_2s`).
   - **Misty Mountain Backdrops:** 3 layered undulating terrain silhouette ribbons (`PlaneGeometry` / custom ridge profile meshes behind the treeline at Z = `-55m, -75m, -98m`) painted in receding sage-slate tones so fog blends them seamlessly into the daylight sky.

---

## 6. Camera & Framing Rules (9:16 Vertical — 1080×1920)

- **Canvas Aspect:** Strict **9:16 portrait (`1080×1920`)**.
- **Focal Length / FOV:** **Moderate Telephoto Miniature Lens — Vertical FOV `34° – 38°`** (equivalent to ~55–65mm in portrait). Avoid wide-angle FOV `>45°` (which exaggerates perspective distortion and destroys the crisp architectural scale-model feel!).
- **Signature Shot Grammar:**
  1. **Hero 3/4 Isometric Diorama (Primary Benchmark Shot — e.g. `ref_06_2s`, `ref_42_2s`, `ref_64_2s`):** Camera pitched down **22° – 34°**, angled **35° – 45°** off the main mechanical axis so structures sweep diagonally across the portrait frame.
  2. **High Overhead Tactical Plan (`ref_00_5s`, `ref_10_2s`, `ref_20_2s`, `ref_60_2s`, `ref_66_2s`):** Pitch **50° – 75°** looking down on alignments, footprints, and motion paths.
  3. **Intimate Mechanical Close-Up (`ref_08_2s`, `ref_24_2s`, `ref_30_2s`, `ref_34_2s`, `ref_70_2s`):** Low pitch **8° – 18°**, tight framing on clamps, pins, bumpers, and locking collars.
- **Vertical Layering Budget (Benchmark 3/4 Establishing/Hero Shot):**
  - **0% – 10% Y:** Hazy daylight sky & misty mountain peaks.
  - **10% – 26% Y:** Stylized conifer treeline, olive deciduous trees, meadow grass slope, utility pole.
  - **22% – 44% Y:** Industrial corrugated background structure (teal/slate/terracotta walls + cool-grey ribbed roof) — **provides clean, uncluttered mid-dark contrast behind the upper-third caption!**
  - **38% – 70% Y:** Primary elevated engineering hero assembly (sweeping diagonally across 85–100% of frame width).
  - **58% – 100% Y:** Weathered concrete foreground apron with slab joints, notched drainage grates, and soft diagonal cast shadow anchoring the bottom third.

---

## 7. Holographic & Diagrammatic UI Overlay System

Rendered cleanly in a **2D Canvas compositor pass over the 3D WebGL frame** (with exact 3D-to-2D world-point projection via `vector.project(camera)` so arrows, leader dots, and perimeter glow strips lock pixel-perfectly to 3D geometry!). All pixel sizes below are specified for **1080×1920** (scaled `2.26×` from the 478×850 reference frames).

### 7.1 Solid-Filled Black-Outlined Motion Arrows (`ref_06_2s`, `ref_12_2s`, `ref_00_5s`, `ref_60_2s`, `ref_66_2s`)
- **Style:** Chunky, crisp 2D vector graphic arrows — flat solid fill + thick crisp black border (`#0B1016`), zero muddy blur.
- **Shaft Width:** `14px – 18px` (at 1080w).
- **Arrowhead:** Triangular barb, width `36px – 44px`, length `36px – 46px`, crisp miter/slight-round corners (`lineJoin = 'round'`).
- **Outline Stroke:** `4.5px – 5.5px` solid `#0B1016` drawn around the entire unified arrow polygon (`stroke` before or outer-stroked cleanly, plus subtle soft drop shadow `rgba(0,0,0,0.30)`, blur `8px`).
- **Fill Colors:**
  - Lift / Slide / Standard Motion: **`#8CCFE0`** (pastel ice-cyan)
  - Primary Path / Drive / Flow: **`#E8BA40`** (warm ochre-gold)
  - Warning / Gap / Return Vector: **`#DD5243`** (vermilion-coral red)

### 7.2 Glowing Leader Callout Line + Hollow Target Node (`ref_06_2s`, `ref_12_2s`, `ref_42_2s`, `ref_48_2s`, `ref_70_2s`)
- **Path:** Starts cleanly `12–18px` below the center of the caption, travels straight vertically (or with ONE clean 30°–45° elbow bend to reach an offset anchor), and terminates directly on the targeted mechanical feature.
- **Multi-Pass Stroke Rendering (at 1080×1920):**
  1. Outer soft bloom halo: `rgba(111, 215, 236, 0.55)` (cyan) or `rgba(244, 143, 120, 0.55)` (coral), `lineWidth = 14px`, `shadowBlur = 22px`.
  2. Crisp dark separation casing (subtle contrast over bright concrete/metal): `#0D1820`, `lineWidth = 7.5px`, `alpha = 0.75`.
  3. Bright luminous core: `#D9F8FF` (cyan) or `#FFD9CE` (coral), `lineWidth = 4.2px`.
- **Terminal Hollow Circular Target Dot (`○`):**
  - Outer radius `11px`, dark casing stroke `#0B1016` (`4.5px`), bright glowing cyan/coral ring (`#C8F5FF`, `3.5px`), hollow dark-tinted center (`radius 5.5px`, `#101B22` or scene-through) with outer glow (`shadowBlur = 16px`).

### 7.3 3D-Projected Holographic Perimeter Glow & Segmented Lock Arcs
- **3D Perimeter Edge Strips (`ref_10_2s`, `ref_42_2s`, `ref_60_2s`):**
  - Can be rendered either as projected 2D additive glow polylines along 3D corner vertices OR as emissive 3D additive ribbon meshes along deck/seal edges.
  - Core `3.5px` `#E6FBFF` (cyan) or `#FFF1BC` (amber), layered with `14px` and `28px` soft `lighter` (additive) bloom passes (`#63D2EB` / `#EDB84A`, opacity `0.45` and `0.22`).
- **Segmented Mechanical Lock / Engagement Arcs (`ref_24_2s`, `ref_34_2s`, `ref_66_2s`, `ref_70_2s`):**
  - 3 or 4 short curved arc segments (~`45°–55°` sweep each, separated by `35°–45°` gaps) arranged around a circular lock pin or clamp joint (`radius 36px – 52px` at 1080w).
  - Rendered with a `6px` glow halo (`#F2BA49` amber or `#7CE2F5` cyan), `7px` crisp dark casing `#14120C`, and `3.5px` bright fill core (`#F5CC6A` amber / `#C9F4FC` cyan).

---

## 8. Caption Typography & Layout Spec (1080×1920)

Every caption in the reference uses **ONE unified chunky geometric rounded/sans display face** with **two distinct semantic modes**:

### 8.1 Font Stack & Weight
- **Font Family:** Heavy geometric sans-serif with clean wide circular bowls (`O`, `D`, `C`, `R`) — **`Montserrat` ExtraBold/Black (800–900)** or **`Poppins` ExtraBold (800)** (fallback on Windows if webfont unavailable: load bundled TTF/WOFF2 or `'Arial Black', 'Segoe UI Black', sans-serif`, strongly preferring bundled `Montserrat-ExtraBold.ttf` / `Poppins-ExtraBold.ttf` for exact circular `O` and wide `R`/`D` proportions!).
- **Tracking (`letterSpacing`):** Slightly tight (`-0.015em` to `0.00em`) so letters feel solid and punchy.

### 8.2 Semantic Caption Modes

| Mode | Case | Fill Color | Font Size @ 1080×1920 | Use Case |
|---|---|---|---|---|
| **Mode A — Technical Callout (Cyan)** | `ALL UPPERCASE` | **`#98E4F1`** | `88px – 108px` (cap height ~`68–80px`, `3.6%–4.2%` of 1920px height) | Naming hero parts/actions, often anchored to a glowing cyan leader line (`SLUICE GATE`, `ROAD`, `FOUR CABLES`) |
| **Mode B — Emphasis / Alert Callout (Coral)** | `ALL UPPERCASE` | **`#F48F78`** | `88px – 104px` | High-attention callouts, warnings, spatial problems (`PIECE OF ROAD`, `BACK THERE`, `MOVING TRAIN?`) |
| **Mode C — Running Narration (White)** | `Sentence case` | **`#FDFCFE`** | `82px – 96px` | Conversational bridge lines (`But your exit's`, `underneath it`, `the two together`) — can highlight 1 keyword in `#98E4F1` or `#F48F78` |

### 8.3 Exact Stroke, Extrusion Shadow & Placement Rules (1080×1920)
- **Measured Reference Proportions (scaled `2.26×` from 478×850):**
  - **Hard Downward Drop-Extrusion Shadow:** Draw solid black `#07090D` offset `(0px, +9px)` with heavy stroke `lineWidth = 11px` (`lineJoin = 'round'`, `miterLimit = 2`) — gives that unmistakable chunky 3D-sticker pop!
  - **Crisp Outline Stroke (behind fill):** Solid `#0B0D12`, `lineWidth = 10px` (`lineJoin = 'round'`), drawn centered at `(0, 0)` right behind the colored fill.
  - **Subtle Soft Ambient Drop Shadow:** `rgba(0,0,0,0.42)`, `blur = 14px`, `offsetY = 8px` behind the stroke stack for instant legibility over bright backgrounds.
  - **Fill Pass:** Solid flat fill (`#98E4F1`, `#F48F78`, or `#FDFCFE`) drawn last on top — NO tacky gradient fill!
- **Vertical Safe-Zone Positioning:**
  - **Primary Upper-Third Anchor (80% of shots):** Center Y at **`20.5% – 27.5%` of frame height** (`y = 395px – 528px` at 1920h). Keeps clear of top UI chrome (0–15%) while sitting cleanly above the central mechanical hero!
  - **Lower-Third Alternate (used only in tight upward/low-angle closeups like `ref_08_2s`, `ref_14_2s`, `ref_34_2s`):** Center Y at **`66.5% – 68.0%` of frame height** (`y = 1275px – 1305px`).
  - **Horizontal Margin Safety:** Keep total text width `≤ 82%` of frame width (`≤ 885px` at 1080w), centered horizontally (or aligned cleanly above its target leader line).

---

## 9. Selected Benchmark Reference Frame

- **PRIMARY BENCHMARK FRAME:** **`ref_06_2s.png`** (`references/frames/ref_06_2s.png`)
- **Why `ref_06_2s.png` is the ideal single benchmark:**
  1. Showcases ALL 6 depth planes in one vertical 9:16 composition: hazy sky → misty blue-sage mountains → faceted pine & olive trees + meadow + utility pole → corrugated painted industrial structure → 3/4 isometric elevated mechanical deck with cream/orange chamfered bumpers & hydraulic lift columns → sunlit weathered concrete apron with expansion joints, notched floor channels, and soft sky-filled diagonal cast shadow.
  2. Showcases ALL graphic overlay signatures simultaneously: two crisp black-outlined pastel-cyan vertical motion arrows (`↑`), one glowing cyan leader line terminating in a hollow circular target dot (`○`), AND an iconic chunky uppercase pastel-cyan caption with thick black outline & downward drop extrusion positioned at ~26% Y!
- **Secondary Detail Swatch Frames (for material/hardware fidelity checks):**
  - `ref_12_2s.png` & `ref_42_2s.png` — Exact industrial teal `#156F82` + slate-blue `#354D5F` corrugated panels & glowing cyan 3D deck perimeter glow.
  - `ref_48_2s.png` & `ref_64_2s.png` — Safety-orange diagonal truss & chunky charcoal I-beam hardware + fasteners.
  - `ref_30_2s.png` & `ref_70_2s.png` — Close-up chamfered cream/orange bumper blocks, hex bolts, brushed steel piston shafts, and segmented lock arcs.

---

## 10. Original Step 3 Test Scene Brief (100% Style Transfer — Zero Copied Subjects)

### 10.1 Concept: **Automated Hydraulic Spillway Sluice-Gate & Valve Deck**
A completely original civil/hydroelectric engineering diorama — **STRICTLY ZERO cars, ZERO trains, ZERO boxcars, ZERO railway tracks, ZERO crossings, ZERO reference logos/text.**

An elevated concrete-and-steel **Hydraulic Sluice Inspection & Barrier Deck** sits raised on four heavy hydraulic lift rams above a recessed concrete spillway apron, flanked by twin safety-orange & charcoal hydraulic actuator pylons and backed by a modular corrugated teal-and-slate **Hydroelectric Pump Station** nestled against a sunlit pine-studded alpine meadow and misty distant mountains.

### 10.2 Exact Shot Composition & Camera Spec (1080×1920)

- **Camera:** `THREE.PerspectiveCamera(35, 1080 / 1920, 0.2, 220)`
- **Camera Position:** `(-6.8, 7.2, 13.8)`
- **Camera LookAt Target:** `(0.3, 1.35, -1.2)`
- *(Yields a ~23° downward pitch, ~26° horizontal 3/4 oblique sweep across the spillway — matching the exact architectural diorama perspective and horizon height of `ref_06_2s.png`!)*
- **Key Directional Sun:** `position.set(-14, 24, 16)` casting soft diagonal shadows toward **lower-right-back** across the sunlit concrete apron.

```text
+--------------------------------------------------+  0% Y
|  [Hazy Overcast Sky #C5C7CC + Misty Mountains]   |
|     ▲   ▲   ▲  [Misty Ridge #94A1AB / #7F919B]   | 10% Y
|   🌲 🌳 🌲 🌲  [Faceted Pines + Olive Meadow]  ⚡ |
|   [Wood Fence]  [Meadow Bank #8E9360]            | 22% Y
|  +============================================+  |
|  |  [Cool-Grey Standing-Seam Roof #9DA4AC]    |  |
|  |         SLUICE GATE  (#98E4F1)             |  | 27% Y  <-- Uppercase Cyan Caption
|  | [Teal Corrugated Pump House #156F82] |     |  |          with thick black stroke
|  | [Ladders, Louver Vents, White Dash]  |     |  | 40% Y
|  +======================================|=====+  |
|     ↑   ___________________________     |        |
|    [↑] /  [Rotary Pressure Valve & \    |        |
|        |   Manifold Centerpiece]    \   |  [↑]   | 52% Y  <-- Hero Sluice Deck raised
|    [O] |==[Cream/Orange Seal Clamp]==o==+   ↑    |          on 4 hydraulic lift rams,
|    |||  \_____[Glow Cyan Edge]_______\  |||      |          glowing leader dot (o),
|    [ORANGE PYLON]               [ORANGE PYLON]   | 65% Y    cyan UP arrows on sides
|                                                  |
|   [Sunlit Weathered Concrete Spillway Apron]     |
|   [Recessed Slab Expansion Joints + Mottling]    | 80% Y  <-- Soft sky-filled cast shadow
|   [Notched Charcoal Drain Grate Channels]        |          falling to lower-right
|                                   [Stepped Curb] | 100% Y
+--------------------------------------------------+
```

### 10.3 Scene Asset & Material Checklist (World Coordinates, `Y = 0` = Concrete Spillway Apron)

1. **Foreground Weathered Concrete Spillway Apron (`Y = 0`, `X: -24..24, Z: -10..26`):**
   - Procedural weathered warm-taupe concrete (`#9B9591` sunlit) with `3.2m × 3.2m` recessed dark slab expansion joints, subtle aggregate bump, and organic tonal mottling.
   - Two parallel **recessed dark-charcoal slatted drainage grate channels** (`width 0.55m`, notched individual beveled grate blocks `#2B333B` spaced every `0.38m`) running diagonally parallel to the sluice deck across the foreground apron (at `Z = +2.8` and `Z = +6.8` in local rotated spillway coordinates).
   - A chunky **stepped concrete retaining abutment curb** (`#9A9490` with darker weathered top edge `#72706D`) entering the **lower-right corner** (`X: +3.8..+9.0, Z: +5.2..+11.0`) to frame the foreground depth exactly like `ref_06_2s.png`!

2. **Hero Elevated Hydraulic Sluice-Barrier Deck (rotated `Y = -22°` for dynamic 3/4 diagonal sweep, raised to `Y = 2.05m`):**
   - **Deck Slab (`7.4m wide × 2.8m deep × 0.34m thick`):**
     - Top surface: mottled worn non-slip charcoal-grey walkway (`#6C6F73`) with twin off-white painted safety border stripes (`#D8D5CF`).
     - Side fascia: bold **safety-orange perimeter I-beam edge (`#DF5A2B`)** with recessed charcoal channel (`#2F3A44`) and spaced cream-white reflective dash plates (`#E0DDD8`).
     - **3 Chunky Cream-White & Safety-Orange Beveled Hydraulic Seal-Clamp Blocks** along the front lip (`RoundedBoxGeometry`, `1.25m × 0.36m × 0.38m`, `#CFC8C2` body, recessed `#D85020` stripe, 3 brushed-steel bolt heads on top, 3 white face tabs) — center block at `(0.0, 2.38, +1.25)` local is the **leader callout target**!
     - **Compact Safety-Orange Beacon / Pressure Sensor Modules** (dark charcoal housing + glowing warm-orange cylindrical cap) at front-left and front-right deck corners.
   - **4 Chunky Telescopic Hydraulic Lift Rams** supporting the four corners (`Y = 0` to `Y = 1.95m`):
     - Heavy chamfered charcoal base shoe (`#2A333C`) bolted to concrete with 4 silver hex bolts + soft dark contact-AO quad underneath.
     - Safety-orange lower hydraulic cylinder barrel (`#DF5A2B`, height `0.78m`, radius `0.26m`) with dark rubber gland collar.
     - Gleaming brushed-steel piston shaft (`#8B959A`, roughness `0.26`, metalness `0.88`, radius `0.17m`) rising smoothly into the charcoal deck sub-frame!
     - **Twin Compact Side Hydraulic Lock Collars** on the front-right ram base with amber-gold segmented lock arcs overlay!
   - **Hero Sculptural Mechanical Centerpiece on Deck (100% Non-Vehicle!) — "Rotary Pressure-Relief Valve & Hydro-Manifold":**
     - Centered atop the elevated deck (`Y = 2.22m..3.75m`) so the silhouette has unmistakable mechanical richness and curved specular highlights:
       - Twin heavy charcoal cast-iron saddle cradles (`#2B343E`) bolted to deck.
       - Horizontal chunky **powder-coated vermilion-orange cylindrical main valve body (`#DF4A22`, radius `0.62m`, length `2.9m`)** with beveled circumferential flange rings, ring of 12 silver hex bolts, brushed steel end-caps, and dual curved **charcoal & brushed-steel pressure bypass pipes** arcing into deck ports.
       - A top-mounted **industrial teal rotary actuator gearbox (`#156F82`)** + safety-orange handwheel / pressure-regulator drum + small cream-white pressure gauge dial!
       - Gives the same compelling focal pop, warm orange/charcoal/steel interplay, and sculptural readability as a hero machine — with ZERO automotive/rail shapes!

3. **Background Industrial Pump-House & Control Bay (`Z = -6.8m`, rotated `-22°` parallel to spillway, `Y = 0..4.6m`):**
   - Modular industrial building spanning the entire frame width (`width 22m, height 4.4m`), cleanly divided into architectural bays:
     - **Left/Center Main Bay:** Signature **industrial teal corrugated steel walls (`#156F82`)** with TRUE 3D vertical trapezoidal ribs, dark charcoal recessed service door frame (`#2B343E`), one chunky **safety-orange sliding maintenance hatch (`#DF5A2B`)** with vertical silver locking bars & handles on the left edge, dark louvered exhaust grille with silver slats, crisp cream-white horizontal dash stripe band near lower wall, and a thin dark charcoal vertical access ladder!
     - **Right Adjoining Bay:** **Slate steel-blue (`#354D5F`)** / **terracotta-rust (`#963A19`)** corrugated cladding section with dark structural seam mullions.
     - **Roof:** Matte cool-grey standing-seam ribbed metal roof (`#9DA4AC`) with shallow 3D standing ribs and subtle overhang drip trim.
     - **Raised Concrete Canal Embankment Wall (`Y = 0..0.95m`)** directly in front of the pump-house base (`#8E8883` weathered poured concrete with expansion seams and subtle water-line staining).

4. **Upper Landscape — Meadow Bank, Faceted Pine Forest & Misty Mountains (`Z = -12m..-105m`):**
   - Gently rising **dry olive-sage meadow slope (`#8E9360`)** starting right behind the pump-house (`Y = 0.2m` climbing to `Y = 6.5m` at `Z = -48m`), speckled with instanced low-poly dark-olive grass tufts (`#5E6438`).
   - **Weathered wooden post-and-wire fence** along the meadow edge + **1 slender wooden utility pole** (`X = +4.2, Z = -20`) with crossbar and two subtle dark power lines stretching gently across the treeline.
   - **18–24 Multi-Tier Faceted Pine Trees** (4–5 stacked staggered low-poly cones per tree, dark spruce `#283622`–`#3C4D34`, heights `5.5m–10.5m`, clustered unevenly across `X = -22..+22, Z = -16..-44`) interspersed with **6–8 clustered olive deciduous trees (`#3B4C18`–`#526424`)** in the near meadow edge.
   - **3 Layered Misty Mountain Ridges** (`Z = -60m, -80m, -102m`, heights `16m–30m`) sculpted with smooth organic peaks so fog fades them smoothly into `#728482` → `#7F919B` → `#94A1AB` → hazy daylight sky `#C5C7CC`.

5. **2D Composited Holographic Overlays & Caption (Exact Coordinates & Copy):**
   - **Caption (Upper-Third Safe Zone, Center Y = `25.5%` = `490px` @ 1080×1920):**
     - Text: **`SLUICE GATE`**
     - Style: Mode A — Uppercase `Montserrat ExtraBold` (or `Poppins ExtraBold`), `98px` font size, fill **`#98E4F1`**, crisp black stroke `#0B0D12` (`10px`), solid downward drop-extrusion shadow `#07090D` (`offsetY = +9px`, `11px` stroke).
   - **Glowing Cyan Leader Callout:**
     - Starts centered just below `SLUICE GATE` (`x = 540px, y = 550px`), drops cleanly down with a crisp subtle glow (`#D9F8FF` core + `#6FD7EC` halo) and terminates in a **hollow black-ringed cyan target circle (`○`)** projected directly onto the **center cream-white/orange hydraulic seal-clamp block** on the front edge of the sluice deck!
   - **Two Crisp Black-Outlined Pastel-Cyan Upward Motion Arrows (`↑`):**
     - Left arrow positioned neatly beside the front-left hydraulic lift ram (pointing straight up, shaft width `16px`, head width `40px`, fill `#8CCFE0`, crisp black stroke `#0B1016` `5px`).
     - Right arrow positioned neatly beside the front-right hydraulic lift ram (pointing straight up, identical weight/style).
   - **Subtle 3D Holographic Cyan Perimeter Seal Glow:**
     - Thin luminous cyan glow line (`#E2FAFF` core + `#6FD7EC` bloom) projected cleanly along the bottom front/side lip of the raised sluice deck (`Y = 1.92m`) highlighting the hydraulic lift clearance!
   - **Subtle Amber-Gold Segmented Lock Arcs (`ref_34_2s` motif):**
     - 3 compact curved amber arc segments (`#F5CC6A` fill, thin `#14120C` outline + soft `#EDB84A` glow) encircling the front-right hydraulic piston collar (`radius ~34px` in 1080p) — kept tasteful and secondary so the frame stays uncluttered!

---

## 11. Quantitative Visual Acceptance Gate (Used in Step 3 Review)

When comparing the rendered Step 3 still side-by-side against `ref_06_2s.png`, the frame MUST pass all 8 checks before advancing to Step 4:
1. **Brightness & Shadow Fill:** Sunlit concrete reads `#908A86–#A49E9A`; cast shadow reads `#6D6763–#807A75` (never crushed black shadows, never blown-out white).
2. **Surface Tactility:** Concrete slab joints + mottling, deck wear streaks, 3D corrugated ribs, and beveled hardware edges are all clearly visible — zero raw flat untextured plastic planes.
3. **Color Harmony:** Warm safety-orange `#DF5A2B`, industrial teal `#156F82`, charcoal `#2F3A44`, cream `#CFC8C2`, dry-olive grass `#8E9360`, and dark spruce pines `#2E3C28` match the reference saturation & value balance (not neon, not washed out).
4. **Atmospheric Depth:** Hazy daylight sky + misty mountain ridges + pine treeline clearly separate from the industrial midground and concrete foreground.
5. **Grounded Weight:** Crisp contact AO shadows anchor hydraulic bases, bumpers, curbs, and trees to the ground.
6. **Graphic Overlay Crispness:** Solid black-outlined `#8CCFE0` arrows, luminous leader line + hollow target dot, and subtle cyan seal glow read like crisp broadcast motion graphics locked to 3D geometry.
7. **Caption Typography Fidelity:** `SLUICE GATE` matches `#98E4F1` pastel-cyan fill, thick black outline + solid downward drop extrusion, wide geometric bold proportions, and clean upper-third placement.
8. **100% Originality:** Zero cars, trains, boxcars, tracks, crossings, or reference logos anywhere in the scene.


---

## 12. Verified `v2` Production Calibrations (Applied in `src/engine.js` & `src/geometry_kits.js`)

Validated side-by-side against `ref_06_2s.png` (`still_v1.png` → `still_v2.png`) in Three.js `0.186.1` (`AgXToneMapping`, `SRGBColorSpace`):

- **Lighting Contrast Balance (Fixes Flat Under-Deck Wash):**
  - `keySun`: `#FFF3E0`, intensity **`2.95`**, position `(-13.5, 22.5, 10.5)`, `2048×2048` `PCFSoftShadowMap`, tight frustum `±15m`, `shadow.radius = 2.4`, `shadow.bias = -0.00035`, `shadow.normalBias = 0.022`.
  - `hemiFill`: sky `#BFD2E4` / ground `#6E675D`, intensity **`0.68`** (lowered from `1.35` so cast shadows retain realistic depth!).
  - `scene.environmentIntensity`: **`0.42`** (procedural daylight PMREM), `rimFill`: `#C8D8E8`, intensity **`0.22`**.
  - **Under-Deck Grounding:** Pair dark charcoal deck belly underside (`#1A2128`) with twin-layer feathered contact-AO decals (`opacity 0.54` broad / `0.36` core) + hydraulic foot AO (`opacity 0.64`).
- **Organic Painterly Foliage & Alpine Headroom:**
  - Deciduous canopies use procedural 256×256 multi-leaf cluster `CanvasTexture` alpha-cutout cards (`alphaTest: 0.34`, 24–28 crossed cards around a dark shaded core + visible trunk/branches) — never bare faceted icosahedrons.
  - Conifers use 7-tier jagged evergreen needle-frond alpha-cutout skirts (`alphaTest: 0.38`) scaled `4.2–5.8m` on a gentle slope so pine spires finish cleanly around `7–13% Y`, leaving `0–16% Y` open for hazy sky and 3 misty sage-blue mountain ridges.
- **Architectural & Surface Relief:**
  - Corrugated cladding uses **0.125–0.13m** deep 3D trapezoidal vertical flutes + overhanging roof-eave shadow band.
  - Notched concrete floor drains sit flush in recessed trenches (`width 0.36m`, `toothH 0.024m`).
  - Hero painted curved machinery uses `MeshPhysicalMaterial` (`clearcoat: 0.74`, `clearcoatRoughness: 0.18`, `roughness: 0.26`, `metalness: 0.14`) for crisp sky specular catchlights.
- **Caption Font:** Bundled local `Poppins-ExtraBold.ttf` (`font-weight: 800`, `-1.5px` tracking, `21px` `#0B0D12` stroke + `22px` `#07090D` drop-extrusion at `+9px Y`, flat `#98E4F1` / `#F48F78` / `#FDFCFE` fill).
- **Default Brand Outro CTA:** Always render **`FOLLOW BETTER EXPLAINER`** (`drawFollowCTA(ctx, 540, 1465)`) in the closing beat of every future video (dark slate pill `#0F161E`, glowing cyan `#98E4F1` border, safety-orange `#DF5A2B` accent dot, crisp `#FDFCFE` `Poppins-ExtraBold` text, inside safe zone above bottom `22%`).
