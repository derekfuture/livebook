// 核对“大陆漂移”的数据和活页里写的话：node tools/geo/drift_check.mjs
import fs from 'fs';
import * as K from '../../src/lessons/kit/drift.js';
let bad = 0; const ok = (n, v, note = '') => { console.log(`${v ? '✓' : '✗'} ${n}${note ? `（${note}）` : ''}`); if (!v) bad++; };
const inside = (g, x, y) => { let c = false; for (const r of K.LINES[g]) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
for (const [n, x, y] of [['台湾岛', 121, 23.7], ['海南岛', 109.7, 19.2], ['北京', 116.4, 39.9]]) ok(`${n}和亚欧大陆是同一块`, inside('EUR', x, y));
for (const g of K.IDS) { const q = K.pose(g, 0); ok(`${g} 今天在今天的位置`, q.angleTo(q.clone().identity()) < 1e-3); }
const w = K.width, a = w(0), r = (a * 1e5) / 120e6;
ok('2 亿年前，南美洲和非洲连在一起', w(200) < 20 && w(140) < 60, `${w(200).toFixed(0)}、${w(140).toFixed(0)} 千米`);
ok('约 1.2 亿年前以后越来越宽', w(120) < 300 && [110, 100, 80, 65, 50, 30, 10, 0].every((t, i, l) => !i || w(t) > w(l[i - 1])), `1.2 亿年前 ${w(120).toFixed(0)} 千米`);
ok('6500 万年前约是现在的一半', Math.abs(w(65) / a - 0.5) < 0.06, `${w(65).toFixed(0)} / ${a.toFixed(0)}`);
ok('平均每年约 4 厘米', Math.round(r) === 4, r.toFixed(2));
ok('北美洲比南美洲先和非洲分开', K.widthN(150) > 1000 && w(150) < 20, `1.5 亿年前：北 ${K.widthN(150).toFixed(0)}，南 ${w(150).toFixed(0)}`);
const ind = (t) => K.lonlat(K.V(78, 22).applyQuaternion(K.pose('IND', t)))[1], tib = (t) => K.dist(K.V(77, 30).applyQuaternion(K.pose('IND', t)), K.V(85, 31).applyQuaternion(K.pose('EUR', t)));
ok('印度半岛从南半球往北漂', ind(100) < -30 && ind(65) < -10 && ind(0) > 20, `${ind(100).toFixed(0)}°、${ind(65).toFixed(0)}°、${ind(0).toFixed(0)}°`);
ok('印度半岛撞上以后慢下来', (tib(65) - tib(50)) / 15 > 2 * ((tib(40) - tib(20)) / 20), `${tib(65).toFixed(0)} → ${tib(50).toFixed(0)} → ${tib(0).toFixed(0)} 千米`);
{ const edge = (t) => { const p = K.V(83, 27 + K.GREATER).applyQuaternion(K.pose('IND', t)).applyQuaternion(K.pose('EUR', t).invert()); const [x, y] = K.lonlat(p); let d = 1e9; for (const r of K.LINES.EUR) for (const c of r) if (c[0] > 55 && c[0] < 105) d = Math.min(d, K.dist(p, K.V(...c))); return [inside('EUR', x, y), d]; }, a = edge(65), b = edge(48), c = edge(10);
  ok('印度大陆北边泡在海里的边缘：6500 万年前还没碰到亚洲，约 5000 万年前碰上，以后压进去', !a[0] && a[1] > 700 && (b[0] || b[1] < 350) && c[0], `${a[1].toFixed(0)}；${b[0] ? '进去' : '差'} ${b[1].toFixed(0)}；${c[0] ? '进去' : '没进去'}`); }
const S = K.MESO.filter((p) => p[0] < -20), A = K.MESO.filter((p) => p[0] >= -20);
ok('中龙产地都在陆地上', S.every((p) => inside('SAM', ...p)) && A.every((p) => inside('AFR', ...p)));
const near = (f) => Math.min(...S.map((s) => Math.min(...A.map((b) => K.dist(f(K.V(...s)), K.V(...b))))));
ok('拼上以后，两边的产地挨近了', near((v) => v.applyQuaternion(K.FIT)) < 0.35 * near((v) => v), `最近的两处：现在 ${near((v) => v).toFixed(0)}，拼上 ${near((v) => v.applyQuaternion(K.FIT)).toFixed(0)} 千米`);
const src = fs.readFileSync(new URL('../../src/lessons/drift.js', import.meta.url), 'utf8');
ok('活页里没有直角引号', !/[「」]/.test(src));
console.log(bad ? `${bad} 处不对` : '全部对得上'); process.exit(bad ? 1 : 0);
