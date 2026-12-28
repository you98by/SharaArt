(() => {
  'use strict';

  /**
   * SharaArt v4 Perceptual Multi-Metric Artwork Grader
   * Works dynamically at any square buffer size (200x200 default) in ~2-3ms on CPU.
   *
   * Metrics (each 0..100):
   * - color     (0.38): Redmean perceptual RGB distance on painted pixels
   * - layout    (0.24): 20x20 block mean color similarity (10x10px @ 200x200)
   * - structure (0.24): 40x40 patch SSIM + Gaussian-smoothed Sobel edge similarity
   * - palette   (0.14): Soft trilinear 4x4x4 (64-bin) RGB histogram intersection
   */

  function redmeanDist(r1, g1, b1, r2, g2, b2) {
    const rmean = (r1 + r2) * 0.5;
    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    return Math.sqrt(
      ((2 + rmean / 256) * dr * dr) +
      (4 * dg * dg) +
      ((2 + (255 - rmean) / 256) * db * db)
    );
  }

  function addTrilinearBin(hist, r, g, b) {
    const rf = (r / 255) * 3;
    const gf = (g / 255) * 3;
    const bf = (b / 255) * 3;

    const r0 = Math.min(2, rf | 0);
    const g0 = Math.min(2, gf | 0);
    const b0 = Math.min(2, bf | 0);

    const fr = rf - r0;
    const fg = gf - g0;
    const fb = bf - b0;

    const wr0 = 1 - fr;
    const wg0 = 1 - fg;
    const wb0 = 1 - fb;

    const rOff0 = r0 << 4;
    const rOff1 = (r0 + 1) << 4;
    const gOff0 = g0 << 2;
    const gOff1 = (g0 + 1) << 2;

    const w00 = wr0 * wg0;
    const w01 = wr0 * fg;
    const w10 = fr * wg0;
    const w11 = fr * fg;

    hist[rOff0 | gOff0 | b0] += w00 * wb0;
    hist[rOff0 | gOff0 | (b0 + 1)] += w00 * fb;
    hist[rOff0 | gOff1 | b0] += w01 * wb0;
    hist[rOff0 | gOff1 | (b0 + 1)] += w01 * fb;
    hist[rOff1 | gOff0 | b0] += w10 * wb0;
    hist[rOff1 | gOff0 | (b0 + 1)] += w10 * fb;
    hist[rOff1 | gOff1 | b0] += w11 * wb0;
    hist[rOff1 | gOff1 | (b0 + 1)] += w11 * fb;
  }

  function smooth3x3(src, dst, cols, rows) {
    for (let y = 0; y < rows; y++) {
      const y0 = y > 0 ? y - 1 : 0;
      const y1 = y < rows - 1 ? y + 1 : rows - 1;
      for (let x = 0; x < cols; x++) {
        const x0 = x > 0 ? x - 1 : 0;
        const x1 = x < cols - 1 ? x + 1 : cols - 1;
        dst[y * cols + x] = (
          src[y0 * cols + x0] + 2 * src[y0 * cols + x] + src[y0 * cols + x1] +
          2 * src[y * cols + x0] + 4 * src[y * cols + x] + 2 * src[y * cols + x1] +
          src[y1 * cols + x0] + 2 * src[y1 * cols + x] + src[y1 * cols + x1]
        ) * 0.0625;
      }
    }
  }

  function gradeArtwork(playerImageData, targetImageData, bgRgb = [236, 231, 220], fastOnly = false) {
    const w = targetImageData.width;
    const h = targetImageData.height;
    const totalPixels = w * h;
    const pData = playerImageData.data;
    const tData = targetImageData.data;
    const br = bgRgb[0];
    const bg = bgRgb[1];
    const bb = bgRgb[2];

    let paintedCount = 0;
    let colorSum = 0;

    // 20x20 coarse layout blocks (10x10 pixels each when size === 200)
    const bCols = 20;
    const bRows = 20;
    const bSize = Math.max(1, Math.floor(w / bCols));
    const bCount = bCols * bRows;
    const pBlockR = new Float32Array(bCount);
    const pBlockG = new Float32Array(bCount);
    const pBlockB = new Float32Array(bCount);
    const pBlockN = new Uint16Array(bCount);
    const tBlockR = new Float32Array(bCount);
    const tBlockG = new Float32Array(bCount);
    const tBlockB = new Float32Array(bCount);
    const tBlockN = new Uint16Array(bCount);

    // 40x40 structure luminance grids (5x5 pixels each when size === 200)
    const sCols = 40;
    const sRows = 40;
    const sSize = Math.max(1, Math.floor(w / sCols));
    const sCount = sCols * sRows;
    const pLum = fastOnly ? null : new Float32Array(sCount);
    const tLum = fastOnly ? null : new Float32Array(sCount);
    const pLumN = fastOnly ? null : new Uint16Array(sCount);
    const tLumN = fastOnly ? null : new Uint16Array(sCount);

    // Soft trilinear 64-bin RGB histogram (4x4x4)
    const pHist = fastOnly ? null : new Float32Array(64);
    const tHist = fastOnly ? null : new Float32Array(64);

    for (let y = 0; y < h; y++) {
      const by = Math.min(bRows - 1, (y / bSize) | 0);
      const sy = fastOnly ? 0 : Math.min(sRows - 1, (y / sSize) | 0);
      const rowOffset = y * w;

      for (let x = 0; x < w; x++) {
        const i = (rowOffset + x) * 4;
        const tr = tData[i];
        const tg = tData[i + 1];
        const tb = tData[i + 2];

        const bx = Math.min(bCols - 1, (x / bSize) | 0);
        const bi = by * bCols + bx;
        tBlockR[bi] += tr;
        tBlockG[bi] += tg;
        tBlockB[bi] += tb;
        tBlockN[bi]++;

        const pa = pData[i + 3];
        const isPainted = pa >= 10;

        let pr = br;
        let pg = bg;
        let pb = bb;

        if (isPainted) {
          paintedCount++;
          if (pa >= 250) {
            pr = pData[i];
            pg = pData[i + 1];
            pb = pData[i + 2];
          } else {
            const a = pa / 255;
            const inv = 1 - a;
            pr = pData[i] * a + br * inv;
            pg = pData[i + 1] * a + bg * inv;
            pb = pData[i + 2] * a + bb * inv;
          }

          const d = redmeanDist(pr, pg, pb, tr, tg, tb);
          const sim = Math.max(0, 1 - d / 440);
          colorSum += sim * (0.35 + 0.65 * sim);

          pBlockR[bi] += pr;
          pBlockG[bi] += pg;
          pBlockB[bi] += pb;
          pBlockN[bi]++;
        }

        if (!fastOnly) {
          const sx = Math.min(sCols - 1, (x / sSize) | 0);
          const si = sy * sCols + sx;
          tLum[si] += 0.299 * tr + 0.587 * tg + 0.114 * tb;
          tLumN[si]++;
          addTrilinearBin(tHist, tr, tg, tb);

          if (isPainted) {
            pLum[si] += 0.299 * pr + 0.587 * pg + 0.114 * pb;
            pLumN[si]++;
            addTrilinearBin(pHist, pr, pg, pb);
          }
        }
      }
    }

    if (paintedCount === 0) {
      return { score: 0, color: 0, layout: 0, structure: 0, palette: 0, coverage: 0 };
    }

    const coverage = paintedCount / totalPixels;
    const colorScore = (colorSum / totalPixels) * 100;

    // Metric 2: Coarse layout similarity weighted by block coverage
    let layoutSum = 0;
    for (let bi = 0; bi < bCount; bi++) {
      const pn = pBlockN[bi];
      const tn = tBlockN[bi];
      if (pn === 0 || tn === 0) continue;
      const d = redmeanDist(
        pBlockR[bi] / pn, pBlockG[bi] / pn, pBlockB[bi] / pn,
        tBlockR[bi] / tn, tBlockG[bi] / tn, tBlockB[bi] / tn
      );
      const sim = Math.max(0, 1 - d / 440);
      const blockCov = pn / tn;
      layoutSum += sim * Math.min(1, blockCov * 1.35);
    }
    const layoutScore = (layoutSum / bCount) * 100;

    if (fastOnly) {
      const fastScore = (colorScore * 0.62 + layoutScore * 0.38);
      return {
        score: Math.round(Math.max(0, Math.min(100, fastScore)) * 10) / 10,
        color: Math.round(colorScore * 10) / 10,
        layout: Math.round(layoutScore * 10) / 10,
        structure: 0,
        palette: 0,
        coverage: Math.round(coverage * 1000) / 10,
      };
    }

    // Normalize 40x40 luminance grids
    const bgLum = 0.299 * br + 0.587 * bg + 0.114 * bb;
    for (let si = 0; si < sCount; si++) {
      tLum[si] = tLumN[si] > 0 ? tLum[si] / tLumN[si] : 0;
      pLum[si] = pLumN[si] > 0 ? pLum[si] / pLumN[si] : bgLum;
    }

    // Metric 3a: 10x10 patch luminance SSIM (4x4 patches across 40x40 grid)
    const c1 = (0.01 * 255) ** 2;
    const c2 = (0.03 * 255) ** 2;
    let ssimSum = 0;
    let ssimPatches = 0;
    const win = 10;
    for (let py = 0; py < sRows; py += win) {
      for (let px = 0; px < sCols; px += win) {
        let sumP = 0;
        let sumT = 0;
        const n = win * win;
        for (let y = py; y < py + win; y++) {
          const ro = y * sCols;
          for (let x = px; x < px + win; x++) {
            sumP += pLum[ro + x];
            sumT += tLum[ro + x];
          }
        }
        const muP = sumP / n;
        const muT = sumT / n;
        let varP = 0;
        let varT = 0;
        let covPT = 0;
        for (let y = py; y < py + win; y++) {
          const ro = y * sCols;
          for (let x = px; x < px + win; x++) {
            const dp = pLum[ro + x] - muP;
            const dt = tLum[ro + x] - muT;
            varP += dp * dp;
            varT += dt * dt;
            covPT += dp * dt;
          }
        }
        varP /= n;
        varT /= n;
        covPT /= n;
        const num = (2 * muP * muT + c1) * (2 * covPT + c2);
        const den = (muP * muP + muT * muT + c1) * (varP + varT + c2);
        ssimSum += Math.max(0, Math.min(1, num / den));
        ssimPatches++;
      }
    }
    const ssimVal = ssimPatches > 0 ? ssimSum / ssimPatches : 0;

    // Metric 3b: Sobel edge magnitude + 3x3 Gaussian smoothing + cosine similarity
    const pEdgeRaw = new Float32Array(sCount);
    const tEdgeRaw = new Float32Array(sCount);
    for (let y = 1; y < sRows - 1; y++) {
      for (let x = 1; x < sCols - 1; x++) {
        const idx = y * sCols + x;
        const pgx =
          -pLum[idx - sCols - 1] + pLum[idx - sCols + 1] -
          2 * pLum[idx - 1] + 2 * pLum[idx + 1] -
          pLum[idx + sCols - 1] + pLum[idx + sCols + 1];
        const pgy =
          -pLum[idx - sCols - 1] - 2 * pLum[idx - sCols] - pLum[idx - sCols + 1] +
          pLum[idx + sCols - 1] + 2 * pLum[idx + sCols] + pLum[idx + sCols + 1];
        const tgx =
          -tLum[idx - sCols - 1] + tLum[idx - sCols + 1] -
          2 * tLum[idx - 1] + 2 * tLum[idx + 1] -
          tLum[idx + sCols - 1] + tLum[idx + sCols + 1];
        const tgy =
          -tLum[idx - sCols - 1] - 2 * tLum[idx - sCols] - tLum[idx - sCols + 1] +
          tLum[idx + sCols - 1] + 2 * tLum[idx + sCols] + tLum[idx + sCols + 1];
        pEdgeRaw[idx] = Math.hypot(pgx, pgy);
        tEdgeRaw[idx] = Math.hypot(tgx, tgy);
      }
    }
    const pEdge = new Float32Array(sCount);
    const tEdge = new Float32Array(sCount);
    smooth3x3(pEdgeRaw, pEdge, sCols, sRows);
    smooth3x3(tEdgeRaw, tEdge, sCols, sRows);

    let dot = 0;
    let normP = 0;
    let normT = 0;
    for (let y = 1; y < sRows - 1; y++) {
      for (let x = 1; x < sCols - 1; x++) {
        const idx = y * sCols + x;
        const pm = pEdge[idx];
        const tm = tEdge[idx];
        dot += pm * tm;
        normP += pm * pm;
        normT += tm * tm;
      }
    }
    const edgeCos = normP > 1e-4 && normT > 1e-4 ? dot / Math.sqrt(normP * normT) : (normP <= 1e-4 && normT <= 1e-4 ? 1 : 0);
    const structCovFactor = Math.min(1, coverage / 0.65);
    const structureScore = (0.55 * ssimVal + 0.45 * edgeCos) * structCovFactor * 100;

    // Metric 4: Soft trilinear 64-bin normalized RGB histogram intersection
    let histInter = 0;
    for (let bin = 0; bin < 64; bin++) {
      const pf = pHist[bin] / paintedCount;
      const tf = tHist[bin] / totalPixels;
      histInter += Math.min(pf, tf);
    }
    const paletteScore = histInter * Math.min(1, coverage / 0.75) * 100;

    const total =
      colorScore * 0.38 +
      layoutScore * 0.24 +
      structureScore * 0.24 +
      paletteScore * 0.14;

    return {
      score: Math.round(Math.max(0, Math.min(100, total)) * 10) / 10,
      color: Math.round(Math.max(0, Math.min(100, colorScore)) * 10) / 10,
      layout: Math.round(Math.max(0, Math.min(100, layoutScore)) * 10) / 10,
      structure: Math.round(Math.max(0, Math.min(100, structureScore)) * 10) / 10,
      palette: Math.round(Math.max(0, Math.min(100, paletteScore)) * 10) / 10,
      coverage: Math.round(coverage * 1000) / 10,
    };
  }

  function extractDominantColors(imageData, count = 8) {
    const data = imageData.data;
    const buckets = new Map();
    for (let i = 0; i < data.length; i += 16) {
      if (data[i + 3] < 128) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      let entry = buckets.get(key);
      if (!entry) {
        entry = { r: 0, g: 0, b: 0, n: 0 };
        buckets.set(key, entry);
      }
      entry.r += r;
      entry.g += g;
      entry.b += b;
      entry.n++;
    }

    const sorted = Array.from(buckets.values())
      .sort((a, b) => b.n - a.n)
      .map((e) => [Math.round(e.r / e.n), Math.round(e.g / e.n), Math.round(e.b / e.n)]);

    const chosen = [];
    for (const rgb of sorted) {
      if (chosen.length >= count) break;
      const tooClose = chosen.some((c) => redmeanDist(c[0], c[1], c[2], rgb[0], rgb[1], rgb[2]) < 75);
      if (!tooClose) chosen.push(rgb);
    }
    for (const rgb of sorted) {
      if (chosen.length >= count) break;
      const exists = chosen.some((c) => redmeanDist(c[0], c[1], c[2], rgb[0], rgb[1], rgb[2]) < 24);
      if (!exists) chosen.push(rgb);
    }

    return chosen.map(([r, g, b]) =>
      `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
    );
  }

  function buildHeatmapDataUrl(playerImageData, targetImageData, bgRgb = [236, 231, 220]) {
    const w = targetImageData.width;
    const h = targetImageData.height;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const out = ctx.createImageData(w, h);
    const pData = playerImageData.data;
    const tData = targetImageData.data;
    const oData = out.data;

    for (let i = 0; i < tData.length; i += 4) {
      const pa = pData[i + 3];
      if (pa < 10) {
        oData[i] = 185;
        oData[i + 1] = 48;
        oData[i + 2] = 56;
        oData[i + 3] = 255;
        continue;
      }
      const a = pa / 255;
      const pr = pData[i] * a + bgRgb[0] * (1 - a);
      const pg = pData[i + 1] * a + bgRgb[1] * (1 - a);
      const pb = pData[i + 2] * a + bgRgb[2] * (1 - a);
      const d = redmeanDist(pr, pg, pb, tData[i], tData[i + 1], tData[i + 2]);
      const sim = Math.max(0, 1 - d / 420);

      if (sim >= 0.72) {
        const k = (sim - 0.72) / 0.28;
        oData[i] = Math.round(90 - 50 * k);
        oData[i + 1] = Math.round(180 + 45 * k);
        oData[i + 2] = Math.round(95 - 20 * k);
      } else if (sim >= 0.4) {
        const k = (sim - 0.4) / 0.32;
        oData[i] = Math.round(235 - 30 * k);
        oData[i + 1] = Math.round(125 + 75 * k);
        oData[i + 2] = Math.round(35);
      } else {
        oData[i] = Math.round(205 + 25 * sim);
        oData[i + 1] = Math.round(45 + 65 * sim);
        oData[i + 2] = 48;
      }
      oData[i + 3] = 255;
    }

    ctx.putImageData(out, 0, 0);
    return canvas.toDataURL('image/png');
  }

  const api = {
    gradeArtwork,
    extractDominantColors,
    buildHeatmapDataUrl,
    redmeanDist,
  };

  if (typeof window !== 'undefined') window.SHARA_GRADER = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
