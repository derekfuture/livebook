// 洪涝的教学模型（必修第一册 第 100—101 页）。tools/geo/flood_check.mjs 核对。
// 两场雨都按课本的数：望谟 2 小时超过 300 毫米（只下在山里）；武汉一周累计超过 580 毫米（全流域都下）。
// 雨水一路汇到河里：山里坡陡、路短，几个小时就流走；大江的流域大、坡缓，要好多天。水位、流速、积水是按这个道理算的示意数，不是实测。
export const DT = 0.25, DIKE = 6.9, BANK = 3.4, LOW = 2.3;          // 一步 0.25 小时；江面比平时高多少米就漫过大堤、漫过农田那边的低岸、高过城里的低地
export const LEN = (k) => (k === 'flash' ? 24 : 16 * 24);          // 看多久（小时）
export const rainAt = (k, D, t) => (k === 'flash' ? (t < 2 ? 150 : 0) : t < D * 24 ? (580 / 168) * (1 + 0.35 * Math.sin((t / 24) * Math.PI * 2)) : 0);          // 毫米/时
const cache = new Map();
/** 一场雨从头算到尾：山溪水位、大江水位、城里低地积水（米，都是比平时高多少）、山溪流速（米/秒） */
export function solve(k, D = 7) {
  const key = k + D; if (cache.has(key)) return cache.get(key);
  const n = LEN(k) / DT, mt = [], pl = [], city = [], v = []; let a = 0, b = 0, c = 0, d = 0, V = 0, over = -1, lv = 0;
  for (let i = 0; i <= n; i++) {
    const t = i * DT, r = rainAt(k, D, t), basin = k === 'flash' ? r * 0.02 : r;
    mt.push(0.42 * Math.pow(b * 0.7, 0.6)); pl.push(4.75 * Math.pow(d * 0.7, 0.6)); v.push(1 + 1.4 * Math.pow(mt[i], 0.67));
    const free = pl[i] < LOW; V = Math.max(0, V + ((k === 'flash' ? 0 : r) - 1.6 - (free ? 3 : 0)) * DT);          // 城里：雨水 − 水泵抽走的 −（江面低的时候）自己流进江里的
    if (pl[i] > DIKE && over < 0) over = t; if (over >= 0) lv += ((pl[i] - LOW) * (pl[i] > DIKE - 0.4 ? 1 : 0) - lv) * (pl[i] > DIKE - 0.4 ? DT / 12 : DT / 160);          // 漫过大堤：江水往城里灌
    city.push(Math.max((V / 1000) * 5, lv));
    for (let j = 0; j < 5; j++) { const s = DT / 5; a += ((r - a) / 0.7) * s; b += ((a - b) / 0.7) * s; } c += ((basin - c) / 90) * DT; d += ((c - d) / 90) * DT;
  }
  const o = { k, D, mt, pl, city, v, over, rainEnd: k === 'flash' ? 2 : D * 24 }; cache.set(key, o); return o;
}
export const at = (arr, t) => { const x = Math.min(arr.length - 1, Math.max(0, t / DT)), i = Math.floor(x); return arr[i] + (arr[Math.min(arr.length - 1, i + 1)] - arr[i]) * (x - i); };
/** 一处地方（level(t)：那里的水面比平时高多少米；up：地面比平时水面高多少米）：最深多少、什么时候淹、淹了多久 */
export function wet(arr, up, end = Infinity) { let max = 0, from = -1, hrs = 0; for (let i = 0; i < arr.length && i * DT <= end; i++) { const d = arr[i] - up; if (d > 0.15) { if (from < 0) from = i * DT; hrs += DT; } if (d > max) max = d; } return { max, from, hrs }; }
