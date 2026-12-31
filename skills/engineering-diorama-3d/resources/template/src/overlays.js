import * as THREE from '/three/build/three.module.js';

export function projectToScreen(worldVec3, camera, width, height) {
  const v = worldVec3.clone().project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * width,
    y: (-v.y * 0.5 + 0.5) * height,
    ndcZ: v.z,
  };
}

// ---------------------------------------------------------------------------
// 1. 3D-PROJECTED HOLOGRAPHIC CYAN PERIMETER CLEARANCE STRIP
// ---------------------------------------------------------------------------
export function drawHoloPerimeterStrip(ctx, pts) {
  if (!pts || pts.length < 2) return;

  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer additive soft bloom (delicate CAD edge highlight that preserves under-deck shadow weight)
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(99, 210, 235, 0.14)';
  ctx.lineWidth = 10;
  ctx.shadowColor = '#6FD7EC';
  ctx.shadowBlur = 11;
  trace();
  ctx.stroke();

  // Mid cyan glow
  ctx.strokeStyle = 'rgba(111, 215, 236, 0.32)';
  ctx.lineWidth = 4.5;
  ctx.shadowBlur = 6;
  trace();
  ctx.stroke();

  // Crisp refined core
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 3;
  ctx.strokeStyle = 'rgba(226, 250, 255, 0.66)';
  ctx.lineWidth = 2.0;
  trace();
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 2. SOLID-FILLED BLACK-OUTLINED UPWARD MOTION ARROW (ref_06_2s Signature)
// ---------------------------------------------------------------------------
export function drawMotionArrow(ctx, x1, y1, x2, y2, fillHex = '#8CCFE0') {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 30) return;

  const angle = Math.atan2(dy, dx);
  const shaftW = 17;
  const headW = 46;
  const headLen = 44;
  const shaftLen = Math.max(12, len - headLen);

  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(angle);

  const traceArrow = () => {
    ctx.beginPath();
    ctx.moveTo(0, -shaftW * 0.44);
    ctx.lineTo(shaftLen, -shaftW * 0.52);
    ctx.lineTo(shaftLen, -headW * 0.5);
    ctx.lineTo(len, 0);
    ctx.lineTo(shaftLen, headW * 0.5);
    ctx.lineTo(shaftLen, shaftW * 0.52);
    ctx.lineTo(0, shaftW * 0.44);
    ctx.closePath();
  };

  // Subtle grounded drop shadow + crisp black outline
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 5;
  ctx.strokeStyle = '#0B1016';
  ctx.lineWidth = 10.5; // Half sits inside (covered by fill), half sits cleanly outside (~5.25px crisp border)
  traceArrow();
  ctx.stroke();

  // Solid flat pastel fill on top
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = fillHex;
  traceArrow();
  ctx.fill();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 3. GLOWING CYAN LEADER LINE + HOLLOW TARGET NODE (○)
// ---------------------------------------------------------------------------
export function drawGlowingLeader(ctx, startX, startY, endX, endY, opts = {}) {
  const glowHex = opts.glowHex || '#6FD7EC';
  const coreHex = opts.coreHex || '#E0FAFF';

  // Stop line right at top edge of hollow target circle
  const targetR = 11.5;
  const dx = endX - startX;
  const dy = endY - startY;
  const dist = Math.hypot(dx, dy);
  const stopX = endX - (dx / Math.max(1, dist)) * (targetR + 2);
  const stopY = endY - (dy / Math.max(1, dist)) * (targetR + 2);

  const traceLine = () => {
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(stopX, stopY);
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Soft outer cyan glow halo
  ctx.strokeStyle = 'rgba(111, 215, 236, 0.48)';
  ctx.lineWidth = 13;
  ctx.shadowColor = glowHex;
  ctx.shadowBlur = 20;
  traceLine();
  ctx.stroke();

  // Pass 2: Subtle dark separation casing for high legibility over bright metal/concrete
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(11, 18, 26, 0.78)';
  ctx.lineWidth = 7.2;
  traceLine();
  ctx.stroke();

  // Pass 3: Luminous bright inner core
  ctx.strokeStyle = coreHex;
  ctx.lineWidth = 3.8;
  ctx.shadowColor = glowHex;
  ctx.shadowBlur = 9;
  traceLine();
  ctx.stroke();

  // Terminal Hollow Circular Target Dot (○)
  ctx.shadowColor = glowHex;
  ctx.shadowBlur = 18;

  // Dark outer ring casing
  ctx.beginPath();
  ctx.arc(endX, endY, targetR, 0, Math.PI * 2);
  ctx.strokeStyle = '#0B1016';
  ctx.lineWidth = 8.5;
  ctx.stroke();

  // Hollow dark center
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(endX, endY, targetR - 4.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(12, 20, 26, 0.88)';
  ctx.fill();

  // Crisp glowing bright cyan ring
  ctx.shadowColor = glowHex;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(endX, endY, targetR - 1.2, 0, Math.PI * 2);
  ctx.strokeStyle = '#D4F8FF';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 4. COMPACT AMBER-GOLD SEGMENTED LOCK ARCS (ref_34_2s Mechanical Lock Motif)
// ---------------------------------------------------------------------------
export function drawSegmentedLockArcs(ctx, cx, cy, radius = 34) {
  ctx.save();
  ctx.lineCap = 'round';

  const segCount = 3;
  const sweep = (54 * Math.PI) / 180;
  const startOffset = (-65 * Math.PI) / 180;

  for (let i = 0; i < segCount; i++) {
    const a0 = startOffset + i * ((Math.PI * 2) / segCount);
    const a1 = a0 + sweep;

    // Pass 1: Soft amber bloom halo
    ctx.beginPath();
    ctx.arc(cx, cy, radius, a0, a1);
    ctx.strokeStyle = 'rgba(237, 184, 74, 0.50)';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#EDB84A';
    ctx.shadowBlur = 16;
    ctx.stroke();

    // Pass 2: Crisp dark border casing
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, a0, a1);
    ctx.strokeStyle = '#14120C';
    ctx.lineWidth = 7.2;
    ctx.stroke();

    // Pass 3: Luminous warm-gold core
    ctx.beginPath();
    ctx.arc(cx, cy, radius, a0, a1);
    ctx.strokeStyle = '#F7D272';
    ctx.lineWidth = 3.6;
    ctx.stroke();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 5. CHUNKY GEOMETRIC BROADCAST CAPTION (ref_06_2s Exact Stroke & Drop Extrusion)
// ---------------------------------------------------------------------------
export function drawCaption(ctx, text, cx, cy, opts = {}) {
  const fontSize = opts.fontSize || 96;
  const fillHex = opts.fillHex || '#98E4F1';
  const fontFamily = opts.fontFamily || '"PoppinsExtraBold", "Poppins", "Arial Black", sans-serif';

  ctx.save();
  ctx.font = `800 ${fontSize}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  // Slightly tight editorial tracking if supported
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = '-1.5px';
  }

  // Pass 1: Soft ambient drop shadow for separation against bright roof/metal
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.44)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 10;
  ctx.strokeStyle = '#07090D';
  ctx.lineWidth = 22;
  ctx.strokeText(text, cx, cy + 9);
  ctx.restore();

  // Pass 2: Solid downward black drop-extrusion block (+9px Y)
  ctx.strokeStyle = '#07090D';
  ctx.lineWidth = 22;
  ctx.strokeText(text, cx, cy + 9);
  ctx.fillStyle = '#07090D';
  ctx.fillText(text, cx, cy + 9);

  // Pass 3: Crisp thick black outline centered behind fill (~10.5px visible outer border)
  ctx.strokeStyle = '#0B0D12';
  ctx.lineWidth = 21;
  ctx.strokeText(text, cx, cy);

  // Pass 4: Flat pastel cyan fill on top
  ctx.fillStyle = fillHex;
  ctx.fillText(text, cx, cy);

  const metrics = ctx.measureText(text);
  ctx.restore();
  return { width: metrics.width, height: fontSize };
}

// ---------------------------------------------------------------------------
// 6. BRAND OUTRO CTA BADGE ("FOLLOW BETTER EXPLAINER" — Default Closing Lockup)
// ---------------------------------------------------------------------------
export function drawFollowCTA(ctx, cx = 540, cy = 1465, opts = {}) {
  const label = opts.text || 'FOLLOW BETTER EXPLAINER';
  const fontSize = opts.fontSize || 42;
  const borderHex = opts.borderHex || '#98E4F1';
  const alpha = opts.alpha == null ? 1 : Math.max(0, Math.min(1, opts.alpha));
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `800 ${fontSize}px "PoppinsExtraBold", "Poppins", "Arial Black", sans-serif`;
  const textW = ctx.measureText(label).width;
  const dotR = 10;
  const padX = 34;
  const h = fontSize + 34;
  const w = textW + padX * 2 + dotR * 2 + 18;
  const x = cx - w * 0.5;
  const y = cy - h * 0.5;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h * 0.5);
  ctx.fillStyle = 'rgba(15, 22, 30, 0.92)';
  ctx.fill();

  ctx.shadowColor = borderHex;
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = borderHex;
  ctx.stroke();

  // Safety-orange brand dot accent
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(x + padX + dotR, cy, dotR, 0, Math.PI * 2);
  ctx.fillStyle = '#DF5A2B';
  ctx.fill();

  ctx.fillStyle = '#FDFCFE';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + padX + dotR * 2 + 16, cy + 2);
  ctx.restore();
}
