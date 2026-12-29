// 核对“世界年降水量的分布”：node tools/geo/rain_check.mjs
import fs from 'fs';
import * as K from '../../src/lessons/kit/rain.js';
let bad = 0; const ok = (n, v, note = '') => { console.log(`${v ? '✓' : '✗'} ${n}${note ? `（${note}）` : ''}`); if (!v) bad++; };
const p = (x) => `${Math.round(x * 100)}%`, e = (id, i) => K.ends(id, K.ROUTES[id].land[i]), R = Math.round;
ok('赤道：九成以上不少于 1000 毫米', K.share('eq', (v) => v >= 1000) >= 0.9, p(K.share('eq', (v) => v >= 1000)));
ok('赤道：矮的都在非洲东边', K.along('eq').filter(([, v]) => v < 1000).every(([x]) => x > 35 && x < 46));
ok('北极地区：都不到 500 毫米，四成多不到 200', K.share('pole', (v) => v < 500) === 1 && Math.abs(K.share('pole', (v) => v < 200) - 0.44) < 0.05, p(K.share('pole', (v) => v < 200)));
for (const i of [0, 1, 2]) { const x = e('south', i); ok(`南回归线 ${K.ROUTES.south.land[i][2]}：西岸少，东岸多`, x.east > 2 * x.west, `${R(x.west)} → ${R(x.east)}`); }
{ const a = e('north', 0), b = e('north', 1), c = e('north', 2); ok('北回归线：北美洲、亚洲东边多', a.east > a.west && c.east > 1000, `${R(a.west)} → ${R(a.east)}；亚洲东岸 ${R(c.east)}`); const v = K.along('north').filter(([x]) => x >= -17 && x <= 59).map((x) => x[1]); ok('北回归线：非洲、阿拉伯半岛从西到东都干', Math.max(...v) < 200, `最多 ${R(Math.max(...v))}`); }
{ const m = e('mid', 0); ok('北纬 45°：两头多，中间少', m.west > 5 * m.min && m.east > 5 * m.min, `${R(m.west)} / ${R(m.min)} / ${R(m.east)}`); }
{ let a = 0, b = 0; for (let la = -89; la < -62; la++) for (let lo = -179; lo < 180; lo++) { const v = K.mm(lo, la); if (v === null) continue; const w = Math.cos((la * Math.PI) / 180); b += w; if (v < 200) a += w; } ok('南极洲：大多不到 200 毫米（按面积过半）', a / b > 0.5, p(a / b)); }
for (const [n, lo, la, a, b] of [['北京', 116.4, 39.9, 450, 650], ['上海', 121.4, 31.2, 1000, 1400], ['伦敦', -0.1, 51.5, 550, 800], ['开罗', 31.2, 30, 0, 80], ['新加坡', 103.8, 1.4, 2000, 3000], ['利马', -76.8, -12, 0, 260]]) { const v = K.mm(lo, la, 1); ok(`${n}和常见的数差不多`, v >= a && v <= b, `${R(v)} 毫米`); }
ok('台湾岛、海南岛有数据', K.mm(121, 23.7) > 1000 && K.mm(109.7, 19.2) > 1000, `${R(K.mm(121, 23.7))}、${R(K.mm(109.7, 19.2))}`);
ok('活页里没有直角引号', !/[「」]/.test(fs.readFileSync(new URL('../../src/lessons/rainmap.js', import.meta.url), 'utf8')));
console.log(bad ? `${bad} 处不对` : '全部对得上'); process.exit(bad ? 1 : 0);
