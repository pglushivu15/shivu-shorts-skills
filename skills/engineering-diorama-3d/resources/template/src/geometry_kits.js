import * as THREE from '/three/build/three.module.js';
import { RoundedBoxGeometry } from '/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mulberry32 } from './textures.js';

// Helper: add shadow flags recursively
export function setShadows(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return obj;
}

// Helper: contact AO quad lying flat on local Y = yOffset
export function makeAOQuad(width, depth, aoTex, opacity = 0.42, yOffset = 0.008) {
  const geo = new THREE.PlaneGeometry(width, depth);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: aoTex,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = yOffset;
  mesh.renderOrder = 1;
  return mesh;
}

// Helper: hexagonal bolt head + washer
const sharedHexBoltGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.026, 6);
const sharedWasherGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.01, 12);

export function makeHexBolt(steelMat, scale = 1.0) {
  const g = new THREE.Group();
  const washer = new THREE.Mesh(sharedWasherGeo, steelMat);
  washer.position.y = 0.005;
  const head = new THREE.Mesh(sharedHexBoltGeo, steelMat);
  head.position.y = 0.02;
  g.add(washer, head);
  g.scale.setScalar(scale);
  return g;
}

// ---------------------------------------------------------------------------
// 1. TRUE 3D CORRUGATED STEEL PANEL (Vertical Trapezoidal Ribs along X, facing +Z)
// ---------------------------------------------------------------------------
export function createCorrugatedPanel(width, height, ribPitch, ribDepth, backThick, material) {
  const shape = new THREE.Shape();
  const count = Math.max(2, Math.floor(width / ribPitch));
  const actualPitch = width / count;
  const xStart = -width / 2;

  // Back flat edge at y = 0, front corrugated ribs protruding toward y = +ribDepth
  // (After Extrude along Z by `height` and rotateX(-PI/2), X stays X, shape-Y becomes -Z!
  //  So draw front ribs at y = -ribDepth so after rotateX(-PI/2) they face +Z cleanly.)
  shape.moveTo(xStart, backThick);
  shape.lineTo(xStart + width, backThick);
  shape.lineTo(xStart + width, 0);

  for (let i = count - 1; i >= 0; i--) {
    const x0 = xStart + i * actualPitch;
    const x1 = x0 + actualPitch * 0.18;
    const x2 = x0 + actualPitch * 0.34;
    const x3 = x0 + actualPitch * 0.66;
    const x4 = x0 + actualPitch * 0.82;
    shape.lineTo(x4, 0);
    shape.lineTo(x3, -ribDepth);
    shape.lineTo(x2, -ribDepth);
    shape.lineTo(x1, 0);
    shape.lineTo(x0, 0);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 1,
  });
  // Rotate so extrusion axis (Z: 0..height) becomes +Y (0..height), and shape-Y (-ribDepth) becomes +Z
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();

  // Fix UVs for clean powder-coat / weathering mapping (0..1 across width & height)
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const px = (pos.getX(i) + width / 2) / width;
    const py = 1.0 - pos.getY(i) / height;
    uv.setXY(i, px * (width / 4), py);
  }
  uv.needsUpdate = true;

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ---------------------------------------------------------------------------
// 2. TRUE 3D STANDING-SEAM COOL-GREY ROOF
// ---------------------------------------------------------------------------
export function createStandingSeamRoof(width, depth, seamSpacing, roofMat, trimMat) {
  const group = new THREE.Group();

  // Subtle crowned roof deck slab
  const slabGeo = new RoundedBoxGeometry(width, 0.22, depth, 2, 0.04);
  const slab = new THREE.Mesh(slabGeo, roofMat);
  slab.position.y = 0.11;
  group.add(slab);

  // Standing seam ribs running front-to-back along Z
  const count = Math.floor(width / seamSpacing);
  const ribGeo = new RoundedBoxGeometry(0.055, 0.075, depth - 0.08, 2, 0.015);
  const inst = new THREE.InstancedMesh(ribGeo, roofMat, count + 1);
  const dummy = new THREE.Object3D();
  for (let i = 0; i <= count; i++) {
    const rx = -width / 2 + 0.15 + (i / count) * (width - 0.3);
    dummy.position.set(rx, 0.23, 0);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.castShadow = true;
  inst.receiveShadow = true;
  group.add(inst);

  // Front overhang fascia trim + dark recessed underside eave soffit for crisp architectural overhang shadow
  const trim = new THREE.Mesh(new RoundedBoxGeometry(width + 0.08, 0.12, 0.18, 2, 0.025), trimMat);
  trim.position.set(0, 0.07, depth / 2 + 0.05);
  group.add(trim);

  const eaveSoffit = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.05, 0.34), trimMat);
  eaveSoffit.position.set(0, -0.015, depth / 2 - 0.05);
  group.add(eaveSoffit);

  return setShadows(group, true, true);
}

