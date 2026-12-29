// 影响气候的主要因素：一块从海边到内陆的地。三样能改：纬度、山的高低、气象站的位置（离海远近、海拔）。
// 示意：走向照课本（纬度低气温高；距海近降水多、气温变化小；每升高 100 米约降 0.6 ℃；迎风坡多雨、背风坡少雨），数不是某个真实地方的实测。
export const XL = -0.2, XR = 0.2, ZB = -0.11, ZF = 0.11, SHORE = -0.122, KM = 2500, PEAK = 0.035, M = 0.018 / 1000;          // 陆地从海边到最里面算 2500 千米；M：1 米画多高
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const inland = (x) => Math.min(1, Math.max(0, (x - SHORE) / (XR - SHORE)));          // 0 海边，1 最里面
export const shoreX = (z) => SHORE + 0.006 * Math.sin(z * 34 + 1) + 0.003 * Math.sin(z * 83);
/** 平地的高低（画面单位） */
export const base = (x, z) => 0.0135 + 0.004 * sm(0, 0.12, x - shoreX(z)) - 0.012 * sm(0.004, -0.03, x - shoreX(z)) + 0.0006 * Math.sin(x * 70 + z * 40) * sm(0.01, 0.05, x - shoreX(z));
/** 山的样子，0—1（乘上山高就是海拔）：一道南北向的山脉，横在海和内陆中间 */
export function ridge(x, z) {
  const c = PEAK + 0.008 * Math.sin(z * 21 + 0.6), d = Math.abs(x - c) / (x < c ? 0.075 : 0.062); if (d >= 1) return 0;
  const crest = 0.86 + 0.14 * Math.sin(z * 47 + 1.2) * Math.sin(z * 19 + 0.3), spur = 1 - 0.20 * Math.pow(0.5 + 0.5 * Math.sin(z * 105 + 6 * d), 2) * sm(0, 0.35, d) * sm(1, 0.6, d);
  return Math.pow(1 - d, 1.25) * crest * spur;
}
export const alt = (x, z, H) => H * ridge(x, z);          // 海拔（米）
export const lee = (x, z) => sm(-0.004, 0.028, x - (PEAK + 0.008 * Math.sin(z * 21 + 0.6)));          // 0 迎风坡一边，1 背风坡一边
/** 各月气温（℃），mon：0 = 1 月 */
export const mean = (lat) => 27 - 0.0075 * lat * lat, swing = (lat, d) => { const k = sm(55, 75, lat); return lat * (0.12 + 0.3 * d) * (1 - k) + (12 + 3 * d) * k; };          // 极地的夏天也热不起来
export const temp = (mon, lat, d, h) => mean(lat) - 0.006 * h - swing(lat, d) * Math.cos((mon * Math.PI) / 6);
/** 年降水量（毫米）：离海越远越少；湿润的风翻山，迎风坡多、背风坡少 */
export const lift = (H) => Math.min(1, H / 2500);
export function rain(lat, x, z, H) { const r = ridge(x, z), w = lift(H); return 1900 * Math.exp(-((lat / 52) ** 2)) * Math.exp(-1.9 * inland(x)) * (1 + 1.4 * w * sm(0, 0.35, r) * (1 - lee(x, z))) * (1 - 0.75 * w * lee(x, z)); }
export const rainOf = (mon, lat, x, z, H) => (rain(lat, x, z, H) / 12) * (1 - (0.1 + 0.6 * inland(x)) * sm(5, 30, lat) * Math.cos((mon * Math.PI) / 6));
/** 一个气象站的十二个月 */
export function station(lat, x, z, H) { const d = inland(x), h = alt(x, z, H), T = [], P = []; for (let m = 0; m < 12; m++) { T.push(temp(m, lat, d, h)); P.push(rainOf(m, lat, x, z, H)); } const hot = Math.max(...T), cold = Math.min(...T); return { T, P, h, d, hot, cold, range: hot - cold, avg: T.reduce((a, b) => a + b) / 12, year: P.reduce((a, b) => a + b), lee: lee(x, z), slope: ridge(x, z) > 0.06 }; }
export const zone = (lat) => (lat < 23.5 ? '热带' : lat < 66.5 ? '温带' : '寒带');
/** 同一套算式的着色器版本（画面和曲线用的是同一套数；climate_check 核对两边写得一样） */
export const GLSL = `
float Rmean(float lat){ return 27.0 - 0.0075 * lat * lat; }
float Rrain(float lat, float d, float r, float le, float H){ float w = min(1.0, H / 2500.0); return 1900.0 * exp(-pow(lat / 52.0, 2.0)) * exp(-1.9 * d) * (1.0 + 1.4 * w * smoothstep(0.0, 0.35, r) * (1.0 - le)) * (1.0 - 0.75 * w * le); }`;
