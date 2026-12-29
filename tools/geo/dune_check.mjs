// 风沙地貌：对着课本和真实沙丘核一遍。node tools/geo/dune_check.mjs
import * as D from '../../src/lessons/kit/dune.js';
let bad = 0; const ok = (t, v, x = '') => { console.log(v ? '✓' : '✗', t, x); if (!v) bad++; };
const vol = (st) => { let v = 0; for (let x = -0.3; x < 0.4; x += 0.001) for (let z = -0.25; z < 0.25; z += 0.001) v += D.height(st, x, z); return v * 1e-6; };
const R = D.run('one'), a = D.at(R, 0), b = D.at(R, 6), c = D.at(R, 12), s = D.slopes(b);
ok('沙不多不少（成形前后、走动前后）', Math.abs(vol(b) / vol(a) - 1) < 0.03 && Math.abs(vol(c) / vol(b) - 1) < 0.03, `${(vol(b) / vol(a)).toFixed(3)} ${(vol(c) / vol(b)).toFixed(3)}`);
ok('迎风坡缓（真实沙丘约 5—20°）、背风坡陡（约 30—34°）', s.up > 7 && s.up < 16 && s.down > 30 && s.down < 34.5, `${s.up.toFixed(1)}° ${s.down.toFixed(1)}°`);
const v = (c.P[0].x - b.P[0].x) * D.METER / 6; ok('一年走几米到十几米', v > 4 && v < 15, `${v.toFixed(1)} 米，沙丘高 ${(s.top * D.METER).toFixed(1)} 米`);
const H = (x, z) => D.height(b, b.P[0].x + x, b.P[0].z + z); ok('两个尖角朝下风：两边比中间伸得远', (() => { const end = (z) => { let e = 0; for (let x = -0.2; x < 0.2; x += 0.001) if (H(x, z) > 0.0004) e = x; return e; }; return end(0.095) > end(0) + 0.01; })());
const W = D.run('one', [{ t: 5, wind: 0.6 }]); ok('风向变了，沙丘慢慢跟着转', D.at(W, 5.2).th < 0.2 && D.at(W, 9).th > 0.45 && D.at(W, 9).P[0].z > 0.02);
const F = D.run('one', [{ t: 5, plant: true }]); ok('种上植物就停下来', Math.abs(D.at(F, 13).P[0].x - D.at(F, 7).P[0].x) < 0.002, `${((D.at(F, 13).P[0].x - D.at(F, 7).P[0].x) * D.METER).toFixed(2)} 米`);
const L = D.at(D.run('row'), 6); ok('一排沙堆连成链，中间不断开，和风向垂直', [-0.03, -0.0125, 0.02, 0.0525, 0.07].every((z) => { let m = 0; for (let x = -0.2; x < 0.3; x += 0.002) m = Math.max(m, D.height(L, x, z)); return m > 0.003; }));
ok('石柱：贴着地面附近磨得最狠，上头几乎不动', D.left(0.011, 1) < 0.4 && D.left(0.06, 1) > 0.85 && D.sandAt(0) > D.sandAt(0.03) * 8, `下 ${D.left(0.011, 1).toFixed(2)} 上 ${D.left(0.06, 1).toFixed(2)}`);
process.exit(bad ? 1 : 0);
