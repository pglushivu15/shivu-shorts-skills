/* 3D Documentary Explainer Engine (Three.js r128-compatible)
 * Exposes window.EXPLAINER3D with deterministic math, night lighting,
 * low-poly characters, ocean waves, 3D relief maps, airspace walls,
 * X-ray cutaway helpers, radar towers, bloom sprites & crisp 2D HUD overlays.
 */
(function () {
  'use strict';

  const W = 1080;
  const H = 1920;

  // ---------- deterministic math & PRNG ----------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const sstep = (a, b, x) => {
    const k = clamp((x - a) / (b - a));
    return k * k * (3 - 2 * k);
  };
  const easeIO = (k) => {
    k = clamp(k);
    return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  };
  const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
  function mulberry32(seed) {
    let a = seed | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Helper: convert CSS/hex sRGB color to linear THREE.Color for true vivid hues with sRGBEncoding
  const cLin = (hex) => new THREE.Color(hex).convertSRGBToLinear();

  // ---------- shared materials & textures ----------
  function makeSkyTex(stops) {
    const c = document.createElement('canvas');
    c.width = 270;
    c.height = 480;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 480);
    for (const [k, col] of stops) gr.addColorStop(k, col);
    g.fillStyle = gr;
    g.fillRect(0, 0, 270, 480);
    const tx = new THREE.CanvasTexture(c);
    tx.encoding = THREE.sRGBEncoding;
    return tx;
  }

  function makeGlowTex(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,180,90,0.45)') {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    gr.addColorStop(0, inner);
    gr.addColorStop(0.28, mid);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const tx = new THREE.CanvasTexture(c);
    tx.encoding = THREE.sRGBEncoding;
    return tx;
  }

  function createGlowSprite(colorHex = 0xffa855, scale = 3.0, opacity = 0.85) {
    const tx = makeGlowTex('rgba(255,255,255,1)', 'rgba(255,255,255,0.35)');
    const mat = new THREE.SpriteMaterial({
      map: tx,
      color: cLin(colorHex),
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(scale, scale, 1);
    return sp;
  }

  function createStarfield(count = 700, radius = 95, seed = 42) {
    const rnd = mulberry32(seed);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const th = rnd() * Math.PI * 2;
      const ph = Math.acos(lerp(0.06, 1, rnd()));
      const r = radius * (0.85 + rnd() * 0.25);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph);
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xeaf4ff,
      size: 0.72,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    return new THREE.Points(geo, mat);
  }

  function createLabelPlane(text, opts = {}) {
    const {
      fontSize = 68,
      font = '800',
      color = '#f4f8ff',
      bg = null,
      padX = 28,
      padY = 16,
      worldHeight = 1.6,
      shadow = true,
      letterSpacing = 0,
    } = opts;
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const fontStr = `${font} ${fontSize}px "Segoe UI", Inter, Arial, sans-serif`;
    g.font = fontStr;
    const extra = Math.max(0, text.length - 1) * letterSpacing;
    const tw = Math.ceil(g.measureText(text).width + extra);
    c.width = Math.max(64, tw + padX * 2);
    c.height = fontSize + padY * 2;
    g.font = fontStr;
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    if (bg) {
      g.fillStyle = bg;
      g.fillRect(0, 0, c.width, c.height);
    }
    if (shadow) {
      g.shadowColor = 'rgba(0,0,0,0.85)';
      g.shadowBlur = 14;
      g.shadowOffsetY = 4;
    }
    g.fillStyle = color;
    if (letterSpacing > 0) {
      let x = (c.width - tw) / 2;
      g.textAlign = 'left';
      for (const ch of text) {
        g.fillText(ch, x, c.height / 2);
        x += g.measureText(ch).width + letterSpacing;
      }
    } else {
      g.fillText(text, c.width / 2, c.height / 2);
    }
    const tx = new THREE.CanvasTexture(c);
    tx.encoding = THREE.sRGBEncoding;
    const aspect = c.width / c.height;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(worldHeight * aspect, worldHeight),
      new THREE.MeshBasicMaterial({
        map: tx,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    return mesh;
  }

  // ---------- faceted low-poly human ----------
  function createLowPolyHuman(opts = {}) {
    const {
      skin = 0xd9a984,
      shirt = 0xc9623f,
      pants = 0x263242,
      hair = 0x2c2017,
      scale = 1,
      headset = false,
    } = opts;
    const mat = (col) =>
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.86, metalness: 0.04, flatShading: true });

    const root = new THREE.Group();
    const hipY = 0.92;

    // Legs
    const makeLeg = (x) => {
      const hip = new THREE.Group();
      hip.position.set(x, hipY, 0);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.48, 0.22), mat(pants));
      thigh.position.y = -0.22;
      thigh.castShadow = true;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.y = -0.44;
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.19), mat(pants));
      shin.position.y = -0.22;
      shin.castShadow = true;
      knee.add(shin);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.3), mat(0xd8dde5));
      shoe.position.set(0, -0.45, 0.05);
      knee.add(shoe);
      hip.add(knee);
      root.add(hip);
      return { hip, knee };
    };
    const leftLeg = makeLeg(-0.14);
    const rightLeg = makeLeg(0.14);

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.3), mat(shirt));
    torso.position.y = hipY + 0.32;
    torso.castShadow = true;
    root.add(torso);

    // Arms
    const makeArm = (x) => {
      const sh = new THREE.Group();
      sh.position.set(x, hipY + 0.56, 0);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.16), mat(shirt));
      upper.position.y = -0.24;
      upper.castShadow = true;
      sh.add(upper);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), mat(skin));
      hand.position.y = -0.52;
      sh.add(hand);
      root.add(sh);
      return sh;
    };
    const leftArm = makeArm(-0.34);
    const rightArm = makeArm(0.34);

    // Head
    const head = new THREE.Group();
    head.position.set(0, hipY + 0.72, 0);
    const skull = new THREE.Mesh(new THREE.OctahedronGeometry(0.21, 1), mat(skin));
    skull.scale.set(0.95, 1.12, 1.0);
    skull.castShadow = true;
    head.add(skull);
    const hairCap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.38), mat(hair));
    hairCap.position.set(0, 0.17, -0.02);
    head.add(hairCap);
    if (headset) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.21, 0.025, 6, 16, Math.PI),
        mat(0xe6ecf5)
      );
      band.position.y = 0.05;
      band.rotation.y = Math.PI / 2;
      head.add(band);
      const cupMat = mat(0xd8e0ec);
      for (const sx of [-1, 1]) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.05, 8), cupMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(sx * 0.21, 0.0, 0);
        head.add(cup);
      }
      const mic = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.22), mat(0x222933));
      mic.position.set(0.18, -0.08, 0.14);
      head.add(mic);
    }
    root.add(head);
    root.scale.setScalar(scale);

    root.userData = { leftLeg, rightLeg, leftArm, rightArm, head, torso };
    return root;
  }

  function poseSeated(human) {
    const { leftLeg, rightLeg, leftArm, rightArm } = human.userData;
    leftLeg.hip.rotation.x = -1.45;
    leftLeg.knee.rotation.x = 1.45;
    rightLeg.hip.rotation.x = -1.45;
    rightLeg.knee.rotation.x = 1.45;
    leftArm.rotation.x = -0.65;
    rightArm.rotation.x = -0.65;
  }

  function poseWalk(human, phase) {
    const s = Math.sin(phase);
    const { leftLeg, rightLeg, leftArm, rightArm } = human.userData;
    leftLeg.hip.rotation.x = s * 0.48;
    leftLeg.knee.rotation.x = Math.max(0, -s * 0.45);
    rightLeg.hip.rotation.x = -s * 0.48;
    rightLeg.knee.rotation.x = Math.max(0, s * 0.45);
    leftArm.rotation.x = -s * 0.35;
    rightArm.rotation.x = s * 0.35;
  }

  // ---------- ocean waves ----------
  function waveHeight(x, z, t) {
    return (
      Math.sin(x * 0.55 + t * 1.55) * 0.24 +
      Math.cos(z * 0.68 - t * 1.3) * 0.22 +
      Math.sin((x * 0.9 - z * 0.7) + t * 1.1) * 0.14
    );
  }

  function createOceanPlane(size = 95, segs = 68) {
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({
      color: cLin(0x092b56),
      roughness: 0.22,
      metalness: 0.45,
      flatShading: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.userData.basePos = new Float32Array(geo.attributes.position.array);
    return mesh;
  }

  function updateOceanPlane(mesh, t) {
    const pos = mesh.geometry.attributes.position;
    const base = mesh.userData.basePos;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const z = base[i * 3 + 2];
      pos.setY(i, waveHeight(x, z, t));
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  }

  // ---------- 3D relief map + flight trail + airspace wall ----------
  function createReliefMap(opts = {}) {
    const { width = 38, depth = 52, segs = 72, seed = 7 } = opts;
    const geo = new THREE.PlaneGeometry(width, depth, segs, segs);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = [];
    const col = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Wide open ocean channel down the center; twin landmasses on SW and NE flanks
      const pen = Math.exp(-Math.pow((x + 11.2) / 5.4, 2) - Math.pow((z - 11.5) / 11.5, 2)) * 2.15;
      const coastNE = Math.exp(-Math.pow((x - 10.8) / 6.2, 2) - Math.pow((z + 11.5) / 12.0, 2)) * 2.35;
      const ridge =
        Math.abs(Math.sin(x * 0.72 + seed) * Math.cos(z * 0.58)) * 0.85 +
        Math.abs(Math.sin(x * 1.45 - z * 0.95)) * 0.38;
      const mask = pen + coastNE;
      const hRaw = mask - 0.62 + (mask > 0.62 ? ridge * 0.7 : 0);
      const h = hRaw > 0.06 ? hRaw : 0;
      pos.setY(i, h);

      if (h <= 0.01) {
        col.setHex(0x07244a).convertSRGBToLinear();
      } else if (h < 0.35) {
        col.setHex(0x28613d).convertSRGBToLinear();
      } else if (h < 1.15) {
        col.setHex(0x1f4f30).convertSRGBToLinear();
      } else {
        col.setHex(0x5b503c).convertSRGBToLinear();
      }
      colors.push(col.r, col.g, col.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.06,
        flatShading: true,
      })
    );
    mesh.receiveShadow = true;

    const group = new THREE.Group();
    group.add(mesh);

    // City light clusters placed cleanly along each coastline
    const rnd = mulberry32(seed + 101);
    const hubs = [
      [-9.2, 10.5, 2.0, 75],
      [-7.2, 6.2, 1.3, 45],
      [8.5, -10.5, 2.5, 95],
      [6.4, -5.8, 1.5, 50],
    ];
    const pts = [];
    for (const [cx, cz, spread, cnt] of hubs) {
      for (let i = 0; i < cnt; i++) {
        const px = cx + (rnd() - 0.5) * spread * 2;
        const pz = cz + (rnd() - 0.5) * spread * 2;
        pts.push(px, 0.85 + rnd() * 0.55, pz);
      }
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const pMat = new THREE.PointsMaterial({
      color: cLin(0xffcc4d),
      size: 0.48,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    group.add(new THREE.Points(pGeo, pMat));
    return group;
  }

  function createFlightTrail(points) {
    const curve = new THREE.CatmullRomCurve3(points);
    const core = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 80, 0.09, 8, false),
      new THREE.MeshBasicMaterial({
        color: 0xdff8ff,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const halo = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 80, 0.24, 8, false),
      new THREE.MeshBasicMaterial({
        color: cLin(0x30bfff),
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const g = new THREE.Group();
    g.add(halo);
    g.add(core);
    g.userData.curve = curve;
    return g;
  }

  function createAirspaceWall(radius = 8.5, height = 3.2) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 192);
    gr.addColorStop(0, 'rgba(255,190,90,0.0)');
    gr.addColorStop(0.55, 'rgba(255,180,80,0.28)');
    gr.addColorStop(1, 'rgba(255,170,65,0.72)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 192);
    g.strokeStyle = 'rgba(255,215,130,0.55)';
    g.lineWidth = 2;
    for (let x = 0; x < 512; x += 24) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 192);
      g.stroke();
    }
    for (let y = 0; y < 192; y += 24) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
    const tx = new THREE.CanvasTexture(c);
    tx.encoding = THREE.sRGBEncoding;
    const geo = new THREE.CylinderGeometry(radius, radius, height, 64, 1, true, -0.65, 1.3);
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        map: tx,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    mesh.position.y = height / 2;
    return mesh;
  }

  function createPulseRings(colorHex = 0xff8a3d, count = 3) {
    const group = new THREE.Group();
    const rings = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.92, 1.0, 48),
        new THREE.MeshBasicMaterial({
          color: cLin(colorHex),
          transparent: true,
          opacity: 0.9,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      m.rotation.x = -Math.PI / 2;
      group.add(m);
      rings.push(m);
    }
    group.userData.update = (t, maxScale = 4.2, speed = 0.65) => {
      rings.forEach((m, i) => {
        const p = (t * speed + i / count) % 1;
        m.scale.setScalar(0.6 + p * maxScale);
        m.material.opacity = (1 - p) * 0.82;
      });
    };
    return group;
  }

  function createMapPin(colorHex = 0x58e2ff) {
    const g = new THREE.Group();
    const head = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.22, 12, 24),
      new THREE.MeshBasicMaterial({ color: cLin(colorHex) })
    );
    head.position.y = 1.25;
    g.add(head);
    const stem = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 1.15, 16),
      new THREE.MeshBasicMaterial({ color: cLin(colorHex) })
    );
    stem.rotation.x = Math.PI;
    stem.position.y = 0.55;
    g.add(stem);
    const glow = createGlowSprite(colorHex, 3.6, 0.72);
    glow.position.y = 1.1;
    g.add(glow);
    return g;
  }

  // ---------- X-ray signal box & radiating arcs ----------
  function createSignalArcs(colorHex = 0xffc83b, count = 4) {
    const group = new THREE.Group();
    const arcs = [];
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(1.0, 0.055, 8, 48, Math.PI * 0.72),
        new THREE.MeshBasicMaterial({
          color: cLin(colorHex),
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
        })
      );
      m.rotation.z = Math.PI * 0.14;
      group.add(m);
      arcs.push(m);
    }
    group.userData.update = (t, baseR = 1.4, maxR = 4.6, speed = 0.75) => {
      arcs.forEach((m, i) => {
        const p = (t * speed + i / count) % 1;
        m.scale.setScalar(baseR + p * maxR);
        m.material.opacity = (1 - p) * 0.95;
      });
    };
    return group;
  }

  // ---------- rotating lattice radar tower ----------
  function createRadarTower() {
    const root = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({
      color: cLin(0x3f5d78),
      roughness: 0.55,
      metalness: 0.45,
      flatShading: true,
    });
    const orangeMat = new THREE.MeshStandardMaterial({
      color: cLin(0xe85a2a),
      emissive: cLin(0x4d1404),
      roughness: 0.46,
      metalness: 0.2,
      flatShading: true,
    });

    // 4 tilted tower legs
    const legH = 6.2;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, legH, 0.24), steelMat);
        leg.position.set(sx * 1.45, legH * 0.48, sz * 1.45);
        leg.rotation.z = sx * 0.17;
        leg.rotation.x = -sz * 0.17;
        leg.castShadow = true;
        root.add(leg);
      }
    }
    // Mid crossbars
    for (const y of [1.8, 3.8, 5.7]) {
      const r = y === 5.7 ? 1.05 : y === 3.8 ? 1.35 : 1.72;
      for (const z of [-r, r]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(r * 2.1, 0.14, 0.14), steelMat);
        bar.position.set(0, y, z);
        root.add(bar);
      }
      for (const x of [-r, r]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, r * 2.1), steelMat);
        bar.position.set(x, y, 0);
        root.add(bar);
      }
    }
    // Platform & rotary head
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.4, 0.28, 12), steelMat);
    plat.position.y = 6.0;
    root.add(plat);
    const hub = new THREE.Group();
    hub.position.y = 6.75;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.92, 1.25, 12), orangeMat);
    hub.add(ped);

    // Lattice dish frame
    const dishW = 5.4;
    const dishH = 2.55;
    const dish = new THREE.Group();
    dish.position.set(0, 1.9, 0.2);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(dishW, 0.18, 0.18), orangeMat);
    rim.position.y = dishH / 2;
    dish.add(rim);
    const rimB = rim.clone();
    rimB.position.y = -dishH / 2;
    dish.add(rimB);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.18, dishH, 0.18), orangeMat);
      side.position.x = sx * (dishW / 2);
      dish.add(side);
    }
    const wireMat = new THREE.MeshStandardMaterial({ color: 0xc8d8e6, roughness: 0.45, metalness: 0.5 });
    for (let i = -2; i <= 2; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, dishH, 0.08), wireMat);
      bar.position.x = i * (dishW / 5.2);
      dish.add(bar);
    }
    for (const y of [-0.45, 0.45]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(dishW, 0.07, 0.07), wireMat);
      bar.position.y = y;
      dish.add(bar);
    }
    const meshPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(dishW - 0.15, dishH - 0.15),
      new THREE.MeshStandardMaterial({
        color: 0x8ea9c2,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      })
    );
    dish.add(meshPlate);
    const beacon = createGlowSprite(0xff7d3d, 2.2, 0.85);
    beacon.position.set(0, dishH * 0.5 + 0.4, 0);
    dish.add(beacon);

    hub.add(dish);
    root.add(hub);
    root.userData.hub = hub;
    return root;
  }

  // ---------- crisp 2D canvas HUD overlays ----------
  function drawVignette(ctx, strength = 0.54) {
    const gr = ctx.createRadialGradient(W * 0.5, H * 0.46, W * 0.24, W * 0.5, H * 0.5, H * 0.68);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, `rgba(2,8,20,${strength})`);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H);
  }

  function drawRadarHUD(ctx, opts = {}) {
    const {
      cx = 540,
      cy = 590,
      r = 330,
      t = 0,
      callsign = 'MAS370',
      line2 = '350  471',
      line3 = '2157',
      vanishAt = 99,
      title = 'ATC PRIMARY RADAR',
    } = opts;
    ctx.save();
    // Glass panel card
    const px = cx - r - 48;
    const py = cy - r - 78;
    const pw = (r + 48) * 2;
    const ph = (r + 48) * 2 + 56;
    ctx.fillStyle = 'rgba(6, 28, 22, 0.84)';
    ctx.strokeStyle = 'rgba(57, 255, 136, 0.5)';
    ctx.lineWidth = 3;
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeRect(px, py, pw, ph);

    ctx.fillStyle = '#39ff88';
    ctx.font = '700 28px Consolas, "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(title, px + 26, py + 44);

    // Clip to radar circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#062118';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Range rings + crosshairs
    ctx.strokeStyle = 'rgba(57,255,136,0.22)';
    ctx.lineWidth = 2;
    for (let k = 1; k <= 3; k++) {
      ctx.beginPath();
      ctx.arc(cx, cy, (r * k) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();

    // Sweeping beam cone
    const ang = (t * 1.9) % (Math.PI * 2);
    for (let s = 0; s < 16; s++) {
      const a0 = ang - s * 0.045;
      const a1 = a0 - 0.048;
      ctx.fillStyle = `rgba(57,255,136,${(1 - s / 16) * 0.28})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a1, a0);
      ctx.closePath();
      ctx.fill();
    }

    // Track line
    const tx = cx + 10;
    const ty = cy - 18;
    ctx.strokeStyle = 'rgba(255,195,95,0.65)';
    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 190, cy + 120);
    ctx.lineTo(tx, ty);
    ctx.lineTo(cx + 210, cy - 170);
    ctx.stroke();
    ctx.setLineDash([]);

    // Blip + lock ring (vanishes after vanishAt)
    const alive = t < vanishAt;
    const fadeOut = alive ? 1 : clamp(1 - (t - vanishAt) / 0.75);
    if (fadeOut > 0.02) {
      ctx.globalAlpha = fadeOut;
      if (alive) {
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(tx - 9, ty - 9, 18, 18);
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(tx - 16, ty - 16, 32, 32);
      }
      ctx.strokeStyle = '#ff6b35';
      ctx.lineWidth = 5;
      ctx.setLineDash([18, 10]);
      ctx.beginPath();
      ctx.arc(tx, ty, 66 + (alive ? Math.sin(t * 7) * 5 : (t - vanishAt) * 45), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(6, 20, 16, 0.9)';
      ctx.fillRect(tx + 46, ty - 118, 178, 108);
      ctx.fillStyle = '#ffefc2';
      ctx.font = '700 28px Consolas, "Courier New", monospace';
      ctx.fillText(callsign, tx + 56, ty - 86);
      ctx.fillText(line2, tx + 56, ty - 54);
      ctx.fillText(line3, tx + 56, ty - 22);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
    ctx.strokeStyle = '#39ff88';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawDigitalClock(ctx, text, x, y) {
    ctx.save();
    ctx.fillStyle = 'rgba(18, 12, 12, 0.9)';
    ctx.strokeStyle = '#384654';
    ctx.lineWidth = 3;
    ctx.fillRect(x, y, 190, 74);
    ctx.strokeRect(x, y, 190, 74);
    ctx.fillStyle = '#ff574a';
    ctx.font = '700 44px Consolas, "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(255,70,50,0.85)';
    ctx.shadowBlur = 14;
    ctx.fillText(text, x + 95, y + 39);
    ctx.restore();
  }

  function drawSafeTitle(ctx, label, sub = '') {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.92)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#f4f8ff';
    ctx.font = '800 52px "Segoe UI", Inter, Arial, sans-serif';
    ctx.fillText(label, W / 2, 1485);
    if (sub) {
      ctx.fillStyle = '#7cd8ff';
      ctx.font = '700 28px Consolas, "Courier New", monospace';
      ctx.fillText(sub, W / 2, 1540);
    }
    ctx.restore();
  }

  window.EXPLAINER3D = {
    W, H,
    cLin,
    clamp, lerp, sstep, easeIO, easeOut, mulberry32,
    makeSkyTex, makeGlowTex, createGlowSprite, createStarfield, createLabelPlane,
    createLowPolyHuman, poseSeated, poseWalk,
    waveHeight, createOceanPlane, updateOceanPlane,
    createReliefMap, createFlightTrail, createAirspaceWall, createPulseRings, createMapPin,
    createSignalArcs, createRadarTower,
    drawVignette, drawRadarHUD, drawDigitalClock, drawSafeTitle,
  };
})();
