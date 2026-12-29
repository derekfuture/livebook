// 城镇化的教学模型（必修第二册 第 31—35 页，图 2.19）。tools/geo/chengzhen_check.mjs 核对。
// 把一个地方的人看成 100 个。城镇人口比例按课本图 2.19 那条“S”形曲线走：约 20% 起步，中期最快，70% 以后趋缓。
// 为什么是 S：城里聚起来的人越多，活越多，来得越快；可村里还会搬走的人越来越少，后来又慢下来——增长 ∝（城里聚起来的）×（还会搬的）。这是活页的简化。
export const XL = -0.2, XR = 0.2, ZB = -0.125, ZF = 0.105, LO = 19.5, HI = 73, S1 = 29, S2 = 68;          // S1、S2：图 2.19 上两条分界，大约在 29%、68%
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const TAB = (() => { const n = 400, a = [20.02]; let u = 20.02; for (let i = 1; i <= n; i++) { u += ((11.4 / (HI - LO)) * (u - LO) * (HI - u)) / n; a.push(u); } return a; })();
/** 城镇人口比例（%）；jobs：城里的工厂、商店是不是越开越多 */
export const share = (t, jobs = true) => { if (!jobs) return 20.02 + 3 * t; const f = Math.min(1, Math.max(0, t)) * 400, i = Math.min(399, Math.floor(f)); return TAB[i] + (TAB[i + 1] - TAB[i]) * (f - i); };
/** 第 n 个人（第 21、22……个）什么时候住进城镇；不进城就是 9 */
export const when = (n, jobs = true) => { if (share(1, jobs) < n) return 9; let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; share(m, jobs) < n ? (a = m) : (b = m); } return b; };
export const stage = (t, jobs = true) => { const u = share(t, jobs); return u < S1 ? 0 : u < S2 ? 1 : 2; };
export const pace = (t, jobs = true) => share(t, jobs) - share(Math.max(0, t - 0.1), jobs);
/** 城区铺到多远：人多了要铺开；后期人不怎么增加，城区还在往外推 */
export const radius = (t, jobs = true) => 0.034 + 0.034 * ((share(t, jobs) - 20) / 53) + (jobs ? 0.012 * sm(0.72, 1, t) : 0);
export const area = (t, jobs = true) => (radius(t, jobs) / radius(0)) ** 2;
export const townR = (t, jobs = true) => 0.014 + (jobs ? 0.007 * sm(0.45, 0.75, t) + 0.010 * sm(0.75, 1, t) : 0);
export const CITY = [0.0, -0.02], TOWN = [0.146, 0.052], ROW = 0.0185;
export const VILL = [[-0.045, 0.0095], [-0.155, -0.082], [-0.15, 0.05], [-0.035, 0.08], [0.062, 0.078], [0.088, -0.094], [0.166, -0.05]];          // 第 0 个离城最近，后来被城区铺到
export const dC = (x, z) => Math.hypot(x - CITY[0], (z - CITY[1]) * 1.12), dT = (x, z) => Math.hypot(x - TOWN[0], (z - TOWN[1]) * 1.12);
export const riverZ = (x) => -0.066 + 0.008 * Math.sin(x * 16 + 0.8) - x * 0.05;
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const inn = (x, z) => Math.abs(x) < XR - 0.007 && z > ZB + 0.007 && z < ZF - 0.007 && Math.abs(z - riverZ(x)) > 0.0095;
/** 楼：一排楼、一条街隔开；d 是离中心多远，城区铺到这里才盖 */
export const LOTS = (() => { const r = rng(19), o = [];
  for (let j = -4; j <= 4; j++) { const z = CITY[1] + ROW * (j + 0.5); for (let i = -9; i <= 9; i++) { const x = CITY[0] + i * 0.0094 + (r() - 0.5) * 0.001, d = dC(x, z), k = r(); if (d > 0.081 || !inn(x, z)) continue; o.push({ x, z, d, big: 1, k, fac: d > 0.034 && d < 0.062 && k < 0.24, tower: d < 0.021 }); } }
  for (let j = -1; j <= 1; j++) { const z = TOWN[1] + 0.0165 * (j + 0.5) * 1; for (let i = -3; i <= 3; i++) { const x = TOWN[0] + i * 0.0094, d = dT(x, z), k = r(); if (d > 0.032 || !inn(x, z)) continue; o.push({ x, z, d, big: 0, k, fac: d > 0.018 && k < 0.3, tower: false }); } }
  return o; })();
