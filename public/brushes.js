(() => {
  'use strict';

  /**
   * SharaArt v5 Full Drawing-App Brush, Shape, Eraser & Flood-Fill Engine
   * Direct pixel-buffer manipulation for silky 60fps on low-end hardware.
   *
   * Shapes (5):   round | square | pointy | flat | star
   * Styles (9):   pixel | pointy_ink | spray | marker | oil | watercolor | acrylic | chalk | sparkle
   * Extra tools:  eraseBrush | floodFill (iterative scanline)
   */

  const LUT_SIZE = 256;
  const LUT_MASK = LUT_SIZE - 1;
  const PAPER_LUT = new Float32Array(LUT_SIZE * LUT_SIZE);
  const FINE_LUT = new Float32Array(LUT_SIZE * LUT_SIZE);

  (function buildPaperTooth() {
    let seed = 918273645;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let y = 0; y < LUT_SIZE; y++) {
      const horiz = Math.sin(y * 1.45) * 0.14;
      for (let x = 0; x < LUT_SIZE; x++) {
        const vert = Math.cos(x * 1.38) * 0.14;
        const woven = Math.sin((x + y) * 0.55) * 0.08;
        const n = rand();
        PAPER_LUT[(y << 8) | x] = Math.max(0, Math.min(1, 0.5 + horiz + vert + woven + (n - 0.5) * 0.65));
        FINE_LUT[(y << 8) | x] = rand();
      }
    }
  })();

  let internalMask = null;
  let internalMaskSize = 0;

  function beginStroke(size) {
    const needed = size * size;
    if (!internalMask || internalMaskSize !== needed) {
      internalMask = new Uint8Array(needed);
      internalMaskSize = needed;
    } else {
      internalMask.fill(0);
    }
    return internalMask;
  }

  function hashRand(n) {
    let x = (n ^ 0x9e3779b9) >>> 0;
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0;
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0;
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }

  function blendPixel(data, idx, sr, sg, sb, srcAlpha) {
    if (srcAlpha <= 0.002) return;
    const da = data[idx + 3] / 255;
    const outA = srcAlpha + da * (1 - srcAlpha);
    if (outA <= 0.002) return;

    if (da <= 0.002 || srcAlpha >= 0.996) {
      data[idx] = Math.max(0, Math.min(255, sr | 0));
      data[idx + 1] = Math.max(0, Math.min(255, sg | 0));
      data[idx + 2] = Math.max(0, Math.min(255, sb | 0));
      data[idx + 3] = Math.max(0, Math.min(255, (outA * 255) | 0));
      return;
    }

    const inv = 1 - srcAlpha;
    data[idx] = Math.max(0, Math.min(255, ((sr * srcAlpha + data[idx] * da * inv) / outA) | 0));
    data[idx + 1] = Math.max(0, Math.min(255, ((sg * srcAlpha + data[idx + 1] * da * inv) / outA) | 0));
    data[idx + 2] = Math.max(0, Math.min(255, ((sb * srcAlpha + data[idx + 2] * da * inv) / outA) | 0));
    data[idx + 3] = Math.max(0, Math.min(255, (outA * 255) | 0));
  }

  // Returns normalized distance [0..1+] or -1 if outside the requested brush shape
  function shapeDistanceNorm(ox, oy, r, shape, tx, ty, nx, ny) {
    if (shape === 'square') {
      const m = Math.max(Math.abs(ox), Math.abs(oy));
      return m <= r ? m / r : -1;
    }
    if (shape === 'pointy') {
      const along = Math.abs(ox * tx + oy * ty);
      const across = Math.abs(ox * nx + oy * ny);
      const val = along / r + across / Math.max(1, r * 0.48);
      return val <= 1.04 ? Math.min(1, val) : -1;
    }
    if (shape === 'flat') {
      const along = Math.abs(ox * tx + oy * ty);
      const across = Math.abs(ox * nx + oy * ny);
      const thick = Math.max(1, r * 0.34);
      if (along > thick || across > r) return -1;
      return Math.max(along / thick, across / r);
    }
    if (shape === 'star') {
      const dist = Math.hypot(ox, oy);
      if (dist > r * 1.05) return -1;
      const angle = Math.atan2(oy, ox) - Math.PI * 0.5;
      const starR = r * (0.44 + 0.56 * Math.abs(Math.cos(2.5 * angle)));
      return dist <= starR ? dist / Math.max(1, starR) : -1;
    }
    // Default: round circle
    const d2 = ox * ox + oy * oy;
    if (d2 > r * r + r * 0.25) return -1;
    return Math.min(1, Math.sqrt(d2) / r);
  }

  function applyStrokeMask(mask, pIdx, targetAlpha) {
    if (!mask) return targetAlpha;
    const targetByte = Math.min(255, Math.round(targetAlpha * 255));
    const prevByte = mask[pIdx];
    if (targetByte <= prevByte) return 0;
    const prevA = prevByte / 255;
    mask[pIdx] = targetByte;
    return Math.max(0, (targetAlpha - prevA) / Math.max(0.05, 1 - prevA));
  }

  function stampBrush({
    data,
    size,
    cx,
    cy,
    dx = 1,
    dy = 0,
    radius,
    rgb,
    opacity = 1,
    style = 'pixel',
    shape = 'round',
    seed = 0,
    strokePhase = 0,
    strokeMask = null,
  }) {
    const r = Math.max(1, radius);
    const cr = rgb[0];
    const cg = rgb[1];
    const cb = rgb[2];
    const op = Math.max(0.05, Math.min(1, opacity));

    const len = Math.hypot(dx, dy);
    const tx = len > 0.1 ? dx / len : 0.7071;
    const ty = len > 0.1 ? dy / len : 0.7071;
    const nx = -ty;
    const ny = tx;

    // Special tool: Spray Can / Airbrush (aerosol micro-droplets with radial falloff)
    if (style === 'spray') {
      const droplets = Math.max(10, Math.min(110, Math.round(r * r * 0.42)));
      const baseSeed = ((seed + 1) * 7919 + cx * 31 + cy * 97) >>> 0;
      for (let i = 0; i < droplets; i++) {
        const u = hashRand(baseSeed + i * 3);
        const v = hashRand(baseSeed + i * 3 + 1);
        const w = hashRand(baseSeed + i * 3 + 2);
        const dist = Math.sqrt(u) * r;
        const ang = v * Math.PI * 2;
        const ox = Math.round(Math.cos(ang) * dist);
        const oy = Math.round(Math.sin(ang) * dist);
        const px = cx + ox;
        const py = cy + oy;
        if (px < 0 || px >= size || py < 0 || py >= size) continue;
        const dn = dist / r;
        const falloff = (1 - dn) * (1 - dn);
        if (w > 0.25 + 0.75 * falloff) continue;
        const idx = (py * size + px) * 4;
        const alpha = op * (0.28 + 0.55 * falloff);
        blendPixel(data, idx, cr, cg, cb, Math.min(0.85, alpha));
      }
      return;
    }

    // Special tool: Sparkle / Painterly Scatter Dots (for foliage, stars, impressionist texture)
    if (style === 'sparkle') {
      const dabs = Math.max(4, Math.min(20, Math.round(r * 0.75)));
      const baseSeed = ((seed + 1) * 4217 + cx * 19 + cy * 53) >>> 0;
      for (let i = 0; i < dabs; i++) {
        const u = hashRand(baseSeed + i * 5);
        const v = hashRand(baseSeed + i * 5 + 1);
        const szR = hashRand(baseSeed + i * 5 + 2);
        const jR = (hashRand(baseSeed + i * 5 + 3) - 0.5) * 38;
        const dist = Math.sqrt(u) * r * 0.95;
        const ang = v * Math.PI * 2;
        const dcx = Math.round(cx + Math.cos(ang) * dist);
        const dcy = Math.round(cy + Math.sin(ang) * dist);
        const dabRadius = szR > 0.65 ? Math.max(1, Math.round(r * 0.16)) : 1;
        for (let oy = -dabRadius; oy <= dabRadius; oy++) {
          const py = dcy + oy;
          if (py < 0 || py >= size) continue;
          for (let ox = -dabRadius; ox <= dabRadius; ox++) {
            if (ox * ox + oy * oy > dabRadius * dabRadius + 0.25) continue;
            const px = dcx + ox;
            if (px < 0 || px >= size) continue;
            const idx = (py * size + px) * 4;
            blendPixel(data, idx, cr + jR, cg + jR, cb + jR, op * (0.65 + szR * 0.3));
          }
        }
      }
      return;
    }

    // Effective shape: pointy_ink defaults to pointy nib; marker defaults to flat chisel
    const effShape =
      style === 'pointy_ink' && shape === 'round' ? 'pointy'
      : style === 'marker' && shape === 'round' ? 'flat'
      : shape;

    const bound = Math.ceil(r + 1);
    const mask = strokeMask || ((style === 'watercolor' || style === 'marker')
      ? (internalMaskSize === size * size ? internalMask : null)
      : null);

    // Classic crisp pixel brush (supports all 5 shapes + optional opacity)
    if (style === 'pixel') {
      for (let oy = -bound; oy <= bound; oy++) {
        const py = cy + oy;
        if (py < 0 || py >= size) continue;
        const row = py * size;
        for (let ox = -bound; ox <= bound; ox++) {
          const px = cx + ox;
          if (px < 0 || px >= size) continue;
          const dn = shapeDistanceNorm(ox, oy, r, effShape, tx, ty, nx, ny);
          if (dn < 0) continue;
          const idx = (row + px) * 4;
          if (op >= 0.996) {
            data[idx] = cr;
            data[idx + 1] = cg;
            data[idx + 2] = cb;
            data[idx + 3] = 255;
          } else {
            blendPixel(data, idx, cr, cg, cb, op);
          }
        }
      }
      return;
    }

    for (let oy = -bound; oy <= bound; oy++) {
      const py = cy + oy;
      if (py < 0 || py >= size) continue;
      const row = py * size;
      const lutRow = (py & LUT_MASK) << 8;

      for (let ox = -bound; ox <= bound; ox++) {
        const px = cx + ox;
        if (px < 0 || px >= size) continue;
        const distNorm = shapeDistanceNorm(ox, oy, r, effShape, tx, ty, nx, ny);
        if (distNorm < 0) continue;

        const pIdx = row + px;
        const idx = pIdx * 4;
        const lutIdx = lutRow | (px & LUT_MASK);
        const tooth = PAPER_LUT[lutIdx];
        const staticGrain = FINE_LUT[lutIdx];

        if (style === 'pointy_ink') {
          const alpha = op * (distNorm < 0.78 ? 0.98 : 0.65 * (1 - (distNorm - 0.78) / 0.35));
          blendPixel(data, idx, cr, cg, cb, Math.max(0.1, alpha));
        } else if (style === 'marker') {
          const targetAlpha = op * 0.52 * (distNorm < 0.88 ? 1 : 0.72);
          const delta = applyStrokeMask(mask, pIdx, targetAlpha);
          if (delta > 0.004) blendPixel(data, idx, cr, cg, cb, delta);
        } else if (style === 'oil') {
          const across = ox * nx + oy * ny;
          const bristleWave = Math.sin(across * 1.8 + strokePhase);
          const oilGrain = FINE_LUT[(lutIdx + (seed & 127) * 19) & 65535];
          if (distNorm > 0.72 && bristleWave < -0.25 && oilGrain < 0.5) continue;
          const ridge = bristleWave * 16 + (tooth - 0.5) * 10;
          let sr = cr + ridge;
          let sg = cg + ridge;
          let sb = cb + ridge;
          if (data[idx + 3] >= 100) {
            sr = sr * 0.76 + data[idx] * 0.24;
            sg = sg * 0.76 + data[idx + 1] * 0.24;
            sb = sb * 0.76 + data[idx + 2] * 0.24;
          }
          const alpha = op * (distNorm < 0.8 ? 0.94 : 0.74 * (1 - (distNorm - 0.8) / 0.25));
          blendPixel(data, idx, sr, sg, sb, Math.max(0, alpha));
        } else if (style === 'watercolor') {
          const isRim = distNorm >= 0.74;
          const edgeFade = distNorm < 0.86 ? 1 : Math.max(0, 1 - (distNorm - 0.86) / 0.18);
          const targetAlpha = op * (isRim ? 0.42 : 0.28) * (0.68 + tooth * 0.52) * edgeFade;
          if (targetAlpha <= 0.015) continue;
          const delta = applyStrokeMask(mask, pIdx, targetAlpha);
          if (delta <= 0.004) continue;
          const shade = isRim ? -16 : (tooth - 0.5) * 9;
          blendPixel(data, idx, cr + shade, cg + shade, cb + shade, Math.min(0.62, delta));
        } else if (style === 'acrylic') {
          if (distNorm > 0.76 && staticGrain * (1.25 - distNorm) < 0.25) continue;
          const sheen = (tooth - 0.5) * 10;
          const alpha = op * (distNorm < 0.86 ? 0.96 : 0.78);
          blendPixel(data, idx, cr + sheen, cg + sheen, cb + sheen, alpha);
        } else if (style === 'chalk') {
          const falloff = 1 - distNorm * 0.52;
          const threshold = 0.22 + distNorm * 0.36;
          if (tooth * 0.74 + staticGrain * 0.26 < threshold) continue;
          const lift = 9 + (1 - tooth) * 14;
          const alpha = op * (0.4 + tooth * 0.4) * falloff;
          blendPixel(data, idx, cr + lift, cg + lift, cb + lift, Math.min(0.88, alpha));
        }
      }
    }
  }

  function eraseBrush({ data, size, cx, cy, dx = 1, dy = 0, radius, shape = 'round' }) {
    const r = Math.max(1, radius);
    const len = Math.hypot(dx, dy);
    const tx = len > 0.1 ? dx / len : 0.7071;
    const ty = len > 0.1 ? dy / len : 0.7071;
    const nx = -ty;
    const ny = tx;
    const bound = Math.ceil(r + 1);
    for (let oy = -bound; oy <= bound; oy++) {
      const py = cy + oy;
      if (py < 0 || py >= size) continue;
      const row = py * size;
      for (let ox = -bound; ox <= bound; ox++) {
        const px = cx + ox;
        if (px < 0 || px >= size) continue;
        if (shapeDistanceNorm(ox, oy, r, shape, tx, ty, nx, ny) < 0) continue;
        const idx = (row + px) * 4;
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
      }
    }
  }

  function floodFill({ data, size, x, y, rgb, tolerance = 14 }) {
    const sx = Math.max(0, Math.min(size - 1, x | 0));
    const sy = Math.max(0, Math.min(size - 1, y | 0));
    const startIdx = (sy * size + sx) * 4;
    const sr = data[startIdx];
    const sg = data[startIdx + 1];
    const sb = data[startIdx + 2];
    const sa = data[startIdx + 3];
    const fillR = rgb[0];
    const fillG = rgb[1];
    const fillB = rgb[2];

    const startEmpty = sa < 10;
    if (!startEmpty && Math.abs(sr - fillR) <= 2 && Math.abs(sg - fillG) <= 2 && Math.abs(sb - fillB) <= 2 && sa >= 250) {
      return false;
    }

    const matches = (pIdx) => {
      const i = pIdx * 4;
      const a = data[i + 3];
      if (startEmpty) return a < 10;
      if (a < 10) return false;
      return (
        Math.abs(data[i] - sr) +
        Math.abs(data[i + 1] - sg) +
        Math.abs(data[i + 2] - sb) +
        Math.abs(a - sa)
      ) <= tolerance * 2.5;
    };

    const visited = new Uint8Array(size * size);
    const stack = [sx, sy];
    let changed = false;

    while (stack.length > 0) {
      const cy = stack.pop();
      let cx = stack.pop();
      let pIdx = cy * size + cx;
      if (visited[pIdx] || !matches(pIdx)) continue;

      // Scan left edge
      while (cx > 0 && !visited[cy * size + cx - 1] && matches(cy * size + cx - 1)) cx--;

      let spanUp = false;
      let spanDown = false;
      while (cx < size) {
        pIdx = cy * size + cx;
        if (visited[pIdx] || !matches(pIdx)) break;
        visited[pIdx] = 1;
        const i = pIdx * 4;
        data[i] = fillR;
        data[i + 1] = fillG;
        data[i + 2] = fillB;
        data[i + 3] = 255;
        changed = true;

        if (cy > 0) {
          const upIdx = (cy - 1) * size + cx;
          const okUp = !visited[upIdx] && matches(upIdx);
          if (!spanUp && okUp) { stack.push(cx, cy - 1); spanUp = true; }
          else if (spanUp && !okUp) spanUp = false;
        }
        if (cy < size - 1) {
          const dnIdx = (cy + 1) * size + cx;
          const okDn = !visited[dnIdx] && matches(dnIdx);
          if (!spanDown && okDn) { stack.push(cx, cy + 1); spanDown = true; }
          else if (spanDown && !okDn) spanDown = false;
        }
        cx++;
      }
    }
    return changed;
  }

  const api = { stampBrush, beginStroke, eraseBrush, floodFill };
  if (typeof window !== 'undefined') window.SHARA_BRUSHES = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
