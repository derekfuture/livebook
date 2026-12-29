// 世界年降水量的取数和统计（纯函数，活页 rainmap.js 和 tools/geo/rain_check.mjs 共用）。课本：七上 第 82—83 页。
import DATA from '../data/rain.js';

const bin = atob(DATA), N = 360;
const cell = (i, j) => { if (i < 0 || i > 179) return 0; return bin.charCodeAt(i * N + (((j % N) + N) % N)); };
/** 这一格的年降水量（毫米）；海上、没有数据返回 null。near：最多往旁边几格找陆地（海边的城市） */
export function mm(lon, lat, near = 0) {
  const i = Math.floor(90 - lat), j = Math.floor(lon + 180); let v = cell(i, j);
  for (let r = 1; !v && r <= near; r++) for (let a = -r; a <= r && !v; a++) for (let b = -r; b <= r && !v; b++) v = cell(i + a, j + b);
  return v ? ((v - 1) / 3) ** 2 : null;
}
/** 课本图例的五级 */
export const CLASS = [[200, '#ee9a63', '200 以下'], [500, '#f8cf98', '200—500'], [1000, '#e3eba6', '500—1000'], [2000, '#86d0be', '1000—2000'], [1e9, '#2f9fe6', '2000 以上']];
export const classOf = (v) => CLASS.findIndex(([m]) => v < m);
/** 说出来的数：小的取整十，大的取整百 */
export const say = (v) => (v < 10 ? '不到 10' : v < 100 ? `约 ${Math.round(v / 10) * 10}` : v < 1000 ? `约 ${Math.round(v / 50) * 50}` : `约 ${Math.round(v / 100) * 100}`);

/** 五条线。land：沿线经过的陆地（经度从西到东），名字用来写在图上 */
export const ROUTES = {
  eq: { name: '赤道', lat: 0.5, from: -80.5, to: 141, land: [[-80.5, -50, '南美洲'], [9, 44, '非洲'], [98, 141, '太平洋西边的岛屿']] },
  pole: { name: '北极地区', lat: 75.5, from: -124, to: 151, land: [[-124, -79, '北美洲的岛屿'], [-59, -18, '格陵兰岛'], [54, 151, '亚欧大陆北边']] },
  south: { name: '南回归线', lat: -23.5, from: -70.5, to: 151.5, land: [[-71, -45, '南美洲'], [14, 36, '非洲'], [113, 152, '澳大利亚']] },
  north: { name: '北回归线', lat: 23.5, from: -110.5, to: 121.5, land: [[-111, -97, '北美洲'], [-17, 59, '非洲、阿拉伯半岛'], [68, 122, '亚洲']] },
  mid: { name: '北纬 45°', lat: 45.5, from: -1, to: 142, land: [[-1, 142, '亚欧大陆']] },
};
export const STEP = 2;
/** 这条线上的一串格子：[[经度, 毫米]…]，只要陆地 */
export function along(id) { const r = ROUTES[id], out = []; for (let lo = r.from; lo <= r.to + 1e-6; lo += STEP) { const v = mm(lo, r.lat); if (v !== null) out.push([lo, v]); } return out; }
const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);
/** 一段陆地的西头、东头（各取最靠边的 k 格平均；1 就是雨量器停在岸边时牌子上的数），和中间最少的地方 */
export function ends(id, [a, b], k = 1) { const s = along(id).filter(([x]) => x >= a && x <= b), v = s.map((x) => x[1]); return { west: mean(v.slice(0, k)), east: mean(v.slice(-k)), min: Math.min(...v), n: v.length }; }
export const share = (id, f) => { const v = along(id).map((x) => x[1]); return v.filter(f).length / v.length; };
/** 全球的格子：差不多一样大的面积一根（往两极去，经线靠拢，格子就隔得宽） */
export function world(step = 1.8) { const out = []; for (let la = -89; la < 85; la += step) { const n = Math.max(6, Math.round((360 / step) * Math.cos((la * Math.PI) / 180))); for (let i = 0; i < n; i++) { const lo = -180 + ((i + 0.5) * 360) / n, v = mm(lo, la); if (v !== null) out.push([lo, la, v]); } } return out; }
