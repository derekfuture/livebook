// 核对“昼夜交替”的算法：node tools/geo/dayspin_check.mjs
import * as T from '../../src/lessons/kit/dayspin.js';
let bad = 0; const ok = (n, c, x = '') => { if (!c) bad++; console.log(c ? '✓' : '✗', n, x); }, near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const at = (h) => T.sunLocal(h, 39.9);
ok('6 点在正东地平线', near(at(6)[0], 1) && near(at(6)[1], 0)); ok('18 点在正西地平线', near(at(18)[0], -1) && near(at(18)[1], 0));
ok('正午在南边天上，高度 90°−纬度', near(at(12)[0], 0) && at(12)[2] > 0 && near(Math.asin(at(12)[1]) / T.D2R, 50.1)); ok('半夜在地平线下', at(0)[1] < 0);
// 和地球上的几何对一遍：太阳方向点乘当地的东、上
for (const c of [T.BJ, T.NY]) for (let U = -20; U < 30; U += 3.7) { const g = ((12 - U) * 15 - c.lon) * T.D2R, p = c.lat * T.D2R, l = T.sunLocal(T.solar(U, c), c.lat); if (!near(l[0], Math.sin(g)) || !near(l[1], Math.cos(p) * Math.cos(g))) ok(`几何 ${c.name} ${U}`, false); }
ok('北京比纽约早 13 小时', T.watch(0, T.BJ) - T.watch(0, T.NY) === 13); ok('北京上午 8:00 = 纽约晚上 7:00', T.clock(T.watch(0, T.BJ)) === '上午 8:00' && T.clock(T.watch(0, T.NY)) === '晚上 7:00', T.clock(T.watch(0, T.NY)));
ok('课本图 1.20：林林上午好、妈妈晚上好', T.greet(8.5) === '上午好' && T.greet(19.5) === '晚上好' && T.awake(8.5) && T.awake(19.5)); ok('夜里 12 点', T.clock(23.95) === '凌晨 0:00', T.clock(23.95));
let n = 0; for (let U = 0; U < 24; U += 0.1) if (T.awake(T.watch(U, T.BJ)) && T.awake(T.watch(U, T.NY))) n++; ok('两个人都醒着的时间', n > 0, `${(n / 10).toFixed(1)} 小时`);
console.log(bad ? `${bad} 条不对` : '全部对'); process.exit(bad ? 1 : 0);
