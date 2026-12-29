// 滑坡和泥石流的教学模型（纯计算，活页 slide.js 和核对脚本 tools/geo/slide_check.mjs 共用）。课本必修第一册 第 108 页。
//
// 课本的话：
//   滑坡是山地斜坡上的岩体或土体，因河流冲刷、地下水活动、地震及人类活动等原因，在重力作用下，沿一定的滑动面整体下滑的现象。
//   岩体比较破碎、地势起伏较大的山地丘陵区以及工程建设频繁的地区，滑坡多发。
//   泥石流是山区沟谷中由暴雨或冰雪消融等激发的，含有大量泥沙、石块的特殊洪流。
//   地形陡峻、具有丰富的松散物质以及短时间内有大量水流是发生泥石流的主要条件。
//
// 滑坡（教学示意）：坡体稳不稳，看滑动面上两个力谁大——
//   下滑力：坡体的重力沿滑动面向下的分力（重力 × sin 滑动面倾角），坡越陡越大；雨水渗进去坡体变重，地震时再加上一股晃动的力。
//   抗滑力：滑动面上的摩擦和岩土自己的黏结，加上坡脚的支撑；岩体破碎的小，地下水多了变小，坡脚被河水冲掉或被挖掉变小。
//   下滑力超过抗滑力，坡体就沿滑动面整体下滑。工程上用“稳定系数”（抗滑力与下滑力之比）衡量，小于 1 就不稳；
//   滑坡勘查的国家标准《滑坡防治工程勘查规范》（GB/T 32864—2016）里专有“稳定状态分析”一章，滑动面以下不动的岩土体叫“滑床”。
//   这里的数是相对值（以干燥时坡体的下滑力为 100），各项大小是示意，只用来比较“哪些条件凑在一起坡会滑”，不是哪一面坡的计算。
// 泥石流（教学示意）：按课本说的三个主要条件判断——沟谷陡、松散物质丰富、短时间内大量水流，三样凑齐才算泥石流。
//   真实的情形更复杂：泥石流常和山洪一起来；雨下久了把土泡透，再来急雨也容易引发泥石流；松散物质也可以由雨中的崩塌、滑坡补上。

export const ROCKS = { intact: { name: '岩体完整', hold: 230 }, broken: { name: '岩体破碎', hold: 165 } };          // 干燥、坡脚完好时的抗滑力
export const TOES = { none: { name: '坡脚完好', keep: 1 }, river: { name: '河流冲刷坡脚', keep: 0.82 }, road: { name: '切坡修路', keep: 0.8 } };          // 坡脚的支撑还剩多少
const sinDeg = (d) => Math.sin(d * Math.PI / 180);
// 坡陡、坡缓：滑动面平均倾角多少度（和活页里画的两种坡一致）。同样重的坡体，重力沿滑动面向下的分力 = 重力 × sin 倾角，坡缓的小一些
export const SLOPES = { steep: { name: '坡陡', deg: 36.4, push: 1 }, gentle: { name: '坡缓', deg: 24.9, push: sinDeg(24.9) / sinDeg(36.4) } };
export const WEIGHT = 100 / sinDeg(36.4);          // 干燥时坡体的重力（相对值）：定成“坡陡时它沿滑动面向下的分力正好是 100”
export const WET_HEAVY = 0.12, WET_WEAK = 0.3, QUAKE_PUSH = 33;          // 地下水涨满时：坡体重了多少、滑动面弱了多少；地震添的那一股力

/** 坡体的重力：w 地下水涨到几成（0—1），雨水渗进去坡体变重 */
export const weight = ({ w = 0 } = {}) => WEIGHT * (1 + WET_HEAVY * w);
/** 下滑力里重力出的那一份：重力沿滑动面向下的分力 */
export const pull = ({ slope = 'steep', w = 0 } = {}) => weight({ w }) * sinDeg(SLOPES[slope].deg);
/** 下滑力：slope 坡陡还是坡缓，w 地下水涨到几成（0—1），quake 是不是正在地震 */
export const drive = ({ slope = 'steep', w = 0, quake = false } = {}) => (100 * (1 + WET_HEAVY * w) + (quake ? QUAKE_PUSH : 0)) * SLOPES[slope].push;
/** 抗滑力：滑动面最多能提供的阻力。没滑的时候，实际顶着的力只和下滑力一样大 */
// 重力压在滑动面上的那一份（重力 × cos 倾角）越大，摩擦越大：坡缓的摩擦大一些。抗滑力里摩擦占多少取 RUB（示意），其余是岩土自己的黏结
const cosDeg = (d) => Math.cos(d * Math.PI / 180);
export const RUB = 0.6, grip = (slope = 'steep') => 1 + RUB * (cosDeg(SLOPES[slope].deg) / cosDeg(SLOPES.steep.deg) - 1);
export const resist = ({ rock = 'intact', slope = 'steep', toe = 'none', w = 0, cut = 1, hold = ROCKS[rock].hold } = {}) => hold * grip(slope) * (1 - WET_WEAK * w) * (1 - (1 - TOES[toe].keep) * cut);          // cut：坡脚被冲掉、挖掉了几成；hold：这面坡自己的基数
/** “四种原因”用的那面坡：岩体破碎，本来就快撑不住了，单独一种原因就能让它滑（示意） */
export const EDGE = 121;
/** 稳定系数 = 抗滑力 ÷ 下滑力 */
export const safety = (s) => resist(s) / drive(s);
export const slides = (s) => safety(s) < 1;

export const RAINS = { none: { name: '不下雨' }, drizzle: { name: '连绵小雨' }, storm: { name: '短时暴雨' } };
/** 一条沟下雨以后发生什么：steep 沟谷陡不陡，loose 沟里松散物质多不多，rain 是 RAINS 里的一种 */
export const gully = ({ steep = false, loose = false, rain = 'none' } = {}) => {
  if (rain === 'none') return { kind: 'dry', name: '没有水流', why: '没有下雨' };
  if (rain === 'drizzle') return { kind: 'stream', name: '溪水略涨', why: '雨下得慢，水一边下一边渗、一边流走，一时聚不起大量水流' };
  if (steep && loose) return { kind: 'debris', name: '泥石流', why: '沟谷陡、松散物质多、短时间内大量水流，三个主要条件凑齐：水裹着泥沙、石块冲下来' };
  if (steep) return { kind: 'flood', name: '山洪', why: '沟谷陡、水来得急，但沟里没有多少泥沙、石块可带，冲下来的主要是水；山洪来得急，同样会冲毁房屋、淹没农田' };
  if (loose) return { kind: 'muddy', name: '浑水流下', why: '沟谷平缓，水流得慢，带得动泥沙，带不动大量石块' };
  return { kind: 'rise', name: '沟水上涨', why: '沟谷平缓、沟里也没有多少松散物质，沟里的水涨了' };
};
