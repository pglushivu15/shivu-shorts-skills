import * as THREE from '/three/build/three.module.js';
import { RoundedBoxGeometry } from '/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createDioramaEngine,
  createPaletteMaterials,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  seg,
  setCameraLerp,
} from './engine.js';
import { mulberry32 } from './textures.js';
import {
  setShadows,
  makeAOQuad,
  createCorrugatedPanel,
  createStandingSeamRoof,
  createIndustrialLadder,
  createLouverVent,
  createSlidingHatchDoor,
  createSealClampBlock,
  createCornerBeacon,
  createHydraulicRam,
  createRotaryValveAssembly,
  createNotchedDrainChannel,
  createFacetedPineTree,
  createDeciduousTree,
  createMountainRidge,
} from './geometry_kits.js';
import {
  projectToScreen,
  drawHoloPerimeterStrip,
  drawMotionArrow,
  drawGlowingLeader,
  drawSegmentedLockArcs,
  drawCaption,
  drawFollowCTA,
} from './overlays.js';

/**
 * Starter multi-beat animated diorama (6.0 seconds, 24fps = 144 frames).
 * Replace or extend these beats with any original engineering subject!
 *
 * Renderer contract:
 *   - window.DURATION : total duration in seconds
 *   - window.seek(t)  : deterministically updates scene & renders frame at time t
 *   - window.READY    : true once fonts, scene, and first seek complete
 */
const DURATION = 6.0;
window.DURATION = DURATION;

