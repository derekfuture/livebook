// 滑坡（和泥石流）的模型核对：node tools/geo/slide_check.mjs
// 模型在 src/lessons/kit/slide.js（教学示意：下滑力、抗滑力是相对值）。核对它说的和课本说的对得上：
//   1. 课本列的每一种原因（河流冲刷、地下水活动、地震、人类活动）和“岩体比较破碎、地势起伏较大”，都让稳定系数变小；
//   2. 干燥、没有地震时，哪种组合都不滑；单独一样不利条件不滑，几样凑在一起才滑；
//   3. 活页一打开的两面坡：连续下雨以后都不滑，右边（岩体破碎）已经接近 1；右边再加上河流冲刷或切坡修路就滑；
//   4. 没有地震时，下滑力就是坡体的重力沿滑动面向下的分力（重力 × sin 滑动面倾角）；两种坡的坡体一样重，坡缓的分出来的小；
//   5. 泥石流：课本的三个主要条件（地形陡峻、松散物质丰富、短时间内大量水流）凑齐，模型才算泥石流；缺一样是别的结果。
import { EDGE, ROCKS, TOES, SLOPES, WEIGHT, weight, pull, drive, resist, safety, slides, gully, RAINS } from '../../src/lessons/kit/slide.js';

let bad = 0;
const ok = (cond, msg) => { if (!cond) { bad++; console.log('✗ ' + msg); } else console.log('✓ ' + msg); };
const rocks = Object.keys(ROCKS), toes = Object.keys(TOES);

{ let mono = true;
  for (const rock of rocks) for (const toe of toes) for (const w of [0, 0.5, 1]) for (const quake of [false, true]) {
    const k = safety({ rock, toe, w, quake });
    if (rock === 'intact' && safety({ rock: 'broken', toe, w, quake }) >= k) mono = false;          // 岩体破碎
    if (toe === 'none' && (safety({ rock, toe: 'river', w, quake }) >= k || safety({ rock, toe: 'road', w, quake }) >= k)) mono = false;          // 河流冲刷、切坡修路
    if (w < 1 && safety({ rock, toe, w: 1, quake }) >= k) mono = false;          // 地下水
    if (!quake && safety({ rock, toe, w, quake: true }) >= k) mono = false;          // 地震
    if (safety({ rock, toe, w, quake, slope: 'gentle' }) <= k) mono = false;          // 地势起伏：坡缓的更稳
  }
  ok(mono, '岩体破碎、河流冲刷坡脚、切坡修路、地下水涨起来、地震、坡陡，每一样都让稳定系数变小'); }

{ const dry = rocks.every((rock) => toes.every((toe) => !slides({ rock, toe, w: 0 })));
  ok(dry, '干燥、没有地震时，哪种岩体、哪种坡脚都不滑');
  const single = [{ rock: 'broken' }, { toe: 'river' }, { toe: 'road' }, { w: 1 }, { quake: true }].every((s) => !slides({ rock: 'intact', toe: 'none', w: 0, ...s }));
  ok(single, '岩体完整、坡脚完好的坡，单独加一样不利条件都不滑');
  const combos = [[{ rock: 'broken', toe: 'river', w: 1 }, '岩体破碎 + 河流冲刷 + 地下水涨满'], [{ rock: 'broken', toe: 'road', w: 1 }, '岩体破碎 + 切坡修路 + 地下水涨满'], [{ rock: 'broken', toe: 'none', w: 1, quake: true }, '岩体破碎 + 地下水涨满 + 地震'], [{ rock: 'intact', toe: 'road', w: 1, quake: true }, '岩体完整 + 切坡修路 + 地下水涨满 + 地震']];
  for (const [s, name] of combos) ok(slides(s), `${name}：滑（稳定系数 ${safety(s).toFixed(2)}）`);
  ok(!slides({ rock: 'broken', toe: 'river', w: 1, slope: 'gentle' }) && slides({ rock: 'broken', toe: 'river', w: 1, slope: 'gentle', quake: true }) && Object.keys(SLOPES).length === 2, `同样岩体破碎、河流冲刷、地下水涨满：坡陡的滑，坡缓的不滑（${safety({ rock: 'broken', toe: 'river', w: 1, slope: 'gentle' }).toFixed(2)}），再加地震才滑`);
  ok(Math.abs(drive({ w: 0 }) - 100) < 1e-9 && resist({ rock: 'intact', toe: 'none', w: 0 }) === ROCKS.intact.hold, '下滑力以干燥时为 100；抗滑力从岩体的基数算起'); }

