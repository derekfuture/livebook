// 中国的气候：实测气温、降水的取值，冬季风、夏季风往哪吹、到哪里（活页 monsoonland.js 和 tools/geo/monsoonland_check.mjs 共用）。课本：八上 第 31—41 页。
// 气温、降水、海拔是实测的多年平均（CRU CL 2.0，1961—1990 年）；风的方向照课本图 2.15 画，强弱和每月到哪里是示意。
import D from '../data/monsoonland.js';
const dec = (s) => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
export const { W, E, S, N, zx, zy, nx, ny } = D, ZR = dec(D.z), TR = dec(D.t), PR = dec(D.p);
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bil = (A, w, h, x, y, f, off = 0) => { x = clamp(x, 0, w - 1); y = clamp(y, 0, h - 1); const i = Math.min(w - 2, Math.floor(x)), j = Math.min(h - 2, Math.floor(y)), u = x - i, v = y - j, g = (a, b) => f(A[off + b * w + a]); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
const zf = (v) => (v ? ((v - 1) / 254) ** 2 * 7000 : -120), tf = (v) => v / 3 - 45, pf = (v) => (v / 8) ** 2;
export const elev = (lon, lat) => bil(ZR, zx, zy, (lon - W) * 6 - 0.5, (N - lat) * 6 - 0.5, zf);
export const isLand = (lon, lat) => lon > W && lon < E && lat > S && lat < N && ZR[Math.floor((N - lat) * 6) * zx + Math.floor((lon - W) * 6)] > 0;
/** m：0—12，0.5 是 1 月中 */
const mon = (A, f, lon, lat, m) => { const q = (((m - 0.5) % 12) + 12) % 12, i = Math.floor(q), t = q - i, g = (k) => bil(A, nx, ny, (lon - W) * 2 - 0.5, (N - lat) * 2 - 0.5, f, (k % 12) * nx * ny); return g(i) * (1 - t) + g(i + 1) * t; };
export const temp = (lon, lat, m) => mon(TR, tf, lon, lat, m), rain = (lon, lat, m) => mon(PR, pf, lon, lat, m);
const ANN = (() => { const a = new Float32Array(nx * ny); for (let k = 0; k < 12; k++) for (let i = 0; i < a.length; i++) a[i] += pf(PR[k * nx * ny + i]); return a; })();
export const annual = (lon, lat) => bil(ANN, nx, ny, (lon - W) * 2 - 0.5, (N - lat) * 2 - 0.5, (v) => v);
/** 课本第 34、41 页给出的 1 月、7 月气温和年降水量；格子是一片地方的平均，城市用这些数校准 */
export const CITY = [
  { n: '漠河', lat: 52.97, lon: 122.53, t1: -28.7, t7: 18.4 },  { n: '哈尔滨', lat: 45.77, lon: 126.57, t1: -17.3, t7: 23.7, p: 539 }, { n: '北京', lat: 39.92, lon: 116.4, t1: -2.7, t7: 27.2 }, { n: '武汉', lat: 30.6, lon: 114.05, t1: 4.1, t7: 29.3, p: 1310 }, { n: '广州', lat: 23.15, lon: 113.3 },
  { n: '乌鲁木齐', lat: 43.78, lon: 87.65, t1: -12.2, t7: 24.2, p: 305 }, { n: '拉萨', lat: 29.67, lon: 91.13, t1: -0.3, t7: 16.5, p: 473, z: 3650 },
];
/** 这个地方一年的气温、降水 */
export const place = (lon, lat) => {
  const c = CITY.find((q) => Math.hypot(q.lon - lon, q.lat - lat) < 0.75); if (c) { lon = c.lon; lat = c.lat; } let T = [], P = []; for (let i = 0; i < 12; i++) { T.push(temp(lon, lat, i + 0.5)); P.push(rain(lon, lat, i + 0.5)); }
  if (c?.t1 !== undefined) { const a = T[0], b = T[6], k = (c.t7 - c.t1) / (b - a); T = T.map((v) => c.t1 + (v - a) * k); } if (c?.p) { const s = P.reduce((a, b) => a + b); P = P.map((v) => (v * c.p) / s); }
  const sum = P.reduce((a, b) => a + b), wet = P.map((v, i) => (v > (sum / 12) * 1.2 ? i + 1 : 0)).filter(Boolean); return { name: c?.n || '', lon, lat, z: c?.z ?? Math.max(0, elev(lon, lat)), T, P, sum, wet, summer: (P[5] + P[6] + P[7] + P[8]) / sum };
};
/** 夏季风的前沿到了北纬多少度（示意，和实测雨带对过） */
const FRONT = [12, 13, 20.5, 24, 27, 33, 45, 51, 35, 18, 13, 12];
export const front = (m) => { const q = (((m - 0.5) % 12) + 12) % 12, i = Math.floor(q), t = q - i; return FRONT[i] * (1 - t) + FRONT[(i + 1) % 12] * t; };
/** 冬季风有多强：秋天从北方先来，春天在北方最后走 */
export const winter = (m, lat = 32) => Math.max(ss(8.4, 10.3, m + 0.04 * (lat - 32)), ss(3.6, 1.9, m - 0.04 * (lat - 32)));
/** 风：{ x 往东, y 往北, k 有多强, s 是不是夏季风 } */
export const wind = (lon, lat, m) => {
  const z = Math.max(0, elev(lon, lat)), hi = 1 - 0.92 * ss(1800, 3600, z), w = winter(m, lat), f = front(m), sea = z < 1, sw = ss(29, 24, lat) * ss(112, 104, lon);
  const kw = w * hi * (0.32 + 0.68 * ss(18, 46, lat)) * (0.35 + 0.65 * ss(76, 98, lon)), ks = (1 - w) * hi * ss(f + 3.5, f - 1.5, lat) * (sea ? 1 : ss(240, 600, annual(lon, lat)));
  if (kw >= ks) { const ne = Math.max(sw, ss(27, 21.5, lat)), a = mix(-1.0, -2.3, ne); return { x: Math.cos(a), y: Math.sin(a), k: kw, s: 0 }; }
  const a = sw * 0.85 + (1 - sw) * (2.05 - 0.5 * ss(26, 42, lat)); return { x: Math.cos(a), y: Math.sin(a), k: ks, s: 1 };
};
/** 0 ℃ 线在这条经线上到了北纬多少度（从南往北找第一处低于 0 ℃） */
export const zero = (lon, m) => { for (let la = 20; la < 54; la += 0.1) if (isLand(lon, la) && temp(lon, la, m) < 0) return la; return null; };

/** 正午太阳高度（度）、白天有几小时：由纬度和日期算出来，m 同上 */
export const sun = (lat, m) => { const day = (m / 12) * 365, g = (2 * Math.PI * (day - 0.5)) / 365, d = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g), f = (lat * Math.PI) / 180; return { alt: 90 - Math.abs(lat - (d * 180) / Math.PI), day: (24 / Math.PI) * Math.acos(clamp(-Math.tan(f) * Math.tan(d), -1, 1)) }; };
/** 为什么这里是这样：只给我国东部季风区、西北、高原的情形；拿不准的地方不给原因 */
export const why = (q) => {
  const { lon, lat, z, sum, T, wet } = q, seg = []; for (const w of wet) { const l = seg[seg.length - 1]; if (l && l[1] === w - 1) l[1] = w; else seg.push([w, w]); } const run = seg.length ? `雨多的月份：${seg.map(([a, b]) => (a === b ? a : `${a}—${b}`)).join('、')} 月。` : '', H = Math.round(z / 100) * 100, t7 = T[6];
  const out = (lon < 97.3 && lat < 27.6) || (lat < 22.2 && lon < 107) || (lat < 21.3 && lon < 109.2 && lon > 97) || (lon > 124.8 && lat < 41.6) || (lon > 131.5 && lat < 47.5) || (lon > 91 && lon < 115 && lat > 43.6) || lat > 53.6 || (lon < 80 && lat < 34) || (lon > 135) || (lon < 88.5 && lat < 28) || lat < 18; if (out && !q.name) return { t: run, k: '' };
  if (z > 2800 && t7 < 20) return { t: `海拔约 ${H} 米，地势高，<b>夏天也凉</b>。${run}`, k: 'high' };
  if (sum < 260 || (lon < 96.5 && lat > 35.5)) return z > 1500 && sum > 260 ? { t: '山上比周围的盆地雨多一些，可是离海远，<b>夏季风很难到</b>。', k: 'nw' } : { t: `<b>离海远，夏季风很难到</b>，${sum < 260 ? '一年的雨很少' : '雨不多'}。`, k: 'nw' };
  if (lon < 105 && lat > 34.8) return { t: `夏季风到这里已经弱了，雨不多${z > 1500 ? `；海拔约 ${H} 米，比较高，夏天不太热` : ''}。${run}`, k: '' };
  if (z > 1500) return { t: `海拔约 ${H} 米，比较高，夏天不太热。${run}`, k: '' };
  if (sum < 400) return { t: `离海较远，夏季风到这里已经弱了，雨不多。${run}`, k: '' };
  if (lat > 40.3) return { t: `冬季风先到这里，冬天很冷；${t7 >= 20 ? '夏天却也热，<b>一年里差得多</b>' : '夏天也不太热'}。${wet.length <= 4 ? '夏季风来得晚、走得早。' : ''}${run}`, k: '' };
  if (lat > 32.5 && lat < 36 && lon < 111) return { t: `夏季风来得晚。这一带秋天雨也不少。${run}`, k: '' };
  if (lat > 33) return { t: `夏季风来得晚、走得早${wet.length <= 4 ? '，<b>雨季短</b>' : ''}。${run}`, k: '' };
  if (lat > 27.5) return { t: `夏季风比华南晚到、比华北早到，雨季长短在中间。${run}`, k: '' };
  return wet.length >= 5 ? { t: `冬季风到这里已经弱了，冬天不冷；夏季风来得早、走得晚，<b>雨季长</b>。${run}`, k: '' } : { t: `冬季风到这里已经弱了，冬天不冷。${run}`, k: '' };
};