// ---------------------------------------------------------------------------
// 3. INDUSTRIAL ACCESS LADDER
// ---------------------------------------------------------------------------
export function createIndustrialLadder(height, width, mat) {
  const g = new THREE.Group();
  const railGeo = new THREE.CylinderGeometry(0.028, 0.028, height, 8);
  const leftRail = new THREE.Mesh(railGeo, mat);
  leftRail.position.set(-width / 2, height / 2, 0);
  const rightRail = new THREE.Mesh(railGeo, mat);
  rightRail.position.set(width / 2, height / 2, 0);
  g.add(leftRail, rightRail);

  const rungCount = Math.floor(height / 0.36);
  const rungGeo = new THREE.CylinderGeometry(0.02, 0.02, width, 8);
  rungGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < rungCount; i++) {
    const rung = new THREE.Mesh(rungGeo, mat);
    rung.position.set(0, 0.24 + i * 0.36, 0);
    g.add(rung);
  }

  // Wall standoff brackets
  const brkGeo = new THREE.BoxGeometry(0.045, 0.05, 0.16);
  for (const ry of [0.35, height * 0.5, height - 0.35]) {
    for (const rx of [-width / 2, width / 2]) {
      const b = new THREE.Mesh(brkGeo, mat);
      b.position.set(rx, ry, -0.08);
      g.add(b);
    }
  }
  return setShadows(g, true, true);
}

// ---------------------------------------------------------------------------
// 4. RECESSED LOUVER EXHAUST VENT
// ---------------------------------------------------------------------------
export function createLouverVent(width, height, depth, frameMat, slatMat, recessMat) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 2, 0.02), frameMat);
  g.add(frame);

  const recess = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, height - 0.1, 0.02), recessMat);
  recess.position.z = depth * 0.42;
  g.add(recess);

  const slats = 5;
  const slatGeo = new THREE.BoxGeometry(width - 0.14, 0.024, 0.065);
  for (let i = 0; i < slats; i++) {
    const t = (i + 0.5) / slats - 0.5;
    const s = new THREE.Mesh(slatGeo, slatMat);
    s.position.set(0, t * (height - 0.12), depth * 0.46);
    s.rotation.x = 0.35;
    g.add(s);
  }
  return setShadows(g, true, true);
}

// ---------------------------------------------------------------------------
// 5. SAFETY-ORANGE SLIDING MAINTENANCE HATCH (Pump-House Detail from ref_12_2s/ref_06_2s)
// ---------------------------------------------------------------------------
export function createSlidingHatchDoor(width, height, orangeMat, charcoalMat, steelMat, creamMat) {
  const g = new THREE.Group();

  // Dark charcoal perimeter door frame & top sliding track
  const trackTop = new THREE.Mesh(new RoundedBoxGeometry(width + 0.55, 0.16, 0.22, 2, 0.025), charcoalMat);
  trackTop.position.set(0, height + 0.06, 0.07);
  const trackBot = new THREE.Mesh(new RoundedBoxGeometry(width + 0.35, 0.13, 0.18, 2, 0.02), charcoalMat);
  trackBot.position.set(0, 0.05, 0.06);
  const frameL = new THREE.Mesh(new RoundedBoxGeometry(0.15, height + 0.04, 0.18, 2, 0.02), charcoalMat);
  frameL.position.set(-width / 2 - 0.04, height / 2, 0.06);
  const frameR = new THREE.Mesh(new RoundedBoxGeometry(0.15, height + 0.04, 0.18, 2, 0.02), charcoalMat);
  frameR.position.set(width / 2 + 0.04, height / 2, 0.06);
  g.add(trackTop, trackBot, frameL, frameR);

  // Deep-ribbed corrugated safety-orange hatch leaf
  const leaf = createCorrugatedPanel(width - 0.06, height - 0.1, 0.24, 0.095, 0.08, orangeMat);
  leaf.position.set(0, 0.09, 0.05);
  g.add(leaf);

  // Horizontal cream-white reflective stripe near lower portion of hatch
  const stripe = new THREE.Mesh(new RoundedBoxGeometry(width - 0.08, 0.09, 0.04, 1, 0.01), creamMat);
  stripe.position.set(0, height * 0.24, 0.13);
  g.add(stripe);

  // Twin vertical brushed-steel cam lock rods + mounting brackets + handles
  const rodGeo = new THREE.CylinderGeometry(0.032, 0.032, height - 0.04, 10);
  const bracketGeo = new RoundedBoxGeometry(0.11, 0.11, 0.11, 2, 0.015);
  const handleGeo = new RoundedBoxGeometry(0.28, 0.055, 0.055, 2, 0.015);

  for (const rx of [-width * 0.31, width * 0.33]) {
    const rod = new THREE.Mesh(rodGeo, steelMat);
    rod.position.set(rx, height / 2 + 0.02, 0.15);
    g.add(rod);

    for (const frac of [0.12, 0.35, 0.65, 0.9]) {
      const brk = new THREE.Mesh(bracketGeo, charcoalMat);
      brk.position.set(rx, height * frac, 0.14);
      g.add(brk);
    }

    const handle = new THREE.Mesh(handleGeo, steelMat);
    handle.position.set(rx + 0.14, height * 0.43, 0.17);
    g.add(handle);
  }

  return setShadows(g, true, true);
}

