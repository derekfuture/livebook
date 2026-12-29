// 塔里木盆地的教学模型（八年级下册 第 84—85 页）。tools/geo/tarim_check.mjs 核对。
// 城镇、河流按大致的经纬度摆（示意，不画任何界线）；山的高低、河的粗细都夸大了。x 往东、z 往南，北在远处。
import * as THREE from 'three';
export const XL = -0.2, XR = 0.2, ZB = -0.125, ZF = 0.125, FLOOR = 0.014;
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const ll = (lon, lat) => [(lon - 82.5) * 0.0224, -(lat - 39.25) * 0.0333];
// 盆地的边（山脚）：一圈
const EDGE = [[-0.168, -0.012], [-0.14, -0.045], [-0.062, -0.077], [0.01, -0.094], [0.085, -0.095], [0.14, -0.078], [0.186, -0.05], [0.192, -0.005], [0.14, 0.024], [0.072, 0.052], [0.005, 0.085], [-0.06, 0.084], [-0.122, 0.06], [-0.162, 0.024]];
const ring = new THREE.CatmullRomCurve3(EDGE.map(([x, z]) => new THREE.Vector3(x, 0, z)), true).getSpacedPoints(150).map((p) => [p.x, p.z]);
/** 离山脚多远：正的在外面（山里），负的在盆地里 */
export function edgeD(x, z) { let m = 1e9, ins = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j], q = (a - x) ** 2 + (b - z) ** 2; if (q < m) m = q; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) ins = !ins; } return ins ? -Math.sqrt(m) : Math.sqrt(m); }
/** 四面的山各有多高：北边天山、西边帕米尔、南边昆仑山（朝我们这一边，画矮一些，才看得见盆地）、东边低 */
export const peak = (x, z) => { const e = sm(0.12, 0.19, x), s = sm(0.0, 0.07, z), n = 0.058, w = 0.05; return (n * (1 - s) + 0.036 * s) * (1 - 0.72 * e * (1 - 0.95 * s)) + (w - 0.05) * 0 + 0.004 * sm(-0.13, -0.18, x); };
/** 山有多高（0—1，1 是山脊） */
export const relH = (x, z, d = edgeD(x, z)) => { if (d <= 0) return 0; const a = Math.sin(x * 118 + z * 31) * Math.sin(z * 103 - x * 41), b = Math.sin(x * 251 + 1.3 + z * 64) * Math.sin(z * 233 + x * 87); return Math.pow(sm(0, 0.036, d), 0.9) * Math.max(0.12, 0.8 + 0.2 * a * sm(0.004, 0.02, d) + 0.12 * b * sm(0.004, 0.02, d) - 0.22 * Math.pow(0.5 + 0.5 * Math.sin(x * 330 + z * 120), 3) * sm(0.002, 0.014, d) * (1 - sm(0.02, 0.034, d))); };
export const height = (x, z, d = edgeD(x, z)) => FLOOR + 0.0045 * sm(-0.05, 0, d) + peak(x, z) * relH(x, z, d) + 0.0011 * sm(-0.012, -0.03, d) * Math.pow(0.5 + 0.5 * Math.sin(x * 210 + z * 95 + 2 * Math.sin(z * 70)), 2);
// 河：从雪山流下来；粗细示意
export const RIVERS = [
  { k: '叶尔羌河', w: 1, keep: 1, bank: [0.5, 1], p: [[75.9, 36.6], [77.0, 37.55], [77.55, 38.5], [78.7, 39.4], [80.0, 40.15], [81.0, 40.5]] },
  { k: '喀什噶尔河', w: 0.7, p: [[74.5, 39.1], [75.5, 39.4], [76.6, 39.6], [78.0, 39.8], [79.4, 40.15]], dry: 1 },
  { k: '阿克苏河', w: 1, keep: 1, p: [[79.1, 42.9], [79.3, 42.3], [80.1, 41.55], [80.5, 41.0], [81.0, 40.5]] },
  { k: '和田河', w: 0.85, p: [[79.0, 36.1], [79.8, 36.95], [80.05, 37.8], [80.5, 38.8], [80.9, 39.8], [81.0, 40.5]] },
  { k: '塔里木河', w: 1.25, keep: 1, bank: [0, 0.4], p: [[81.0, 40.5], [82.5, 40.95], [84.2, 41.15], [86.0, 40.95], [87.3, 40.35], [88.1, 39.6]], dry: 1, late: 0.55 },
  { k: '渭干河', w: 0.7, p: [[82.2, 42.9], [82.4, 42.55], [82.9, 41.9], [83.1, 41.4], [83.5, 41.1]], dry: 1 },
  { k: '孔雀河', w: 0.7, p: [[85.4, 42.9], [85.6, 42.45], [86.1, 41.8], [86.9, 41.4], [87.9, 41.0]], dry: 1 },
  { k: '克里雅河', w: 0.6, p: [[80.9, 36.1], [81.55, 36.85], [81.65, 37.6], [81.5, 38.4]], dry: 1 },
  { k: '民丰的小河', w: 0.5, p: [[82.6, 36.1], [82.75, 36.7], [82.8, 37.2], [82.9, 37.75]], dry: 1 },
  { k: '轮台的小河', w: 0.5, p: [[83.9, 42.9], [84.2, 42.1], [84.4, 41.7], [84.6, 41.4]], dry: 1 },
  { k: '车尔臣河', w: 0.75, p: [[84.3, 36.9], [85.4, 37.95], [86.6, 38.7], [87.8, 39.25]], dry: 1 },
  { k: '若羌河', w: 0.5, p: [[88.9, 38.0], [88.3, 38.85], [88.15, 39.3]], dry: 1 },
].map((r) => { const c = new THREE.CatmullRomCurve3(r.p.map(([a, b]) => { const [x, z] = ll(a, b); return new THREE.Vector3(Math.max(XL + 0.002, x), 0, Math.max(ZB + 0.002, Math.min(ZF - 0.002, z))); })); return { ...r, c, pts: c.getSpacedPoints(44) }; });
/** 这里离河多近、水够不够（0—1，夏天河水最多的时候） */
export function water(x, z, d = edgeD(x, z)) {
  let g = 0, near = 1; for (const r of RIVERS) for (let i = 0; i <= 44; i += 1) { const p = r.pts[i], q = Math.hypot(p.x - x, p.z - z); near = Math.min(near, q); const s = i / 44, fan = sm(-0.05, -0.022, d) * sm(0.01, 0.0, d), v = Math.max(fan * (1 - sm(0.0095, 0.0165, q)), 0.55 * (1 - sm(0.0075, 0.0112, q)) * (r.dry ? 1 - 0.2 * sm(0.5, 1, s) : 1) * sm(0.008, 0, d), r.bank && s >= r.bank[0] && s <= r.bank[1] ? 0.95 * (1 - sm(0.009, 0.015, q)) : 0); if (v > g) g = v; }
  return { g, near };
}
/** 房子不压在河道上：太近就挪到岸边 */
export function bank(x, z, gap = 0.0085) { for (let k = 0; k < 4; k++) { let m = 1, b = null; for (const r of RIVERS) for (let i = 0; i < 44; i++) { const a = r.pts[i], c = r.pts[i + 1], dx = c.x - a.x, dz = c.z - a.z, u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))), px = a.x + dx * u, pz = a.z + dz * u, q = Math.hypot(x - px, z - pz); if (q < m) { m = q; b = [px, pz, -dz, dx]; } } if (m >= gap * 0.98) break; const L = Math.hypot(b[2], b[3]), s = (x - b[0]) * b[2] + (z - b[1]) * b[3] >= 0 ? 1 : -1; x = b[0] + (s * b[2] * gap) / L; z = b[1] + (s * b[3] * gap) / L; } return [x, z]; }
/** 最近的是不是一条冬天也有水的大河 */
export const big = (x, z) => { let m = 1, k = false; for (const r of RIVERS) for (const p of r.pts) { const q = Math.hypot(p.x - x, p.z - z); if (q < m) { m = q; k = !!r.keep; } } return k && m < 0.022; };
/** 每个月河里的水（0—1）：冰雪夏天化，七八月最多（示意） */
export const flow = (m) => 0.06 + 0.94 * Math.exp(-(((m - 7.3) / 1.75) ** 2));
/** 把家安在这里会怎样 */
export const settle = (x, z) => { const d = edgeD(x, z), { g } = water(x, z, d); return d > 0.006 ? 'high' : g >= 0.6 ? 'oasis' : g >= 0.3 ? 'river' : 'dry'; };
export const TOWNS = [['喀什', 76.0, 39.5], ['阿克苏', 80.27, 41.2], ['库车', 82.96, 41.68], ['图木舒克', 79.07, 39.87], ['阿拉尔', 81.28, 40.55], ['轮台', 84.25, 41.78], ['库尔勒', 86.12, 41.72], ['若羌', 88.2, 39.0], ['且末', 85.5, 38.12], ['民丰', 82.65, 37.1], ['和田', 79.92, 37.12], ['叶城', 77.3, 37.95]].map(([n, a, b]) => { const [x, z] = ll(a, b); return { n, x, z }; });
