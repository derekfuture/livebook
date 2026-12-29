import * as Q from '../../src/lessons/kit/loess.js';
let bad = 0; const ok = (n, c, x = '') => { console.log(c ? '✓' : '✗', n, x); if (!c) bad++; };
const xs = Array.from({ length: 60 }, (_, i) => Q.SAND + 0.035 + i * ((Q.HILL - Q.SAND - 0.05) / 59));
ok('从西北往东南：石子 → 沙子 → 尘土，越来越细', xs.every((x, i) => !i || Q.grain(x) <= Q.grain(xs[i - 1])) && Q.grain(-0.15) > Q.grain(-0.05) && Q.grain(-0.05) > Q.grain(xs[0]), [Q.grain(-0.15), Q.grain(-0.05), Q.grain(xs[0]).toFixed(3), Q.grain(xs[59]).toFixed(3)]);
{ const c = xs.map((x) => (Q.cover(x, 1) / 0.021) * 180); ok('黄土厚度一般在 100 米以上，像雪一样差不多厚', Math.min(...c) > 100 && Math.max(...c) <= 200, [Math.min(...c).toFixed(0), Math.max(...c).toFixed(0)]); const r = xs.map((x) => Q.rock(x, Q.ZF)); ok('底下的石头高高低低', Math.max(...r) - Math.min(...r) > 0.006); }
ok('戈壁上不积黄土、石头山露着', Q.cover(-0.15, 1) === 0 && Q.cover(0.185, 1) === 0 && Q.bare(0.185, 0)); ok('没吹的时候没有沙、没有黄土', Q.cover(0.05, 0) === 0 && Q.dune(-0.06, 0, 0) === 0);
const F = Q.carveAll(), f = F.map(Q.flatLeft), at = (u) => f[Math.round(u * (Q.LAYERS - 1))]; ok('张数对', F.length === Q.LAYERS); ok('平坦的塬面越来越少，最后没了', f.slice(2).every((v, i) => v <= f[i + 1] + 0.01) && at(0.3) > 0.3 && at(1) < 0.01, f.map((v) => v.toFixed(2)).join(' '));
ok('地只会变低，不会凭空长高', F.every((h, l) => !l || h.reduce((a, v) => a + v, 0) < F[l - 1].reduce((a, v) => a + v, 0))); ok('坚硬的岩石：同样的雨，顶面大半还在', at(0.14) > 0.7 * f[1], at(0.14).toFixed(2));
{ let n = 0, m = 0; const h = F.at(-1); for (let i = 0; i < Q.NX; i++) { for (let j = 0; j < Q.NZ; j++) if (h[j * Q.NX + i] < Q.low(1) + 0.0015) n++; } for (let i = 0; i < Q.NX; i++) for (let j = 0; j < Q.NZ; j++) if (F[8][j * Q.NX + i] < Q.low(8 / 22) + 0.0015) m++; ok('谷底越来越宽（川）', n > 1.6 * m, [m, n]); }
const inside = (q) => Math.abs(q.x) < 0.17 && q.z > -0.095, end = Q.hills(F.at(-1), 0.006).filter(inside), mid = Q.hills(F[13], 0.006).filter(inside); ok('最后有好些个独立的山头（峁），切墚的时候几乎没有', end.length >= 6 && mid.length <= 3, [mid.length, end.length]);
{ const [x, z] = Q.MAO, q = end.find((v) => Math.hypot(v.x - x, v.z - z) < 0.006); ok('标“峁”的地方就是一个独立的山头', !!q, q ? `高出鞍部 ${(q.up * 1000).toFixed(1)}` : end.slice(0, 6).map((v) => `${v.x.toFixed(3)},${v.z.toFixed(3)} +${(v.up * 1000).toFixed(0)}`).join(' | ')); }
console.log(bad ? `${bad} 处不对` : '全部对'); process.exit(bad ? 1 : 0);
