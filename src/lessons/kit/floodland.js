// 洪涝那块地：左后方是山和一条山谷，水出了山汇成大江，在平原上拐向我们；江右边有大堤，堤后是低洼的城，左边是农田。
// 高低都用“米”算（1 米 = M 模型米，竖直方向夸大了很多），和 kit/flood.js 的水位是同一把尺子。
import * as THREE from 'three';
export const M = 0.0021, XL = -0.2, XR = 0.2, ZB = -0.125, ZF = 0.125, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const N = 240, curve = new THREE.CatmullRomCurve3([[-0.215, -0.045], [-0.17, -0.036], [-0.12, -0.006], [-0.075, -0.014], [-0.03, -0.02], [0.015, -0.008], [0.042, 0.03], [0.046, 0.08], [0.04, 0.14]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
export const LINE = curve.getSpacedPoints(N), TAN = LINE.map((_, i) => curve.getTangentAt(i / N)), LENGTH = curve.getLength();
/** 离河最近的那一点：s（0 上游—1 下游）、d（到河中线多远；正的是右岸＝农田那边，负的是左岸＝村子和城那边） */
export function near(x, z) {
  let b = 0, bd = 1e9; for (let i = 0; i <= N; i++) { const p = LINE[i], q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < bd) { bd = q; b = i; } }
  const p = LINE[b], t = TAN[b], side = (x - p.x) * -t.z + (z - p.z) * t.x; return { s: b / N, d: Math.sign(side || 1) * Math.sqrt(bd), m: mountain(x), b: base(x) };
}
export const mountain = (x) => 1 - sm(-0.085, -0.008, x);          // 1 是山里，0 是平原
export const FLAT = 0.017, base = (x) => FLAT + 0.032 * Math.pow(1 - sm(-0.23, -0.01, x), 1.2);          // 平时的水面
export const DIKE_D = 0.0185, CREST = 6.95;
export const gullyK = (x, d) => Math.pow(0.5 + 0.5 * Math.cos(x * 205 + 12 * d + (d > 0 ? 1.7 : 0)), 2);          // 山坡上一条条小沟：1 在沟底
/** 离平时水面多少米（负的是河床） */
export function rise(x, z, q = near(x, z)) {
  const a = Math.abs(q.d), mt = q.m, back = q.d < 0, wob = 0.5 * Math.sin(x * 90 + z * 40) * Math.sin(z * 75 - x * 30);
  const slope = Math.max(0, a - 0.021), hill = (back ? 40 : 11) * (1 - Math.exp(-slope / (back ? 0.05 : 0.035))) * (1 - 0.28 * gullyK(x, q.d) * sm(0.0, 0.03, slope)) + 1.6 * wob * sm(0.01, 0.04, slope);
  const m = a < 0.0055 ? -1.4 * (1 - (a / 0.0055) ** 2) + 0.4 * (a / 0.0055) ** 2 : 0.4 + 3 * sm(0.0055, 0.02, a) + hill;
  const bed = -3.6 * (1 - Math.pow(Math.min(1, a / 0.0125), 4));
  const p = back ? (a < 0.0125 ? bed : Math.max(CREST * (1 - sm(0.002, 0.0072, Math.abs(a - DIKE_D))), a < DIKE_D ? 1.2 * sm(0.0125, 0.015, a) : 2.32 + 0.9 * sm(0.055, 0.1, a) + 5.6 * sm(0.095, 0.165, a) + 0.25 * Math.max(0, wob) * sm(0.03, 0.05, a)))
    : a < 0.0125 ? bed : 3.4 * sm(0.0125, 0.0165, a) + 1.7 * sm(0.045, 0.1, a) + 0.2 * Math.max(0, wob) * sm(0.03, 0.05, a);
  return m * mt + p * (1 - mt);
}
export const height = (x, z, q = near(x, z)) => q.b + M * rise(x, z, q);
/** 这个地方归哪片水管：city 是大堤后面的城（江水没漫堤时，只有雨水积在这里） */
export const isCity = (q) => q.d < -DIKE_D && q.m < 0.42 && q.s > 0.3;
/** 这里的水面比平时高多少米：文字、记录、画面都用它。r 是 solve 的结果，i 是第几步；城里的高度从平原的平时水面算起 */
export const levelAt = (q, r, i, low) => (isCity(q) ? r.city[i] + low : r.pl[i] + (r.mt[i] - r.pl[i]) * q.m);
export const upAt = (x, z, q = near(x, z)) => (isCity(q) ? (height(x, z, q) - FLAT) / M : rise(x, z, q));
