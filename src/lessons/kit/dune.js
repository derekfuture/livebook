// 风沙地貌：新月形沙丘的样子和移动、风蚀蘑菇的磨损（纯函数，活页 dune.js 和 tools/geo/dune_check.mjs 共用）。课本：必修一 第 72—73 页。
// 长度单位是画面里的单位，1 = 333 米（沙丘、房子、走的路同一把尺，不夸大高低）。
// 样子：迎风坡缓、背风坡陡（沙子能站住的最陡的坡，约 33°）、两个尖角朝下风；沙的总量不变。走得多快是示意：约 8 米高的沙丘，一年六七米；越矮走得越快。
export const METER = 333, SLIP = (33 * Math.PI) / 180, TMAX = 14, DT = 0.05;
const TAN = Math.tan(SLIP), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** 高 1 的新月形沙丘：u 顺风，w 横着；u = 0 是顶上那条脊的正中 */
const barchan = (u, w) => { const s = w / 4.7; if (Math.abs(s) >= 1) return 0; const e = 1 - s * s, hc = e ** 1.1, ub = 3.4 * s * s, len = 5.2 * e ** 0.62, t = (u - (ub - len)) / len; if (t <= 0) return 0; return t < 1 ? hc * Math.sin((Math.PI / 2) * t) ** 1.25 : Math.max(0, hc - (u - ub) * TAN); };
const dome = (u, w) => { const r = Math.hypot(u + 1.2, w) / 4.4; return r >= 1 ? 0 : Math.cos((Math.PI / 2) * r) ** 1.6; };
const vol = (f) => { let v = 0; for (let u = -8; u < 8; u += 0.05) for (let w = -6; w < 6; w += 0.05) v += f(u, w); return v * 0.0025; };
const VB = vol(barchan), KD = VB / vol(dome);
/** 一堆沙还是一排沙堆 */
export const PILES = { one: [{ x: -0.095, z: 0.006, H: 0.026 }], row: [-0.045, 0.02, 0.085].map((z, i) => ({ x: -0.095 + (i === 1 ? 0.004 : 0), z, H: 0.0185 })) };
const V0 = 0.02, HR = 0.026;
/** ev：[{ t, wind }（弧度，0 = 往右吹）, { t, plant: true/false }]。返回每一步的样子 */
export const run = (kind, ev = []) => {
  let wind = 0, plant = false, th = 0, k = 0, m = 1; const P = PILES[kind].map((p) => ({ ...p })), out = [], E = [...ev].sort((a, b) => a.t - b.t); let i = 0;
  for (let n = 0; n <= Math.round(TMAX / DT); n++) {
    const t = n * DT; while (i < E.length && E[i].t <= t + 1e-9) { if (E[i].wind !== undefined) wind = E[i].wind; if (E[i].plant !== undefined) plant = E[i].plant; i++; }
    out.push({ t, wind, plant, th, k, m, P: P.map((p) => ({ x: p.x, z: p.z, H: p.H })) });
    m += ((plant ? 0 : 1) - m) * Math.min(1, DT * 3.2); th += (wind - th) * DT * 0.8 * m; k += (1 - k) * DT * 0.85 * m; for (const p of P) { const v = V0 * (HR / p.H) * m * ss(0.1, 0.8, k); p.x += v * Math.cos(th) * DT; p.z += v * Math.sin(th) * DT; }
  }
  return out;
};
export const at = (R, t) => { const x = clamp(t / DT, 0, R.length - 1), i = Math.min(R.length - 2, Math.floor(x)), f = x - i, a = R[i], b = R[i + 1], q = (u, v) => u + (v - u) * f; return { t, wind: a.wind, plant: a.plant, th: q(a.th, b.th), k: q(a.k, b.k), m: q(a.m, b.m), P: a.P.map((p, j) => ({ x: q(p.x, b.P[j].x), z: q(p.z, b.P[j].z), H: p.H })) }; };
/** 这一处沙有多厚 */
export const height = (st, x, z) => { let h = 0; const c = Math.cos(st.th), s = Math.sin(st.th); for (const p of st.P) { const dx = (x - p.x) / p.H, dz = (z - p.z) / p.H; if (dx * dx + dz * dz > 90) continue; const u = dx * c + dz * s, w = -dx * s + dz * c, q = p.H * ((1 - st.k) * KD * dome(u, w) + st.k * barchan(u, w)); h = h > 0 && q > 0 ? Math.max(h, q) + 0.25 * Math.min(h, q) * Math.min(1, Math.min(h, q) / Math.max(h, q)) : Math.max(h, q); } return h; };
export const VOL = { barchan: VB, dome: KD * vol(dome) };
/** 量一量现在的两面坡（度）：沿风向过顶切一刀 */
export const slopes = (st) => { const p = st.P[Math.floor(st.P.length / 2)], c = Math.cos(st.th), s = Math.sin(st.th), d = 0.0006; let top = 0, uT = 0; const f = (u) => height({ ...st, P: [p] }, p.x + u * c, p.z + u * s); for (let u = -0.2; u < 0.12; u += d) { const h = f(u); if (h > top) { top = h; uT = u; } } const cut = (dir) => { let u = uT; while (Math.abs(u - uT) < 0.25 && f(u) > top * 0.06) u += dir * d; return Math.atan((top - f(u)) / Math.abs(u - uT)); }, up = cut(-1), down = cut(1); return { up: (up * 180) / Math.PI, down: (down * 180) / Math.PI, top }; };
// ---- 风蚀蘑菇 ----
/** 离地多高、沙有多密（贴地最多，往上很快变少；示意） */
export const sandAt = (y) => Math.exp(-y / 0.0125);
/** 石柱在这个高度还剩多粗（0—1），a：磨了多久（0—1） */
export const left = (y, a) => 1 - a * (0.68 * Math.exp(-(((y - 0.011) / 0.0175) ** 2)) + 0.02 * (0.5 + 0.5 * Math.sin(y * 420)) + 0.04);
