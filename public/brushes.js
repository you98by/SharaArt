(() => {
  'use strict';

  /**
   * SharaArt v4 Procedural Textured Brush Engine
   * Supports:
   * - pixel      : Classic crisp opaque circular stamp (Copy & Word modes)
   * - oil        : Impasto multi-bristle ridges + stable strokePhase + wet-on-wet pigment blending
   * - watercolor : Smooth translucent wet wash with strokeMask preventing drag over-darkening + pooling rim
   * - acrylic    : Bold opaque coverage with subtle canvas-weave tooth & bristled outer edge
   * - chalk      : Dry-media paper-tooth pastel texture locked to canvas coordinates
   */

  const LUT_SIZE = 256;
  const LUT_MASK = LUT_SIZE - 1;
  const PAPER_LUT = new Float32Array(LUT_SIZE * LUT_SIZE);
  const FINE_LUT = new Float32Array(LUT_SIZE * LUT_SIZE);

  // Deterministic textured paper tooth generated once at startup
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
    seed = 0,
    strokePhase = 0,
    strokeMask = null,
  }) {
    const r = Math.max(1, radius);
    const r2 = r * r + r * 0.25;
    const cr = rgb[0];
    const cg = rgb[1];
    const cb = rgb[2];
    const op = Math.max(0.05, Math.min(1, opacity));

    if (style === 'pixel') {
      for (let oy = -r; oy <= r; oy++) {
        const py = cy + oy;
        if (py < 0 || py >= size) continue;
        const row = py * size;
        for (let ox = -r; ox <= r; ox++) {
          if (ox * ox + oy * oy > r2) continue;
          const px = cx + ox;
          if (px < 0 || px >= size) continue;
          const idx = (row + px) * 4;
          data[idx] = cr;
          data[idx + 1] = cg;
          data[idx + 2] = cb;
          data[idx + 3] = 255;
        }
      }
      return;
    }

    // Stroke normal vector for directional oil bristles
    const len = Math.hypot(dx, dy);
    const nx = len > 0.1 ? -dy / len : 0;
    const ny = len > 0.1 ? dx / len : 1;
    const mask = strokeMask || (style === 'watercolor' ? (internalMaskSize === size * size ? internalMask : null) : null);

    for (let oy = -r; oy <= r; oy++) {
      const py = cy + oy;
      if (py < 0 || py >= size) continue;
      const row = py * size;
      const lutRow = (py & LUT_MASK) << 8;

      for (let ox = -r; ox <= r; ox++) {
        const d2 = ox * ox + oy * oy;
        if (d2 > r2) continue;
        const px = cx + ox;
        if (px < 0 || px >= size) continue;

        const distNorm = Math.sqrt(d2) / Math.max(1, r);
        const pIdx = row + px;
        const idx = pIdx * 4;
        const lutIdx = lutRow | (px & LUT_MASK);
        const tooth = PAPER_LUT[lutIdx];
        // Locked coordinate grain for chalk/acrylic; lightly shifted grain for oil variation
        const staticGrain = FINE_LUT[lutIdx];

        if (style === 'oil') {
          const across = ox * nx + oy * ny;
          const bristleWave = Math.sin(across * 1.8 + strokePhase);
          const oilGrain = FINE_LUT[(lutIdx + (seed & 127) * 19) & 65535];
          if (distNorm > 0.72 && bristleWave < -0.25 && oilGrain < 0.5) continue;

          const ridge = bristleWave * 16 + (tooth - 0.5) * 10;
          let sr = cr + ridge;
          let sg = cg + ridge;
          let sb = cb + ridge;

          // Rich wet-on-wet pigment blending (24% pickup of underlying paint)
          if (data[idx + 3] >= 100) {
            sr = sr * 0.76 + data[idx] * 0.24;
            sg = sg * 0.76 + data[idx + 1] * 0.24;
            sb = sb * 0.76 + data[idx + 2] * 0.24;
          }

          const alpha = op * (distNorm < 0.8 ? 0.94 : 0.74 * (1 - (distNorm - 0.8) / 0.25));
          blendPixel(data, idx, sr, sg, sb, Math.max(0, alpha));
        } else if (style === 'watercolor') {
          // Smooth luminous translucent wash with edge pooling ring & per-stroke cap
          const isRim = distNorm >= 0.74;
          const edgeFade = distNorm < 0.86 ? 1 : Math.max(0, 1 - (distNorm - 0.86) / 0.18);
          const targetAlpha = op * (isRim ? 0.42 : 0.28) * (0.68 + tooth * 0.52) * edgeFade;
          if (targetAlpha <= 0.015) continue;

          let deltaAlpha = targetAlpha;
          if (mask) {
            const targetByte = Math.min(255, Math.round(targetAlpha * 255));
            const prevByte = mask[pIdx];
            if (targetByte <= prevByte) continue;
            // Apply only the incremental alpha needed to reach targetByte smoothly
            const prevA = prevByte / 255;
            deltaAlpha = Math.max(0, (targetAlpha - prevA) / Math.max(0.05, 1 - prevA));
            mask[pIdx] = targetByte;
          }

          const shade = isRim ? -16 : (tooth - 0.5) * 9;
          blendPixel(data, idx, cr + shade, cg + shade, cb + shade, Math.min(0.62, deltaAlpha));
        } else if (style === 'acrylic') {
          // Bold opaque body with subtle canvas-weave tooth & bristled outer edge
          if (distNorm > 0.76 && staticGrain * (1.25 - distNorm) < 0.25) continue;
          const sheen = (tooth - 0.5) * 10;
          const alpha = op * (distNorm < 0.86 ? 0.96 : 0.78);
          blendPixel(data, idx, cr + sheen, cg + sheen, cb + sheen, alpha);
        } else if (style === 'chalk') {
          // Rough dry pastel texture strictly locked to canvas paper coordinates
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

  const api = { stampBrush, beginStroke };
  if (typeof window !== 'undefined') window.SHARA_BRUSHES = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
