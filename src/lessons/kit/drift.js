// 大陆漂移的计算（纯函数，活页 drift.js 和 tools/geo/drift_check.mjs 共用）。课本：七上 第 59—61 页。
// 大陆的岸线和转动：GPlates，Müller 等 2019。岸线都是今天的岸线；真正裂开的边在海面以下的大陆边缘（drift_shelf.png）。
import * as THREE from 'three';
import { T, Q as RAW, LINES as RAWL, BOX, CH, STRATA, MESO } from '../data/drift.js';
import { ll2v, v2ll } from './plates.js';

export { BOX, CH, STRATA, MESO, T };
export const KM = 6371, IDS = Object.keys(BOX);
export const V = (lon, lat, r = 1) => new THREE.Vector3(...ll2v(lat, lon)).multiplyScalar(r);
export const lonlat = (v) => { const [la, lo] = v2ll(v.clone().normalize().toArray()); return [lo, la]; };
/** 岸线：每个大陆一组闭合的圈，[[经度, 纬度]…] */
export const LINES = Object.fromEntries(IDS.map((g) => [g, RAWL[g].map((r) => { const o = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; o.push([x / 20, y / 20]); } return o; })]));
// GPlates 的 [w, x, y, z]（z 朝北极）→ three.js 的（y 朝北极，东经 90° 朝 −z）
const Q = Object.fromEntries(IDS.map((g) => [g, RAW[g].map(([w, x, y, z]) => new THREE.Quaternion(x, z, -y, w).normalize())]));
/** 距今 t 百万年（0—200）的时候，这块大陆从今天的位置转到了哪里 */
export function pose(g, t, out = new THREE.Quaternion()) { const k = Math.max(0, Math.min(T.length - 1, t / 5)), i = Math.min(T.length - 2, Math.floor(k)); return out.slerpQuaternions(Q[g][i], Q[g][i + 1], k - i); }
/** 南美洲从今天的位置转到贴着今天的非洲，要怎么转 */
export const FIT = pose('AFR', 200).invert().multiply(pose('SAM', 200));
export const dist = (a, b) => a.angleTo(b) * KM;

/** 能对上的两段海岸：拼好以后，两边相距不到 lim 千米的岸线（只看最大的那一圈，也就是大陆本身） */
export function match(lim = 520) {
  const big = (g) => LINES[g].reduce((a, b) => (b.length > a.length ? b : a)), A = big('SAM').map(([x, y]) => V(x, y)), B = big('AFR').map(([x, y]) => V(x, y)), C = A.map((v) => v.clone().applyQuaternion(FIT)), c = Math.cos(lim / KM);
  const near = (P, O) => P.map((p) => O.some((o) => p.dot(o) > c));
  const runs = (P, on) => { const n = P.length, out = []; let cur = null, s0 = on.findIndex((v, i) => !v && on[(i + 1) % n]); if (s0 < 0) s0 = 0; for (let j = 1; j <= n; j++) { const i = (s0 + j) % n; if (on[i]) (cur ||= []).push(P[i]); else if (cur) { if (cur.length > 8) out.push(cur); cur = null; } } if (cur?.length > 8) out.push(cur); return out; };
  return { SAM: runs(A, near(C, B)), AFR: runs(B, near(B, C)) };
}
/** 量大西洋有多宽：巴西东端，和它拼好时在非洲挨着的那一点 */
export const NATAL = V(-35.0, -7.5), OPP = NATAL.clone().applyQuaternion(FIT);
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
export const width = (t) => { const a = NATAL.clone().applyQuaternion(pose('SAM', t, qa)), b = OPP.clone().applyQuaternion(pose('AFR', t, qb)); return dist(a, b); };
/** 北大西洋：美国东岸（哈特勒斯角）和它 2 亿年前挨着的非洲西北岸 */
export const HAT = V(-75.5, 35.2), OPPN = HAT.clone().applyQuaternion(pose('NAM', 200)).applyQuaternion(pose('AFR', 200).invert());
export const widthN = (t) => dist(HAT.clone().applyQuaternion(pose('NAM', t, qa)), OPPN.clone().applyQuaternion(pose('AFR', t, qb)));
/** 印度大陆北边原来还有一大片泡在浅海里的边缘，往北伸出多少度（示意，各家估计从几百到两千多千米不等）：约 5000 万年前它的前缘碰到亚洲 */
export const GREATER = 26;
