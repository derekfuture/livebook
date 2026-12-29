// 地震是怎么发生的：一块岩层，在三种地应力作用下慢慢弯、积累，超过限度突然断开、错位，放出地震波。
// 课本必修第一册 第 106 页：“地壳中的岩层在地应力的长期作用下，会发生倾斜或弯曲。当积累起来的地应力超过岩层所能承受的限度时，岩层便会突然发生断裂或错位，
// 使长期积聚起来的能量急剧地释放出来，并以地震波的形式向四周传播，使地面发生震动，称为地震。”
//
// 模型（教学示意，纯计算；核对脚本 tools/geo/stress_check.mjs）：
//   将要断开的面两侧，沿着这个面朝相反方向各挪 SLIP/2。断开以前两侧还连着，挪动从一侧到另一侧是平滑过渡的，岩层就弯了；
//   断开的一下，两侧各自弹直，过渡集中到断面上，变成错位。远离断面的地方，断开前后的位置不变（弹性回跳）。
//   挤压：断面斜着，上面那一侧（上盘）沿断面往上错，地块变短；拉张：上盘沿断面往下错，地块变长；水平错动：断面直立，两侧水平地朝相反方向错开。
export const L = 0.15, D = 0.072, H = 0.094, SLIP = 0.024, REACH = 0.13;          // 地块的半长、半宽、高；一次错开多少（放大了）；弯曲的范围
const rad = (d) => d * Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const TYPES = {
  press: { name: '挤压', dip: 40, slip: [Math.cos(rad(40)), Math.sin(rad(40)), 0], force: '两边往中间挤', bend: '两边往中间挤，岩层被挤弯，地块变短', broke: '断面上面的那一侧，沿着断面往上错' },
  pull: { name: '拉张', dip: 60, slip: [-Math.cos(rad(60)), -Math.sin(rad(60)), 0], force: '两边往外拉', bend: '两边往外拉，岩层被拉弯，地块变长', broke: '断面上面的那一侧，沿着断面往下错' },
  shear: { name: '水平错动', dip: 90, slip: [1, 0, 0], force: '前后两边受到方向相反的水平力', bend: '前后两边朝相反的方向错，地面上直的路被扭弯', broke: '前后两边水平地错开，直的路断成两截' },
};
/** 断面在高 y 处的 x（挤压、拉张）；断面左边的一侧就是断面上面的那一侧 */
export const faultX = (type, y) => (type === 'shear' ? 0 : (y - H / 2) / Math.tan(rad(TYPES[type].dip)));
/** 离断面多远：正的是断面左边（上盘）或前面那一侧 */
export const side = (type, x, y, z) => (type === 'shear' ? z : faultX(type, y) - x);
/** 还连着的时候，这一处跟着自己那一侧挪了几成（−1—1） */
export const bendShape = (type, d) => Math.sin(Math.PI / 2 * clamp(d / (type === 'shear' ? D : REACH), -1, 1));
/** 挪了多少：p 积累到限度的几成，k 断开了几成（0 还连着，1 完全弹直），s 是哪一侧（1 或 −1） */
export function move(type, x, y, z, p, k, s) {
  const f = bendShape(type, side(type, x, y, z)) * (1 - k) + s * k, a = SLIP / 2 * p * f, v = TYPES[type].slip;
  return [v[0] * a, v[1] * a, v[2] * a];
}
/** 这一处岩层弯得多厉害（0—1）：越靠近断面越厉害，断开以后放掉 */
export const strainAt = (type, d, p, k) => p * (1 - k) * Math.cos(Math.PI / 2 * clamp(d / (type === 'shear' ? D : REACH), -1, 1));
