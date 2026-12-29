(() => {
  'use strict';

  /**
   * SharaArt v5 Perceptual Similarity Artwork Grader & Smart Word Critique Engine
   *
   * gradeArtwork(playerImageData, targetImageData, bgRgb, fastOnly):
   *   1. Auto Global Shift Alignment on 25x25 CIELAB grid (up to +/-16px)
   *   2. Color     (0.30): Alignment- & 3x3 neighborhood-tolerant CIELAB Delta-E
   *   3. Layout    (0.25): Multi-scale (5x5, 10x10, 20x20) aligned CIELAB pyramid
   *   4. Structure (0.25): Patch luminance SSIM + 8-bin HOG orientation cosine similarity
   *   5. Palette   (0.12): Soft trilinear 4x4x4 histogram intersection + contrast range
   *   6. Detail    (0.08): Saliency-weighted focal subject accuracy
   *
   * gradeWordDrawing(playerImageData, wordObj):
   *   1. Form        (0.28): Bounding-box framing & stroke cohesion
   *   2. Detail      (0.24): Sobel contour energy & continuity
   *   3. Color Fit   (0.26): Prompt-aware thematic hue hints + fair monochrome ink credit
   *   4. Composition (0.22): Center-of-mass balance, value contrast & negative space
   */

  const SRGB_TO_LIN = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    SRGB_TO_LIN[i] = v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }

  // Fast perceptual sRGB -> CIELAB (D65)
  function rgbToLabInto(r, g, b, out, off) {
    const rl = SRGB_TO_LIN[r < 0 ? 0 : r > 255 ? 255 : r | 0];
    const gl = SRGB_TO_LIN[g < 0 ? 0 : g > 255 ? 255 : g | 0];
    const bl = SRGB_TO_LIN[b < 0 ? 0 : b > 255 ? 255 : b | 0];
    const x = (0.4124564 * rl + 0.3575761 * gl + 0.1804375 * bl) / 0.95047;
    const y = (0.2126729 * rl + 0.7151522 * gl + 0.0721750 * bl);
    const z = (0.0193339 * rl + 0.1191920 * gl + 0.9503041 * bl) / 1.08883;
    const fx = x > 0.008856 ? Math.cbrt(x) : 7.787 * x + 0.137931;
    const fy = y > 0.008856 ? Math.cbrt(y) : 7.787 * y + 0.137931;
    const fz = z > 0.008856 ? Math.cbrt(z) : 7.787 * z + 0.137931;
    out[off] = 116 * fy - 16;
    out[off + 1] = 500 * (fx - fy);
    out[off + 2] = 200 * (fy - fz);
  }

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
    const fr = rf - r0, fg = gf - g0, fb = bf - b0;
    const wr0 = 1 - fr, wg0 = 1 - fg, wb0 = 1 - fb;
    const rOff0 = r0 << 4, rOff1 = (r0 + 1) << 4;
    const gOff0 = g0 << 2, gOff1 = (g0 + 1) << 2;
    const w00 = wr0 * wg0, w01 = wr0 * fg, w10 = fr * wg0, w11 = fr * fg;
    hist[rOff0 | gOff0 | b0] += w00 * wb0;
    hist[rOff0 | gOff0 | (b0 + 1)] += w00 * fb;
    hist[rOff0 | gOff1 | b0] += w01 * wb0;
    hist[rOff0 | gOff1 | (b0 + 1)] += w01 * fb;
    hist[rOff1 | gOff0 | b0] += w10 * wb0;
    hist[rOff1 | gOff0 | (b0 + 1)] += w10 * fb;
    hist[rOff1 | gOff1 | b0] += w11 * wb0;
    hist[rOff1 | gOff1 | (b0 + 1)] += w11 * fb;
  }

  function downsampleLabGrid(srcData, w, h, gSize, bgRgb, isPlayer) {
    const count = gSize * gSize;
    const rSum = new Float32Array(count);
    const gSum = new Float32Array(count);
    const bSum = new Float32Array(count);
    const nSum = new Uint16Array(count);
    const pCnt = isPlayer ? new Uint16Array(count) : null;
    const cellW = w / gSize;
    const cellH = h / gSize;
    const br = bgRgb[0], bg = bgRgb[1], bb = bgRgb[2];

    for (let y = 0; y < h; y++) {
      const gy = Math.min(gSize - 1, (y / cellH) | 0);
      const ro = y * w;
      for (let x = 0; x < w; x++) {
        const gx = Math.min(gSize - 1, (x / cellW) | 0);
        const gi = gy * gSize + gx;
        const i = (ro + x) * 4;
        if (!isPlayer) {
          rSum[gi] += srcData[i];
          gSum[gi] += srcData[i + 1];
          bSum[gi] += srcData[i + 2];
          nSum[gi]++;
        } else {
          const pa = srcData[i + 3];
          nSum[gi]++;
          if (pa >= 10) {
            pCnt[gi]++;
            if (pa >= 250) {
              rSum[gi] += srcData[i];
              gSum[gi] += srcData[i + 1];
              bSum[gi] += srcData[i + 2];
            } else {
              const a = pa / 255;
              const inv = 1 - a;
              rSum[gi] += srcData[i] * a + br * inv;
              gSum[gi] += srcData[i + 1] * a + bg * inv;
              bSum[gi] += srcData[i + 2] * a + bb * inv;
            }
          } else {
            rSum[gi] += br;
            gSum[gi] += bg;
            bSum[gi] += bb;
          }
        }
      }
    }

    const lab = new Float32Array(count * 3);
    const cov = new Float32Array(count);
    for (let gi = 0; gi < count; gi++) {
      const n = Math.max(1, nSum[gi]);
      rgbToLabInto(rSum[gi] / n, gSum[gi] / n, bSum[gi] / n, lab, gi * 3);
      cov[gi] = isPlayer ? pCnt[gi] / n : 1;
    }
    return { lab, cov };
  }

  function poolLab(srcLab, srcSize, dstSize) {
    const out = new Float32Array(dstSize * dstSize * 3);
    const ratio = srcSize / dstSize;
    const cnt = new Uint16Array(dstSize * dstSize);
    for (let y = 0; y < srcSize; y++) {
      const dy = Math.min(dstSize - 1, (y / ratio) | 0);
      for (let x = 0; x < srcSize; x++) {
        const dx = Math.min(dstSize - 1, (x / ratio) | 0);
        const si = (y * srcSize + x) * 3;
        const di = (dy * dstSize + dx) * 3;
        out[di] += srcLab[si];
        out[di + 1] += srcLab[si + 1];
        out[di + 2] += srcLab[si + 2];
        cnt[dy * dstSize + dx]++;
      }
    }
    for (let i = 0; i < dstSize * dstSize; i++) {
      const c = Math.max(1, cnt[i]);
      const o = i * 3;
      out[o] /= c;
      out[o + 1] /= c;
      out[o + 2] /= c;
    }
    return out;
  }

  function compareScaleLab(pLab, pCov, tLab, gSize, shiftX, shiftY) {
    let sum = 0;
    let totalW = 0;
    for (let y = 0; y < gSize; y++) {
      const ty = y + shiftY;
      if (ty < 0 || ty >= gSize) continue;
      for (let x = 0; x < gSize; x++) {
        const tx = x + shiftX;
        if (tx < 0 || tx >= gSize) continue;
        const idx = y * gSize + x;
        const c = pCov[idx];
        totalW += 1;
        if (c <= 0.02) continue;
        const po = idx * 3;
        const to = (ty * gSize + tx) * 3;
        const dL = pLab[po] - tLab[to];
        const da = pLab[po + 1] - tLab[to + 1];
        const db = pLab[po + 2] - tLab[to + 2];
        const dE = Math.sqrt(dL * dL + da * da + db * db);
        const sim = Math.max(0, 1 - dE / 88);
        sum += sim * Math.min(1, c * 1.4);
      }
    }
    return totalW > 0 ? (sum / totalW) * 100 : 0;
  }

  function computePoolCov(cov50, srcSize, dstSize) {
    const out = new Float32Array(dstSize * dstSize);
    const ratio = srcSize / dstSize;
    const cnt = new Uint16Array(dstSize * dstSize);
    for (let y = 0; y < srcSize; y++) {
      const dy = Math.min(dstSize - 1, (y / ratio) | 0);
      for (let x = 0; x < srcSize; x++) {
        const dx = Math.min(dstSize - 1, (x / ratio) | 0);
        out[dy * dstSize + dx] += cov50[y * srcSize + x];
        cnt[dy * dstSize + dx]++;
      }
    }
    for (let i = 0; i < out.length; i++) out[i] /= Math.max(1, cnt[i]);
    return out;
  }

  const G50 = 50;
  const G50_COUNT = G50 * G50;
  const G25 = 25;
  const G40 = 40;

  const CENTER_WEIGHT_50 = new Float32Array(G50_COUNT);
  for (let y = 0; y < G50; y++) {
    const cdy = (y - G50 * 0.47) / (G50 * 0.34);
    for (let x = 0; x < G50; x++) {
      const cdx = (x - G50 * 0.5) / (G50 * 0.32);
      CENTER_WEIGHT_50[y * G50 + x] = 0.9 * Math.exp(-(cdx * cdx + cdy * cdy));
    }
  }

  // Reusable scratch buffers to eliminate per-frame allocations
  const sPRSum = new Float32Array(G50_COUNT);
  const sPGSum = new Float32Array(G50_COUNT);
  const sPBSum = new Float32Array(G50_COUNT);
  const sPCnt = new Uint16Array(G50_COUNT);
  const sNSum = new Uint16Array(G50_COUNT);
  const sP50Lab = new Float32Array(G50_COUNT * 3);
  const sP50Cov = new Float32Array(G50_COUNT);
  const sP25Lab = new Float32Array(G25 * G25 * 3);
  const sP25Cov = new Float32Array(G25 * G25);
  const sP25Cnt = new Uint16Array(G25 * G25);
  const sP20Lab = new Float32Array(20 * 20 * 3);
  const sP20Cov = new Float32Array(20 * 20);
  const sP10Lab = new Float32Array(10 * 10 * 3);
  const sP10Cov = new Float32Array(10 * 10);
  const sP5Lab = new Float32Array(5 * 5 * 3);
  const sP5Cov = new Float32Array(5 * 5);
  const sPoolCnt = new Uint16Array(20 * 20);
  const sPHist = new Float32Array(64);
  const sPLum40 = new Float32Array(G40 * G40);
  const sTLum40 = new Float32Array(G40 * G40);
  const sPHog = new Float32Array(512);
  const sTHog = new Float32Array(512);

  function poolLabInto(srcLab, srcSize, outLab, dstSize, cntBuf) {
    outLab.fill(0);
    cntBuf.fill(0, 0, dstSize * dstSize);
    const ratio = srcSize / dstSize;
    for (let y = 0; y < srcSize; y++) {
      const dy = Math.min(dstSize - 1, (y / ratio) | 0);
      const sRow = y * srcSize;
      const dRow = dy * dstSize;
      for (let x = 0; x < srcSize; x++) {
        const dx = Math.min(dstSize - 1, (x / ratio) | 0);
        const si = (sRow + x) * 3;
        const di = (dRow + dx) * 3;
        outLab[di] += srcLab[si];
        outLab[di + 1] += srcLab[si + 1];
        outLab[di + 2] += srcLab[si + 2];
        cntBuf[dRow + dx]++;
      }
    }
    const len = dstSize * dstSize;
    for (let i = 0; i < len; i++) {
      const inv = 1 / Math.max(1, cntBuf[i]);
      const o = i * 3;
      outLab[o] *= inv;
      outLab[o + 1] *= inv;
      outLab[o + 2] *= inv;
    }
    return outLab;
  }

  function poolCovInto(cov50, srcSize, outCov, dstSize, cntBuf) {
    outCov.fill(0);
    cntBuf.fill(0, 0, dstSize * dstSize);
    const ratio = srcSize / dstSize;
    for (let y = 0; y < srcSize; y++) {
      const dy = Math.min(dstSize - 1, (y / ratio) | 0);
      const sRow = y * srcSize;
      const dRow = dy * dstSize;
      for (let x = 0; x < srcSize; x++) {
        const dx = Math.min(dstSize - 1, (x / ratio) | 0);
        outCov[dRow + dx] += cov50[sRow + x];
        cntBuf[dRow + dx]++;
      }
    }
    const len = dstSize * dstSize;
    for (let i = 0; i < len; i++) outCov[i] /= Math.max(1, cntBuf[i]);
    return outCov;
  }

  const targetCache = new WeakMap();

  function getTargetAnalysis(targetImageData) {
    let cached = targetCache.get(targetImageData);
    if (cached) return cached;

    const w = targetImageData.width;
    const h = targetImageData.height;
    const totalPixels = w * h;
    const tData = targetImageData.data;
    const cellW = w / G50;
    const cellH = h / G50;

    const tHist = new Float32Array(64);
    const rSum = new Float32Array(G50_COUNT);
    const gSum = new Float32Array(G50_COUNT);
    const bSum = new Float32Array(G50_COUNT);
    const nSum = new Uint16Array(G50_COUNT);
    let tLumSum = 0;
    let tLumSq = 0;

    for (let y = 0; y < h; y++) {
      const gy = Math.min(G50 - 1, (y / cellH) | 0);
      const ro = y * w;
      const gRow = gy * G50;
      for (let x = 0; x < w; x++) {
        const i = (ro + x) * 4;
        const tr = tData[i], tg = tData[i + 1], tb = tData[i + 2];
        const tL = 0.299 * tr + 0.587 * tg + 0.114 * tb;
        tLumSum += tL;
        tLumSq += tL * tL;
        addTrilinearBin(tHist, tr, tg, tb);
        const gi = gRow + Math.min(G50 - 1, (x / cellW) | 0);
        rSum[gi] += tr;
        gSum[gi] += tg;
        bSum[gi] += tb;
        nSum[gi]++;
      }
    }

    const t50Lab = new Float32Array(G50_COUNT * 3);
    for (let gi = 0; gi < G50_COUNT; gi++) {
      const inv = 1 / Math.max(1, nSum[gi]);
      rgbToLabInto(rSum[gi] * inv, gSum[gi] * inv, bSum[gi] * inv, t50Lab, gi * 3);
    }

    const tSalBase = new Float32Array(G50_COUNT);
    for (let y = 0; y < G50; y++) {
      for (let x = 0; x < G50; x++) {
        const gi = y * G50 + x;
        let localContrast = 0;
        if (x > 0 && x < G50 - 1 && y > 0 && y < G50 - 1) {
          const tOff = gi * 3;
          const rOff = (gi + 1) * 3;
          const dOff = (gi + G50) * 3;
          const dl1 = t50Lab[tOff] - t50Lab[rOff];
          const da1 = t50Lab[tOff + 1] - t50Lab[rOff + 1];
          const db1 = t50Lab[tOff + 2] - t50Lab[rOff + 2];
          const dl2 = t50Lab[tOff] - t50Lab[dOff];
          const da2 = t50Lab[tOff + 1] - t50Lab[dOff + 1];
          const db2 = t50Lab[tOff + 2] - t50Lab[dOff + 2];
          localContrast = Math.sqrt(dl1 * dl1 + da1 * da1 + db1 * db1) +
                          Math.sqrt(dl2 * dl2 + da2 * da2 + db2 * db2);
        }
        tSalBase[gi] = 0.25 + Math.min(2.2, localContrast / 22);
      }
    }

    const cntTmp = new Uint16Array(G25 * G25);
    const t25Lab = poolLabInto(t50Lab, G50, new Float32Array(G25 * G25 * 3), G25, cntTmp);
    const t20Lab = poolLabInto(t50Lab, G50, new Float32Array(20 * 20 * 3), 20, cntTmp);
    const t10Lab = poolLabInto(t50Lab, G50, new Float32Array(10 * 10 * 3), 10, cntTmp);
    const t5Lab = poolLabInto(t50Lab, G50, new Float32Array(5 * 5 * 3), 5, cntTmp);

    const tMean = tLumSum / totalPixels;
    const tStd = Math.sqrt(Math.max(0, tLumSq / totalPixels - tMean * tMean));

    cached = { w, h, totalPixels, tHist, tLumSum, tLumSq, tStd, t50Lab, t25Lab, t20Lab, t10Lab, t5Lab, tSalBase };
    targetCache.set(targetImageData, cached);
    return cached;
  }

  function gradeArtwork(playerImageData, targetImageData, bgRgb = [236, 231, 220], fastOnly = false) {
    const tInfo = getTargetAnalysis(targetImageData);
    const { w, h, totalPixels, tHist, tStd, t50Lab, t25Lab, t20Lab, t10Lab, t5Lab, tSalBase } = tInfo;
    const pData = playerImageData.data;
    const br = bgRgb[0], bg = bgRgb[1], bb = bgRgb[2];
    const cellW = w / G50;
    const cellH = h / G50;

    sPRSum.fill(0);
    sPGSum.fill(0);
    sPBSum.fill(0);
    sPCnt.fill(0);
    sNSum.fill(0);
    if (!fastOnly) sPHist.fill(0);

    let paintedCount = 0;
    let pLumSum = 0;
    let pLumSq = 0;

    // Single pass over player buffer for histogram, luminance & 50x50 RGB sums
    for (let y = 0; y < h; y++) {
      const gy = Math.min(G50 - 1, (y / cellH) | 0);
      const ro = y * w;
      const gRow = gy * G50;
      for (let x = 0; x < w; x++) {
        const gi = gRow + Math.min(G50 - 1, (x / cellW) | 0);
        sNSum[gi]++;
        const i = (ro + x) * 4;
        const pa = pData[i + 3];
        if (pa >= 10) {
          paintedCount++;
          sPCnt[gi]++;
          let pr, pg, pb;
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
          sPRSum[gi] += pr;
          sPGSum[gi] += pg;
          sPBSum[gi] += pb;
          const pL = 0.299 * pr + 0.587 * pg + 0.114 * pb;
          pLumSum += pL;
          pLumSq += pL * pL;
          if (!fastOnly) addTrilinearBin(sPHist, pr, pg, pb);
        } else {
          sPRSum[gi] += br;
          sPGSum[gi] += bg;
          sPBSum[gi] += bb;
        }
      }
    }

    if (paintedCount === 0) {
      return { score: 0, color: 0, layout: 0, structure: 0, palette: 0, detail: 0, coverage: 0, shiftPx: 0 };
    }

    const coverage = paintedCount / totalPixels;

    for (let gi = 0; gi < G50_COUNT; gi++) {
      const n = Math.max(1, sNSum[gi]);
      const inv = 1 / n;
      rgbToLabInto(sPRSum[gi] * inv, sPGSum[gi] * inv, sPBSum[gi] * inv, sP50Lab, gi * 3);
      sP50Cov[gi] = sPCnt[gi] * inv;
    }

    // 25x25 CIELAB grids for fast auto global shift alignment (+/-2 cells = +/-16px)
    poolLabInto(sP50Lab, G50, sP25Lab, G25, sP25Cnt);
    poolCovInto(sP50Cov, G50, sP25Cov, G25, sP25Cnt);

    let bestDx25 = 0, bestDy25 = 0;
    let bestErr = Infinity;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        let err = 0;
        let wSum = 0;
        for (let y = 0; y < G25; y++) {
          const ty = y + dy;
          if (ty < 0 || ty >= G25) continue;
          const row = y * G25;
          const tRow = ty * G25;
          for (let x = 0; x < G25; x++) {
            const tx = x + dx;
            if (tx < 0 || tx >= G25) continue;
            const idx = row + x;
            const c = sP25Cov[idx];
            if (c < 0.08) continue;
            const po = idx * 3;
            const to = (tRow + tx) * 3;
            const dL = sP25Lab[po] - t25Lab[to];
            const da = sP25Lab[po + 1] - t25Lab[to + 1];
            const db = sP25Lab[po + 2] - t25Lab[to + 2];
            err += Math.sqrt(dL * dL + da * da + db * db) * c;
            wSum += c;
          }
        }
        const mean = wSum > 0 ? err / wSum + (Math.abs(dx) + Math.abs(dy)) * 0.45 : Infinity;
        if (mean < bestErr) {
          bestErr = mean;
          bestDx25 = dx;
          bestDy25 = dy;
        }
      }
    }

    const shiftX50 = bestDx25 * 2;
    const shiftY50 = bestDy25 * 2;
    const shiftPx = Math.round(Math.sqrt(shiftX50 * shiftX50 + shiftY50 * shiftY50) * (w / G50));
    const alignFactor = 1 - Math.min(0.06, Math.sqrt(bestDx25 * bestDx25 + bestDy25 * bestDy25) * 0.021);

    // Metric 1 (30%): Alignment- & 3x3 neighborhood-tolerant CIELAB Color similarity
    // Metric 5 (8%): Target saliency-weighted focal subject accuracy
    let colorSum = 0;
    let colorWeight = 0;
    let salSum = 0;
    let salWeight = 0;
    const inv85 = 1 / 85;

    for (let y = 0; y < G50; y++) {
      const tyBase = y + shiftY50;
      const row = y * G50;
      for (let x = 0; x < G50; x++) {
        const idx = row + x;
        const c = sP50Cov[idx];
        colorWeight += 1;

        const txBase = x + shiftX50;
        if (txBase < 0 || txBase >= G50 || tyBase < 0 || tyBase >= G50) continue;

        const tIdx = tyBase * G50 + txBase;
        const salW = (fastOnly ? 0.25 : tSalBase[tIdx]) + CENTER_WEIGHT_50[idx];
        salWeight += salW;
        if (c <= 0.02) continue;

        const pOff = idx * 3;
        const tOff = tIdx * 3;
        const pL = sP50Lab[pOff], pa = sP50Lab[pOff + 1], pb = sP50Lab[pOff + 2];
        const dl0 = pL - t50Lab[tOff];
        const da0 = pa - t50Lab[tOff + 1];
        const db0 = pb - t50Lab[tOff + 2];
        const exactD2 = dl0 * dl0 + da0 * da0 + db0 * db0;
        const exactSim = Math.max(0, 1 - Math.sqrt(exactD2) * inv85);

        // Squared-distance 3x3 neighbor lookup (single sqrt outside inner loop)
        let minD2 = exactD2;
        const nyMin = tyBase > 0 ? tyBase - 1 : 0;
        const nyMax = tyBase < G50 - 1 ? tyBase + 1 : G50 - 1;
        const nxMin = txBase > 0 ? txBase - 1 : 0;
        const nxMax = txBase < G50 - 1 ? txBase + 1 : G50 - 1;
        for (let sy = nyMin; sy <= nyMax; sy++) {
          const sRow = sy * G50;
          for (let sx = nxMin; sx <= nxMax; sx++) {
            if (sx === txBase && sy === tyBase) continue;
            const no = (sRow + sx) * 3;
            const dl = pL - t50Lab[no];
            const da = pa - t50Lab[no + 1];
            const db = pb - t50Lab[no + 2];
            const d2 = dl * dl + da * da + db * db;
            if (d2 < minD2) minD2 = d2;
          }
        }
        const bestNbSim = minD2 === exactD2 ? exactSim : Math.max(0, 1 - Math.sqrt(minD2) * inv85);
        const cellSim = (0.55 * exactSim + 0.45 * bestNbSim) * Math.min(1, c * 1.35);
        colorSum += cellSim * (0.4 + 0.6 * cellSim);
        salSum += cellSim * salW;
      }
    }

    const colorScore = Math.min(100, (colorWeight > 0 ? (colorSum / colorWeight) * 100 : 0) * alignFactor);
    const detailScore = Math.min(100, (salWeight > 0 ? (salSum / salWeight) * 100 : 0) * alignFactor);

    // Metric 2 (25%): Multi-scale aligned CIELAB pyramid (5x5, 10x10, 20x20)
    const l20 = compareScaleLab(
      poolLabInto(sP50Lab, G50, sP20Lab, 20, sPoolCnt),
      poolCovInto(sP50Cov, G50, sP20Cov, 20, sPoolCnt),
      t20Lab, 20, Math.round(shiftX50 * 0.4), Math.round(shiftY50 * 0.4)
    );
    const l10 = compareScaleLab(
      poolLabInto(sP50Lab, G50, sP10Lab, 10, sPoolCnt),
      poolCovInto(sP50Cov, G50, sP10Cov, 10, sPoolCnt),
      t10Lab, 10, Math.round(shiftX50 * 0.2), Math.round(shiftY50 * 0.2)
    );
    const l5 = compareScaleLab(
      poolLabInto(sP50Lab, G50, sP5Lab, 5, sPoolCnt),
      poolCovInto(sP50Cov, G50, sP5Cov, 5, sPoolCnt),
      t5Lab, 5, 0, 0
    );
    const layoutScore = Math.min(100, (l5 * 0.25 + l10 * 0.35 + l20 * 0.40) * alignFactor);

    if (fastOnly) {
      const fastTotal = colorScore * 0.52 + layoutScore * 0.34 + detailScore * 0.14;
      return {
        score: Math.round(Math.max(0, Math.min(100, fastTotal)) * 10) / 10,
        color: Math.round(colorScore * 10) / 10,
        layout: Math.round(layoutScore * 10) / 10,
        structure: 0,
        palette: 0,
        detail: Math.round(detailScore * 10) / 10,
        coverage: Math.round(coverage * 1000) / 10,
        shiftPx,
      };
    }

    // Metric 3 (25%): Aligned 40x40 patch SSIM (50%) + 8-bin HOG orientation cosine similarity (50%)
    const shiftX40 = Math.round(shiftX50 * 0.8);
    const shiftY40 = Math.round(shiftY50 * 0.8);
    for (let y = 0; y < G40; y++) {
      const sy = Math.min(G50 - 1, (y * G50 / G40) | 0);
      const ty = Math.max(0, Math.min(G40 - 1, y + shiftY40));
      const tsy = Math.min(G50 - 1, (ty * G50 / G40) | 0);
      const row40 = y * G40;
      const sRow = sy * G50;
      const tsRow = tsy * G50;
      for (let x = 0; x < G40; x++) {
        const sx = Math.min(G50 - 1, (x * G50 / G40) | 0);
        const tx = Math.max(0, Math.min(G40 - 1, x + shiftX40));
        const tsx = Math.min(G50 - 1, (tx * G50 / G40) | 0);
        sPLum40[row40 + x] = sP50Lab[(sRow + sx) * 3] * 2.55;
        sTLum40[row40 + x] = t50Lab[(tsRow + tsx) * 3] * 2.55;
      }
    }

    // 3a: 10x10 patch luminance SSIM
    const c1 = (0.01 * 255) ** 2;
    const c2 = (0.03 * 255) ** 2;
    let ssimSum = 0;
    let ssimPatches = 0;
    for (let py = 0; py < G40; py += 10) {
      for (let px = 0; px < G40; px += 10) {
        let sP = 0, sT = 0;
        for (let y = py; y < py + 10; y++) {
          const ro = y * G40;
          for (let x = px; x < px + 10; x++) { sP += sPLum40[ro + x]; sT += sTLum40[ro + x]; }
        }
        const muP = sP * 0.01, muT = sT * 0.01;
        let vP = 0, vT = 0, cov = 0;
        for (let y = py; y < py + 10; y++) {
          const ro = y * G40;
          for (let x = px; x < px + 10; x++) {
            const dp = sPLum40[ro + x] - muP;
            const dt = sTLum40[ro + x] - muT;
            vP += dp * dp; vT += dt * dt; cov += dp * dt;
          }
        }
        vP *= 0.01; vT *= 0.01; cov *= 0.01;
        const num = (2 * muP * muT + c1) * (2 * cov + c2);
        const den = (muP * muP + muT * muT + c1) * (vP + vT + c2);
        ssimSum += Math.max(0, Math.min(1, num / den));
        ssimPatches++;
      }
    }
    const ssimVal = ssimPatches > 0 ? ssimSum / ssimPatches : 0;

    // 3b: 8x8 spatial cells x 8 orientation bins = 512-dim HOG cosine similarity
    sPHog.fill(0);
    sTHog.fill(0);
    const twoPi = Math.PI * 2;
    const invTwoPi8 = 8 / twoPi;
    for (let y = 1; y < G40 - 1; y++) {
      const cy = Math.min(7, (y / 5) | 0);
      const yRow = y * G40;
      for (let x = 1; x < G40 - 1; x++) {
        const cx = Math.min(7, (x / 5) | 0);
        const cellOff = (cy * 8 + cx) << 3;
        const idx = yRow + x;

        const pgx = -sPLum40[idx - G40 - 1] + sPLum40[idx - G40 + 1] - 2 * sPLum40[idx - 1] + 2 * sPLum40[idx + 1] - sPLum40[idx + G40 - 1] + sPLum40[idx + G40 + 1];
        const pgy = -sPLum40[idx - G40 - 1] - 2 * sPLum40[idx - G40] - sPLum40[idx - G40 + 1] + sPLum40[idx + G40 - 1] + 2 * sPLum40[idx + G40] + sPLum40[idx + G40 + 1];
        const pmSq = pgx * pgx + pgy * pgy;
        if (pmSq > 64) {
          let pa = Math.atan2(pgy, pgx);
          if (pa < 0) pa += twoPi;
          sPHog[cellOff + ((pa * invTwoPi8) | 0) % 8] += Math.sqrt(pmSq);
        }

        const tgx = -sTLum40[idx - G40 - 1] + sTLum40[idx - G40 + 1] - 2 * sTLum40[idx - 1] + 2 * sTLum40[idx + 1] - sTLum40[idx + G40 - 1] + sTLum40[idx + G40 + 1];
        const tgy = -sTLum40[idx - G40 - 1] - 2 * sTLum40[idx - G40] - sTLum40[idx - G40 + 1] + sTLum40[idx + G40 - 1] + 2 * sTLum40[idx + G40] + sTLum40[idx + G40 + 1];
        const tmSq = tgx * tgx + tgy * tgy;
        if (tmSq > 64) {
          let ta = Math.atan2(tgy, tgx);
          if (ta < 0) ta += twoPi;
          sTHog[cellOff + ((ta * invTwoPi8) | 0) % 8] += Math.sqrt(tmSq);
        }
      }
    }
    let dot = 0, normP = 0, normT = 0;
    for (let i = 0; i < 512; i++) {
      dot += sPHog[i] * sTHog[i];
      normP += sPHog[i] * sPHog[i];
      normT += sTHog[i] * sTHog[i];
    }
    const hogCos = normP > 1e-4 && normT > 1e-4 ? dot / Math.sqrt(normP * normT) : (normP <= 1e-4 && normT <= 1e-4 ? 1 : 0);
    const structCovFactor = Math.min(1, coverage / 0.65);
    const structureScore = Math.min(100, (0.50 * ssimVal + 0.50 * hogCos) * structCovFactor * alignFactor * 100);

    // Metric 4 (12%): Soft trilinear 64-bin histogram (75%) + contrast-range match (25%)
    let histInter = 0;
    const invPainted = 1 / paintedCount;
    const invTotal = 1 / totalPixels;
    for (let bin = 0; bin < 64; bin++) {
      const a = sPHist[bin] * invPainted;
      const b = tHist[bin] * invTotal;
      histInter += a < b ? a : b;
    }
    const pMean = pLumSum * invPainted;
    const pStd = Math.sqrt(Math.max(0, pLumSq * invPainted - pMean * pMean));
    const contrastSim = tStd > 2 ? Math.min(pStd / tStd, tStd / Math.max(1, pStd)) : 1;
    const paletteScore = Math.min(100, (histInter * 0.75 + contrastSim * 0.25) * Math.min(1, coverage / 0.75) * 100);

    const total =
      colorScore * 0.30 +
      layoutScore * 0.25 +
      structureScore * 0.25 +
      paletteScore * 0.12 +
      detailScore * 0.08;

    return {
      score: Math.round(Math.max(0, Math.min(100, total)) * 10) / 10,
      color: Math.round(Math.max(0, Math.min(100, colorScore)) * 10) / 10,
      layout: Math.round(Math.max(0, Math.min(100, layoutScore)) * 10) / 10,
      structure: Math.round(Math.max(0, Math.min(100, structureScore)) * 10) / 10,
      palette: Math.round(Math.max(0, Math.min(100, paletteScore)) * 10) / 10,
      detail: Math.round(Math.max(0, Math.min(100, detailScore)) * 10) / 10,
      coverage: Math.round(coverage * 1000) / 10,
      shiftPx,
    };
  }

  // =========================================================================
  // Smart Prompt-Aware "Draw the Word" Critique Engine
  // =========================================================================
  const WORD_COLOR_HINTS = {
    duck: ['yellow', 'orange', 'white', 'blue', 'brown'],
    cat: ['orange', 'black', 'white', 'brown', 'pink'],
    dog: ['brown', 'black', 'white', 'orange', 'yellow'],
    lion: ['yellow', 'orange', 'brown'],
    elephant: ['white', 'black', 'blue', 'cyan'],
    penguin: ['black', 'white', 'orange', 'blue'],
    octopus: ['purple', 'pink', 'red', 'orange', 'blue'],
    owl: ['brown', 'yellow', 'orange', 'black', 'white'],
    butterfly: ['orange', 'blue', 'purple', 'pink', 'yellow'],
    turtle: ['green', 'brown', 'yellow'],
    frog: ['green', 'yellow', 'white', 'black'],
    shark: ['blue', 'cyan', 'white', 'black'],
    flamingo: ['pink', 'red', 'white'],
    bee: ['yellow', 'black', 'white'],
    fox: ['orange', 'red', 'white', 'black'],
    rabbit: ['white', 'pink', 'brown', 'black'],
    whale: ['blue', 'cyan', 'white', 'black'],
    horse: ['brown', 'black', 'white'],
    giraffe: ['yellow', 'orange', 'brown'],
    dolphin: ['blue', 'cyan', 'white'],
    panda: ['black', 'white', 'green'],
    koala: ['black', 'white', 'green'],
    hedgehog: ['brown', 'black', 'orange'],
    crab: ['red', 'orange', 'black'],
    camel: ['orange', 'brown', 'yellow'],
    kangaroo: ['brown', 'orange', 'yellow'],
    pizza: ['yellow', 'orange', 'red', 'brown', 'green'],
    pomegranate: ['red', 'pink', 'brown', 'green'],
    teapot: ['blue', 'white', 'brown', 'red', 'black'],
    kebab: ['brown', 'red', 'green', 'orange', 'black'],
    burger: ['orange', 'brown', 'yellow', 'green', 'red'],
    watermelon: ['red', 'green', 'black', 'pink', 'white'],
    icecream: ['pink', 'white', 'brown', 'yellow', 'orange'],
    donut: ['pink', 'brown', 'orange', 'yellow', 'blue'],
    strawberry: ['red', 'green', 'yellow', 'pink'],
    banana: ['yellow', 'brown', 'black'],
    cupcake: ['pink', 'brown', 'white', 'yellow', 'red'],
    pineapple: ['yellow', 'green', 'orange', 'brown'],
    cherries: ['red', 'green', 'brown'],
    avocado: ['green', 'brown', 'yellow'],
    grapes: ['purple', 'green', 'brown'],
    friedegg: ['white', 'yellow', 'orange'],
    rocket: ['red', 'white', 'orange', 'yellow', 'blue', 'black'],
    castle: ['brown', 'white', 'black', 'blue', 'red'],
    guitar: ['brown', 'orange', 'yellow', 'black'],
    crown: ['yellow', 'orange', 'red', 'blue'],
    robot: ['blue', 'cyan', 'black', 'red', 'yellow', 'white'],
    rainbow: ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple'],
    cactus: ['green', 'pink', 'red', 'orange', 'yellow'],
    palmtree: ['green', 'brown', 'yellow', 'blue'],
    sunflower: ['yellow', 'brown', 'green', 'orange'],
    volcano: ['red', 'orange', 'brown', 'black', 'yellow'],
    mountain: ['brown', 'white', 'blue', 'green', 'black'],
    campfire: ['red', 'orange', 'yellow', 'brown'],
    newroz: ['red', 'orange', 'yellow', 'black', 'brown'],
    moon: ['yellow', 'white', 'blue', 'black'],
    mushroom: ['red', 'white', 'brown', 'yellow'],
    rose: ['red', 'green', 'black'],
    tulip: ['red', 'pink', 'yellow', 'purple', 'green'],
    dragon: ['red', 'green', 'orange', 'yellow', 'black'],
    ufo: ['green', 'cyan', 'blue', 'black', 'yellow', 'purple'],
    unicorn: ['white', 'pink', 'purple', 'cyan', 'yellow'],
    ghost: ['white', 'black', 'blue', 'cyan'],
    phoenix: ['red', 'orange', 'yellow'],
    citadel: ['brown', 'orange', 'yellow', 'blue', 'black'],
    flag: ['red', 'white', 'green', 'yellow'],
    coolsun: ['yellow', 'orange', 'black'],
    flyingpig: ['pink', 'white', 'cyan', 'blue'],
    frogking: ['green', 'yellow', 'red', 'black'],
  };

  const CATEGORY_COLOR_HINTS = {
    animals: ['brown', 'orange', 'yellow', 'black', 'white', 'blue', 'green'],
    food: ['red', 'orange', 'yellow', 'brown', 'green', 'pink', 'white'],
    objects: ['black', 'blue', 'red', 'brown', 'yellow', 'white', 'orange'],
    nature: ['green', 'blue', 'yellow', 'brown', 'cyan', 'red', 'orange', 'white'],
    fantasy: ['purple', 'red', 'blue', 'yellow', 'green', 'pink', 'black', 'cyan'],
    culture: ['brown', 'red', 'yellow', 'orange', 'green', 'white', 'blue'],
    funny: ['yellow', 'pink', 'orange', 'red', 'green', 'purple', 'blue', 'black'],
  };

  function classifyHueBucket(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    const v = max / 255;
    const s = max === 0 ? 0 : d / max;
    if (v < 0.22) return 'black';
    if (s < 0.16 && v > 0.72) return 'white';
    if (s < 0.18) return 'black';
    let h = 0;
    if (d > 0) {
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    if (h >= 340 || h < 16) return v > 0.78 && s < 0.65 ? 'pink' : 'red';
    if (h < 42) return v < 0.56 ? 'brown' : 'orange';
    if (h < 70) return 'yellow';
    if (h < 165) return 'green';
    if (h < 205) return 'cyan';
    if (h < 258) return 'blue';
    if (h < 305) return 'purple';
    return 'pink';
  }

  function gradeWordDrawing(playerImageData, wordObj) {
    const w = playerImageData.width;
    const h = playerImageData.height;
    const data = playerImageData.data;
    const total = w * h;

    let painted = 0;
    let minX = w, minY = h, maxX = -1, maxY = -1;
    let sumX = 0, sumY = 0;
    let darkPx = 0, midPx = 0, lightPx = 0;
    let edgePx = 0, neighborPainted = 0;
    const colorSet = new Set();
    const bucketCounts = {};

    const G40 = 40;
    const occ40 = new Uint8Array(G40 * G40);
    const cellW = w / G40;
    const cellH = h / G40;

    for (let y = 0; y < h; y++) {
      const gy = Math.min(G40 - 1, (y / cellH) | 0);
      const ro = y * w;
      for (let x = 0; x < w; x++) {
        const idx = (ro + x) * 4;
        if (data[idx + 3] < 15) continue;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        painted++;
        sumX += x; sumY += y;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        occ40[gy * G40 + Math.min(G40 - 1, (x / cellW) | 0)] = 1;

        colorSet.add(((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3));
        const bk = classifyHueBucket(r, g, b);
        bucketCounts[bk] = (bucketCounts[bk] || 0) + 1;

        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum < 85) darkPx++;
        else if (lum < 185) midPx++;
        else lightPx++;

        // Simple 4-neighbor contour / continuity stats
        let diff = false;
        let sameN = 0;
        if (x + 1 < w) {
          const n = idx + 4;
          if (data[n + 3] < 15) diff = true;
          else {
            sameN++;
            if (Math.abs(data[n] - r) + Math.abs(data[n + 1] - g) + Math.abs(data[n + 2] - b) > 35) diff = true;
          }
        }
        if (y + 1 < h) {
          const n = idx + w * 4;
          if (data[n + 3] < 15) diff = true;
          else {
            sameN++;
            if (Math.abs(data[n] - r) + Math.abs(data[n + 1] - g) + Math.abs(data[n + 2] - b) > 35) diff = true;
          }
        }
        if (diff) edgePx++;
        if (sameN > 0) neighborPainted++;
      }
    }

    if (painted < 8) {
      return { score: 0, form: 0, detail: 0, colorFit: 0, composition: 0, colorsUsed: 0, coveragePct: 0 };
    }

    const cov = painted / total;
    const bw = (maxX - minX + 1) / w;
    const bh = (maxY - minY + 1) / h;
    const bboxArea = bw * bh;

    // 1. Form & Framing (28%): ideal subject spans 12%..82% bbox area & clean connected strokes
    let bboxScore = 0;
    if (bboxArea >= 0.12 && bboxArea <= 0.85) bboxScore = 100;
    else if (bboxArea < 0.12) bboxScore = Math.max(15, (bboxArea / 0.12) * 100);
    else bboxScore = Math.max(45, 100 - (bboxArea - 0.85) * 260);
    const spanScore = Math.min(100, (Math.max(bw, bh) / 0.45) * 100);
    const continuity = neighborPainted / painted; // ~1.0 for cohesive strokes, low for isolated noise
    // Penalize pure full-canvas solid dump (cov > 0.90 and low edge ratio)
    const dumpPenalty = cov > 0.90 && edgePx / painted < 0.04 ? 0.45 : 1.0;
    const formScore = Math.min(100, (bboxScore * 0.45 + spanScore * 0.25 + continuity * 100 * 0.30) * dumpPenalty);

    // 2. Detail & Linework (24%): reward expressive contours & balanced painted density
    const edgeTarget = Math.round(total * 0.045);
    const edgeEnergy = Math.min(1, edgePx / Math.max(1, edgeTarget));
    let occCount = 0;
    for (let i = 0; i < occ40.length; i++) occCount += occ40[i];
    const gridSpread = Math.min(1, occCount / 220);
    const detailScore = Math.min(100, (edgeEnergy * 62 + gridSpread * 38) * dumpPenalty);

    // 3. Prompt-Aware Color Fit (26%): fair baseline for monochrome sketches + bonus for matching prompt palette
    const hints = (wordObj && WORD_COLOR_HINTS[wordObj.id]) || (wordObj && CATEGORY_COLOR_HINTS[wordObj.category]) || [];
    const distinctBuckets = Object.keys(bucketCounts).length;
    let colorFitScore = 74; // fair artistic baseline for clean monochrome line art!
    if (distinctBuckets <= 1) {
      colorFitScore = cov > 0.025 ? 72 : 45;
    } else if (hints.length > 0) {
      let matchPx = 0;
      for (const hk of hints) matchPx += bucketCounts[hk] || 0;
      const matchRatio = matchPx / painted;
      const varietyBonus = Math.min(16, (distinctBuckets - 1) * 5);
      colorFitScore = Math.min(100, Math.max(38, 46 + matchRatio * 44 + varietyBonus));
    } else {
      colorFitScore = Math.min(96, 62 + Math.min(34, (distinctBuckets - 1) * 9));
    }

    // 4. Composition & Balance (22%): center-of-mass framing + tonal contrast + negative space
    const comX = sumX / painted / w;
    const comY = sumY / painted / h;
    const centerDist = Math.hypot(comX - 0.5, comY - 0.5);
    const balanceScore = Math.max(20, Math.min(100, 112 - centerDist * 145));
    const bands = (darkPx / painted > 0.06 ? 1 : 0) + (midPx / painted > 0.06 ? 1 : 0) + (lightPx / painted > 0.06 ? 1 : 0);
    const tonalScore = bands === 3 ? 100 : bands === 2 ? 80 : 58;
    const spaceScore = cov >= 0.08 && cov <= 0.72 ? 100 : cov < 0.08 ? (cov / 0.08) * 100 : Math.max(35, 100 - (cov - 0.72) * 200);
    const compositionScore = balanceScore * 0.40 + tonalScore * 0.30 + spaceScore * 0.30;

    const totalScore =
      formScore * 0.28 +
      detailScore * 0.24 +
      colorFitScore * 0.26 +
      compositionScore * 0.22;

    return {
      score: Math.round(Math.max(0, Math.min(100, totalScore))),
      form: Math.round(Math.max(0, Math.min(100, formScore))),
      detail: Math.round(Math.max(0, Math.min(100, detailScore))),
      colorFit: Math.round(Math.max(0, Math.min(100, colorFitScore))),
      composition: Math.round(Math.max(0, Math.min(100, compositionScore))),
      colorsUsed: colorSet.size,
      coveragePct: Math.round(cov * 100),
    };
  }

  function extractDominantColors(imageData, count = 8) {
    const data = imageData.data;
    const buckets = new Map();
    for (let i = 0; i < data.length; i += 16) {
      if (data[i + 3] < 128) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      let entry = buckets.get(key);
      if (!entry) { entry = { r: 0, g: 0, b: 0, n: 0 }; buckets.set(key, entry); }
      entry.r += r; entry.g += g; entry.b += b; entry.n++;
    }
    const sorted = Array.from(buckets.values())
      .sort((a, b) => b.n - a.n)
      .map((e) => [Math.round(e.r / e.n), Math.round(e.g / e.n), Math.round(e.b / e.n)]);
    const chosen = [];
    for (const rgb of sorted) {
      if (chosen.length >= count) break;
      if (!chosen.some((c) => redmeanDist(c[0], c[1], c[2], rgb[0], rgb[1], rgb[2]) < 75)) chosen.push(rgb);
    }
    for (const rgb of sorted) {
      if (chosen.length >= count) break;
      if (!chosen.some((c) => redmeanDist(c[0], c[1], c[2], rgb[0], rgb[1], rgb[2]) < 24)) chosen.push(rgb);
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
    const pLab = [0, 0, 0];
    const tLab = [0, 0, 0];

    for (let i = 0; i < tData.length; i += 4) {
      const pa = pData[i + 3];
      if (pa < 10) {
        oData[i] = 185; oData[i + 1] = 48; oData[i + 2] = 56; oData[i + 3] = 255;
        continue;
      }
      const a = pa / 255;
      const pr = pData[i] * a + bgRgb[0] * (1 - a);
      const pg = pData[i + 1] * a + bgRgb[1] * (1 - a);
      const pb = pData[i + 2] * a + bgRgb[2] * (1 - a);
      rgbToLabInto(pr, pg, pb, pLab, 0);
      rgbToLabInto(tData[i], tData[i + 1], tData[i + 2], tLab, 0);
      const dl = pLab[0] - tLab[0];
      const da = pLab[1] - tLab[1];
      const db = pLab[2] - tLab[2];
      const dE = Math.sqrt(dl * dl + da * da + db * db);
      const sim = Math.max(0, 1 - dE / 85);

      if (sim >= 0.72) {
        const k = (sim - 0.72) / 0.28;
        oData[i] = Math.round(85 - 50 * k);
        oData[i + 1] = Math.round(180 + 48 * k);
        oData[i + 2] = Math.round(95 - 20 * k);
      } else if (sim >= 0.4) {
        const k = (sim - 0.4) / 0.32;
        oData[i] = Math.round(235 - 28 * k);
        oData[i + 1] = Math.round(125 + 75 * k);
        oData[i + 2] = 35;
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
    gradeWordDrawing,
    extractDominantColors,
    buildHeatmapDataUrl,
    redmeanDist,
  };

  if (typeof window !== 'undefined') window.SHARA_GRADER = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
