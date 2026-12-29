// 河、湖、地下水互相补水：对着课本的话核一遍。node tools/geo/exchange_check.mjs
import * as X from '../../src/lessons/kit/exchange.js';
let bad = 0; const ok = (t, v, x = '') => { console.log(v ? '✓' : '✗', t, x); if (!v) bad++; };
const max = (Y, k) => Y.reduce((a, b) => (b[k] > a[k] ? b : a)), min = (Y, k) => Y.reduce((a, b) => (b[k] < a[k] ? b : a));
for (const s in X.SRC) {
  const A = X.year(s), B = X.year(s, false), n = X.SRC[s].name;
  ok(`${n}：流进湖、渗进地下只看谁的水位高`, A.every((a) => Math.sign(a.ql) === Math.sign(a.h - a.L) && Math.sign(a.qg) === Math.sign(a.h - a.G)));
  ok(`${n}：一年里两个方向都有`, ['ql', 'qg'].every((k) => max(A, k)[k] > 0.05 && min(A, k)[k] < -0.03));
  ok(`${n}：有湖，洪峰低、枯水高（课本第 65 页：削减、延缓洪峰，枯水期补给河流）`, max(A, 'out').out < max(B, 'out').out * 0.9 && min(A, 'h').h > min(B, 'h').h + 0.3 && max(A, 'h').m >= max(B, 'h').m, `${max(B, 'h').h.toFixed(2)}→${max(A, 'h').h.toFixed(2)}，${max(B, 'h').m.toFixed(1)}→${max(A, 'h').m.toFixed(1)}`);
  ok(`${n}：有湖不淹村、不搁浅；堵上就淹、就搁浅`, max(A, 'h').h < X.FLOOD && min(A, 'h').h > X.BOAT && max(B, 'h').h > X.FLOOD + 0.3 && min(B, 'h').h < X.BOAT);
  ok(`${n}：水账平（来的＝进湖＋进地下＋流走）`, A.every((a) => Math.abs(a.q - a.ql - a.qg - a.out) < 1e-9) && Math.abs(A.reduce((t, a) => t + a.ql, 0) / X.N) < 0.02 && Math.abs(A.reduce((t, a) => t + a.qg, 0) / X.N) < 0.01);
  ok(`${n}：河从不断流`, B.every((b) => b.out > 0.15));
}
const R = X.year('rain'), turn = (k) => R.filter((a, i) => i && Math.sign(a[k]) !== Math.sign(R[i - 1][k])).map((a) => a.m);
ok('雨水河：5 月前后开始往湖里流，10 月前后掉头（课本第 66 页：5—10 月进湖，11—3 月出湖）', turn('ql')[0] > 4 && turn('ql')[0] < 5 && turn('ql')[1] > 9 && turn('ql')[1] < 10, turn('ql').map((m) => (m + 1).toFixed(1)).join('，'));
const G = X.SRC.glacier.share, W = X.SRC.snow.share; ok('图 4.6 读数加起来约 100%', Math.abs(G.reduce((a, b) => a + b) - 100) < 2.5 && Math.abs(W.reduce((a, b) => a + b) - 100) < 2.5); ok('冰川河 7、8 月约占一半；有积雪的河 4、5 月先涨', G[6] + G[7] > 45 && W[3] > W[2] * 2 && W[4] > W[3]);
process.exit(bad ? 1 : 0);
