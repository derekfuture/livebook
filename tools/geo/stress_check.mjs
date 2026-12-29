// 地震活页第一段（岩层弯曲、断开）的模型核对：node tools/geo/stress_check.mjs。模型在 src/lessons/kit/stress.js
import { L, D, H, SLIP, TYPES, faultX, side, move, strainAt } from '../../src/lessons/kit/stress.js';
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m); }, len = (v) => Math.hypot(...v);
for (const type of Object.keys(TYPES)) {
  const n = TYPES[type].name, y = H / 2, near = (s) => (type === 'shear' ? [0.02, y, s * 1e-7] : [faultX(type, y) - s * 1e-7, y, 0]), far = (s) => (type === 'shear' ? [0.02, y, s * D] : [-s * L, y, 0]);
  const [a, b] = [1, -1].map((s) => move(type, ...near(s), 0.99, 0, s)); ok(len(a.map((v, i) => v - b[i])) < 1e-6, `${n}：断开以前，断面两侧还连着，没有错开`);
  const [c, d] = [1, -1].map((s) => move(type, ...near(s), 1, 1, s)), gap = c.map((v, i) => v - d[i]); ok(Math.abs(len(gap) - SLIP) < 1e-9, `${n}：断开以后，断面两侧错开的正好是一次错动的量`);
  ok([1, -1].every((s) => len(move(type, ...far(s), 1, 0, s).map((v, i) => v - move(type, ...far(s), 1, 1, s)[i])) < 1e-6), `${n}：离断面最远的两头，断开前后位置不变（弹直的是中间）`);
  if (type !== 'shear') { const t = Math.tan(TYPES[type].dip * Math.PI / 180); ok(Math.abs(gap[1] / gap[0] - t) < 1e-9, `${n}：两侧沿着断面错开（倾角 ${TYPES[type].dip}°），没有裂开、也没有互相穿进去`); }
  const w = move(type, ...far(-1), 1, 1, -1)[0] - move(type, ...far(1), 1, 1, 1)[0];
  if (type === 'press') ok(w < 0 && gap[1] > 0, '挤压：地块变短，断面上面的一侧往上错'); if (type === 'pull') ok(w > 0 && gap[1] < 0, '拉张：地块变长，断面上面的一侧往下错'); if (type === 'shear') ok(gap[1] === 0 && gap[2] === 0, '水平错动：只有水平方向错开');
  ok(strainAt(type, 0, 0.9, 0) > strainAt(type, 0.03, 0.9, 0) && strainAt(type, 0, 1, 1) === 0, `${n}：越靠近断面弯得越厉害，断开以后全部放掉`);
}
ok(side('press', -0.1, H / 2, 0) > 0 && faultX('press', H) > faultX('press', 0), '断面左边的一侧在断面的上面');
console.log(bad ? `\n${bad} 项没过` : '\n全部通过'); process.exit(bad ? 1 : 0);
