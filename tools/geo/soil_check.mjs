// 土壤活页的模型核对：node tools/geo/soil_check.mjs
// 模型在 src/lessons/kit/soil.js（教学示意：各层多厚、变得多快是示意的数）。核对课本第 91–92 页的几句话在模型里都成立：
//   1. 没有生物的作用，就不可能形成土壤（这里用“没有植被”代表）；
//   2. 湿热地区的土壤形成得比冷湿地区快，淋溶作用强；干旱高温的地方 1000 年里长不出 20 厘米厚的土层；
//   3. 冷湿环境有利于土壤有机质积累，干旱、高温地区土壤有机质积累少；
//   4. 土壤发育的时间越长，土壤层越厚，土层分化越明显；形成 20 厘米厚的土壤一般需要 100—1000 年；
//   5. 先后：先有腐殖质，淋溶层、淀积层要几十年以后才出现；
//   6. 高温多雨的地方失去森林保护时，有机质快速分解（比冷湿的地方快得多）；
//   7. 各层厚度不为负，从有机层到母质层加起来正好是成土母质的厚度（到活页能拖到的 1200 年都查）。
import { CLIMATES, T_MAX, PARENT, profile, solum, yearsTo20cm } from '../../src/lessons/kit/soil.js';

let bad = 0;
const ok = (cond, msg) => { if (!cond) { bad++; console.log('✗ ' + msg); } else console.log('✓ ' + msg); };
const cm = (x) => (x * 100).toFixed(1);
const P = (climate, t, extra = {}) => profile({ climate, t, ...extra });

ok(Object.keys(CLIMATES).every((c) => [100, 500, 1200].every((t) => { const p = P(c, t, { veg: 'none' }); return !p.soil && p.O === 0 && p.A === 0 && p.E === 0 && p.B === 0 && p.C === PARENT; })), '没有植被：一直只有成土母质，没有腐殖质层、淋溶层、淀积层，不算土壤');
{ const a = yearsTo20cm('coldwet'), b = yearsTo20cm('hotwet'), c = yearsTo20cm('dryhot'); ok(a >= 100 && a <= 1000 && b >= 100 && b <= 1000 && a >= 1.5 * b && c === null, `长出 20 厘米厚的土层：湿热 ${b} 年，冷湿 ${a} 年（课本：一般 100—1000 年；湿热比冷湿快）；干旱高温 ${T_MAX} 年里长不出来`); }
ok([300, 600, 1000].every((t) => P('hotwet', t).E > P('coldwet', t).E && P('hotwet', t).B > P('coldwet', t).B && P('coldwet', t).B > P('dryhot', t).B), `淋溶、淀积：湿热最强（600 年淀积层：湿热 ${cm(P('hotwet', 600).B)}、冷湿 ${cm(P('coldwet', 600).B)}、干旱高温 ${cm(P('dryhot', 600).B)} 厘米）`);
ok([300, 600, 1000].every((t) => P('coldwet', t).A > 1.8 * P('hotwet', t).A && P('hotwet', t).A > 2 * P('dryhot', t).A), `腐殖质：冷湿积得最厚，干旱高温最少（600 年：冷湿 ${cm(P('coldwet', 600).A)}、湿热 ${cm(P('hotwet', 600).A)}、干旱高温 ${cm(P('dryhot', 600).A)} 厘米）`);
{ let mono = true; for (const c of Object.keys(CLIMATES)) for (let t = 0; t < 1200; t += 10) { const a = P(c, t), b = P(c, t + 10); if (solum(b) < solum(a) - 1e-9 || b.A < a.A - 1e-9 || b.E < a.E - 1e-9 || b.B < a.B - 1e-9) mono = false; } ok(mono, '时间越长，土层越厚，淋溶层和淀积层越分明（查到 1200 年）'); }
ok(Object.keys(CLIMATES).every((c) => P(c, 10).A === 0 && P(c, 30).A > 0 && P(c, 30).E === 0 && P(c, 30).B === 0 && P(c, CLIMATES[c].lag + 40).E > 0), '先后：开头十年没有腐殖质；30 年时有了腐殖质，淋溶层、淀积层还没有；再过几十年才分出来');
{ const left = (c, dt) => P(c, 600 + dt, { cleared: 600 }).A / P(c, 600).A;
  ok(left('hotwet', 10) < 0.5 && left('hotwet', 20) < 0.25 && left('coldwet', 20) > 2.5 * left('hotwet', 20) && left('coldwet', 100) < 0.4, `砍掉森林、开垦以后腐殖质还剩：湿热 10 年 ${(left('hotwet', 10) * 100).toFixed(0)}%、20 年 ${(left('hotwet', 20) * 100).toFixed(0)}%；冷湿 20 年 ${(left('coldwet', 20) * 100).toFixed(0)}%、100 年 ${(left('coldwet', 100) * 100).toFixed(0)}%`);
  let down = true; for (const c of ['coldwet', 'hotwet']) for (let dt = 0; dt < 200; dt += 5) if (left(c, dt + 5) > left(c, dt) + 1e-9) down = false; ok(down, '开垦以后腐殖质一直在减少，不会自己涨回去'); }
{ let fine = true; for (const c of Object.keys(CLIMATES)) for (const veg of ['forest', 'none']) for (let t = 0; t <= 1200; t += 10) for (const cleared of [null, 300]) { const p = profile({ climate: c, veg, t, cleared }); if ([p.O, p.A, p.E, p.B, p.C].some((x) => !(x >= -1e-9)) || (!p.tilled && Math.abs(p.O + p.A + p.E + p.B + p.C - PARENT) > 1e-9) || p.C < 0.3) fine = false; } ok(fine, `各层厚度不为负；有机层到母质层加起来是成土母质的厚度（${PARENT} 米）；母质层始终剩下 30 厘米以上`); }

console.log(bad ? `\n${bad} 项没过` : '\n全部通过');
process.exit(bad ? 1 : 0);