// ---------------------------------------------------------------------------
// 6. CHUNKY BEVELED CREAM & ORANGE SEAL-CLAMP BLOCK (Deck Edge Bumper / Target)
// ---------------------------------------------------------------------------
export function createSealClampBlock(creamMat, orangeMat, steelMat, aoTex) {
  const g = new THREE.Group();

  // Main beveled cream-white block (sleeker scale matching ref_06_2s breathing room)
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.29, 1.08, 3, 0.048), creamMat);
  body.position.y = 0.145;
  g.add(body);

  // Recessed/flush safety-orange warning inset panel on both -X and +X faces
  const insetGeo = new RoundedBoxGeometry(0.03, 0.145, 0.92, 2, 0.01);
  const insetL = new THREE.Mesh(insetGeo, orangeMat);
  insetL.position.set(-0.152, 0.142, 0);
  const insetR = new THREE.Mesh(insetGeo, orangeMat);
  insetR.position.set(0.152, 0.142, 0);
  g.add(insetL, insetR);

  // 3 cream-white vertical divider tabs across the orange band (signature motif of ref_06_2s!)
  const tabGeo = new RoundedBoxGeometry(0.04, 0.165, 0.095, 2, 0.008);
  for (const tz of [-0.28, 0.0, 0.28]) {
    const tabL = new THREE.Mesh(tabGeo, creamMat);
    tabL.position.set(-0.156, 0.142, tz);
    const tabR = new THREE.Mesh(tabGeo, creamMat);
    tabR.position.set(0.156, 0.142, tz);
    g.add(tabL, tabR);
  }

  // 3 brushed-steel hex bolts neatly spaced on top face
  for (const tz of [-0.34, 0.0, 0.34]) {
    const bolt = makeHexBolt(steelMat, 0.95);
    bolt.position.set(0, 0.29, tz);
    g.add(bolt);
  }

  // Soft grounded contact AO underneath block on deck
  if (aoTex) {
    g.add(makeAOQuad(0.48, 1.28, aoTex, 0.38, 0.005));
  }

  return setShadows(g, true, true);
}

// ---------------------------------------------------------------------------
// 7. COMPACT CORNER BEACON / PRESSURE SENSOR BLOCK
// ---------------------------------------------------------------------------
export function createCornerBeacon(charcoalMat, orangeCapMat, steelMat, aoTex) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.2, 0.46, 3, 0.035), charcoalMat);
  base.position.y = 0.1;
  g.add(base);

  // Brushed steel side brackets cradling the glowing-orange cylindrical sensor lens
  const cheekGeo = new RoundedBoxGeometry(0.24, 0.14, 0.06, 2, 0.015);
  for (const cz of [-0.17, 0.17]) {
    const c = new THREE.Mesh(cheekGeo, steelMat);
    c.position.set(0, 0.22, cz);
    g.add(c);
  }

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.29, 16), orangeCapMat);
  cap.rotation.x = Math.PI / 2;
  cap.position.y = 0.23;
  g.add(cap);

  if (aoTex) {
    g.add(makeAOQuad(0.48, 0.62, aoTex, 0.36, 0.005));
  }

  return setShadows(g, true, true);
}

