(() => {
  'use strict';

  /**
   * SharaArt v3 Procedural Textured Brush Engine
   * Supports:
   * - pixel      : Classic crisp opaque circular stamp (Copy & Word modes)
   * - oil        : Impasto multi-bristle ridges + wet-on-wet pigment blending
   * - watercolor : Translucent grain-modulated wash + pigment edge pooling
   * - acrylic    : Bold dense coverage with bristled tooth edge
   * - chalk      : Dry-media paper-tooth pastel texture
   */

  const LUT_SIZE = 160;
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
        PAPER_LUT[y * LUT_SIZE + x] = Math.max(0, Math.min(1, 0.5 + horiz + vert + woven + (n - 0.5) * 0.65));
        FINE_LUT[y * LUT_SIZE + x] = rand();
      }
    }
  })();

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

  function stampBrush({ data, size, cx, cy, dx = 1, dy = 0, radius, rgb, opacity = 1, style = 'pixel', seed = 0 }) {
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

    for (let oy = -r; oy <= r; oy++) {
      const py = cy + oy;
      if (py < 0 || py >= size) continue;
      const row = py * size;
      const lutRow = (py % LUT_SIZE) * LUT_SIZE;

      for (let ox = -r; ox <= r; ox++) {
        const d2 = ox * ox + oy * oy;
        if (d2 > r2) continue;
        const px = cx + ox;
        if (px < 0 || px >= size) continue;

        const distNorm = Math.sqrt(d2) / Math.max(1, r);
        const idx = (row + px) * 4;
        const lutIdx = lutRow + (px % LUT_SIZE);
        const tooth = PAPER_LUT[lutIdx];
        const grain = FINE_LUT[(lutIdx + seed * 31) % (LUT_SIZE * LUT_SIZE)];

        if (style === 'oil') {
          // Multi-bristle directional ridges + wet-on-wet pigment pickup
          const across = ox * nx + oy * ny;
          const bristleWave = Math.sin(across * 1.9 + (seed % 7) * 0.4);
          if (distNorm > 0.72 && bristleWave < -0.25 && grain < 0.55) continue;

          const ridge = bristleWave * 15 + (tooth - 0.5) * 10;
          let sr = cr + ridge;
          let sg = cg + ridge;
          let sb = cb + ridge;

          // Pick up 22% of existing paint underneath for rich wet blending
          if (data[idx + 3] >= 120) {
            sr = sr * 0.78 + data[idx] * 0.22;
            sg = sg * 0.78 + data[idx + 1] * 0.22;
            sb = sb * 0.78 + data[idx + 2] * 0.22;
          }

          const alpha = op * (distNorm < 0.8 ? 0.94 : 0.72 * (1 - (distNorm - 0.8) / 0.25));
          blendPixel(data, idx, sr, sg, sb, Math.max(0, alpha));
        } else if (style === 'watercolor') {
          // Translucent feathered wash with darker pigment pooling ring at edge
          const isRim = distNorm >= 0.76;
          const edgeFade = distNorm < 0.84 ? 1 : Math.max(0, 1 - (distNorm - 0.84) / 0.2);
          const wash = op * (isRim ? 0.34 : 0.20) * (0.55 + tooth * 0.75) * edgeFade;
          if (wash <= 0.015) continue;

          // Slight cool darkening around wet rim to mimic pigment drying ring
          const shade = isRim ? -18 : (tooth - 0.5) * 8;
          blendPixel(data, idx, cr + shade, cg + shade, cb + shade, Math.min(0.65, wash));
        } else if (style === 'acrylic') {
          // Bold opaque body with bristled edge tooth
          if (distNorm > 0.75 && grain * (1.25 - distNorm) < 0.26) continue;
          const sheen = (tooth - 0.5) * 9;
          const alpha = op * (distNorm < 0.86 ? 0.96 : 0.78);
          blendPixel(data, idx, cr + sheen, cg + sheen, cb + sheen, alpha);
        } else if (style === 'chalk') {
          // Rough dry pastel texture tied to paper tooth LUT
          const falloff = 1 - distNorm * 0.55;
          const threshold = 0.24 + distNorm * 0.36;
          if (tooth * 0.75 + grain * 0.25 < threshold) continue;
          const lift = 10 + (1 - tooth) * 14;
          const alpha = op * (0.38 + tooth * 0.42) * falloff;
          blendPixel(data, idx, cr + lift, cg + lift, cb + lift, Math.min(0.88, alpha));
        }
      }
    }
  }

  const api = { stampBrush };
  if (typeof window !== 'undefined') window.SHARA_BRUSHES = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
