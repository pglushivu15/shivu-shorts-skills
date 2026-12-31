import * as THREE from '/three/build/three.module.js';

// Deterministic Mulberry32 PRNG
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth tileable 2D value noise (periodic on periodX, periodY)
function makeTileableNoise(seed, gridSize) {
  const rand = mulberry32(seed);
  const grid = new Float32Array(gridSize * gridSize);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();

  return function sample(u, v) {
    const x = ((u % 1) + 1) % 1 * gridSize;
    const y = ((v % 1) + 1) % 1 * gridSize;
    const x0 = Math.floor(x) % gridSize;
    const y0 = Math.floor(y) % gridSize;
    const x1 = (x0 + 1) % gridSize;
    const y1 = (y0 + 1) % gridSize;
    const fx = x - Math.floor(x);
    const fy = y - Math.floor(y);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const n00 = grid[y0 * gridSize + x0];
    const n10 = grid[y0 * gridSize + x1];
    const n01 = grid[y1 * gridSize + x0];
    const n11 = grid[y1 * gridSize + x1];
    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  };
}

function makeFbm(seed, baseGrid = 4, octaves = 4) {
  const layers = [];
  for (let o = 0; o < octaves; o++) {
    layers.push(makeTileableNoise(seed + o * 131, baseGrid * (1 << o)));
  }
  return function fbm(u, v) {
    let val = 0;
    let amp = 0.5;
    let sum = 0;
    for (let o = 0; o < octaves; o++) {
      val += layers[o](u, v) * amp;
      sum += amp;
      amp *= 0.5;
    }
    return val / sum;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(canvas, isColor = true, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function clamp255(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// ---------------------------------------------------------------------------
// 1. WEATHERED CONCRETE SPILLWAY APRON (Warm Taupe #9B9591 + Slab Joints + Mottling)
// ---------------------------------------------------------------------------
export function createConcreteApronMaps(repeatX = 4, repeatY = 4) {
  const size = 1024;
  const colCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const roughCanvas = makeCanvas(size, size);

  const cCtx = colCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const fbmBroad = makeFbm(101, 4, 4);
  const fbmMid = makeFbm(202, 12, 3);
  const rand = mulberry32(303);

  // Target warm dusty taupe concrete (#9B9591 sunlit with rich shadow contrast under stronger key/lower hemi)
  const baseR = 160;
  const baseG = 152;
  const baseB = 145;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      const broad = fbmBroad(u, v) - 0.5; // -0.5..0.5
      const mid = fbmMid(u, v) - 0.5;
      const grit = (rand() - 0.5) * 0.18;

      // Rich organic cloudy concrete mottling & weathered mineral stains (matches ref_06_2s!)
      const shade = broad * 56 + mid * 26 + grit * 19;
      const warmShift = (fbmMid(u + 0.37, v + 0.19) - 0.5) * 14;

      cImg.data[idx] = clamp255(baseR + shade + warmShift);
      cImg.data[idx + 1] = clamp255(baseG + shade + warmShift * 0.45);
      cImg.data[idx + 2] = clamp255(baseB + shade - warmShift * 0.55);
      cImg.data[idx + 3] = 255;

      const bv = clamp255(132 + mid * 60 + grit * 80);
      bImg.data[idx] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;

      // Roughness 0.85..0.95 (216..242)
      const rv = clamp255(230 - broad * 18 + grit * 18);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Subtle poured-slab tonal variation per quadrant (2x2 slabs per tile)
  const panelTints = [
    'rgba(255,248,240,0.038)',
    'rgba(58,52,46,0.048)',
    'rgba(54,48,44,0.032)',
    'rgba(248,242,235,0.032)',
  ];
  const half = size / 2;
  for (let py = 0; py < 2; py++) {
    for (let px = 0; px < 2; px++) {
      cCtx.fillStyle = panelTints[py * 2 + px];
      cCtx.fillRect(px * half, py * half, half, half);
    }
  }

  // Draw softly beveled weathered concrete expansion joints (no harsh razor-black digital bars!)
  const drawJointLine = (isHoriz, pos) => {
    const grad = isHoriz
      ? cCtx.createLinearGradient(0, pos - 22, 0, pos + 22)
      : cCtx.createLinearGradient(pos - 22, 0, pos + 22, 0);
    grad.addColorStop(0, 'rgba(58,53,49,0)');
    grad.addColorStop(0.42, 'rgba(58,53,49,0.22)');
    grad.addColorStop(0.5, 'rgba(42,38,36,0.34)');
    grad.addColorStop(0.58, 'rgba(58,53,49,0.20)');
    grad.addColorStop(1, 'rgba(58,53,49,0)');
    cCtx.fillStyle = grad;
    if (isHoriz) cCtx.fillRect(0, pos - 22, size, 44);
    else cCtx.fillRect(pos - 22, 0, 44, size);

    // Subtle sunlit beveled concrete lip catchlight next to recessed seam
    cCtx.fillStyle = 'rgba(222,215,208,0.34)';
    if (isHoriz) cCtx.fillRect(0, pos + 3, size, 3);
    else cCtx.fillRect(pos + 3, 0, 3, size);

    // Recessed warm-charcoal expansion seam core
    cCtx.fillStyle = 'rgba(66,61,58,0.88)';
    if (isHoriz) cCtx.fillRect(0, pos - 2, size, 4.2);
    else cCtx.fillRect(pos - 2, 0, 4.2, size);

    // Soft bump depression
    bCtx.fillStyle = '#242424';
    if (isHoriz) bCtx.fillRect(0, pos - 3.5, size, 7);
    else bCtx.fillRect(pos - 3.5, 0, 7, size);
  };

  for (const pos of [2, 512]) {
    drawJointLine(true, pos);
    drawJointLine(false, pos);
  }

  return {
    map: toTexture(colCanvas, true, repeatX, repeatY),
    bumpMap: toTexture(bumpCanvas, false, repeatX, repeatY),
    roughnessMap: toTexture(roughCanvas, false, repeatX, repeatY),
  };
}

// ---------------------------------------------------------------------------
// 2. POURED CONCRETE RETAINING WALL / CURB
// ---------------------------------------------------------------------------
export function createConcreteWallMaps(repeatX = 3, repeatY = 1) {
  const w = 512;
  const h = 512;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');
  const cImg = cCtx.createImageData(w, h);
  const bImg = bCtx.createImageData(w, h);

  const fbm = makeFbm(404, 6, 4);
  const rand = mulberry32(405);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    // Slight grime near bottom (v near 1), slight sun-bleach near top (v near 0)
    const verticalGrad = (0.5 - v) * 20 - Math.pow(Math.max(0, v - 0.65) / 0.35, 1.5) * 26;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const idx = (y * w + x) * 4;
      const n = (fbm(u, v) - 0.5) * 26 + (rand() - 0.5) * 10;
      cImg.data[idx] = clamp255(156 + n + verticalGrad);
      cImg.data[idx + 1] = clamp255(150 + n + verticalGrad);
      cImg.data[idx + 2] = clamp255(145 + n + verticalGrad);
      cImg.data[idx + 3] = 255;

      const bv = clamp255(128 + n * 2.2);
      bImg.data[idx] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  // Subtle vertical formwork seams
  for (const sx of [0, 256]) {
    cCtx.fillStyle = 'rgba(55,50,48,0.45)';
    cCtx.fillRect(sx, 0, 3, h);
    bCtx.fillStyle = '#333333';
    bCtx.fillRect(sx, 0, 3, h);
  }

  return {
    map: toTexture(col, true, repeatX, repeatY),
    bumpMap: toTexture(bump, false, repeatX, repeatY),
  };
}

// ---------------------------------------------------------------------------
// 3. WORN NON-SLIP SLUICE DECK SURFACE (Mottled Charcoal + Longitudinal Wear + Edge Stripes)
// ---------------------------------------------------------------------------
export function createWornDeckMaps() {
  const w = 512;
  const h = 1024;
  const col = makeCanvas(w, h);
  const bump = makeCanvas(w, h);
  const rough = makeCanvas(w, h);

  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');
  const rCtx = rough.getContext('2d');

  const cImg = cCtx.createImageData(w, h);
  const bImg = bCtx.createImageData(w, h);
  const rImg = rCtx.createImageData(w, h);

  const fbmPatch = makeFbm(511, 5, 4);
  const fbmStreak = makeFbm(512, 16, 3);
  const rand = mulberry32(513);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const idx = (y * w + x) * 4;

      // Longitudinal directional brushed/wear streaks along Z (v axis)
      const streak = (fbmStreak(u * 3.5, v * 0.35) - 0.5) * 28;
      const mottle = (fbmPatch(u, v) - 0.5) * 26;
      const grit = (rand() - 0.5) * 14;

      // Subtle brighter wear lanes near center-left and center-right
      const laneWear =
        Math.exp(-Math.pow((u - 0.34) / 0.14, 2)) * 12 +
        Math.exp(-Math.pow((u - 0.66) / 0.14, 2)) * 12;

      const base = 114 + mottle + streak + grit + laneWear;
      cImg.data[idx] = clamp255(base - 2);
      cImg.data[idx + 1] = clamp255(base + 1);
      cImg.data[idx + 2] = clamp255(base + 5);
      cImg.data[idx + 3] = 255;

      const bv = clamp255(128 + grit * 4 + streak * 1.6);
      bImg.data[idx] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;

      const rv = clamp255(212 - laneWear * 1.5 + grit * 2.5);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Subtle dark transverse expansion joints across deck
  for (const ty of [180, 512, 844]) {
    cCtx.fillStyle = 'rgba(35,38,42,0.35)';
    cCtx.fillRect(0, ty, w, 3);
    bCtx.fillStyle = '#303030';
    bCtx.fillRect(0, ty, w, 3);
  }

  // Painted off-white edge safety stripes (#D8D5CF) with light scuff weathering
  const drawStripe = (xCenter) => {
    const sw = 18;
    cCtx.fillStyle = '#DDDAD4';
    cCtx.fillRect(xCenter - sw / 2, 0, sw, h);
    // Light scuff marks over stripe
    for (let i = 0; i < 160; i++) {
      const sy = rand() * h;
      const sx = xCenter - sw / 2 + rand() * sw;
      cCtx.fillStyle = `rgba(98,101,106,${0.12 + rand() * 0.25})`;
      cCtx.fillRect(sx, sy, 2 + rand() * 6, 4 + rand() * 14);
    }
  };
  drawStripe(Math.round(w * 0.115));
  drawStripe(Math.round(w * 0.885));

  const map = toTexture(col, true, 1, 1);
  const bumpMap = toTexture(bump, false, 1, 1);
  const roughnessMap = toTexture(rough, false, 1, 1);
  map.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;

  return { map, bumpMap, roughnessMap };
}

// ---------------------------------------------------------------------------
// 4. POWDER-COATED SATIN PAINT TEXTURE (Micro-grain + Subtle Grime Variation)
// ---------------------------------------------------------------------------
export function createPowderCoatMaps(hexColor, seed = 700, baseRough = 0.42, verticalWeather = false) {
  const size = 256;
  const col = makeCanvas(size, size);
  const rough = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const rCtx = rough.getContext('2d');
  const cImg = cCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  const [r0, g0, b0] = hexToRgb(hexColor);
  const fbm = makeFbm(seed, 6, 3);
  const rand = mulberry32(seed + 19);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    // Slight grime near bottom sill + crisp roof-eave overhang AO darkening at top of vertical walls!
    const bottomWear = verticalWeather ? -Math.pow(Math.max(0, v - 0.72) / 0.28, 1.7) * 20 : 0;
    const topEaveAO = verticalWeather ? -Math.pow(Math.max(0, 0.14 - v) / 0.14, 1.5) * 32 : 0;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;
      const n = (fbm(u, v) - 0.5) * 10 + (rand() - 0.5) * 5;
      cImg.data[idx] = clamp255(r0 + n + bottomWear + topEaveAO);
      cImg.data[idx + 1] = clamp255(g0 + n + bottomWear + topEaveAO);
      cImg.data[idx + 2] = clamp255(b0 + n + bottomWear + topEaveAO);
      cImg.data[idx + 3] = 255;

      const rv = clamp255((baseRough + (fbm(u + 0.5, v + 0.3) - 0.5) * 0.1 + (rand() - 0.5) * 0.05) * 255);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: toTexture(col, true, 1, 1),
    roughnessMap: toTexture(rough, false, 1, 1),
  };
}

// ---------------------------------------------------------------------------
// 5. BRUSHED MACHINED STEEL (Pistons, Flanges, Shafts)
// ---------------------------------------------------------------------------
export function createBrushedSteelMaps() {
  const size = 256;
  const col = makeCanvas(size, size);
  const rough = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const rCtx = rough.getContext('2d');
  const bCtx = bump.getContext('2d');

  const rand = mulberry32(811);
  cCtx.fillStyle = '#9EA7AC';
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#484848'; // ~0.28 roughness
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i++) {
    const y = rand() * size;
    const h = 0.6 + rand() * 1.4;
    const d = Math.floor((rand() - 0.5) * 32);
    cCtx.fillStyle = `rgb(${158 + d},${167 + d},${172 + d})`;
    cCtx.fillRect(0, y, size, h);

    const rv = clamp255(72 + (rand() - 0.5) * 38);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, size, h);

    const bv = clamp255(128 + d * 2);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, h);
  }

  return {
    map: toTexture(col, true, 1, 2),
    roughnessMap: toTexture(rough, false, 1, 2),
    bumpMap: toTexture(bump, false, 1, 2),
  };
}