// ---------------------------------------------------------------------------
// 8. TELESCOPIC HYDRAULIC LIFT RAM (With Optional Side Lock Collar)
// ---------------------------------------------------------------------------
export function createHydraulicRam(totalHeight, mats, options = {}) {
  const g = new THREE.Group();
  const { charcoalMat, orangeMat, steelMat, rubberMat, aoRectTex, aoCircleTex } = mats;
  const hasLockCollar = !!options.hasLockCollar;

  // Heavy chamfered charcoal steel base shoe bolted to concrete
  const baseShoe = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.17, 0.76, 3, 0.038), charcoalMat);
  baseShoe.position.y = 0.085;
  g.add(baseShoe);

  // 4 hex bolts on base shoe corners
  for (const bx of [-0.26, 0.26]) {
    for (const bz of [-0.26, 0.26]) {
      const b = makeHexBolt(steelMat, 1.15);
      b.position.set(bx, 0.17, bz);
      g.add(b);
    }
  }

  // Stepped collar ring
  const lowerFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.32, 0.1, 20), charcoalMat);
  lowerFlange.position.y = 0.21;
  g.add(lowerFlange);

  // Safety-orange hydraulic outer barrel (compact lower jacket so gleaming steel piston reads tall!)
  const barrelH = Math.min(0.74, totalHeight * 0.38);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.23, barrelH, 24), orangeMat);
  barrel.position.y = 0.25 + barrelH / 2;
  g.add(barrel);

  // Upper gland flange + dark rubber wiper seal ring
  const glandY = 0.25 + barrelH;
  const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.085, 24), charcoalMat);
  gland.position.y = glandY + 0.04;
  const wiper = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.195, 0.065, 20), rubberMat);
  wiper.position.y = glandY + 0.105;
  g.add(gland, wiper);

  // Gleaming brushed-steel telescopic piston shaft rising into deck sub-frame
  const rodH = Math.max(0.5, totalHeight - glandY - 0.13);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, rodH, 24), steelMat);
  rod.position.y = glandY + 0.12 + rodH / 2;
  g.add(rod);

  // Upper charcoal clevis mount under deck
  const upperMount = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.17, 0.56, 2, 0.03), charcoalMat);
  upperMount.position.y = totalHeight - 0.07;
  g.add(upperMount);

  // Optional side hydraulic locking collar assembly (protruding cleanly toward -Z inner side, clear of right arrow!)
  let lockAnchorLocal = null;
  if (hasLockCollar) {
    const lockY = glandY + 0.08;
    const lockGroup = new THREE.Group();
    lockGroup.position.set(-0.08, lockY, -0.24);

    // Chamfered brushed-steel clamp block
    const block = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.3, 0.3, 3, 0.042), steelMat);
    block.position.z = -0.06;
    lockGroup.add(block);

    // Dark charcoal cylindrical lock sleeve protruding cleanly along -Z (visible to left of right ram!)
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.15, 20), charcoalMat);
    sleeve.rotation.x = Math.PI / 2;
    sleeve.position.z = -0.24;
    lockGroup.add(sleeve);

    // Safety-orange rounded hydraulic lock pin cap
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.1, 20), orangeMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.z = -0.34;
    const pinDome = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), orangeMat);
    pinDome.scale.set(1, 1, 0.48);
    pinDome.position.z = -0.39;
    lockGroup.add(pin, pinDome);

    g.add(lockGroup);
    lockAnchorLocal = new THREE.Vector3(-0.08, lockY, -0.60);
  }

  // Deep grounded contact AO shadow beneath heavy steel shoe
  if (aoRectTex) {
    g.add(makeAOQuad(1.48, 1.48, aoRectTex, 0.64, 0.008));
  } else if (aoCircleTex) {
    g.add(makeAOQuad(1.52, 1.52, aoCircleTex, 0.6, 0.008));
  }

  setShadows(g, true, true);
  g.userData.lockAnchorLocal = lockAnchorLocal;
  return g;
}

