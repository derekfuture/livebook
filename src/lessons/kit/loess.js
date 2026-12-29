// 黄土高原的教学模型（八年级下册 第 30—31 页）。tools/geo/loess_check.mjs 核对。
// 一、风吹来：戈壁 → 沙漠 → 黄土，从西北（左）到东南（右）。二、流水切：一块平平的黄土塬，沟从河边一步步往里伸，切成墚、再切成峁。
// 第二段沟是算出来的（最后切断成峁的位置是安排的）：每一格的水往最陡的邻格流，汇的水越多、坡越陡，切得越快（流水侵蚀的常用算法），再加一点坡面自己垮下来变缓。高度夸大，时间只分先后。
export const XL = -0.2, XR = 0.2, ZB = -0.115, ZF = 0.115;
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// ---------- 一、风 ----------
export const GOBI = -0.105, SAND = -0.015, HILL = 0.15;          // 戈壁到这里、沙漠到这里、右边的石头山从这里起
/** 底下的石头地：起伏不平；右边是挡风的山 */
export const rock = (x, z) => 0.021 + 0.0035 * Math.sin(x * 38 + z * 22) + sm(-0.03, 0.02, x) * (0.0055 * Math.sin(x * 62 + 1.2) * Math.cos(z * 34) + 0.0045 * Math.sin(z * 48 + x * 20)) + sm(0.135, 0.185, x) * (0.052 + 0.01 * Math.sin(z * 55) + 0.006 * Math.sin(z * 120 + x * 90)) + 0.02 * Math.exp(-(((x - 0.052) / 0.014) ** 2) - ((z + 0.062) / 0.02) ** 2);
/** 黄土盖多厚：k 是吹了多久（0—1，“几百万年”）。只看离沙漠多远，不看底下是坑是包——像下雪一样厚薄差不多 */
export const cover = (x, k) => 0.021 * k * sm(SAND - 0.012, SAND + 0.03, x) * (1 - 0.35 * sm(0.02, 0.17, x)) * (1 - sm(0.142, 0.17, x));
export const dune = (x, z, k) => k * sm(GOBI - 0.012, GOBI + 0.02, x) * (1 - sm(SAND - 0.02, SAND + 0.006, x)) * (0.004 + 0.0042 * Math.pow(0.5 + 0.5 * Math.sin(x * 210 + 2.2 * Math.sin(z * 42) + 1), 1.6));
export const windY = (x, z, k) => rock(x, z) + cover(x, k) + dune(x, z, k);
/** 石头山露在外面的地方不积土 */
export const bare = (x, z) => rock(x, z) > 0.043;
/** 一处的土：颗粒多粗（毫米，示意）。石子留在戈壁，沙子落在近处，尘土越往东南越细 */
export const grain = (x) => (x < GOBI ? 20 : x < SAND ? 0.3 : 0.06 - 0.045 * sm(SAND, HILL, x));
export const KIND = [{ key: 'stone', name: '石子', fly: 0.012 }, { key: 'sand', name: '沙子', fly: 0.09 }, { key: 'dust', name: '尘土', fly: 0.22 }];
// ---------- 二、流水 ----------
export const NX = 168, NZ = 98, DX = (XR - XL) / (NX - 1), TOPY = 0.07, STEPS = 110, KEEP = 5, LAYERS = STEPS / KEEP + 1;
export const riverZ = (x) => 0.102 + 0.005 * Math.sin(x * 17 + 0.6) + 0.002 * Math.sin(x * 41);
/** 河面多低、谷底多宽：河先往下切，后来往两边展宽，谷底变平，就是“川” */
export const low = (u) => TOPY - 0.052 * sm(0, 0.6, u), floorW = (u) => 0.0045 + 0.026 * sm(0.5, 1, u);
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
/** 一步步算，每 KEEP 步留一张；用生成器，切得很碎（每次一两毫秒），好分到很多帧里去算，不卡 */
export function* carve() {
  const n = NX * NZ, h = new Float32Array(n), r = rng(77), base = new Uint8Array(n), far = new Float32Array(n), at = (i, j) => j * NX + i, X = (i) => XL + i * DX, Z = (j) => ZB + ((ZF - ZB) * j) / (NZ - 1), lumps = Array.from({ length: 26 }, () => [XL + r() * 0.4, ZB + r() * 0.23, 0.012 + r() * 0.03, (r() - 0.5) * 0.0022]);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X(i), z = Z(j), d = Math.abs(z - riverZ(x)); let e = 0; for (const [a, b, w, k] of lumps) e += k * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / w ** 2); h[at(i, j)] = TOPY + 0.018 * Math.min(0.12, d) + e + (r() - 0.5) * 0.0011; far[at(i, j)] = z > riverZ(x) ? 0 : d;          // 河的前面不留对岸，正好从河这里切开，看得见河谷
      }
  const frames = [h.slice()], rec = new Int32Array(n), ord = new Int32Array(n), area = new Float32Array(n), len = new Float32Array(n), wob = Float32Array.from({ length: n }, () => 0.62 + 0.76 * r()), done = new Uint8Array(n), neck = new Float32Array(n), hp = [], N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let tops = null; const push = (c, v) => { let i = hp.length; hp.push([v, c]); while (i) { const p = (i - 1) >> 1; if (hp[p][0] <= v) break; hp[i] = hp[p]; i = p; } hp[i] = [v, c]; }, pop = () => { const t = hp[0], e = hp.pop(); if (hp.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= hp.length) break; if (k + 1 < hp.length && hp[k + 1][0] < hp[k][0]) k++; if (hp[k][0] >= e[0]) break; hp[i] = hp[k]; i = k; } hp[i] = e; } return t; };
  for (let s = 1; s <= STEPS; s++) {
    const lo = low(s / STEPS), fw = floorW(s / STEPS); done.fill(0); for (let c = 0; c < n; c++) if (far[c] < fw) base[c] = 1; for (let c = 0; c < n; c++) if (base[c]) { h[c] = lo; done[c] = 1; rec[c] = c; push(c, lo); }
    let m = 0; while (hp.length) { const [v, c] = pop(); ord[m++] = c; if (m % 2500 === 0) yield 0; const i = c % NX, j = (c / NX) | 0; for (const [a, b, l] of N8) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= NX || q >= NZ) continue; const o = at(p, q); if (done[o]) continue; done[o] = 1; rec[o] = c; len[o] = l * DX; if (h[o] < v + 1e-6) h[o] = v + 1e-6; push(o, h[o]); } }          // 从河往上找水往哪流；坑填平，水总能流出去
    yield 0; for (let c = 0; c < n; c++) { if (c % 6000 === 5999) yield 0; if (base[c]) continue; const i = c % NX, j = (c / NX) | 0; let bs = 0; for (const [a, b, l] of N8) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= NX || q >= NZ) continue; const o = at(p, q), sl = ((h[c] - h[o]) / l) * wob[o]; if (sl > bs) { bs = sl; rec[c] = o; len[c] = l * DX; } } }
    yield 0; area.fill(1); for (let k = m - 1; k >= 0; k--) { const c = ord[k]; if (rec[c] !== c) area[rec[c]] += area[c]; }
    for (let k = 0; k < m; k++) { const c = ord[k], o = rec[c]; if (o === c) continue; const f = (0.00021 * Math.pow(area[c], 0.52)) / len[c], g = area[c] < 5 ? f * 0.25 : f; h[c] = (h[c] + g * h[o]) / (1 + g); const lim = h[o] + len[c] * 1.5; if (h[c] > lim) h[c] = lim + (h[c] - lim) * 0.35; }          // 切；太陡就垮一点
    yield 0; const c0 = h.slice(); const u9 = s / STEPS, late = sm(0.7, 0.9, u9), D = 0.03 + 0.09 * sm(0.6, 0.95, u9) + 0.12 * late; for (let j = 0; j < NZ; j++) { const jn = j ? NX : 0, js = j < NZ - 1 ? NX : 0; for (let i = 0; i < NX; i++) { const c = at(i, j); if (base[c]) continue; h[c] += D * (c0[i ? c - 1 : c] + c0[i < NX - 1 ? c + 1 : c] + c0[c - jn] + c0[c + js] - 4 * c0[c]); if (late && h[c] > 0.046) h[c] -= (h[c] - 0.046) * 0.08 * late; } }          // 坡面自己垮、自己变缓：后段把山顶磨圆，像馒头
    if (s === 58) { yield 0; tops = []; for (let a = 0; a < 7; a++) for (let b = 0; b < 4; b++) { let bi = 0, bj = 0, bh = -1; const ci = 12 + a * 24 + (b % 2) * 10, cj = 9 + b * 21; for (let q = -7; q <= 7; q++) for (let w = -7; w <= 7; w++) { const i = ci + q, j = cj + w; if (i < 3 || j < 3 || i > NX - 4 || j > NZ - 4) continue; if (h[at(i, j)] > bh) { bh = h[at(i, j)]; bi = i; bj = j; } } if (bh > low(1) + 0.012) tops.push([bi, bj]); } for (let c = 0; c < n; c++) { const i = c % NX, j = (c / NX) | 0; let d1 = 1e9, d2 = 1e9; for (const [p, q] of tops) { const d = Math.hypot(p - i, q - j); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } neck[c] = 1 - sm(1.2, 7, (d2 - d1) / 2 + 0.8 * Math.sin(i * 0.7) * Math.sin(j * 0.6)); } yield 0; }
    if (tops) { const k = 0.07 * sm(0.58, 0.8, s / STEPS), sad = lo + 0.0095; for (let c = 0; c < n; c++) if (!base[c] && neck[c] > 0 && h[c] > sad) h[c] -= (h[c] - sad) * k * neck[c]; }          // 后段：墚两侧的沟头对着往里切，在墚上低的地方切穿，墚就断成一个个峁
    if (s % KEEP === 0) frames.push(h.slice()); yield s / STEPS;
  }
  return frames;
}
export const carveAll = () => { const g = carve(); let r = g.next(); while (!r.done) r = g.next(); return r.value; };
/** 一个个独立的山头：比它和别的山头相连的最低处高出多少（独立高差）。从高往低淹，两片连上时，矮的那个定下来 */
export function hills(h, min = 0.006) { const n = NX * NZ, o = Array.from({ length: n }, (_, i) => i).sort((a, b) => h[b] - h[a]), par = new Int32Array(n).fill(-1), top = new Int32Array(n), out = [], f = (c) => { while (par[c] !== c) c = par[c] = par[par[c]]; return c; }; for (const c of o) { par[c] = c; top[c] = c; const i = c % NX, j = (c / NX) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= NX || q >= NZ) continue; const d = q * NX + p; if (par[d] < 0) continue; const r = f(c), s = f(d); if (r === s) continue; const [hi, lo] = h[top[r]] >= h[top[s]] ? [r, s] : [s, r]; if (h[top[lo]] - h[c] > min) out.push([top[lo], h[top[lo]] - h[c]]); par[lo] = hi; } } return out.map(([c, k]) => ({ x: XL + (c % NX) * DX, z: ZB + ((ZF - ZB) * ((c / NX) | 0)) / (NZ - 1), up: k, y: h[c] })).sort((a, b) => b.up - a.up); }
/** 平平的塬面还剩几成：几乎没动过、又平的地方 */
export const flatLeft = (h) => { let k = 0; for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const c = j * NX + i; if (h[c] > TOPY - 0.006 && Math.hypot(h[c + 1] - h[c - 1], h[c + NX] - h[c - NX]) / (2 * DX) < 0.12) k++; } return k / (NX * NZ); };
/** 某一刻、某一处的高低（两张之间连着变）；u 是 0—1 */
export const sample = (F, x, z, u) => { const f = Math.min(F.length - 1.001, Math.max(0, u * (F.length - 1))), a = Math.floor(f), i = Math.min(NX - 1, Math.max(0, Math.round((x - XL) / DX))), j = Math.min(NZ - 1, Math.max(0, Math.round(((z - ZB) / (ZF - ZB)) * (NZ - 1)))), c = j * NX + i; return F[a][c] + (F[a + 1][c] - F[a][c]) * (f - a); };
export const MAO = [-0.080, 0.044];          // 标“峁”的那个山头（核对脚本查它是不是独立的）