// ---------------------------------------------------------------------------
// 6. DRY OLIVE-SAGE MEADOW GRASS GROUND (#8E9360 mottled organic turf)
// ---------------------------------------------------------------------------
export function createMeadowGrassMaps(repeatX = 5, repeatY = 5) {
  const size = 512;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');
  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  const fbmBroad = makeFbm(901, 4, 4);
  const fbmFine = makeFbm(902, 24, 2);
  const rand = mulberry32(903);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;
      const broad = fbmBroad(u, v) - 0.5;
      const fine = fbmFine(u, v) - 0.5;
      const noise = (rand() - 0.5) * 14;

      // Dry olive-sage meadow turf matching ref_06_2s (#8E9360 lit, #747848 shadow patches)
      const r = 138 + broad * 34 + fine * 16 + noise * 0.8;
      const g = 146 + broad * 32 + fine * 17 + noise * 0.8;
      const b = 82 + broad * 20 + fine * 10 + noise * 0.5;

      cImg.data[idx] = clamp255(r);
      cImg.data[idx + 1] = clamp255(g);
      cImg.data[idx + 2] = clamp255(b);
      cImg.data[idx + 3] = 255;

      const bv = clamp255(128 + fine * 90 + noise * 3);
      bImg.data[idx] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  return {
    map: toTexture(col, true, repeatX, repeatY),
    bumpMap: toTexture(bump, false, repeatX, repeatY),
  };
}