// ---------------------------------------------------------------------------
// 9. ORIGINAL HERO SCULPTURE: ROTARY PRESSURE-RELIEF VALVE & HYDRO-MANIFOLD
//    (100% original civil/hydroelectric engineering hardware — ZERO vehicles!)
// ---------------------------------------------------------------------------
export function createRotaryValveAssembly(mats) {
  const g = new THREE.Group();
  const {
    valveOrangeMat,
    tealMat,
    charcoalMat,
    steelMat,
    amberRodMat,
    creamMat,
    gaugeMat,
    aoRectTex,
  } = mats;

  const barrelCenterY = 0.86;
  const barrelRadius = 0.56;
  const barrelLen = 2.48;

  // 9A. Twin heavy cast-iron U-cradle support pedestals bolted to deck
  const cradleShape = new THREE.Shape();
  cradleShape.moveTo(-0.78, 0);
  cradleShape.lineTo(0.78, 0);
  cradleShape.lineTo(0.68, 0.66);
  cradleShape.absarc(0, barrelCenterY, barrelRadius + 0.02, -0.32, Math.PI + 0.32, true);
  cradleShape.lineTo(-0.78, 0);

  const cradleGeo = new THREE.ExtrudeGeometry(cradleShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  cradleGeo.translate(0, 0, -0.14);

  for (const cz of [-0.82, 0.82]) {
    const cradle = new THREE.Mesh(cradleGeo, charcoalMat);
    cradle.position.set(0, 0.06, cz);
    g.add(cradle);

    // Wide flanged base footplate + 4 hex bolts per cradle
    const foot = new THREE.Mesh(new RoundedBoxGeometry(1.76, 0.09, 0.48, 2, 0.02), charcoalMat);
    foot.position.set(0, 0.045, cz);
    g.add(foot);

    for (const bx of [-0.74, 0.74]) {
      for (const bz of [-0.14, 0.14]) {
        const bolt = makeHexBolt(steelMat, 0.95);
        bolt.position.set(bx, 0.09, cz + bz);
        g.add(bolt);
      }
    }

    if (aoRectTex) {
      const ao = makeAOQuad(2.05, 0.78, aoRectTex, 0.44, 0.006);
      ao.position.z = cz;
      g.add(ao);
    }
  }

  // Broad soft underside contact-AO shadow directly beneath main valve cylinder
  if (aoRectTex) {
    g.add(makeAOQuad(1.9, 3.1, aoRectTex, 0.3, 0.004));
  }

  // 9B. Vermilion-Orange Cylindrical High-Pressure Valve Body (horizontal along Z)
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(barrelRadius, barrelRadius, barrelLen, 36),
    valveOrangeMat
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.y = barrelCenterY;
  g.add(barrel);

  // Domed end caps & bolted machined steel end flanges
  for (const dir of [-1, 1]) {
    const zEnd = dir * (barrelLen / 2);

    // Heavy beveled flange collar
    const flange = new THREE.Mesh(
      new THREE.CylinderGeometry(barrelRadius + 0.11, barrelRadius + 0.11, 0.12, 32),
      charcoalMat
    );
    flange.rotation.x = Math.PI / 2;
    flange.position.set(0, barrelCenterY, zEnd - dir * 0.02);
    g.add(flange);

    // Smooth vermilion pressure dome
    const dome = new THREE.Mesh(new THREE.SphereGeometry(barrelRadius * 0.96, 28, 18), valveOrangeMat);
    dome.scale.set(1, 1, 0.48);
    dome.position.set(0, barrelCenterY, zEnd + dir * 0.03);
    g.add(dome);

    // Brushed steel center blind hub cap
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.12, 20), steelMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(0, barrelCenterY, zEnd + dir * 0.26);
    g.add(hub);

    // Ring of 12 silver hex bolts around flange face
    const boltCount = 12;
    for (let i = 0; i < boltCount; i++) {
      const a = (i / boltCount) * Math.PI * 2;
      const b = makeHexBolt(steelMat, 0.85);
      b.position.set(
        Math.cos(a) * (barrelRadius + 0.055),
        barrelCenterY + Math.sin(a) * (barrelRadius + 0.055),
        zEnd + dir * 0.04
      );
      b.rotation.x = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      g.add(b);
    }
  }

  // Two bold stiffening collar rings around barrel
  for (const rz of [-0.46, 0.46]) {
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(barrelRadius + 0.045, barrelRadius + 0.045, 0.11, 32),
      charcoalMat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, barrelCenterY, rz);
    g.add(ring);

    const trimRing = new THREE.Mesh(
      new THREE.CylinderGeometry(barrelRadius + 0.058, barrelRadius + 0.058, 0.035, 32),
      steelMat
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.set(0, barrelCenterY, rz);
    g.add(trimRing);
  }

  // 9C. Camera-Facing Side Relief Manifold Box & Machined Nozzles (-X face of barrel)
  const sideManifold = new THREE.Mesh(
    new RoundedBoxGeometry(0.24, 0.44, 0.82, 3, 0.035),
    charcoalMat
  );
  sideManifold.position.set(-barrelRadius - 0.04, barrelCenterY - 0.06, 0);
  g.add(sideManifold);

  for (const nz of [-0.26, -0.085, 0.085, 0.26]) {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.14, 14), steelMat);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.set(-barrelRadius - 0.18, barrelCenterY - 0.06, nz);
    g.add(nozzle);
  }

  // 9D. Dual Curved Bypass Pressure Conduits (sweeping from barrel sides down into deck ports!)
  const makeBypassPipe = (sideSign, zOffset) => {
    const pts = [
      new THREE.Vector3(sideSign * (barrelRadius - 0.04), barrelCenterY + 0.06, zOffset),
      new THREE.Vector3(sideSign * (barrelRadius + 0.34), barrelCenterY + 0.04, zOffset),
      new THREE.Vector3(sideSign * (barrelRadius + 0.44), barrelCenterY - 0.24, zOffset),
      new THREE.Vector3(sideSign * (barrelRadius + 0.42), 0.12, zOffset),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.095, 16, false), charcoalMat);
    g.add(tube);

    // Steel collar band at upper bend
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.08, 16), steelMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.set(sideSign * (barrelRadius + 0.16), barrelCenterY + 0.055, zOffset);
    g.add(collar);

    // Bolted deck port flange at base
    const deckPort = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.12, 16), steelMat);
    deckPort.position.set(sideSign * (barrelRadius + 0.42), 0.06, zOffset);
    g.add(deckPort);
  };

  makeBypassPipe(-1, -0.82);
  makeBypassPipe(-1, 0.82);
  makeBypassPipe(1, -0.82);
  makeBypassPipe(1, 0.82);

  // 9E. Top-Mounted Industrial Teal Rotary Actuator Gearbox + Spoked Handwheel
  const gearboxY = barrelCenterY + barrelRadius + 0.26;
  const riserNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.26, 20), charcoalMat);
  riserNeck.position.set(0, barrelCenterY + barrelRadius + 0.06, 0);
  g.add(riserNeck);

  const gearbox = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.46, 0.78, 3, 0.05), tealMat);
  gearbox.position.set(0, gearboxY, 0);
  g.add(gearbox);

  // Top inspection cap + 4 silver corner bolts
  const topCap = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.07, 0.62, 2, 0.02), charcoalMat);
  topCap.position.set(0, gearboxY + 0.24, 0);
  g.add(topCap);
  for (const bx of [-0.2, 0.2]) {
    for (const bz of [-0.24, 0.24]) {
      const b = makeHexBolt(steelMat, 0.85);
      b.position.set(bx, gearboxY + 0.275, bz);
      g.add(b);
    }
  }

  // Side worm-drive electric motor cylinder on +Z side of gearbox
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.44, 20), charcoalMat);
  motor.rotation.x = Math.PI / 2;
  motor.position.set(0, gearboxY - 0.02, 0.56);
  g.add(motor);

  // Chunky spoked rotary handwheel protruding cleanly on camera-facing -X side of gearbox
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(-0.48, gearboxY + 0.02, 0);
  wheelGroup.rotation.y = Math.PI / 2;

  const wheelStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.26, 14), steelMat);
  wheelStem.rotation.x = Math.PI / 2;
  wheelStem.position.z = 0.08;
  wheelGroup.add(wheelStem);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.036, 12, 28), valveOrangeMat);
  wheelGroup.add(rim);

  const hubNut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 12), steelMat);
  hubNut.rotation.x = Math.PI / 2;
  wheelGroup.add(hubNut);

  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.54, 8), steelMat);
    spoke.rotation.z = (i * Math.PI) / 4;
    wheelGroup.add(spoke);
  }
  g.add(wheelGroup);

  // 9F. Warm-Amber Anodized Hydraulic Link Rod (material accent nod to ref_24_2s)
  const linkRod = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.72, 12), amberRodMat);
  linkRod.position.set(-0.34, gearboxY - 0.36, 0.42);
  linkRod.rotation.z = 0.24;
  g.add(linkRod);

  // 9G. Crisp Analog Pressure Gauge Dial on Top-Front Stem (facing camera -X / +Z!)
  const gaugeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 0.34, 12), steelMat);
  gaugeStem.position.set(-0.18, barrelCenterY + barrelRadius + 0.14, -0.78);
  g.add(gaugeStem);

  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(-0.18, barrelCenterY + barrelRadius + 0.34, -0.78);
  gaugeGroup.rotation.y = -Math.PI * 0.26; // Aim cleanly toward camera!

  const gaugeBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 24), steelMat);
  gaugeBezel.rotation.x = Math.PI / 2;
  const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.135, 24), gaugeMat);
  gaugeFace.position.z = 0.044;
  gaugeGroup.add(gaugeBezel, gaugeFace);
  g.add(gaugeGroup);

  // Subtle cream-white safety identification dash stripes on the valve cradle sides
  const dashGeo = new RoundedBoxGeometry(0.025, 0.075, 0.22, 1, 0.008);
  for (const dz of [-0.82, 0.82]) {
    const dash = new THREE.Mesh(dashGeo, creamMat);
    dash.position.set(-0.76, 0.26, dz);
    g.add(dash);
  }

  return setShadows(g, true, true);
}