async function init() {
  await document.fonts.ready;

  const webglCanvas = document.getElementById('webglCanvas');
  const outCanvas = document.getElementById('cv');
  const engine = createDioramaEngine(webglCanvas, outCanvas);
  const { scene, camera, renderFrame } = engine;
  const m = createPaletteMaterials();

  // -------------------------------------------------------------------------
  // 1. FOREGROUND WEATHERED CONCRETE APRON, FLUSH DRAINS & ABUTMENT CURB
  // -------------------------------------------------------------------------
  const apronGeo = new THREE.PlaneGeometry(66, 56);
  apronGeo.rotateX(-Math.PI / 2);
  const apron = new THREE.Mesh(apronGeo, m.concreteApronMat);
  apron.position.set(4, 0, 14);
  apron.receiveShadow = true;
  scene.add(apron);

  const chanNear = createNotchedDrainChannel(42, 0.36, m.charcoalMat, m.darkRecessMat);
  chanNear.position.set(4, 0, -0.35);
  scene.add(chanNear);

  const chanFront = createNotchedDrainChannel(42, 0.36, m.charcoalMat, m.darkRecessMat);
  chanFront.position.set(4, 0, 4.92);
  scene.add(chanFront);

  const slotMat = new THREE.MeshStandardMaterial({ color: '#34393E', roughness: 0.85, metalness: 0.12 });
  const slotGeo = new THREE.BoxGeometry(0.068, 0.008, 2.2);
  for (const [sx, sz] of [[-4.3, 2.25], [-1.1, 2.25], [-4.3, 7.5]]) {
    const slot = new THREE.Mesh(slotGeo, slotMat);
    slot.position.set(sx, 0.003, sz);
    slot.receiveShadow = true;
    scene.add(slot);
  }

  const frontCurbGroup = new THREE.Group();
  const curbBody = new THREE.Mesh(new RoundedBoxGeometry(3.25, 0.96, 2.85, 2, 0.04), m.concreteCurbMat);
  curbBody.position.set(-0.56, 0.48, 6.46);
  const curbLip = new THREE.Mesh(new RoundedBoxGeometry(3.37, 0.13, 2.96, 2, 0.03), m.creamMat);
  curbLip.position.set(-0.56, 0.94, 6.46);
  const curbDeckCap = new THREE.Mesh(new RoundedBoxGeometry(3.0, 0.04, 2.62, 1, 0.01), m.wornDeckMat);
  curbDeckCap.position.set(-0.56, 1.01, 6.46);
  const curbAO = makeAOQuad(3.95, 3.55, m.aoRectTex, 0.58, 0.007);
  curbAO.position.set(-0.56, 0.007, 6.46);
  frontCurbGroup.add(curbBody, curbLip, curbDeckCap, curbAO);
  scene.add(setShadows(frontCurbGroup, true, true));

  const backPier = setShadows(new THREE.Mesh(new RoundedBoxGeometry(3.35, 0.94, 3.4, 2, 0.04), m.concreteCurbMat));
  backPier.position.set(0.0, 0.47, -3.65);
  scene.add(backPier);

  // -------------------------------------------------------------------------
  // 2. ANIMATED HERO: ELEVATED HYDRAULIC SLUICE DECK, 4 LIFT RAMS & VALVE
  // -------------------------------------------------------------------------
  const deckThick = 0.29;
  const deckWidthX = 3.12;
  const deckLenZ = 6.55;
  const deckCenterZ = 1.52;
  const minDeckTopY = 1.55;
  const maxDeckTopY = 2.26;

  const underDeckAOBroad = makeAOQuad(4.8, 7.85, m.aoRectTex, 0.54, 0.006);
  underDeckAOBroad.position.set(0.45, 0.006, deckCenterZ - 0.16);
  const underDeckAOCore = makeAOQuad(3.45, 6.75, m.aoRectTex, 0.36, 0.007);
  underDeckAOCore.position.set(0.28, 0.007, deckCenterZ - 0.08);
  scene.add(underDeckAOBroad, underDeckAOCore);

  // Static hydraulic ram bases + dynamic inner steel rods
  const ramMats = {
    charcoalMat: m.charcoalMat,
    orangeMat: m.orangeMat,
    steelMat: m.steelMat,
    rubberMat: m.rubberMat,
    aoRectTex: m.aoRectTex,
    aoCircleTex: m.aoCircleTex,
  };
  const ramConfigs = [
    { x: -1.24, z: -1.14, lock: false },
    { x: -1.24, z: 4.18, lock: true },
    { x: 1.24, z: -1.14, lock: false },
    { x: 1.24, z: 4.18, lock: false },
  ];
  let lockCollarWorldAnchor = null;
  const extRods = [];
  for (const rc of ramConfigs) {
    const ram = createHydraulicRam(minDeckTopY - deckThick + 0.04, ramMats, { hasLockCollar: rc.lock });
    ram.position.set(rc.x, 0, rc.z);
    scene.add(ram);
    if (rc.lock && ram.userData.lockAnchorLocal) {
      lockCollarWorldAnchor = ram.userData.lockAnchorLocal.clone().add(ram.position);
    }
    const rod = setShadows(new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 1.4, 20), m.steelMat));
    rod.position.set(rc.x, 1.0, rc.z);
    scene.add(rod);
    extRods.push(rod);
  }

  // Elevating deck + valve group (local Y=0 corresponds to deckTopY!)
  const liftAssembly = new THREE.Group();
  scene.add(liftAssembly);

  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(deckWidthX - 0.08, 0.075, deckLenZ - 0.06), m.wornDeckMat);
  topSlab.position.set(0, -0.038, deckCenterZ);
  const topLip = new THREE.Mesh(new RoundedBoxGeometry(deckWidthX + 0.06, 0.068, deckLenZ + 0.06, 2, 0.016), m.charcoalMat);
  topLip.position.set(0, -0.036, deckCenterZ);
  const orangeWeb = new THREE.Mesh(new RoundedBoxGeometry(deckWidthX - 0.04, 0.175, deckLenZ - 0.02, 2, 0.018), m.orangeMat);
  orangeWeb.position.set(0, -0.155, deckCenterZ);
  const botLip = new THREE.Mesh(new RoundedBoxGeometry(deckWidthX + 0.02, 0.062, deckLenZ + 0.02, 2, 0.014), m.darkUndersideMat);
  botLip.position.set(0, -deckThick + 0.03, deckCenterZ);
  liftAssembly.add(topSlab, topLip, orangeWeb, botLip);

  const sideRecessGeo = new THREE.BoxGeometry(0.055, 0.09, deckLenZ - 0.16);
  for (const sx of [-1, 1]) {
    const ch = new THREE.Mesh(sideRecessGeo, m.charcoalMat);
    ch.position.set(sx * (deckWidthX / 2 - 0.015), -0.155, deckCenterZ);
    liftAssembly.add(ch);
  }
  const fasciaDashGeo = new RoundedBoxGeometry(0.024, 0.048, 0.25, 1, 0.008);
  for (let i = 0; i < 8; i++) {
    const d = new THREE.Mesh(fasciaDashGeo, m.creamMat);
    d.position.set(-deckWidthX / 2 - 0.005, -0.155, deckCenterZ - deckLenZ / 2 + 0.55 + i * 0.78);
    liftAssembly.add(d);
  }
  const girderGeo = new RoundedBoxGeometry(0.28, 0.22, deckLenZ - 0.55, 2, 0.025);
  for (const gx of [-1.22, 1.22]) {
    const girder = new THREE.Mesh(girderGeo, m.darkUndersideMat);
    girder.position.set(gx, -deckThick - 0.09, deckCenterZ);
    liftAssembly.add(girder);
  }

  for (const [idx, cz] of [-0.46, 1.48, 3.42].entries()) {
    const clampFront = createSealClampBlock(m.creamMat, m.orangeMat, m.steelMat, m.aoRectTex);
    clampFront.position.set(-deckWidthX / 2 + 0.21, 0, cz);
    liftAssembly.add(clampFront);
    if (idx !== 2) {
      const clampBack = createSealClampBlock(m.creamMat, m.orangeMat, m.steelMat, m.aoRectTex);
      clampBack.position.set(deckWidthX / 2 - 0.21, 0, cz);
      liftAssembly.add(clampBack);
    }
  }
  for (const bz of [-1.42, 4.44]) {
    const beacon = createCornerBeacon(m.charcoalMat, m.orangeBeaconMat, m.steelMat, m.aoRectTex);
    beacon.position.set(-deckWidthX / 2 + 0.21, 0, bz);
    liftAssembly.add(beacon);
  }

  const rotaryValve = createRotaryValveAssembly({
    valveOrangeMat: m.valveOrangeMat,
    tealMat: m.tealMat,
    charcoalMat: m.charcoalMat,
    steelMat: m.steelMat,
    amberRodMat: m.amberRodMat,
    creamMat: m.creamMat,
    gaugeMat: m.gaugeMat,
    aoRectTex: m.aoRectTex,
  });
  rotaryValve.position.set(0.14, 0, 1.38);
  liftAssembly.add(rotaryValve);
  setShadows(liftAssembly, true, true);

  // -------------------------------------------------------------------------
  // 3. DEEP-RIBBED CORRUGATED INDUSTRIAL PUMP-HOUSE (Z = -5.75)
  // -------------------------------------------------------------------------
  const pumpHouseGroup = new THREE.Group();
  const canalWallH = 0.88;
  const buildingZ = -5.75;
  const buildingDepth = 4.2;
  const wallH = 3.28;
  const baseY = canalWallH;

  const embankment = new THREE.Mesh(new RoundedBoxGeometry(44, canalWallH, 5.2, 2, 0.04), m.concreteWallMat);
  embankment.position.set(6.5, canalWallH / 2, buildingZ - 1.75);
  const coping = new THREE.Mesh(new RoundedBoxGeometry(44, 0.13, 0.34, 2, 0.025), m.concreteCurbMat);
  coping.position.set(6.5, canalWallH + 0.03, buildingZ + 0.72);
  const embAO = makeAOQuad(44, 1.25, m.aoRectTex, 0.58, 0.007);
  embAO.position.set(6.5, 0.007, buildingZ + 0.92);
  pumpHouseGroup.add(embankment, coping, embAO);

  const baseSill = new THREE.Mesh(new RoundedBoxGeometry(42, 0.2, buildingDepth + 0.18, 2, 0.02), m.charcoalMat);
  baseSill.position.set(6.5, baseY + 0.1, buildingZ - buildingDepth / 2 + 0.18);
  const topHeader = new THREE.Mesh(new RoundedBoxGeometry(42, 0.22, buildingDepth + 0.22, 2, 0.02), m.darkUndersideMat);
  topHeader.position.set(6.5, baseY + wallH - 0.06, buildingZ - buildingDepth / 2 + 0.2);
  const coreBox = new THREE.Mesh(new THREE.BoxGeometry(41.6, wallH - 0.18, buildingDepth - 0.12), m.charcoalMat);
  coreBox.position.set(6.5, baseY + wallH / 2, buildingZ - buildingDepth / 2 + 0.06);
  pumpHouseGroup.add(baseSill, topHeader, coreBox);

  const bayLeft = createCorrugatedPanel(10.8, wallH - 0.18, 0.27, 0.125, 0.1, m.slateMat);
  bayLeft.position.set(-8.9, baseY + 0.12, buildingZ + 0.06);
  const bayCenter = createCorrugatedPanel(16.0, wallH - 0.18, 0.27, 0.13, 0.1, m.tealMat);
  bayCenter.position.set(4.6, baseY + 0.12, buildingZ + 0.06);
  const bayRight = createCorrugatedPanel(14.6, wallH - 0.18, 0.27, 0.125, 0.1, m.slateMat);
  bayRight.position.set(20.0, baseY + 0.12, buildingZ + 0.06);
  pumpHouseGroup.add(bayLeft, bayCenter, bayRight);

  const pilasterGeo = new RoundedBoxGeometry(0.24, wallH + 0.04, 0.32, 2, 0.025);
  for (const px of [-3.45, 12.65]) {
    const pil = new THREE.Mesh(pilasterGeo, m.charcoalMat);
    pil.position.set(px, baseY + wallH / 2, buildingZ + 0.18);
    pumpHouseGroup.add(pil);
  }
  const wallDashGeo = new RoundedBoxGeometry(0.42, 0.08, 0.04, 1, 0.01);
  for (let wx = -12.5; wx <= 25.0; wx += 0.92) {
    if (wx > 8.6 && wx < 11.9) continue;
    const wd = new THREE.Mesh(wallDashGeo, m.creamMat);
    wd.position.set(wx, baseY + 0.78, buildingZ + 0.22);
    pumpHouseGroup.add(wd);
  }
  const hatchDoor = createSlidingHatchDoor(2.9, 2.66, m.hatchOrangeMat, m.charcoalMat, m.steelMat, m.creamMat);
  hatchDoor.position.set(10.25, baseY + 0.18, buildingZ + 0.15);
  const vent1 = createLouverVent(1.32, 0.58, 0.2, m.charcoalMat, m.steelMat, m.darkRecessMat);
  vent1.position.set(-1.6, baseY + 0.58, buildingZ + 0.18);
  const vent2 = createLouverVent(1.25, 0.56, 0.2, m.charcoalMat, m.steelMat, m.darkRecessMat);
  vent2.position.set(14.5, baseY + 0.62, buildingZ + 0.18);
  pumpHouseGroup.add(hatchDoor, vent1, vent2);

  for (const lx of [-4.4, 2.4, 7.6, 12.1]) {
    const ladder = createIndustrialLadder(2.74, 0.42, m.charcoalMat);
    ladder.position.set(lx, baseY + 0.28, buildingZ + 0.28);
    pumpHouseGroup.add(ladder);
  }
  for (const [rx, rw] of [[-8.9, 10.9], [4.6, 16.1], [20.0, 14.7]]) {
    const roof = createStandingSeamRoof(rw, buildingDepth + 0.18, 0.34, m.roofMat, m.darkUndersideMat);
    roof.position.set(rx, baseY + wallH, buildingZ - buildingDepth / 2 + 0.12);
    pumpHouseGroup.add(roof);
  }
  scene.add(setShadows(pumpHouseGroup, true, true));

  // -------------------------------------------------------------------------
  // 4. ALPINE MEADOW, PAINTERLY FOLIAGE, UTILITY POLE & MISTY MOUNTAINS
  // -------------------------------------------------------------------------
  const landscapeGroup = new THREE.Group();
  scene.add(landscapeGroup);

  function meadowHeightAt(x, z) {
    const distBack = Math.max(0, -9.8 - z);
    const slope = distBack * 0.068;
    const undul =
      Math.sin(x * 0.07 + 0.4) * 0.36 * Math.min(1, distBack / 18) +
      Math.cos(x * 0.14 - z * 0.06) * 0.22 * Math.min(1, distBack / 14);
    return 1.02 + slope + undul;
  }

  const terrainGeo = new THREE.PlaneGeometry(210, 62, 64, 30);
  terrainGeo.rotateX(-Math.PI / 2);
  const tPos = terrainGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    tPos.setY(i, meadowHeightAt(tPos.getX(i) + 26, tPos.getZ(i) - 38));
  }
  terrainGeo.computeVertexNormals();
  const meadowMesh = new THREE.Mesh(terrainGeo, m.meadowMat);
  meadowMesh.position.set(26, 0, -38);
  meadowMesh.receiveShadow = true;
  landscapeGroup.add(meadowMesh);

  const tuftRand = mulberry32(2041);
  const tuftGeo = new THREE.ConeGeometry(0.055, 0.32, 3);
  tuftGeo.translate(0, 0.16, 0);
  const tuftInst = new THREE.InstancedMesh(tuftGeo, m.grassTuftMat, 360);
  const tDummy = new THREE.Object3D();
  for (let i = 0; i < 360; i++) {
    const tz = -11.5 - tuftRand() * 26;
    const xCenter = -11.8 + 1.081 * (11.4 - tz);
    const tx = xCenter + (tuftRand() - 0.5) * 38;
    tDummy.position.set(tx, meadowHeightAt(tx, tz) - 0.02, tz);
    tDummy.rotation.set((tuftRand() - 0.5) * 0.35, tuftRand() * Math.PI * 2, (tuftRand() - 0.5) * 0.35);
    const sc = 0.7 + tuftRand() * 0.8;
    tDummy.scale.set(sc, sc * (0.85 + tuftRand() * 0.45), sc);
    tDummy.updateMatrix();
    tuftInst.setMatrixAt(i, tDummy.matrix);
  }
  tuftInst.instanceMatrix.needsUpdate = true;
  landscapeGroup.add(tuftInst);

  const pinePlacements = [
    [18.8, -26.5, 4.8], [21.2, -28.5, 5.5], [23.2, -26.8, 4.5], [25.0, -30.0, 5.2],
    [26.8, -27.8, 4.7], [28.5, -31.2, 5.7], [30.2, -28.8, 4.9], [31.8, -30.5, 5.3],
    [33.2, -27.2, 4.2], [25.6, -22.2, 3.4], [31.6, -23.5, 5.1], [33.5, -25.8, 4.8],
    [35.4, -28.8, 5.4], [37.5, -24.8, 4.4], [39.8, -27.5, 5.0],
  ];
  pinePlacements.forEach(([px, pz, ph], idx) => {
    const pine = createFacetedPineTree(3100 + idx * 37, ph, m.treeMats);
    pine.position.set(px, meadowHeightAt(px, pz) - 0.08, pz);
    landscapeGroup.add(pine);
  });

  const decPlacements = [
    [10.4, -16.0, 3.2], [12.8, -16.8, 3.6], [15.4, -16.2, 3.8], [18.0, -17.2, 3.5],
    [20.4, -16.4, 3.3], [22.4, -17.6, 2.9], [32.6, -18.0, 3.0], [35.2, -18.6, 3.4],
  ];
  decPlacements.forEach(([dx, dz, dh], idx) => {
    const dec = createDeciduousTree(4200 + idx * 53, dh, m.treeMats);
    dec.position.set(dx, meadowHeightAt(dx, dz) - 0.08, dz);
    landscapeGroup.add(dec);
  });

  const ridgeNear = createMountainRidge(220, 26, 3.0, 6.8, 5101, '#6A7E7B');
  ridgeNear.position.set(52, 0, -48);
  const ridgeMid = createMountainRidge(280, 30, 4.2, 10.2, 5202, '#7B8F99');
  ridgeMid.position.set(72, 0, -66);
  const ridgeFar = createMountainRidge(360, 38, 5.2, 14.5, 5303, '#8F9EA8');
  ridgeFar.position.set(96, 0, -88);
  landscapeGroup.add(ridgeNear, ridgeMid, ridgeFar);

  // -------------------------------------------------------------------------
  // 5. DETERMINISTIC ANIMATION LOOP: window.seek(t)
  // -------------------------------------------------------------------------
  window.seek = function seek(t) {
    const time = Math.max(0, Math.min(DURATION, Number(t) || 0));

    // Beat 1 (0.0 -> 2.8s): Smooth hydraulic deck elevation
    const liftU = easeInOutCubic(seg(time, 0.2, 2.8));
    const curDeckTopY = lerp(minDeckTopY, maxDeckTopY, liftU);
    const curDeckBotY = curDeckTopY - deckThick;
    liftAssembly.position.y = curDeckTopY;

    for (const rod of extRods) {
      rod.position.y = curDeckBotY - 0.55;
    }
    underDeckAOBroad.material.opacity = lerp(0.64, 0.52, liftU);
    underDeckAOCore.material.opacity = lerp(0.46, 0.34, liftU);

    // Beat 2 (2.8 -> 6.0s): Continuous camera push-in + subtle valve micro-oscillation
    const camU = easeInOutCubic(seg(time, 0, DURATION));
    setCameraLerp(
      camera,
      [-12.3, 7.35, 11.9],
      [-10.9, 6.75, 10.5],
      [0.20, 2.40, 0.30],
      [0.35, 2.65, 0.20],
      camU
    );

    renderFrame((ctx, cam, W, H) => {
      // Refined 3D holographic cyan clearance strip along bottom front lip
      const lipPts = [
        new THREE.Vector3(-deckWidthX / 2 - 0.02, curDeckBotY + 0.01, deckCenterZ - deckLenZ / 2),
        new THREE.Vector3(-deckWidthX / 2 - 0.02, curDeckBotY + 0.01, deckCenterZ + deckLenZ / 2),
        new THREE.Vector3(deckWidthX / 2 + 0.02, curDeckBotY + 0.01, deckCenterZ + deckLenZ / 2),
      ].map((p) => projectToScreen(p, cam, W, H));
      drawHoloPerimeterStrip(ctx, lipPts);

      // Left & right upward arrows during lift beat
      if (time < 3.4) {
        const lBot = projectToScreen(new THREE.Vector3(-1.82, 0.16, -1.24), cam, W, H);
        const lTop = projectToScreen(new THREE.Vector3(-1.82, curDeckTopY + 0.14, -1.24), cam, W, H);
        const lx = Math.max(82, (lBot.x + lTop.x) * 0.5);
        drawMotionArrow(ctx, lx, lBot.y, lx, lTop.y, '#8CCFE0');

        const rBot = projectToScreen(new THREE.Vector3(-1.55, 0.16, 4.62), cam, W, H);
        const rTop = projectToScreen(new THREE.Vector3(-1.55, curDeckTopY + 0.14, 4.62), cam, W, H);
        const rx = Math.min(W - 84, (rBot.x + rTop.x) * 0.5);
        drawMotionArrow(ctx, rx, rBot.y, rx, rTop.y, '#8CCFE0');
      }

      // Segmented amber lock arcs appear once hydraulic lock engages
      if (lockCollarWorldAnchor && time >= 2.2) {
        const lock2D = projectToScreen(lockCollarWorldAnchor, cam, W, H);
        drawSegmentedLockArcs(ctx, lock2D.x, lock2D.y, 30);
      }

      // Caption & glowing leader callout (switches cleanly between Beat 1 and Beat 2)
      const capY = Math.round(H * 0.258);
      if (time < 3.0) {
        const clampW = new THREE.Vector3(-deckWidthX / 2 + 0.21, curDeckTopY + 0.29, 1.48);
        const clamp2D = projectToScreen(clampW, cam, W, H);
        drawGlowingLeader(ctx, clamp2D.x, capY + 68, clamp2D.x, clamp2D.y);
        drawCaption(ctx, 'SLUICE GATE', W * 0.5, capY, { fontSize: 94, fillHex: '#98E4F1' });
      } else {
        const valveW = new THREE.Vector3(0.14, curDeckTopY + 1.15, 1.38);
        const valve2D = projectToScreen(valveW, cam, W, H);
        drawGlowingLeader(ctx, valve2D.x, capY + 68, valve2D.x, valve2D.y, {
          glowHex: '#F48F78',
          coreHex: '#FFD9CE',
        });
        drawCaption(ctx, 'LOCKED IN PLACE', W * 0.5, capY, { fontSize: 84, fillHex: '#F48F78' });
        drawFollowCTA(ctx, W * 0.5, 1465, { alpha: seg(time, 3.2, 3.6) });
      }
    });
  };

  window.seek(2.8);
  window.READY = true;
}

init().catch((err) => {
  console.error('SCENE_FATAL:', err);
  window.FATAL_ERROR = String(err && err.stack ? err.stack : err);
});
