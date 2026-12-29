// 秦岭—淮河的教学模型（八年级下册 第 4—6 页）。tools/geo/qinling_check.mjs 核对。
// 一块示意的地：x 从北（负）到南（正），z 从西（负）到东（正）。这套坐标的“东 × 北”朝下，是镜像的，所以活页里整块地左右翻一次再放上去：看上去左南右北、远处是西、近处是东，和真的地图转过来一致。西边是秦岭（北坡陡、南坡缓），往东低下去，接着是没有山的平原和淮河。
// 课本给的是：1 月平均气温 0 ℃、年降水量 800 毫米两条线大致都沿秦岭—淮河。村子的数是示意（参考西安一带、汉中的多年平均：1 月约 −1—0 ℃ 和 3 ℃，全年约 500—690 和 810 毫米）。
// “秦岭变低”是假想的：没有山挡，气温、降水还是从南往北慢慢变，只是不再在山这里一下子差很多。
export const XL = -0.2, XR = 0.2, ZB = -0.125, ZF = 0.125, FLAT = 0.02, TOP = 0.068;
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** 从西到东，山还有多高（1—0） */
export const wall = (z) => 1 - sm(-0.005, 0.072, z);
/** 界线（山脊、淮河）在哪个 x */
export const lineX = (z) => 0.004 + 0.014 * sm(0.0, 0.11, z) + 0.004 * Math.sin(z * 60);
/** 山体的高低（没压低的时候） */
export function ridge(x, z) {
  const d = x - lineX(z), w = wall(z); if (w <= 0) return 0;
  const p = d < 0 ? Math.max(0, 1 + d / 0.044) : Math.max(0, 1 - d / 0.075), s = Math.pow(p, d < 0 ? 1.05 : 1.35);          // 北坡陡、南坡缓
  const peak = 0.84 + 0.1 * Math.cos((z + 0.085) * 105) + 0.06 * Math.cos((z + 0.03) * 47), spur = 1 - 0.3 * Math.pow(0.5 + 0.5 * Math.cos(z * 235 + (d < 0 ? 1 : 0) + 14 * d), 2) * sm(0, 0.02, Math.abs(d)) * sm(0, 0.35, p);
  return TOP * w * peak * s * spur * (1 + 0.05 * Math.sin(x * 260 + z * 190));
}
export const RN = -0.092, RS = 0.112;          // 北边、南边各一条河
export const riverN = (z) => RN + 0.006 * Math.sin(z * 34), riverS = (z) => RS + 0.007 * Math.sin(z * 30 + 1), huai = (z) => lineX(z);
export const HUAI0 = 0.066;          // 淮河从这里往东流
/** 平地的高低：河道挖下去一点 */
export const plain = (x, z) => { const r = (d, w, k) => k * Math.exp(-((d / w) ** 4)); return FLAT + 0.0005 * Math.sin(x * 80) * Math.sin(z * 70) - r(x - riverN(z), 0.0065, 0.0035) - r(x - riverS(z), 0.0075, 0.0035) - r(x - huai(z), 0.006, 0.0035) * sm(HUAI0 - 0.002, HUAI0 + 0.034, z); };
export const height = (x, z, h = 1) => plain(x, z) + ridge(x, z) * h;
/** 1 月平均气温（℃）、年降水量（毫米）；h 是秦岭还有几成高 */
const step = (x, z, h) => wall(z) * h * Math.tanh((x - lineX(z)) / 0.018);
export const temp = (x, z, h = 1) => 0.1 + 9 * (x - lineX(z)) + 1.2 * step(x, z, h);
export const rain = (x, z, h = 1) => 798 + 400 * (x - lineX(z)) + 85 * step(x, z, h);
export const VN = [-0.066, -0.05], VS = [0.082, -0.05];          // 北村、南村
