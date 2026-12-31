import * as THREE from '/three/build/three.module.js';
import {
  createConcreteApronMaps,
  createConcreteWallMaps,
  createWornDeckMaps,
  createPowderCoatMaps,
  createBrushedSteelMaps,
  createMeadowGrassMaps,
  createPressureGaugeMap,
  createContactAOTexture,
  createSkyDomeTexture,
  createDaylightEnvironment,
  createLeafClusterTexture,
  createPineBoughTexture,
} from './textures.js';

export const W = 1080;
export const H = 1920;

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const easeOutCubic = (u) => 1 - Math.pow(1 - clamp01(u), 3);
export const easeInOutCubic = (u) => {
  const x = clamp01(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const seg = (t, t0, t1) => clamp01((t - t0) / Math.max(1e-5, t1 - t0));

export function setCameraLerp(camera, posA, posB, tgtA, tgtB, u) {
  camera.position.set(lerp(posA[0], posB[0], u), lerp(posA[1], posB[1], u), lerp(posA[2], posB[2], u));
  camera.lookAt(lerp(tgtA[0], tgtB[0], u), lerp(tgtA[1], tgtB[1], u), lerp(tgtA[2], tgtB[2], u));
  camera.updateMatrixWorld(true);
}

/**
 * Bootstraps the calibrated v2 Engineering Diorama WebGL renderer,
 * hazy overcast daylight sky/fog, PMREM IBL, and grounded shadow rig.
 */
export function createDioramaEngine(webglCanvas, outCanvas, opts = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas: webglCanvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping ?? THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#C5C9CE');
  scene.fog = new THREE.Fog('#C4CDD3', opts.fogNear ?? 44, opts.fogFar ?? 168);

  scene.environment = createDaylightEnvironment(renderer);
  scene.environmentIntensity = opts.envIntensity ?? 0.42;

  const camera = new THREE.PerspectiveCamera(opts.fov ?? 36, W / H, 0.2, 340);
  camera.position.set(-11.8, 7.1, 11.4);
  camera.lookAt(0.25, 2.55, 0.25);

  const skyTex = createSkyDomeTexture();
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(260, 32, 20),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
  );
  scene.add(skyDome);

  const keySun = new THREE.DirectionalLight('#FFF3E0', opts.sunIntensity ?? 2.95);
  keySun.position.set(-13.5, 22.5, 10.5);
  keySun.target.position.set(0.5, 1.0, 1.2);
  keySun.castShadow = true;
  keySun.shadow.mapSize.set(2048, 2048);
  keySun.shadow.camera.near = 6;
  keySun.shadow.camera.far = 64;
  const f = opts.shadowFrustum ?? 15;
  keySun.shadow.camera.left = -f;
  keySun.shadow.camera.right = f;
  keySun.shadow.camera.top = f;
  keySun.shadow.camera.bottom = -f;
  keySun.shadow.bias = -0.00035;
  keySun.shadow.normalBias = 0.022;
  keySun.shadow.radius = 2.4;
  scene.add(keySun, keySun.target);

  const hemiFill = new THREE.HemisphereLight('#BFD2E4', '#6E675D', opts.hemiIntensity ?? 0.68);
  scene.add(hemiFill);

  const rimFill = new THREE.DirectionalLight('#C8D8E8', opts.rimIntensity ?? 0.22);
  rimFill.position.set(18, 12, -16);
  scene.add(rimFill);

  const ctx2d = outCanvas.getContext('2d');

  function renderFrame(drawOverlayFn) {
    scene.updateMatrixWorld(true);
    renderer.render(scene, camera);
    ctx2d.clearRect(0, 0, W, H);
    ctx2d.drawImage(webglCanvas, 0, 0, W, H);
    if (typeof drawOverlayFn === 'function') {
      drawOverlayFn(ctx2d, camera, W, H);
    }
  }

  return { renderer, scene, camera, keySun, hemiFill, rimFill, ctx2d, renderFrame, W, H };
}

/**
 * Calibrated v2 PBR material & foliage palette matching style_blueprint.md.
 */
export function createPaletteMaterials() {
  const aoCircleTex = createContactAOTexture('circle');
  const aoRectTex = createContactAOTexture('rect');

  const apronMaps = createConcreteApronMaps(10, 9);
  const concreteApronMat = new THREE.MeshStandardMaterial({
    map: apronMaps.map,
    bumpMap: apronMaps.bumpMap,
    bumpScale: 0.026,
    roughnessMap: apronMaps.roughnessMap,
    roughness: 1.0,
    metalness: 0.0,
  });

  const wallMaps = createConcreteWallMaps(5, 1);
  const concreteWallMat = new THREE.MeshStandardMaterial({
    map: wallMaps.map,
    bumpMap: wallMaps.bumpMap,
    bumpScale: 0.026,
    roughness: 0.9,
    metalness: 0.0,
  });

  const curbTopMaps = createConcreteWallMaps(2, 2);
  const concreteCurbMat = new THREE.MeshStandardMaterial({
    map: curbTopMaps.map,
    bumpMap: curbTopMaps.bumpMap,
    bumpScale: 0.022,
    roughness: 0.88,
    metalness: 0.0,
  });

  const deckMaps = createWornDeckMaps();
  const wornDeckMat = new THREE.MeshStandardMaterial({
    map: deckMaps.map,
    bumpMap: deckMaps.bumpMap,
    bumpScale: 0.018,
    roughnessMap: deckMaps.roughnessMap,
    roughness: 1.0,
    metalness: 0.04,
  });

  const makePowder = (hex, seed, baseRough, verticalWeather, metal) => {
    const m = createPowderCoatMaps(hex, seed, baseRough, verticalWeather);
    return new THREE.MeshStandardMaterial({
      map: m.map,
      roughnessMap: m.roughnessMap,
      roughness: 1.0,
      metalness: metal,
    });
  };

  const orangeMat = makePowder('#DF5A2B', 701, 0.39, false, 0.1);
  const hatchOrangeMat = makePowder('#D95324', 702, 0.43, true, 0.14);
  const valveCoat = createPowderCoatMaps('#DA451C', 703, 0.27, false);
  const valveOrangeMat = new THREE.MeshPhysicalMaterial({
    map: valveCoat.map,
    roughnessMap: valveCoat.roughnessMap,
    roughness: 1.0,
    metalness: 0.14,
    clearcoat: 0.74,
    clearcoatRoughness: 0.18,
  });

  const orangeBeaconMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#EA632E'),
    emissive: new THREE.Color('#B8390E'),
    emissiveIntensity: 0.26,
    roughness: 0.34,
    metalness: 0.08,
  });

  const tealMat = makePowder('#156F82', 704, 0.48, true, 0.18);
  const slateMat = makePowder('#354D5F', 705, 0.50, true, 0.18);
  const charcoalMat = makePowder('#2F3A44', 706, 0.52, false, 0.28);
  const creamMat = makePowder('#D1CAC4', 707, 0.42, false, 0.04);
  const roofMat = makePowder('#A2A9B0', 708, 0.62, false, 0.22);

  const darkUndersideMat = new THREE.MeshStandardMaterial({ color: '#192027', roughness: 0.85, metalness: 0.2 });
  const darkRecessMat = new THREE.MeshStandardMaterial({ color: '#1A2026', roughness: 0.86, metalness: 0.16 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: '#1F242B', roughness: 0.78, metalness: 0.05 });

  const steelMaps = createBrushedSteelMaps();
  const steelMat = new THREE.MeshStandardMaterial({
    map: steelMaps.map,
    roughnessMap: steelMaps.roughnessMap,
    bumpMap: steelMaps.bumpMap,
    bumpScale: 0.008,
    roughness: 0.95,
    metalness: 0.88,
  });

  const amberRodMat = new THREE.MeshStandardMaterial({ color: '#E4B07A', roughness: 0.28, metalness: 0.7 });
  const gaugeMat = new THREE.MeshStandardMaterial({ map: createPressureGaugeMap(), roughness: 0.25, metalness: 0.05 });

  const grassMaps = createMeadowGrassMaps(7, 5);
  const meadowMat = new THREE.MeshStandardMaterial({
    map: grassMaps.map,
    bumpMap: grassMaps.bumpMap,
    bumpScale: 0.03,
    roughness: 0.95,
    metalness: 0.0,
  });

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#4B3D2F', roughness: 0.93, metalness: 0.0 });
  const fenceWoodMat = new THREE.MeshStandardMaterial({ color: '#574838', roughness: 0.91, metalness: 0.0 });

  const leafTexA = createLeafClusterTexture(1501);
  const leafTexB = createLeafClusterTexture(1502);
  const leafCardMats = [
    new THREE.MeshStandardMaterial({ map: leafTexA, color: '#DCE3CC', alphaTest: 0.34, roughness: 0.94, metalness: 0.0, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: leafTexB, color: '#EDF2DD', alphaTest: 0.34, roughness: 0.93, metalness: 0.0, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: leafTexA, color: '#C4CEB2', alphaTest: 0.34, roughness: 0.95, metalness: 0.0, side: THREE.DoubleSide }),
  ];
  const deciduousCoreMat = new THREE.MeshStandardMaterial({ color: '#273610', roughness: 0.96, metalness: 0.0 });

  const pineTexA = createPineBoughTexture(1601);
  const pineTexB = createPineBoughTexture(1602);
  const pineBoughMats = [
    new THREE.MeshStandardMaterial({ map: pineTexA, color: '#C6D2BF', alphaTest: 0.38, roughness: 0.94, metalness: 0.0, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: pineTexB, color: '#D5E0CE', alphaTest: 0.38, roughness: 0.93, metalness: 0.0, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ map: pineTexA, color: '#E3ECE0', alphaTest: 0.38, roughness: 0.92, metalness: 0.0, side: THREE.DoubleSide }),
  ];
  const pineCoreMat = new THREE.MeshStandardMaterial({ color: '#1B2817', roughness: 0.96, metalness: 0.0 });
  const grassTuftMat = new THREE.MeshStandardMaterial({ color: '#5B6235', roughness: 0.94, side: THREE.DoubleSide });

  return {
    aoCircleTex,
    aoRectTex,
    concreteApronMat,
    concreteWallMat,
    concreteCurbMat,
    wornDeckMat,
    orangeMat,
    hatchOrangeMat,
    valveOrangeMat,
    orangeBeaconMat,
    tealMat,
    slateMat,
    charcoalMat,
    creamMat,
    roofMat,
    darkUndersideMat,
    darkRecessMat,
    rubberMat,
    steelMat,
    amberRodMat,
    gaugeMat,
    meadowMat,
    trunkMat,
    fenceWoodMat,
    grassTuftMat,
    treeMats: { trunkMat, pineBoughMats, pineCoreMat, leafCardMats, deciduousCoreMat, aoCircleTex },
  };
}