// ---------------------------------------------------------------------------
// 7. ANALOG HYDRO-PRESSURE GAUGE DIAL (Detail Craft for Rotary Valve)
// ---------------------------------------------------------------------------
export function createPressureGaugeMap() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const cx = s / 2;
  const cy = s / 2;

  ctx.fillStyle = '#EAE6DF';
  ctx.beginPath();
  ctx.arc(cx, cy, 124, 0, Math.PI * 2);
  ctx.fill();

  // Inner bezel shadow
  ctx.strokeStyle = '#9E9A92';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.stroke();

  // Red high-pressure arc zone
  ctx.strokeStyle = '#D94B26';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, 94, -Math.PI * 0.15, Math.PI * 0.25);
  ctx.stroke();

  // Tick marks
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * 0.75 + (i / 12) * Math.PI * 1.5;
    const r0 = i % 3 === 0 ? 74 : 84;
    const r1 = 104;
    ctx.strokeStyle = '#252C33';
    ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Needle pointing at ~68% pressure
  const na = Math.PI * 0.75 + 0.68 * Math.PI * 1.5;
  ctx.strokeStyle = '#1E242B';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(na) * 18, cy - Math.sin(na) * 18);
  ctx.lineTo(cx + Math.cos(na) * 82, cy + Math.sin(na) * 82);
  ctx.stroke();

  ctx.fillStyle = '#D94B26';
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// 8. SOFT FEATHERED CONTACT-AO SHADOW DECALS (Circle & Rounded Rect)
// ---------------------------------------------------------------------------
export function createContactAOTexture(shape = 'circle') {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  if (shape === 'circle') {
    const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.08, s / 2, s / 2, s * 0.5);
    g.addColorStop(0, 'rgba(24,22,21,0.92)');
    g.addColorStop(0.45, 'rgba(24,22,21,0.58)');
    g.addColorStop(0.78, 'rgba(24,22,21,0.18)');
    g.addColorStop(1, 'rgba(24,22,21,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  } else {
    // Soft feathered rounded rectangle for heavy machinery/deck footprints
    const layers = 14;
    for (let i = 0; i < layers; i++) {
      const t = i / (layers - 1);
      const pad = 12 + t * 44;
      const rad = 36 - t * 18;
      const alpha = 0.045 + t * 0.06;
      ctx.fillStyle = `rgba(22,20,19,${alpha.toFixed(3)})`;
      roundRectPath(ctx, pad, pad, s - pad * 2, s - pad * 2, Math.max(6, rad));
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// 9. OVERCAST DAYLIGHT SKY DOME TEXTURE + PROCEDURAL PMREM ENVIRONMENT MAP
// ---------------------------------------------------------------------------
export function createSkyDomeTexture() {
  const w = 1024;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Hazy overcast daylight sky (#BCC4CC zenith -> #C9CFD4 mid -> #D5DADF horizon)
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0.0, '#B4BEC7');
  g.addColorStop(0.28, '#C3C9CF');
  g.addColorStop(0.48, '#D2D7DC');
  g.addColorStop(0.56, '#C8CFD4');
  g.addColorStop(1.0, '#8A897E');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle soft wispy overcast cloud bands in upper sky
  const rand = mulberry32(1204);
  for (let i = 0; i < 42; i++) {
    const cx = rand() * w;
    const cy = 40 + rand() * (h * 0.36);
    const rx = 70 + rand() * 160;
    const ry = 14 + rand() * 34;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    const bright = rand() > 0.45 ? 'rgba(235,239,243,0.16)' : 'rgba(155,166,178,0.13)';
    cg.addColorStop(0, bright);
    cg.addColorStop(1, 'rgba(200,206,212,0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDaylightEnvironment(renderer) {
  const w = 512;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Soft bright daylight studio/outdoor dome for realistic steel & powder-coat speculars
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0.0, '#DCE4EC');
  g.addColorStop(0.32, '#E8EEF3');
  g.addColorStop(0.49, '#F1F3F5');
  g.addColorStop(0.52, '#8F8B80'); // Horizon bounce
  g.addColorStop(0.75, '#76736A'); // Warm concrete/meadow ground bounce
  g.addColorStop(1.0, '#585650');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Soft diffused sun bloom matching upper-left-front key light azimuth
  const sunG = ctx.createRadialGradient(w * 0.24, h * 0.24, 6, w * 0.24, h * 0.24, 72);
  sunG.addColorStop(0, 'rgba(255,250,238,0.95)');
  sunG.addColorStop(0.4, 'rgba(255,248,232,0.45)');
  sunG.addColorStop(1, 'rgba(255,248,232,0)');
  ctx.fillStyle = sunG;
  ctx.fillRect(0, 0, w, h);

  // Secondary soft sky softbox patch on opposite side for clean bevel rim highlights
  const rimG = ctx.createRadialGradient(w * 0.76, h * 0.28, 8, w * 0.76, h * 0.28, 85);
  rimG.addColorStop(0, 'rgba(220,236,248,0.55)');
  rimG.addColorStop(1, 'rgba(220,236,248,0)');
  ctx.fillStyle = rimG;
  ctx.fillRect(0, 0, w, h);

  const eqTex = new THREE.CanvasTexture(c);
  eqTex.mapping = THREE.EquirectangularReflectionMapping;
  eqTex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(eqTex);
  eqTex.dispose();
  pmrem.dispose();
  return envRT.texture;
}

// ---------------------------------------------------------------------------
// 10. PAINTERLY ORGANIC LEAF-CLUSTER TEXTURE (Soft Alpha-Cutout Deciduous Canopies)
// ---------------------------------------------------------------------------
export function createLeafClusterTexture(seed = 1501) {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  const rand = mulberry32(seed);
  const cx = s / 2;
  const cy = s / 2;

  // Palette progression: deep interior shadow olive -> mid olive -> warm sunlit moss tips
  const palette = [
    '#202E0B',
    '#2B3B11',
    '#364917',
    '#43571E',
    '#516626',
    '#5F742E',
    '#6C8136',
  ];

  // Paint ~115 overlapping organic leaf dabs from back (dark core) to front (sunlit outer dabs)
  const totalDabs = 118;
  for (let i = 0; i < totalDabs; i++) {
    const layer = i / totalDabs; // 0 = inner shadow core, 1 = outer sunlit leaves
    const ang = rand() * Math.PI * 2;
    const dist = Math.pow(rand(), 0.62) * (s * (0.28 + layer * 0.14));
    const lx = cx + Math.cos(ang) * dist;
    const ly = cy + Math.sin(ang) * dist * 0.92;

    // Slight top-left daylight bias for natural self-shading per puff
    const sunBias = (-Math.cos(ang) * 0.35 - Math.sin(ang) * 0.55) * 0.5 + 0.5;
    const colIdx = Math.min(
      palette.length - 1,
      Math.max(0, Math.floor((layer * 0.62 + sunBias * 0.38) * palette.length))
    );

    const rx = 12 + rand() * 19 * (1.15 - layer * 0.35);
    const ry = rx * (0.52 + rand() * 0.36);
    const rot = rand() * Math.PI * 2;

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    ctx.fillStyle = palette[colIdx];
    ctx.beginPath();
    // Pointed organic leaf/cluster oval
    ctx.moveTo(-rx, 0);
    ctx.quadraticCurveTo(0, -ry * 1.15, rx, 0);
    ctx.quadraticCurveTo(0, ry * 1.15, -rx, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// 11. JAGGED ALPINE SPRUCE PINE BOUGH TEXTURE (Layered Needle Skirt Fronds)
// ---------------------------------------------------------------------------
export function createPineBoughTexture(seed = 1601) {
  const w = 256;
  const h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const rand = mulberry32(seed);
  // Top 65% dense dark-spruce inner boughs transitioning to jagged drooping needle frond fringe at bottom
  const boughCols = ['#1D2A19', '#253420', '#2E3F28', '#384B30', '#44583B'];

  // Solid upper canopy fill (v: 0..0.52) with subtle needle strokes
  const upperGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  upperGrad.addColorStop(0, '#22311D');
  upperGrad.addColorStop(0.6, '#2F4028');
  upperGrad.addColorStop(1, '#3B4E33');
  ctx.fillStyle = upperGrad;
  ctx.fillRect(0, 0, w, h * 0.56);

  // Paint ~130 drooping evergreen needle bough tufts wrapping cleanly around U (0..w)
  for (let i = 0; i < 140; i++) {
    const bx = rand() * w;
    const by = h * (0.14 + rand() * 0.64);
    const frondLen = 28 + rand() * 44;
    const frondW = 9 + rand() * 14;
    const col = boughCols[Math.min(boughCols.length - 1, Math.floor((by / h) * boughCols.length * 1.15))];

    // Wrap across left/right seam cleanly
    for (const xOff of [0, -w, w]) {
      const px = bx + xOff;
      if (px < -40 || px > w + 40) continue;
      ctx.save();
      ctx.translate(px, by);
      ctx.rotate((rand() - 0.5) * 0.28);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(frondW * 0.7, frondLen * 0.52);
      ctx.lineTo(frondW * 0.2, frondLen * 0.75);
      ctx.lineTo(0, frondLen);
      ctx.lineTo(-frondW * 0.2, frondLen * 0.75);
      ctx.lineTo(-frondW * 0.7, frondLen * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Add subtle darker crevice needle wisps near top/inner underside
  for (let i = 0; i < 70; i++) {
    const nx = rand() * w;
    const ny = rand() * h * 0.72;
    ctx.strokeStyle = 'rgba(20,30,17,0.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(nx, ny);
    ctx.lineTo(nx + (rand() - 0.5) * 14, ny + 14 + rand() * 18);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