{ const same = ['steep', 'gentle'].every((slope) => [0, 0.5, 1].every((w) => Math.abs(drive({ slope, w }) - pull({ slope, w })) < 1e-9 && Math.abs(pull({ slope, w }) - weight({ w }) * Math.sin(SLOPES[slope].deg * Math.PI / 180)) < 1e-9));
  ok(same && weight({ w: 0 }) === WEIGHT && weight({ w: 1 }) > WEIGHT && pull({ slope: 'gentle' }) < pull({ slope: 'steep' }), `没有地震时，下滑力就是重力沿滑动面向下的分力（重力 × sin 倾角）：重力 ${WEIGHT.toFixed(0)}，坡陡（${SLOPES.steep.deg}°）分出 ${pull({ slope: 'steep' }).toFixed(0)}，坡缓（${SLOPES.gentle.deg}°）分出 ${pull({ slope: 'gentle' }).toFixed(0)}；地下水涨满重力变成 ${weight({ w: 1 }).toFixed(0)}`); }

{ const L = { rock: 'intact', toe: 'none', w: 1 }, R = { rock: 'broken', toe: 'none', w: 1 };
  ok(!slides(L) && !slides(R) && safety(R) < 1.1 && safety(L) > 1.3, `一打开的两面坡，连续下雨以后：左 ${safety(L).toFixed(2)}、右 ${safety(R).toFixed(2)}，都不滑，右边接近 1`);
  ok(slides({ ...R, toe: 'river' }) && slides({ ...R, toe: 'road' }) && !slides({ ...L, toe: 'river' }) && !slides({ ...L, toe: 'road' }), '右边（岩体破碎）再加河流冲刷或切坡修路就滑；左边（岩体完整）加了也不滑'); }

{ let only = true, names = new Set();
  for (const steep of [false, true]) for (const loose of [false, true]) for (const rain of Object.keys(RAINS)) { const g = gully({ steep, loose, rain }); names.add(g.name); if ((g.kind === 'debris') !== (steep && loose && rain === 'storm')) only = false; }
  ok(only, '泥石流：只有沟谷陡、松散物质多、短时暴雨三样凑齐才发生');
  ok(names.size === 6, `一条沟下雨以后一共有 ${names.size} 种结果：${[...names].join('、')}`); }

{ const g = resist({ slope: 'gentle' }) / resist({ slope: 'steep' });
  ok(g > 1 && g < Math.cos(24.9 * Math.PI / 180) / Math.cos(36.4 * Math.PI / 180), `坡缓的，重力压在滑动面上的那一份大，摩擦大一些：抗滑力是坡陡的 ${g.toFixed(2)} 倍（不超过全是摩擦时的倍数）`); }

{ const base = { rock: 'broken', slope: 'steep', toe: 'road' };          // “滑坡和泥石流”那一页的斜坡：坡脚修了路
  ok(!slides(base) && slides({ ...base, w: 1 }) && slides({ ...base, quake: true }), `对比页的斜坡（陡、破碎、切坡修路）：平时不滑（${safety(base).toFixed(2)}），下雨渗透了会滑（${safety({ ...base, w: 1 }).toFixed(2)}），不下雨只有地震也会滑（${safety({ ...base, quake: true }).toFixed(2)}）`);
  ok([{ slope: 'gentle' }, { rock: 'intact' }].every((q) => !slides({ ...base, ...q, w: 1 }) && !slides({ ...base, ...q, quake: true })), '对比页：换成平缓，或者换成岩体完整，下雨、地震都不滑'); }

{ const b = { rock: 'broken', hold: EDGE };          // “四种原因”用的那面坡
  ok(!slides(b), `四种原因：什么都没发生时不滑（${safety(b).toFixed(2)}）`);
  ok(slides({ ...b, toe: 'river' }) && slides({ ...b, toe: 'road' }) && slides({ ...b, w: 1 }) && slides({ ...b, quake: true }), `四种原因：每一种单独都能让它滑（河流 ${safety({ ...b, toe: 'river' }).toFixed(2)}、人类活动 ${safety({ ...b, toe: 'road' }).toFixed(2)}、地下水涨满 ${safety({ ...b, w: 1 }).toFixed(2)}、地震 ${safety({ ...b, quake: true }).toFixed(2)}）`);
  ok(safety({ ...b, toe: 'river', cut: 0 }) === safety(b) && safety({ ...b, toe: 'river', cut: 0.5 }) > safety({ ...b, toe: 'river' }), '四种原因：坡脚被掏掉、挖掉得越多，抗滑力越小'); }

console.log(bad ? `\n${bad} 项没过` : '\n全部通过');
process.exit(bad ? 1 : 0);
