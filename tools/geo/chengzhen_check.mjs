import * as Q from '../../src/lessons/kit/chengzhen.js';
let bad = 0; const ok = (n, c, x = '') => { console.log(c ? '✓' : '✗', n, x); if (!c) bad++; };
const T = Array.from({ length: 21 }, (_, i) => i / 20), u = T.map((t) => Q.share(t));
ok('约 20% 起步，最后七成多（图 2.19）', Math.abs(u[0] - 20) < 0.5 && u[20] > 71 && u[20] < 73.5, u.map((v) => v.toFixed(0)).join(' ')); ok('比例一直在升', u.every((v, i) => !i || v >= u[i - 1]));
const p = Array.from({ length: 10 }, (_, i) => Q.pace((i + 1) / 10)), pk = p.indexOf(Math.max(...p)); ok('先慢、再快、又慢下来', p[0] < 3 && p[pk] > 9 && p[9] < 2 && pk >= 3 && pk <= 6, p.map((v) => v.toFixed(1)).join(' '));
const st = [0, 1, 2].map((k) => Array.from({ length: 101 }, (_, i) => Q.stage(i / 100)).filter((s) => s === k).length); ok('三个阶段都有足够长', Math.min(...st) > 18, st.join(' '));
const C = T.map((t) => Q.count(t)); ok('数一数图上的人：总是 100 个，城镇里的就是比例', C.every((c, i) => c.city + c.town + c.village === 100 && Math.abs(c.city + c.town - u[i]) <= 1), C.map((c) => `${c.city}/${c.town}/${c.village}`).join(' '));
const top = Math.max(...C.map((c) => c.city)); ok('后期：大城市的人少了，比例没降', C[20].city < top - 4 && C[20].city + C[20].town >= C[15].city + C[15].town, [top, C[20].city]);
const N = T.map((t) => Q.count(t, false)); ok('没有新工作：几乎不动', N[20].city + N[20].town <= 24, JSON.stringify(N[20]));
ok('城区一直在往外铺，后期也在铺', T.every((t, i) => !i || Q.radius(t) > Q.radius(T[i - 1])) && Q.radius(1) - Q.radius(0.75) > 0.006, `${Q.area(1).toFixed(1)} 倍`);
let out = 0; for (const t of T) for (let i = 0; i < 100; i++) { const [x, z, m, k] = Q.where(i, t); if (!m && ((k === 'city' && Q.dC(x, z) > Q.radius(t) + 0.004) || (k === 'town' && Q.dT(x, z) > Q.townR(t) + 0.004))) out++; } ok('算城镇人口的，都站在城区里', out === 0, out);
let hit = 0; for (const t of [0, 0.5, 1]) { const q = Array.from({ length: 100 }, (_, i) => Q.where(i, t)).filter((w) => !w[2]); q.forEach((a, i) => q.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.0042) hit++; })); } ok('人不叠在一起', hit === 0, hit);
ok('最近的村子被城区铺到，别的没有', Q.dC(...Q.VILL[0]) < Q.radius(0.7) && Q.VILL.slice(1).every((v) => Q.dC(...v) > Q.radius(1) + 0.015), Q.VILL.map((v) => Q.dC(...v).toFixed(3)).join(' '));
ok('中期最堵', Q.jam(0.55) > 0.95 && Q.jam(0.1) === 0 && Q.jam(1) < 0.5); ok('“你”什么时候留得住', Q.stay(0.05) === 'nojob' && Q.stay(0.45) === 'job' && Q.stay(1) === 'late' && Q.stay(0.5, false) === 'nojob'); ok('楼、工厂够多', Q.LOTS.length > 90 && Q.LOTS.filter((l) => l.fac && l.big).length >= 6, [Q.LOTS.length, Q.LOTS.filter((l) => l.fac).length]);
{ const m = Q.PEOPLE.filter((p) => p.sub), i = m.map((p) => p.n - 1); ok('中期有人搬到城边，越搬越靠外', m.length >= 4 && i.every((q) => Q.dC(...Q.where(q, 0.7)) > Q.dC(...Q.where(q, 0.4)) + 0.015), m.length); }
console.log(bad ? `${bad} 处不对` : '全部对'); process.exit(bad ? 1 : 0);