// ---------------------------------------------------------------------------
// 10. FLUSH RECESSED CAST-IRON SPILLWAY DRAINAGE CHANNEL (Flush Slot + Bevel Teeth)
// ---------------------------------------------------------------------------
export function createNotchedDrainChannel(length, width, charcoalMat, recessMat) {
  const g = new THREE.Group();

  // Flush dark recessed spillway drain slot sitting tight to concrete apron
  const trench = new THREE.Mesh(new THREE.BoxGeometry(length, 0.012, width), recessMat);
  trench.position.y = 0.005;
  trench.receiveShadow = true;
  g.add(trench);

  // Subtle recessed dark-concrete edge casing hugging flush outside trench lips
  const lipStripGeo = new THREE.BoxGeometry(length, 0.008, 0.045);
  for (const side of [-1, 1]) {
    const lip = new THREE.Mesh(lipStripGeo, charcoalMat);
    lip.position.set(0, 0.004, side * (width / 2 + 0.015));
    lip.receiveShadow = true;
    g.add(lip);
  }

  // Low-profile flush-beveled modular cast-iron tooth blocks lining BOTH lips (height 0.022m — NOT raised ties!)
  const pitch = 0.29;
  const count = Math.floor(length / pitch);
  const toothGeo = new RoundedBoxGeometry(0.185, 0.024, 0.105, 2, 0.008);
  const inst = new THREE.InstancedMesh(toothGeo, charcoalMat, count * 2);
  const dummy = new THREE.Object3D();

  let idx = 0;
  for (let i = 0; i < count; i++) {
    const tx = -length / 2 + 0.16 + i * pitch;
    for (const side of [-1, 1]) {
      dummy.position.set(tx, 0.011, side * (width / 2 - 0.03));
      dummy.updateMatrix();
      inst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.castShadow = false;
  inst.receiveShadow = true;
  g.add(inst);

  // Recessed dark cast-iron grate bars tucked inside slot
  const slatGeo = new THREE.BoxGeometry(0.055, 0.014, width - 0.12);
  const slatInst = new THREE.InstancedMesh(slatGeo, charcoalMat, count);
  for (let i = 0; i < count; i++) {
    dummy.position.set(-length / 2 + 0.16 + i * pitch, 0.008, 0);
    dummy.updateMatrix();
    slatInst.setMatrixAt(i, dummy.matrix);
  }
  slatInst.instanceMatrix.needsUpdate = true;
  slatInst.receiveShadow = true;
  g.add(slatInst);

  return g;
}

// ---------------------------------------------------------------------------
// 11. SOFT JAGGED ALPINE SPRUCE PINE (Layered Textured Needle-Frond Branch Skirts)
// ---------------------------------------------------------------------------
export function createFacetedPineTree(seed, height, mats) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const { trunkMat, pineBoughMats, pineCoreMat, aoCircleTex } = mats;

  // Slender tapered weathered trunk
  const trunkH = height * 0.42;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.014, height * 0.026, trunkH, 7),
    trunkMat
  );
  trunk.position.y = trunkH / 2;
  g.add(trunk);

  // Subtle dark inner shadow spire core so gaps between jagged bough fringes read deep dark-spruce
  const coreH = height * 0.68;
  const core = new THREE.Mesh(
    new THREE.ConeGeometry(height * 0.085, coreH, 7),
    pineCoreMat
  );
  core.position.y = height * 0.28 + coreH / 2;
  g.add(core);

  // 7 overlapping flared drooping needle-frond branch skirts with alpha jagged lower fringes
  const tiers = 7;
  const baseStartY = height * 0.16;
  const foliageSpan = height * 0.84;

  for (let t = 0; t < tiers; t++) {
    const frac = t / (tiers - 1);
    const botR = height * (0.165 * (1 - frac * 0.72)) * (0.88 + rand() * 0.22);
    const topR = botR * (t === tiers - 1 ? 0.05 : 0.24);
    const tierH = (foliageSpan / tiers) * (2.05 - frac * 0.18);
    const segs = 10;

    // Open-ended fluted skirt so needle texture wraps organically around the circumference
    const skirtGeo = new THREE.CylinderGeometry(topR, botR, tierH, segs, 2, true);
    const pos = skirtGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const py = pos.getY(i);
      const px = pos.getX(i);
      const pz = pos.getZ(i);
      if (py < 0) {
        // Gentle organic flare & irregular branch droop
        const flare = 0.88 + rand() * 0.26;
        pos.setX(i, px * flare);
        pos.setZ(i, pz * flare);
        pos.setY(i, py - rand() * 0.12 * tierH);
      }
    }
    skirtGeo.computeVertexNormals();

    const matIdx = Math.min(pineBoughMats.length - 1, Math.floor(frac * pineBoughMats.length));
    const skirt = new THREE.Mesh(skirtGeo, pineBoughMats[matIdx]);
    skirt.position.y = baseStartY + frac * (foliageSpan * 0.82) + tierH * 0.3;
    skirt.rotation.y = rand() * Math.PI * 2;
    skirt.rotation.z = (rand() - 0.5) * 0.045;
    g.add(skirt);
  }

  g.rotation.z = (rand() - 0.5) * 0.035;
  g.rotation.x = (rand() - 0.5) * 0.025;

  if (aoCircleTex) {
    g.add(makeAOQuad(height * 0.38, height * 0.38, aoCircleTex, 0.42, 0.03));
  }

  return setShadows(g, true, true);
}

