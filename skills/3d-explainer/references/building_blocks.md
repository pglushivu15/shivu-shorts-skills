# 3D Documentary Building Blocks (Three.js r128-compatible)

Ready-to-adapt patterns for every signature shot type seen in the reference 3D documentary Short.
All functions below work with the bundled `three.min.js` (`THREE.sRGBEncoding` API) and render cleanly on headless Chrome SwiftShader.

---

## 1. Cockpit Interior (Rear Two-Pilot Shot & Pilot Close-Up)
- **Layout:** Two contoured brown-leather low-poly seats (`x = ±1.15`), central pedestal console with throttle levers, chunky cream handset phone, illuminated overhead switch ceiling tilted slightly forward (`y = 2.65`), dark dashboard glare shield, and two glowing `CanvasTexture` glass flight displays (artificial horizon + nav arc).
- **Animation:** Slight head yaw (`Math.sin(t * 0.8) * 0.25`) on the speaking pilot, blinking tiny green/amber LED sprites on the overhead panel, drifting white cloud strip + stars outside the windshield.
- **Color trick:** Warm amber overhead bounce (`0xffbe7b`) contrasting against cool blue night windshield light (`0x5ca4ff`).

## 2. ATC Radar Control Room (KL / Ho Chi Minh)
- **Layout:** Row of low-poly desks, glowing vertical side monitor strips, main angled **radar screen plane** (`CanvasTexture` updated per frame or crisp 2D composite overlay!), seated low-poly controller with headset mic, coffee mug, sticky-note squares (`#ffe066`, `#ff7aa2`, `#70d6ff`).
- **Distinguishing locations:** Change wall color (blue vs. green), wall signboard (`createLabelPlane`), small country flag canvas texture, and glowing LED digital clock (`00:21`).
- **Radar vanishing effect:** When `t` hits the vanish timestamp, draw the radar sweep passing over the blip (`MAS370`), pulse a dashed orange ring around it, shrink ring opacity/radius over `0.8 s`, and stop drawing the blip after the sweep passes.

## 3. 3D Relief Map + Flight Trail + Airspace Wall
- **Terrain:** `PlaneGeometry(w, d, 64, 64)` displaced deterministically using multi-octave sine/hash noise; clamp below `0` to flat ocean plane (`y = 0`). Use `flatShading: true` + vertex colors (deep sea, shallow coast, green plains, rocky brown mountain ridges).
- **City light clusters:** `InstancedMesh` or `Points` of additive warm yellow dots (`#ffd479`) placed at city hubs with subtle size variation.
- **Extruded/flat 3D labels:** `createLabelPlane(text, { color: '#ffffff', bg: null, shadow: true })` laid flat slightly above terrain (`y = 0.25`, `rotation.x = -Math.PI / 2`).
- **Flight trail ribbon:** `TubeGeometry` along a `CatmullRomCurve3` (or progressive segmented strip revealing up to aircraft position `u(t)`) with emissive cyan core + wider translucent glow shell.
- **Airspace border curtain:** Custom vertical curved ribbon (`createAirspaceWall`) with a canvas grid texture (horizontal lines + vertical fading gradient + glowing bottom edge), `AdditiveBlending`, `side: THREE.DoubleSide`, `depthWrite: false`, paired with expanding concentric pulse rings on the ocean below.

## 4. Aircraft X-Ray Cutaway + Signal Arcs
- **Cutaway hull:** Outer aircraft fuselage + wings set to `transparent: true`, `opacity: 0.24`, `depthWrite: false`, cool cyan-blue emissive rim (`#2d8cff`).
- **Interior props:** Two rows of dark low-poly server/avionics rack boxes with tiny green/amber LED stripes (`CanvasTexture`).
- **Highlighted device (`TRANSPONDER 2157`):** Bright orange-amber box (`#ff7a22`) with sharp front `CanvasTexture` display (`TRANSPONDER` / `2157` + 4 simple dial knobs).
- **Laser/signal beam:** Thin glowing cylinder from top of transponder box to roof antenna dot (`AdditiveBlending`).
- **Radiating signal arcs:** 4–5 expanding torus-arc rings (`TorusGeometry(r, 0.08, 8, 48, Math.PI * 0.7)`) centered on the roof antenna, expanding radially with phase offset `((t * 0.8 + i / n) % 1)` and fading out cleanly as they expand.

## 5. Moonlit Ocean + Bobbing Buoy
- **Ocean:** Large `PlaneGeometry(80, 80, 48, 48)` displaced dynamically in `updateOceanPlane(mesh, t)` using layered sine waves. Pair with a bright white-blue moon specular directional light aligned directly across the water toward the camera (`roughness: 0.18`, `metalness: 0.35`).
- **Buoy:** Cylindrical base float + dark red/yellow 3-leg steel tripod tower + glowing orange-red lantern dome + additive bloom sprite pulsing smoothly (`0.55 + 0.45 * Math.sin(t * 2.5)`). Tilt buoy pitch/roll from wave slope at `(0, 0)` so it genuinely floats with the water!

## 6. Rotating Lattice Military Radar Tower
- **Tower base:** 4 tilted steel corner legs meeting at a platform ring with thin railing bars.
- **Dish:** Curved rectangular lattice built from thin frame bars + angled X-braces + solid backing housing, mounted on an orange-lit rotary pedestal cylinder.
- **Animation:** Continuous smooth rotation (`dish.rotation.y = t * 0.85`), blinking aviation obstruction beacon on top, low-angle cloudy sky behind with a subtle horizon flare sprite.

## 7. Airport Gate & Low-Poly Ground Crew
- **Elements:** Parked plane nose on left, segmented jetbridge tunnel with glass windows, tall floodlight mast with wide additive haze halo sprite, yellow tow tractor, 2–3 blue baggage carts, orange traffic cones.
- **Movement:** Ground crew character (`createLowPolyHuman`) walking forward with sinusoidal leg/arm swing (`walkCycle(human, t * 4.5)`).

## 8. Low-Poly Cabin Interior & Passengers
- **Elements:** Repeating rows of blue curved-seat blocks on either side of a lit central aisle strip (tiny green floor-guide LED dots).
- **Passengers:** Reuse `createLowPolyHuman` with varied jacket/shirt/hair/skin palette seeded by `mulberry32`, seated pose (`hip.rotation.x = -1.35`, `knee.rotation.x = 1.35`).
- **Focal motion:** A flight attendant standing in the aisle walking smoothly toward camera with subtle swaying stride while camera gently dollies backward.

## 9. Common Low-Poly Jet Model (Exterior / Banking / Takeoff)
- Fuselage: scaled `CylinderGeometry` + rounded nose cone + tapered tail cone + painted stripe `CanvasTexture` + tiny dark window row dots.
- Wings: swept flat extruded/scaled boxes with slight dihedral tilt (`0.08 rad`) + wingtip red (left/port) & green (right/starboard) nav light sprites.
- Engines: two under-wing nacelles with dark fan intake discs & optional night takeoff flame/glow cones.
- Tail: vertical stabilizer fin with custom `CanvasTexture` airline livery + horizontal stabilizers.
- Landing gear: deployable struts + dual dark wheel cylinders (visible on takeoff/approach, retracted in cruise!).
