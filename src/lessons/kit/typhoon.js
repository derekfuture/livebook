// 台风的教学模型（纯计算，活页和核对脚本 tools/geo/typhoon_check.mjs 共用）。
// 课本必修第一册 第 103 页：台风是在热带或副热带洋面上形成并强烈发展的大气旋涡，中心附近最大风力在 12 级以上；
// 成熟的台风由外围大风区、旋涡风雨区、台风眼三部分组成：外围大风区的风速从外向内增加；最强烈的降水在旋涡风雨区；台风眼无风、少云、干暖。
// 形成的条件和过程课本没有写，是补充：海水表面温度一般要在 26.5 ℃ 以上（中国气象数据网、美国国家飓风中心），
//   离赤道一般要 5 个纬度以上（地转偏向力在赤道为零，空气转不起来）；水汽凝结放热，使中心气压降低。
// 示意：大小不成比例（真的台风直径几百到上千千米，高只有十几千米；台风眼直径平均约 40 千米，这里画大了）；风速、气压取一次强台风的样子。
export const EYE = 0.0115, WALL = 0.02, RAINY = 0.075, OUTER = 0.135;          // 从中心往外：台风眼的边、风最大的地方（云墙）、旋涡风雨区的外边、外围大风区的外边（模型米）
export const VMAX = 45, PN = 1008, PC = 950;          // 最大风速（米/秒，14 级）、外围和中心的海平面气压（百帕）
export const COAST = -0.055, START = 0.07, END = -0.245, HOME = -0.108;          // 海岸线、台风形成的地方、最西推到哪里、你家（都是 x）
export const SST = { warm: 29, cool: 23 };
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** 形成到第几步（t：0–1）。sea：海水暖不暖；spin：在不在赤道上（赤道上没有地转偏向力） */
export function grow(t, { warm = true, equator = false } = {}) {
  const g = { vapor: sm(0, 0.12, t), tower: sm(0.1, 0.42, t), low: sm(0.26, 0.92, t), org: sm(0.42, 0.8, t), eye: sm(0.74, 0.95, t) };
  if (!warm) return { vapor: g.vapor * 0.25, tower: g.tower * 0.22, low: 0, org: 0, eye: 0 };
  if (equator) return { ...g, tower: g.tower * 0.72, low: g.low * 0.1, org: 0, eye: 0 };
  return g;
}
/** 形成的五步：[开始的时刻, 名字, 说明] */
export const STEPS = [
  [0.02, '海水蒸发', '暖海水大量蒸发，水汽进到空气里'],
  [0.16, '上升、凝结', '湿热空气上升，水汽凝结成云，放出热量'],
  [0.32, '气压降低', '空气变暖，中心气压降低，四周的空气流过来补充'],
  [0.5, '转起来', '受地转偏向力影响，流进来的空气向右偏，逆时针转起来'],
  [0.78, '长出台风眼', '越转越快，云围成云墙；中心空气下沉，云散开，成了台风眼'],
];
export const stepAt = (t) => STEPS.reduce((k, s, i) => (t >= s[0] ? i : k), -1);

/** 登陆以后：没有暖海水供给水汽，地面摩擦又大，越走越弱（只看中心在哪，推回海上就恢复） */
export const landing = (cx) => Math.exp(-Math.max(0, COAST - cx) / 0.2);
/** 离中心 r 处的风速（米/秒）；k 是强度 0–1 */
export function wind(r, k = 1) { r = Math.abs(r); return VMAX * k * (r < WALL ? (r / WALL) ** 3 : (WALL / r) ** 0.6) * (1 - sm(OUTER * 0.9, OUTER * 1.25, r)); }
/** 海平面气压（百帕）：外面高、中心低，越靠近云墙降得越急 */
export function pressure(r, k = 1) { r = Math.max(1e-4, Math.abs(r)); return PN - (PN - PC) * k * (1 - Math.exp(-((WALL / r) ** 1.2))); }
/** 降水强弱 0–1：台风眼里没有，云墙最强，往外变弱 */
export function rain(r, k = 1) { r = Math.abs(r); return k * sm(EYE * 0.8, WALL * 0.9, r) * (r < WALL * 1.6 ? 1 : 0.28 + 0.72 * Math.exp(-(r - WALL * 1.6) / 0.03)) * (1 - 0.8 * sm(RAINY * 0.9, RAINY * 1.15, r)) * (1 - sm(RAINY * 1.2, OUTER, r)); }
export const zone = (r) => { r = Math.abs(r); return r < EYE ? '台风眼' : r < RAINY ? '旋涡风雨区' : r < OUTER ? '外围大风区' : '还没影响到'; };
export const rainWord = (q) => (q > 0.5 ? '暴雨' : q > 0.26 ? '大雨' : q > 0.03 ? '阵雨' : '没有雨');
const BF = [0.3, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7, 37, 41.5, 46.2, 51, 56.1];          // 《风力等级》GB/T 28591—2012 各级风速的下限
export const beaufort = (v) => BF.filter((b) => v >= b - 1e-9).length;
/** 北半球近地面的风（x 东、n 北）：绕中心逆时针转，同时往里斜 20° */
export function windDir(dx, dn, spin = 1) { const r = Math.hypot(dx, dn) || 1, a = spin ? 20 * Math.PI / 180 : Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return [(-dn * c - dx * s) / r, (dx * c - dn * s) / r]; }
/** 风暴潮：台风登陆前后，海水往岸上涌（0–1） */
export const surge = (cx, k = 1) => k * Math.exp(-(((cx - COAST - 0.004) / 0.042) ** 2));
