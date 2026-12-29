// 寒潮的教学模型（必修第一册 第 104—105 页）。tools/geo/coldwave_check.mjs 核对。
// 课本的标准：气温 24 小时内下降 8 ℃ 及以上，而且当天最低气温降到 4 ℃ 及以下（国家标准《寒潮等级》GB/T 21987—2017 用的是日最低气温的降幅，另外还有 48 小时 10 ℃、72 小时 12 ℃ 两档；这里按课本的字面，同一钟点相比）。
// 数值是示意：按“攒得越久、堆得越厚越冷，冲得越远、降得越猛；一路南下，冷空气慢慢变暖”来定，不是哪一次实况。
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SRC = -0.09, KM = 11000, END = 96;          // 冷空气源地的南边（模型 x）；模型 1 米合多少千米；放出去以后看几小时
/** 三座城：x 是温度计立的地方（冷锋碰到它才开始降温），at 是城中心，north 是城最北边；平常的平均气温、冷空气最强时降多少度 */
export const CITY = [
  { key: 'n', name: '北边的城', x: -0.03, at: -0.042, north: -0.077, base: -1, max: 16 },
  { key: 'm', name: '中间的城', x: 0.064, at: 0.052, north: 0.017, base: 10, max: 16 },
  { key: 's', name: '南边的城', x: 0.162, at: 0.15, north: 0.115, base: 19, max: 12.7 },
];
export const DAY = 3.5;          // 一天里比平均气温高、低多少
/** 攒了 D 天，有多强（0—1） */
export const power = (D) => 1 - Math.exp(-D / 3);
export const source = (D) => ({ T: Math.round(-16 - 24 * power(D)), P: Math.round(1028 + 32 * power(D)) });
const REACH = [0.006, 0.008, 0.1, 0.112, 0.205, 0.212, 0.218, 0.223, 0.227, 0.231, 0.235];
export const reach = (D) => REACH[Math.max(0, Math.min(10, Math.round(D)))];          // 冷空气最远冲到哪里：要么越过一整座城，要么停在它北边，不停在城中间
export const speed = (D) => 35 + 15 * power(D);          // 千米/时
/** 放出去 t 小时，冷空气的前沿（冷锋）在哪 */
export const front = (t, D) => { const e = reach(D) - SRC, d = (speed(D) * t) / KM; return SRC + (d < e * 0.8 ? d : e * (1 - 0.2 * Math.exp(-(d - e * 0.8) / (e * 0.2)))); };
/** 冷锋什么时候到这座城（到不了是 Infinity） */
export const arrive = (c, D) => { const e = reach(D) - SRC, d = c.x - SRC; if (d >= e * 0.995) return Infinity; return ((d < e * 0.8 ? d : e * 0.8 - e * 0.2 * Math.log((1 - d / e) / 0.2)) * KM) / speed(D); };
export const drop = (c, D) => c.max * power(D);
/** 日平均的那条线；加上白天晚上的起伏就是当时的气温。t = 0 是第一天 14 时 */
export const mean = (c, t, D) => { const a = arrive(c, D); return c.base - (t > a ? drop(c, D) * (1 - Math.exp(-(t - a) / 4.5)) : 0); };
export const temp = (c, t, D) => mean(c, t, D) + DAY * Math.cos(((t % 24) / 24) * Math.PI * 2);
export const when = (t) => { const h = Math.floor(t + 14 + 1e-6); return `第 ${Math.floor(h / 24) + 1} 天 ${h % 24} 时`; };
/** 到 t 时为止：24 小时里最多降了多少（同一钟点相比，不把白天到夜里的降温算进来）、过锋以后的最低气温 */
export function judge(c, t, D) {
  const a = arrive(c, D); if (t < a) return { hit: false };
  let d24 = 0, min = 99; for (let q = a; q <= t + 1e-6; q += 0.5) { d24 = Math.max(d24, mean(c, q - 24, D) - mean(c, q, D)); min = Math.min(min, temp(c, q, D)); }
  const night = 12 + 24 * Math.ceil((a + 16 - 12) / 24);          // 冷锋到后 24 小时，而且过完一整夜（凌晨 2 时最冷），两条才都定下来
  return { hit: true, done: t >= Math.max(a + 24, night + 1), d24, min, ok1: d24 >= 8, ok2: min <= 4, cold: d24 >= 8 && min <= 4 };
}
/** 地面的高低：源地是高原，往南慢慢低下去 */
export const ground = (x) => 0.022 - 0.012 * sm(-0.13, 0.02, x);
/** 冷空气的厚度（模型米）：在源地堆成一堆；放出去以后，贴着地面往南冲，前沿陡、后面缓 */
export function thick(x, t, D) {
  const s = power(D), heap = (0.008 + 0.062 * s) * (1 - sm(-0.125, SRC, x)); if (t <= 0) return heap;
  const xf = front(t, D), k = sm(0, 40, t), h = (0.02 + 0.026 * s) * (1 - 0.35 * sm(0, 0.26, xf - SRC)), tongue = x < xf ? h * Math.pow(1 - Math.exp(-(xf - x) / 0.012), 0.7) * (0.72 + 0.28 * Math.exp(-(xf - x) / 0.05)) : 0;
  const rest = (0.008 + 0.062 * s) * (1 - 0.6 * k) * (1 - sm(-0.125 - 0.05 * k, SRC + 0.09 * k, x));          // 源地的那一堆慢慢塌下来、铺开
  return x < xf ? Math.pow(Math.pow(rest, 4) + Math.pow(tongue, 4), 0.25) : 0;
}
/** 某一处此刻多少度（城和城之间按比例过渡）：雨还是雪看它 */
const mix = (x, k) => { const [n, m, s] = CITY, [a, b] = x < m.x ? [n, m] : [m, s], u = Math.min(1, Math.max(0, (x - a.x) / (b.x - a.x))); return a[k] + (b[k] - a[k]) * u; };
export const local = (x, t, D) => temp({ x, base: mix(x, 'base'), max: mix(x, 'max') }, t, D);
export const settled = (x, D) => mix(x, 'base') - mix(x, 'max') * power(D);          // 过锋以后的日平均气温