// ---------------------------------------------------------------------------
// 12. SOFT PAINTERLY LEAF-CLUSTER DECIDUOUS TREE (Alpha-Textured Leafy Canopy Cards)
// ---------------------------------------------------------------------------
const sharedCardGeo = new THREE.PlaneGeometry(1, 1);

export function createDeciduousTree(seed, height, mats) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const { trunkMat, leafCardMats, deciduousCoreMat, aoCircleTex } = mats;

  // Visible weathered wooden trunk & forked main limbs
  const trunkH = height * 0.48;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(height * 0.024, height * 0.042, trunkH, 7),
    trunkMat
  );
  trunk.position.y = trunkH / 2;
  g.add(trunk);

  for (const dir of [-1, 1]) {
    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(height * 0.012, height * 0.022, trunkH * 0.58, 6),
      trunkMat
    );
    limb.position.set(dir * height * 0.09, trunkH * 0.72, (rand() - 0.5) * 0.14);
    limb.rotation.z = -dir * (0.45 + rand() * 0.2);
    g.add(limb);
  }

  // Soft dark-olive interior core volume so light doesn't leak awkwardly through the center
  const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(height * 0.22, 10, 8), deciduousCoreMat);
  coreSphere.scale.set(1.15, 0.85, 1.1);
  coreSphere.position.set(0, height * 0.64, 0);
  g.add(coreSphere);

  // 22–26 overlapping angled painterly leaf-puff clusters (crossed/rotated cards facing camera & sky)
  const puffCount = 24 + Math.floor(rand() * 4);
  for (let i = 0; i < puffCount; i++) {
    const ang = (i / puffCount) * Math.PI * 2 + rand() * 0.55;
    const isTop = i < 6;
    const rad = isTop ? height * (0.04 + rand() * 0.14) : height * (0.14 + rand() * 0.22);
    const py = height * (isTop ? 0.72 + rand() * 0.2 : 0.46 + rand() * 0.34);
    const cardScale = height * (0.28 + rand() * 0.18);

    const mat = leafCardMats[Math.floor(rand() * leafCardMats.length)];

    // Crossed pair of tilted cards per leaf puff so it reads full & volumetric from any 3D angle!
    const puff = new THREE.Group();
    puff.position.set(Math.cos(ang) * rad, py, Math.sin(ang) * rad);

    const c1 = new THREE.Mesh(sharedCardGeo, mat);
    c1.scale.set(cardScale, cardScale * (0.88 + rand() * 0.22), 1);
    // Face roughly toward the 3/4 camera (-X, +Z) with gentle natural tilt
    c1.rotation.set((rand() - 0.5) * 0.55, -Math.PI * 0.25 + (rand() - 0.5) * 0.8, (rand() - 0.5) * 0.9);

    const c2 = new THREE.Mesh(sharedCardGeo, mat);
    c2.scale.set(cardScale * 0.92, cardScale * 0.92, 1);
    c2.rotation.set((rand() - 0.5) * 0.6, Math.PI * 0.25 + (rand() - 0.5) * 0.8, (rand() - 0.5) * 0.9);

    puff.add(c1, c2);
    g.add(puff);
  }

  if (aoCircleTex) {
    g.add(makeAOQuad(height * 0.68, height * 0.68, aoCircleTex, 0.4, 0.03));
  }

  return setShadows(g, true, true);
}

// ---------------------------------------------------------------------------
// 13. MISTY ALPINE MOUNTAIN RIDGE LAYER (Atmospheric Distance Background)
// ---------------------------------------------------------------------------
export function createMountainRidge(width, depth, baseY, peakAmp, seed, colorHex) {
  const rand = mulberry32(seed);
  const segX = 56;
  const segZ = 8;
  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const p1 = rand() * 10;
  const p2 = rand() * 10;
  const p3 = rand() * 10;

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const zNorm = 1 - Math.abs(z / (depth * 0.5)); // Peak highest along center spine
    const ridgeProfile =
      0.52 * Math.sin(x * 0.065 + p1) +
      0.32 * Math.sin(x * 0.135 + p2) +
      0.16 * Math.cos(x * 0.26 + p3);
    const h = Math.max(0, (ridgeProfile * 0.5 + 0.55) * peakAmp * Math.pow(zNorm, 0.72));
    pos.setY(i, baseY + h);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    roughness: 0.96,
    metalness: 0.0,
    flatShading: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}
