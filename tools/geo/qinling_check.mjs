import * as Q from '../../src/lessons/kit/qinling.js';
let bad = 0; const ok = (n, c, x = '') => { console.log(c ? '✓' : '✗', n, x); if (!c) bad++; }, at = (f, h) => [f(...Q.VN, h), f(...Q.VS, h)], cross = (f, v, z, h) => { for (let x = Q.XL; x < Q.XR; x += 0.0005) if (f(x, z, h) >= v) return x; return NaN; };
const zs = [-0.11, -0.05, 0, 0.05, 0.11], t = at(Q.temp, 1), p = at(Q.rain, 1), t0 = at(Q.temp, 0), p0 = at(Q.rain, 0);
ok('北村 1 月低于 0 ℃，南村高于 0 ℃', t[0] < 0 && t[1] > 0, t.map((v) => v.toFixed(1))); ok('北村不到 800 毫米，南村超过 800 毫米', p[0] < 800 && p[1] > 800, p.map((v) => v.toFixed(0)));
ok('0 ℃ 线、800 毫米线都贴着秦岭—淮河', zs.every((z) => Math.abs(cross(Q.temp, 0, z, 1) - Q.lineX(z)) < 0.012 && Math.abs(cross(Q.rain, 800, z, 1) - Q.lineX(z)) < 0.012));
ok('山这里变得急，平原上变得缓', (Q.temp(0.03, -0.1) - Q.temp(-0.03, -0.1)) > 2.5 * (Q.temp(0.045, 0.11) - Q.temp(-0.015, 0.11)));
ok('压低秦岭：两村的差别变小，北边不那么冷、南边冷一些', t0[1] - t0[0] < 0.6 * (t[1] - t[0]) && t0[0] > t[0] && t0[1] < t[1], t0.map((v) => v.toFixed(1))); ok('压低秦岭：北边雨多一些、南边少一些', p0[0] > p[0] && p0[1] < p[1], p0.map((v) => v.toFixed(0)));
import fs from 'node:fs'; ok('翻过来以后不是镜像：东 × 北 朝上', /group\.scale\.x = -1/.test(fs.readFileSync(new URL('../../src/lessons/qinling.js', import.meta.url), 'utf8')) && Q.wall(-0.1) === 1 && Q.ridge(-0.02, -0.08) > 0 && t[0] < t[1], '（模型 x＝南、z＝东，画的时候 x 翻一次）'); ok('北坡比南坡陡', Q.ridge(-0.03, -0.08) < Q.ridge(0.038, -0.08)); ok('淮河那边没有山', Q.ridge(Q.lineX(0.09), 0.09) === 0); console.log(bad ? `${bad} 处不对` : '全部对'); process.exit(bad ? 1 : 0);
