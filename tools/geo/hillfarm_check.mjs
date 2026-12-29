// 千烟洲的立体农业：规则和画面用的地形，对着课本和资料核一遍。node tools/geo/hillfarm_check.mjs
import * as Q from '../../src/lessons/kit/hillfarm.js';
let bad = 0; const ok = (t, v, x = '') => { console.log(v ? '✓' : '✗', t, x); if (!v) bad++; };
const n = [0, 0, 0, 0, 0], h = [0, 0, 0, 0, 0]; let all = 0;
for (let i = 0; i <= 400; i++) for (let j = 0; j <= 230; j++) { const x = Q.XL + i / 1000, z = Q.ZB + j / 1000, k = Q.zoneAt(x, z); n[k]++; h[k] += Q.height(x, z); all++; }
const sh = n.map((v) => v / all), mh = h.map((v, i) => v / n[i]);
ok('五块地占的面积和规则里写的一致（差 3 个百分点以内）', sh.every((v, i) => Math.abs(v - Q.ZONES[i].share) < 0.03), sh.map((v) => v.toFixed(2)).join(' '));
ok('从上到下：丘顶 > 丘腰上部 > 缓坡 > 洼地 > 平地', mh.every((v, i) => !i || v < mh[i - 1]), mh.map((v) => v.toFixed(4)).join(' '));
const sl = [0, 0, 0], sn = [0, 0, 0]; for (let i = 1; i < 400; i++) for (let j = 1; j < 230; j++) { const x = Q.XL + i / 1000, z = Q.ZB + j / 1000, k = Q.zoneAt(x, z); if (k < 3) { sl[k] += Math.hypot((Q.height(x + 5e-4, z) - Q.height(x - 5e-4, z)) / 1e-3, (Q.height(x, z + 5e-4) - Q.height(x, z - 5e-4)) / 1e-3); sn[k]++; } }
const g = sl.map((v, i) => (Math.atan(v / sn[i]) * 180) / Math.PI); ok('画面里缓坡确实比上面缓', g[2] < g[1] && g[2] < g[0], g.map((v) => v.toFixed(0) + '°').join(' '));
const B = Q.BOOK; ok('照课本布局：五块地都好', Q.score(B) === 5); ok('照课本布局：泥沙大减', Q.percent(B) < 20, Q.percent(B).toFixed(1) + '%');
ok('开头的样子：没有一块好', Q.score(Q.START) === 0); ok('开头 = 100%', Math.abs(Q.percent(Q.START) - 100) < 1e-9);
const U = ['timber', 'bamboo', 'grass', 'fruit', 'rice', 'pond', 'wild'], best = []; const rec = (p) => { if (p.length === 5) { if (Q.score(p) === 5) best.push(p.join()); return; } U.forEach((u) => rec([...p, u])); }; rec([]);
ok('五块都好的，山上只能是林草、缓坡只能是果或草、洼地只能是塘、平地只能是稻', best.every((s) => { const p = s.split(','); return ['timber', 'bamboo', 'grass'].includes(p[0]) && ['timber', 'bamboo', 'grass'].includes(p[1]) && ['fruit', 'grass'].includes(p[2]) && p[3] === 'pond' && p[4] === 'rice'; }), best.length + ' 种：' + best.join(' | '));
ok('有塘、山上还荒着：塘会淤，田还是旱', Q.silted(['wild', 'wild', 'fruit', 'pond', 'rice']) && Q.result(['wild', 'wild', 'fruit', 'pond', 'rice'], 4).k === 'dry');
ok('山上有林、没有塘：田还是旱', Q.result(['timber', 'bamboo', 'fruit', 'wild', 'rice'], 4).k === 'dry');
ok('五块都好的，塘都没有淤', best.every((s) => !Q.silted(s.split(','))));
ok('平地挖塘：果树浇得到，平地那块不算好', Q.result(['timber', 'bamboo', 'fruit', 'wild', 'pond'], 2).k === 'good' && Q.result(['timber', 'bamboo', 'fruit', 'wild', 'pond'], 4).k === 'mid');
ok('山上种稻比荒着冲得更多', Q.percent(['rice', 'rice', 'wild', 'wild', 'rice']) > 100);
ok('实测顺序：裸地 > 柑橘园 > 草地 > 混交林', Q.PLOT.bare.t > Q.PLOT.orchard.t && Q.PLOT.orchard.t > Q.PLOT.grass.t && Q.PLOT.grass.t > Q.PLOT.forest.t);
process.exit(bad ? 1 : 0);
