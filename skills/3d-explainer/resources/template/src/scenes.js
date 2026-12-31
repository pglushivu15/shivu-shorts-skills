/* Starter 3-shot 3D Documentary Short (12s demo)
 * Demonstrates every core effect:
 *  - Shot 1 (0–4s): Moonlit rippling ocean + bobbing glowing red buoy
 *  - Shot 2 (4–8s): 3D relief map flyover + city lights + cyan trail + airspace wall + labels + pulsing pin
 *  - Shot 3 (8–12s): Rotating lattice radar tower + radiating signal arcs + sharp 2D ATC radar HUD overlay
 *
 * Replace or expand shots for your own story & voiceover timestamps.
 */
(function () {
  'use strict';
  const E = window.EXPLAINER3D;
  const { W, H, lerp, easeIO, sstep } = E;

  const DURATION = 12.0;
  window.DURATION = DURATION;

  // Offscreen WebGL renderer (composited into 2D canvas #cv)
  const glCanvas = document.createElement('canvas');
  glCanvas.width = W;
  glCanvas.height = H;
  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = E.makeSkyTex([
    [0, '#071430'],
    [0.48, '#0f2857'],
    [0.85, '#1d406b'],
    [1, '#0e2545'],
  ]);
  scene.fog = new THREE.FogExp2(0x102747, 0.015);

  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 180);

  // Global moody night 3-point lighting
  const hemi = new THREE.HemisphereLight(0x3a6499, 0x091322, 0.55);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xdcebff, 1.55);
  key.position.set(-8, 16, -24);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x45b8ff, 0.95);
  rim.position.set(12, 8, 12);
  scene.add(rim);

  const stars = E.createStarfield(520, 95, 19);
  scene.add(stars);

  // ---------------- SHOT 1 GROUP: Moonlit Ocean + Buoy ----------------
  const gOcean = new THREE.Group();
  const ocean = E.createOceanPlane(92, 48);
  gOcean.add(ocean);

  const moonGlow = E.createGlowSprite(0xcce4ff, 18, 0.72);
  moonGlow.position.set(-8, 13, -38);
  gOcean.add(moonGlow);

  const buoy = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: E.cLin(0x32424f), roughness: 0.55, metalness: 0.35, flatShading: true });
  const floatBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.05, 0.72, 16), baseMat);
  floatBase.position.y = 0.1;
  buoy.add(floatBase);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.35, 8), baseMat);
    leg.position.set(Math.cos(a) * 0.45, 1.25, Math.sin(a) * 0.45);
    leg.rotation.z = Math.cos(a) * 0.24;
    leg.rotation.x = -Math.sin(a) * 0.24;
    buoy.add(leg);
  }
  const lantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.26, 0.36, 10),
    new THREE.MeshBasicMaterial({ color: E.cLin(0xff3818) })
  );
  lantern.position.y = 2.42;
  buoy.add(lantern);
  const buoyGlow = E.createGlowSprite(0xff3814, 5.2, 0.95);
  buoyGlow.position.y = 2.42;
  buoy.add(buoyGlow);
  gOcean.add(buoy);
  scene.add(gOcean);

  // ---------------- SHOT 2 GROUP: 3D Relief Map + Trail + Airspace Wall ----------------
  const gMap = new THREE.Group();
  const mapMesh = E.createReliefMap({ width: 38, depth: 52, segs: 72, seed: 7 });
  gMap.add(mapMesh);

  const trailPts = [
    new THREE.Vector3(-4.8, 2.3, 13.5),
    new THREE.Vector3(-2.1, 2.4, 6.0),
    new THREE.Vector3(0.4, 2.5, -1.2),
    new THREE.Vector3(3.1, 2.6, -8.5),
    new THREE.Vector3(5.6, 2.7, -15.5),
  ];
  const trail = E.createFlightTrail(trailPts);
  gMap.add(trail);

  const wall = E.createAirspaceWall(9.5, 3.6);
  wall.position.set(0.4, 0.1, -1.5);
  wall.rotation.y = Math.PI * 0.2;
  gMap.add(wall);

  const rings = E.createPulseRings(0xff8c42, 3);
  rings.position.set(0.4, 0.22, -1.2);
  gMap.add(rings);

  const pin = E.createMapPin(0x52e0ff);
  pin.position.set(0.4, 0.25, -1.2);
  gMap.add(pin);

  const lblSouth = E.createLabelPlane('ORIGIN SECTOR', { fontSize: 52, worldHeight: 1.1, letterSpacing: 3 });
  lblSouth.rotation.x = -Math.PI / 2;
  lblSouth.position.set(-4.2, 1.85, 7.2);
  gMap.add(lblSouth);

  const lblNorth = E.createLabelPlane('AIRSPACE HANDOFF', { fontSize: 52, worldHeight: 1.1, letterSpacing: 3 });
  lblNorth.rotation.x = -Math.PI / 2;
  lblNorth.position.set(1.2, 2.05, -7.2);
  gMap.add(lblNorth);

  scene.add(gMap);

  // ---------------- SHOT 3 GROUP: Rotating Radar Tower + Signal Arcs ----------------
  const gRadar = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: E.cLin(0x0c1a2c), roughness: 0.9, metalness: 0.05 })
  );
  ground.rotation.x = -Math.PI / 2;
  gRadar.add(ground);

  const tower = E.createRadarTower();
  tower.position.set(0, 0, 0);
  gRadar.add(tower);

  const arcs = E.createSignalArcs(0xffcf5c, 4);
  arcs.position.set(0, 8.7, 0);
  gRadar.add(arcs);
  scene.add(gRadar);

  // ---------------- Frame Renderer ----------------
  window.drawReel = (vctx, t) => {
    const s1 = t < 4.0;
    const s2 = t >= 4.0 && t < 8.0;
    const s3 = t >= 8.0;

    gOcean.visible = s1;
    gMap.visible = s2;
    gRadar.visible = s3;
    stars.visible = s1 || s3;

    if (s1) {
      scene.fog.color.setHex(0x0a1c38);
      scene.fog.density = 0.015;
      E.updateOceanPlane(ocean, t);
      const by = E.waveHeight(0, 0, t);
      buoy.position.set(0, by + 0.05, 0);
      buoy.rotation.z = Math.sin(t * 1.45) * 0.09;
      buoy.rotation.x = Math.cos(t * 1.2) * 0.07;
      const pulse = 0.68 + 0.32 * Math.sin(t * 3.8);
      buoyGlow.material.opacity = pulse;
      buoyGlow.scale.setScalar(4.4 + pulse * 2.0);

      const k = easeIO(t / 4.0);
      camera.position.set(lerp(5.2, 3.2, k), lerp(4.0, 2.8, k), lerp(13.2, 9.6, k));
      camera.lookAt(0, 0.7, -3.2);
    } else if (s2) {
      const lt = t - 4.0;
      const k = easeIO(lt / 4.0);
      scene.fog.color.setHex(0x081a34);
      scene.fog.density = 0.006;
      rings.userData.update(lt, 4.4, 0.72);
      pin.position.y = 0.25 + Math.sin(lt * 3.5) * 0.25;
      pin.rotation.y = lt * 1.1;

      camera.position.set(lerp(-3.5, 0.5, k), lerp(16.5, 14.5, k), lerp(24.5, 15.5, k));
      camera.lookAt(lerp(-0.5, 0.6, k), 1.0, lerp(1.5, -3.8, k));
    } else {
      const lt = t - 8.0;
      const k = easeIO(lt / 4.0);
      scene.fog.color.setHex(0x0b1d36);
      scene.fog.density = 0.012;
      tower.userData.hub.rotation.y = lt * 0.85;
      arcs.userData.update(lt, 1.1, 4.8, 0.75);

      camera.position.set(lerp(-6.8, -4.4, k), lerp(4.6, 7.2, k), lerp(21.5, 18.8, k));
      camera.lookAt(0, 8.8, 0);
    }

    renderer.render(scene, camera);

    // Composite WebGL frame onto main 2D canvas
    vctx.drawImage(glCanvas, 0, 0, W, H);
    E.drawVignette(vctx, 0.56);

    // Crisp 2D HUD overlays per shot
    if (s1) {
      E.drawSafeTitle(vctx, 'SIGNAL LOST AT 01:21', 'NORTH OF PENINSULA • 35,000 FT');
    } else if (s2) {
      E.drawSafeTitle(vctx, 'BOUNDARY HANDOFF', 'TRANSIT CORRIDOR • LIVE TRACK');
    } else {
      const lt = t - 8.0;
      E.drawRadarHUD(vctx, {
        cx: 540,
        cy: 430,
        r: 220,
        t: lt,
        callsign: 'MAS370',
        line2: '350  471',
        line3: '2157',
        vanishAt: 2.2,
        title: 'MILITARY PRIMARY RADAR',
      });
      E.drawDigitalClock(vctx, '01:21', 830, 128);
      E.drawSafeTitle(vctx, 'TRANSPONDER OFFLINE', 'TRACK LOST ON SECONDARY RADAR');
    }

    // Subtle fade in/out
    const fade = Math.min(sstep(0, 0.35, t), 1 - sstep(DURATION - 0.45, DURATION, t));
    if (fade < 0.999) {
      vctx.fillStyle = `rgba(3,8,18,${1 - fade})`;
      vctx.fillRect(0, 0, W, H);
    }
  };
})();
