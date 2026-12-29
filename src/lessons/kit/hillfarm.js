// 千烟洲那样的红壤丘陵：地形、五块地、五种用法，过一年春雨和伏秋旱会怎样。
// 实测：江西泰和县老虎山径流小区，坡度 8°，2019—2020 年平均（顾朝军等，《中国水土保持科学》2022 年第 4 期，表 5）。画面里的多少是按下面的规则算的示意。
export const PLOT = { bare: { name: '裸地', t: 3987.9, mm: 605.2 }, orchard: { name: '柑橘园', t: 1655.6, mm: 434.8 }, grass: { name: '草地', t: 597.0, mm: 244.6 }, forest: { name: '混交林', t: 73.6, mm: 181.6 } };
export const XL = -0.2, XR = 0.2, ZB = -0.115, ZF = 0.115, DAM = -0.012, HALF = 0.034;
export const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mid = (z) => 0.05 + 0.008 * Math.sin(z * 22 + 0.5);                       // 沟谷的中线
export const floor = (z) => 0.013 + 0.011 * (1 - sm(-0.1, 0.1, z));                    // 沟底，后面高、前面低
export function up(x, z) {                                                             // 比沟底高多少
  const d = x - mid(z), w = Math.abs(d) - HALF; if (w <= 0) return 0;
  const L = d < 0, top = L ? 0.06 : 0.0285, far = L ? 0.142 : 0.09, k = L ? 1 : 0.72, wob = 1 + 0.06 * Math.sin(z * 31 + x * 17) + 0.04 * Math.sin(z * 57 - x * 23);
  return (0.19 * Math.min(w, 0.075) * sm(-0.012, 0.012, w) + (top - 0.014) * sm(0.05 * k, far, w)) * wob * (1 - 0.18 * (z / 0.115) ** 2) * (1 - 0.18 * sm(far, far + 0.05, w));
}
export const height = (x, z) => floor(z) + up(x, z);
export const ZONES = [
  { id: 'top', name: '丘顶', deg: 20, share: 0.32, say: '坡陡、土薄，水也上不来' },
  { id: 'steep', name: '丘腰上部', deg: 18, share: 0.22, say: '坡也陡，土不厚' },
  { id: 'gentle', name: '缓坡', deg: 8, share: 0.26, say: '坡缓，土层厚一些' },
  { id: 'hollow', name: '丘间洼地', deg: 1, share: 0.09, say: '两边山坡的水都流到这里' },
  { id: 'flat', name: '沟谷平地', deg: 1, share: 0.11, say: '平坦，土层厚，挨着水' },
];
export const B1 = 0.034, B2 = 0.0135, B3 = 0.0009;                                    // 按高低分层
export const zoneAt = (x, z) => { const u = up(x, z); return u > B1 ? 0 : u > B2 ? 1 : u > B3 ? 2 : z < DAM ? 3 : 4; };
export const USES = {
  wild: { name: '荒草坡' }, timber: { name: '用材林' }, bamboo: { name: '毛竹和经济林' }, fruit: { name: '果树' }, grass: { name: '人工草地' }, rice: { name: '水稻' }, pond: { name: '鱼塘' },
};
export const START = ['wild', 'wild', 'wild', 'wild', 'rice'], BOOK = ['timber', 'bamboo', 'fruit', 'pond', 'rice'];
// 地面护得怎么样：裸地 = 1。果树、草、林照实测的比例；荒草坡稀稀拉拉、还有冲沟，取在裸地和果园之间；坡上种水稻要年年翻地，没修梯田时当裸地算
const rel = (k) => PLOT[k].t / PLOT.bare.t;
export const COVER = { wild: 0.7, timber: rel('forest'), bamboo: rel('forest') * 2, fruit: rel('orchard'), grass: rel('grass'), rice: 1, pond: 0 };
const steep = (deg) => { const s = Math.sin((deg * Math.PI) / 180); return deg < 5.14 ? 10.8 * s + 0.03 : 16.8 * s - 0.5; };          // 坡度因子：通用土壤流失方程（RUSLE）
export const loss = (z, use) => (z >= 3 ? 0 : (use === 'pond' ? 0.7 : COVER[use]) * steep(ZONES[z].deg) * ZONES[z].share);          // 坡上挖塘存不住水，坡面照旧
export const total = (plan) => plan.reduce((a, u, z) => a + loss(z, u), 0);
export const percent = (plan) => (100 * total(plan)) / total(START);                   // 和开头比，冲下来的泥沙还剩百分之几
export const works = (plan) => plan[3] === 'pond' || plan[4] === 'pond';               // 塘只有挖在低处，才有别处的水流进来、存得住
export const silted = (plan) => percent(plan) > 45;                                    // 山上冲下来的泥多，塘会淤浅
export const watered = (plan) => works(plan) && !silted(plan);
// 每块地过完一年：good 好、dry 旱了、wash 冲坏了、drown 泡在水里、empty 存不住水、none 没收成；why 是对学生说的话
export function result(plan, z) {
  const u = plan[z], slope = z < 3, w = watered(plan);
  if (u === 'wild') return { k: 'none', why: slope ? '草又稀又矮，雨一冲，红土就往下走' : '荒着，水来了又流走' };
  if (u === 'pond') return z === 3 ? (silted(plan) ? { k: 'silt', why: '山上冲下来的泥把塘淤浅了，存的水不够用' } : { k: 'good', why: '雨季蓄满，能养鱼，旱季能浇地' }) : z === 4 ? { k: 'mid', why: '存得住水，可是占了最平、最好种粮的地' } : { k: 'empty', why: '在坡上，没有别处的水汇过来，旱季一到就干了' };
  if (u === 'rice') return slope ? { k: 'wash', why: '坡上没有修梯田，存不住水，翻松的土被雨冲走' } : z === 3 ? { k: 'mid', why: '雨季两边的水都灌进来，容易淹；这里低，本来最适合挖塘蓄水' } : w ? { k: 'good', why: '地平土厚，伏秋旱的时候有塘水浇' } : { k: 'dry', why: '雨季不缺水，伏旱一来，没有水浇' };
  if (u === 'fruit') return z === 2 ? (w ? { k: 'good', why: '坡缓土厚，伏秋旱的时候有塘水浇' } : { k: 'dry', why: '果子正要长大，偏偏遇上伏秋旱，没有水浇' }) : slope ? { k: 'dry', why: '坡陡土薄，水提不上来；果树下面地面空，土还在流失' } : { k: 'drown', why: '低洼积水，果树的根怕泡' };
  if (z === 2 && u !== 'grass') return { k: 'mid', why: '护得住土，可是这里坡缓土厚，能种果树；种林要等很多年才有收入' };
  if (u === 'grass') return slope ? { k: 'good', why: '草种得密，护得住土，割下来能喂牛羊' } : { k: 'mid', why: '能长，可是占了能种粮、能蓄水的地方' };
  return slope ? { k: 'good', why: u === 'timber' ? '不用浇，树冠和落叶护住了红土' : '不用浇，根系抓住了土' } : { k: 'mid', why: '能长，可是占了能种粮、能蓄水的地方' };
}
export const score = (plan) => plan.filter((_, z) => result(plan, z).k === 'good').length;
