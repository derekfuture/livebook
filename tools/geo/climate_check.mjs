// 影响气候的主要因素：示意的数对着课本的话核一遍。node tools/geo/climate_check.mjs
import * as Q from '../../src/lessons/kit/climate.js';
let bad = 0; const ok = (t, v, x = '') => { console.log(v ? '✓' : '✗', t, x); if (!v) bad++; }, f = (v) => v.toFixed(1);
const at = (lat, x, H = 0) => Q.station(lat, x, 0, H), coast = -0.105, deep = 0.19;
const a = at(5, coast), b = at(45, coast), c = at(75, coast); ok('纬度低的地方气温高', a.avg > b.avg && b.avg > c.avg, [a, b, c].map((s) => f(s.avg)).join(' > '));
for (const lat of [5, 30, 45, 60, 75]) { const p = at(lat, coast), q = at(lat, deep); ok(`${lat}°：距海近降水多、气温变化小`, p.year > q.year && p.range < q.range, `${p.year | 0}/${q.year | 0} 毫米，年较差 ${f(p.range)}/${f(q.range)}`); }
let hi = [0, 0]; for (let x = -0.05; x < 0.1; x += 0.001) for (let z = -0.1; z <= 0.1; z += 0.01) if (Q.ridge(x, z) > hi[0]) hi = [Q.ridge(x, z), x]; ok('山顶在中间', hi[1] > 0.02 && hi[1] < 0.05 && hi[0] > 0.9, hi.map(f).join(' '));
const s = at(30, 0.035, 4000), s0 = at(30, 0.035, 0); ok('每升高 100 米约降 0.6 ℃', Math.abs((s0.avg - s.avg) / (s.h / 100) - 0.6) < 1e-9, `升高 ${s.h | 0} 米，低 ${f(s0.avg - s.avg)} ℃`);
const w = at(30, 0.005, 4000), l = at(30, 0.07, 4000), w0 = at(30, 0.005, 0), l0 = at(30, 0.07, 0); ok('山高了：迎风坡变多、背风坡变少', w.year > w0.year && l.year < l0.year && w.year > 3 * l.year, `${w0.year | 0}→${w.year | 0}；${l0.year | 0}→${l.year | 0}`);
ok('最冷月在 1 月、最热月在 7 月（北半球）', b.T.indexOf(b.cold) === 0 && b.T.indexOf(b.hot) === 6); ok('十二个月都不是负的降水', [a, b, c, s, l].every((q) => q.P.every((v) => v >= 0)));
{ const js = Q.GLSL.replace(/float (\w+)\(([^)]*)\)\{/g, (_, n, a) => `function ${n}(${a.replace(/float /g, '')}){`).replace(/float /g, 'let '), G = new Function('min', 'exp', 'pow', 'smoothstep', `${js}; return { Rmean, Rrain };`)(Math.min, Math.exp, Math.pow, Q.sm); let e = 0; for (let lat = 0; lat <= 78; lat += 6) for (let x = -0.11; x < 0.2; x += 0.017) for (const z of [-0.08, 0.01, 0.07]) for (const H of [0, 1500, 4000]) e = Math.max(e, Math.abs(G.Rmean(lat) - Q.mean(lat)), Math.abs(G.Rrain(lat, Q.inland(x), Q.ridge(x, z), Q.lee(x, z), H) - Q.rain(lat, x, z, H))); ok('地面颜色用的算式和曲线用的一样', e < 1e-6, `最大差 ${e.toExponential(1)}`); }
{ const p = at(72, deep), q = at(72, coast); ok('寒带夏天也热不起来', p.hot < 10 && q.hot < 10, `${f(q.hot)}、${f(p.hot)} ℃`); }
process.exit(bad ? 1 : 0);