/** 人站的地方：街上，前面没有高楼挡着 */
const slots = (cx, cz, R, dist, row, js) => { const o = []; for (const j of js) for (let i = -13; i <= 13; i++) { const x = cx + i * 0.0058 + 0.0018 * (j % 2), z = cz + row * j + 0.0036, d = dist(x, z); if (d < R && inn(x, z) && Math.hypot(x - VILL[0][0], z - VILL[0][1]) > 0.0155 && !LOTS.some((l) => l.tower && Math.abs(l.x - x) < 0.0075 && l.z > z && l.z - z < 0.012)) o.push({ x, z, d }); } return o.sort((a, b) => a.d - b.d); };
/** 住在河那边的两个村子，进城要过桥 */
export const BRIDGE = [1, 5].map((v) => { const x = VILL[v][0] * 0.72; return { v, x, z: riverZ(x) }; });
/** 100 个人：先住哪里，什么时候搬到哪里 */
export const PEOPLE = (() => {
  const r = rng(7), cs = slots(...CITY, 0.079, dC, ROW, [-2, -1, 0, 1, 2, 3, 4]), ts = slots(...TOWN, 0.031, dT, 0.0165, [-1, 0, 1]), P = [], cnt = VILL.map(() => 0);
  const take = (a, lim, near) => { const f = a.filter((s) => !s.u && s.d <= lim), g = f.length ? f : a.filter((s) => !s.u); const s = near ? g.sort((p, q) => Math.hypot(p.x - near[0], p.z - near[1]) - Math.hypot(q.x - near[0], q.z - near[1]))[0] : g[f.length ? Math.floor(r() * Math.min(g.length, 9)) : 0]; s.u = 1; return [s.x, s.z]; };
  const spot = (v) => { const i = cnt[v]++, a = i * 2.4 + v, q = (v ? 0.0085 : 0.0095) + 0.0012 * i ** 0.75 * (i > 5 ? 1.25 : 0.6); return [VILL[v][0] + Math.cos(a) * q * 1.25, VILL[v][1] + Math.sin(a) * q]; };
  for (let n = 1; n <= 100; n++) {
    if (n <= 20) { const c = n > 3; P.push({ n, home: c ? take(cs, radius(0) - 0.001) : take(ts, townR(0)), kind: c ? 'city' : 'town', to: null }); continue; }
    const near = n >= 62 && n < 68, v = near ? 0 : 1 + ((n * 5) % 6), at = when(n), town = !near && at < 1 && n > 44 && n % 6 === 0; const home = spot(v);
    P.push({ n, home, v, kind: 'village', near, toKind: town ? 'town' : 'city', to: at > 1 ? null : near ? home : town ? take(ts, townR(at)) : take(cs, radius(at) - 0.001) });
  }
  { const q = P.filter((p) => p.near), h = q.map((p) => p.home).sort((a, b) => dC(...a) - dC(...b)); q.forEach((p, i) => { p.home = p.to = h[i]; }); }          // 城区先铺到近的那几家
  for (const p of P) { const b = p.v && BRIDGE.find((q) => q.v === p.v); if (b) p.via = [b.x, b.z]; }
  // 后期：一些大城市里的人搬去小城镇
  let k = 0; for (const p of P) if ((p.toKind === 'city' || p.kind === 'city') && !p.near && p.n > 8 && p.n % 5 === 3 && k < 9) { const f = ts.filter((s) => !s.u); if (!f.length) break; p.back = { at: 0.79 + 0.021 * k++, to: take(ts, 0.031) }; }
  // 中期：有了汽车，有些人从城里搬到城边的郊区（还算大城市的人）
  k = 0; for (const p of P) if (p.kind === 'city' && !p.back && p.n % 2 === 0 && k < 6) { const at = 0.5 + 0.018 * k, f = cs.filter((s) => !s.u && s.d <= radius(at) + 0.001); if (!f.length) continue; const s = f[f.length - 1]; s.u = 1; p.sub = { at, to: [s.x, s.z] }; k++; }
  return P; })();
const TB = PEOPLE.map((p) => [when(p.n, true), when(p.n, false)]), WALK = 0.045;
/** 第 i 个人此刻在哪：[x, z, 在走吗, 算哪里的人] */
export function where(i, t, jobs = true) { const p = PEOPLE[i], at = TB[i][jobs ? 0 : 1]; let [x, z] = p.home, k = p.kind, m = 0; const go = (to, a) => { const u = sm(a - WALK, a, t); x += (to[0] - x) * u; z += (to[1] - z) * u; m = Math.max(m, u > 0 && u < 1 ? 1 : 0); return u >= 1; };
  if (p.to && at < 2) { if (p.via) go(p.via, at - WALK * 0.55); if (go(p.to, at)) k = p.toKind; } if (jobs && p.sub) go(p.sub.to, p.sub.at); if (jobs && p.back && go(p.back.to, p.back.at)) k = 'town'; return [x, z, m, k]; }
export const count = (t, jobs = true) => { const c = { city: 0, town: 0, village: 0 }; for (let i = 0; i < 100; i++) c[where(i, t, jobs)[3]]++; return c; };
/** 路上堵不堵、脏不脏：中期最厉害，后期好一些（没有消失） */
export const jam = (t, jobs = true) => (jobs ? sm(0.3, 0.5, t) * (1 - 0.6 * sm(0.78, 1, t)) : 0);
/** “你”这时候进城，留得住吗 */
export const stay = (t, jobs = true) => (!jobs ? 'nojob' : ['nojob', 'job', 'late'][stage(t)]);
