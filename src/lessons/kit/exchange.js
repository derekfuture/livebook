// 河、湖、地下水互相补水：一年一圈的水位（纯函数，活页 exchange.js 和 tools/geo/exchange_check.mjs 共用）。课本：选必1 第 64—67 页。
// 规律照课本：水从水位高的一边流向水位低的一边。水位的单位、湖和地下水反应的快慢是示意；河水一年里怎么变，冰川、积雪两种取自课本图 4.6 的读数。
/** 一年各月来水占全年的比重（%）。glacier：阿克苏河，snow：松花江，都从课本图 4.6 量出；rain：示意，雨季在 5—10 月（课本第 66 页洞里萨湖案例） */
export const SRC = {
  rain: { name: '雨水', k: 1, share: [2.4, 1.8, 1.6, 1.9, 4.2, 9.5, 15.5, 21, 20.2, 12.6, 6, 3.3] },
  glacier: { name: '冰川融水', k: 0.8, share: [3.7, 3.7, 2.7, 1.9, 4.0, 10.3, 23.2, 25.8, 10.2, 5.1, 3.8, 4.7] },
  snow: { name: '积雪和雨水', k: 1.05, share: [2.4, 2.0, 2.3, 6.1, 8.1, 8.5, 12.3, 19.9, 16.7, 11.3, 5.5, 3.1] },
};
/** m：0—12，0.5 是 1 月中；返回来水的大小（月中取课本的数，中间平滑过渡；k 是三条示意河的大小，为了用同一个村子比） */
export const inflow = (src, m) => { const s = SRC[src].share, x = (((m - 0.5) % 12) + 12) % 12, i = Math.floor(x), t = x - i, k = t * t * (3 - 2 * t); return (((s[i] * (1 - k) + s[(i + 1) % 12] * k) * 12) / 100) * SRC[src].k; };
const RIVER = (q) => 1 + 4 * Math.max(q, 0) ** 0.55, KL = 0.6, AL = 0.9, KG = 0.07, AG = 0.17, LOW = 3.05;
/** 河的水位：来水减去流进湖、渗进地下的，剩下的往下游流 */
const stage = (q, L, G, open) => { let a = 1, b = 14; for (let i = 0; i < 40; i++) { const h = (a + b) / 2, out = q - (open ? KL * (h - L) : 0) - KG * (h - G); if (RIVER(out) > h) a = h; else b = h; } return (a + b) / 2; };
export const N = 480;
/** 算到一年一年重复为止。返回每一步：q 来水，h 河水位，L 湖水位，G 地下水位，ql 进湖（负：湖补河），qg 进地下（负：地下水补河），out 流到下游 */
export const year = (src, open = true) => {
  let L = 4.5, G = 4.5; const dt = 12 / N; let out = [];
  for (let y = 0; y < 8; y++) { out = []; for (let i = 0; i < N; i++) { const q = inflow(src, i * dt), h = stage(q, L, G, open), ql = open ? KL * (h - L) : 0, qg = KG * (h - G); out.push({ m: i * dt, q, h, L, G, ql, qg, out: q - ql - qg }); L += open ? (ql / AL) * dt : ((LOW - L) / 1.5) * dt; G += (qg / AG) * dt; } }
  return out;
};
export const at = (Y, m) => { const x = ((((m % 12) + 12) % 12) / 12) * N, i = Math.floor(x) % N, t = x - Math.floor(x), a = Y[i], b = Y[(i + 1) % N], o = {}; for (const k in a) o[k] = k === 'm' ? m : a[k] + (b[k] - a[k]) * t; return o; };
/** 村口的岸高、船能走的最低水位 */
export const FLOOD = 6.85, BOAT = 3.4;
