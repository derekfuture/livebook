// 土壤形成的教学模型（纯计算，活页 soil.js 和核对脚本 tools/geo/soil_check.mjs 共用）。课本必修第一册 第 88–92 页，图 5.17 森林土壤剖面示意。
//
// 课本的话（第 91–92 页）：
//   岩石的风化产物，是土壤发育的物质基础，称为成土母质。
//   生物是影响土壤发育的最基本也是最活跃的因素，没有生物的作用，就不可能形成土壤。生物残体为土壤提供有机质。有机质在微生物作用下转化为腐殖质。
//   岩石风化的强度和速度与温度、降水量呈正相关，因此，湿热地区的土壤形成速度比干冷地区快得多。与干冷地区相比，湿热地区土壤化学风化作用和淋溶作用强，土壤黏粒比重高。
//   冷湿环境有利于土壤有机质积累，而干旱、高温地区土壤有机质积累少。亚马孙河流域因高温多雨，自然土壤失去热带雨林保护时，有机质快速分解，营养元素被淋溶。
//   土壤发育的时间越长，土壤层越厚，土层分化越明显。在自然状态下，形成 20 厘米厚可供耕作的土壤，一般需要 100—1000 年。
//
// 模型（教学示意：各层多厚、变得多快都是示意的数，只保证上面这些关系成立）——一处地方一开始只有成土母质（岩石风化出来的松散碎屑，下面是母岩），过了 t 年：
//   成土母质有多厚是给定的（各处一样），不随时间变：岩石风化成母质要比这里的一千多年长得多，这里不演。
//   腐殖质层：长出植被以后，每年落下来的枯枝落叶（湿热地区长得旺，多一些）变成腐殖质，同时每年分解掉一部分；分解得越慢（冷湿），积得越厚。
//     这里的植被画的是森林（课本图 5.17 是森林土壤）；冷湿地区森林下的腐殖质层只取到十几厘米——东北平原那种很厚的黑土层多发育在草原、草甸下面，这里不画。
//   淋溶层、淀积层：水往下渗，把上面的矿物质带到下面沉淀下来；雨越多、越热（湿热）越强、分得越快，要过几十年以后才看得出来。
//   没有植被（代表没有生物的作用）：一直只有成土母质，没有腐殖质，分不出土层——还不是土壤。
//   砍掉森林、开垦以后：落下来的有机质少了，翻耕、暴晒让分解加快；湿热地区的腐殖质很快所剩无几，冷湿地区要慢得多。

export const CLIMATES = {
  coldwet: { name: '冷湿', like: '', decay: 0.011, grow: 1, leach: 0.5, lag: 60, tau: 500 },
  hotwet: { name: '湿热', like: '像亚马孙河流域', decay: 0.04, grow: 1.6, leach: 1, lag: 40, tau: 280 },
  dryhot: { name: '干旱高温', like: '像荒漠边缘', decay: 0.03, grow: 0.22, leach: 0.1, lag: 100, tau: 900 },
};
export const VEGS = { forest: { name: '有植被' }, none: { name: '没有植被' } };
export const T_MAX = 1000;          // 核对时看到多少年
export const PARENT = 1.3;          // 成土母质多厚（米）：两处一样
export const LITTER = 0.0016;          // 冷湿地区的植被每年能变成多厚的腐殖质（米，示意）
export const TILL = 2.5, CROP = 0.15;          // 开垦以后：分解快到几倍；庄稼留在地里的有机质只有原来植被的几成

const grow = (x, tau) => (x <= 0 ? 0 : 1 - Math.exp(-x / tau));
/**
 * 一处地方的土壤剖面（各层厚度，米；从上往下）：climate、veg 是 CLIMATES、VEGS 里的名字，t 过了多少年，cleared 是哪一年砍掉森林开垦的（没砍是 null）。
 * 返回 { O 有机层, A 腐殖质层, E 淋溶层, B 淀积层, C 母质层, depth 母质的底有多深, soil 是不是土壤, humus 腐殖质层厚度（开垦以后是剩下的腐殖质相当于多厚）, tilled 开垦了没有 }
 */
export function profile({ climate = 'coldwet', veg = 'forest', t = 0, cleared = null } = {}) {
  const c = CLIMATES[climate], bio = veg === 'forest', tilled = bio && cleared != null && t >= cleared, te = tilled ? cleared : t;          // te：在植被下面发育了多少年
  if (!bio) return { O: 0, A: 0, E: 0, B: 0, C: PARENT, depth: PARENT, soil: false, humus: 0, tilled: false };
  const input = LITTER * c.grow, humusAt = (x) => (input / c.decay) * grow(x - 10, 1 / c.decay);          // 先得长出植被，才有枯枝落叶
  let A = humusAt(te);
  if (tilled) { const k = c.decay * TILL, rest = CROP * input / k; A = rest + (A - rest) * Math.exp(-k * (t - cleared)); }          // 开垦以后：腐殖质朝一个低得多的水平掉下去
  const diff = grow(te - c.lag, c.tau);          // 土层分化得多清楚：淋溶、淀积要几十年以后才看得出来
  const O = tilled ? 0 : Math.min(0.05, 0.012 + 0.5 * humusAt(te) * (c.decay < 0.02 ? 1 : 0.3)) * grow(te - 10, 25), E = 0.28 * c.leach * diff, B = 0.4 * c.leach * diff;
  return { O, A, E, B, C: PARENT - O - A - E - B, depth: PARENT, soil: A + E + B > 0.01, humus: A, tilled };
}
/** 土层（腐殖质层 + 淋溶层 + 淀积层）一共多厚 */
export const solum = (p) => p.A + p.E + p.B;
/** 多少年长出 20 厘米厚的土层；T_MAX 年里长不出来返回 null */
export const yearsTo20cm = (climate, veg = 'forest') => { for (let t = 10; t <= T_MAX; t += 10) if (solum(profile({ climate, veg, t })) >= 0.2) return t; return null; };
